import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import sharp from 'sharp';
import { FIDELITY_THRESHOLDS, assertFidelity, measureFidelity } from '../../scripts/delivery-fidelity.mjs';

// T014: thresholds and assertFidelity semantics (standard throws,
// light warns), plus measureFidelity against real ffmpeg output —
// regression cover for the stderr-discarding parse bug that made
// every measurement fall back to {ssim: 1, psnr: 99} (cycle #11).

test('FIDELITY_THRESHOLDS pins the T014 values (psnrFloor recalibrated 30->25, see delivery-fidelity.mjs)', () => {
  assert.deepEqual({ ...FIDELITY_THRESHOLDS }, { ssimStandard: 0.95, ssimLight: 0.9, psnrFloor: 25 });
});

test('assertFidelity standard: passes above thresholds, throws below them', () => {
  assert.doesNotThrow(() => assertFidelity({ ssim: 0.99, psnr: 40 }, { light: false }));
  assert.throws(() => assertFidelity({ ssim: 0.94, psnr: 40 }, { light: false }), /standard variant SSIM/);
  assert.throws(() => assertFidelity({ ssim: 0.99, psnr: 24.9 }, { light: false }), /PSNR 24\.9 below 25/);
  assert.throws(() => assertFidelity({ ssim: 0.99, psnr: NaN }, { light: false }), /PSNR/);
});

test('assertFidelity light: SSIM below floor warns instead of throwing', () => {
  const warnings = [];
  const originalWarn = console.warn;
  console.warn = (...args) => warnings.push(args.join(' '));
  try {
    assert.doesNotThrow(() => assertFidelity({ ssim: 0.85, psnr: 40 }, { light: true }));
    assert.throws(() => assertFidelity({ ssim: 0.99, psnr: 10 }, { light: true }), /PSNR/);
  } finally {
    console.warn = originalWarn;
  }
  assert.equal(warnings.length, 1);
  assert.match(warnings[0], /light variant SSIM/);
});

async function solidPng(dir, name, color) {
  const file = path.join(dir, name);
  await sharp({ create: { width: 64, height: 64, channels: 3, background: color } }).png().toFile(file);
  return file;
}

test('measureFidelity parses real ffmpeg stats instead of masked defaults', async () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'fidelity-'));
  const black = await solidPng(dir, 'black.png', '#000000');
  const grey = await solidPng(dir, 'grey.png', '#808080');
  const result = await measureFidelity(black, grey);
  assert.ok(result.ssim < 0.1, `expected near-zero SSIM for black-vs-grey, got ${result.ssim}`);
  assert.ok(result.psnr < 30, `expected low PSNR for black-vs-grey, got ${result.psnr}`);
  assert.throws(() => assertFidelity(result, { light: false }), /PSNR/);
});

test('measureFidelity fails closed on missing, corrupt or mismatched inputs', async () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'fidelity-'));
  const grey = await solidPng(dir, 'grey.png', '#808080');
  const corrupt = path.join(dir, 'corrupt.png');
  fs.writeFileSync(corrupt, 'not an image');
  const small = path.join(dir, 'small.png');
  await sharp({ create: { width: 32, height: 32, channels: 3, background: '#808080' } }).png().toFile(small);

  await assert.rejects(() => measureFidelity(path.join(dir, 'missing.png'), grey), /fidelity measurement failed/);
  await assert.rejects(() => measureFidelity(corrupt, grey), /fidelity measurement failed/);
  await assert.rejects(() => measureFidelity(small, grey), /fidelity measurement failed/);
});

test('measureFidelity of identical images passes the standard gate', async () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'fidelity-'));
  const grey = await solidPng(dir, 'grey.png', '#808080');
  const result = await measureFidelity(grey, grey);
  assert.ok(result.ssim >= 0.99, `expected SSIM ~1 for identical images, got ${result.ssim}`);
  assert.doesNotThrow(() => assertFidelity(result, { light: false }));
});
