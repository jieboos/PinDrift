import { PinInfo, StashItem } from '../types';

const MAX_STASH_ITEMS = 200;

export class StashStore {
  private items: StashItem[] = [];
  private listeners = new Set<() => void>();
  private persistFn?: (items: StashItem[]) => Promise<void> | void;

  constructor(initial: StashItem[] = [], persistFn?: (items: StashItem[]) => Promise<void> | void) {
    this.items = initial.slice(0, MAX_STASH_ITEMS);
    this.persistFn = persistFn;
  }

  subscribe(fn: () => void): () => void {
    this.listeners.add(fn);
    return () => this.listeners.delete(fn);
  }

  getAll(): StashItem[] {
    return this.items;
  }

  count(): number {
    return this.items.length;
  }

  has(idOrUrl: string): boolean {
    return this.items.some((it) => it.id === idOrUrl || it.pinUrl === idOrUrl || it.thumbUrl === idOrUrl);
  }

  add(pin: PinInfo, now = Date.now()): { added: boolean; item: StashItem } {
    const existing = this.items.find(
      (it) =>
        it.id === pin.id ||
        (pin.pinUrl && it.pinUrl === pin.pinUrl) ||
        it.thumbUrl === pin.thumbUrl,
    );
    if (existing) {
      return { added: false, item: existing };
    }

    const item: StashItem = {
      id: pin.id,
      thumbUrl: pin.thumbUrl,
      hiResUrl: pin.hiResCandidates[0] || pin.thumbUrl,
      pinUrl: pin.pinUrl,
      title: pin.title || 'Pinterest 参考图',
      savedAt: now,
    };

    this.items = [item, ...this.items].slice(0, MAX_STASH_ITEMS);
    this.notify();
    return { added: true, item };
  }

  remove(id: string): boolean {
    const next = this.items.filter((it) => it.id !== id);
    if (next.length === this.items.length) return false;
    this.items = next;
    this.notify();
    return true;
  }

  clear(): void {
    if (this.items.length === 0) return;
    this.items = [];
    this.notify();
  }

  exportMarkdown(): string {
    return this.items
      .map((it, idx) => {
        const label = (it.title || `参考图 ${idx + 1}`).replace(/[\[\]]/g, '');
        const link = it.pinUrl || it.hiResUrl || it.thumbUrl;
        return `- [${label}](${link})`;
      })
      .join('\n');
  }

  exportUrls(): string {
    return this.items.map((it) => it.pinUrl || it.hiResUrl || it.thumbUrl).join('\n');
  }

  private notify(): void {
    void this.persistFn?.(this.items);
    for (const fn of this.listeners) fn();
  }
}
