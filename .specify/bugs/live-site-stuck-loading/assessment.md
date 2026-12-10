# Bug Assessment: Live site stuck on "Carregando quadro" for first-time visitors

- **Slug**: live-site-stuck-loading
- **Created**: 2026-12-10
- **Source**: pasted user report ("O site abriu e ficou apenas 'Carregando Quadro' e nunca passou disso") + live reproduction
- **Verdict**: valid
- **Severity**: critical

## Report

The published site opens and remains forever on the loading placeholder
("Carregando quadro") for a real first-time visitor.

## Symptom

Observed (headless Chromium, `navigator.webdriver=false`, no stored sensory
mode, live site): `#sensory-dialog` stays `hidden` and invisible, `#player`
stays `inert`, `data-frame-id` never appears, and the placeholder never clears.
Expected: the sensory consent dialog becomes visible; after the visitor picks
a mode, the player boots and frames advance. Automated contexts
(`navigator.webdriver === true`) work and advance frames.

## Reproduction

1. Serve the built site (or open https://lfgranja.github.io/horror-web-comic/).
2. Neutralize the automation bypass: `navigator.webdriver === false`, with no
   `hwc.sensoryMode` in storage.
3. Observe: dialog hidden, player inert, placeholder forever. With the
   Playwright default (`webdriver=true`) the same page boots and advances.

## Suspected Code Paths

- `src/scripts/main.js:95-117` — the first-visit gate sets `#player.inert` and
  awaits a click on `#sensory-mode-fx`/`#sensory-mode-safe`, but never removes
  `hidden` from `#sensory-dialog` (markup starts `hidden` in `index.html:119`;
  `src/styles/base.css` `[hidden] { display:none !important }`).
- `tests/e2e/sensory-consent.spec.js` — only asserts the dialog is *attached*;
  every E2E context runs with `webdriver=true`, which takes the bypass branch
  that hides the dialog and continues.

## Root Cause Hypothesis

**High confidence.** Missing unhide in the gate branch: the promise that gates
`boot()` can never resolve because the buttons are invisible and unreachable.

## Proposed Remediation

**Preferred**: in the gate branch, set `sensoryDialogPre.hidden = false` before
awaiting, and move focus to the first choice button. Keep inert/persist/unlock
semantics unchanged.

**Files likely to change**:
- `src/scripts/main.js`
- `tests/e2e/sensory-consent.spec.js` (real-first-visit regression: dialog
  visible → choose safe → dialog hidden, frame boots, mode persisted)

**Tests to add or update**:
- E2E with `webdriver` overridden to `false` and sensory storage cleared:
  dialog visible, click `#sensory-mode-safe`, assert dialog hidden,
  `#player[data-frame-id]` present, `hwc.sensoryMode === 'safe-accessible'`.

## Preserved behavior

- Automated/E2E contexts still bypass the dialog and hide it.
- Returning visitors with a stored mode still skip the dialog.
- Reduced-motion still forces safe mode without the dialog.
- Choice persistence, audio unlock, and inert release unchanged.

## Risks & Considerations

- Unhiding must happen only in the gate branch; the bypass/returning branches
  must keep the dialog hidden.
- Focus move must not fight the later hide/inert release after a choice.

## Open Questions

- None blocking.
