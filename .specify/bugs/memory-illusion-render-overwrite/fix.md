# Bug Fix: Backward memory illusion is overwritten by render()

- **Slug**: memory-illusion-render-overwrite
- **Fixed**: 2026-12-10
- **Assessment**: ./assessment.md
- **Status**: applied

## Summary

`moveTo()` now applies the backward `memoryIllusion` **after** `render()` and
re-announces the illusion description, so `render()` can no longer restore the
canonical `alt` in the same tick or overwrite the description after the
announce debounce. Latch tracking, session storage, shock-drop, and timers are
unchanged.

## Changes

| File | Change | Notes |
|---|---|---|
| `src/scripts/player.js` | modified | move illusion application after `render()`; call `a11y.announce(illusion.description)` to replace the canonical announcement |
| `tests/e2e/sensory-memory.spec.js` | modified | real backward arrival (frame-03 → frame-02) with illusion description/`alt`, session latch, debounce survival, and revisit persistence assertions |

## Tests Added or Updated

- `memory illusion latch persists after revisit on alojamento` — forward arrival
  to frame-03, then backward into frame-02; asserts illusion description,
  illusion `alt` (`Corredor corrompido`), `hwc.latched:o-alojamento`, tracked
  latch, survival at +700 ms, and persistence after a forward/backward revisit.

## Local Verification

- `npx playwright test tests/e2e/sensory-memory.spec.js tests/e2e/story-routing.spec.js --project=desktop-chromium` → **PASS 7/7**.

## Deviations from Assessment

None.

## Follow-ups

- Remote CI/ACR on the PR head remain the merge gate.
