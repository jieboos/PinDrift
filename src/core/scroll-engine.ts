import { BufferingState, ScrollDirection } from '../types';
import { clampSpeed } from './speed';

export interface ScrollHost {
  getScrollY(): number;
  getViewportHeight(): number;
  getScrollHeight(): number;
  scrollBy(dy: number): void;
  now(): number;
  requestFrame(cb: (ts: number) => void): number;
  cancelFrame(id: number): void;
}

export function createBrowserScrollHost(): ScrollHost {
  return {
    getScrollY: () => window.scrollY || document.documentElement.scrollTop || 0,
    getViewportHeight: () => window.innerHeight || document.documentElement.clientHeight || 800,
    getScrollHeight: () =>
      Math.max(
        document.documentElement.scrollHeight,
        document.body ? document.body.scrollHeight : 0,
      ),
    scrollBy: (dy: number) => {
      window.scrollBy({ top: dy, left: 0, behavior: 'instant' as ScrollBehavior });
    },
    now: () => performance.now(),
    requestFrame: (cb) => window.requestAnimationFrame(cb),
    cancelFrame: (id) => window.cancelAnimationFrame(id),
  };
}

export interface ScrollEngineCallbacks {
  getDesiredSpeed(): number; // >= 0 (already multiplied by pause, throttle, sleep fade)
  getDirection(): ScrollDirection;
  onTick?(currentSpeed: number, now: number): void;
  onTopReached?(): void;
  onRewindComplete?(): void;
}

interface RewindAnim {
  startY: number;
  targetY: number;
  startTime: number;
  durationMs: number;
  lastAppliedY: number;
}

const MAX_DT_SEC = 0.05;
const ACCEL_TAU = 0.14; // ~420ms silky start
const DECEL_TAU = 0.085; // ~255ms smooth stop
const STOP_EPSILON = 0.12;

export class ScrollEngine {
  private host: ScrollHost;
  private cb: ScrollEngineCallbacks;
  private rafId: number | null = null;
  private lastFrameTime: number | null = null;
  private currentSpeed = 0; // px/s (always >= 0)
  private pixelCarry = 0;
  private lastProgrammaticTime = -Infinity;
  private lastProgrammaticScrollY = 0;
  private rewindAnim: RewindAnim | null = null;
  private runningLoop = false;

  constructor(callbacks: ScrollEngineCallbacks, host?: ScrollHost) {
    this.cb = callbacks;
    this.host = host ?? createBrowserScrollHost();
    this.lastProgrammaticScrollY = this.host.getScrollY();
  }

  getCurrentSpeed(): number {
    return this.currentSpeed;
  }

  isRewinding(): boolean {
    return this.rewindAnim !== null;
  }

  /**
   * Wake up the rAF loop whenever desired speed or rewind state changes.
   * When completely stopped (desired === 0 && currentSpeed === 0), the loop
   * goes idle to consume zero CPU/battery.
   */
  wake(): void {
    if (this.runningLoop) return;
    this.runningLoop = true;
    this.lastFrameTime = null;
    this.rafId = this.host.requestFrame(this.handleFrame);
  }

  stopImmediate(): void {
    this.currentSpeed = 0;
    this.pixelCarry = 0;
    this.rewindAnim = null;
    this.sleepLoop();
  }

  /**
   * Smoothly scrolls upward by `viewportFraction` of the viewport height so the
   * user can re-inspect a pin that just drifted out of sight.
   */
  rewind(viewportFraction = 0.65, durationMs = 420): void {
    const startY = this.host.getScrollY();
    const distance = Math.round(this.host.getViewportHeight() * viewportFraction);
    const targetY = Math.max(0, startY - distance);
    if (Math.abs(startY - targetY) < 2) {
      this.cb.onRewindComplete?.();
      return;
    }
    this.currentSpeed = 0;
    this.pixelCarry = 0;
    this.rewindAnim = {
      startY,
      targetY,
      startTime: this.host.now(),
      durationMs,
      lastAppliedY: startY,
    };
    this.wake();
  }

  /**
   * Helps external scroll listeners distinguish our programmatic scroll ticks
   * from real user scrollbar drags or momentum scrolling.
   */
  isLikelyProgrammaticScroll(): boolean {
    const dt = this.host.now() - this.lastProgrammaticTime;
    if (dt <= 75) {
      const diff = Math.abs(this.host.getScrollY() - this.lastProgrammaticScrollY);
      if (diff <= 4) return true;
    }
    return false;
  }

  /**
   * Public deterministic step method (also used by rAF and unit tests).
   */
  step(now: number): void {
    if (this.lastFrameTime === null) {
      this.lastFrameTime = now;
      return;
    }
    const rawDt = (now - this.lastFrameTime) / 1000;
    this.lastFrameTime = now;
    if (rawDt <= 0) return;
    const dt = Math.min(rawDt, MAX_DT_SEC);

    // 1. Rewind animation has priority over normal drift
    if (this.rewindAnim) {
      const anim = this.rewindAnim;
      const elapsed = now - anim.startTime;
      const t = Math.max(0, Math.min(1, elapsed / anim.durationMs));
      // Ease-out cubic
      const eased = 1 - Math.pow(1 - t, 3);
      const desiredY = anim.startY + (anim.targetY - anim.startY) * eased;
      const delta = Math.round(desiredY - this.host.getScrollY());
      if (delta !== 0) {
        this.applyScroll(delta, now);
      }
      if (t >= 1) {
        this.rewindAnim = null;
        this.cb.onRewindComplete?.();
      }
      this.cb.onTick?.(0, now);
      return;
    }

    // 2. Exponential velocity easing
    const desired = Math.max(0, this.cb.getDesiredSpeed());
    const tau = desired >= this.currentSpeed ? ACCEL_TAU : DECEL_TAU;
    const alpha = 1 - Math.exp(-dt / tau);
    this.currentSpeed += (desired - this.currentSpeed) * alpha;

    if (desired === 0 && this.currentSpeed < STOP_EPSILON) {
      this.currentSpeed = 0;
      this.pixelCarry = 0;
      this.cb.onTick?.(0, now);
      this.sleepLoop();
      return;
    }

    // 3. Sub-pixel accumulation -> exact integer pixel output
    const direction = this.cb.getDirection();
    this.pixelCarry += this.currentSpeed * dt * direction;
    const wholePixels = Math.trunc(this.pixelCarry);

    if (wholePixels !== 0) {
      this.pixelCarry -= wholePixels;
      const beforeY = this.host.getScrollY();

      // If drifting upward and already at top, stop cleanly
      if (wholePixels < 0 && beforeY <= 0) {
        this.pixelCarry = 0;
        this.currentSpeed = 0;
        this.cb.onTopReached?.();
      } else {
        this.applyScroll(wholePixels, now);
      }
    }

    this.cb.onTick?.(this.currentSpeed, now);
  }

  dispose(): void {
    this.stopImmediate();
  }

  private applyScroll(dy: number, now: number): void {
    this.lastProgrammaticTime = now;
    this.host.scrollBy(dy);
    this.lastProgrammaticScrollY = this.host.getScrollY();
  }

  private handleFrame = (ts: number): void => {
    if (!this.runningLoop) return;
    this.step(ts);
    if (this.runningLoop) {
      this.rafId = this.host.requestFrame(this.handleFrame);
    }
  };

  private sleepLoop(): void {
    this.runningLoop = false;
    this.lastFrameTime = null;
    if (this.rafId !== null) {
      this.host.cancelFrame(this.rafId);
      this.rafId = null;
    }
  }
}

export function computeEffectiveTargetSpeed(
  baseSpeed: number,
  canDrift: boolean,
  throttleFactor: number,
  sleepFadeFactor: number,
  bufferingState: BufferingState,
): number {
  if (!canDrift || bufferingState === 'ended') return 0;
  const clampedBase = clampSpeed(baseSpeed);
  const mult = Math.max(0, Math.min(1, throttleFactor)) * Math.max(0, Math.min(1, sleepFadeFactor));
  return clampedBase * mult;
}
