import { PinInfo } from '../types';
import { I18n } from '../core/i18n';
import { ICONS } from './icons';

export interface CardOverlayCallbacks {
  onPeek(pin: PinInfo): void;
  onStash(pin: PinInfo): void;
  isStashed(pin: PinInfo): boolean;
  onOverlayHoverChange(hovering: boolean): void;
}

export class CardHoverOverlay {
  private el: HTMLDivElement;
  private peekBtn: HTMLButtonElement;
  private stashBtn: HTMLButtonElement;
  private cb: CardOverlayCallbacks;
  private i18n: I18n;
  private currentPin: PinInfo | null = null;
  private hoveringOverlay = false;
  private unsubI18n: () => void;

  constructor(shadow: ShadowRoot, i18n: I18n, callbacks: CardOverlayCallbacks) {
    this.i18n = i18n;
    this.cb = callbacks;

    this.el = document.createElement('div');
    this.el.className = 'pd-card-actions';

    this.peekBtn = document.createElement('button');
    this.peekBtn.className = 'pd-card-act-btn';
    this.peekBtn.innerHTML = ICONS.peek(14);
    this.peekBtn.addEventListener('click', (e) => {
      e.preventDefault();
      e.stopPropagation();
      if (this.currentPin) this.cb.onPeek(this.currentPin);
    });

    this.stashBtn = document.createElement('button');
    this.stashBtn.className = 'pd-card-act-btn';
    this.stashBtn.innerHTML = ICONS.stash(14);
    this.stashBtn.addEventListener('click', (e) => {
      e.preventDefault();
      e.stopPropagation();
      if (this.currentPin) {
        this.cb.onStash(this.currentPin);
        this.syncStashIcon();
      }
    });

    this.el.append(this.peekBtn, this.stashBtn);
    shadow.appendChild(this.el);

    this.syncLabels();
    this.unsubI18n = this.i18n.subscribe(() => this.syncLabels());

    this.el.addEventListener('pointerenter', () => {
      this.hoveringOverlay = true;
      this.cb.onOverlayHoverChange(true);
    });
    this.el.addEventListener('pointerleave', () => {
      this.hoveringOverlay = false;
      this.cb.onOverlayHoverChange(false);
    });
  }

  private syncLabels(): void {
    this.peekBtn.title = this.i18n.t('overlayPeekTitle');
    this.stashBtn.title = this.i18n.t('overlayStashTitle');
  }

  isHovering(): boolean {
    return this.hoveringOverlay;
  }

  showForPin(pin: PinInfo): void {
    if (!pin.element) return;
    const rect = pin.element.getBoundingClientRect();
    if (rect.width < 60 || rect.height < 60 || rect.bottom < 0 || rect.top > window.innerHeight) {
      this.hide();
      return;
    }

    this.currentPin = pin;
    this.syncStashIcon();

    const left = Math.max(8, Math.min(window.innerWidth - 84, rect.left + 8));
    const top = Math.max(8, Math.min(window.innerHeight - 48, rect.top + 8));
    this.el.style.left = `${Math.round(left)}px`;
    this.el.style.top = `${Math.round(top)}px`;
    this.el.classList.add('is-visible');
  }

  reposition(): void {
    if (!this.currentPin?.element || !this.el.classList.contains('is-visible')) return;
    const rect = this.currentPin.element.getBoundingClientRect();
    if (rect.bottom < 16 || rect.top > window.innerHeight - 16) {
      this.hide();
      return;
    }
    const left = Math.max(8, Math.min(window.innerWidth - 84, rect.left + 8));
    const top = Math.max(8, Math.min(window.innerHeight - 48, rect.top + 8));
    this.el.style.left = `${Math.round(left)}px`;
    this.el.style.top = `${Math.round(top)}px`;
  }

  hide(): void {
    this.currentPin = null;
    this.el.classList.remove('is-visible');
  }

  syncStashIcon(): void {
    if (!this.currentPin) return;
    const saved = this.cb.isStashed(this.currentPin);
    this.stashBtn.classList.toggle('is-stashed', saved);
    this.stashBtn.innerHTML = saved ? ICONS.stashFilled(14) : ICONS.stash(14);
  }

  dispose(): void {
    this.unsubI18n();
    this.el.remove();
  }
}
