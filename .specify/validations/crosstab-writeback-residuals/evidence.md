# Evidence — residual cross-tab write-backs (2026-12-07)

| Step | Action | Observed | Verdict |
|---|---|---|---|
| 1 | `node --test tests/unit/storage.test.js` | 28/28 pass (incl. 4 new regression tests) | PASS |
| 2 | `npm run test:unit` | 254/254 pass, 0 skipped | PASS |
| 3 | `npm run validate` | catalog/story manifests valid | PASS |
| 4 | playwright sync/theme-switcher/theme-persistence × desktop-chromium+desktop-firefox | 32/32 pass (after installing firefox-1572 build for Playwright 1.65.1) | PASS |
| 5 | remote CI `gate` on PR head `8818152` | gate/webkit-layout-gate/macos-webkit-compositor SUCCESS — https://github.com/lfgranja/horror-web-comic/actions/runs/47812355474; sdd-gate SUCCESS (workflow irmão) — https://github.com/lfgranja/horror-web-comic/actions/runs/47812355762 | PASS |

Dispensation: WebKit local cannot launch on this host (preflight libjpeg ABI — unchanged from prior cycles); WebKit evidence = remote CI jobs.
Archify: runtime candidate inspected — no BroadcastChannel/setTheme nodes; internal handler change creates no new node/flow, HTMLs clean in git → no re-finalize.
