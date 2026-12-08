# Bug Test: receiveProgress write-back + sensory degraded mirror

- **Slug**: crosstab-receiveprogress-writeback
- **Assessment**: ./assessment.md · **Fix**: ./fix.md
- **Result**: verified (2026-12-07) — local unit 256/1 skipped + E2E 20/20; remote `gate` SUCCESS on PR head `9275c17` before merge `0dc0f44`

## Checks performed

| Check | Command | Result | Notes |
|---|---|---|---|
| Storage unit tests (incl. 3 new) | `node --test tests/unit/storage.test.js` | 31/31 pass | Shared adoption 0 writes; degraded mirrors coherent for progress + sensory |
| Full unit suite | `npm run test:unit` | 256 pass / 0 fail / 1 skipped | Skip = pre-existing dist-dependent first-frame test (fresh worktree has no `dist/`; same skip occurs pre-build in CI order) |
| Targeted E2E | sync + persistence-flow × desktop-chromium/desktop-firefox | **20/20 pass** | Adoption/ordering observable behavior unchanged |
| Remote CI `gate` | PR head `9275c17` | **SUCCESS** (assentado 2026-12-07T11:13-04:00) | Ver PR #196 |

## Residual risks

- Equal-record receipts still notify (pre-existing; listeners adopt idempotently) — deliberately untouched.
- Degraded mirror covers receiver-side storage loss; origin-write-fails-but-receiver-storage-alive quota window (ACR #193 round 2) remains cosmetic `load()` staleness only.
- WebKit local unavailable on this host (known libjpeg ABI); WebKit evidence is remote CI.
