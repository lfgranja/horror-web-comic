# Bug Fix: Alojamento entry boots the main story

- **Slug**: alojamento-entry-routing
- **Fixed**: 2026-12-10
- **Assessment**: ./assessment.md
- **Status**: applied
- **Tracking issue**: #235

## Summary

`resolveStoryUrl()` now reads the entry shell's `data-story-manifest` and uses
it as the base manifest. A missing declaration falls back to
`src/data/story.json`; a present but unsafe declaration is passed to
`loadStory`, which fails closed with the existing error screen. `?story=`
remains a dev/E2E-only override; the production bundle still ignores it. The
static entry headings now match the catalog, and the production dist routing is
covered by a CI-run `zz-boot-manifest` step.

## Changes

| File | Change | Notes |
|---|---|---|
| `src/scripts/main.js` | modified | add `declaredStoryUrl()`; use it as the base for `resolveStoryUrl()`; absent → fallback, present-but-unsafe → fail-closed; preserve dev override and production isolation |
| `alojamento.html` | modified | static `#story-title` is `O Alojamento` before JavaScript boots |
| `tests/e2e/story-routing.spec.js` | added | identity assertions for both entries, the dev fixture override, and the unsafe-declaration fail-closed path |
| `tests/fixtures/unsafe-entry.html` | added | fixture shell with an unsafe `data-story-manifest` for the fail-closed test |
| `tests/unit/entry-manifest.test.js` | added | catalog ↔ entry-shell manifest parity, unique entries, and static title/heading parity |
| `tests/e2e/sensory-memory.spec.js` | modified | assert the existing latch test actually runs on `o-alojamento` |
| `tests/zz-boot-manifest.spec.js` | modified | add `dist/alojamento.html` identity assertion; production ignores `?story=` remains |
| `.github/workflows/ci.yml` | modified | run `zz-boot-manifest.spec.js` on desktop Chromium after `npm run build` |
| `AGENTS.md` | modified | entry-manifest contract, required-check/ruleset facts, CI gate list |
| `.specify/bugs/alojamento-entry-routing/` | added | assessment, fix, verification report |
| `.specify/validations/alojamento-entry-routing/` | added | test roadmap + evidence |
| `.specify/memory/STATE.md` | added | cycle 80/20 #18 delta |

## Diff Highlights

```js
function declaredStoryUrl() {
  const declared = document.querySelector('main[data-story-manifest]')?.getAttribute('data-story-manifest');
  return declared ?? PRODUCTION_MANIFEST;
}
```

```html
<!-- alojamento.html -->
<h1 id="story-title">O Alojamento</h1>
```

## Tests Added or Updated

- `tests/e2e/story-routing.spec.js` — index = `main-story`; alojamento =
  `o-alojamento`; dev fixture override = `test-story`.
- `tests/unit/entry-manifest.test.js` — every catalog `entryHtml` declares its
  catalog `manifest`, ships the matching static `<title>`/`<h1>`, and uses
  unique entry/manifest values.
- `tests/zz-boot-manifest.spec.js` — built `dist/alojamento.html` boots
  `o-alojamento` without requesting `src/data/story.json`.
- `tests/e2e/sensory-memory.spec.js` — the existing latch coverage now asserts
  it is on `o-alojamento`.

## Local Verification

- `npm run preflight` → **PASS 16/16**.
- `npm run validate` → **PASS** (2 manifests + catalog valid).
- `node --test tests/unit/entry-manifest.test.js` → **PASS 2/2**.
- `npm run test:unit` → **PASS 317/317, 0 fail, 0 skipped**.
- `npm run build` → **PASS**; script 17,547 B, style 4,271 B, assets 198,082 /
  153,168 / 1,604,325 B.
- `npx playwright test tests/e2e/story-routing.spec.js` → **PASS 20/20** across
  all five projects (plus the sensory test on desktop Chromium after the final
  changes).
- `npx playwright test tests/zz-boot-manifest.spec.js --project=desktop-chromium`
  → **PASS 9/9**, including the new dist alojamento identity and production
  `?story=` isolation.
- Built `dist/` Chromium probe: index → `A Casa que Respira`; alojamento →
  `O Alojamento`; `index?story=o-alojamento` → `A Casa que Respira` (selector
  still ignored in production).

Full evidence: `.specify/validations/alojamento-entry-routing/evidence.md`.

## Deviations from Assessment

- The assessment proposed falling back to `src/data/story.json` for an unsafe
  declaration. ACR finding 2 showed that this silently reintroduces the original
  symptom for a mistyped entry; the fix now falls back only when the attribute is
  absent and lets `loadStory` fail closed when it is present but unsafe.
- ACR findings 1 and 3 added the CI-run dist entry test and the static heading
  correction; both are within the same entry-routing contract.

## Follow-ups

- ACR advisory 5: `sensory-memory.spec.js` still does not exercise the backward
  `memoryIllusion` latch (it now at least asserts the correct story); reopen as a
  separate test-quality task if the latch claim needs durable coverage.
- Remote PR CI + ACR remain the merge gate; the branch is not merged here.
- The production deploy remains blocked by the pre-existing `github-pages`
  environment branch policy (only `dev`), unrelated to this fix.
- Issue #235 should close when the PR merges.
