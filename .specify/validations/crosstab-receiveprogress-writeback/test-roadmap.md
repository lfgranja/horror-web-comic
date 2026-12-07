# Test roadmap — receiveProgress write-back + sensory degraded mirror

Surface: `StorageManager` unit behavior (no UI change). Bug: `.specify/bugs/crosstab-receiveprogress-writeback/`.

| # | Step | Expected | Automatizable |
|---|---|---|---|
| 1 | `node --test tests/unit/storage.test.js` (new cases) | shared-mode adoption: 0 progress writes, adopts+notifies; degraded: mirrored, load() coherent; sensory BC degraded mirror + shared 0 writes | yes |
| 2 | `npm run test:unit` | all pass (254 + new) | yes |
| 3 | Targeted E2E sync specs × chromium+firefox | pass (adoption/ordering unchanged observable) | yes |
| 4 | Remote CI `gate` on PR head | SUCCESS | yes (CI) |

Precondition: fake-storage/BroadcastChannel harnesses already in storage.test.js. Rollback: revert storage.js hunks; writes return to dedupe-bounded write-back, no format change.
