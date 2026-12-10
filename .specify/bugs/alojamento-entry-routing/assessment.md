# Bug Assessment: Alojamento entry boots the main story

- **Slug**: alojamento-entry-routing
- **Created**: 2026-12-10
- **Source**: verified in this repository (browser probe + code audit); no external URL
- **Verdict**: valid
- **Severity**: high

## Report

The catalog advertises two stories, `A Casa que Respira` (`index.html`) and
`O Alojamento` (`alojamento.html`). Opening the second entry shows the first
story. The browser probe on the development server returned:

```text
index:      storyId=main-story  title="A Casa que Respira"  manifest=src/data/story.json
alojamento: storyId=main-story  title="A Casa que Respira"  manifest=src/data/stories/o-alojamento.json
override:   storyId=o-alojamento title="O Alojamento"       manifest=src/data/story.json
```

The shell declares the correct manifest, but the runtime does not read it.

## Symptom

Observed: `/alojamento.html` boots `src/data/story.json` and renders the main
story; `document.title`, `#story-title`, and the player story id all identify
`A Casa que Respira`. Expected: `/alojamento.html` boots
`src/data/stories/o-alojamento.json` and renders `O Alojamento`, including its
FX/memory-illusion metadata. The catalog link is the only production entry to
the second story, so the second story is effectively unreachable in `dist/`.

## Reproduction

1. Start the static server (`node scripts/serve-e2e.mjs 8090`) from the target
   tree.
2. Open `http://127.0.0.1:8090/alojamento.html` in Chromium.
3. Read `document.title`, `#story-title`, and `window.__cinematicPlayer.story.id`.
4. Observed: `A Casa que Respira` / `main-story`; expected: `O Alojamento` /
   `o-alojamento`.

The same result was observed in the built `dist/` tree: `dist/alojamento.html`
starts with `<title>O Alojamento</title>`, but after boot the title and `#story-title`
are replaced with the main story. The production bundle ignores `?story=`, so
there is no production workaround.

## Suspected Code Paths

- `src/scripts/main.js:8` — `PRODUCTION_MANIFEST = 'src/data/story.json'` is the
  only manifest used when `?story=` is absent.
- `src/scripts/main.js:28-37` — `resolveStoryUrl()` reads only `location.search`;
  it never reads the shell's `data-story-manifest`.
- `alojamento.html:17` — declares
  `data-story-manifest="src/data/stories/o-alojamento.json"`, but no JS reads it.
- `src/data/catalog.json` — `o-alojamento.entryHtml` is `alojamento.html` and
  `o-alojamento.manifest` is `src/data/stories/o-alojamento.json`; the catalog
  link is therefore correct but its target boots the wrong story.
- `tests/e2e/sensory-memory.spec.js:4` — visits `/alojamento.html` but only
  checks frame ids/description text; it never asserts which story loaded, which
  is why the suite stays green while the second story is broken.
- `tests/zz-boot-manifest.spec.js` — covers `index.html` and production
  `?story=` isolation, but not the `alojamento.html` entry identity. It is also
  outside the CI `test:e2e` scope.

## Root Cause Hypothesis

**High confidence.** The runtime resolves the story from a hardcoded production
manifest plus the dev-only query parameter. The per-entry declaration in HTML is
dead metadata. The build injects the correct first frame into
`dist/alojamento.html`, so the shell looks correct statically, but the shared
bundle immediately boots `story.json`.

## Proposed Remediation

**Preferred**: make `resolveStoryUrl()` read the nearest
`main[data-story-manifest]` value when no `?story=` override is present; validate
it with `isSafeLocalReference` and fall back to `PRODUCTION_MANIFEST` if absent
or unsafe. Keep the existing `?story=` precedence in development/E2E and keep
production ignoring `?story=` so the test selector cannot become a public input.
For `index.html` the declared value is `src/data/story.json`; for
`alojamento.html` it is `src/data/stories/o-alojamento.json`.

**Alternatives**:
- Build-time rewrite of a per-entry story constant: requires a new generated
  entry module or per-entry bundle; larger than necessary.
- A hardcoded lookup by `location.pathname`: duplicates catalog data in the
  runtime and drifts when a third entry is added.

**Files likely to change**:
- `src/scripts/main.js`
- `tests/e2e/story-routing.spec.js` (new)
- `tests/unit/entry-manifest.test.js` (new; catalog/shell consistency)
- `AGENTS.md` (replace the now-false trap statement)
- `.specify/bugs/alojamento-entry-routing/*`
- `.specify/validations/alojamento-entry-routing/*`
- `.specify/memory/STATE.md`

**Tests to add or update**:
- E2E: `/alojamento.html` boots `o-alojamento` and renders `#story-title`
  `O Alojamento`; `/index.html` still boots `main-story`.
- E2E: dev-only `?story=tests/fixtures/story.json` still wins over the declared
  manifest.
- Unit: every catalog entry's `entryHtml` declares exactly its catalog
  `manifest`; duplicate or missing declarations fail.
- Local production probe: built `dist/alojamento.html` boots `o-alojamento`;
  built `dist/index.html` remains `main-story`.

## Preserved behavior

- `?story=tests/fixtures/story.json` on the dev/E2E server remains the test
  override and still wins over the declared manifest.
- The production bundle continues to ignore `?story=`, so test tooling does not
  become a public selector.
- `index.html` continues to load `src/data/story.json`.
- Catalog/manifest validation, build first-frame injection, asset budgets, and
  sensory-memory behavior remain unchanged.

## Risks & Considerations

- The change affects startup routing for both entries; a regression would break
  the main story too, so both entries need explicit tests.
- The declared manifest must remain a safe local reference; unsafe or empty
  declarations must fall back rather than reaching `loadStory`.
- The build already injects each entry's first frame from the catalog; runtime
  and build must use the same manifest to avoid a first-frame/story mismatch.
- The production bundle strips `__cinematicPlayer`; E2E story identity must not
  depend on that hook for the dist probe.

## Open Questions

- None blocking. The `?story=` production isolation is already covered by
  `tests/zz-boot-manifest.spec.js`; extend the local production probe to
  `alojamento.html` as regression evidence.
