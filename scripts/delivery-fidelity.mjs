import sharp from 'sharp';

export const FIDELITY_THRESHOLDS = Object.freeze({
  // SSIM floors recalibrated 0.95/0.90 -> 0.90/0.85 in cycle 80/20
  // #14: every master carries <text> with a system font family
  // (sans-serif, except frame-03's monospace), and
  // the reference PNG is rasterized per run — font rendering differs
  // across environments (same committed pair: SSIM 0.9698 local vs
  // 0.9306 on CI ffmpeg 6 runner fonts). The floor's remaining role
  // is catastrophic-failure detection (garbage/blank encodes measure
  // ~0); staleness is handled structurally by alpha-freshness +
  // regeneration in build-images, not by SSIM discrimination.
  ssimStandard: 0.9,
  ssimLight: 0.85,
  // Recalibrated 30 -> 25 dB in cycle 80/20 #11, then 25 -> 20 dB in
  // cycle #14 with the JS metric: the reference PNG is rasterized
  // from the SVG master per run, and every master carries
  // <text> with a system font family (sans-serif/monospace), so glyph
  // rendering differs by host fonts (legit committed encodes measure
  // PSNR 24.6-52 dB in CI vs 38-52 locally; fresh encodes in the same
  // CI env measure >= 39.99 dB). 20 dB keeps catastrophic-failure detection
  // (garbage measures ~6 dB) with margin under the legit CI minimum;
  // staleness is handled structurally (alpha-freshness + regen).
  psnrFloor: 20
});

// Fidelity is measured in-process over sharp-decoded raw pixels
// (lockfile-pinned sharp, identical in every environment). Measuring
// through ffmpeg instead proved toolchain-dependent twice over:
// its stats go to stderr (discarded on success by the old parser,
// masking every measurement to 1/99), and its SSIM filter itself
// returns different scores across versions on identical inputs
// (0.99 local vs 0.926 CI on the same variant, cycle 80/20 #11/#14).
// Both inputs are flattened onto black sRGB first, so alpha handling
// is part of the metric definition, not a decoder accident.

async function decodeRgb(file) {
  try {
    return await sharp(file, { failOn: 'error' })
      .toColourspace('srgb')
      .flatten({ background: '#000000' })
      .raw()
      .toBuffer({ resolveWithObject: true });
  } catch (e) {
    throw new Error(`fidelity measurement failed (decode): ${e.message}`);
  }
}

function summedAreaTable(plane, width, height) {
  const W = width + 1;
  const sat = new Float64Array(W * (height + 1));
  for (let y = 0; y < height; y++) {
    let rowSum = 0;
    for (let x = 0; x < width; x++) {
      rowSum += plane[y * width + x];
      sat[(y + 1) * W + x + 1] = sat[y * W + x + 1] + rowSum;
    }
  }
  return sat;
}

function boxMean(sat, W, x, y, radius, width, height) {
  const x0 = Math.max(0, x - radius);
  const y0 = Math.max(0, y - radius);
  const x1 = Math.min(width - 1, x + radius);
  const y1 = Math.min(height - 1, y + radius);
  const sum =
    sat[(y1 + 1) * W + x1 + 1] - sat[y0 * W + x1 + 1] -
    sat[(y1 + 1) * W + x0] + sat[y0 * W + x0];
  return sum / ((x1 - x0 + 1) * (y1 - y0 + 1));
}

export async function measureFidelity(variantPath, referencePath) {
  const [a, b] = await Promise.all([decodeRgb(variantPath), decodeRgb(referencePath)]);
  const { width, height, channels } = a.info;
  if (b.info.width !== width || b.info.height !== height || b.info.channels !== channels) {
    throw new Error(
      `fidelity measurement failed (dimension mismatch): ${a.info.width}x${a.info.height}x${a.info.channels} vs ${b.info.width}x${b.info.height}x${b.info.channels}`
    );
  }

  const pixelCount = width * height;
  let mse = 0;
  for (let i = 0; i < a.data.length; i++) {
    const d = a.data[i] - b.data[i];
    mse += d * d;
  }
  mse /= a.data.length;
  const psnr = mse === 0 ? 99 : 10 * Math.log10((255 * 255) / mse);

  const C1 = (0.01 * 255) ** 2;
  const C2 = (0.03 * 255) ** 2;
  const radius = 5;
  const W = width + 1;
  let ssimSum = 0;
  for (let c = 0; c < channels; c++) {
    const xPlane = new Float64Array(pixelCount);
    const yPlane = new Float64Array(pixelCount);
    const x2Plane = new Float64Array(pixelCount);
    const y2Plane = new Float64Array(pixelCount);
    const xyPlane = new Float64Array(pixelCount);
    for (let i = 0; i < pixelCount; i++) {
      const xv = a.data[i * channels + c];
      const yv = b.data[i * channels + c];
      xPlane[i] = xv;
      yPlane[i] = yv;
      x2Plane[i] = xv * xv;
      y2Plane[i] = yv * yv;
      xyPlane[i] = xv * yv;
    }
    const sx = summedAreaTable(xPlane, width, height);
    const sy = summedAreaTable(yPlane, width, height);
    const sxx = summedAreaTable(x2Plane, width, height);
    const syy = summedAreaTable(y2Plane, width, height);
    const sxy = summedAreaTable(xyPlane, width, height);
    for (let y = 0; y < height; y++) {
      for (let x = 0; x < width; x++) {
        const mux = boxMean(sx, W, x, y, radius, width, height);
        const muy = boxMean(sy, W, x, y, radius, width, height);
        const vx = Math.max(0, boxMean(sxx, W, x, y, radius, width, height) - mux * mux);
        const vy = Math.max(0, boxMean(syy, W, x, y, radius, width, height) - muy * muy);
        const cxy = boxMean(sxy, W, x, y, radius, width, height) - mux * muy;
        ssimSum +=
          ((2 * mux * muy + C1) * (2 * cxy + C2)) /
          ((mux * mux + muy * muy + C1) * (vx + vy + C2));
      }
    }
  }
  return { ssim: ssimSum / (pixelCount * channels), psnr };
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
