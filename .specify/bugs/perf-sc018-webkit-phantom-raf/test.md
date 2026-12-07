# Bug Test: SC-018 phantom rAF attribution

- **Slug**: perf-sc018-webkit-phantom-raf
- **Assessment**: ./assessment.md · **Fix**: ./fix.md
- **Result**: verified-locally; macOS compositor evidence pending PR CI (see below)

## Checks performed

| Check | Command | Result | Notes |
|---|---|---|---|
| Syntax | `node --check tests/perf/fps.spec.js` | pass | — |
| Chromium SC-018 (both projects, both arms) | `npx playwright test tests/perf/fps.spec.js --project=desktop-chromium --project=mobile-chromium` | **4/4 pass** | `appFrames=0`; comparison ratios 1.032 / 1.005 on this host |
| Capture mechanism (ad-hoc, disposable spec, removed after run) | armed probe; 1 ownPending + 1 unattributed registration | `registrations=2 own=1 stacks=1`, 1 passed | Proves capture + sampler exclusion; stack frame content is engine-dependent (JSC expected fuller than V8) |
| Unit suite unaffected | `npm run test:unit` | (unchanged code paths; run in PR CI `gate`) | Probe is test-infra only, no product code touched |
| macOS WebKit compositor (remote) | PR CI job `macos-webkit-compositor` on this branch head | pending at commit time | The phantom was only observed there; if it recurs, the failure message now carries stacks |

## Chronology evidence (assessment step 2, gathered from CI history)

The phantom is intermittent, not a deterministic regression of any single
head: run 43134037388 (PR #182 @220332e) failed SC-018 ×2 with 1–2 frames,
while later runs on nearby heads passed the same job — 43140031261
(#182 @2fd0be6) SUCCESS and 43140027983 (#183 @409ac70) SUCCESS for
`macos-webkit-compositor`. That pattern (mostly green, occasional 1–2
unattributed frames) is consistent with a boundary attribution or
engine-internal registration, and is exactly what stack capture resolves on
the next occurrence.

## Residual risks

- Capture is best-effort by design: V8 truncates stacks at the eval boundary
  (documented in fps.spec.js), so Chromium stacks may be shallow. The gate
  that matters runs on WebKit/JSC (macOS job), where full stacks are expected.
- No assertion was weakened: budget remains 0 and counting remains
  self-counted; worst case the diagnostic adds text to a failure message.

## Resolution evidence (2026-12-07)

- Recurrence with stacks: run 47851492192 (`macos-webkit-compositor`, PR #197 head `ffb3932`) — mobile-webkit production-raster: `the app scheduled 1 animation frame(s)… Unattributed registration stack(s): tick@…/src/scripts/audio.js:733:30`.
- Local after attribution change: `tests/perf/zz-ci-budgets.spec.js` + `fps.spec.js` × desktop/mobile-chromium — 14/14 pass (budget/own/phrase pins intact).
- Remote: `macos-webkit-compositor` on this PR's new head — passed/failing-with-stack both informative; recorded on PR #197.
