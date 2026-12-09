import { test, expect } from '@playwright/test';
import { readFileSync } from 'node:fs';
import { openPlayer } from './helpers.js';

// T021/FR-009 (spec 003): DPR>1 coverage. Emulate deviceScaleFactor: 2 and
// verify the production manifest carries no dead srcset candidate (every
// candidate must fit the frame's declared width, whose masters are capped
// at 1200px) and the rendered frame is not a broken image. Browser
// upscaling at DPR>=2 is expected and is not a failure (T021 criteria).
test.use({ deviceScaleFactor: 2 });

function srcsetWidths(value) {
  return value
    .split(',')
    .map((candidate) => candidate.trim())
    .filter(Boolean)
    .map((candidate) => {
      const match = candidate.match(/(\d+)w$/);
      return match ? Number(match[1]) : null;
    });
}

test('production manifest srcsets contain no candidate wider than its frame', async () => {
  const manifest = JSON.parse(readFileSync('src/data/story.json', 'utf8'));
  const frames = manifest.scenes.flatMap((scene) => scene.frames ?? []);
  expect(frames.length).toBeGreaterThan(0);

  for (const frame of frames) {
    const { image } = frame;
    const srcsets = [image.avifSrcset, image.webpSrcset, image.fallbackSrcset].filter(Boolean);
    expect(srcsets.length, `${frame.id} must declare responsive srcsets`).toBeGreaterThan(0);
    for (const srcset of srcsets) {
      const widths = srcsetWidths(srcset);
      expect(widths.length, `${frame.id}: srcset must declare at least one candidate`).toBeGreaterThan(0);
      expect(widths.every((width) => width !== null), `${frame.id}: every candidate carries an Nw descriptor`).toBe(true);
      for (const width of widths) {
        expect(width, `${frame.id}: candidate ${width}w exceeds declared width ${image.width}`).toBeLessThanOrEqual(image.width);
      }
    }
  }
});

test('DPR 2 renders the first production frame unbroken within the master ceiling', async ({ page }) => {
  await openPlayer(page, 'src/data/story.json', { pause: true });

  const dpr = await page.evaluate(() => window.devicePixelRatio);
  expect(dpr).toBeGreaterThanOrEqual(2);

  await page.waitForFunction(() => {
    const image = document.querySelector('#frame-image');
    return image && image.complete && image.naturalWidth > 0;
  });

  const state = await page.evaluate(() => {
    const image = document.querySelector('#frame-image');
    const picture = image.closest('picture');
    const srcsets = [
      ...(picture ? [...picture.querySelectorAll('source')].map((s) => s.getAttribute('srcset') ?? '') : []),
      image.getAttribute('srcset') ?? ''
    ].filter(Boolean);
    return { naturalWidth: image.naturalWidth, currentSrc: image.currentSrc, srcsets };
  });

  // No broken-image state on the rendered element. Its reported
  // naturalWidth follows the `sizes="100vw"` resolution (1280 on a 1280px
  // viewport at any DPR — probed 2026-12-08), so the master ceiling is
  // asserted on the selected resource itself, loaded directly below.
  expect(state.naturalWidth).toBeGreaterThan(0);

  const selectedIntrinsic = await page.evaluate((src) => new Promise((resolve) => {
    const img = new Image();
    img.onload = () => resolve(img.naturalWidth);
    img.onerror = () => resolve(null);
    img.src = src;
  }), state.currentSrc);
  expect(selectedIntrinsic, `selected resource ${state.currentSrc} must load unbroken`).not.toBeNull();
  expect(selectedIntrinsic).toBeLessThanOrEqual(1200);

  // The candidate the browser selected for DPR 2 also fits the ceiling.
  const selected = state.currentSrc.match(/-(\d+)\.[a-z0-9]+(?:\?.*)?$/i);
  expect(selected, `selected candidate ${state.currentSrc} must carry its width`).not.toBeNull();
  expect(Number(selected[1])).toBeLessThanOrEqual(1200);

  // No dead entry reaches the DOM.
  expect(state.srcsets.length, 'rendered picture must declare srcsets').toBeGreaterThan(0);
  for (const srcset of state.srcsets) {
    for (const width of srcsetWidths(srcset)) {
      expect(width).toBeLessThanOrEqual(1200);
    }
  }
});
