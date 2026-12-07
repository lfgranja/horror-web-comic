# Test roadmap — receipt durability + equal-record dedupe

Surface: `StorageManager` unit behavior. Bug: `.specify/bugs/crosstab-receipt-durability/`.

| # | Step | Expected | Automatizable |
|---|---|---|---|
| 1 | `node --test tests/unit/storage.test.js` (new cases) | degraded-origin: exactly 1 write + reload-coherent (progress/theme/sensory); normal identical: 0 writes; equal record: notify once; pre-setStoryId degraded adoption survives; story switch still resets | yes |
| 2 | `npm run test:unit` | all pass (257 + new; post-dependabot pins via npm ci in worktree) | yes |
| 3 | Remote CI `gate` on PR head | SUCCESS | yes (CI) |

Precondition: fake-storage/BroadcastChannel harnesses in storage.test.js. Rollback: revert storage.js hunks (back to notify-only receipts; no format change).
