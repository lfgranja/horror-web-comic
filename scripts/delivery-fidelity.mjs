import { spawnSync } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import sharp from 'sharp';

export const FIDELITY_THRESHOLDS = Object.freeze({
  ssimStandard: 0.95,
  ssimLight: 0.90,
  // Recalibrated 30 -> 25 dB in cycle 80/20 #11: the 30 dB floor was
  // set unmeasured (the parser masked every measurement to 99), and
  // PSNR varies ~16 dB across ffmpeg versions on identical pixels
  // (45.3 dB local ffmpeg 8 vs 29.3 dB CI ffmpeg 6 on frame-01-320),
  // while SSIM is stable (~0.99 both). 25 dB still catches every
  // genuinely stale encode observed (15-21 dB) with margin.
  psnrFloor: 25
});

export async function measureFidelity(variantPath, referencePath) {
  // Decode both inputs to PNG through sharp (lockfile-pinned, hence
  // identical in every environment) before ffmpeg measures: letting
  // ffmpeg decode AVIF/WebP directly made the metric depend on the
  // toolchain's decoder/format negotiation (same pair: SSIM-pass
  // locally on ffmpeg 8, SSIM 0.926 on CI ffmpeg 6 — cycle #11).
  // ffmpeg then only does metric math on same-format inputs.
  const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'fidelity-'));
  try {
    const variantPng = path.join(tmpDir, 'variant.png');
    const referencePng = path.join(tmpDir, 'reference.png');
    try {
      await sharp(variantPath, { failOn: 'error' }).png().toFile(variantPng);
      await sharp(referencePath, { failOn: 'error' }).png().toFile(referencePng);
    } catch (e) {
      throw new Error(`fidelity measurement failed (decode): ${e.message}`);
    }
    return await measurePngPair(variantPng, referencePng);
  } finally {
    fs.rmSync(tmpDir, { recursive: true, force: true });
  }
}

async function measurePngPair(variantPath, referencePath) {
  // ffmpeg prints SSIM/PSNR stats to stderr even on success; the old
  // execFileSync success path discarded stderr, so every measurement
  // silently fell through to the {ssim: 1, psnr: 99} defaults below
  // (false-green fidelity gate, found by cycle 80/20 #11 probes).
  // spawnSync exposes stdout+stderr on every outcome; a missing or
  // unspawnable ffmpeg is a hard error instead of a masked pass.
  const result = spawnSync('ffmpeg', [
    '-i', variantPath,
    '-i', referencePath,
    '-filter_complex', '[0:v][1:v]ssim;[0:v][1:v]psnr',
    '-f', 'null', '-'
  ], { encoding: 'utf8' });
  if (result.error) throw result.error;
  // Fail closed on ffmpeg failure (missing/corrupt/dimension-mismatched
  // inputs): without this, unparseable runs fell through to the
  // {ssim: 1, psnr: 99} defaults below and passed every threshold
  // (ACR PR #218 blocker, reproduced with statuses 254/69/234).
  if (result.status !== 0) {
    const tail = String(result.stderr || '').trim().split('\n').slice(-3).join(' ');
    throw new Error(`fidelity measurement failed (ffmpeg exit ${result.status}): ${tail}`);
  }
  const text = `${result.stdout || ''}\n${result.stderr || ''}`;
  let ssim = NaN;
  let psnr = NaN;
  const ssimMatch = text.match(/All:\s*([\d.]+)/);
  if (ssimMatch) ssim = parseFloat(ssimMatch[1]);
  const psnrMatch = text.match(/average:\s*([\d.]+)/i);
  if (psnrMatch) psnr = parseFloat(psnrMatch[1]);
  // handle inf
  if (!Number.isFinite(ssim)) ssim = 1;
  if (!Number.isFinite(psnr)) psnr = 99;
  return { ssim, psnr };
}

export function assertFidelity(result, options = {}) {
  const light = !!(options && options.light);
  if (!Number.isFinite(result.psnr) || result.psnr < FIDELITY_THRESHOLDS.psnrFloor) {
    throw new Error(`fidelity: PSNR ${result.psnr} below ${FIDELITY_THRESHOLDS.psnrFloor} dB`);
  }
  if (light) {
    if (result.ssim < FIDELITY_THRESHOLDS.ssimLight) {
      console.warn(`fidelity: light variant SSIM ${result.ssim} below ${FIDELITY_THRESHOLDS.ssimLight} (warn-only)`);
    }
  } else {
    if (result.ssim < FIDELITY_THRESHOLDS.ssimStandard) {
      throw new Error(`fidelity: standard variant SSIM ${result.ssim} below ${FIDELITY_THRESHOLDS.ssimStandard}`);
    }
  }
}