interface WakeLockSentinelLike {
  released: boolean;
  release(): Promise<void>;
  addEventListener?(type: 'release', listener: () => void): void;
}

interface NavigatorWakeLock {
  wakeLock?: {
    request(type: 'screen'): Promise<WakeLockSentinelLike>;
  };
}

export class WakeLockManager {
  private sentinel: WakeLockSentinelLike | null = null;
  private wanted = false;
  private enabled = true;
  private onChange?: (active: boolean) => void;

  constructor(enabled: boolean, onChange?: (active: boolean) => void) {
    this.enabled = enabled;
    this.onChange = onChange;
  }

  isSupported(): boolean {
    const nav = globalThis.navigator as NavigatorWakeLock | undefined;
    return Boolean(nav?.wakeLock?.request);
  }

  isActive(): boolean {
    return this.sentinel !== null && !this.sentinel.released;
  }

  setEnabled(enabled: boolean): void {
    this.enabled = enabled;
    if (!enabled) {
      void this.release();
    } else if (this.wanted) {
      void this.acquire();
    }
  }

  setDesired(active: boolean): void {
    this.wanted = active;
    if (active && this.enabled) {
      void this.acquire();
    } else {
      void this.release();
    }
  }

  private async acquire(): Promise<void> {
    if (!this.enabled || !this.wanted || this.isActive()) return;
    if (typeof document !== 'undefined' && document.visibilityState !== 'visible') return;

    const nav = globalThis.navigator as NavigatorWakeLock | undefined;
    if (!nav?.wakeLock?.request) return;

    try {
      const sentinel = await nav.wakeLock.request('screen');
      if (!this.wanted || !this.enabled) {
        await sentinel.release().catch(() => {});
        return;
      }
      this.sentinel = sentinel;
      sentinel.addEventListener?.('release', () => {
        if (this.sentinel === sentinel) {
          this.sentinel = null;
          this.onChange?.(false);
        }
      });
      this.onChange?.(true);
    } catch {
      // Quietly ignore (e.g., low-battery mode or unsupported iframe context)
    }
  }

  async release(): Promise<void> {
    const current = this.sentinel;
    this.sentinel = null;
    if (current && !current.released) {
      try {
        await current.release();
      } catch {
        // Ignore release errors
      }
      this.onChange?.(false);
    }
  }

  dispose(): void {
    this.wanted = false;
    void this.release();
  }
}
