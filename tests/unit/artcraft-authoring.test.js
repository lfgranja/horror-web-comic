import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import crypto from 'node:crypto';
import { buildImages, MAX_STANDARD_BYTES, MAX_LIGHT_BYTES } from '../../scripts/build-images.mjs';

// T017 (integration): the authoring flow end-to-end in a temporary
// root — one authored master (with digest-correct sidecar) through
// buildImages() produces the complete variant set inside the byte
// budgets, with no unreferenced extras — replacing the former
// assert.ok(true) placeholder.

const SVG = '<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="800" viewBox="0 0 1200 800"><rect width="1200" height="800" fill="#223344"/><circle cx="600" cy="400" r="120" fill="#cc8844"/></svg>\n';

function makeAuthoringRoot() {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), 'artcraft-authoring-'));
  const framesDir = path.join(root, 'media-src', 'frames');
  fs.mkdirSync(framesDir, { recursive: true });
  fs.writeFileSync(path.join(framesDir, 'frame-01.svg'), SVG);
  const digest = crypto.createHash('sha256').update(SVG).digest('hex');
  const sidecar = {
    schemaVersion: '1.0',
    subject: { name: 'frame-01.svg', digest: { sha256: digest } },
    provenance: { tool: 'vectorcraft-cli', toolVersion: '0.13.1', timestamp: '2026-10-18T00:00:00Z', author: 'maintainer' },
    review: { reviewer: 'maintainer', reviewedAt: '2026-10-18T00:00:00Z', oversight: 'human_authored', notes: 'integration fixture', decision: 'approve' }
  };
  fs.writeFileSync(path.join(framesDir, 'frame-01.json'), JSON.stringify(sidecar, null, 2));
  return root;
}

function expectedVariants() {
  const expected = new Set();
  for (const ext of ['avif', 'webp', 'jpg']) {
    expected.add(`frame-01.${ext}`);
    expected.add(`frame-01-light.${ext}`);
    for (const width of [320, 640, 960, 1200]) {
      expected.add(`frame-01-${width}.${ext}`);
      expected.add(`frame-01-light-${width}.${ext}`);
    }
  }
  return expected;
}

test('authoring flow: master in media-src generates the complete bounded variant set', async () => {
  const root = makeAuthoringRoot();
  await buildImages(root);

  const generatedDir = path.join(root, 'assets', 'frames', 'generated');
  const actual = new Set(fs.readdirSync(generatedDir));
  assert.deepEqual([...actual].sort(), [...expectedVariants()].sort());

  for (const name of actual) {
    const { size } = fs.statSync(path.join(generatedDir, name));
    const cap = name.includes('-light') ? MAX_LIGHT_BYTES : MAX_STANDARD_BYTES;
    assert.ok(size > 0 && size <= cap, `${name}: ${size} bytes outside (0, ${cap}]`);
  }
});

test('authoring flow is idempotent: a second buildImages run succeeds unchanged', async () => {
  const root = makeAuthoringRoot();
  await buildImages(root);
  const generatedDir = path.join(root, 'assets', 'frames', 'generated');
  const before = new Map(
    fs.readdirSync(generatedDir).map((name) => [name, fs.statSync(path.join(generatedDir, name)).mtimeMs])
  );
  await buildImages(root);
  for (const [name, mtime] of before) {
    assert.equal(fs.statSync(path.join(generatedDir, name)).mtimeMs, mtime, `${name} was regenerated on the second run`);
  }
});
