import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import {
  buildImages,
  QUALITY_FLOORS,
  STANDARD_WIDTHS,
  LIGHT_WIDTHS,
  MAX_STANDARD_SIDE
} from '../../scripts/build-images.mjs';

// T015: unit coverage for the build-images gates (FR-011 fail-fast),
// replacing the former assert.ok(true) placeholder. The oversize
// rejection is exercised end-to-end through buildImages() on a
// temporary root; the >2560 pipeline-ceiling branch is unreachable
// through media-src discovery (the 1200px master rule throws first)
// and is therefore not asserted here.

function makeRoot() {
  return fs.mkdtempSync(path.join(os.tmpdir(), 'build-gates-'));
}

function writeSvg(root, name, width, height = 100) {
  const framesDir = path.join(root, 'media-src', 'frames');
  fs.mkdirSync(framesDir, { recursive: true });
  const file = path.join(framesDir, name);
  fs.writeFileSync(
    file,
    `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}" viewBox="0 0 ${width} ${height}"><rect width="${width}" height="${height}" fill="#334455"/></svg>\n`
  );
  return file;
}

test('QUALITY_FLOORS pins the T015 floor values', () => {
  assert.deepEqual({ ...QUALITY_FLOORS.standard }, { avif: 30, webp: 45, jpeg: 45 });
  assert.deepEqual({ ...QUALITY_FLOORS.light }, { avif: 20, webp: 30, jpeg: 30 });
});

test('width ladders expose the delivery widths under the pipeline ceiling', () => {
  assert.deepEqual(STANDARD_WIDTHS, [320, 640, 960, 1200, 1920, 2560]);
  assert.deepEqual(LIGHT_WIDTHS, [320, 640, 960, 1200, 1280]);
  assert.equal(MAX_STANDARD_SIDE, 2560);
});

test('a media-src master wider than 1200px is rejected naming the file', async () => {
  const root = makeRoot();
  writeSvg(root, 'big.svg', 1300);
  await assert.rejects(() => buildImages(root), /big\.svg: invalid-master-geometry/);
});

test('a valid master generates raster variants (SVG smoke through the real pipeline)', async () => {
  const root = makeRoot();
  writeSvg(root, 'frame-01.svg', 1200, 800);
  await buildImages(root);
  const generated = path.join(root, 'assets', 'frames', 'generated');
  for (const name of ['frame-01.avif', 'frame-01.webp', 'frame-01.jpg', 'frame-01-320.avif', 'frame-01-light-320.webp']) {
    assert.ok(fs.existsSync(path.join(generated, name)), `missing ${name}`);
  }
});

test('alpha-less stale encode of a transparent master is regenerated (alpha freshness)', async () => {
  const root = makeRoot();
  const framesDir = path.join(root, 'media-src', 'frames');
  fs.mkdirSync(framesDir, { recursive: true });
  // Use the real frame-03 master — the one committed master whose
  // pixels are genuinely not fully opaque (alpha min 246 at the
  // antialiased edges; frames 01/02/04 are fully opaque, where an
  // alpha-less encode is correct and must not be treated as stale).
  fs.copyFileSync('media-src/frames/frame-03.svg', path.join(framesDir, 'frame-01.svg'));
  fs.copyFileSync('media-src/frames/frame-03.json', path.join(framesDir, 'frame-01.json'));
  const sidecarPath = path.join(framesDir, 'frame-01.json');
  const sidecarDoc = JSON.parse(fs.readFileSync(sidecarPath, 'utf8'));
  sidecarDoc.subject.name = 'frame-01.svg';
  fs.writeFileSync(sidecarPath, JSON.stringify(sidecarDoc, null, 2));
  // Plant a stale alpha-less base encode with a future mtime so plain
  // mtime freshness would keep it forever (cycle #11 root cause).
  const generatedDir = path.join(root, 'assets', 'frames', 'generated');
  fs.mkdirSync(generatedDir, { recursive: true });
  const stale = path.join(generatedDir, 'frame-01.avif');
  const { default: sharp } = await import('sharp');
  await sharp({ create: { width: 1200, height: 800, channels: 3, background: '#445566' } }).avif({ quality: 50, effort: 4 }).toFile(stale);
  const future = new Date(Date.now() + 60_000);
  fs.utimesSync(stale, future, future);
  assert.equal((await sharp(stale).metadata()).hasAlpha, false);

  await buildImages(root);

  assert.equal((await sharp(stale).metadata()).hasAlpha, true, 'stale alpha-less encode must be regenerated with alpha');
});

test('quality floor throws naming the frame when even the floor quality exceeds the byte cap (T027)', async () => {
  const root = makeRoot();
  const framesDir = path.join(root, 'media-src', 'frames');
  fs.mkdirSync(framesDir, { recursive: true });
  // Photographic-noise master: WebP at the 45 quality floor alone
  // exceeds the 300KB standard cap (~430KB measured), so the ladder
  // must stop at the floor and fail naming the output file.
  const { default: sharp } = await import('sharp');
  await sharp({ create: { width: 1200, height: 800, channels: 3, noise: { type: 'gaussian', mean: 128, sigma: 60 } } })
    .png()
    .toFile(path.join(framesDir, 'noise.png'));
  await assert.rejects(() => buildImages(root), /noise\.webp.*quality floor \(45\)/);
});

test('sanitize failure names the frame file', async () => {
  const root = makeRoot();
  const framesDir = path.join(root, 'media-src', 'frames');
  fs.mkdirSync(framesDir, { recursive: true });
  fs.writeFileSync(
    path.join(framesDir, 'evil.svg'),
    '<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="800"><script>alert(1)</script></svg>\n'
  );
  await assert.rejects(() => buildImages(root), /evil\.svg: /);
});

test('production manifest srcsets only offer widths the master can fill', () => {
  const manifest = JSON.parse(fs.readFileSync('src/data/story.json', 'utf8'));
  const frames = manifest.scenes.flatMap((scene) => scene.frames ?? []);
  assert.ok(frames.length > 0);
  for (const frame of frames) {
    const srcsets = [frame.image.avifSrcset, frame.image.webpSrcset, frame.image.fallbackSrcset].filter(Boolean);
    assert.ok(srcsets.length > 0, `${frame.id} must declare srcsets`);
    for (const srcset of srcsets) {
      for (const candidate of srcset.split(',').map((c) => c.trim()).filter(Boolean)) {
        const match = candidate.match(/(\d+)w$/);
        assert.ok(match, `${frame.id}: candidate lacks Nw descriptor: ${candidate}`);
        const width = Number(match[1]);
        assert.ok(STANDARD_WIDTHS.includes(width), `${frame.id}: ${width}w not in the standard ladder`);
        assert.ok(width <= frame.image.width, `${frame.id}: ${width}w exceeds declared width ${frame.image.width}`);
        assert.ok(width <= 1200, `${frame.id}: ${width}w exceeds the 1200px master ceiling`);
      }
    }
  }
});

function collectStrings(value, out = []) {
  if (typeof value === 'string') out.push(value);
  else if (Array.isArray(value)) for (const v of value) collectStrings(v, out);
  else if (value && typeof value === 'object') for (const v of Object.values(value)) collectStrings(v, out);
  return out;
}

test('marketing/ is referenced by neither the manifest nor budget.json (G3)', () => {
  // Reference-scoped (parsed values), not raw substring: prose
  // mentioning the directory elsewhere must not false-fail this gate.
  const manifestRefs = collectStrings(JSON.parse(fs.readFileSync('src/data/story.json', 'utf8')));
  assert.ok(manifestRefs.length > 0);
  assert.deepEqual(manifestRefs.filter((s) => s.includes('marketing/')), []);
  const budgetRefs = collectStrings(JSON.parse(fs.readFileSync('budget.json', 'utf8')));
  assert.deepEqual(budgetRefs.filter((s) => s.includes('marketing/')), []);
});
