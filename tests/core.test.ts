import test from 'node:test';
import assert from 'node:assert/strict';

import {
  MIN_SPEED,
  MAX_SPEED,
  sliderToSpeed,
  speedToSlider,
  stepSpeed,
  describeSpeed,
} from '../src/core/speed';
import { StateController, TimerProvider } from '../src/core/state-controller';
import { ScrollEngine, ScrollHost } from '../src/core/scroll-engine';
import { LazyLoadGuard } from '../src/core/lazy-load-guard';
import { SleepTimer, formatCountdown } from '../src/core/sleep-timer';
import { StashStore } from '../src/core/stash-store';
import { buildHiResCandidates, isPinDetailRoute } from '../src/adapter/selectors';
import { ShortcutManager, normalizeKeyCombo } from '../src/core/shortcuts';
import { DICTIONARIES, I18n, ResolvedLocale, resolveLocale } from '../src/core/i18n';
import { DEFAULT_SHORTCUTS, ShortcutAction } from '../src/types';

function createFakeTimers() {
  let now = 0;
  let nextId = 1;
  const tasks = new Map<number, { due: number; fn: () => void }>();

  const timers: TimerProvider = {
    setTimeout(fn, ms) {
      const id = nextId++;
      tasks.set(id, { due: now + ms, fn });
      return id as unknown as ReturnType<typeof setTimeout>;
    },
    clearTimeout(id) {
      tasks.delete(id as unknown as number);
    },
  };

  function advance(ms: number) {
    const target = now + ms;
    while (true) {
      let earliestId: number | null = null;
      let earliestDue = Infinity;
      for (const [id, task] of tasks) {
        if (task.due <= target && task.due < earliestDue) {
          earliestDue = task.due;
          earliestId = id;
        }
      }
      if (earliestId === null) break;
      const task = tasks.get(earliestId)!;
      tasks.delete(earliestId);
      now = task.due;
      task.fn();
    }
    now = target;
  }

  return { timers, advance };
}

test('speed curve allocates fine resolution to slow range and inverts cleanly', () => {
  assert.equal(sliderToSpeed(0), MIN_SPEED);
  assert.equal(sliderToSpeed(1), MAX_SPEED);
  // Midpoint of slider stays inside gentle slow-browse band (< 55 px/s)
  const mid = sliderToSpeed(0.5);
  assert.ok(mid >= 35 && mid <= 55, `Expected midpoint in slow band, got ${mid}`);

  for (const s of [8, 14, 28, 55, 110, 180]) {
    const roundTrip = sliderToSpeed(speedToSlider(s));
    assert.ok(Math.abs(roundTrip - s) <= 1, `Round trip mismatch for ${s}: ${roundTrip}`);
  }

  assert.ok(stepSpeed(28, 1) > 28);
  assert.ok(stepSpeed(28, -1) < 28);
  assert.equal(stepSpeed(MIN_SPEED, -3), MIN_SPEED);
  assert.equal(stepSpeed(MAX_SPEED, 3), MAX_SPEED);
  assert.equal(describeSpeed(14), '极慢');
  assert.equal(describeSpeed(28), '漫步');
});

test('StateController PauseReason set isolates manual pause from hover/scroll auto-resume', () => {
  const { timers, advance } = createFakeTimers();
  const state = new StateController({
    hoverDelayMs: 200,
    resumeDelayMs: 800,
    manualCooldownMs: 4000,
    lockHover: false,
    startPaused: true,
    timers,
  });

  assert.equal(state.canDrift(), false);
  assert.equal(state.isManuallyPaused(), true);

  // Hover while manually paused must NEVER auto-resume when leaving
  state.notifyPinHoverStart();
  advance(250);
  state.notifyPinHoverEnd();
  advance(1000);
  assert.equal(state.isManuallyPaused(), true);
  assert.equal(state.canDrift(), false);

  // Start playing -> hover triggers only after 200ms intent delay
  state.play();
  assert.equal(state.canDrift(), true);

  state.notifyPinHoverStart();
  advance(150);
  assert.equal(state.canDrift(), true, 'Quick pass-through (<200ms) should not pause');
  advance(60);
  assert.equal(state.canDrift(), false, 'Hover >= 200ms pauses');
  assert.ok(state.hasReason('hover_pin'));

  // Leaving waits 800ms before resuming
  state.notifyPinHoverEnd();
  advance(500);
  assert.equal(state.canDrift(), false);
  advance(350);
  assert.equal(state.canDrift(), true);

  // Manual scroll pauses for 4000ms cooldown
  state.notifyManualScroll();
  assert.equal(state.canDrift(), false);
  advance(3900);
  assert.equal(state.canDrift(), false);
  advance(150);
  assert.equal(state.canDrift(), true);

  // Lock hover overrides active hover_pin immediately
  state.notifyPinHoverStart();
  advance(250);
  assert.equal(state.canDrift(), false);
  state.setLockHover(true);
  assert.equal(state.canDrift(), true);
});

test('ScrollEngine maintains sub-pixel accuracy across 60Hz & 120Hz and handles rewind', () => {
  for (const hz of [60, 120]) {
    let scrollY = 0;
    let fakeNow = 0;
    const host: ScrollHost = {
      getScrollY: () => scrollY,
      getViewportHeight: () => 800,
      getScrollHeight: () => 20000,
      scrollBy: (dy) => {
        scrollY = Math.max(0, scrollY + dy);
      },
      now: () => fakeNow,
      requestFrame: () => 1,
      cancelFrame: () => {},
    };

    const target = 14; // Ultra-slow: 0.116 px/frame at 120Hz
    const engine = new ScrollEngine(
      {
        getDesiredSpeed: () => target,
        getDirection: () => 1,
      },
      host,
    );

    const dtMs = 1000 / hz;
    // Warm up past ~0.7s easing ramp, then measure steady-state 10 seconds
    for (let i = 0; i < Math.round(hz * 1.5); i++) {
      fakeNow += dtMs;
      engine.step(fakeNow);
    }
    const yStart = scrollY;
    for (let i = 0; i < hz * 10; i++) {
      fakeNow += dtMs;
      engine.step(fakeNow);
    }
    const moved = scrollY - yStart;
    assert.ok(
      Math.abs(moved - target * 10) <= 2,
      `At ${hz}Hz expected ~${target * 10}px over 10s, moved ${moved}px`,
    );
  }

  // Test smooth rewind
  let scrollY = 1200;
  let fakeNow = 1000;
  let rewoundDone = false;
  const host: ScrollHost = {
    getScrollY: () => scrollY,
    getViewportHeight: () => 800,
    getScrollHeight: () => 5000,
    scrollBy: (dy) => {
      scrollY = Math.max(0, scrollY + dy);
    },
    now: () => fakeNow,
    requestFrame: () => 1,
    cancelFrame: () => {},
  };

  const engine = new ScrollEngine(
    {
      getDesiredSpeed: () => 0,
      getDirection: () => 1,
      onRewindComplete: () => {
        rewoundDone = true;
      },
    },
    host,
  );
  engine.rewind(0.5, 400); // 400px up -> target 800
  engine.step(fakeNow);
  for (let t = 0; t < 30; t++) {
    fakeNow += 16;
    engine.step(fakeNow);
  }
  assert.equal(rewoundDone, true);
  assert.ok(Math.abs(scrollY - 800) <= 2, `Expected rewind near 800, got ${scrollY}`);
});

test('LazyLoadGuard throttles unready lookahead, escapes stuck cards after 6s, and detects end-of-feed', () => {
  const guard = new LazyLoadGuard();
  const c1 = {};
  const c2 = {};
  const c3 = {};

  // 1 of 3 ready => ratio 0.33 < 0.35 => waiting (0)
  const r1 = guard.evaluate(
    {
      scrollY: 100,
      viewportHeight: 800,
      scrollHeight: 5000,
      cards: [
        { key: c1, top: 820, bottom: 1100, ready: true, broken: false },
        { key: c2, top: 820, bottom: 1100, ready: false, broken: false },
        { key: c3, top: 820, bottom: 1100, ready: false, broken: false },
      ],
    },
    1000,
    1,
    true,
  );
  assert.equal(r1.state, 'waiting');
  assert.equal(r1.throttleFactor, 0);

  // 6.1 seconds later, stuck cards escape so scrolling resumes instead of deadlocking
  const r2 = guard.evaluate(
    {
      scrollY: 100,
      viewportHeight: 800,
      scrollHeight: 5000,
      cards: [
        { key: c1, top: 820, bottom: 1100, ready: true, broken: false },
        { key: c2, top: 820, bottom: 1100, ready: false, broken: false },
        { key: c3, top: 820, bottom: 1100, ready: false, broken: false },
      ],
    },
    7200,
    1,
    true,
  );
  assert.equal(r2.state, 'ready');
  assert.equal(r2.throttleFactor, 1);

  // True end-of-feed detection after 10s with unchanged scrollHeight at bottom
  guard.reset();
  const rBot1 = guard.evaluate(
    { scrollY: 4200, viewportHeight: 800, scrollHeight: 5000, cards: [] },
    1000,
    1,
    true,
  );
  assert.equal(rBot1.state, 'waiting');

  const rBot2 = guard.evaluate(
    { scrollY: 4200, viewportHeight: 800, scrollHeight: 5000, cards: [] },
    11500,
    1,
    true,
  );
  assert.equal(rBot2.state, 'ended');
  assert.equal(rBot2.throttleFactor, 0);
});

test('SleepTimer smoothly fades speed in final 5 seconds and fires completion', () => {
  let completed = false;
  const timer = new SleepTimer(() => {
    completed = true;
  });
  timer.setSeconds(10);
  timer.tick(0, true);
  timer.tick(1000, true);
  assert.equal(timer.getFadeFactor(), 1);
  assert.equal(formatCountdown(timer.getRemainingSec()!), '00:09');

  // Advance 7 more seconds -> 2 seconds left -> fadeFactor = 0.4
  for (let t = 2000; t <= 8000; t += 1000) {
    timer.tick(t, true);
  }
  assert.ok(Math.abs(timer.getFadeFactor() - 0.4) < 0.05);

  timer.tick(9000, true);
  timer.tick(10000, true);
  assert.equal(completed, true);
  assert.equal(timer.isActive(), false);
});

test('StashStore deduplicates and exports Markdown and URL lists', () => {
  const store = new StashStore();
  const pin = {
    id: 'p1',
    thumbUrl: 'https://i.pinimg.com/236x/a/b/c.jpg',
    hiResCandidates: ['https://i.pinimg.com/originals/a/b/c.jpg'],
    pinUrl: 'https://www.pinterest.com/pin/123/',
    title: 'Chair [Study]',
  };
  assert.equal(store.add(pin).added, true);
  assert.equal(store.add(pin).added, false);
  assert.equal(store.count(), 1);
  assert.equal(store.exportMarkdown(), '- [Chair Study](https://www.pinterest.com/pin/123/)');
  assert.equal(store.exportUrls(), 'https://www.pinterest.com/pin/123/');
  assert.equal(store.remove('p1'), true);
  assert.equal(store.count(), 0);
});

test('Pinterest selectors upgrade thumbnail URLs to originals and 736x safely', () => {
  const list = buildHiResCandidates('https://i.pinimg.com/236x/aa/bb/cc/sample.jpg');
  assert.deepEqual(list, [
    'https://i.pinimg.com/originals/aa/bb/cc/sample.jpg',
    'https://i.pinimg.com/736x/aa/bb/cc/sample.jpg',
    'https://i.pinimg.com/236x/aa/bb/cc/sample.jpg',
  ]);
  assert.equal(isPinDetailRoute('/pin/123456789/'), true);
  assert.equal(isPinDetailRoute('/search/pins/'), false);
});

test('ShortcutManager respects editable fields and built-in Shift+Arrow speed aliases', () => {
  const fired: ShortcutAction[] = [];
  const mgr = new ShortcutManager(
    DEFAULT_SHORTCUTS,
    (a) => fired.push(a),
    () => false,
  );

  const makeEv = (partial: Partial<Parameters<typeof normalizeKeyCombo>[0]>) => ({
    key: ' ',
    code: 'Space',
    ctrlKey: false,
    metaKey: false,
    altKey: false,
    shiftKey: false,
    repeat: false,
    target: { tagName: 'DIV', isContentEditable: false } as unknown as EventTarget,
    preventDefault() {},
    ...partial,
  });

  mgr.handleKeyDown(makeEv({}));
  mgr.handleKeyDown(makeEv({ key: 'ArrowUp', code: 'ArrowUp', shiftKey: true }));
  mgr.handleKeyDown(makeEv({ key: 'q', code: 'KeyQ' }));
  // Input target must be ignored
  mgr.handleKeyDown(
    makeEv({
      key: ' ',
      code: 'Space',
      target: { tagName: 'INPUT', isContentEditable: false } as unknown as EventTarget,
    }),
  );

  assert.deepEqual(fired, ['toggle', 'faster', 'peek']);
});

test('i18n resolves locales accurately, interpolates variables, and keeps all 5 dictionaries complete', () => {
  assert.equal(resolveLocale('auto', 'en-US'), 'en');
  assert.equal(resolveLocale('auto', 'zh-CN'), 'zh-CN');
  assert.equal(resolveLocale('auto', 'zh-TW'), 'zh-TW');
  assert.equal(resolveLocale('auto', 'zh-HK'), 'zh-TW');
  assert.equal(resolveLocale('auto', 'ja-JP'), 'ja');
  assert.equal(resolveLocale('auto', 'ko-KR'), 'ko');
  assert.equal(resolveLocale('auto', 'fr-FR'), 'en');
  assert.equal(resolveLocale('ja', 'zh-CN'), 'ja');

  const enKeys = Object.keys(DICTIONARIES.en).sort();
  for (const locale of Object.keys(DICTIONARIES) as ResolvedLocale[]) {
    const dict = DICTIONARIES[locale];
    const keys = Object.keys(dict).sort();
    assert.deepEqual(keys, enKeys, `Locale ${locale} keys mismatch`);
    for (const key of enKeys) {
      const val = dict[key as keyof typeof dict];
      assert.ok(typeof val === 'string' && val.trim().length > 0, `Empty translation ${locale}.${key}`);
      // Verify placeholder tokens match English template
      const enPlaceholders = (DICTIONARIES.en[key as keyof typeof dict].match(/\{[a-zA-Z0-9_]+\}/g) || []).sort();
      const locPlaceholders = (val.match(/\{[a-zA-Z0-9_]+\}/g) || []).sort();
      assert.deepEqual(locPlaceholders, enPlaceholders, `Placeholder mismatch in ${locale}.${key}`);
    }
  }

  let notified = 0;
  const i18n = new I18n('en');
  i18n.subscribe(() => notified++);
  assert.equal(i18n.t('toastStashedCount', { count: 3 }), 'Stashed (3 total)');
  assert.equal(i18n.setSetting('ja'), true);
  assert.equal(notified, 1);
  assert.equal(i18n.t('toastStashedCount', { count: 3 }), '保存箱に追加しました（計 3 件）');
});
