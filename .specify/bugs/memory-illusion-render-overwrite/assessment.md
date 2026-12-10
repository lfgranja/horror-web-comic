# Bug Assessment: Backward memory illusion is overwritten by render()

- **Slug**: memory-illusion-render-overwrite
- **Created**: 2026-12-10
- **Source**: code audit of `src/scripts/player.js` during cycle 80/20 #19 (ACR advisory 5 of PR #236)
- **Verdict**: valid
- **Severity**: medium

## Report

Spec 005 US3 requires a backward arrival on a `memoryIllusion` frame to show the
corrupted description/`alt` and latch in `sessionStorage`. The only existing
test (`tests/e2e/sensory-memory.spec.js`) never arrives backward, so the defect
was invisible to the suite.

## Symptom

`moveTo()` applied the illusion (class, description text, `alt`) **before**
`render()`. `render()` then restored `image.alt = frame.alt` in the same tick
and scheduled `a11y.announce(frame.description)`, which overwrote the illusion
description 500 ms later. The latched `alt`/description therefore never survived
a render.

## Reproduction

1. Open `/alojamento.html` (story `o-alojamento`, `frame-02` declares
   `memoryIllusion`).
2. Move to `frame-03`, then navigate backward (`navigate(-1)`).
3. Expected: description contains the illusion text, `alt` is the illusion
   `alt`, and `hwc.latched:o-alojamento` contains `frame-02`.
4. Observed before the fix: `alt` is the canonical frame `alt` immediately;
   description reverts to canonical after the 500 ms announce debounce.

## Suspected Code Paths

- `src/scripts/player.js` `moveTo()` — illusion block ran before `render()`.
- `src/scripts/player.js` `render()` — `this.image.alt = frame.alt` and
  `this.a11y.announce(frame.description)` (500 ms debounce in
  `src/scripts/a11y.js`).
- `tests/e2e/sensory-memory.spec.js` — forward-only path; asserted text matches
  both canonical and illusion descriptions.

## Root Cause Hypothesis

**High confidence.** Ordering defect: state applied before the render that
owns `alt` and the announce schedule.

## Proposed Remediation

**Preferred**: apply the illusion after `render()` and re-announce the illusion
description so the debounced canonical announcement is replaced. Keep latch
tracking, session storage, shock-drop, and the first-arrival class timer
unchanged.

**Files likely to change**:
- `src/scripts/player.js`
- `tests/e2e/sensory-memory.spec.js`

**Tests to add or update**:
- Backward arrival asserts illusion description + `alt`, session latch, tracked
  latch, survival past the announce debounce, and persistence on revisit.

## Preserved behavior

- Forward arrival on the illusion frame still renders canonical text/`alt`.
- First-arrival class timer (`durationMs`) and revisit attenuation unchanged.
- Safe sensory mode suppression is unchanged: the toggle-time purge (`purgeSensoryEffects()`) removes class/audio/timer effects; there is no `moveTo` gate to preserve.

## Open Questions

- None blocking.
