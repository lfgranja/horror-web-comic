import test from 'node:test';
import assert from 'node:assert/strict';
import { StorageManager } from '../../src/scripts/storage.js';

test('uses safe defaults when browser storage is unavailable', () => {
  const storage = new StorageManager(null);
  assert.deepEqual(storage.load(), {
    audioEnabled: true,
    volume: 0.6,
    speed: 1,
    lastFrameId: null,
    theme: 'cinema',
    progress: null,
    schemaVersion: 1
  });
  storage.setAudio(false);
  storage.setVolume(0.25);
  storage.setSpeed(2);
  const record = storage.saveProgress('frame-02');
  assert.equal(storage.load().lastFrameId, 'frame-02');
  assert.equal(record.seq, 1);
  assert.equal(storage.load().volume, 0.25);
  assert.equal(storage.load().speed, 2);
  assert.equal(storage.load().audioEnabled, false);
});

test('discards an incompatible persisted schema version', () => {
  const values = new Map([['hwc.schemaVersion', '99'], ['hwc.audio', 'off']]);
  const fakeStorage = {
    getItem: (key) => values.get(key) ?? null,
    setItem: (key, value) => values.set(key, value),
    removeItem: (key) => values.delete(key)
  };
  const storage = new StorageManager(fakeStorage);
  assert.equal(storage.load().audioEnabled, true);
  assert.equal(values.get('hwc.schemaVersion'), '1');
  assert.equal(values.has('hwc.audio'), false);
});

test('falls back when storage operations throw', () => {
  const fakeStorage = {
    getItem: () => '1',
    setItem: () => { throw new Error('quota'); },
    removeItem: () => { throw new Error('restricted'); }
  };
  let storage;
  assert.doesNotThrow(() => { storage = new StorageManager(fakeStorage); });
  assert.doesNotThrow(() => storage.setAudio(false));
  assert.equal(storage.load().audioEnabled, false);
});

test('creates a progress channel without local storage', () => {
  const OriginalChannel = globalThis.BroadcastChannel;
  const windowDescriptor = Object.getOwnPropertyDescriptor(globalThis, 'window');
  class TestChannel {
    addEventListener() {}
    postMessage() {}
    close() {}
  }
  Object.defineProperty(globalThis, 'BroadcastChannel', { configurable: true, value: TestChannel });
  Object.defineProperty(globalThis, 'window', { configurable: true, value: {} });
  try {
    const storage = new StorageManager(null);
    assert.ok(storage.channel);
    storage.dispose();
  } finally {
    if (OriginalChannel) Object.defineProperty(globalThis, 'BroadcastChannel', { configurable: true, value: OriginalChannel });
    else delete globalThis.BroadcastChannel;
    if (windowDescriptor) Object.defineProperty(globalThis, 'window', { configurable: true, value: windowDescriptor });
    else delete globalThis.window;
  }
});

test('ignores progress records with invalid timestamps', () => {
  const values = new Map([
    ['hwc.schemaVersion', '1'],
    ['hwc.progress', JSON.stringify({ frameId: 'frame-02', updatedAt: 'not-a-date', seq: 1, tabId: 'tab-a' })]
  ]);
  const storage = new StorageManager({
    getItem: (key) => values.get(key) ?? null,
    setItem: (key, value) => values.set(key, value),
    removeItem: (key) => values.delete(key)
  });

  assert.equal(storage.load().lastFrameId, null);
  assert.equal(storage.load().progress, null);
  assert.doesNotThrow(() => storage.receiveProgress({ frameId: 'frame-03', updatedAt: 'also-not-a-date', seq: 2, tabId: 'tab-a' }));
  assert.equal(storage.load().progress, null);
});

test('orders progress by updatedAt, sequence, and tab identifier', async () => {
  const values = new Map([
    ['hwc.schemaVersion', '1'],
    ['hwc.progress', JSON.stringify({ frameId: 'frame-01', updatedAt: '2026-09-23T12:00:00.000Z', seq: 2, tabId: 'b' })]
  ]);
  const storage = new StorageManager({
    getItem: (key) => values.get(key) ?? null,
    setItem: (key, value) => values.set(key, value),
    removeItem: (key) => values.delete(key)
  });
  const observed = [];
  storage.onProgress((record) => observed.push(record.frameId));

  storage.receiveProgress({ frameId: 'older', updatedAt: '2026-09-23T11:59:59.999Z', seq: 99, tabId: 'z' });
  storage.receiveProgress({ frameId: 'lower-seq', updatedAt: '2026-09-23T12:00:00.000Z', seq: 1, tabId: 'z' });
  storage.receiveProgress({ frameId: 'higher-seq', updatedAt: '2026-09-23T12:00:00.000Z', seq: 3, tabId: 'c' });
  storage.receiveProgress({ frameId: 'lower-tab', updatedAt: '2026-09-23T12:00:00.000Z', seq: 3, tabId: 'a' });
  storage.receiveProgress({ frameId: 'higher-tab', updatedAt: '2026-09-23T12:00:00.000Z', seq: 3, tabId: 'd' });

  assert.equal(storage.load().lastFrameId, 'higher-tab');
  assert.deepEqual(observed, ['higher-seq', 'higher-tab']);
  const { compareProgress } = await import('../../src/scripts/storage.js');
  assert.equal(typeof compareProgress, 'function');
  assert.equal(compareProgress(
    { frameId: 'a', updatedAt: '2026-09-23T12:00:00.000Z', seq: 1, tabId: 'a' },
    { frameId: 'b', updatedAt: '2026-09-23T12:00:00.000Z', seq: 1, tabId: 'b' }
  ), -1);
});

test('keeps progress synchronization working without local storage', () => {
  const originalChannel = globalThis.BroadcastChannel;
  const windowDescriptor = Object.getOwnPropertyDescriptor(globalThis, 'window');
  const channels = new Set();
  class TestChannel {
    constructor(name) {
      this.name = name;
      this.listeners = new Set();
      channels.add(this);
    }
    addEventListener(type, listener) {
      if (type === 'message') this.listeners.add(listener);
    }
    postMessage(data) {
      for (const channel of channels) {
        if (channel === this || channel.closed) continue;
        for (const listener of channel.listeners) listener({ data });
      }
    }
    close() {
      this.closed = true;
      channels.delete(this);
    }
  }
  Object.defineProperty(globalThis, 'BroadcastChannel', { configurable: true, value: TestChannel });
  Object.defineProperty(globalThis, 'window', { configurable: true, value: {} });
  try {
    const first = new StorageManager(null);
    const second = new StorageManager(null);
    const received = [];
    second.onProgress((record) => received.push(record.frameId));
    first.saveProgress('frame-02');
    assert.equal(second.load().lastFrameId, 'frame-02');
    assert.deepEqual(received, ['frame-02']);
    second.dispose();
    assert.doesNotThrow(() => first.saveProgress('frame-03'));
    assert.equal(second.load().lastFrameId, 'frame-02');
    first.dispose();
  } finally {
    if (originalChannel) Object.defineProperty(globalThis, 'BroadcastChannel', { configurable: true, value: originalChannel });
    else delete globalThis.BroadcastChannel;
    if (windowDescriptor) Object.defineProperty(globalThis, 'window', windowDescriptor);
    else delete globalThis.window;
  }
});

test('adopts progress through storage events when BroadcastChannel is unavailable', () => {
  const originalChannel = globalThis.BroadcastChannel;
  const originalAddEventListener = globalThis.addEventListener;
  const originalRemoveEventListener = globalThis.removeEventListener;
  const listeners = new Set();
  let removed = 0;
  Object.defineProperty(globalThis, 'BroadcastChannel', { configurable: true, value: undefined });
  Object.defineProperty(globalThis, 'addEventListener', {
    configurable: true,
    value: (type, listener) => {
      if (type === 'storage') listeners.add(listener);
    }
  });
  Object.defineProperty(globalThis, 'removeEventListener', {
    configurable: true,
    value: (type, listener) => {
      if (type === 'storage' && listeners.delete(listener)) removed += 1;
    }
  });
  try {
    const values = new Map([
      ['hwc.schemaVersion', '1'],
      ['hwc.progress', JSON.stringify({ frameId: 'frame-01', updatedAt: '2026-09-23T12:00:00.000Z', seq: 1, tabId: 'a' })]
    ]);
    const storage = new StorageManager({
      getItem: (key) => values.get(key) ?? null,
      setItem: (key, value) => values.set(key, value),
      removeItem: (key) => values.delete(key)
    });
    const received = [];
    storage.onProgress((record) => received.push(record.frameId));
    const incoming = { frameId: 'frame-02', updatedAt: '2026-09-23T12:00:01.000Z', seq: 1, tabId: 'b' };
    values.set('hwc.progress', JSON.stringify(incoming));
    for (const listener of listeners) listener({ key: 'hwc.progress', newValue: JSON.stringify(incoming) });
    assert.equal(storage.load().lastFrameId, 'frame-02');
    assert.deepEqual(received, ['frame-02']);
    storage.dispose();
    assert.equal(removed, 1);
  } finally {
    if (originalChannel) Object.defineProperty(globalThis, 'BroadcastChannel', { configurable: true, value: originalChannel });
    else delete globalThis.BroadcastChannel;
    if (originalAddEventListener) Object.defineProperty(globalThis, 'addEventListener', { configurable: true, value: originalAddEventListener });
    else delete globalThis.addEventListener;
    if (originalRemoveEventListener) Object.defineProperty(globalThis, 'removeEventListener', { configurable: true, value: originalRemoveEventListener });
    else delete globalThis.removeEventListener;
  }
});

test('resets defaults when incompatible storage cannot be removed', () => {
  const values = new Map([
    ['hwc.schemaVersion', '99'],
    ['hwc.audio', 'off'],
    ['hwc.volume', '0.1'],
    ['hwc.speed', '2'],
    ['hwc.progress', JSON.stringify({ frameId: 'frame-04', updatedAt: '2026-09-23T12:00:00.000Z', seq: 4, tabId: 'old' })]
  ]);
  const storage = new StorageManager({
    getItem: (key) => values.get(key) ?? null,
    setItem: (key, value) => values.set(key, value),
    removeItem: () => {}
  });
  assert.deepEqual(storage.load(), {
    audioEnabled: true,
    volume: 0.6,
    speed: 1,
    lastFrameId: null,
    theme: 'cinema',
    progress: null,
    schemaVersion: 1
  });
});


test('disposes channels and storage listeners exactly once', () => {
  const originalChannel = globalThis.BroadcastChannel;
  const windowDescriptor = Object.getOwnPropertyDescriptor(globalThis, 'window');
  const originalAddEventListener = globalThis.addEventListener;
  const originalRemoveEventListener = globalThis.removeEventListener;
  let closed = 0;
  let removed = 0;
  class TestChannel {
    addEventListener() {}
    postMessage() {}
    close() { closed += 1; }
  }
  Object.defineProperty(globalThis, 'BroadcastChannel', { configurable: true, value: TestChannel });
  Object.defineProperty(globalThis, 'window', { configurable: true, value: {} });
  Object.defineProperty(globalThis, 'addEventListener', { configurable: true, value: () => {} });
  Object.defineProperty(globalThis, 'removeEventListener', { configurable: true, value: () => { removed += 1; } });
  try {
    const values = new Map([['hwc.schemaVersion', '1']]);
    const storage = new StorageManager({
      getItem: (key) => values.get(key) ?? null,
      setItem: (key, value) => values.set(key, value),
      removeItem: (key) => values.delete(key)
    });
    storage.dispose();
    storage.dispose();
    assert.equal(closed, 3);
    assert.equal(removed, 1);
  } finally {
    if (originalChannel) Object.defineProperty(globalThis, 'BroadcastChannel', { configurable: true, value: originalChannel });
    else delete globalThis.BroadcastChannel;
    if (windowDescriptor) Object.defineProperty(globalThis, 'window', windowDescriptor);
    else delete globalThis.window;
    if (originalAddEventListener) Object.defineProperty(globalThis, 'addEventListener', { configurable: true, value: originalAddEventListener });
    else delete globalThis.addEventListener;
    if (originalRemoveEventListener) Object.defineProperty(globalThis, 'removeEventListener', { configurable: true, value: originalRemoveEventListener });
    else delete globalThis.removeEventListener;
  }
});

test('assigns a strictly increasing sequence to local progress writes', () => {
  const storage = new StorageManager(null);
  const records = ['frame-01', 'frame-02', 'frame-03'].map((frameId) => storage.saveProgress(frameId));
  assert.deepEqual(records.map((record) => record.seq), [1, 2, 3]);
  assert.equal(new Set(records.map((record) => record.tabId)).size, 1);
});

test('keeps all storage fallbacks silent when every operation throws', () => {
  const storage = new StorageManager({
    getItem: () => { throw new Error('restricted'); },
    setItem: () => { throw new Error('quota'); },
    removeItem: () => { throw new Error('restricted'); }
  });
  assert.doesNotThrow(() => {
    storage.setAudio(false);
    storage.setVolume(0.25);
    storage.setSpeed(2);
    storage.saveProgress('frame-02');
    storage.load();
    storage.dispose();
  });
  assert.equal(storage.load().lastFrameId, 'frame-02');
});

test('rejects stale storage events after adopting newer progress', () => {
  const values = new Map([
    ['hwc.schemaVersion', '1'],
    ['hwc.progress', JSON.stringify({ frameId: 'frame-01', updatedAt: '2026-09-23T12:00:00.000Z', seq: 1, tabId: 'tab-a' })]
  ]);
  const storage = new StorageManager({
    getItem: (key) => values.get(key) ?? null,
    setItem: (key, value) => values.set(key, value),
    removeItem: (key) => values.delete(key)
  });
  storage.receiveProgress({ frameId: 'frame-03', updatedAt: '2026-09-23T12:00:02.000Z', seq: 2, tabId: 'tab-b' });
  const stale = { frameId: 'frame-02', updatedAt: '2026-09-23T12:00:01.000Z', seq: 99, tabId: 'tab-z' };
  values.set('hwc.progress', JSON.stringify(stale));
  storage.handleStorage({ key: 'hwc.progress', newValue: JSON.stringify(stale) });
  assert.equal(storage.load().lastFrameId, 'frame-03');
});

test('closes the channel when listener removal throws', () => {
  const originalChannel = globalThis.BroadcastChannel;
  const windowDescriptor = Object.getOwnPropertyDescriptor(globalThis, 'window');
  let closed = 0;
  class TestChannel {
    addEventListener() {}
    removeEventListener() { throw new Error('already detached'); }
    close() { closed += 1; }
  }
  Object.defineProperty(globalThis, 'BroadcastChannel', { configurable: true, value: TestChannel });
  Object.defineProperty(globalThis, 'window', { configurable: true, value: {} });
  try {
    const storage = new StorageManager(null);
    assert.doesNotThrow(() => storage.dispose());
    assert.equal(closed, 2);
  } finally {
    if (originalChannel) Object.defineProperty(globalThis, 'BroadcastChannel', { configurable: true, value: originalChannel });
    else delete globalThis.BroadcastChannel;
    if (windowDescriptor) Object.defineProperty(globalThis, 'window', windowDescriptor);
    else delete globalThis.window;
  }
});



test('a valid progress record is discarded when it carries no schema version stamp', () => {
  // ensureVersion() wipes every key when hwc.schemaVersion does not match, so a
  // hand-written progress record without the stamp never reaches the player.
  // This is the behaviour that made a recovered test look like a product defect:
  // the payload parsed fine and the player still started on the first frame.
  const values = new Map([
    ['hwc.progress', JSON.stringify({
      frameId: 'f-005',
      updatedAt: new Date().toISOString(),
      seq: 1,
      tabId: 't'
    })]
  ]);
  const fakeStorage = {
    getItem: (key) => values.get(key) ?? null,
    setItem: (key, value) => values.set(key, value),
    removeItem: (key) => values.delete(key),
    key: (index) => [...values.keys()][index] ?? null,
    get length() { return values.size; }
  };
  const storage = new StorageManager(fakeStorage, globalThis);
  assert.equal(storage.load().lastFrameId, null, 'unstamped progress must not survive boot');

  // The same record, stamped, is honoured — the stamp is the whole difference.
  values.set('hwc.schemaVersion', '1');
  values.set('hwc.progress', JSON.stringify({
    frameId: 'f-005',
    updatedAt: new Date().toISOString(),
    seq: 1,
    tabId: 't'
  }));
  const stamped = new StorageManager(fakeStorage, globalThis);
  assert.equal(stamped.load().lastFrameId, 'f-005');
});

test('storage.load().theme defaults to cinema for null, undefined, or missing key', () => {
  const storage = new StorageManager(null);
  assert.equal(storage.load().theme, 'cinema');
});

test('storage.load().theme strictly validates and falls back to cinema for invalid themes', () => {
  const values = new Map([
    ['hwc.schemaVersion', '1'],
    ['hwc.theme', 'invalid-theme']
  ]);
  const storage = new StorageManager({
    getItem: (key) => values.get(key) ?? null,
    setItem: (key, value) => values.set(key, value),
    removeItem: (key) => values.delete(key)
  });
  assert.equal(storage.load().theme, 'cinema');

  values.set('hwc.theme', 'noir');
  assert.equal(storage.load().theme, 'noir');

  values.set('hwc.theme', 'dark');
  assert.equal(storage.load().theme, 'cinema');
});

test('setTheme persists hwc.theme and supports all allowed themes', () => {
  const values = new Map([['hwc.schemaVersion', '1']]);
  const storage = new StorageManager({
    getItem: (key) => values.get(key) ?? null,
    setItem: (key, value) => values.set(key, value),
    removeItem: (key) => values.delete(key)
  });

  const validThemes = ['cinema', 'noir', 'eldritch', 'industrial', 'shadow-props'];
  for (const theme of validThemes) {
    storage.setTheme(theme);
    assert.equal(values.get('hwc.theme'), theme);
    assert.equal(storage.load().theme, theme);
  }
});

test('setTheme falls back silently to memory on QuotaExceededError or SecurityError', () => {
  const storage = new StorageManager({
    getItem: () => '1',
    setItem: () => { throw new Error('QuotaExceededError'); },
    removeItem: () => { throw new Error('SecurityError'); }
  });
  assert.doesNotThrow(() => storage.setTheme('eldritch'));
  assert.equal(storage.load().theme, 'eldritch');
});

test('setTheme emits BroadcastChannel("theme") message and onTheme receives it', () => {
  const originalChannel = globalThis.BroadcastChannel;
  const windowDescriptor = Object.getOwnPropertyDescriptor(globalThis, 'window');
  const channels = new Set();
  class TestChannel {
    constructor(name) {
      this.name = name;
      this.listeners = new Set();
      channels.add(this);
    }
    addEventListener(type, listener) {
      if (type === 'message') this.listeners.add(listener);
    }
    postMessage(data) {
      for (const channel of channels) {
        if (channel === this || channel.closed || channel.name !== this.name) continue;
        for (const listener of channel.listeners) listener({ data });
      }
    }
    close() {
      this.closed = true;
      channels.delete(this);
    }
  }
  Object.defineProperty(globalThis, 'BroadcastChannel', { configurable: true, value: TestChannel });
  Object.defineProperty(globalThis, 'window', { configurable: true, value: {} });

  try {
    // Both tabs share one localStorage (the browser invariant the BC handler
    // relies on): the origin tab's setTheme persists there before posting, so
    // the receiving tab must apply locally without writing the theme back.
    // A single shared write total pins exactly that (ACR PR #182 advisory 1).
    const writes = [];
    const values = new Map([['hwc.schemaVersion', '1']]);
    const sharedStorage = {
      getItem: (key) => values.get(key) ?? null,
      setItem: (key, value) => {
        writes.push([key, value]);
        values.set(key, value);
      },
      removeItem: (key) => values.delete(key)
    };
    const first = new StorageManager(sharedStorage);
    const second = new StorageManager(sharedStorage);
    const received = [];
    second.onTheme((themeId) => received.push(themeId));

    first.setTheme('industrial');
    assert.equal(second.load().theme, 'industrial');
    assert.deepEqual(received, ['industrial']);
    assert.deepEqual(
      writes.filter(([key]) => key === 'hwc.theme'),
      [['hwc.theme', 'industrial']],
      'only the origin tab may persist the theme; BroadcastChannel receipt is notify-only'
    );

    first.dispose();
    second.dispose();
  } finally {
    if (originalChannel) Object.defineProperty(globalThis, 'BroadcastChannel', { configurable: true, value: originalChannel });
    else delete globalThis.BroadcastChannel;
    if (windowDescriptor) Object.defineProperty(globalThis, 'window', windowDescriptor);
    else delete globalThis.window;
  }
});

test('a theme storage event is applied without being written back', () => {
  const writes = [];
  const values = new Map([
    ['hwc.schemaVersion', '1'],
    ['hwc.theme', 'cinema']
  ]);
  const storage = new StorageManager({
    getItem: (key) => values.get(key) ?? null,
    setItem: (key, value) => {
      writes.push([key, value]);
      values.set(key, value);
    },
    removeItem: (key) => values.delete(key)
  });
  const received = [];
  storage.onTheme((theme) => received.push(theme));

  // Another tab already persisted the new theme. Re-writing it here would emit
  // a second storage event and could bounce between tabs forever.
  storage.handleStorage({ key: 'hwc.theme', newValue: 'noir' });
  storage.handleStorage({ key: 'hwc.theme', newValue: 'noir' });

  assert.deepEqual(received, ['noir']);
  assert.equal(writes.filter(([key]) => key === 'hwc.theme').length, 0);
  assert.equal(values.get('hwc.theme'), 'cinema');
  storage.dispose();
});

test('setSensoryMode notifies once per distinct mode across tabs', () => {
  const originalChannel = globalThis.BroadcastChannel;
  const windowDescriptor = Object.getOwnPropertyDescriptor(globalThis, 'window');
  const channels = new Set();
  class TestChannel {
    constructor(name) {
      this.name = name;
      this.listeners = new Set();
      channels.add(this);
    }
    addEventListener(type, listener) {
      if (type === 'message') this.listeners.add(listener);
    }
    postMessage(data) {
      for (const channel of channels) {
        if (channel === this || channel.closed || channel.name !== this.name) continue;
        for (const listener of channel.listeners) listener({ data });
      }
    }
    close() {
      this.closed = true;
      channels.delete(this);
    }
  }
  Object.defineProperty(globalThis, 'BroadcastChannel', { configurable: true, value: TestChannel });
  Object.defineProperty(globalThis, 'window', { configurable: true, value: {} });

  try {
    const first = new StorageManager(null);
    const second = new StorageManager(null);
    const received = [];
    second.onSensory((mode) => received.push(mode));

    // The click handler and the mode applier both persist the same value in one
    // user action; only the first call may broadcast.
    first.setSensoryMode('immersive-fx');
    first.setSensoryMode('immersive-fx');
    assert.deepEqual(received, ['immersive-fx']);

    first.setSensoryMode('safe-accessible');
    assert.deepEqual(received, ['immersive-fx', 'safe-accessible']);

    first.dispose();
    second.dispose();
  } finally {
    if (originalChannel) Object.defineProperty(globalThis, 'BroadcastChannel', { configurable: true, value: originalChannel });
    else delete globalThis.BroadcastChannel;
    if (windowDescriptor) Object.defineProperty(globalThis, 'window', windowDescriptor);
    else delete globalThis.window;
  }
});

test('a sensory storage event does not write the mode back', () => {
  const writes = [];
  const values = new Map([['hwc.schemaVersion', '1']]);
  const storage = new StorageManager({
    getItem: (key) => values.get(key) ?? null,
    setItem: (key, value) => {
      writes.push([key, value]);
      values.set(key, value);
    },
    removeItem: (key) => values.delete(key)
  });
  const received = [];
  storage.onSensory((mode) => received.push(mode));

  storage.handleStorage({ key: 'hwc.sensoryMode', newValue: 'immersive-fx' });
  storage.handleStorage({ key: 'hwc.sensoryMode', newValue: 'immersive-fx' });

  assert.deepEqual(received, ['immersive-fx']);
  assert.equal(writes.filter(([key]) => key === 'hwc.sensoryMode').length, 0);
  storage.dispose();
});

test('a theme BroadcastChannel message is applied locally without writing hwc.theme back', () => {
  // Regression (ACR PR #182 advisory 1): the theme BC handler used to
  // re-persist the received theme, emitting a second storage event for a
  // change the origin tab already persisted. Receipt must be notify-only,
  // mirroring the storage-event handler and the sensory BC handler.
  const originalChannel = globalThis.BroadcastChannel;
  const windowDescriptor = Object.getOwnPropertyDescriptor(globalThis, 'window');
  class TestChannel {
    constructor(name) {
      this.name = name;
      this.listeners = new Set();
    }
    addEventListener(type, listener) {
      if (type === 'message') this.listeners.add(listener);
    }
    postMessage() {}
    close() { this.closed = true; }
  }
  Object.defineProperty(globalThis, 'BroadcastChannel', { configurable: true, value: TestChannel });
  Object.defineProperty(globalThis, 'window', { configurable: true, value: {} });

  try {
    const writes = [];
    const values = new Map([
      ['hwc.schemaVersion', '1'],
      // Shared localStorage: the origin tab already persisted the new theme.
      ['hwc.theme', 'noir']
    ]);
    const storage = new StorageManager({
      getItem: (key) => values.get(key) ?? null,
      setItem: (key, value) => {
        writes.push([key, value]);
        values.set(key, value);
      },
      removeItem: (key) => values.delete(key)
    });
    const received = [];
    storage.onTheme((theme) => received.push(theme));

    assert.equal(typeof storage.themeChannelMessageHandler, 'function');
    storage.themeChannelMessageHandler({ data: { theme: 'noir' } });
    storage.themeChannelMessageHandler({ data: { theme: 'noir' } });

    assert.deepEqual(received, ['noir']);
    assert.equal(writes.filter(([key]) => key === 'hwc.theme').length, 0);
    storage.dispose();
  } finally {
    if (originalChannel) Object.defineProperty(globalThis, 'BroadcastChannel', { configurable: true, value: originalChannel });
    else delete globalThis.BroadcastChannel;
    if (windowDescriptor) Object.defineProperty(globalThis, 'window', windowDescriptor);
    else delete globalThis.window;
  }
});

test('a theme BroadcastChannel message mirrors into private memory when storage is unavailable', () => {
  // Degraded mode (independent review of PR #193): with no storage backing,
  // set() falls back to per-tab memory and emits no event anywhere, so the
  // receiver must mirror there for load() coherence — while the shared-
  // storage path above must write nothing at all.
  const originalChannel = globalThis.BroadcastChannel;
  const windowDescriptor = Object.getOwnPropertyDescriptor(globalThis, 'window');
  class TestChannel {
    constructor(name) {
      this.name = name;
      this.listeners = new Set();
    }
    addEventListener(type, listener) {
      if (type === 'message') this.listeners.add(listener);
    }
    postMessage() {}
    close() { this.closed = true; }
  }
  Object.defineProperty(globalThis, 'BroadcastChannel', { configurable: true, value: TestChannel });
  Object.defineProperty(globalThis, 'window', { configurable: true, value: {} });

  try {
    const storage = new StorageManager(null);
    const received = [];
    storage.onTheme((theme) => received.push(theme));

    storage.themeChannelMessageHandler({ data: { theme: 'noir' } });

    assert.deepEqual(received, ['noir']);
    assert.equal(storage.load().theme, 'noir');
    storage.dispose();
  } finally {
    if (originalChannel) Object.defineProperty(globalThis, 'BroadcastChannel', { configurable: true, value: originalChannel });
    else delete globalThis.BroadcastChannel;
    if (windowDescriptor) Object.defineProperty(globalThis, 'window', windowDescriptor);
    else delete globalThis.window;
  }
});

test('a legacy sensory key event migrates into hwc.sensoryMode exactly once', () => {
  // Regression (ACR PR #182 advisory 2): the legacy-key handler migrated on
  // every event. First arrival must write the current key once; repeats and
  // already-current values must write nothing.
  const writes = [];
  const values = new Map([['hwc.schemaVersion', '1']]);
  const storage = new StorageManager({
    getItem: (key) => values.get(key) ?? null,
    setItem: (key, value) => {
      writes.push([key, value]);
      values.set(key, value);
    },
    removeItem: (key) => values.delete(key)
  });
  const received = [];
  storage.onSensory((mode) => received.push(mode));

  storage.handleStorage({ key: 'horror_comic_sensory_mode', newValue: 'immersive-fx' });
  storage.handleStorage({ key: 'horror_comic_sensory_mode', newValue: 'immersive-fx' });

  assert.deepEqual(received, ['immersive-fx']);
  assert.deepEqual(writes.filter(([key]) => key === 'hwc.sensoryMode'), [['hwc.sensoryMode', 'immersive-fx']]);
  assert.equal(values.get('hwc.sensoryMode'), 'immersive-fx');
  storage.dispose();
});

test('a legacy sensory key event writes nothing when the current key already holds the mode', () => {
  const writes = [];
  const values = new Map([
    ['hwc.schemaVersion', '1'],
    ['hwc.sensoryMode', 'safe-accessible']
  ]);
  const storage = new StorageManager({
    getItem: (key) => values.get(key) ?? null,
    setItem: (key, value) => {
      writes.push([key, value]);
      values.set(key, value);
    },
    removeItem: (key) => values.delete(key)
  });
  const received = [];
  storage.onSensory((mode) => received.push(mode));

  storage.handleStorage({ key: 'horror_comic_sensory_mode', newValue: 'safe-accessible' });

  assert.deepEqual(received, ['safe-accessible']);
  assert.equal(writes.filter(([key]) => key === 'hwc.sensoryMode').length, 0);
  storage.dispose();
});

test('receiveProgress adopts a newer record without rewriting the progress key', () => {
  // Regression (F9, ACR PR #193 advisory): the origin tab already persisted
  // the record before broadcasting it (saveProgress) and localStorage is
  // shared, so adoption must be memory-only — rewriting would emit a
  // redundant storage event to every other tab.
  const writes = [];
  const values = new Map([
    ['hwc.schemaVersion', '1'],
    ['hwc.progress', JSON.stringify({ frameId: 'frame-01', updatedAt: '2026-09-23T12:00:00.000Z', seq: 1, tabId: 'tab-a' })]
  ]);
  const storage = new StorageManager({
    getItem: (key) => values.get(key) ?? null,
    setItem: (key, value) => {
      writes.push([key, value]);
      values.set(key, value);
    },
    removeItem: (key) => values.delete(key)
  });
  const received = [];
  storage.onProgress((record) => received.push(record.frameId));

  // The origin tab persisted this exact record before broadcasting it
  // (saveProgress writes, then posts) — seed the shared store the same way,
  // so reload coherence can be asserted on a fresh manager below, not just
  // in-memory adoption on this one.
  const originRecord = { frameId: 'frame-02', updatedAt: '2026-09-23T12:00:01.000Z', seq: 1, tabId: 'tab-b' };
  values.set('hwc.progress', JSON.stringify(originRecord));
  storage.receiveProgress(originRecord);
  storage.receiveProgress(originRecord);

  assert.equal(storage.load().lastFrameId, 'frame-02');
  assert.equal(received[0], 'frame-02');
  assert.equal(writes.filter(([key]) => key === 'hwc.progress').length, 0);

  // Reload coherence precondition: a fresh manager over the same shared
  // store loads the adopted record from the origin's write alone.
  const reloaded = new StorageManager({
    getItem: (key) => values.get(key) ?? null,
    setItem: (key, value) => values.set(key, value),
    removeItem: (key) => values.delete(key)
  });
  assert.equal(reloaded.load().lastFrameId, 'frame-02');
  reloaded.dispose();
  storage.dispose();
});

test('receiveProgress mirrors into private memory when storage is unavailable', () => {
  const storage = new StorageManager(null);
  const received = [];
  storage.onProgress((record) => received.push(record.frameId));

  storage.receiveProgress({ frameId: 'frame-03', updatedAt: '2026-09-23T12:00:02.000Z', seq: 2, tabId: 'tab-b' });

  assert.deepEqual(received, ['frame-03']);
  assert.equal(storage.load().lastFrameId, 'frame-03');
  assert.equal(JSON.parse(storage.get(storage.progressKey())).frameId, 'frame-03');
  storage.dispose();
});

test('a sensory BroadcastChannel message applies locally without writing in shared mode, and mirrors when degraded', () => {
  const originalChannel = globalThis.BroadcastChannel;
  const windowDescriptor = Object.getOwnPropertyDescriptor(globalThis, 'window');
  class TestChannel {
    constructor(name) {
      this.name = name;
      this.listeners = new Set();
    }
    addEventListener(type, listener) {
      if (type === 'message') this.listeners.add(listener);
    }
    postMessage() {}
    close() { this.closed = true; }
  }
  Object.defineProperty(globalThis, 'BroadcastChannel', { configurable: true, value: TestChannel });
  Object.defineProperty(globalThis, 'window', { configurable: true, value: {} });

  try {
    // Shared-storage mode: receipt writes nothing (origin already persisted).
    const writes = [];
    const values = new Map([['hwc.schemaVersion', '1'], ['hwc.sensoryMode', 'immersive-fx']]);
    const shared = new StorageManager({
      getItem: (key) => values.get(key) ?? null,
      setItem: (key, value) => {
        writes.push([key, value]);
        values.set(key, value);
      },
      removeItem: (key) => values.delete(key)
    });
    const sharedReceived = [];
    shared.onSensory((mode) => sharedReceived.push(mode));
    shared.sensoryChannelMessageHandler({ data: { mode: 'immersive-fx' } });
    assert.deepEqual(sharedReceived, ['immersive-fx']);
    assert.equal(writes.filter(([key]) => key === 'hwc.sensoryMode').length, 0);
    shared.dispose();

    // Degraded mode: receipt mirrors into private memory so
    // getSensoryMode() stays coherent (parity with theme BC handling).
    const degraded = new StorageManager(null);
    const degradedReceived = [];
    degraded.onSensory((mode) => degradedReceived.push(mode));
    degraded.sensoryChannelMessageHandler({ data: { mode: 'immersive-fx' } });
    assert.deepEqual(degradedReceived, ['immersive-fx']);
    assert.equal(degraded.getSensoryMode(), 'immersive-fx');
    degraded.dispose();
  } finally {
    if (originalChannel) Object.defineProperty(globalThis, 'BroadcastChannel', { configurable: true, value: originalChannel });
    else delete globalThis.BroadcastChannel;
    if (windowDescriptor) Object.defineProperty(globalThis, 'window', windowDescriptor);
    else delete globalThis.window;
  }
});

test('receiveProgress persists the record when the shared store does not hold it yet (degraded origin)', () => {
  // The origin normally persists before broadcasting, so adoption writes
  // nothing (covered above). A degraded origin never reached shared
  // storage — the receiver must persist then, or the adoption would not
  // survive a reload in this tab either.
  const writes = [];
  const values = new Map([
    ['hwc.schemaVersion', '1'],
    ['hwc.progress', JSON.stringify({ frameId: 'frame-01', updatedAt: '2026-09-23T12:00:00.000Z', seq: 1, tabId: 'tab-a' })]
  ]);
  const fake = {
    getItem: (key) => values.get(key) ?? null,
    setItem: (key, value) => {
      writes.push([key, value]);
      values.set(key, value);
    },
    removeItem: (key) => values.delete(key)
  };
  const storage = new StorageManager(fake);
  const received = [];
  storage.onProgress((record) => received.push(record.frameId));

  storage.receiveProgress({ frameId: 'frame-02', updatedAt: '2026-09-23T12:00:01.000Z', seq: 1, tabId: 'tab-b' });

  assert.deepEqual(received, ['frame-02']);
  assert.equal(writes.filter(([key]) => key === 'hwc.progress').length, 1);
  const reloaded = new StorageManager(fake);
  assert.equal(reloaded.load().lastFrameId, 'frame-02');
  reloaded.dispose();
  storage.dispose();
});

test('receiveProgress does not re-notify an identical record', () => {
  const values = new Map([
    ['hwc.schemaVersion', '1'],
    ['hwc.progress', JSON.stringify({ frameId: 'frame-01', updatedAt: '2026-09-23T12:00:00.000Z', seq: 1, tabId: 'tab-a' })]
  ]);
  const storage = new StorageManager({
    getItem: (key) => values.get(key) ?? null,
    setItem: (key, value) => {
      values.set(key, value);
    },
    removeItem: (key) => values.delete(key)
  });
  const received = [];
  storage.onProgress((record) => received.push(record.frameId));
  const record = { frameId: 'frame-02', updatedAt: '2026-09-23T12:00:01.000Z', seq: 1, tabId: 'tab-b' };

  storage.receiveProgress(record);
  storage.receiveProgress(record);
  storage.receiveProgress({ ...record });

  assert.deepEqual(received, ['frame-02']);
  storage.dispose();
});

test('a progress adoption before setStoryId survives first assignment in degraded mode, and story switch still resets', () => {
  const storage = new StorageManager(null);
  storage.receiveProgress({ frameId: 'frame-09', updatedAt: '2026-09-23T12:00:03.000Z', seq: 4, tabId: 'tab-b' });

  storage.setStoryId('story-x');
  assert.equal(storage.load().lastFrameId, 'frame-09');
  assert.equal(JSON.parse(storage.get('hwc.progress:story-x')).frameId, 'frame-09');

  storage.setStoryId('story-y');
  assert.equal(storage.load().lastFrameId, null);
  storage.dispose();
});

test('theme and sensory BroadcastChannel receipts persist only when the shared store lacks the value', () => {
  const originalChannel = globalThis.BroadcastChannel;
  const windowDescriptor = Object.getOwnPropertyDescriptor(globalThis, 'window');
  class TestChannel {
    constructor(name) {
      this.name = name;
      this.listeners = new Set();
    }
    addEventListener(type, listener) {
      if (type === 'message') this.listeners.add(listener);
    }
    postMessage() {}
    close() { this.closed = true; }
  }
  Object.defineProperty(globalThis, 'BroadcastChannel', { configurable: true, value: TestChannel });
  Object.defineProperty(globalThis, 'window', { configurable: true, value: {} });

  try {
    const writes = [];
    const values = new Map([
      ['hwc.schemaVersion', '1'],
      ['hwc.theme', 'cinema'],
      ['hwc.sensoryMode', 'safe-accessible']
    ]);
    const storage = new StorageManager({
      getItem: (key) => values.get(key) ?? null,
      setItem: (key, value) => {
        writes.push([key, value]);
        values.set(key, value);
      },
      removeItem: (key) => values.delete(key)
    });

    // Origin degraded: shared store still holds the old values on receipt.
    storage.themeChannelMessageHandler({ data: { theme: 'noir' } });
    storage.sensoryChannelMessageHandler({ data: { mode: 'immersive-fx' } });

    assert.equal(storage.load().theme, 'noir');
    assert.equal(storage.getSensoryMode(), 'immersive-fx');
    assert.deepEqual(
      writes.filter(([key]) => key === 'hwc.theme' || key === 'hwc.sensoryMode').sort(),
      [['hwc.sensoryMode', 'immersive-fx'], ['hwc.theme', 'noir']]
    );

    // Second identical receipt: store already holds both — no more writes.
    storage.themeChannelMessageHandler({ data: { theme: 'noir' } });
    storage.sensoryChannelMessageHandler({ data: { mode: 'immersive-fx' } });
    assert.equal(writes.filter(([key]) => key === 'hwc.theme' || key === 'hwc.sensoryMode').length, 2);
    storage.dispose();
  } finally {
    if (originalChannel) Object.defineProperty(globalThis, 'BroadcastChannel', { configurable: true, value: originalChannel });
    else delete globalThis.BroadcastChannel;
    if (windowDescriptor) Object.defineProperty(globalThis, 'window', windowDescriptor);
    else delete globalThis.window;
  }
});

test('receiveProgress never overwrites a newer stored record with an older candidate', () => {
  const writes = [];
  const values = new Map([
    ['hwc.schemaVersion', '1'],
    ['hwc.progress', JSON.stringify({ frameId: 'frame-01', updatedAt: '2026-09-23T12:00:00.000Z', seq: 1, tabId: 'tab-a' })]
  ]);
  const storage = new StorageManager({
    getItem: (key) => values.get(key) ?? null,
    setItem: (key, value) => {
      writes.push([key, value]);
      values.set(key, value);
    },
    removeItem: (key) => values.delete(key)
  });
  // A third tab advanced shared storage after this tab loaded frame-01.
  values.set('hwc.progress', JSON.stringify({ frameId: 'frame-05', updatedAt: '2026-09-23T12:00:10.000Z', seq: 5, tabId: 'tab-c' }));

  storage.receiveProgress({ frameId: 'frame-02', updatedAt: '2026-09-23T12:00:05.000Z', seq: 2, tabId: 'tab-b' });

  assert.equal(writes.filter(([key]) => key === 'hwc.progress').length, 0);
  assert.equal(JSON.parse(values.get('hwc.progress')).frameId, 'frame-05');
  storage.dispose();
});

test('receiveProgress still notifies when ordering ties but the frame differs', () => {
  const values = new Map([
    ['hwc.schemaVersion', '1'],
    ['hwc.progress', JSON.stringify({ frameId: 'frame-02', updatedAt: '2026-09-23T12:00:01.000Z', seq: 1, tabId: 'tab-b' })]
  ]);
  const storage = new StorageManager({
    getItem: (key) => values.get(key) ?? null,
    setItem: (key, value) => values.set(key, value),
    removeItem: (key) => values.delete(key)
  });
  const received = [];
  storage.onProgress((record) => received.push(record.frameId));

  storage.receiveProgress({ frameId: 'frame-02-alt', updatedAt: '2026-09-23T12:00:01.000Z', seq: 1, tabId: 'tab-b' });

  assert.deepEqual(received, ['frame-02-alt']);
  storage.dispose();
});

test('a shared-mode adoption before setStoryId survives first assignment via the unscoped fallback', () => {
  const values = new Map([['hwc.schemaVersion', '1']]);
  const storage = new StorageManager({
    getItem: (key) => values.get(key) ?? null,
    setItem: (key, value) => values.set(key, value),
    removeItem: (key) => values.delete(key)
  });

  storage.receiveProgress({ frameId: 'frame-09', updatedAt: '2026-09-23T12:00:03.000Z', seq: 4, tabId: 'tab-b' });
  storage.setStoryId('story-x');

  assert.equal(storage.load().lastFrameId, 'frame-09');
  storage.dispose();
});

test('onTheme receives changes via storage event when BroadcastChannel is unavailable', () => {
  const originalChannel = globalThis.BroadcastChannel;
  const originalAddEventListener = globalThis.addEventListener;
  const originalRemoveEventListener = globalThis.removeEventListener;
  const listeners = new Set();

  Object.defineProperty(globalThis, 'BroadcastChannel', { configurable: true, value: undefined });
  Object.defineProperty(globalThis, 'addEventListener', {
    configurable: true,
    value: (type, listener) => {
      if (type === 'storage') listeners.add(listener);
    }
  });
  Object.defineProperty(globalThis, 'removeEventListener', {
    configurable: true,
    value: (type, listener) => {
      if (type === 'storage') listeners.delete(listener);
    }
  });

  try {
    const values = new Map([
      ['hwc.schemaVersion', '1'],
      ['hwc.theme', 'cinema']
    ]);
    const storage = new StorageManager({
      getItem: (key) => values.get(key) ?? null,
      setItem: (key, value) => values.set(key, value),
      removeItem: (key) => values.delete(key)
    });
    const received = [];
    storage.onTheme((theme) => received.push(theme));

    values.set('hwc.theme', 'shadow-props');
    for (const listener of listeners) {
      listener({ key: 'hwc.theme', newValue: 'shadow-props' });
    }
    assert.equal(storage.load().theme, 'shadow-props');
    assert.deepEqual(received, ['shadow-props']);
    storage.dispose();
  } finally {
    if (originalChannel) Object.defineProperty(globalThis, 'BroadcastChannel', { configurable: true, value: originalChannel });
    else delete globalThis.BroadcastChannel;
    if (originalAddEventListener) Object.defineProperty(globalThis, 'addEventListener', { configurable: true, value: originalAddEventListener });
    else delete globalThis.addEventListener;
    if (originalRemoveEventListener) Object.defineProperty(globalThis, 'removeEventListener', { configurable: true, value: originalRemoveEventListener });
    else delete globalThis.removeEventListener;
  }
});

