# Evidence — SC-018 phantom rAF probe attribution (2026-12-07)

| Step | Action | Observed | Verdict |
|---|---|---|---|
| 1 | `node --check tests/perf/fps.spec.js` | exit 0 | PASS |
| 2 | fps.spec.js desktop+mobile-chromium | 4 passed (21.5s); `appFrames=0`; SC-018-COMPARISON ratios 1.032/1.005 | PASS |
| 3 | ad-hoc disposable probe spec (removed) | `REGISTRATIONS=2 OWN=1 STACKS=1`, 1 passed | PASS |
| 4 | remote macos-webkit-compositor on PR head | pending at PR opening; updated after CI | PENDING |
| 5 | remote gate on PR head | pending at PR opening; updated after CI | PENDING |

Dispensation: local WebKit cannot launch on this host (preflight `browser-launch` libjpeg ABI, known); WebKit evidence is the remote macOS job (step 4), which is the only surface where the phantom occurred.
