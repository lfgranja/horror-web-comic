import { execFileSync } from 'node:child_process';
import { readFileSync } from 'node:fs';
import path from 'node:path';
import { pathToFileURL } from 'node:url';
import { validateSidecarSchema } from './sidecar.mjs';

// Forward-only base (T036, recorded in docs/authoring.md §Rastreabilidade):
// the `git merge-base HEAD origin/dev` at implementation time
// (2026-12-09, cycle 80/20 #10). Commits before this base are
// grandfathered and never validated; media-src commits from this base
// onward must carry trailers and an approved sidecar review block.
// Orphan/missing-sidecar checks live HERE (not delegated): the
// build:images gate's findOrphanSidecars has no runtime caller and
// verifySidecar no-ops when a sidecar is absent (ACR PR #215).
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
//    the forward-only base as floor — the authoritative enforcement
//    point (author commits in the PR range are validated);
// 3. CI push: HEAD^1..HEAD revalidates the commits this push introduced
//    (merge commits skipped, author commits rechecked deterministically);
// 4. local bare run: merge-base(HEAD, origin/dev) with the same floor.
// Merge commits inside the range are skipped by the validator.
export function resolveRange(options = {}) {
  const cwd = options.cwd;
  if (options.range) return options.range;
  if (process.env.GIT_RANGE) return process.env.GIT_RANGE;
  if (!process.env.GITHUB_BASE_REF && process.env.GITHUB_EVENT_NAME === 'push') {
    // Actions push payload carries before/after SHAs: validate every
    // commit the push introduced. Fall back to HEAD^1..HEAD when the
    // payload is unavailable (e.g. local invocation with push env set).
    const eventPath = process.env.GITHUB_EVENT_PATH;
    if (eventPath) {
      try {
        const payload = JSON.parse(readFileSync(eventPath, 'utf8'));
        const before = payload.before;
        const after = payload.after;
        if (before && after && !/^0+$/.test(before)) return `${before}..${after}`;
      } catch {
        // fall through to the single-commit range
      }
    }
    return 'HEAD^1..HEAD';
  }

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
    // git inserts an LF separator between %x1e-terminated records, so
    // every entry after the first starts with "\n" (ACR PR #215 B1).
    const hash = parts[0].trim();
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
    // Changed masters must carry a sibling sidecar at this commit, and
    // changed sidecars must not be orphans (build:images delegates
    // neither check in practice — see header). Existence is probed via
    // ls-tree so binary masters are never loaded into memory here.
    const changed = files.split('\n').filter(Boolean);
    const existsAtCommit = (p) => {
      const out = tryGit(['ls-tree', hash, '--', p], cwd);
      return out !== null && out !== '';
    };
    const masters = changed.filter((f) => f.startsWith('media-src/') && /\.(svg|png|jpe?g|wav)$/i.test(f));
    for (const master of masters) {
      const sibling = master.replace(/\.[^.]+$/, '.json');
      const masterHere = existsAtCommit(master);
      const sidecarHere = existsAtCommit(sibling);
      if (masterHere && !sidecarHere) {
        throw new Error(`commit ${hash}: media-src master ${master} has no sidecar ${sibling} at this commit`);
      }
      if (!masterHere && sidecarHere) {
        throw new Error(`commit ${hash}: media-src master ${master} deleted but sidecar ${sibling} remains (orphan)`);
      }
    }
    const orphanSidecars = changed
      .filter((f) => f.startsWith('media-src/') && f.endsWith('.json') && existsAtCommit(f))
      .filter((f) => {
        const stem = f.replace(/\.json$/, '');
        return !['.svg', '.png', '.jpg', '.jpeg', '.wav'].some((ext) => existsAtCommit(stem + ext));
      });
    if (orphanSidecars.length > 0) {
      throw new Error(`commit ${hash}: orphan sidecar(s) without master at this commit: ${orphanSidecars.join(', ')}`);
    }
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
