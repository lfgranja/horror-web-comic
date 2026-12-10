# Repository Guidelines

Vanilla ES-module static player (no backend/framework, no runtime deps). Manifest-driven: `story-loader.js` validates → `CinematicPlayer` renders frames/transitions → `AudioManager` plays beds/stings → `StorageManager` persists `hwc.*` keys.

## Commands

```bash
npm ci                                                   # exact pins only; never ranges (preflight fails otherwise)
npx playwright install --with-deps chromium firefox webkit
npm run preflight                                        # first, always: toolchain + headless browser-launch probes
npm run serve                                            # dev only: python3 http.server :8080 (NOT for E2E)
```

Full local gate, exact order (`package.json` `scripts.ci`):

```bash
npm run preflight && npm run validate && npm run test:unit && npm run build:images && npm run build && npm run test:dist && npm run test:e2e && npm run test:perf
npm run ci:lighthouse    # separate: lhci against dist/ (run npm run build first; needs Chrome/CHROME_PATH)
```

CI (`.github/workflows/ci.yml`, pushes to `dev`/`main` + all PRs) splits the same checks: `gate` (preflight, unit, build:images, build, dist entry routing, perf, trailers, Lighthouse), `e2e` matrix (one Playwright project/job), plus `webkit-layout-gate` and `macos-webkit-compositor`; `ci-required` aggregates them. On both `dev` and `main`, the branch rulesets require `ci-required` + `sdd-gate` (non-strict) with 0 required approvals; an admin bypass is retained. `.github/workflows/deploy-pages.yml` publishes `dist/` to GitHub Pages only on push to `main`; merging to `dev` never deploys.

Focused verification:

```bash
node --test tests/unit/storage.test.js
npx playwright test tests/e2e/playback.spec.js --project=mobile-chromium
npm run test:perf:webkit # fps.spec.js on mobile+desktop WebKit only
npm test                 # ALL Playwright under tests/ incl. tests/zz-boot-manifest.spec.js (needs prior build)
npm run report -- <manifest.json> [--root <dir>] [--json] [--out file]  # static compat audit; not a build substitute
```

Build rules: `npm run build` does `npm run validate` first (then `scripts/build.mjs`). `npm run validate` checks every catalog manifest + catalog/manifest sensory-descriptor parity (order-insensitive). `npm test` matches `**/*.spec.js` under `tests/` (so e2e + perf + root `zz-boot-manifest.spec.js`); `test:e2e`/`test:perf` scope to subdirs. Unit discovery is extension-sensitive: `test:unit` only globs `tests/unit/*.test.js` — a new `.test.mjs` silently never runs.

## Architecture & entrypoints

- Boot (`src/scripts/main.js` `boot()`): `createStorageManager()` → `loadStory(url)` → `detectCapabilities()` + `AccessibilityController` → sensory-dialog gate (first run, non-reduced-motion, non-automated; player inert, temporary `AudioManager` only unlocks audio) → `new AudioManager({story, storage, a11y, capabilities, onStateChange})` → `new CinematicPlayer({story, storage, audio, capabilities, a11y})` → `storage.onProgress(r => player.adoptProgress(r))`, `player.setAudioState(audio.state())`.
- Entry shells `index.html` + `alojamento.html` are near-duplicates sharing `main.js`; `design-systems-lab.html` is a tracked theme lab, not a catalog entry and not copied to `dist/`. `main.js` resolves the story from `<main data-story-manifest>` and falls back to `src/data/story.json`, so each entry boots its catalog manifest; `?story=` remains dev/E2E-only. The build asserts each shell's `data-story-manifest`, `<title>`, and `#story-title` match its catalog entry before injecting the first frame. The build reads `src/data/catalog.json` per entry (`entryHtml`, `manifest`) to validate media and inject each shell's first frame; at runtime the catalog only feeds the catalog dialog, which links to `entryHtml`.
- `src/data/catalog.json` lists both stories (`main-story` → `story.json`, `o-alojamento` → `stories/o-alojamento.json`); `validate` checks every catalog manifest, and catalog `sensoryAdvisory.descriptors` must contain the same descriptors as the manifest's (compared order-insensitively). Malformed catalog JSON is swallowed by both `validate` and `build`, which silently fall back to `index.html`/`story.json` only — make sure `npm run validate` prints `catalog valid` after editing.
- Keep build anchors `#frame-avif`, `#frame-webp`, `#frame-image` in both shells: `scripts/build.mjs` `injectFirstFramePicture()` throws if renamed/missing. Deliberately no `<link rel="preload" as="image">` (wrong tier = double download).
- Layout that matters: `src/scripts/` runtime · `src/styles/{tokens,base,player}.css` · `assets/` publishable (only manifest-referenced files + `-light` derivations are copied to `dist/`) · `media-src/` masters, never published · `scripts/` build/gates · `tests/{unit,e2e,perf,fixtures}` · schema at `specs/001-cinematic-player/contracts/story-manifest.schema.json` · budgets in `budget.json` + thresholds in `lighthouserc.json` (perf ≥0.9, a11y ≥0.95, CLS ≤0.1, LCP ≤2500ms).

## Manifest & media rules

- `schemaVersion: 1` only. `validateStory` (`story-loader.js`) is a strict allow-list — unknown keys at any level fail. `image.avif` + `image.fallback` + `width`/`height` are required (`webp` optional); `avifSrcset`/`webpSrcset`/`fallbackSrcset` candidates must all carry `Nw` descriptors (legacy `srcset` exempt).
- All refs must pass `isSafeLocalReference` (`src/scripts/safe-reference.js`, single source reused by loader/build/sidecar): trimmed relative path, no scheme/`//`/absolute/backslash/`?`/`#`/`..`/`.`/empty segments, no percent-decoding drift. Load-bearing external or protocol-relative refs anywhere in publishable `src/`, `assets/`, or root HTML fail `build`.
- Masters: frames `media-src/frames/*.{svg,png,jpg,jpeg}` (≤1200px, else `build:images` throws), audio `media-src/audio/*.wav` (≥1s). `build:images` fails when it finds zero masters. No upscaling — variants are only emitted up to the master's intrinsic width, so a manifest `srcset` candidate wider than its master will fail build validation. Never hand-edit `assets/` derivatives; regenerate with `npm run build:images`.
- `-light` variants are derived by naming, never listed in the manifest: images `frame-01-1200.avif` → `frame-01-light-1200.avif` (cap 1280px side / 150KB), audio `scene-01.aac` → `scene-01-light.opus`. Resolution lives in `light-variants.js`/`audio.js`; `build` validates every light counterpart exists and fits its caps (standard: 2560px / 300KB, audio AAC 96–128kbps; light audio Opus 48–64kbps, probed via sharp/ffprobe).
- Sidecars (`<stem>.json` beside each `media-src/` master): optional to `build:images` when absent, but `scripts/ci-trailers.mjs` requires one for every `media-src/` master added or modified in a commit — schema v1.0 with `review.decision: approve` and `provenance` matching the `Authored-With` trailer. For image masters, `build:images` also verifies `subject.digest.sha256`; SVG masters are sanitized. Full workflow in `docs/authoring.md`.
- `budget.json` is enforced by `build`: initial scene ≤1.5MB, per frame ≤300KB, total assets ≤30MB, gzip JS ≤50KB / CSS ≤15KB / code ≤65KB.

## Runtime traps

- Production gating is two different mechanisms: esbuild `define globalThis.__CINEMATIC_PRODUCTION__=true` strips test hooks (`__cinematicPlayer`, `__audioManager`); `?story=` is ignored in prod because `isProductionBundle()` checks the bundle filename ≠ `main.js`. On the dev/E2E server (`main.js` served verbatim) `?story=tests/...` fixtures work — dozens of specs depend on the hooks.
- Cross-tab: `StorageManager` syncs progress/theme/sensory via BroadcastChannel (`progress`, `theme`, `hwc:sensory`) **and** `storage` events, so the same record arrives twice — dedupe/no-write-back is load-bearing (writing a received value back loops tabs forever). Progress ordering is `(updatedAt, seq, tabId)`; per-story key `hwc.progress:<storyId>` (bare `hwc.progress` before `setStoryId`); a `hwc.schemaVersion` mismatch wipes the owned `hwc.*` keys and all `hwc.progress*` keys, but not `hwc.sensoryMode`.
- Adding a theme touches five places: `VALID_THEMES` in `main.js` and in `storage.js`, `html[data-theme="…"]` in `tokens.css`, and the `#theme` options in **both** HTML shells.
- Sensory mode: persisted as `hwc.sensoryMode` (`immersive-fx` | `safe-accessible`); legacy key `horror_comic_sensory_mode` is migrated once. Reduced-motion forces safe mode. E2E bypasses the dialog via `localStorage` + `navigator.webdriver`.

## Testing quirks

- Host floors (preflight): Node ≥20, npm ≥10, Python ≥3.10 (preflight + `serve` only — Playwright's webServer is Node `serve-e2e.mjs`, despite stale prose in `README.md` and preflight's `USED_BY` map), ffmpeg/ffprobe ≥5 with `aac`+`libopus` encoders, tesseract ≥4, librsvg-or-sharp-SVG, Chrome for Lighthouse. Preflight also launches every Playwright browser headless and checks exact pins/lockfile/`engines`.
- E2E must use the Range-capable `scripts/serve-e2e.mjs` (wired in `playwright.config.js`): `python3 -m http.server` answers Range with 200, which WebKit rejects and Firefox aborts on seek — Chromium tolerates it, so it looks engine-specific. Don't repoint the webServer; `reuseExistingServer` is on locally, so stop `npm run serve` (same :8080) first or Playwright silently reuses it.
- Playwright is serial (`workers: 1`) despite `fullyParallel: true` — parallel contexts leak BroadcastChannel progress. 5 projects: `mobile-chromium`, `mobile-webkit`, `desktop-chromium`, `desktop-firefox`, `desktop-webkit`. Mobile viewports are forced to 360×800; desktop deliberately stays at the device-default 1280×720 (1440×900 breaks light-asset width assertions — see the long comment in `playwright.config.js`; don't "fix" it without adjudicating `sizes`/srcset ceilings).
- `test:unit` is not hermetic: `delivery.test.js` runs `buildImages` in-process and shells `npm run build`; `media-generation.test.js` shells `build-images.mjs` and invokes ffprobe — keep ffmpeg/ffprobe installed.
- Drive E2E through `tests/e2e/helpers.js` (`openPlayer` clears storage once per context, sets sensory mode, loads `tests/fixtures/story.json`; `settlePaused`/`freezeAdvance` avoid the 250ms auto-start race — never raw-click `#play-toggle` to pause). The `#blocked-overlay` (autoplay) intercepts clicks until dismissed via `#continue-silent`, after which the helper re-enables audio.
- Firefox locally needs a real output device or tracks latch as failed (`OnMediaSinkAudioError`): CI starts a PulseAudio null sink (`module-null-sink`); replicate locally for Firefox specs. `zz-content-audit-published.spec.js` **fails** (never skips) without tesseract.
- `tests/zz-boot-manifest.spec.js` sits at `tests/` root, so bare `test:e2e`/`test:perf` skip it; `npm run test:dist` (chained in `scripts.ci` after `build` and run in the CI `gate` job, desktop Chromium) runs it — only after `npm run build` (it serves `dist/`). Preflight requires `test:dist` in `scripts.ci`.
- Linux WebKit FPS ratios are noise (WPE software compositor). `fps.spec.js` gates on app-scheduled frames (engine-independent) and records FPS as evidence; the real-compositor WebKit run is `macos-webkit-compositor` (`test:perf:webkit`) on `macos-15`. Don't chase FPS numbers on Linux WebKit.

## Governance gates

- SDD/policy/telemetry workflows trigger on `dev`/`main` (policy-drift also weekly cron): `python3 scripts/ci/sdd-gate.py` (needs PyYAML; regression: `node --test tests/unit/sdd-gate.test.js`), `python3 scripts/ci/check_policy_drift.py docs/governance/hub-policy-manifest.json docs/governance/satellite-manifest.json`, `python3 scripts/telemetry/validate_telemetry.py docs/telemetry/execution-record.jsonl --strict-redaction` then `python3 scripts/telemetry/ingest_telemetry.py telemetry-ingest-report.json docs/telemetry/execution-record.jsonl`.
- Commits touching `media-src/` must carry `Authored-With:` + `Reviewed-By:` and the sidecar described above; `scripts/ci-trailers.mjs` enforces this in the gate job, forward-only from a base constant (`FORWARD_ONLY_BASE`), so older commits are grandfathered.
