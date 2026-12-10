# Bug Verification: First visit shows the dialog and boots

- **Slug**: live-site-stuck-loading
- **Tested**: 2026-12-10
- **Assessment**: ./assessment.md
- **Fix**: ./fix.md
- **Result**: verified (local; remote PR CI/ACR pending)

## Summary

A real first-time visit (`webdriver=false`, no stored mode) now sees the
sensory dialog, and choosing a mode boots the player and persists the choice.
The pre-fix reproduction (dialog hidden forever, inert player, placeholder
forever) no longer occurs.

## Checks Performed

| Check | Command / Action | Result | Notes |
|---|---|---|---|
| Reproduction (post-fix) | `sensory-consent.spec.js` first-visit test (all 5 projects) | **pass** | dialog visible → choose safe → hidden, frame boots, mode persisted |
| Regression (consent/memory/routing) | desktop+mobile Chromium slice | **pass 18/18** | incl. latch + routing identities |
| Regression (consent WebKit/Firefox) | `sensory-consent.spec.js` remaining projects | **pass 6/6** | |
| Unit suite | `npm run test:unit` | **pass 318/319, 0 fail, 1 skipped** | skip = pre-existing `dist/`-absent conditional in worktree |
| Syntax | `node --check src/scripts/main.js` | **pass** | |

## Residual Risks

- Remote PR CI/ACR are the merge gate; this is local evidence until green.
- The fix only unhides/focuses in the first-visit gate branch; automated and
  returning-visitor paths are unchanged and covered by the existing suites.
- Promotion to `main` + deploy are required for the live fix; escalated to SWE
  after merge to `dev`.

## Recommendation

Close after the PR is green and ACR-approved; the live-site stuck state is
reproduced pre-fix and resolved post-fix.
