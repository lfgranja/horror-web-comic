# Bug Assessment: receipt durability windows + equal-record notify duplication

- **Slug**: crosstab-receipt-durability
- **Date**: 2026-12-07
- **Reporter**: Agentic Code Reviews of PRs #193/#196 (independent reviewers) — backlog F10 in `.specify/memory/STATE.md`
- **Result**: open — fix in this cycle (see fix.md after implementation)

## Symptom

Cycles 2–3 made cross-tab receipts notify-only in shared-storage mode (correct when the origin persisted before broadcasting). Three narrow windows remain:

1. **Degraded origin → shared receiver reload loss (all receipt paths).** If the origin tab's write fell back to its private memory (quota/SecurityError in `set()`), it still broadcasts. A shared-mode receiver adopts in memory only; on reload it re-reads shared storage and loses the record. Pre-#193/#196 the receiver's redundant write accidentally made it durable.
2. **Equal-record duplicate notify.** `receiveProgress` notifies even when comparison === 0 (identical record redelivered via BroadcastChannel + storage event both fire listeners).
3. **`setStoryId` boot-window clobber (degraded).** A record adopted before `setStoryId` (mirrored under unscoped `hwc.progress`) is clobbered when `setStoryId` reads the scoped key (null in memory) and overwrites `this.progress`.

## Evidence

- storage.js receiveProgress (post-#196): shared-mode adoption writes nothing; theme/sensory BC handlers likewise notify-only in shared mode.
- ACR #193 round 2 advisory (quota window) and ACR #196 advisories 1–2 (degraded-origin reload loss; setStoryId clobber pre-existing).

## Proposed fix

Conditional durable write on receipt paths: write only when the shared store does not already hold the received value (normal mode: origin wrote it → 0 writes, unchanged; degraded origin: receiver persists → durable). Equal-record notify dedupe in receiveProgress (all four fields equal → return). setStoryId: first-assignment fallback to the unscoped degraded mirror (story switches keep reset semantics).
