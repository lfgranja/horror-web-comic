# Bug Test: receiveProgress write-back + sensory degraded mirror

- **Slug**: crosstab-receiveprogress-writeback
- **Assessment**: ./assessment.md · **Fix**: ./fix.md
- **Result**: verified-locally; remote `gate` on PR head pending at commit time (see evidence.md)

## Checks performed

| Check | Command | Result | Notes |
|---|---|---|---|
| Storage unit tests (incl. 3 new) | `node --test tests/unit/storage.test.js` | 31/31 pass | Shared adoption 0 writes; degraded mirrors coherent for progress + sensory |
| Full unit suite | `npm run test:unit` | 256 pass / 0 fail / 1 skipped | Skip = pre-existing dist-dependent first-frame test (fresh worktree has no `dist/`; same skip occurs pre-build in CI order) |
| Targeted E2E | sync + persistence-flow × desktop-chromium/desktop-firefox | **20/20 pass** | Adoption/ordering observable behavior unchanged |
| Remote CI `gate` | PR head | pending at commit | Updated in evidence.md/PR after run |

## Residual risks

- Equal-record receipts still notify (pre-existing; listeners adopt idempotently) — deliberately untouched.
- Degraded mirror covers receiver-side storage loss; origin-write-fails-but-receiver-storage-alive quota window (ACR #193 round 2) remains cosmetic `load()` staleness only.
- WebKit local unavailable on this host (known libjpeg ABI); WebKit evidence is remote CI.
