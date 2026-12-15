import { DEFAULT_SETTINGS, DEFAULT_SHORTCUTS, PinDriftSettings, StashItem } from '../types';
import { LocaleSetting } from '../core/i18n';

const VALID_LOCALES = new Set<LocaleSetting>(['auto', 'en', 'zh-CN', 'zh-TW', 'ja', 'ko']);

export interface StorageBackend {
  loadSettings(): Promise<PinDriftSettings>;
  saveSettings(settings: PinDriftSettings): Promise<void>;
  loadStash(): Promise<StashItem[]>;
  saveStash(items: StashItem[]): Promise<void>;
}

const SETTINGS_KEY = 'pindrift_settings_v1';
const STASH_KEY = 'pindrift_stash_v1';

declare const GM_getValue: ((key: string, defaultValue?: unknown) => unknown) | undefined;
declare const GM_setValue: ((key: string, value: unknown) => void) | undefined;

interface ChromeStorageArea {
  get(keys: string[], cb: (result: Record<string, unknown>) => void): void;
  set(items: Record<string, unknown>, cb?: () => void): void;
}

interface ChromeLike {
  storage?: {
    sync?: ChromeStorageArea;
    local?: ChromeStorageArea;
  };
  runtime?: {
    lastError?: unknown;
  };
}

function getChrome(): ChromeLike | undefined {
  return (globalThis as unknown as { chrome?: ChromeLike }).chrome;
}

export function mergeSettings(raw: unknown): PinDriftSettings {
  if (!raw || typeof raw !== 'object') {
    return {
      ...DEFAULT_SETTINGS,
      shortcuts: { ...DEFAULT_SHORTCUTS },
    };
  }
  const obj = raw as Partial<PinDriftSettings>;
  const language: LocaleSetting =
    typeof obj.language === 'string' && VALID_LOCALES.has(obj.language as LocaleSetting)
      ? (obj.language as LocaleSetting)
      : DEFAULT_SETTINGS.language;
  return {
    ...DEFAULT_SETTINGS,
    ...obj,
    language,
    speed: clampNumber(obj.speed, 8, 180, DEFAULT_SETTINGS.speed),
    brightness: clampNumber(obj.brightness, 55, 100, DEFAULT_SETTINGS.brightness),
    hoverDelayMs: clampNumber(obj.hoverDelayMs, 0, 1000, DEFAULT_SETTINGS.hoverDelayMs),
    resumeDelayMs: clampNumber(obj.resumeDelayMs, 100, 3000, DEFAULT_SETTINGS.resumeDelayMs),
    manualCooldownMs: clampNumber(obj.manualCooldownMs, 1000, 10000, DEFAULT_SETTINGS.manualCooldownMs),
    dockYRatio: clampNumber(obj.dockYRatio, 0.06, 0.94, DEFAULT_SETTINGS.dockYRatio),
    direction: obj.direction === -1 ? -1 : 1,
    shortcuts: {
      ...DEFAULT_SHORTCUTS,
      ...(obj.shortcuts && typeof obj.shortcuts === 'object' ? obj.shortcuts : {}),
    },
  };
}

function clampNumber(val: unknown, min: number, max: number, fallback: number): number {
  if (typeof val !== 'number' || Number.isNaN(val)) return fallback;
  return Math.max(min, Math.min(max, val));
}

function safeParseJson<T>(raw: unknown): T | null {
  if (typeof raw === 'string') {
    try {
      return JSON.parse(raw) as T;
    } catch {
      return null;
    }
  }
  if (raw && typeof raw === 'object') {
    return raw as T;
  }
  return null;
}

export function createStorageBackend(): StorageBackend {
  const chromeApi = getChrome();
  const hasChromeStorage = Boolean(chromeApi?.storage?.local);
  const hasGM = typeof GM_getValue === 'function' && typeof GM_setValue === 'function';

  async function readRaw(key: string, preferSync: boolean): Promise<unknown> {
    if (hasChromeStorage) {
      const area = preferSync && chromeApi?.storage?.sync
        ? chromeApi.storage.sync
        : chromeApi!.storage!.local!;
      return new Promise((resolve) => {
        try {
          area.get([key], (res) => {
            if (chromeApi?.runtime?.lastError) {
              resolve(readLocalStorage(key));
              return;
            }
            resolve(res?.[key]);
          });
        } catch {
          resolve(readLocalStorage(key));
        }
      });
    }
    if (hasGM) {
      try {
        return GM_getValue!(key, undefined);
      } catch {
        return readLocalStorage(key);
      }
    }
    return readLocalStorage(key);
  }

  async function writeRaw(key: string, value: unknown, preferSync: boolean): Promise<void> {
    if (hasChromeStorage) {
      const area = preferSync && chromeApi?.storage?.sync
        ? chromeApi.storage.sync
        : chromeApi!.storage!.local!;
      await new Promise<void>((resolve) => {
        try {
          area.set({ [key]: value }, () => resolve());
        } catch {
          writeLocalStorage(key, value);
          resolve();
        }
      });
      return;
    }
    if (hasGM) {
      try {
        GM_setValue!(key, value);
        return;
      } catch {
        writeLocalStorage(key, value);
        return;
      }
    }
    writeLocalStorage(key, value);
  }

  return {
    async loadSettings(): Promise<PinDriftSettings> {
      const raw = await readRaw(SETTINGS_KEY, true);
      return mergeSettings(safeParseJson(raw));
    },
    async saveSettings(settings: PinDriftSettings): Promise<void> {
      await writeRaw(SETTINGS_KEY, settings, true);
    },
    async loadStash(): Promise<StashItem[]> {
      const raw = await readRaw(STASH_KEY, false);
      const parsed = safeParseJson<StashItem[]>(raw);
      return Array.isArray(parsed) ? parsed : [];
    },
    async saveStash(items: StashItem[]): Promise<void> {
      await writeRaw(STASH_KEY, items, false);
    },
  };
}

function readLocalStorage(key: string): unknown {
  try {
    const raw = globalThis.localStorage?.getItem(key);
    return raw ? JSON.parse(raw) : undefined;
  } catch {
    return undefined;
  }
}

function writeLocalStorage(key: string, value: unknown): void {
  try {
    globalThis.localStorage?.setItem(key, JSON.stringify(value));
  } catch {
    // Ignore quota or privacy mode errors
  }
}
