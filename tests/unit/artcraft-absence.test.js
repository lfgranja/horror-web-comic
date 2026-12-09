import { test } from 'node:test';
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

// T022b (SC-005/FR-013(g)): no ArtCraft binaries inside the
// repository — tracked files, installed packages, or repo-local bin
// surfaces. Replaces the former assert.ok(true) placeholder.
//
// Scope note (verified 2026-12-09): the maintainer host has the
// authoring CLI itself at /usr/bin/vectorcraft-cli (outside the
// repo), which is tooling, not a repository binary. The literal
// host-PATH absence question is tracked separately by issue #53
// (T031a); this test enforces the repository-scoped surfaces
// fail-closed, which are greenfield-identical in CI.

const REPO_ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');
const NAME_RE = /artcraft|vectorcraft/i;
const BINARY_RE = /\.(exe|dll|so|dylib|bin|o|a|obj)$/i;

test('no ArtCraft binary is tracked in git', () => {
  const out = execFileSync('git', ['-C', REPO_ROOT, 'ls-files', '-s'], { encoding: 'utf8' });
  const offenders = [];
  for (const line of out.split('\n').filter(Boolean)) {
    const match = line.match(/^(\d+)\s+\S+\s+\d+\t(.+)$/);
    assert.ok(match, `unparseable ls-files line: ${line}`);
    const [, mode, file] = match;
    if (NAME_RE.test(file) && (mode === '100755' || BINARY_RE.test(file))) {
      offenders.push(`${mode} ${file}`);
    }
  }
  assert.deepEqual(offenders, []);
});

test('no ArtCraft package or executable is installed under node_modules', () => {
  const modulesDir = path.join(REPO_ROOT, 'node_modules');
  if (!fs.existsSync(modulesDir)) return; // npm ci not run in this checkout
  const topLevel = fs.readdirSync(modulesDir).filter((e) => NAME_RE.test(e));
  assert.deepEqual(topLevel, []);
  const binDir = path.join(modulesDir, '.bin');
  if (fs.existsSync(binDir)) {
    assert.deepEqual(fs.readdirSync(binDir).filter((e) => NAME_RE.test(e)), []);
  }
});

test('no ArtCraft executable hides in a repo-local PATH entry', () => {
  const pathEntries = (process.env.PATH || '').split(path.delimiter).filter(Boolean);
  const repoLocal = pathEntries.filter((entry) => {
    const resolved = path.resolve(entry);
    return resolved === REPO_ROOT || resolved.startsWith(REPO_ROOT + path.sep);
  });
  for (const dir of repoLocal) {
    if (!fs.existsSync(dir)) continue;
    const hits = fs.readdirSync(dir).filter((e) => NAME_RE.test(e));
    assert.deepEqual(hits, [], `${dir} contains ArtCraft-named entries`);
  }
});
