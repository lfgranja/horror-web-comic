import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import path from 'node:path';
import { assertEntryShellParity } from '../../scripts/build.mjs';

const root = process.cwd();
const catalog = JSON.parse(readFileSync(path.join(root, 'src/data/catalog.json'), 'utf8'));

function entryHtmlSource(entryHtml) {
  return readFileSync(path.join(root, entryHtml), 'utf8');
}

function declaredManifest(entryHtml) {
  const html = entryHtmlSource(entryHtml);
  const match = /<main\b[^>]*\bdata-story-manifest="([^"]+)"/.exec(html);
  return match?.[1] ?? null;
}

function staticStoryTitle(entryHtml) {
  const html = entryHtmlSource(entryHtml);
  const heading = /<h1\b[^>]*\bid="story-title"[^>]*>([^<]+)<\/h1>/.exec(html);
  const title = /<title>([^<]+)<\/title>/.exec(html);
  return {
    heading: heading?.[1]?.trim() ?? null,
    title: title?.[1]?.trim() ?? null
  };
}

test('every catalog entry declares its manifest in the entry shell', () => {
  assert.ok(Array.isArray(catalog.stories) && catalog.stories.length > 0);
  for (const story of catalog.stories) {
    assert.equal(
      declaredManifest(story.entryHtml),
      story.manifest,
      `${story.entryHtml} must declare data-story-manifest="${story.manifest}"`
    );
    assert.deepEqual(
      staticStoryTitle(story.entryHtml),
      { heading: story.title, title: story.title },
      `${story.entryHtml} must ship the catalog title before JavaScript boots`
    );
  }
});

test('catalog entries and manifests are unique', () => {
  const entryHtmls = catalog.stories.map((story) => story.entryHtml);
  const manifests = catalog.stories.map((story) => story.manifest);
  assert.equal(new Set(entryHtmls).size, entryHtmls.length, 'entryHtml values must be unique');
  assert.equal(new Set(manifests).size, manifests.length, 'manifest values must be unique');
});

test('build-time parity accepts a matching shell and rejects drift', () => {
  const html = '<title>O Alojamento</title><main data-story-manifest="src/data/stories/o-alojamento.json"><h1 id="story-title">O Alojamento</h1></main>';
  assert.equal(assertEntryShellParity(html, 'src/data/stories/o-alojamento.json', 'O Alojamento', 'alojamento.html'), true);
  assert.throws(
    () => assertEntryShellParity(html, 'src/data/story.json', 'O Alojamento', 'alojamento.html'),
    /data-story-manifest/
  );
  assert.throws(
    () => assertEntryShellParity(html, 'src/data/stories/o-alojamento.json', 'A Casa que Respira', 'alojamento.html'),
    /story-title/
  );
  // `&amp;lt;` decodes once to `&lt;`, never to `<` (&amp; decoded last).
  const encoded = '<title>&amp;lt;</title><main data-story-manifest="./src/data/story.json"><h1 id="story-title">&amp;lt;</h1></main>';
  assert.equal(assertEntryShellParity(encoded, 'src/data/story.json', '&lt;', 'index.html'), true);
  assert.throws(
    () => assertEntryShellParity(encoded, 'src/data/story.json', '<', 'index.html'),
    /story-title/
  );
});

test('every catalog shell passes the build-time parity assertion', () => {
  for (const story of catalog.stories) {
    const manifest = JSON.parse(readFileSync(path.join(root, story.manifest), 'utf8'));
    assert.equal(
      assertEntryShellParity(entryHtmlSource(story.entryHtml), story.manifest, manifest.title, story.entryHtml),
      true
    );
  }
});
