import { BufferingState, PauseReason, StatusKind } from '../types';
import { I18n } from './i18n';

export interface TimerProvider {
  setTimeout(fn: () => void, ms: number): ReturnType<typeof setTimeout>;
  clearTimeout(id: ReturnType<typeof setTimeout>): void;
}

const DEFAULT_TIMERS: TimerProvider = {
  setTimeout: (fn, ms) => globalThis.setTimeout(fn, ms),
  clearTimeout: (id) => globalThis.clearTimeout(id),
};

export interface StateControllerOptions {
  hoverDelayMs: number;
  resumeDelayMs: number;
  manualCooldownMs: number;
  lockHover: boolean;
  startPaused?: boolean;
  timers?: TimerProvider;
}

export class StateController {
  private reasons = new Set<PauseReason>();
  private hoverEnterTimer: ReturnType<typeof setTimeout> | null = null;
  private hoverLeaveTimer: ReturnType<typeof setTimeout> | null = null;
  private manualScrollTimer: ReturnType<typeof setTimeout> | null = null;
  private touchReleaseTimer: ReturnType<typeof setTimeout> | null = null;
  private isPointerOnPin = false;
  private listeners = new Set<() => void>();
  private timers: TimerProvider;

  public hoverDelayMs: number;
  public resumeDelayMs: number;
  public manualCooldownMs: number;
  public lockHover: boolean;

  constructor(opts: StateControllerOptions) {
    this.hoverDelayMs = opts.hoverDelayMs;
    this.resumeDelayMs = opts.resumeDelayMs;
    this.manualCooldownMs = opts.manualCooldownMs;
    this.lockHover = opts.lockHover;
    this.timers = opts.timers ?? DEFAULT_TIMERS;

    if (opts.startPaused !== false) {
      this.reasons.add('manual');
    }
  }

  subscribe(fn: () => void): () => void {
    this.listeners.add(fn);
    return () => this.listeners.delete(fn);
  }

  private emit(): void {
    for (const fn of this.listeners) {
      fn();
    }
  }

  getReasons(): PauseReason[] {
    return Array.from(this.reasons);
  }

  hasReason(reason: PauseReason): boolean {
    return this.reasons.has(reason);
  }

  isManuallyPaused(): boolean {
    return this.reasons.has('manual');
  }

  /**
   * True when no pause reasons are active (engine should target user speed * throttle).
   */
  canDrift(): boolean {
    return this.reasons.size === 0;
  }

  play(): void {
    let changed = false;
    for (const r of ['manual', 'timer_done', 'reached_end', 'manual_scroll'] as PauseReason[]) {
      if (this.reasons.delete(r)) changed = true;
    }
    this.clearTimer('manualScroll');
    if (changed) this.emit();
  }

  pause(): void {
    if (!this.reasons.has('manual')) {
      this.reasons.add('manual');
      this.emit();
    }
  }

  toggle(): boolean {
    if (this.isManuallyPaused() || this.reasons.has('timer_done') || this.reasons.has('reached_end')) {
      this.play();
      return true;
    } else {
      this.pause();
      return false;
    }
  }

  setReason(reason: PauseReason, active: boolean): void {
    const had = this.reasons.has(reason);
    if (active && !had) {
      this.reasons.add(reason);
      this.emit();
    } else if (!active && had) {
      this.reasons.delete(reason);
      this.emit();
    }
  }

  setLockHover(locked: boolean): void {
    this.lockHover = locked;
    if (locked) {
      this.clearTimer('hoverEnter');
      this.clearTimer('hoverLeave');
      if (this.reasons.delete('hover_pin')) {
        this.emit();
      }
    } else if (this.isPointerOnPin) {
      this.notifyPinHoverStart();
    }
  }

  notifyPinHoverStart(): void {
    this.isPointerOnPin = true;
    if (this.lockHover) return;

    this.clearTimer('hoverLeave');
    if (this.reasons.has('hover_pin')) return;

    this.clearTimer('hoverEnter');
    if (this.hoverDelayMs <= 0) {
      this.reasons.add('hover_pin');
      this.emit();
      return;
    }

    this.hoverEnterTimer = this.timers.setTimeout(() => {
      this.hoverEnterTimer = null;
      if (this.isPointerOnPin && !this.lockHover) {
        this.reasons.add('hover_pin');
        this.emit();
      }
    }, this.hoverDelayMs);
  }

  notifyPinHoverEnd(): void {
    this.isPointerOnPin = false;
    this.clearTimer('hoverEnter');
    if (!this.reasons.has('hover_pin')) return;

    this.clearTimer('hoverLeave');
    if (this.resumeDelayMs <= 0) {
      this.reasons.delete('hover_pin');
      this.emit();
      return;
    }

    this.hoverLeaveTimer = this.timers.setTimeout(() => {
      this.hoverLeaveTimer = null;
      if (!this.isPointerOnPin) {
        this.reasons.delete('hover_pin');
        this.emit();
      }
    }, this.resumeDelayMs);
  }

  notifyManualScroll(customCooldownMs?: number): void {
    // Only engage cooldown if user isn't already manually paused
    if (this.isManuallyPaused()) return;

    const ms = customCooldownMs ?? this.manualCooldownMs;
    const had = this.reasons.has('manual_scroll');
    this.reasons.add('manual_scroll');
    this.clearTimer('manualScroll');
    this.manualScrollTimer = this.timers.setTimeout(() => {
      this.manualScrollTimer = null;
      if (this.reasons.delete('manual_scroll')) {
        this.emit();
      }
    }, ms);

    if (!had) this.emit();
  }

  notifyTouchHoldStart(): void {
    this.clearTimer('touchRelease');
    this.setReason('touch_hold', true);
  }

  notifyTouchHoldEnd(graceMs = 380): void {
    if (!this.reasons.has('touch_hold')) return;
    this.clearTimer('touchRelease');
    if (graceMs <= 0) {
      this.setReason('touch_hold', false);
      return;
    }
    this.touchReleaseTimer = this.timers.setTimeout(() => {
      this.touchReleaseTimer = null;
      this.setReason('touch_hold', false);
    }, graceMs);
  }

  getStatusSummary(
    buffering: BufferingState,
    speedLabel: string,
    speedValue: number,
    direction: 1 | -1,
    i18n?: I18n,
  ): { kind: StatusKind; text: string } {
    const tr = (key: Parameters<I18n['t']>[0], fallback: string) => (i18n ? i18n.t(key) : fallback);

    if (this.reasons.has('manual')) {
      return { kind: 'paused_manual', text: tr('statusPaused', 'Paused') };
    }
    if (this.reasons.has('timer_done')) {
      return { kind: 'ended', text: tr('statusTimerDone', 'Rest timer done') };
    }
    if (this.reasons.has('reached_end') || buffering === 'ended') {
      return { kind: 'ended', text: tr('statusReachedEnd', 'End of feed') };
    }
    if (this.reasons.has('lightbox_open')) {
      return { kind: 'paused_temp', text: tr('statusLightbox', 'Quick Peek') };
    }
    if (this.reasons.has('modal_open')) {
      return { kind: 'paused_temp', text: tr('statusModal', 'Pin open') };
    }
    if (this.reasons.has('input_focus')) {
      return { kind: 'paused_temp', text: tr('statusInput', 'Typing…') };
    }
    if (this.reasons.has('tab_hidden')) {
      return { kind: 'paused_temp', text: tr('statusHidden', 'Tab hidden') };
    }
    if (this.reasons.has('touch_hold')) {
      return { kind: 'paused_temp', text: tr('statusTouchHold', 'Hold freeze') };
    }
    if (this.reasons.has('hover_pin')) {
      return { kind: 'paused_temp', text: tr('statusHover', 'Hover pause') };
    }
    if (this.reasons.has('manual_scroll')) {
      return { kind: 'paused_temp', text: tr('statusManualScroll', 'Manual pause') };
    }
    if (buffering === 'waiting') {
      return { kind: 'buffering', text: tr('statusWaiting', 'Waiting for images…') };
    }
    if (buffering === 'slow') {
      return { kind: 'buffering', text: tr('statusSlowLoading', 'Loading slow…') };
    }
    const dirPrefix = direction === -1 ? tr('statusReversePrefix', 'Reverse') : speedLabel;
    return { kind: 'running', text: `${dirPrefix} · ${Math.round(speedValue)}px/s` };
  }

  dispose(): void {
    this.clearTimer('hoverEnter');
    this.clearTimer('hoverLeave');
    this.clearTimer('manualScroll');
    this.clearTimer('touchRelease');
    this.listeners.clear();
  }

  private clearTimer(kind: 'hoverEnter' | 'hoverLeave' | 'manualScroll' | 'touchRelease'): void {
    if (kind === 'hoverEnter' && this.hoverEnterTimer !== null) {
      this.timers.clearTimeout(this.hoverEnterTimer);
      this.hoverEnterTimer = null;
    } else if (kind === 'hoverLeave' && this.hoverLeaveTimer !== null) {
      this.timers.clearTimeout(this.hoverLeaveTimer);
      this.hoverLeaveTimer = null;
    } else if (kind === 'manualScroll' && this.manualScrollTimer !== null) {
      this.timers.clearTimeout(this.manualScrollTimer);
      this.manualScrollTimer = null;
    } else if (kind === 'touchRelease' && this.touchReleaseTimer !== null) {
      this.timers.clearTimeout(this.touchReleaseTimer);
      this.touchReleaseTimer = null;
    }
  }
}
