import { PinInfo, StashItem } from '../types';
import { I18n } from '../core/i18n';
import { StashStore } from '../core/stash-store';
import { ICONS } from './icons';

export interface StashDrawerCallbacks {
  onPeek(pin: PinInfo): void;
  onPinToCorner(pin: PinInfo): void;
  onToast(msg: string): void;
}

export class StashDrawer {
  private rootEl: HTMLDivElement;
  private titleEl: HTMLDivElement;
  private closeBtn: HTMLButtonElement;
  private listEl: HTMLDivElement;
  private countBadge: HTMLSpanElement;
  private copyMdBtn: HTMLButtonElement;
  private copyUrlBtn: HTMLButtonElement;
  private clearBtn: HTMLButtonElement;

  private i18n: I18n;
  private store: StashStore;
  private cb: StashDrawerCallbacks;
  private openState = false;
  private unsubStore: () => void;
  private unsubI18n: () => void;

  constructor(shadow: ShadowRoot, i18n: I18n, store: StashStore, callbacks: StashDrawerCallbacks) {
    this.i18n = i18n;
    this.store = store;
    this.cb = callbacks;

    this.rootEl = document.createElement('div');
    this.rootEl.className = 'pd-stash-drawer';

    const head = document.createElement('div');
    head.className = 'pd-drawer-head';

    this.titleEl = document.createElement('div');
    this.titleEl.className = 'pd-drawer-title';
    this.countBadge = document.createElement('span');
    this.countBadge.className = 'pd-dot-tag pd-drawer-count';

    this.closeBtn = document.createElement('button');
    this.closeBtn.className = 'pd-icon-btn';
    this.closeBtn.innerHTML = ICONS.close(16);
    this.closeBtn.addEventListener('click', () => this.close());

    head.append(this.titleEl, this.closeBtn);

    this.listEl = document.createElement('div');
    this.listEl.className = 'pd-drawer-list';

    const foot = document.createElement('div');
    foot.className = 'pd-drawer-foot';

    this.copyMdBtn = document.createElement('button');
    this.copyMdBtn.className = 'pd-foot-btn';
    this.copyMdBtn.addEventListener('click', () =>
      void this.copyText(this.store.exportMarkdown(), this.i18n.t('toastCopiedMd')),
    );

    this.copyUrlBtn = document.createElement('button');
    this.copyUrlBtn.className = 'pd-foot-btn';
    this.copyUrlBtn.addEventListener('click', () =>
      void this.copyText(this.store.exportUrls(), this.i18n.t('toastCopiedUrls')),
    );

    this.clearBtn = document.createElement('button');
    this.clearBtn.className = 'pd-foot-btn';
    this.clearBtn.style.flex = '0 0 auto';
    this.clearBtn.style.padding = '0 9px';
    this.clearBtn.innerHTML = ICONS.trash(13);
    this.clearBtn.addEventListener('click', () => {
      if (this.store.count() === 0) return;
      this.store.clear();
      this.cb.onToast(this.i18n.t('toastStashCleared'));
    });

    foot.append(this.copyMdBtn, this.copyUrlBtn, this.clearBtn);
    this.rootEl.append(head, this.listEl, foot);
    shadow.appendChild(this.rootEl);

    this.unsubStore = this.store.subscribe(() => this.render());
    this.unsubI18n = this.i18n.subscribe(() => this.render());
    this.render();
  }

  isOpen(): boolean {
    return this.openState;
  }

  toggle(): void {
    if (this.openState) this.close();
    else this.open();
  }

  open(): void {
    this.openState = true;
    this.rootEl.classList.add('is-open');
    this.render();
  }

  close(): void {
    this.openState = false;
    this.rootEl.classList.remove('is-open');
  }

  private render(): void {
    const items = this.store.getAll();
    this.titleEl.innerHTML = `${ICONS.stashFilled(14)} ${this.i18n.t('stashTitle')}`;
    this.countBadge.textContent = String(items.length);
    this.titleEl.appendChild(this.countBadge);

    this.closeBtn.title = this.i18n.t('stashCloseTitle');
    this.copyMdBtn.innerHTML = `${ICONS.copy(13)} ${this.i18n.t('stashCopyMd')}`;
    this.copyUrlBtn.innerHTML = `${ICONS.copy(13)} ${this.i18n.t('stashCopyUrls')}`;
    this.clearBtn.title = this.i18n.t('stashClearTitle');

    this.listEl.innerHTML = '';

    if (items.length === 0) {
      const empty = document.createElement('div');
      empty.className = 'pd-drawer-empty';
      empty.innerHTML = this.i18n.t('stashEmptyHtml');
      this.listEl.appendChild(empty);
      return;
    }

    for (const item of items) {
      this.listEl.appendChild(this.createCard(item));
    }
  }

  private createCard(item: StashItem): HTMLElement {
    const card = document.createElement('div');
    card.className = 'pd-stash-card';

    const pinInfo: PinInfo = {
      id: item.id,
      thumbUrl: item.thumbUrl,
      hiResCandidates: [item.hiResUrl, item.thumbUrl],
      pinUrl: item.pinUrl,
      title: item.title,
    };

    const img = document.createElement('img');
    img.src = item.thumbUrl;
    img.alt = item.title;
    img.loading = 'lazy';
    img.addEventListener('click', () => this.cb.onPeek(pinInfo));

    const bar = document.createElement('div');
    bar.className = 'pd-stash-card-bar';

    const pipBtn = this.miniBtn(ICONS.pip(12), this.i18n.t('stashPinCornerTitle'), () =>
      this.cb.onPinToCorner(pinInfo),
    );
    const extBtn = this.miniBtn(ICONS.external(12), this.i18n.t('stashOpenPinTitle'), () => {
      if (item.pinUrl) window.open(item.pinUrl, '_blank', 'noopener,noreferrer');
    });
    const delBtn = this.miniBtn(ICONS.trash(12), this.i18n.t('stashRemoveTitle'), () =>
      this.store.remove(item.id),
    );

    bar.append(pipBtn, extBtn, delBtn);
    card.append(img, bar);
    return card;
  }

  private miniBtn(html: string, title: string, onClick: () => void): HTMLButtonElement {
    const b = document.createElement('button');
    b.className = 'pd-stash-mini-btn';
    b.innerHTML = html;
    b.title = title;
    b.addEventListener('click', (e) => {
      e.stopPropagation();
      onClick();
    });
    return b;
  }

  private async copyText(text: string, okMsg: string): Promise<void> {
    if (!text) {
      this.cb.onToast(this.i18n.t('toastStashEmpty'));
      return;
    }
    try {
      await navigator.clipboard.writeText(text);
      this.cb.onToast(okMsg);
    } catch {
      const ta = document.createElement('textarea');
      ta.value = text;
      ta.style.position = 'fixed';
      ta.style.opacity = '0';
      document.body.appendChild(ta);
      ta.select();
      document.execCommand('copy');
      ta.remove();
      this.cb.onToast(okMsg);
    }
  }

  dispose(): void {
    this.unsubStore();
    this.unsubI18n();
    this.rootEl.remove();
  }
}
