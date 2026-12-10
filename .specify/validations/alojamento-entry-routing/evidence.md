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
| 4 | Full unit suite | `npm run test:unit` | **PASS 317/317, 0 fail, 0 skipped** | `1..317`; prior suite was 315, two new guards added |
| 5 | Production build | `npm run build` | **PASS** | `17,547` script bytes; `4,271` style bytes; initial `198,082`; max frame `153,168`; total `1,604,325` |
| 6 | Focused E2E (desktop Chromium) | `npx playwright test tests/e2e/story-routing.spec.js --project=desktop-chromium` | **PASS 4/4** | index main; alojamento `o-alojamento`; fixture override `test-story`; unsafe declaration fails closed |
| 7 | Entry-routing E2E, full matrix | `npx playwright test tests/e2e/story-routing.spec.js` | **PASS 20/20** | 4 tests × 5 projects (mobile/desktop Chromium/WebKit/Firefox) |
| 8 | Production dist spec | `npx playwright test tests/zz-boot-manifest.spec.js --project=desktop-chromium` | **PASS 9/9** | includes new `dist/alojamento.html` identity + production `?story=` isolation |
| 9 | Existing latch spec | `npx playwright test tests/e2e/sensory-memory.spec.js --project=desktop-chromium` | **PASS 3/3** | now asserts `story.id=o-alojamento` |
| 10 | Built dist identity probe | Chromium headless against `dist/` | **PASS** | `index` → `A Casa que Respira`; `alojamento` → `O Alojamento`; `index?story=o-alojamento` → `A Casa que Respira`; hooks stripped |
| 11 | ACR | independent subagent review of PR #236 | **FINDINGS → addressed** | medium production-dist test gap; low unsafe fallback + static heading; test wording advisory; latch advisory logged |
| 12 | Remote PR CI/ACR | GitHub checks on head | **pending** | `sdd-gate`/`webkit-layout-gate`/`macos` passed on earlier head; new head requires final run |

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

- Remote PR CI (`ci-required`, `sdd-gate`, the new dist-entry step, and the full
  five-project E2E matrix) is pending until the updated branch head is pushed
  and the final run completes.
- `npm run ci` (including `build:images`, the full five-project E2E matrix,
  perf, and Lighthouse) is the remote gate; the local loop used the
  deterministic subset above.
- ACR completed with findings; the medium production-dist gap, unsafe fallback,
  static heading, and test wording were corrected in this branch. The
  sensory-memory latch advisory remains logged as a follow-up.
- No UI screenshot: the change has no visual surface; identity is asserted by
  `document.title`, `#story-title`, and the dev player story id.
- No unit test is skipped; the prior suite passed 315.
