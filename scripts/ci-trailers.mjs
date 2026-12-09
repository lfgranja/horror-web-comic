import { execFileSync } from 'node:child_process';
import path from 'node:path';
import { pathToFileURL } from 'node:url';
import { validateSidecarSchema } from './sidecar.mjs';

// Forward-only base (T036, recorded in docs/authoring.md §Rastreabilidade):
// the `git merge-base HEAD origin/dev` at implementation time
// (2026-12-09, cycle 80/20 #10). Commits before this base are
// grandfathered and never validated; media-src commits from this base
// onward must carry trailers and an approved sidecar review block.
// Orphan-sidecar detection stays delegated to the build:images gate.
export const FORWARD_ONLY_BASE = '19be3cd3098ba7130dc12c47bf6e6b92413da2cc';

export function validateReviewBlock(sidecarDoc) {
  if (!sidecarDoc || typeof sidecarDoc.review !== 'object') {
    throw new Error('missing review block');
  }
  if (sidecarDoc.review.decision !== 'approve') {
    throw new Error(`review decision must be approve, got ${sidecarDoc.review.decision}`);
  }
}

function git(args, cwd) {
  return execFileSync('git', args, { encoding: 'utf8', cwd }).trim();
}

function tryGit(args, cwd) {
  try {
    return git(args, cwd);
  } catch {
    return null;
  }
}

function isAncestorOf(ancestor, descendant, cwd) {
  try {
    execFileSync('git', ['merge-base', '--is-ancestor', ancestor, descendant], { cwd, stdio: 'ignore' });
    return true;
  } catch {
    return false;
  }
}

// Range resolution for the CLI entrypoint:
// 1. explicit GIT_RANGE env (local deterministic runs, T040 fixtures);
// 2. CI pull_request: merge-base(HEAD, origin/<GITHUB_BASE_REF>) with
//    the forward-only base as floor;
// 3. local/CI push: merge-base(HEAD, origin/dev) with the same floor.
// Merge commits inside the range are skipped by the validator.
export function resolveRange(options = {}) {
  const cwd = options.cwd;
  if (options.range) return options.range;
  if (process.env.GIT_RANGE) return process.env.GIT_RANGE;

  const candidates = [];
  if (process.env.GITHUB_BASE_REF) {
    candidates.push(`origin/${process.env.GITHUB_BASE_REF}`, process.env.GITHUB_BASE_REF);
  }
  candidates.push('origin/dev', 'dev');

  let start = null;
  for (const ref of candidates) {
    start = tryGit(['merge-base', 'HEAD', ref], cwd);
    if (start) break;
  }
  if (!start) start = FORWARD_ONLY_BASE;

  if (
    start !== FORWARD_ONLY_BASE &&
    isAncestorOf(FORWARD_ONLY_BASE, 'HEAD', cwd) &&
    isAncestorOf(start, FORWARD_ONLY_BASE, cwd)
  ) {
    start = FORWARD_ONLY_BASE;
  }
  return `${start}..HEAD`;
}

function normalizeSpace(value) {
  return String(value).trim().replace(/\s+/g, ' ');
}

function normalizeVersion(value) {
  return normalizeSpace(value).replace(/^v/i, '');
}

function parseAuthoredWith(body) {
  const match = body.match(/^Authored-With:\s*(.+)$/m);
  if (!match) return null;
  const value = normalizeSpace(match[1]);
  const split = value.lastIndexOf(' ');
  if (split === -1) return { tool: value, version: '' };
  return { tool: value.slice(0, split), version: value.slice(split + 1) };
}

export function validateCommitTrailers(range, options = {}) {
  const cwd = options.cwd;
  const r = range || resolveRange({ cwd });
  const commits = git(['log', '--format=%H%x1f%P%x1f%B%x1e', r], cwd);
  const entries = commits.split('\x1e').filter(Boolean);
  for (const entry of entries) {
    const parts = entry.split('\x1f');
    const hash = parts[0];
    const parents = (parts[1] || '').split(' ').filter(Boolean);
    const body = parts.slice(2).join('\x1f');
    // Merge commits carry no trailers by convention; the author
    // commits they integrate are validated on their own entries.
    if (parents.length > 1) continue;
    const files = tryGit(['diff-tree', '--no-commit-id', '--name-only', '-r', hash], cwd) || '';
    if (!/media-src\//.test(files)) continue;
    // requires trailers (also covers deletions/renames touching media-src/)
    if (!/^Authored-With:/m.test(body)) throw new Error(`commit ${hash} missing Authored-With trailer`);
    if (!/^Reviewed-By:/m.test(body)) throw new Error(`commit ${hash} missing Reviewed-By trailer`);
    // Sidecars changed in this commit: schema, approved review block,
    // and trailer provenance agreement (tool/version, normalized).
    const sidecars = files.split('\n').filter((f) => f.startsWith('media-src/') && f.endsWith('.json'));
    for (const sidecarPath of sidecars) {
      const raw = tryGit(['show', `${hash}:${sidecarPath}`], cwd);
      if (raw === null) continue; // deleted sidecar: deletion path already trailer-checked above
      let doc;
      try {
        doc = JSON.parse(raw);
      } catch {
        throw new Error(`commit ${hash}: sidecar ${sidecarPath} is not valid JSON`);
      }
      validateSidecarSchema(doc);
      validateReviewBlock(doc);
      const authored = parseAuthoredWith(body);
      const toolOk = authored && normalizeSpace(authored.tool) === normalizeSpace(doc.provenance.tool);
      const versionOk = authored && normalizeVersion(authored.version) === normalizeVersion(doc.provenance.toolVersion);
      if (!toolOk || !versionOk) {
        throw new Error(
          `commit ${hash}: Authored-With provenance (${authored ? `${authored.tool} ${authored.version}` : 'unparseable'}) ` +
          `does not match sidecar ${sidecarPath} provenance (${doc.provenance.tool} ${doc.provenance.toolVersion})`
        );
      }
    }
  }
}

const isMain =
  process.argv[1] &&
  import.meta.url === pathToFileURL(path.resolve(process.argv[1])).href;

if (isMain) {
  try {
    const range = resolveRange();
    validateCommitTrailers(range);
    console.log(`ci-trailers: OK (${range})`);
  } catch (e) {
    console.error(`ci-trailers: ${e.message}`);
    process.exit(1);
  }
}
