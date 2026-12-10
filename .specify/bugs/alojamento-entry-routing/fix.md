# Bug Fix: Alojamento entry boots the main story

- **Slug**: alojamento-entry-routing
- **Fixed**: 2026-12-10
- **Assessment**: ./assessment.md
- **Status**: applied
- **Tracking issue**: #235

## Summary

`resolveStoryUrl()` now reads the entry shell's `data-story-manifest`, validates
it with the shared `isSafeLocalReference` rule, and falls back to
`src/data/story.json` when the declaration is absent or unsafe. `?story=` remains
a dev/E2E-only override; the production bundle still ignores it. The catalog
entries now boot their own stories: `index.html` → `main-story`,
`alojamento.html` → `o-alojamento`.

## Changes

| File | Change | Notes |
|---|---|---|
| `src/scripts/main.js` | modified | add `declaredStoryUrl()`; use it as the base for `resolveStoryUrl()`; fallback to `PRODUCTION_MANIFEST`; preserve dev override and production isolation |
| `tests/e2e/story-routing.spec.js` | added | identity assertions for both entries and the dev fixture override across the 5-project matrix |
| `tests/unit/entry-manifest.test.js` | added | catalog ↔ entry-shell `data-story-manifest` parity and uniqueness guards |
| `AGENTS.md` | modified | replaced the false “read by nothing” trap with the resolved entry-manifest contract and refreshed the repository guidance |
| `.specify/bugs/alojamento-entry-routing/` | added | assessment, fix, verification report |
| `.specify/validations/alojamento-entry-routing/` | added | test roadmap + evidence |
| `.specify/memory/STATE.md` | added | cycle 80/20 #18 delta |

## Diff Highlights

```js
function declaredStoryUrl() {
  const declared = document.querySelector('main[data-story-manifest]')?.getAttribute('data-story-manifest');
  return isSafeLocalReference(declared) ? declared : PRODUCTION_MANIFEST;
}

function resolveStoryUrl() {
  const declared = declaredStoryUrl();
  const requested = new URLSearchParams(globalThis.location.search).get('story');
  if (!requested) return declared;
  if (isProductionBundle()) return declared;
  ...
}
```

## Tests Added or Updated

- `tests/e2e/story-routing.spec.js` — index = `main-story`; alojamento =
  `o-alojamento`; dev fixture override = `test-story`.
- `tests/unit/entry-manifest.test.js` — every catalog `entryHtml` declares its
  catalog `manifest`; entry/manifest values are unique.

## Local Verification

- `npm run preflight` → **PASS 16/16**.
- `npm run validate` → **PASS** (2 manifests + catalog valid).
- `node --test tests/unit/entry-manifest.test.js` → **PASS 2/2**.
- `npm run test:unit` → **PASS 316/317, 0 fail, 1 pre-existing skip**.
- `npm run build` → **PASS**; script 17,546 B, style 4,271 B, assets 198,082 /
  153,168 / 1,604,325 B.
- `npx playwright test tests/e2e/story-routing.spec.js` → **PASS 15/15** across
  all five projects.
- `npx playwright test tests/zz-boot-manifest.spec.js` → **PASS 40/40**,
  including production `?story=` isolation.
- Built `dist/` Chromium probe: index → `A Casa que Respira`; alojamento →
  `O Alojamento`; `index?story=o-alojamento` → `A Casa que Respira` (selector
  still ignored in production).

Full evidence: `.specify/validations/alojamento-entry-routing/evidence.md`.

## Deviations from Assessment

None. The remediation stayed within the assessed files and added only the
catalog/shell parity guard and the requested regression tests.

## Follow-ups

- Remote PR CI + ACR remain the merge gate; the branch is not merged here.
- The production deploy remains blocked by the pre-existing `github-pages`
  environment branch policy (only `dev`), unrelated to this fix.
- Issue #235 should close when the PR merges.
