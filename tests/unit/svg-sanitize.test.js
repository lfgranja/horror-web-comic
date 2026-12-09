import { test } from 'node:test';
import assert from 'node:assert/strict';
import { sanitizeSvg, isSafeSvgReference, SVG_DOS_CAPS } from '../../scripts/svg-sanitize.mjs';

// T012-adjacent unit coverage for the sanitize gate (FR-002):
// allow-list acceptance, reject-list and unsafe-reference refusals,
// and the DoS caps. Integration against the committed masters lives
// in artcraft-svg-gate.test.js (T018).

const wrap = (inner) => `<svg xmlns="http://www.w3.org/2000/svg" width="2" height="2">${inner}</svg>`;

test('sanitizeSvg accepts minimal safe svg and fragment references', () => {
  assert.doesNotThrow(() => sanitizeSvg(`<?xml version="1.0" encoding="UTF-8"?>\n${wrap('<rect width="2" height="2" fill="red"/>')}`));
  assert.doesNotThrow(() => sanitizeSvg(wrap('<rect width="2" height="2" fill="red"/>')));
  assert.doesNotThrow(() => sanitizeSvg(wrap('<defs><linearGradient id="g"><stop offset="0" stop-color="#fff"/></linearGradient></defs><rect width="2" height="2" fill="url(#g)"/>')));
  assert.doesNotThrow(() => sanitizeSvg(wrap('<use href="#shape"/>')));
  assert.doesNotThrow(() => sanitizeSvg(wrap('<text x="1" y="1"><tspan>hello</tspan></text>')));
});

test('sanitizeSvg rejects dangerous elements', () => {
  // Element names are lowercased before the dangerous/allow checks,
  // so camelCase entries (foreignObject) reject via the allow-list —
  // the outcome (fail-closed) is what is asserted here.
  for (const bad of ['script', 'foreignObject', 'style', 'animate', 'iframe']) {
    assert.throws(() => sanitizeSvg(wrap(`<${bad}>x</${bad}>`)), undefined, bad);
  }
});

test('sanitizeSvg rejects disallowed elements and attributes', () => {
  assert.throws(() => sanitizeSvg(wrap('<image href="#x"/>')), /not in the allow-list/);
  assert.throws(() => sanitizeSvg(wrap('<rect width="2" height="2" onload="alert(1)"/>')), /attribute onload is not allowed/);
  assert.throws(() => sanitizeSvg(wrap('<rect width="2" height="2" onclick="alert(1)"/>')), /attribute onclick is not allowed/);
});

test('sanitizeSvg rejects external, data and non-fragment references', () => {
  assert.throws(() => sanitizeSvg(wrap('<use href="https://example.com/x.svg#y"/>')));
  assert.throws(() => sanitizeSvg(wrap('<use href="//example.com/x"/>')));
  assert.throws(() => sanitizeSvg(wrap('<use href="data:image/svg+xml;base64,AAAA"/>')), /data:|unsafe reference/);
  assert.throws(() => sanitizeSvg(wrap('<rect width="2" height="2" fill="url(https://example.com/g)"/>')));
});

test('sanitizeSvg rejects DOCTYPE and processing instructions', () => {
  assert.throws(() => sanitizeSvg(`<!DOCTYPE svg [<!ENTITY x "y">]>${wrap('<rect width="2" height="2"/>')}`), /DOCTYPE/);
  assert.throws(() => sanitizeSvg(`<?xml-stylesheet type="text/xsl" href="x"?><svg xmlns="http://www.w3.org/2000/svg"/>`), /processing instructions/);
});

test('sanitizeSvg enforces byte and nesting caps', () => {
  assert.throws(() => sanitizeSvg(wrap('<rect width="2" height="2"/>'), { maxBytes: 10 }), /exceeds 10 bytes/);
  const deep = '<g>'.repeat(SVG_DOS_CAPS.maxNestingDepth + 5) + '</g>'.repeat(SVG_DOS_CAPS.maxNestingDepth + 5);
  assert.throws(() => sanitizeSvg(wrap(deep)), /nesting exceeds/);
});

test('isSafeSvgReference accepts only non-empty clean fragments', () => {
  assert.equal(isSafeSvgReference('#a'), true);
  assert.equal(isSafeSvgReference('#grad-1'), true);
  assert.equal(isSafeSvgReference(''), false);
  assert.equal(isSafeSvgReference('#'), false);
  assert.equal(isSafeSvgReference('http://x'), false);
  assert.equal(isSafeSvgReference('//x'), false);
  assert.equal(isSafeSvgReference('/abs'), false);
  assert.equal(isSafeSvgReference('#a b'), false);
  assert.equal(isSafeSvgReference(null), false);
});
