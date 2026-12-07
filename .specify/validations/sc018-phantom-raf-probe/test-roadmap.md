# Test roadmap — SC-018 phantom rAF probe attribution

Surface: Playwright perf spec `tests/perf/fps.spec.js` (no product UI change; test-infra only).
Bug: `.specify/bugs/perf-sc018-webkit-phantom-raf/` (assessment → fix → test).

| # | Step | Expected | Automatizable |
|---|---|---|---|
| 1 | `node --check tests/perf/fps.spec.js` | exit 0 | yes |
| 2 | `npx playwright test tests/perf/fps.spec.js --project=desktop-chromium --project=mobile-chromium` | 4/4 pass, `appFrames=0` | yes |
| 3 | Ad-hoc disposable spec: armed probe, 1 ownPending + 1 unattributed rAF | registrations=2, stacks=1 (own excluded) | yes (run once, removed) |
| 4 | Remote `macos-webkit-compositor` job on PR head | SUCCESS, or FAILURE whose message carries registration stacks | yes (CI) |
| 5 | Remote `gate` job (unit suite unaffected) | SUCCESS | yes (CI) |

Rollback: revert the single fps.spec.js commit; probe returns to counter-only. No product code involved.
