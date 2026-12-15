import {
  EngineSnapshot,
  PinDriftSettings,
  PinInfo,
  ShortcutAction,
} from './types';
import { createStorageBackend, StorageBackend } from './platform/storage';
import { I18n } from './core/i18n';
import { describeSpeedKey, stepSpeed } from './core/speed';
import { StateController } from './core/state-controller';
import { ScrollEngine, computeEffectiveTargetSpeed } from './core/scroll-engine';
import { LazyLoadGuard } from './core/lazy-load-guard';
import { WakeLockManager } from './core/wake-lock';
import { SleepTimer } from './core/sleep-timer';
import { StashStore } from './core/stash-store';
import { ShortcutManager, isEditableElement } from './core/shortcuts';
import { PinterestAdapter } from './adapter/pinterest-adapter';
import { SHADOW_STYLES } from './ui/styles';
import { MicroToast } from './ui/toast';
import { FloatingCapsule } from './ui/capsule';
import { QuickPeekLightbox } from './ui/lightbox';
import { CornerPipWindow } from './ui/pip-window';
import { StashDrawer } from './ui/stash-drawer';
import { CardHoverOverlay } from './ui/card-overlay';

const SLEEP_CYCLE_MINUTES = [0, 15, 30, 45, 60];
const HOST_ELEMENT_ID = 'pindrift-root';

declare global {
  interface Window {
    __PINDRIFT_INSTANCE__?: PinDriftApp;
    __PINDRIFT_DEBUG__?: () => EngineSnapshot;
  }
}

export class PinDriftApp {
  private storage: StorageBackend;
  private settings!: PinDriftSettings;
  private i18n!: I18n;
  private state!: StateController;
  private engine!: ScrollEngine;
  private guard = new LazyLoadGuard();
  private wakeLock!: WakeLockManager;
  private sleepTimer!: SleepTimer;
  private stash!: StashStore;
  private shortcuts!: ShortcutManager;
  private adapter!: PinterestAdapter;

  private hostEl!: HTMLDivElement;
  private shadow!: ShadowRoot;
  private toast!: MicroToast;
  private capsule!: FloatingCapsule;
  private lightbox!: QuickPeekLightbox;
  private pip!: CornerPipWindow;
  private stashDrawer!: StashDrawer;
  private cardOverlay!: CardHoverOverlay;

  private hoveredPin: PinInfo | null = null;
  private lastGuardEvalMs = 0;
  private lastUiSyncMs = 0;
  private saveTimer: ReturnType<typeof setTimeout> | null = null;
  private heartbeatId: ReturnType<typeof setInterval> | null = null;

  private touchHoldTimer: ReturnType<typeof setTimeout> | null = null;
  private touchStartX = 0;
  private touchStartY = 0;
  private isTouchHolding = false;

  private constructor(storage?: StorageBackend) {
    this.storage = storage ?? createStorageBackend();
  }

  static async mount(storage?: StorageBackend): Promise<PinDriftApp | null> {
    if (window.__PINDRIFT_INSTANCE__) {
      return window.__PINDRIFT_INSTANCE__;
    }
    const app = new PinDriftApp(storage);
    window.__PINDRIFT_INSTANCE__ = app;
    await app.init();
    return app;
  }

  private async init(): Promise<void> {
    this.settings = await this.storage.loadSettings();
    const initialStash = await this.storage.loadStash();
    this.i18n = new I18n(this.settings.language);

    const shouldAutoPlay = this.settings.autoResumeOnLoad && this.settings.lastWasPlaying;

    this.state = new StateController({
      hoverDelayMs: this.settings.hoverDelayMs,
      resumeDelayMs: this.settings.resumeDelayMs,
      manualCooldownMs: this.settings.manualCooldownMs,
      lockHover: this.settings.lockHover,
      startPaused: !shouldAutoPlay,
    });

    this.wakeLock = new WakeLockManager(this.settings.wakeLockEnabled, () => {
      this.syncUiSnapshot();
    });

    this.sleepTimer = new SleepTimer(() => {
      this.state.setReason('timer_done', true);
      this.wakeLock.setDesired(false);
      this.toast.show(this.i18n.t('toastTimerDone'), 3200);
      this.syncUiSnapshot();
    });
    if (this.settings.sleepMinutes > 0) {
      this.sleepTimer.setMinutes(this.settings.sleepMinutes);
    }

    this.stash = new StashStore(initialStash, (items) => this.storage.saveStash(items));

    this.engine = new ScrollEngine({
      getDesiredSpeed: () => this.computeDesiredSpeed(),
      getDirection: () => this.settings.direction,
      onTick: (_speed, now) => this.handleEngineTick(now),
      onTopReached: () => {
        this.state.pause();
        this.toast.show(this.i18n.t('toastTopReached'));
        this.syncUiSnapshot();
      },
      onRewindComplete: () => {
        this.state.notifyManualScroll(this.settings.manualCooldownMs);
        this.syncUiSnapshot();
      },
    });

    this.hostEl = document.createElement('div');
    this.hostEl.id = HOST_ELEMENT_ID;
    document.documentElement.appendChild(this.hostEl);
    this.shadow = this.hostEl.attachShadow({ mode: 'open' });

    const styleEl = document.createElement('style');
    styleEl.textContent = SHADOW_STYLES;
    this.shadow.appendChild(styleEl);

    this.toast = new MicroToast(this.shadow);

    this.adapter = new PinterestAdapter(this.settings, {
      onModalStateChange: (open) => {
        this.state.setReason('modal_open', open);
        if (open) this.cardOverlay.hide();
      },
      onRouteChange: () => {
        this.guard.reset();
        this.state.setReason('reached_end', false);
        this.cardOverlay.hide();
      },
    });

    this.lightbox = new QuickPeekLightbox(this.shadow, this.i18n, {
      onOpenChange: (open) => {
        this.state.setReason('lightbox_open', open);
        if (open) this.cardOverlay.hide();
      },
      onPinToCorner: (pin, activeUrl, gray, flip) => {
        this.pip.show(pin, activeUrl, gray, flip);
        this.toast.show(this.i18n.t('toastPinnedCorner'));
      },
      onStash: (pin) => {
        const res = this.stash.add(pin);
        this.cardOverlay.syncStashIcon();
        return res.added;
      },
      isStashed: (pin) => this.stash.has(pin.id) || this.stash.has(pin.pinUrl || pin.thumbUrl),
      onToast: (msg) => this.toast.show(msg),
    });

    this.pip = new CornerPipWindow(this.shadow, this.i18n, {
      onExpandToLightbox: (pin, gray, flip) => {
        this.lightbox.open(pin, gray, flip);
      },
    });

    this.stashDrawer = new StashDrawer(this.shadow, this.i18n, this.stash, {
      onPeek: (pin) => this.lightbox.open(pin, this.settings.grayscale, this.settings.flipHorizontal),
      onPinToCorner: (pin) => {
        this.pip.show(
          pin,
          pin.hiResCandidates[0] || pin.thumbUrl,
          this.settings.grayscale,
          this.settings.flipHorizontal,
        );
        this.toast.show(this.i18n.t('toastPinnedCorner'));
      },
      onToast: (msg) => this.toast.show(msg),
    });

    this.cardOverlay = new CardHoverOverlay(this.shadow, this.i18n, {
      onPeek: (pin) => this.openQuickPeek(pin),
      onStash: (pin) => this.stashPin(pin),
      isStashed: (pin) => this.stash.has(pin.id) || this.stash.has(pin.pinUrl || pin.thumbUrl),
      onOverlayHoverChange: (hovering) => {
        if (hovering) {
          this.state.notifyPinHoverStart();
        } else if (!this.hoveredPin) {
          this.state.notifyPinHoverEnd();
        }
      },
    });

    this.capsule = new FloatingCapsule(this.shadow, this.i18n, this.settings, this.getSnapshot(), {
      onTogglePlay: () => this.togglePlay(),
      onSpeedChange: (speed) => this.setSpeed(speed, false),
      onDirectionToggle: () => this.toggleDirection(),
      onRewind: () => this.triggerRewind(),
      onToggleStashDrawer: () => this.stashDrawer.toggle(),
      onCycleSleepTimer: () => this.cycleSleepTimer(),
      onSettingPatch: (patch) => this.patchSettings(patch),
      onShortcutCapturingChange: (cap) => this.shortcuts.setCapturing(cap),
      onToast: (msg) => this.toast.show(msg),
    });
    this.capsule.updateStashCount(this.stash.count());

    this.stash.subscribe(() => {
      this.capsule.updateStashCount(this.stash.count());
      this.cardOverlay.syncStashIcon();
    });

    this.shortcuts = new ShortcutManager(
      this.settings.shortcuts,
      (action) => this.handleShortcut(action),
      () => this.lightbox.isOpen(),
      () => this.lightbox.close(),
    );

    this.state.subscribe(() => {
      this.syncWakeLock();
      if (this.computeDesiredSpeed() > 0 || this.engine.getCurrentSpeed() > 0) {
        this.engine.wake();
      }
      this.syncUiSnapshot();
    });

    this.bindGlobalEvents();
    this.bindExtensionMessaging();

    this.heartbeatId = setInterval(() => this.handleHeartbeat(), 500);
    window.__PINDRIFT_DEBUG__ = () => this.getSnapshot();

    if (shouldAutoPlay) {
      this.engine.wake();
      this.syncWakeLock();
    }
    this.adapter.checkModalState();
    this.syncUiSnapshot();
  }

  getSnapshot(): EngineSnapshot {
    const guardRes = this.guard.getLastResult();
    const effectiveTarget = this.computeDesiredSpeed();
    const speedLabel = this.i18n.t(describeSpeedKey(this.settings.speed));
    const summary = this.state.getStatusSummary(
      guardRes.state,
      speedLabel,
      this.settings.speed,
      this.settings.direction,
      this.i18n,
    );

    return {
      isDrifting: this.state.canDrift() && effectiveTarget > 0,
      isManuallyPaused: this.state.isManuallyPaused(),
      currentSpeed: Number(this.engine.getCurrentSpeed().toFixed(1)),
      targetSpeed: this.settings.speed,
      effectiveTargetSpeed: Number(effectiveTarget.toFixed(1)),
      direction: this.settings.direction,
      pauseReasons: this.state.getReasons(),
      bufferingState: guardRes.state,
      throttleFactor: guardRes.throttleFactor,
      sleepRemainingSec: this.sleepTimer.getRemainingSec(),
      wakeLockActive: this.wakeLock.isActive(),
      statusKind: summary.kind,
      statusText: summary.text,
    };
  }

  togglePlay(): void {
    const playing = this.state.toggle();
    if (playing) {
      this.guard.reset();
      if (this.settings.sleepMinutes > 0 && !this.sleepTimer.isActive()) {
        this.sleepTimer.setMinutes(this.settings.sleepMinutes);
      }
      this.engine.wake();
      this.toast.show(
        this.i18n.t('toastStart', {
          label: this.i18n.t(describeSpeedKey(this.settings.speed)),
          speed: this.settings.speed,
        }),
      );
    } else {
      this.toast.show(this.i18n.t('toastPause'));
    }
    this.patchSettings({ lastWasPlaying: playing }, true);
    this.syncWakeLock();
    this.syncUiSnapshot();
  }

  setSpeed(nextSpeed: number, showToast = true): void {
    this.patchSettings({ speed: nextSpeed });
    if (showToast) {
      this.toast.show(
        this.i18n.t('toastSpeed', {
          label: this.i18n.t(describeSpeedKey(nextSpeed)),
          speed: nextSpeed,
        }),
      );
    }
    if (this.state.canDrift()) this.engine.wake();
  }

  toggleDirection(): void {
    const nextDir = this.settings.direction === 1 ? -1 : 1;
    this.guard.reset();
    this.state.setReason('reached_end', false);
    this.patchSettings({ direction: nextDir });
    this.toast.show(nextDir === -1 ? this.i18n.t('toastDirUp') : this.i18n.t('toastDirDown'));
    if (this.state.canDrift()) this.engine.wake();
  }

  triggerRewind(): void {
    this.state.setReason('reached_end', false);
    this.engine.rewind(0.65, 420);
    this.toast.show(
      this.i18n.t('toastRewind', { sec: Math.round(this.settings.manualCooldownMs / 1000) }),
    );
  }

  cycleSleepTimer(): void {
    const idx = SLEEP_CYCLE_MINUTES.indexOf(this.settings.sleepMinutes);
    const nextMin = SLEEP_CYCLE_MINUTES[(idx + 1) % SLEEP_CYCLE_MINUTES.length];
    this.patchSettings({ sleepMinutes: nextMin });
    if (nextMin === 0) {
      this.sleepTimer.cancel();
      this.state.setReason('timer_done', false);
      this.toast.show(this.i18n.t('toastTimerOff'));
    } else {
      this.sleepTimer.setMinutes(nextMin);
      this.state.setReason('timer_done', false);
      this.toast.show(this.i18n.t('toastTimerSet', { min: nextMin }));
    }
    this.syncUiSnapshot();
  }

  patchSettings(patch: Partial<PinDriftSettings>, silent = false): void {
    this.settings = {
      ...this.settings,
      ...patch,
      shortcuts: patch.shortcuts ? { ...patch.shortcuts } : this.settings.shortcuts,
    };

    if (patch.hoverDelayMs !== undefined) this.state.hoverDelayMs = this.settings.hoverDelayMs;
    if (patch.resumeDelayMs !== undefined) this.state.resumeDelayMs = this.settings.resumeDelayMs;
    if (patch.manualCooldownMs !== undefined) {
      this.state.manualCooldownMs = this.settings.manualCooldownMs;
    }
    if (patch.lockHover !== undefined) this.state.setLockHover(this.settings.lockHover);
    if (patch.wakeLockEnabled !== undefined) this.wakeLock.setEnabled(this.settings.wakeLockEnabled);
    if (patch.shortcuts) this.shortcuts.updateMap(this.settings.shortcuts);

    this.adapter.applySettings(this.settings);
    this.capsule.updateSettings(this.settings);
    if (patch.language !== undefined) {
      this.i18n.setSetting(this.settings.language);
    }

    if (!silent) {
      this.syncUiSnapshot();
    }
    this.scheduleSave();
  }

  private handleShortcut(action: ShortcutAction): void {
    switch (action) {
      case 'toggle':
        this.togglePlay();
        break;
      case 'slower':
        this.setSpeed(stepSpeed(this.settings.speed, -1), true);
        break;
      case 'faster':
        this.setSpeed(stepSpeed(this.settings.speed, 1), true);
        break;
      case 'rewind':
        this.triggerRewind();
        break;
      case 'peek':
        if (this.lightbox.isOpen()) {
          this.lightbox.close();
        } else if (this.hoveredPin) {
          this.openQuickPeek(this.hoveredPin);
        } else {
          this.toast.show(this.i18n.t('toastHoverFirst'));
        }
        break;
      case 'stash': {
        const target = this.lightbox.isOpen() ? this.lightbox.getCurrentPin() : this.hoveredPin;
        if (target) {
          this.stashPin(target);
        } else {
          this.stashDrawer.toggle();
        }
        break;
      }
      case 'zen': {
        const next = !this.settings.zenMode;
        this.patchSettings({ zenMode: next });
        this.toast.show(next ? this.i18n.t('toastZenOn') : this.i18n.t('toastZenOff'));
        break;
      }
      case 'dark': {
        const next = !this.settings.darkCanvas;
        this.patchSettings({ darkCanvas: next });
        this.toast.show(next ? this.i18n.t('toastDarkOn') : this.i18n.t('toastDarkOff'));
        break;
      }
      case 'gray': {
        const next = !this.settings.grayscale;
        this.patchSettings({ grayscale: next });
        this.toast.show(next ? this.i18n.t('toastGrayOn') : this.i18n.t('toastGrayOff'));
        break;
      }
      case 'flip': {
        const next = !this.settings.flipHorizontal;
        this.patchSettings({ flipHorizontal: next });
        this.toast.show(next ? this.i18n.t('toastFlipOn') : this.i18n.t('toastFlipOff'));
        break;
      }
      case 'lockHover': {
        const next = !this.settings.lockHover;
        this.patchSettings({ lockHover: next });
        this.toast.show(next ? this.i18n.t('toastLockOn') : this.i18n.t('toastLockOff'));
        break;
      }
    }
  }

  private openQuickPeek(pin: PinInfo): void {
    this.lightbox.open(pin, this.settings.grayscale, this.settings.flipHorizontal);
  }

  private stashPin(pin: PinInfo): void {
    const res = this.stash.add(pin);
    this.toast.show(
      res.added
        ? this.i18n.t('toastStashedCount', { count: this.stash.count() })
        : this.i18n.t('toastAlreadyStashed'),
    );
  }

  private computeDesiredSpeed(): number {
    const guardRes = this.guard.getLastResult();
    return computeEffectiveTargetSpeed(
      this.settings.speed,
      this.state.canDrift(),
      guardRes.throttleFactor,
      this.sleepTimer.getFadeFactor(),
      guardRes.state,
    );
  }

  private handleEngineTick(now: number): void {
    if (now - this.lastGuardEvalMs >= 240) {
      this.lastGuardEvalMs = now;
      this.evaluateLazyLoad(now);
    }
    this.cardOverlay.reposition();
    if (now - this.lastUiSyncMs >= 180) {
      this.lastUiSyncMs = now;
      this.syncUiSnapshot();
    }
  }

  private handleHeartbeat(): void {
    const now = performance.now();
    const pageVisible = document.visibilityState === 'visible';
    const activelyRunning =
      !this.state.isManuallyPaused() && pageVisible && !this.state.hasReason('timer_done');

    this.sleepTimer.tick(now, activelyRunning);

    if (this.state.canDrift()) {
      this.evaluateLazyLoad(now);
      if (this.computeDesiredSpeed() > 0) {
        this.engine.wake();
      }
    }

    this.syncUiSnapshot();
  }

  private evaluateLazyLoad(now: number): void {
    const snap = this.adapter.captureFeedSnapshot();
    const res = this.guard.evaluate(snap, now, this.settings.direction, this.state.canDrift());
    if (res.state === 'ended' && !this.state.hasReason('reached_end')) {
      this.state.setReason('reached_end', true);
      this.toast.show(this.i18n.t('toastReachedEnd'));
    } else if (res.state !== 'ended' && this.state.hasReason('reached_end')) {
      this.state.setReason('reached_end', false);
    }
  }

  private syncWakeLock(): void {
    const shouldHold =
      !this.state.isManuallyPaused() &&
      document.visibilityState === 'visible' &&
      !this.state.hasReason('timer_done') &&
      !this.state.hasReason('reached_end');
    this.wakeLock.setDesired(shouldHold);
  }

  private syncUiSnapshot(): void {
    this.capsule.updateSnapshot(this.getSnapshot());
  }

  private scheduleSave(): void {
    if (this.saveTimer !== null) clearTimeout(this.saveTimer);
    this.saveTimer = setTimeout(() => {
      this.saveTimer = null;
      void this.storage.saveSettings(this.settings);
    }, 260);
  }

  private bindGlobalEvents(): void {
    document.addEventListener('visibilitychange', () => {
      const hidden = document.visibilityState === 'hidden';
      this.state.setReason('tab_hidden', hidden);
      this.syncWakeLock();
    });

    document.addEventListener('focusin', (e) => {
      if (isEditableElement(e.target)) {
        this.state.setReason('input_focus', true);
      }
    });
    document.addEventListener('focusout', () => {
      setTimeout(() => {
        if (!isEditableElement(document.activeElement)) {
          this.state.setReason('input_focus', false);
        }
      }, 20);
    });

    document.addEventListener(
      'pointermove',
      (e) => {
        if (e.pointerType !== 'mouse') return;
        if (this.lightbox.isOpen()) return;
        if (e.target === this.hostEl) return;

        const pin = this.adapter.findPinAtEvent(e.target);
        if (pin) {
          const changed = pin.element !== this.hoveredPin?.element;
          this.hoveredPin = pin;
          if (changed) {
            this.cardOverlay.showForPin(pin);
          }
          this.state.notifyPinHoverStart();
        } else if (!this.cardOverlay.isHovering()) {
          if (this.hoveredPin) {
            this.hoveredPin = null;
            this.cardOverlay.hide();
          }
          this.state.notifyPinHoverEnd();
        }
      },
      { passive: true },
    );

    document.addEventListener('pointerleave', () => {
      if (!this.cardOverlay.isHovering()) {
        this.hoveredPin = null;
        this.cardOverlay.hide();
        this.state.notifyPinHoverEnd();
      }
    });

    window.addEventListener(
      'wheel',
      (e) => {
        if (this.lightbox.isOpen()) return;
        if (e.target === this.hostEl) return;
        this.state.notifyManualScroll();
      },
      { passive: true },
    );

    window.addEventListener(
      'scroll',
      () => {
        this.cardOverlay.reposition();
        if (this.engine.isRewinding()) return;
        if (!this.engine.isLikelyProgrammaticScroll()) {
          this.state.notifyManualScroll();
        }
      },
      { passive: true },
    );

    window.addEventListener(
      'pointerdown',
      (e) => {
        if (e.pointerType !== 'touch') return;
        if (e.target === this.hostEl || this.lightbox.isOpen()) return;
        this.touchStartX = e.clientX;
        this.touchStartY = e.clientY;
        this.isTouchHolding = false;

        if (!this.settings.touchHoldEnabled || this.state.isManuallyPaused()) return;
        this.clearTouchTimer();
        this.touchHoldTimer = setTimeout(() => {
          this.isTouchHolding = true;
          this.state.notifyTouchHoldStart();
        }, 180);
      },
      { passive: true },
    );

    window.addEventListener(
      'pointermove',
      (e) => {
        if (e.pointerType !== 'touch') return;
        const dist = Math.hypot(e.clientX - this.touchStartX, e.clientY - this.touchStartY);
        if (dist > 10) {
          this.clearTouchTimer();
          if (this.isTouchHolding) {
            this.isTouchHolding = false;
            this.state.notifyTouchHoldEnd(0);
          }
          this.state.notifyManualScroll();
        }
      },
      { passive: true },
    );

    const endTouch = (e: PointerEvent) => {
      if (e.pointerType !== 'touch') return;
      this.clearTouchTimer();
      if (this.isTouchHolding) {
        this.isTouchHolding = false;
        this.state.notifyTouchHoldEnd(380);
      }
    };
    window.addEventListener('pointerup', endTouch, { passive: true });
    window.addEventListener('pointercancel', endTouch, { passive: true });

    window.addEventListener('keydown', this.shortcuts.handleKeyDown, { capture: true });
    window.addEventListener('keypress', this.shortcuts.handleKeyPress, { capture: true });
  }

  private clearTouchTimer(): void {
    if (this.touchHoldTimer !== null) {
      clearTimeout(this.touchHoldTimer);
      this.touchHoldTimer = null;
    }
  }

  private bindExtensionMessaging(): void {
    const chromeApi = (
      globalThis as unknown as {
        chrome?: {
          runtime?: {
            onMessage?: {
              addListener(
                fn: (
                  msg: { type?: string },
                  _sender: unknown,
                  sendResponse: (resp: unknown) => void,
                ) => void,
              ): void;
            };
          };
        };
      }
    ).chrome;

    chromeApi?.runtime?.onMessage?.addListener((msg, _sender, sendResponse) => {
      if (!msg?.type) return;
      if (msg.type === 'PINDRIFT_GET_STATE') {
        sendResponse({
          snapshot: this.getSnapshot(),
          settings: this.settings,
          locale: this.i18n.getLocale(),
        });
      } else if (msg.type === 'PINDRIFT_TOGGLE') {
        this.togglePlay();
        sendResponse({ snapshot: this.getSnapshot(), locale: this.i18n.getLocale() });
      } else if (msg.type === 'PINDRIFT_RESET_POS') {
        this.capsule.resetDockPosition();
        sendResponse({ ok: true });
      } else if (msg.type === 'PINDRIFT_TOGGLE_ZEN') {
        this.handleShortcut('zen');
        sendResponse({ ok: true });
      } else if (msg.type === 'PINDRIFT_TOGGLE_DARK') {
        this.handleShortcut('dark');
        sendResponse({ ok: true });
      }
    });
  }

  dispose(): void {
    if (this.heartbeatId !== null) clearInterval(this.heartbeatId);
    if (this.saveTimer !== null) clearTimeout(this.saveTimer);
    this.clearTouchTimer();
    window.removeEventListener('keydown', this.shortcuts.handleKeyDown, { capture: true });
    window.removeEventListener('keypress', this.shortcuts.handleKeyPress, { capture: true });
    this.engine.dispose();
    this.state.dispose();
    this.wakeLock.dispose();
    this.adapter.dispose();
    this.capsule.dispose();
    this.lightbox.dispose();
    this.pip.dispose();
    this.stashDrawer.dispose();
    this.cardOverlay.dispose();
    this.toast.dispose();
    this.hostEl.remove();
    delete window.__PINDRIFT_INSTANCE__;
  }
}
