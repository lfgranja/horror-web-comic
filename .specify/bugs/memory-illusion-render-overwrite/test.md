# Bug Verification: Backward memory illusion survives render()

- **Slug**: memory-illusion-render-overwrite
- **Tested**: 2026-12-10
- **Assessment**: ./assessment.md
- **Fix**: ./fix.md
- **Result**: verified (local; remote PR CI/ACR pending)

## Summary

Backward arrival on the `memoryIllusion` frame now shows the illusion
description and `alt`, latches in `sessionStorage`, survives the announce
debounce, and persists on revisit. No regression in the routing or sensory
suites locally.

## Checks Performed

| Check | Command / Action | Result | Notes |
|---|---|---|---|
| Reproduction (post-fix) | `tests/e2e/sensory-memory.spec.js` backward path (desktop Chromium) | **pass** | illusion desc/alt, latch, +700 ms survival, revisit |
| Routing regression | `story-routing.spec.js` (desktop Chromium) | **pass** | entries + override + unsafe fail-closed |
| Dist gate | `npm run test:dist` | **pass 9/9** | production isolation + dist alojamento |
| New unit guards | `entry-manifest` + `preflight` unit files | **pass 4/4 + 21/21** | parity assert + required `test:dist` step |
| Full unit suite | `npm run test:unit` | **pass 319/319** | prior 317 + 2 parity tests |
| Build + preflight | `npm run build`, `npm run preflight` | **pass** | parity assertion runs in build; preflight 16/16 with `test:dist` chained |
| Live site probe | headless Chromium vs Pages | **pass** | index/alojamento titles correct; screenshots in `/tmp/opencode` only |

## Residual Risks

- Remote PR CI and ACR are the merge gate; this report is local evidence.
- The first-arrival class animation still expires after `durationMs` (unchanged
  design); description/`alt`/latch are the durable observables.
- Spec 001 human/device/AT evidence remains blocked and is not claimed by this
  fix.

## Recommendation

Close after the PR is green and ACR-approved; the backward latch now behaves
per spec 005 US3.
