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
// repo), which is tooling, not a repository binary. T022b's literal
// text says "PATH" unqualified; this test deliberately narrows that
// surface to repo-local PATH entries (the repository-controllable
// part, greenfield-identical in CI) and documents the narrowing
// here rather than silently weakening it. The literal host-PATH
// absence question remains tracked — and open — by issue #53
// (T031a): closing #41 does not close that question.

const REPO_ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');
const NAME_RE = /artcraft|vectorcraft/i;
const BINARY_RE = /\.(exe|dll|so|dylib|bin|o|a|obj)$/i;

test('no ArtCraft binary is tracked in git', () => {
  // -z: NUL-separated raw paths (immune to core.quotePath quoting,
  // which would hide non-ASCII/special names from a regex scan).
  const out = execFileSync('git', ['-C', REPO_ROOT, 'ls-files', '-s', '-z'], { encoding: 'utf8' });
  const offenders = [];
  for (const entry of out.split('\0').filter(Boolean)) {
    const match = entry.match(/^(\d+)\s+\S+\s+\d+\t(.+)$/s);
    assert.ok(match, `unparseable ls-files entry: ${JSON.stringify(entry)}`);
    const [, mode, file] = match;
    if (NAME_RE.test(file) && (mode === '100755' || BINARY_RE.test(file))) {
      offenders.push(`${mode} ${file}`);
    }
  }
  assert.deepEqual(offenders, []);
});

test('no ArtCraft package or executable is installed under node_modules', () => {
  const modulesDir = path.join(REPO_ROOT, 'node_modules');
  assert.ok(fs.existsSync(modulesDir), 'node_modules missing — run npm ci first');
  const names = [];
  for (const entry of fs.readdirSync(modulesDir, { withFileTypes: true })) {
    if (entry.name.startsWith('@') && entry.isDirectory()) {
      for (const child of fs.readdirSync(path.join(modulesDir, entry.name))) {
        names.push(`${entry.name}/${child}`);
      }
    } else {
      names.push(entry.name);
    }
  }
  assert.deepEqual(names.filter((e) => NAME_RE.test(e)), []);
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
