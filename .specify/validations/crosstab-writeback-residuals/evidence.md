# Evidence — residual cross-tab write-backs (2026-12-07)

| Step | Action | Observed | Verdict |
|---|---|---|---|
| 1 | `node --test tests/unit/storage.test.js` | 27/27 pass (incl. 3 new regression tests) | PASS |
| 2 | `npm run test:unit` | 253/253 pass, 0 skipped | PASS |
| 3 | `npm run validate` | catalog/story manifests valid | PASS |
| 4 | playwright sync/theme-switcher/theme-persistence × desktop-chromium+desktop-firefox | 32/32 pass (after installing firefox-1572 build for Playwright 1.65.1) | PASS |
| 5 | remote CI `gate` on PR head | pending at PR opening; updated after run | PENDING |

Dispensation: WebKit local cannot launch on this host (preflight libjpeg ABI — unchanged from prior cycles); WebKit evidence = remote CI jobs.
Archify: runtime candidate inspected — no BroadcastChannel/setTheme nodes; internal handler change creates no new node/flow, HTMLs clean in git → no re-finalize.
