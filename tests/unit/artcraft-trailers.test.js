import { test } from 'node:test';
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { validateCommitTrailers, validateReviewBlock, resolveRange, FORWARD_ONLY_BASE } from '../../scripts/ci-trailers.mjs';

// T022/T036/T040: real git-fixture coverage for the trailers gate.
// The previous version of this file was a literal placeholder
// (`assert.ok(true)`); the CI step invoking ci-trailers.mjs was
// vacuous because the script had no entrypoint (bug slug:
// ci-trailers-noop-enforcement).

const SCRIPT_PATH = fileURLToPath(new URL('../../scripts/ci-trailers.mjs', import.meta.url));

function git(cwd, ...args) {
  return execFileSync('git', args, { cwd, encoding: 'utf8' });
}

function makeRepo() {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'ci-trailers-'));
  git(dir, 'init', '-q', '-b', 'main');
  git(dir, 'config', 'user.email', 'test@example.com');
  git(dir, 'config', 'user.name', 'Trailer Test');
  git(dir, 'config', 'commit.gpgsign', 'false');
  fs.writeFileSync(path.join(dir, 'README.md'), 'base\n');
  git(dir, 'add', '-A');
  git(dir, 'commit', '-q', '-m', 'base');
  return dir;
}

function sidecarDoc({ decision = 'approve', tool = 'vectorcraft-cli', toolVersion = '0.13.1' } = {}) {
  return {
    schemaVersion: '1.0',
    subject: { name: 'frame-01.svg', digest: { sha256: 'a'.repeat(64) } },
    provenance: { tool, toolVersion, timestamp: '2026-10-18T00:00:00Z', author: 'test-author' },
    review: {
      reviewer: 'test-reviewer',
      reviewedAt: '2026-10-18T00:00:00Z',
      oversight: 'human_authored',
      notes: 'fixture',
      decision
    }
  };
}

function commitMedia(dir, message) {
  git(dir, 'add', '-A');
  git(dir, 'commit', '-q', '-m', message);
}

function writeMedia(dir, sidecarOverrides = {}) {
  const framesDir = path.join(dir, 'media-src', 'frames');
  fs.mkdirSync(framesDir, { recursive: true });
  fs.writeFileSync(path.join(framesDir, 'frame-01.svg'), '<svg xmlns="http://www.w3.org/2000/svg"/>\n');
  fs.writeFileSync(path.join(framesDir, 'frame-01.json'), JSON.stringify(sidecarDoc(sidecarOverrides), null, 2));
}

const GOOD_TRAILERS = 'feat: author frame\n\nAuthored-With: vectorcraft-cli 0.13.1\nReviewed-By: Test Reviewer\n';

test('validateReviewBlock: missing block and non-approve decisions throw', () => {
  assert.throws(() => validateReviewBlock({}), /missing review block/);
  assert.throws(() => validateReviewBlock({ review: { decision: 'reject' } }), /must be approve/);
  assert.doesNotThrow(() => validateReviewBlock({ review: { decision: 'approve' } }));
});

test('media-src commit without trailers fails closed', () => {
  const dir = makeRepo();
  writeMedia(dir);
  commitMedia(dir, 'feat: author frame without trailers');
  assert.throws(
    () => validateCommitTrailers('HEAD~1..HEAD', { cwd: dir }),
    /missing Authored-With trailer/
  );
});

test('media-src commit with complete trailers and approved sidecar passes', () => {
  const dir = makeRepo();
  writeMedia(dir);
  commitMedia(dir, GOOD_TRAILERS);
  assert.doesNotThrow(() => validateCommitTrailers('HEAD~1..HEAD', { cwd: dir }));
});

test('provenance mismatch between trailer and sidecar fails', () => {
  const dir = makeRepo();
  writeMedia(dir);
  commitMedia(dir, 'feat: author frame\n\nAuthored-With: vectorcraft-cli 9.9.9\nReviewed-By: Test Reviewer\n');
  assert.throws(
    () => validateCommitTrailers('HEAD~1..HEAD', { cwd: dir }),
    /does not match sidecar/
  );
});

test('provenance normalization accepts a leading v on the trailer version', () => {
  const dir = makeRepo();
  writeMedia(dir);
  commitMedia(dir, 'feat: author frame\n\nAuthored-With: vectorcraft-cli v0.13.1\nReviewed-By: Test Reviewer\n');
  assert.doesNotThrow(() => validateCommitTrailers('HEAD~1..HEAD', { cwd: dir }));
});

test('sidecar with decision reject fails even with trailers present', () => {
  const dir = makeRepo();
  writeMedia(dir, { decision: 'reject' });
  commitMedia(dir, GOOD_TRAILERS);
  assert.throws(
    () => validateCommitTrailers('HEAD~1..HEAD', { cwd: dir }),
    /must be approve/
  );
});

test('non-media-src commit without trailers passes', () => {
  const dir = makeRepo();
  fs.writeFileSync(path.join(dir, 'notes.txt'), 'hello\n');
  git(dir, 'add', '-A');
  git(dir, 'commit', '-q', '-m', 'docs: notes without trailers');
  assert.doesNotThrow(() => validateCommitTrailers('HEAD~1..HEAD', { cwd: dir }));
});

test('merge commits are skipped while their author commits are validated', () => {
  const dir = makeRepo();
  git(dir, 'checkout', '-q', '-b', 'feature');
  writeMedia(dir);
  commitMedia(dir, GOOD_TRAILERS);
  git(dir, 'checkout', '-q', 'main');
  fs.writeFileSync(path.join(dir, 'other.txt'), 'main-side\n');
  git(dir, 'add', '-A');
  git(dir, 'commit', '-q', '-m', 'main side commit');
  git(dir, 'merge', '-q', '--no-ff', '-m', 'Merge branch feature', 'feature');
  // HEAD is the merge commit (no trailers, by convention); the author
  // commit underneath it carries complete trailers and must pass.
  assert.doesNotThrow(() => validateCommitTrailers('HEAD~2..HEAD', { cwd: dir }));
});

test('CLI entrypoint: exit 1 on violation, exit 0 when clean (T040)', () => {
  const bad = makeRepo();
  writeMedia(bad);
  commitMedia(bad, 'feat: author frame without trailers');
  let badStatus = 0;
  let badStderr = '';
  try {
    execFileSync('node', [SCRIPT_PATH], {
      cwd: bad,
      encoding: 'utf8',
      env: { ...process.env, GIT_RANGE: 'HEAD~1..HEAD' }
    });
  } catch (e) {
    badStatus = e.status;
    badStderr = e.stderr || '';
  }
  assert.equal(badStatus, 1);
  assert.match(badStderr, /missing Authored-With trailer/);

  const good = makeRepo();
  writeMedia(good);
  commitMedia(good, GOOD_TRAILERS);
  const out = execFileSync('node', [SCRIPT_PATH], {
    cwd: good,
    encoding: 'utf8',
    env: { ...process.env, GIT_RANGE: 'HEAD~1..HEAD' }
  });
  assert.match(out, /ci-trailers: OK/);
});

test('multi-commit range validates every commit, not only the newest (ACR B1 regression)', () => {
  const dir = makeRepo();
  writeMedia(dir);
  commitMedia(dir, 'feat: author frame without trailers');
  fs.writeFileSync(path.join(dir, 'notes.txt'), 'newer clean commit\n');
  git(dir, 'add', '-A');
  git(dir, 'commit', '-q', '-m', 'docs: newer clean commit');
  assert.throws(
    () => validateCommitTrailers('HEAD~2..HEAD', { cwd: dir }),
    /missing Authored-With trailer/
  );
});

test('changed master without a sibling sidecar fails', () => {
  const dir = makeRepo();
  const framesDir = path.join(dir, 'media-src', 'frames');
  fs.mkdirSync(framesDir, { recursive: true });
  fs.writeFileSync(path.join(framesDir, 'frame-01.svg'), '<svg xmlns="http://www.w3.org/2000/svg"/>\n');
  commitMedia(dir, GOOD_TRAILERS);
  assert.throws(
    () => validateCommitTrailers('HEAD~1..HEAD', { cwd: dir }),
    /has no sidecar/
  );
});

test('changed sidecar without a master at the commit is an orphan and fails', () => {
  const dir = makeRepo();
  const framesDir = path.join(dir, 'media-src', 'frames');
  fs.mkdirSync(framesDir, { recursive: true });
  fs.writeFileSync(path.join(framesDir, 'frame-99.json'), JSON.stringify(sidecarDoc(), null, 2));
  commitMedia(dir, GOOD_TRAILERS);
  assert.throws(
    () => validateCommitTrailers('HEAD~1..HEAD', { cwd: dir }),
    /orphan sidecar/
  );
});

test('deleting master and sidecar together with trailers passes (ACR R2 regression)', () => {
  const dir = makeRepo();
  writeMedia(dir);
  commitMedia(dir, GOOD_TRAILERS);
  git(dir, 'rm', '-q', 'media-src/frames/frame-01.svg', 'media-src/frames/frame-01.json');
  git(dir, 'commit', '-q', '-m', 'chore: remove frame with trailers\n\nAuthored-With: vectorcraft-cli 0.13.1\nReviewed-By: Test Reviewer\n');
  assert.doesNotThrow(() => validateCommitTrailers('HEAD~1..HEAD', { cwd: dir }));
});

test('deleting only the master (orphan sidecar retained) fails', () => {
  const dir = makeRepo();
  writeMedia(dir);
  commitMedia(dir, GOOD_TRAILERS);
  git(dir, 'rm', '-q', 'media-src/frames/frame-01.svg');
  git(dir, 'commit', '-q', '-m', 'chore: remove master only\n\nAuthored-With: vectorcraft-cli 0.13.1\nReviewed-By: Test Reviewer\n');
  assert.throws(
    () => validateCommitTrailers('HEAD~1..HEAD', { cwd: dir }),
    /orphan/
  );
});

test('renaming master and sidecar together passes', () => {
  const dir = makeRepo();
  writeMedia(dir);
  commitMedia(dir, GOOD_TRAILERS);
  git(dir, 'mv', 'media-src/frames/frame-01.svg', 'media-src/frames/frame-09.svg');
  git(dir, 'mv', 'media-src/frames/frame-01.json', 'media-src/frames/frame-09.json');
  git(dir, 'commit', '-q', '-m', 'chore: rename frame\n\nAuthored-With: vectorcraft-cli 0.13.1\nReviewed-By: Test Reviewer\n');
  assert.doesNotThrow(() => validateCommitTrailers('HEAD~1..HEAD', { cwd: dir }));
});

test('resolveRange uses the push event before..after range when payload exists', () => {
  const dir = makeRepo();
  const payloadPath = path.join(dir, 'event.json');
  fs.writeFileSync(payloadPath, JSON.stringify({ before: 'a'.repeat(40), after: 'b'.repeat(40) }));
  const saved = {
    event: process.env.GITHUB_EVENT_NAME,
    path: process.env.GITHUB_EVENT_PATH,
    range: process.env.GIT_RANGE,
    base: process.env.GITHUB_BASE_REF
  };
  process.env.GITHUB_EVENT_NAME = 'push';
  process.env.GITHUB_EVENT_PATH = payloadPath;
  delete process.env.GITHUB_BASE_REF;
  delete process.env.GIT_RANGE;
  try {
    assert.equal(resolveRange({ cwd: dir }), `${'a'.repeat(40)}..${'b'.repeat(40)}`);
  } finally {
    for (const [k, v] of [['GITHUB_EVENT_NAME', saved.event], ['GITHUB_EVENT_PATH', saved.path], ['GIT_RANGE', saved.range], ['GITHUB_BASE_REF', saved.base]]) {
      if (v === undefined) delete process.env[k]; else process.env[k] = v;
    }
  }
});

test('resolveRange uses HEAD^1..HEAD in push-event context', () => {
  const saved = {
    event: process.env.GITHUB_EVENT_NAME,
    path: process.env.GITHUB_EVENT_PATH,
    range: process.env.GIT_RANGE,
    base: process.env.GITHUB_BASE_REF
  };
  process.env.GITHUB_EVENT_NAME = 'push';
  // Actions runners always set GITHUB_EVENT_PATH (with a real payload);
  // the fallback path must be exercised with it absent.
  delete process.env.GITHUB_EVENT_PATH;
  delete process.env.GITHUB_BASE_REF;
  delete process.env.GIT_RANGE;
  try {
    assert.equal(resolveRange(), 'HEAD^1..HEAD');
  } finally {
    for (const [k, v] of [['GITHUB_EVENT_NAME', saved.event], ['GITHUB_EVENT_PATH', saved.path], ['GIT_RANGE', saved.range], ['GITHUB_BASE_REF', saved.base]]) {
      if (v === undefined) delete process.env[k]; else process.env[k] = v;
    }
  }
});

test('FORWARD_ONLY_BASE is a full SHA and resolveRange yields a ..HEAD range', () => {
  assert.match(FORWARD_ONLY_BASE, /^[0-9a-f]{40}$/);
  // Isolate every Actions env input: runners set EVENT_NAME/PATH (and
  // BASE_REF on PRs), any of which legitimately changes the resolved
  // range (e.g. push payload before..after does not end with ..HEAD).
  const saved = {
    event: process.env.GITHUB_EVENT_NAME,
    path: process.env.GITHUB_EVENT_PATH,
    range: process.env.GIT_RANGE,
    base: process.env.GITHUB_BASE_REF
  };
  delete process.env.GITHUB_EVENT_NAME;
  delete process.env.GITHUB_EVENT_PATH;
  delete process.env.GITHUB_BASE_REF;
  delete process.env.GIT_RANGE;
  try {
    const range = resolveRange({ cwd: path.dirname(SCRIPT_PATH) });
    assert.match(range, /\.\.HEAD$/);
  } finally {
    for (const [k, v] of [['GITHUB_EVENT_NAME', saved.event], ['GITHUB_EVENT_PATH', saved.path], ['GIT_RANGE', saved.range], ['GITHUB_BASE_REF', saved.base]]) {
      if (v === undefined) delete process.env[k]; else process.env[k] = v;
    }
  }
});
