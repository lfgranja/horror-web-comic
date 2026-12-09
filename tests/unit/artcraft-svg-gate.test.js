import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { sanitizeSvg } from '../../scripts/svg-sanitize.mjs';

// T018 (integration): the sanitize gate applied through the same
// file-reading path the build uses — every committed master passes,
// and a hostile fixture loaded from disk is rejected — replacing
// the former assert.ok(true) placeholder.

test('every committed media-src SVG master passes the sanitize gate', () => {
  const framesDir = 'media-src/frames';
  const masters = fs.readdirSync(framesDir).filter((f) => f.endsWith('.svg')).sort();
  assert.ok(masters.length >= 4, `expected the committed masters, found ${masters.length}`);
  for (const name of masters) {
    const content = fs.readFileSync(path.join(framesDir, name), 'utf8');
    assert.doesNotThrow(() => sanitizeSvg(content), name);
  }
});

test('a hostile fixture loaded from disk is rejected by the same gate', () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'svg-gate-'));
  const fixture = path.join(dir, 'hostile.svg');
  fs.writeFileSync(
    fixture,
    '<svg xmlns="http://www.w3.org/2000/svg"><script>alert(1)</script><rect width="2" height="2" onload="alert(2)"/></svg>'
  );
  const content = fs.readFileSync(fixture, 'utf8');
  assert.throws(() => sanitizeSvg(content));
});
