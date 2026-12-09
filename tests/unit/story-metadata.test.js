// OWNS: F20 amended metadata criteria (alt/description/dwell floor)
// T022c — story metadata rule F20, as amended 2026-12-09 by SWE
// decision (cycle 80/20 #13, option A): the word-count dwell formula
// applies only to on-screen visible lettering; `description` is
// screen-reader narration and stays out of the formula. Automated
// criteria: (a) alt != description, (b) alt <= 125 chars,
// (d-amended) durationMs >= 500ms floor for every frame.
// Criterion (c) "description reproduces all visible lettering" is a
// Tier A editorial/manual check (FR-007) — not automatable from JSON
// alone; this suite asserts presence/non-emptiness only and does not
// pretend to verify lettering fidelity.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { createPrng } from './property-helpers.mjs';

const DWELL_FLOOR_MS = 500;

// Amended F20 oracle: narration dwell floor is constant regardless
// of description word count (the pre-amendment formula
// 500 + (words/150)*60000 + 1000 clamped [500, 30000] now applies
// only to on-screen lettering text, which manifests do not carry as
// a separate field).
function amendedMinDwellMs(_narrationWords) {
  return DWELL_FLOOR_MS;
}

function catalogManifests() {
  const catalog = JSON.parse(fs.readFileSync('src/data/catalog.json', 'utf8'));
  assert.ok(Array.isArray(catalog.stories) && catalog.stories.length > 0, 'catalog must list stories');
  return catalog.stories.map((story) => story.manifest);
}

function catalogFrames() {
  const frames = [];
  for (const manifestPath of catalogManifests()) {
    const manifest = JSON.parse(fs.readFileSync(manifestPath, 'utf8'));
    for (const scene of manifest.scenes ?? []) {
      for (const frame of scene.frames ?? []) {
        frames.push({ manifestPath, frame });
      }
    }
  }
  return frames;
}

test('every catalogued frame carries alt and description metadata', () => {
  const frames = catalogFrames();
  assert.ok(frames.length > 0, 'catalog must resolve to at least one frame');
  for (const { manifestPath, frame } of frames) {
    assert.equal(typeof frame.alt, 'string', `${manifestPath} ${frame.id}: alt must be a string`);
    assert.ok(frame.alt.trim().length > 0, `${manifestPath} ${frame.id}: alt must be non-empty`);
    assert.equal(typeof frame.description, 'string', `${manifestPath} ${frame.id}: description must be a string`);
    assert.ok(frame.description.trim().length > 0, `${manifestPath} ${frame.id}: description must be non-empty`);
  }
});

test('F20(a): alt differs from description on every frame', () => {
  for (const { manifestPath, frame } of catalogFrames()) {
    assert.notEqual(frame.alt, frame.description, `${manifestPath} ${frame.id}: alt must differ from description`);
  }
});

test('F20(b): alt is at most 125 characters on every frame', () => {
  for (const { manifestPath, frame } of catalogFrames()) {
    assert.ok(
      frame.alt.length <= 125,
      `${manifestPath} ${frame.id}: alt length ${frame.alt.length} exceeds 125`
    );
  }
});

test('F20(d-amended): durationMs respects the 500ms narration floor on every frame', () => {
  for (const { manifestPath, frame } of catalogFrames()) {
    const words = frame.description.trim().split(/\s+/).filter(Boolean).length;
    assert.ok(Number.isInteger(frame.durationMs), `${manifestPath} ${frame.id}: durationMs must be an integer`);
    assert.ok(
      frame.durationMs >= amendedMinDwellMs(words),
      `${manifestPath} ${frame.id}: durationMs ${frame.durationMs} below amended floor ${amendedMinDwellMs(words)} (${words} narration words do not raise the floor)`
    );
  }
});

test('F20 property: amended narration dwell floor is word-count invariant', () => {
  const prng = createPrng(20261209);
  for (let i = 0; i < 200; i++) {
    const words = prng.int(1, 300);
    assert.equal(amendedMinDwellMs(words), DWELL_FLOOR_MS);
    // Same word count, different content -> same floor (invariance).
    assert.equal(amendedMinDwellMs(words), amendedMinDwellMs(words));
  }
});
