# Test Roadmap — alojamento-entry-routing

**Bug:** `alojamento.html` boots `src/data/story.json` instead of its declared
`src/data/stories/o-alojamento.json`.
**Scope:** runtime entry-manifest resolution, production bundle behavior,
catalog/shell consistency. No media, storage schema, audio, or visual changes.

## Preconditions

- Worktree `fix/alojamento-entry-routing` based on `origin/dev@740bdaf`.
- `npm ci` completed; Playwright browsers installed; ffmpeg/ffprobe available.
- No `npm run serve` on port 8080 (Playwright reuses an existing server).

## Steps

| # | Action | Expected result | Automatable? |
|---|---|---|---|
| 1 | `npm run validate` | `story.json`, `o-alojamento.json` and `catalog valid` | yes |
| 2 | `node --test tests/unit/entry-manifest.test.js` | catalog entries match `data-story-manifest`; unique entries | yes |
| 3 | `npx playwright test tests/e2e/story-routing.spec.js --project=desktop-chromium` | index = main-story; alojamento = o-alojamento; fixture override = test-story | yes |
| 4 | Same E2E spec on all five projects | 20/20 or equivalent pass across mobile/desktop engines | yes |
| 5 | `npm run test:unit` | full unit suite green (315 prior + new) | yes |
| 6 | `npm run build` | build completes within budgets; `dist/alojamento.html` and `dist/index.html` generated | yes |
| 7 | Serve `dist/` on a local port and load `/alojamento.html` | `document.title` and `#story-title` = `O Alojamento`; story boots | yes |
| 8 | Load `dist/index.html` and `dist/index.html?story=src/data/stories/o-alojamento.json` | both boot the main story; production still ignores `?story=` | yes |
| 9 | CI on PR head | `gate` (including the new dist entry step), `ci-required`, `sdd-gate`, and all 5 E2E matrix jobs green at the exact head | yes |

## Rollback

Revert the commit `fix: route each entry to its declared story` and the new
tests; no data migration, storage key, or deploy action is involved.

## Notes

- Full `npm run ci` (build:images + all five E2E projects + perf) runs in the
  remote gate; local verification covers the deterministic unit/build/entry
  probes plus a focused E2E slice to keep the loop bounded.
- Evidence must include the dist probe because the dev server exposes
  `__cinematicPlayer` while the production bundle strips it.
