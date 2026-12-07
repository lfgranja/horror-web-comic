# Evidence — receipt durability (2026-12-07)

| Step | Action | Observed | Verdict |
|---|---|---|---|
| 1 | `node --test tests/unit/storage.test.js` | 35/35 pass (incl. 4 new regression tests) | PASS |
| 2 | `npm run test:unit` | 260 pass / 0 fail / 1 skipped (pre-existing dist-dependent skip) | PASS |
| 3 | playwright sync+persistence-flow+theme-persistence × desktop-chromium+desktop-firefox | 28/28 pass | PASS |
| 4 | remote CI `gate` on PR head | pending at PR opening; updated after run | PENDING |

Dispensation: WebKit local cannot launch on this host (preflight libjpeg ABI — unchanged); WebKit evidence = remote CI jobs.
Archify: runtime candidate grep for receiveProgress/setStoryId — no hits; internal receipt-path changes create no new node/flow, HTMLs clean in git → no re-finalize.
Drainage note: cited cancelled macos job on dev@b786e5a (run 47871597222) rerun --failed → SUCCESS (infra cancellation, ~15min runner loss; no test failure output).
