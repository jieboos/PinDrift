const FADE_WINDOW_SEC = 5;

export class SleepTimer {
  private remainingSec = 0;
  private active = false;
  private completed = false;
  private lastTickMs: number | null = null;
  private onComplete?: () => void;

  constructor(onComplete?: () => void) {
    this.onComplete = onComplete;
  }

  setMinutes(minutes: number): void {
    if (minutes <= 0) {
      this.cancel();
      return;
    }
    this.remainingSec = minutes * 60;
    this.active = true;
    this.completed = false;
    this.lastTickMs = null;
  }

  setSeconds(seconds: number): void {
    if (seconds <= 0) {
      this.cancel();
      return;
    }
    this.remainingSec = seconds;
    this.active = true;
    this.completed = false;
    this.lastTickMs = null;
  }

  cancel(): void {
    this.remainingSec = 0;
    this.active = false;
    this.completed = false;
    this.lastTickMs = null;
  }

  isActive(): boolean {
    return this.active && !this.completed;
  }

  getRemainingSec(): number | null {
    if (!this.active) return null;
    return Math.max(0, Math.ceil(this.remainingSec));
  }

  /**
   * Returns 1.0 normally, gently fades from 1.0 -> 0.0 during the final 5 seconds,
   * and returns 0.0 once elapsed.
   */
  getFadeFactor(): number {
    if (!this.active) return 1;
    if (this.completed || this.remainingSec <= 0) return 0;
    if (this.remainingSec >= FADE_WINDOW_SEC) return 1;
    return Math.max(0, this.remainingSec / FADE_WINDOW_SEC);
  }

  /**
   * Advances countdown only when timer is active and shouldCount is true
   * (e.g., page visible and not manually paused).
   */
  tick(nowMs: number, shouldCount: boolean): void {
    if (!this.active || this.completed) {
      this.lastTickMs = null;
      return;
    }
    if (!shouldCount) {
      this.lastTickMs = null;
      return;
    }
    if (this.lastTickMs === null) {
      this.lastTickMs = nowMs;
      return;
    }
    const dtSec = Math.max(0, Math.min((nowMs - this.lastTickMs) / 1000, 1));
    this.lastTickMs = nowMs;
    this.remainingSec = Math.max(0, this.remainingSec - dtSec);

    if (this.remainingSec <= 0 && !this.completed) {
      this.completed = true;
      this.active = false;
      this.onComplete?.();
    }
  }
}

export function formatCountdown(totalSec: number): string {
  const safe = Math.max(0, Math.ceil(totalSec));
  const m = Math.floor(safe / 60);
  const s = safe % 60;
  return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
}
