# Bug Assessment: receiveProgress re-writes adopted records; sensory BC lacks degraded-mode mirror

- **Slug**: crosstab-receiveprogress-writeback
- **Date**: 2026-12-07
- **Reporter**: Agentic Code Review of PR #193 (independent reviewer, session ses_dafbac1f8ffeVHO1jNqzd7GacV) — advisory (d) + round-2 note (c); backlog F9 in `.specify/memory/STATE.md`
- **Result**: open — fix in this cycle (see fix.md after implementation)

## Symptom

1. `StorageManager.receiveProgress` persists every strictly-newer candidate (`this.set(this.progressKey(), …)`, storage.js:526) even in shared-storage mode — but `saveProgress` already persisted the identical record before broadcasting it, and localStorage is shared. Each adopting tab therefore emits a redundant storage event for a record nobody changed. Bounded today by the strict `compareProgress > 0` guard (equal records don't re-write), so it terminates — the same write-back class cycles 1–2 removed from theme/sensory paths, left here by dedupe rather than by construction.
2. The sensory BroadcastChannel handler is notify-only with no degraded-mode mirror (and no `defaultsOnly` flip, unlike its storage-event sibling): with storage unavailable it applies live but `getSensoryMode()`/reload coherence is lost in that tab. Pre-existing, accepted in #182; the theme handler gained the mirror in #193, sensory did not.

## What this is not

- Not a loop: strict ordering guarantees termination; adoption semantics (in-memory `this.progress`, seq adoption on own-tab echo, notify) are correct and must not change.
- Not a persistence loss in shared mode: the origin record is already in shared localStorage before broadcast (`saveProgress` sets before posting), so skipping the receiver write changes nothing observable after reload.

## Evidence

- saveProgress persists before postMessage (storage.js ~502–512); receiveProgress writes candidate at :526 (ACR #193).
- Existing ordering/stale-rejection tests assert in-memory adoption (`load().lastFrameId`), confirming the write is not load-bearing in shared mode.

## Proposed fix

1. `receiveProgress`: adopt in memory; write only in degraded mode (`!this.storage` → private-memory mirror, emitting nothing anywhere), mirroring the theme-BC pattern from #193.
2. Sensory BC handler: `defaultsOnly = false` + degraded-mode memory mirror before notify (parity with storage-event sensory handler and theme BC).
3. Regression tests: adoption writes 0× in shared mode and still adopts/notifies; degraded adoption mirrors (load/getSensoryMode coherent); sensory BC shared-mode receipt writes 0×.
