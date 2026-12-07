# Bug Test: receipt durability + dedupe

- **Slug**: crosstab-receipt-durability
- **Assessment**: ./assessment.md · **Fix**: ./fix.md
- **Result**: verified-locally; remote `gate` on PR head pending at commit time (see evidence.md)

## Checks performed

| Check | Command | Result | Notes |
|---|---|---|---|
| Storage unit tests (incl. 4 new) | `node --test tests/unit/storage.test.js` | 38/38 pass | Conditional writes, equal-record dedupe, setStoryId boot fallback + switch reset |
| Full unit suite (post-dependabot pins, `npm ci` in worktree) | `npm run test:unit` | 264 pass / 0 fail / 0 skipped locally | dist/ present in this worktree from prior local builds, so the pre-existing dist-dependent test executes; CI order (unit before build) skips it as before |
| Targeted E2E | sync + persistence-flow + theme-persistence × desktop-chromium/desktop-firefox | **28/28 pass** | Observable adoption behavior unchanged |
| Remote CI `gate` | PR head | pending at commit | Updated in evidence.md/PR after run |

## Residual risks

- Conditional write compares parsed fields (progress) / raw string (theme/sensory) — a store holding a semantically-equal-but-differently-encoded value costs one extra write, never a missed persist.
- `setStoryId` fallback is first-assignment-only; cross-story degraded adoptions before any assignment remain the pre-existing BC fuzz (records carry no story id).
- WebKit local unavailable on this host (known libjpeg ABI); WebKit evidence is remote CI.
