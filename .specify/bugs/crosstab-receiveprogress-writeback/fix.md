# Bug Fix: receiveProgress adoption without rewrite; sensory BC degraded mirror

- **Slug**: crosstab-receiveprogress-writeback
- **Assessment**: ./assessment.md
- **Status**: applied (this PR; verification in test.md)

## Summary

1. `receiveProgress` adopts a strictly-newer record in memory only in shared-storage mode — the origin tab already persisted the identical record before broadcasting (`saveProgress` sets before posting), so the receiver's rewrite only emitted a redundant storage event to every other tab. In degraded mode (`!this.storage`) the adopted record mirrors into private memory, which emits nothing anywhere and keeps `load()` coherent — the same pattern the theme BC handler gained in PR #193.
2. The sensory BroadcastChannel handler now flips `defaultsOnly` and mirrors into private memory in degraded mode (parity with the sensory storage-event handler and the theme BC handler), so `getSensoryMode()` stays coherent after a delegated-mode receipt. Shared-mode receipt remains write-free.

## Changes

| File | Change | Notes |
|---|---|---|
| `src/scripts/storage.js` | `receiveProgress`: candidate write replaced by degraded-only memory mirror + invariant comment. Sensory BC handler: `defaultsOnly=false` + degraded mirror before notify | Ordering/seq adoption and notify semantics untouched; equal-record notify behavior unchanged (pre-existing) |
| `tests/unit/storage.test.js` | +3 tests: shared adoption writes 0× progress key and adopts/notifies; degraded adoption mirrors (`load()` + stored JSON coherent); sensory BC shared writes 0× and degraded mirrors (`getSensoryMode()` coherent) | Existing ordering/stale-rejection tests pass unchanged (they assert in-memory adoption) |

## Tests

See test.md: storage 31/31, full unit 256 pass/1 skipped (pre-existing dist-dependent skip in a fresh worktree), targeted E2E sync+persistence × chromium/firefox 20/20.
