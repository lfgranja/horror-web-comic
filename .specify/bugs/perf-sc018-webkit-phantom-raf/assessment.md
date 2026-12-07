# Bug Assessment: WebKit scheduled 1–2 animation frames during a CSS compositor transition (macos-webkit-compositor, run #43134037388)

- **Slug**: perf-sc018-webkit-phantom-raf
- **Date**: 2026-11-12
- **Reporter**: OpenCode (Inkling 2 Small Free) — autonomous cycle
- **Context run**: PR #182 (`fix/spec005-cross-tab-sync-loop`), head `220332e`, job `macos-webkit-compositor`, Playwright `tests/perf/fps.spec.js`
- **Result**: **open** — root cause unproven; evidence collected, fix not attempted

## Symptom

`tests/perf/fps.spec.js` — two tests failed on both `mobile-webkit` and `desktop-webkit` (attempt + retries):

- `[mobile-webkit] › SC-018 records the fixture-versus-production transition comparison` — `expected: <= 0, received: 1`（attempt 1: production-raster 1 frame; retry1/2: fixture-svg 2 frames; production-raster 2 frames）
- `[desktop-webkit] › SC-018 runs transitions on the compositor, with no per-frame work from the app` — `expected: <= 0, received: 2`

Error: *"the app scheduled N animation frame(s) while the transition ran; a CSS transition must be composited, and per-frame work from the app is what makes it stutter on a low-end device"* (`APP_FRAME_BUDGET = 0`, fps.spec.js:150, :262, :367).

`webkit-layout-gate` (ubuntu-24.04 WPE) **passed** on the same head. The failing job runs `npm run test:perf:webkit`
(`tests/perf/fps.spec.js --project=mobile-webkit --project=desktop-webkit`) on `macos-15`. It is **not part of `npm run ci`**
(`preflight → validate → test:unit → build:images → build → test:e2e → test:perf`; `test:perf` covers Chromium only).

## What this is not

- **Not a product regression by source. The shared JS schedules zero `requestAnimationFrame`s during a frame transition.**
  Verified two independent ways on the same head:
  1. Source trace: the only app-side rAF calls are (a) `showEndOverlay()` (`player.js:406-410`, double-rAF introduced in `ffa3445`), unreachable from a `#next-frame` click, and (b) `audio.js:733/745/763/777` (audio fades, not exercised — `pause: true` in this spec). No other rAF call sites exist in `src/scripts/`.
  2. Chromium on the same head: `npx playwright test tests/perf/fps.spec.js --project=desktop-chromium --project=mobile-chromium` → **4/4 pass, `app frames 0`** (fixture-svg and production-raster).
- **Not a WebKit CSS bug of the flakiness kind documented in `theme-switcher-reflow-regression`.** The transition *did* run; the failure is the frame counter, not the paint.
- **Not the WebKit 326648 family** (overflow-hidden `html`/`body` + fixed overlay, invisible-but-hit-testable): no such rule pair applies to these specs.

## What it might be (unproven)

1. **WebKit-internal rAF registration visible to the page-level probe.** `armFrameWorkProbe()` wraps `window.requestAnimationFrame`; any rAF the engine routes through the page wrapper counts as an app frame. WebKit is opaque here; Chromium routes none through it for this workload (CI + local, 4/4 = 0 frames).
2. **Sub-frame boundary attribution (probe off-by-one).** The probe counts raw registrations and subtracts the sampler's own incrementally in `measureTransition()`, and it passed consistently on this host for months prior to `2026-11-12T01:22Z`. A boundary registration from the sampler itself could be misattributed on WebKit's ordering. Contradicts: the count would then be a deterministic small integer — consistent with the observed 1–2 frames — and with `x frames 0` in the passing arm of the same run (`SC-018-COMPARISON … appFrames=0`, stdout 01:23:24).
3. **A genuinely hardware/compositor-dependent rAF in WebKit when `handleImageLoad` flips `data-image-loading` mid-transition** (compositing update routed through the page wrapper). Cannot be distinguished from (1) with the current probe, which does not record stacks.

## Evidence

- CI run `43134037388` (`pull_request`, PR #182 head `220332e`): `webkit-layout-gate` → **success**; `macos-webkit-compositor` → **failure** (SC-018 ×2).
- Local `desktop-chromium`/`mobile-chromium`, same head: 4/4 pass, `app frames 0`.
- Previous runs of this job on `origin/dev` (`#43020030961`): success — same `fps.spec.js` (file unchanged since).
- Artifact `playwright-report-macos` (run `43134037388`) contains no rAF attribution — the probe does not record sources.
- The CSS sticky change (`ffa3445`) cannot register a rAF; the `storage.js`/`main.js` change has zero rAF semantics.

## Proposed next steps

1. **Probe attribution (diagnostic only, no gate weakening):** change `armFrameWorkProbe()` in `tests/perf/fps.spec.js` to store `new Error('rAF registered').stack.split('\n')` per armed registration and include them in `readFrameWork()`'s failure output. Rerun macos job. This names the culprit (app vs browser) directly and takes one extra commit.
2. **Chronology check:** run the same spec on `macos-15` on the pre-PR `dev` head (`222a775`) — if it also registers 1–2 frames, the recent state change is Runner/WebKit, not our diff.
3. Do not change `APP_FRAME_BUDGET` before (1)–(2) complete; the assertion stays honest until the counting mechanism is understood.
