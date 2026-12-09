import { test } from 'node:test';
import assert from 'node:assert/strict';
import { verifySidecar, findOrphanSidecars } from '../../scripts/sidecar.mjs';
import crypto from 'node:crypto';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';

// T019 (integration): digest and orphan-sidecar behavior end-to-end
// on a temporary media-src tree through the public sidecar API —
// replacing the former assert.ok(true) placeholder.

function makeTree() {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'artcraft-sidecar-'));
  const frames = path.join(dir, 'media-src', 'frames');
  fs.mkdirSync(frames, { recursive: true });
  return { dir, frames };
}

function writeMaster(frames, name, content) {
  const masterPath = path.join(frames, name);
  fs.writeFileSync(masterPath, content);
  const digest = crypto.createHash('sha256').update(content).digest('hex');
  const doc = {
    schemaVersion: '1.0',
    subject: { name, digest: { sha256: digest } },
    provenance: { tool: 'vectorcraft-cli', toolVersion: '0.13.1', timestamp: '2026-10-18T00:00:00Z', author: 'maintainer' },
    review: { reviewer: 'maintainer', reviewedAt: '2026-10-18T00:00:00Z', oversight: 'human_authored', notes: 'integration fixture', decision: 'approve' }
  };
  const sidecarPath = masterPath.replace(/\.[^.]+$/, '.json');
  fs.writeFileSync(sidecarPath, JSON.stringify(doc, null, 2));
  return { masterPath, sidecarPath };
}

test('digest integration: matching pair verifies, tampered master fails', () => {
  const { frames } = makeTree();
  const { masterPath, sidecarPath } = writeMaster(frames, 'frame-01.svg', '<svg>original</svg>\n');
  assert.doesNotThrow(() => verifySidecar(masterPath, sidecarPath));
  fs.writeFileSync(masterPath, '<svg>tampered after review</svg>\n');
  assert.throws(() => verifySidecar(masterPath, sidecarPath), /digest mismatch/);
});

test('orphan integration: sidecar without master is detected, pairs are not', () => {
  const { dir, frames } = makeTree();
  writeMaster(frames, 'frame-01.svg', '<svg>paired</svg>\n');
  const orphan = path.join(frames, 'frame-02.json');
  fs.writeFileSync(orphan, JSON.stringify({ schemaVersion: '1.0' }));
  assert.deepEqual(findOrphanSidecars(dir), [orphan]);
  fs.rmSync(orphan);
  assert.deepEqual(findOrphanSidecars(dir), []);
});
