# Bug Test: residual cross-tab write-backs

- **Slug**: crosstab-theme-bc-writeback
- **Assessment**: ./assessment.md · **Fix**: ./fix.md
- **Result**: verified (2026-12-07) — local unit 254/254 + E2E 32/32; remote `gate` SUCCESS on PR head `8818152` (run 47812355474) before merge `6ecb380`

## Checks performed

| Check | Command | Result | Notes |
|---|---|---|---|
| Storage unit tests (incl. 4 new + 1 updated harness) | `node --test tests/unit/storage.test.js` | 28/28 pass | Theme-BC: 0 writes + notify once; legacy: migrates once / 0 when current; cross-tab setTheme: exactly 1 shared write |
| Full unit suite | `npm run test:unit` | 254/254 pass | After `npm ci` aligned main-checkout node_modules to merged pins (preflight installed-versions) |
| Manifests | `npm run validate` | pass | Sanity (no manifest changes) |
| Targeted E2E | sync + theme-switcher + theme-persistence × desktop-chromium/desktop-firefox | **32/32 pass** | First run exposed stale Playwright browser cache (firefox-1572 missing after #186 bump to 1.65.1) — env fix via `npx playwright install firefox`, then green; not a code failure |
| Remote CI `gate` | PR head `8818152` | **SUCCESS** (run 47812355474) | Full chain incl. E2E matrix + lighthouse |

## Residual risks

- Behavior when BroadcastChannel is absent is unchanged (storage-event path already local-only since #182).
- Legacy migration from a genuinely old tab still works first-arrival; if a future change removes the legacy key entirely, the guarded branch becomes dead but harmless (still covered by tests).
- WebKit local execution unavailable on this host (known libjpeg ABI); WebKit evidence is remote CI.
