# Bug Fix: First-visit sensory dialog was never unhidden

- **Slug**: live-site-stuck-loading
- **Fixed**: 2026-12-10
- **Assessment**: ./assessment.md
- **Status**: applied

## Summary

The first-visit sensory gate awaited a click on `#sensory-dialog` buttons
without ever removing the dialog's `hidden` attribute, so real visitors saw
only the inert player under the "Carregando quadro" placeholder forever. The
gate now unhides the dialog and focuses the first choice before awaiting.
Automated contexts were unaffected because they take the bypass branch.

## Changes

| File | Change | Notes |
|---|---|---|
| `src/scripts/main.js` | modified | gate branch: `sensoryDialogPre.hidden = false` + focus `#sensory-mode-fx` before the await |
| `tests/e2e/sensory-consent.spec.js` | modified | real-first-visit regression (`webdriver=false`, storage cleared): dialog visible → choose safe → hidden, frame boots, mode persisted |
| `.specify/bugs/live-site-stuck-loading/` | added | assessment, fix, verification |

## Tests Added or Updated

- `first visit shows the sensory dialog and boots after a choice` — fails on
  the old code at `toBeVisible()` (dialog stays `hidden` via
  `[hidden] { display:none !important }`).

## Local Verification

- `tests/e2e/sensory-consent.spec.js` (desktop Chromium) → PASS 2/2.
- `sensory-consent` + `sensory-memory` + `story-routing` (desktop+mobile
  Chromium) → PASS 18/18.
- `sensory-consent` (Firefox desktop + WebKit mobile/desktop) → PASS 6/6.
- Live reproduction before the fix (headless, webdriver=false): dialog hidden,
  player inert, placeholder forever; automated path advanced frames normally.

## Deviations from Assessment

None.

## Follow-ups

- Remote PR CI + ACR remain the merge gate; promotion to `main` escalated to SWE after merge to `dev` (the published site needs this fix via promotion + deploy).
