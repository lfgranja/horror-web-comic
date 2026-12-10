# Bug Verification: Alojamento entry boots its declared story

- **Slug**: alojamento-entry-routing
- **Tested**: 2026-12-10
- **Assessment**: ./assessment.md
- **Fix**: ./fix.md
- **Result**: verified (local; remote PR CI/ACR pending)

## Summary

The original symptom no longer reproduces. `/alojamento.html` now boots
`o-alojamento` and renders `O Alojamento`; `/index.html` remains `main-story`.
The dev-only fixture override still works, and the built `dist/` bundle still
ignores `?story=`. The full local regression suite and the five-project routing
slice pass.

## Checks Performed

| Check | Command / Action | Result | Notes |
|---|---|---|---|
| Reproduction (post-fix) | Chromium headless at `/alojamento.html` | **pass** | `story.id=o-alojamento`, title/heading `O Alojamento` |
| New / updated tests | `node --test tests/unit/entry-manifest.test.js` | **pass 2/2** | catalog/shell parity and uniqueness |
| New E2E | `npx playwright test tests/e2e/story-routing.spec.js` | **pass 15/15** | 3 tests × 5 projects |
| Regression suite | `npm run test:unit` | **pass 316/317, 0 fail, 1 skipped** | prior suite 315; no new skip |
| Production isolation | `npx playwright test tests/zz-boot-manifest.spec.js` | **pass 40/40** | dist ignores `?story=`; dev override works |
| Build | `npm run build` | **pass** | budgets within limits; dist generated |
| Built dist probe | Chromium against `dist/` | **pass** | index main; alojamento `O Alojamento`; index override main |
| Toolchain | `npm run preflight` | **pass 16/16** | all browsers launch headless |
| Lint / type-check | `node --check` on changed JS | **pass** | no project linter configured |

## Output Excerpts

```text
dist index:        title="A Casa que Respira"  heading="A Casa que Respira"  frame=frame-01
dist alojamento:   title="O Alojamento"        heading="O Alojamento"        frame=frame-01
dist index override: title="A Casa que Respira" heading="A Casa que Respira" frame=frame-01
```

```text
# tests 317
# pass 316
# fail 0
# skipped 1
```

## Residual Risks

- Remote PR CI (`ci-required`, `sdd-gate`, full five-project E2E) and ACR are
  still pending; this report is local evidence until the PR is green.
- The production deploy remains blocked by the pre-existing `github-pages`
  environment policy; the static `dist/` probe is the production artifact check.
- The 1 skipped unit test is pre-existing and unchanged.
- No screenshot is attached: this change has no visual surface; identity is
  asserted through title, heading, and story id.

## Recommendation

Close the bug after the PR is green and ACR-approved; the local reproduction and
all targeted regressions pass.
