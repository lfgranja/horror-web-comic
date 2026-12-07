# Bug Fix: residual cross-tab write-backs (theme BC + legacy sensory)

- **Slug**: crosstab-theme-bc-writeback
- **Assessment**: ./assessment.md
- **Status**: applied (this PR; verification in test.md)

## Summary

Both surviving one-hop write-backs identified by the independent review of PR #182 are now local-only by construction, matching the paths #182 fixed:

1. **Theme BroadcastChannel handler** no longer calls `this.set('hwc.theme', theme)` on receipt — notify-only, mirroring the storage-event handler and the sensory BC handler. The origin tab already persisted via `setTheme`; localStorage is shared across tabs.
2. **Legacy `horror_comic_sensory_mode` handler** migrates only when the current key differs (`get('hwc.sensoryMode') !== newMode`): first arrival from an old-version tab still migrates exactly once; repeats and already-current values write nothing.

## Changes

| File | Change | Notes |
|---|---|---|
| `src/scripts/storage.js` | theme BC handler: removed redundant `set` + explanatory comment; legacy handler: guarded migration write + comment | No counting/notification semantics changed (`notifyTheme`/`notifySensory` dedupe untouched) |
| `tests/unit/storage.test.js` | +4 tests: theme-BC receipt writes 0× and notifies once; degraded-mode BC receipt mirrors into private memory; legacy event migrates exactly once; legacy event writes 0× when already current. Updated cross-tab `setTheme` test to a shared-store harness (both tabs share one localStorage — the browser invariant) asserting exactly one `hwc.theme` write total (origin only) | The old harness gave each manager a private store, which encoded the write-back itself |

## Tests

See test.md. Unit suite 254/254 locally; targeted E2E (sync/theme × chromium+firefox) 32/32 after installing the Playwright 1.65 firefox build (host cache predated the bump merged in #186).
