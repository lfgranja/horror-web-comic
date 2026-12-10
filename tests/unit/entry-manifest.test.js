import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import path from 'node:path';

const root = process.cwd();
const catalog = JSON.parse(readFileSync(path.join(root, 'src/data/catalog.json'), 'utf8'));

function declaredManifest(entryHtml) {
  const html = readFileSync(path.join(root, entryHtml), 'utf8');
  const match = /<main\b[^>]*\bdata-story-manifest="([^"]+)"/.exec(html);
  return match?.[1] ?? null;
}

test('every catalog entry declares its manifest in the entry shell', () => {
  assert.ok(Array.isArray(catalog.stories) && catalog.stories.length > 0);
  for (const story of catalog.stories) {
    assert.equal(
      declaredManifest(story.entryHtml),
      story.manifest,
      `${story.entryHtml} must declare data-story-manifest="${story.manifest}"`
    );
  }
});

test('catalog entries and manifests are unique', () => {
  const entryHtmls = catalog.stories.map((story) => story.entryHtml);
  const manifests = catalog.stories.map((story) => story.manifest);
  assert.equal(new Set(entryHtmls).size, entryHtmls.length, 'entryHtml values must be unique');
  assert.equal(new Set(manifests).size, manifests.length, 'manifest values must be unique');
});
