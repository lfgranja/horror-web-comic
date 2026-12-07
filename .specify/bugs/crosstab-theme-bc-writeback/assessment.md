# Bug Assessment: residual cross-tab write-backs in theme BroadcastChannel and legacy sensory key

- **Slug**: crosstab-theme-bc-writeback
- **Date**: 2026-12-07
- **Reporter**: Agentic Code Review of PR #182 (independent reviewer, session ses_db11ba045ffev79U9LbRTONxcw) — advisories 1–2, recorded on https://github.com/lfgranja/horror-web-comic/pull/182#issuecomment-7472603766
- **Result**: open — fix in this cycle (see fix.md after implementation)

## Symptom

PR #182 removed the cross-tab sensory/theme write-back loops on the storage-event path, but two one-hop write-backs survive and rely on same-value dedupe rather than local-only apply:

1. `src/scripts/storage.js` theme BroadcastChannel handler calls `this.set('hwc.theme', theme)` on receipt (line ~198), unlike the storage-event handler (~122–130) fixed by #182. The origin tab already persisted via `setTheme` before posting, and localStorage is shared — the receiver's write emits a redundant storage event to every other tab. Terminates today only because `notifyTheme` dedupes by `lastTheme`.
2. The legacy `horror_comic_sensory_mode` storage handler writes `hwc.sensoryMode` before notifying (line ~136) — a legitimate one-time migration, but unconditional: repeated/stale legacy events rewrite the same value, and no unit test covered this key (the #182 tests exercise only `hwc.sensoryMode`).

## What this is not

- Not an infinite loop today: both paths terminate via distinct-value dedupe (`lastTheme`/`lastSensoryMode`) plus same-value storage semantics. This is the same bug class #182 eliminated on the sibling paths, left as defense-by-dedupe instead of by construction.
- Not a reason to drop the legacy migration: an old-version tab may still write only the legacy key; first arrival must still migrate it into `hwc.sensoryMode` exactly once.

## Evidence

- Code inspection at `c9fa631`: storage.js:136 and :198 (see fix.md for exact lines after change).
- ACR #182 advisories 1–2 (quoted above); existing tests cover storage-event theme (`hwc.theme` no write-back) and `hwc.sensoryMode` no write-back, but not theme-BC receipt or the legacy key.

## Proposed fix

1. Theme BC handler: notify-only (remove `set`), mirroring the storage-event handler and the sensory BC handler (`createSensoryChannel` already notify-only).
2. Legacy handler: migrate only when `get('hwc.sensoryMode') !== newMode` — first arrival writes once, repeats/already-migrated are write-free.
3. Regression tests: theme BC receipt writes nothing and notifies once; legacy event migrates exactly once (and zero times when value already current).
