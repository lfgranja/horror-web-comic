# Spec 001 — closure evidence pack (2026-12-09)

**Session:** `20261209-spec001-evidence-closure` (horror-web-comic - spec 001 evidence closure)  
**Scope:** honest closure attempt for the 33 open tasks in `specs/001-cinematic-player/tasks.md`. No human study, no real-AT session, and no real-device Safari/mobile hardware run was fabricated.

## [EV] Automated evidence collected

| Evidence | Result | Source |
|---|---|---|
| `npm run validate` (worktree on origin/dev code) | PASS (2 manifests + catalog valid) | local, 2026-12-09 |
| `npm run test:unit` | PASS 315/315 | local main repo, 2026-12-09 (this session) |
| `npm run preflight` (host toolchain) | 14/16 checks pass; FAIL only `lhci`/`installed-versions` in a worktree without `node_modules` (host has Chrome, ffmpeg/ffprobe, tesseract, Python, Node 22.23.4, npm 10.9.9; Playwright browsers present and launch headless: chromium 159.0.8154.6, firefox 159.0, webkit 27.2) | local, 2026-12-09 |
| CI `ci` run 48431283143 (dev push, head `87be4bcb8fb65e08c2357429987f110aad33b1f8`, 2026-12-09T23:31:31Z) | **SUCCESS** — jobs: gate, e2e(mobile-chromium), e2e(desktop-chromium), e2e(desktop-firefox), e2e(mobile-webkit), e2e(desktop-webkit), webkit-layout-gate, macos-webkit-compositor, ci-required | GitHub Actions [EV] |
| CI `SDD Gate` run 48431283388 (same head) | **SUCCESS** | GitHub Actions [EV] |
| CI gate job | success (includes preflight/validate/unit/build:images/build/perf/trailers/lighthouse per workflow) | run 48431283143 [EV] |
| macos-webkit-compositor job | success (SC-018 perf probe on macOS compositor; `test:perf:webkit`) | run 48431283143 [EV] |
| webkit-layout-gate job | success | run 48431283143 [EV] |

## Task-by-task status (33 open tasks)

Legend: **DONE (evidence)** = real evidence supports closure; **BLOCKED (human)** = needs human participants/AT; **BLOCKED (device/hardware)** = needs real device/Safari mobile/ref hardware or host capability not available; **PARTIAL** = automated evidence exists but task asks for more.

| Task | Status | Evidence / blocker | Next action |
|---|---|---|---|
| T032a | BLOCKED (human) | No participant data. Automated proxy exists in e2e audio discoverability assertions (CI green). | Run protocol in `notes/usability-audio.md` with >=10 participants; record hit rate/timing/obstacles. |
| T053b | BLOCKED (human) | No participant data. | Run protocol in `notes/usability-a11y.md` with >=10 participants, audio muted. |
| T070 | DONE (evidence) | Full Playwright suite on declared 5-project matrix passed on CI run 48431283143 (all e2e projects green) for head 87be4bcb. | Keep CI green on future heads. |
| T078 | PARTIAL | CI green covers automated VS/gate/build/lighthouse/perf-webkit slices; human/real-device/manual-AT/usability items remain open (see below). | Close only after remaining blocked items have evidence. |
| T093 | PARTIAL | CI matrix (5 Playwright projects) green on 87be4bcb. Task wording also asks for real WebKit/Safari desktop/mobile + recorded matrix evidence artifact. | Record CI matrix as automated evidence; obtain real Safari mobile/desktop confirmation or SWE decision on scope. |
| T095 | BLOCKED (human) | Duplicate of T032a/T121/T126/T142/T162/T171 family. | Execute human study once; record in notes/usability-audio.md. |
| T096 | BLOCKED (human) | Duplicate of T053b family. | Execute human study once; record in notes/usability-a11y.md. |
| T115 | PARTIAL | Same as T093/T156/T174 family; CI webkit projects pass. Real Safari/mobile hardware not certified. | Record CI evidence; certify real Safari/mobile or get SWE scope decision. |
| T121 | BLOCKED (human) | Human study not run. Automated no-hover/1-interaction reachability is asserted by e2e (CI green). | Run/record human study. |
| T122 | BLOCKED (human) | Human study not run. | Run/record human study. |
| T124 | PARTIAL | macos-webkit-compositor job passed on CI (SC-018 probe runs on macOS compositor). Spec clarification (2026-09-29) states literal ">=60 fps on SC-001 reference device" is not CI-decidable and requires periodic real-device certification; task text still requests "passing >=60 fps result" on reference device. | Treat CI macOS compositor evidence as the CI-decidable portion [EV]; schedule real-device 360x800/~4GB certification per spec clarification. |
| T125 | PARTIAL | CI 5-project matrix green. "Real WebKit and mobile Safari targets" / real devices remain. | See T093. |
| T126 | BLOCKED (human) | Human study not run. | Run/record human study. |
| T127 | BLOCKED (human) | Human study not run. | Run/record human study. |
| T140 | PARTIAL | CI macos-webkit-compositor runs perf webkit (reference-profile intent) and passes. Literal 360x800 physical reference device FPS certification not done. | See T124. |
| T141 | PARTIAL | CI matrix green; real Safari/mobile hardware not certified. | See T093. |
| T142 | BLOCKED (human) | Human study not run. | Run/record human study. |
| T143 | BLOCKED (human) | Human study not run. | Run/record human study. |
| T144 | BLOCKED (human/AT) | Automated axe/WCAG checks exist and CI green; manual keyboard+real screen-reader flows, 200% reflow manual confirmation, and real AT flows not executed. | Run manual AT audit (NVDA/VoiceOver/TalkBack) and record. |
| T156 | PARTIAL | CI matrix green; real WebKit/mobile Safari not certified. | See T093. |
| T157 | PARTIAL | macOS compositor perf job green on CI. Real 360x800 reference device not certified. | See T124. |
| T158 | BLOCKED (human) | Human study not run. | Run/record human study. |
| T159 | BLOCKED (human/AT) | Automated checks green; manual AT/device/reflow audit not executed. | Run manual audit and record. |
| T162 | BLOCKED (human) | Human study not run. | Run/record human study. |
| T164 | PARTIAL | This evidence pack reconciles automated/CI evidence; human/device/AT/usability evidence still missing so full walkthrough cannot be marked complete. | Re-run after blocked items close. |
| T170 | PARTIAL | Local host preflight shows Playwright webkit browsers present and launch headless (`webkit 27.2`) on this machine [EV 2026-12-09]; CI also launches webkit projects successfully. Original blocker ("lacks libicu74/libjpeg-turbo8") is not reproducing on this host. "Install WebKit system deps" is environment-specific. | Confirm on target hosts; keep preflight as guard. |
| T171 | BLOCKED (human) | Human study not run. | Run/record human study. |
| T172 | BLOCKED (human) | Human study not run. | Run/record human study. |
| T173 | PARTIAL | macos-webkit-compositor CI green. Physical 360x800 reference device certification not done. | See T124. |
| T174 | PARTIAL | CI matrix green; real Safari/mobile hardware not certified. | See T093. |
| T176 | BLOCKED (human/AT) | Automated checks green; manual AT/200% reflow/real-device checks not executed. | Run manual audit and record. |
| T193 | PARTIAL | Same as T164. | Reconcile after blocked items close. |
| T206 | PARTIAL | Playwright WebKit (desktop-webkit/mobile-webkit) passes on CI run 48431283143 [EV]. "Real Safari results" (Apple Safari / iOS Safari hardware) not certified. | Record CI Playwright-WebKit evidence; obtain real Safari confirmation or SWE scope decision. |

## Consolidated blockers (real)

1. **Human usability studies (n>=10)** — 14 task refs, 2 protocols (audio discoverability, audio-off comprehension). No participants recruited/run. Artifacts exist (`notes/usability-audio.md`, `notes/usability-a11y.md`).
2. **Manual WCAG 2.2 AAA AT audit** — real screen reader (NVDA/JAWS/VoiceOver/TalkBack), keyboard-only human walkthrough, real-device 200% reflow/safe-area/orientation. Automated axe leg is green in CI.
3. **Real Safari/iOS Safari hardware certification** — Playwright WebKit passes in CI (Linux WPE + macOS), but tasks name "real WebKit/mobile Safari/Safari mobile" results.
4. **SC-018 literal physical-device FPS** — spec clarification says ">=60 fps no dispositivo de referência de SC-001" is not CI-decidable; CI macOS compositor probe is green. Needs periodic real-device measurement on ~4GB/360x800-class hardware.
5. **Final walkthrough reconciliation** — blocked by 1-4.

## Recommendation (80/20, honest)

- Close **T070** now with CI evidence.
- Treat CI matrix/WebKit/macOS-perf evidence as satisfying the *automatable* portion of matrix/FPS tasks, but keep tasks that explicitly require real hardware/human participants open until that evidence exists.
- Run the two human studies as a single session (same participant pool can do both) — this unblocks 14 task refs.
- Run one manual AT pass (VoiceOver + NVDA or TalkBack) with a recorded checklist — unblocks 3 task refs.
- Have SWE decide whether Playwright WebKit CI evidence is accepted as "WebKit/Safari" for FR-027/SC-022 or real Apple Safari is required.
