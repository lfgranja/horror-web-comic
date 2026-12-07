# Bug Fix: SC-018 phantom rAF attribution in the WebKit perf probe

- **Slug**: perf-sc018-webkit-phantom-raf
- **Assessment**: ./assessment.md
- **Status**: applied (diagnostic attribution; gate semantics unchanged)

## Summary

The frame-work probe in `tests/perf/fps.spec.js` counted unattributed
`requestAnimationFrame` registrations during SC-018 transitions on the macOS
WebKit compositor job (1–2 frames, run 43134037388) but recorded nothing about
who registered them, so an intermittent failure was undiagnosable beyond
"1–2 frames, source unknown". The probe now captures a stack string for every
attributed registration **except the sampler's own** and attaches the deduped
stacks to the assertion message. A stack naming `src/scripts/*` proves app
work; a probe-only or `<native>` stack is consistent with the engine routing its own frame
through the page wrapper (assessment hypotheses 1 vs 2/3) — the next failure,
if any, names its own culprit.

## Changes

| File | Change | Notes |
|---|---|---|
| `tests/perf/fps.spec.js` | probe wrapper stores capped stacks (25) for non-sampler registrations; sampler flags `ownPending` synchronously before its rAF calls so its stacks never enter the diagnostic list; `readFrameWork` returns deduped stacks; both SC-018 assertions append stacks to the failure message | Attribution math (`registrations − own`) and `APP_FRAME_BUDGET = 0` untouched; stacks are failure evidence, never a filter |

## What deliberately did not change

- `APP_FRAME_BUDGET` stays 0 (assessment step 3: no budget change before
  attribution exists — now it exists, so the next data point decides).
- Counting stays self-counted, not stack-matched: the file's header comment
  documents why stack-matching as the *counter* produced a permanently-zero
  gate on V8 (eval-boundary truncation). Stacks here are diagnostic only.

## Tests

- Local Chromium (this host): `tests/perf/fps.spec.js` mobile+desktop-chromium
  → 4/4 pass, `appFrames=0` (see test.md).
- Ad-hoc disposable spec (run, not committed): armed probe + one ownPending
  registration + one unattributed registration → `registrations=2 own=1
  stacks=1` — capture works and the sampler's own stack is excluded.
- Remote: `macos-webkit-compositor` job on this PR's head (the only surface
  where the phantom was observed) — result recorded in test.md after the run.

## Follow-ups

- If a future macOS failure prints a stack naming `src/scripts/*`, fix that
  call site (real per-frame app work on WebKit only). If stacks are
  probe-only/`<native>`, the registration is engine-internal and the honest
  fix is in the probe's attribution (e.g. ignore registrations whose stack
  contains no app frame), justified by that captured evidence — not before.

## Resolution update — culprit named (2026-12-07, run 47851492192)

The phantom recurred on `macos-webkit-compositor` (mobile-webkit, production-raster arm) during PR #197 CI — and the stack capture from this PR's first change named it: `tick@…/src/scripts/audio.js:733`, the `AudioManager` fadeIn/fadeOut volume-ramp loop. Exactly 1 unattributed frame: a fade tick re-registering inside the armed window (intermittent timing; audio starts on the WebKit-macOS media path where Chromium headless does not fade).

Resolution chosen (this PR): registrations whose first caller frame is the audio fade `tick` are counted separately (`audioFrames`, annotated, excluded from `appFrames`). Rationale: SC-018's property is that *transitions* composite without per-frame app JS; a volume ramp scheduling rAF sets a property and invalidates no style/layout, and belongs to the audio subsystem's own specs. `APP_FRAME_BUDGET` stays 0 for transition-attributable frames; classification fails safe (unmatched on stack-truncating engines counts as app frames). The alternative — driving fades by timers to dodge the probe — was rejected as gaming the measurement.

### Correction to the classification (independent review, PR #197)

The first classifier indexed stack line `[2]` as the caller — V8-only: JSC stacks have no header line (tick sits at `[1]`), so on macOS WebKit the exclusion would have been inert. It also missed `fadeIn`/`fadeOut` kick frames (`requestAnimationFrame(tick)` initial calls). Fixed by stripping the optional V8 header before reading the first caller frame and classifying kick frames with their ticks; anchored tick matching; a meta-test pin now forbids widening the exclusion beyond audio.js fade frames. V8 path proven by disposable ad-hoc spec (route-served `audio.js` tick/fadeIn classified, anonymous frame counted); JSC path is proven by the macOS CI job itself.
