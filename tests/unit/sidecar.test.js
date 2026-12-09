import { test } from 'node:test';
import assert from 'node:assert/strict';
import { validateSidecarSchema, verifySidecar, findOrphanSidecars } from '../../scripts/sidecar.mjs';
import crypto from 'node:crypto';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';

function validDoc() {
  return {
    schemaVersion: '1.0',
    subject: { name: 'frame-01.svg', digest: { sha256: 'a'.repeat(64) } },
    provenance: { tool: 'vectorcraft-cli', toolVersion: '0.13.1', timestamp: '2026-10-18T00:00:00Z', author: 'maintainer' },
    review: { reviewer: 'maintainer', reviewedAt: '2026-10-18T00:00:00Z', oversight: 'human_authored', notes: 'ok', decision: 'approve' }
  };
}

test('validateSidecarSchema accepts a valid doc', () => {
  assert.doesNotThrow(() => validateSidecarSchema(validDoc()));
});

test('validateSidecarSchema rejects unknown fields at every level', () => {
  const top = validDoc(); top.foo = 'bar';
  assert.throws(() => validateSidecarSchema(top), /unknown field: foo/);
  const subject = validDoc(); subject.subject.extra = 1;
  assert.throws(() => validateSidecarSchema(subject), /unknown subject field/);
  const provenance = validDoc(); provenance.provenance.extra = 1;
  assert.throws(() => validateSidecarSchema(provenance), /unknown provenance field/);
  const review = validDoc(); review.review.extra = 1;
  assert.throws(() => validateSidecarSchema(review), /unknown review field/);
});

test('validateSidecarSchema rejects bad version, digest, timestamp and enums', () => {
  const version = validDoc(); version.schemaVersion = '2.0';
  assert.throws(() => validateSidecarSchema(version), /schemaVersion/);
  const digest = validDoc(); digest.subject.digest.sha256 = 'xyz';
  assert.throws(() => validateSidecarSchema(digest), /sha256/);
  const timestamp = validDoc(); timestamp.provenance.timestamp = '2026-10-18';
  assert.throws(() => validateSidecarSchema(timestamp), /ISO-8601 UTC/);
  const oversight = validDoc(); oversight.review.oversight = 'robot';
  assert.throws(() => validateSidecarSchema(oversight), /oversight/);
  const decision = validDoc(); decision.review.decision = 'defer';
  assert.throws(() => validateSidecarSchema(decision), /decision/);
  const missingAuthor = validDoc(); delete missingAuthor.provenance.author;
  assert.throws(() => validateSidecarSchema(missingAuthor), /author/);
});

test('validateSidecarSchema rejects unsafe input URIs', () => {
  const doc = validDoc();
  doc.inputs = [{ uri: 'https://example.com/x.png', digest: { sha256: 'b'.repeat(64) } }];
  assert.throws(() => validateSidecarSchema(doc), /unsafe inputs/);
});

function writePair(dir, masterContent, docOverrides = {}) {
  fs.mkdirSync(path.join(dir, 'media-src', 'frames'), { recursive: true });
  const master = path.join(dir, 'media-src', 'frames', 'frame-01.svg');
  fs.writeFileSync(master, masterContent);
  const digest = crypto.createHash('sha256').update(masterContent).digest('hex');
  const doc = validDoc();
  doc.subject.digest.sha256 = digest;
  Object.assign(doc, docOverrides);
  const sidecar = path.join(dir, 'media-src', 'frames', 'frame-01.json');
  fs.writeFileSync(sidecar, JSON.stringify(doc, null, 2));
  return { master, sidecar };
}

test('verifySidecar accepts a matching master/sidecar pair on disk', () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'sidecar-'));
  const { master, sidecar } = writePair(dir, '<svg>one</svg>\n');
  assert.doesNotThrow(() => verifySidecar(master, sidecar));
});

test('verifySidecar throws on digest mismatch and on subject-name mismatch', () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'sidecar-'));
  const { master, sidecar } = writePair(dir, '<svg>one</svg>\n');
  fs.writeFileSync(master, '<svg>tampered</svg>\n');
  assert.throws(() => verifySidecar(master, sidecar), /digest mismatch/);

  const second = writePair(dir, '<svg>two</svg>\n');
  const doc = JSON.parse(fs.readFileSync(second.sidecar, 'utf8'));
  doc.subject.name = 'other.svg';
  doc.subject.digest.sha256 = crypto.createHash('sha256').update('<svg>two</svg>\n').digest('hex');
  fs.writeFileSync(second.sidecar, JSON.stringify(doc, null, 2));
  assert.throws(() => verifySidecar(second.master, second.sidecar), /subject\.name/);
});

test('verifySidecar throws orphan when the master is missing', () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'sidecar-'));
  const { master, sidecar } = writePair(dir, '<svg>one</svg>\n');
  fs.rmSync(master);
  assert.throws(() => verifySidecar(master, sidecar), /orphan sidecar/);
});

test('findOrphanSidecars flags unpaired sidecars and leaves pairs alone', () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'sidecar-tree-'));
  writePair(dir, '<svg>one</svg>\n');
  const orphan = path.join(dir, 'media-src', 'frames', 'frame-99.json');
  fs.writeFileSync(orphan, JSON.stringify(validDoc()));
  const orphans = findOrphanSidecars(dir);
  assert.deepEqual(orphans, [orphan]);
});
