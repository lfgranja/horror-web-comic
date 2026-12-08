# Test roadmap — residual cross-tab write-backs (storage.js)

Surface: `StorageManager` unit behavior (no UI change). Bug: `.specify/bugs/crosstab-theme-bc-writeback/`.

| # | Step | Expected | Automatizable |
|---|---|---|---|
| 1 | `node --test tests/unit/storage.test.js` (new cases) | theme-BC receipt: 0 writes, notify once; legacy event: migrates once, 0 writes when already current | yes |
| 2 | `npm run test:unit` (full) | all pass (254 at merge) | yes |
| 3 | `npm run validate` | manifests valid (unchanged area, sanity) | yes |
| 4 | Targeted E2E chromium sync/theme specs | pass (cross-tab behavior unchanged for origin tab) | yes |
| 5 | Remote CI `gate` on PR head | SUCCESS | yes (CI) |

Precondition: fake BroadcastChannel harness patterns already in storage.test.js. Rollback: revert the storage.js commit; handlers return to write-back behavior (terminating via dedupe, as before).
