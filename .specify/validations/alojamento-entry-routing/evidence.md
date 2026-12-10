# Evidence — alojamento-entry-routing

**Bug:** `.specify/bugs/alojamento-entry-routing/assessment.md`
**Fix:** `.specify/bugs/alojamento-entry-routing/fix.md`
**Base:** `origin/dev@740bdaf`
**Worktree:** `.specify/queue/worktrees/alojamento-entry-routing`
**Venue:** local headless Playwright (Chromium/Firefox/WebKit) + static dist probe.

## Checks

| # | Step | Command | Result | Evidence |
|---|---|---|---|---|
| 1 | Toolchain | `npm run preflight` | **PASS 16/16** | Node 22.23.4, npm 10.9.9, ffmpeg/ffprobe 8.1.3, tesseract 5.5.4; Chromium 159.0.8154.6, Firefox 159.0, WebKit 27.2 launch headless; pins/lockfile/engines pass |
| 2 | Manifest/catalog | `npm run validate` | **PASS** | `story.json`, `o-alojamento.json`, `catalog valid` |
| 3 | New unit guard | `node --test tests/unit/entry-manifest.test.js` | **PASS 2/2** | catalog entries match `data-story-manifest`; entries/manifests unique |
| 4 | Full unit suite | `npm run test:unit` | **PASS 316/317, 0 fail, 1 skipped** | `1..317`; prior suite was 315, two new guards added |
| 5 | Production build | `npm run build` | **PASS** | `17,546` script bytes; `4,271` style bytes; initial `198,082`; max frame `153,168`; total `1,604,325` |
| 6 | Focused E2E (desktop Chromium) | `npx playwright test tests/e2e/story-routing.spec.js --project=desktop-chromium` | **PASS 3/3** | index main; alojamento `o-alojamento`; fixture override `test-story` |
| 7 | Entry-routing E2E, full matrix | `npx playwright test tests/e2e/story-routing.spec.js` | **PASS 15/15** | 3 tests × 5 projects (mobile/desktop Chromium/WebKit/Firefox) |
| 8 | Production isolation suite | `npx playwright test tests/zz-boot-manifest.spec.js` | **PASS 40/40** | includes dist ignoring `?story=` and dev fixture override |
| 9 | Built dist identity probe | Chromium headless against `dist/` on `:8091` | **PASS** | `index` → `A Casa que Respira`; `alojamento` → `O Alojamento`; `index?story=o-alojamento` → `A Casa que Respira`; `__cinematicPlayer` undefined (production hooks stripped) |

## Dist probe excerpt

```text
dist index:              title="A Casa que Respira"  heading="A Casa que Respira"  frame=frame-01  hook=undefined
dist alojamento:         title="O Alojamento"        heading="O Alojamento"        frame=frame-01  hook=undefined
dist index override:     title="A Casa que Respira"  heading="A Casa que Respira"  frame=frame-01  hook=undefined
```

The `dist alojamento` line is the regression target: before the fix it read
`A Casa que Respira`; the override line proves production still ignores
`?story=`.

## Not covered here

- Remote PR CI (`ci-required`, `sdd-gate`, five E2E jobs) and ACR are pending
  until the branch is pushed and the PR is opened.
- `npm run ci` (including `build:images` and the full five-project E2E matrix)
  is the remote gate; the local loop used the deterministic subset above.
- No UI screenshot: the change has no visual surface; identity is asserted by
  `document.title`, `#story-title`, and the dev player story id.
- The 1 skipped unit test is pre-existing (the suite passed 315 prior); no new
  skip was added.
