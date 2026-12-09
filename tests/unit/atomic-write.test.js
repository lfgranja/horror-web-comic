import { test } from 'node:test';
import assert from 'node:assert/strict';
import { writeFileAtomic } from '../../scripts/atomic-write.mjs';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';

// T016 deepened: happy path, overwrite, nested creation, no temp
// leftovers, and failure atomicity (a failed rename leaves the
// original target intact and cleans up its temp file).

function tmpEntries(dir) {
  return fs.readdirSync(dir).filter((e) => e.endsWith('.tmp'));
}

test('writeFileAtomic writes file and leaves no temp entries', async () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'aw-'));
  const target = path.join(dir, 'out.txt');
  await writeFileAtomic(target, 'hello');
  assert.equal(fs.readFileSync(target, 'utf8'), 'hello');
  assert.deepEqual(tmpEntries(dir), []);
});

test('writeFileAtomic overwrites an existing file atomically', async () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'aw-'));
  const target = path.join(dir, 'out.txt');
  await writeFileAtomic(target, 'first');
  await writeFileAtomic(target, 'second');
  assert.equal(fs.readFileSync(target, 'utf8'), 'second');
  assert.deepEqual(tmpEntries(dir), []);
});

test('writeFileAtomic creates nested parent directories', async () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'aw-'));
  const target = path.join(dir, 'a', 'b', 'c', 'out.txt');
  await writeFileAtomic(target, 'nested');
  assert.equal(fs.readFileSync(target, 'utf8'), 'nested');
});

test('writeFileAtomic failure leaves the original target intact and no temp behind', async () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'aw-'));
  const targetDir = path.join(dir, 'target-dir');
  fs.mkdirSync(targetDir);
  // Renaming a file onto an existing directory must fail; the temp
  // file must be cleaned up and the directory untouched.
  await assert.rejects(() => writeFileAtomic(targetDir, 'payload'));
  assert.ok(fs.statSync(targetDir).isDirectory());
  assert.deepEqual(tmpEntries(dir), []);
});
