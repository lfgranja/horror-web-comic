# Bug Verification: Alojamento entry boots its declared story

- **Slug**: alojamento-entry-routing
- **Tested**: 2026-12-10
- **Assessment**: ./assessment.md
- **Fix**: ./fix.md
- **Result**: verified (local; remote PR CI/ACR pending)

## Summary

The original symptom no longer reproduces. `/alojamento.html` now boots
`o-alojamento` and renders `O Alojamento`; `/index.html` remains `main-story`.
The dev-only fixture override still works, the built `dist/` bundle boots the
declared story and still ignores `?story=`, and the static heading is correct
before JavaScript. The full unit suite and the five-project routing slice pass;
the full `npm run ci`/Lighthouse matrix is the remote gate and remains pending.

## Checks Performed

| Check | Command / Action | Result | Notes |
|---|---|---|---|
| Reproduction (post-fix) | Chromium headless at `/alojamento.html` | **pass** | `story.id=o-alojamento`, title/heading `O Alojamento` |
| New / updated unit | `node --test tests/unit/entry-manifest.test.js` | **pass 2/2** | manifest + static title/heading parity; unique entries |
| New E2E | `npx playwright test tests/e2e/story-routing.spec.js` | **pass 20/20** | 4 tests × 5 projects |
| Existing latch test | `npx playwright test tests/e2e/sensory-memory.spec.js --project=desktop-chromium` | **pass 3/3** | now asserts `story.id=o-alojamento` |
| Production dist entry | `npx playwright test tests/zz-boot-manifest.spec.js --project=desktop-chromium` | **pass 9/9** | includes `dist/alojamento.html` identity + production `?story=` isolation |
| Regression suite | `npm run test:unit` | **pass 317/317, 0 fail, 0 skipped** | prior suite 315; no new skip |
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
# pass 317
# fail 0
# skipped 0
```

## Residual Risks

- Remote PR CI (`ci-required`, `sdd-gate`, the new dist-entry step, and the full
  five-project E2E matrix), Lighthouse, and ACR are still pending; this report is
  local evidence until the PR is green.
- The production deploy remains blocked by the pre-existing `github-pages`
  environment policy; the static `dist/` probe and the new CI dist step are the
  production artifact checks.
- The existing sensory-memory latch test now asserts the correct story, but its
  backward `memoryIllusion` path remains an advisory test-quality follow-up.
- No screenshot is attached: this change has no visual surface; identity is
  asserted through title, heading, story id, and manifest requests.

## Recommendation

Close the bug after the PR is green and ACR-approved; the local reproduction and
all targeted regressions pass.
