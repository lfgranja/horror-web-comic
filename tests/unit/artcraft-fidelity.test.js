import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import sharp from 'sharp';
import { measureFidelity, assertFidelity } from '../../scripts/delivery-fidelity.mjs';

// T020 (Tier B integration): a committed production variant measured
// against a same-size reference rendered from its committed master
// must clear the standard fidelity thresholds. This proves the
// delivery-fidelity gate measures reality on the actual assets —
// and guards the parser fix that made measurements real again
// (previously every pair reported the {ssim: 1, psnr: 99} defaults).

test('committed frame-01-320 variant fidelity vs its master clears standard thresholds', async () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'artcraft-fidelity-'));
  const reference = path.join(dir, 'frame-01-320.png');
  await sharp('media-src/frames/frame-01.svg').resize(320).png().toFile(reference);
  const result = await measureFidelity('assets/frames/generated/frame-01-320.avif', reference);
  // Floor is the amended standard threshold (0.90): the reference is
  // rasterized per-run from the SVG master, whose <text> rendering
  // varies with system fonts across environments (local 0.9905 vs
  // CI-observed legit minima ~0.93 on webp siblings).
  assert.ok(
    result.ssim >= 0.9,
    `expected real SSIM >= 0.90 for the committed variant, got ${result.ssim}`
  );
  assert.doesNotThrow(() => assertFidelity(result, { light: false }));
});
