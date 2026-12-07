# Bug Fix: conditional receipt durability + equal-record dedupe + setStoryId boot fallback

- **Slug**: crosstab-receipt-durability
- **Assessment**: ./assessment.md
- **Status**: applied (this PR; verification in test.md)

## Summary

Receipt paths (progress, theme BC, sensory BC) now persist only when the shared store does not already hold the received value — closing the degraded-origin reload window left by the notify-only receipts of #193/#196, while the normal path (origin persisted before broadcasting) still writes zero times. `receiveProgress` no longer re-notifies an identical record (BroadcastChannel + storage-event double delivery). `setStoryId` preserves a pre-assignment degraded adoption on first assignment only; story switches keep reset semantics.

## Changes

| File | Change | Notes |
|---|---|---|
| `src/scripts/storage.js` | `receiveProgress`: equal-record early return (all four fields); comparison>0 persists only if stored record differs (degraded mirror unchanged). Theme/sensory BC: `else if (get() !== value) set(...)`. `setStoryId`: first-assignment fallback to unscoped memory mirror + scoped mirror write | Ordering/seq/notify semantics otherwise untouched |
| `tests/unit/storage.test.js` | +7 tests: degraded-origin progress persists once + reload-coherent; equal record notifies once; ordering-tie frame-different still notifies; pre-setStoryId degraded adoption survives first assignment and story switch still resets; shared-receiver boot-window fallback; stored-newer never clobbered; theme+sensory degraded-origin persist once, identical re-receipt writes no more | Existing suites pass unchanged (seeds matching received values still assert 0 writes). Independent-review advisories also closed: stored-newer records are never clobbered by the conditional write, and the setStoryId fallback reads the unscoped backend key too (shared-receiver boot window) |

## Tests

See test.md: storage 38/38, full unit 264 pass/0 fail locally (dist-dependent test passes with a locally built dist/ present; CI skips it pre-build as before), targeted E2E 28/28.
