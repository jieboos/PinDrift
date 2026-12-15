import { PinInfo } from '../types';
import { I18n } from '../core/i18n';
import { ICONS } from './icons';

export interface PipCallbacks {
  onExpandToLightbox(pin: PinInfo, gray: boolean, flip: boolean): void;
}

const OPACITY_LEVELS = [1, 0.78, 0.52];

export class CornerPipWindow {
  private rootEl: HTMLDivElement;
  private barEl: HTMLDivElement;
  private titleEl: HTMLSpanElement;
  private imgEl: HTMLImageElement;
  private grayBtn: HTMLButtonElement;
  private flipBtn: HTMLButtonElement;
  private opacityBtn: HTMLButtonElement;
  private expandBtn: HTMLButtonElement;
  private closeBtn: HTMLButtonElement;
  private resizeEl: HTMLDivElement;

  private i18n: I18n;
  private cb: PipCallbacks;
  private unsubI18n: () => void;
  private pin: PinInfo | null = null;
  private gray = false;
  private flip = false;
  private opacityIdx = 0;

  private left = 20;
  private top = 80;
  private width = 230;
  private height = 290;

  constructor(shadow: ShadowRoot, i18n: I18n, callbacks: PipCallbacks) {
    this.i18n = i18n;
    this.cb = callbacks;

    this.rootEl = document.createElement('div');
    this.rootEl.className = 'pd-pip';

    this.barEl = document.createElement('div');
    this.barEl.className = 'pd-pip-bar';

    this.titleEl = document.createElement('span');
    this.titleEl.className = 'pd-pip-title';

    const actions = document.createElement('div');
    actions.className = 'pd-pip-actions';

    this.grayBtn = this.makeBarBtn(ICONS.gray(13), () => {
      this.gray = !this.gray;
      this.syncVisuals();
    });
    this.flipBtn = this.makeBarBtn(ICONS.flip(13), () => {
      this.flip = !this.flip;
      this.syncVisuals();
    });
    this.opacityBtn = this.makeBarBtn(ICONS.opacity(13), () => {
      this.opacityIdx = (this.opacityIdx + 1) % OPACITY_LEVELS.length;
      this.rootEl.style.opacity = String(OPACITY_LEVELS[this.opacityIdx]);
    });
    this.expandBtn = this.makeBarBtn(ICONS.peek(13), () => {
      if (this.pin) this.cb.onExpandToLightbox(this.pin, this.gray, this.flip);
    });
    this.closeBtn = this.makeBarBtn(ICONS.close(13), () => this.close());

    actions.append(this.grayBtn, this.flipBtn, this.opacityBtn, this.expandBtn, this.closeBtn);
    this.barEl.append(this.titleEl, actions);

    const body = document.createElement('div');
    body.className = 'pd-pip-body';

    this.imgEl = document.createElement('img');
    this.imgEl.className = 'pd-pip-img';
    this.imgEl.alt = 'Corner Reference';

    this.resizeEl = document.createElement('div');
    this.resizeEl.className = 'pd-pip-resize';

    body.append(this.imgEl, this.resizeEl);
    this.rootEl.append(this.barEl, body);
    shadow.appendChild(this.rootEl);

    this.syncLabels();
    this.unsubI18n = this.i18n.subscribe(() => this.syncLabels());
    this.bindDragAndResize();
  }

  private syncLabels(): void {
    this.titleEl.innerHTML = `${ICONS.grip(12)} ${this.i18n.t('pipTitle')}`;
    this.grayBtn.title = this.i18n.t('pipGrayTitle');
    this.flipBtn.title = this.i18n.t('pipFlipTitle');
    this.opacityBtn.title = this.i18n.t('pipOpacityTitle');
    this.expandBtn.title = this.i18n.t('pipExpandTitle');
    this.closeBtn.title = this.i18n.t('pipCloseTitle');
    this.resizeEl.title = this.i18n.t('pipResizeTitle');
  }

  private makeBarBtn(iconHtml: string, onClick: () => void): HTMLButtonElement {
    const b = document.createElement('button');
    b.className = 'pd-icon-btn';
    b.style.width = '22px';
    b.style.height = '22px';
    b.innerHTML = iconHtml;
    b.addEventListener('pointerdown', (e) => e.stopPropagation());
    b.addEventListener('click', (e) => {
      e.stopPropagation();
      onClick();
    });
    return b;
  }

  private bindDragAndResize(): void {
    let dragging = false;
    let startX = 0;
    let startY = 0;
    let originLeft = 0;
    let originTop = 0;

    this.barEl.addEventListener('pointerdown', (e) => {
      dragging = true;
      startX = e.clientX;
      startY = e.clientY;
      originLeft = this.left;
      originTop = this.top;
      this.barEl.setPointerCapture(e.pointerId);
    });

    this.barEl.addEventListener('pointermove', (e) => {
      if (!dragging) return;
      this.left = Math.max(8, Math.min(window.innerWidth - this.width - 8, originLeft + (e.clientX - startX)));
      this.top = Math.max(8, Math.min(window.innerHeight - this.height - 8, originTop + (e.clientY - startY)));
      this.applyBox();
    });

    const endDrag = () => {
      dragging = false;
    };
    this.barEl.addEventListener('pointerup', endDrag);
    this.barEl.addEventListener('pointercancel', endDrag);

    let resizing = false;
    let rStartX = 0;
    let rStartY = 0;
    let rOrigW = 0;
    let rOrigH = 0;

    this.resizeEl.addEventListener('pointerdown', (e) => {
      e.stopPropagation();
      resizing = true;
      rStartX = e.clientX;
      rStartY = e.clientY;
      rOrigW = this.width;
      rOrigH = this.height;
      this.resizeEl.setPointerCapture(e.pointerId);
    });

    this.resizeEl.addEventListener('pointermove', (e) => {
      if (!resizing) return;
      this.width = Math.max(150, Math.min(window.innerWidth - this.left - 12, rOrigW + (e.clientX - rStartX)));
      this.height = Math.max(130, Math.min(window.innerHeight - this.top - 12, rOrigH + (e.clientY - rStartY)));
      this.applyBox();
    });

    const endResize = () => {
      resizing = false;
    };
    this.resizeEl.addEventListener('pointerup', endResize);
    this.resizeEl.addEventListener('pointercancel', endResize);
  }

  show(pin: PinInfo, imgUrl: string, gray: boolean, flip: boolean): void {
    this.pin = pin;
    this.gray = gray;
    this.flip = flip;
    this.opacityIdx = 0;
    this.imgEl.src = imgUrl || pin.thumbUrl;

    this.width = Math.min(240, Math.max(160, Math.round(window.innerWidth * 0.44)));
    this.height = Math.min(300, Math.round(window.innerHeight * 0.42));
    this.left = Math.max(12, Math.min(this.left, window.innerWidth - this.width - 12));
    this.top = Math.max(12, Math.min(this.top, window.innerHeight - this.height - 12));

    this.rootEl.style.opacity = '1';
    this.applyBox();
    this.syncVisuals();
    this.rootEl.classList.add('is-open');
  }

  close(): void {
    this.rootEl.classList.remove('is-open');
  }

  private applyBox(): void {
    this.rootEl.style.left = `${this.left}px`;
    this.rootEl.style.top = `${this.top}px`;
    this.rootEl.style.width = `${this.width}px`;
    this.rootEl.style.height = `${this.height}px`;
  }

  private syncVisuals(): void {
    this.imgEl.classList.toggle('is-gray', this.gray);
    this.imgEl.classList.toggle('is-flip', this.flip);
    this.grayBtn.classList.toggle('is-active', this.gray);
    this.flipBtn.classList.toggle('is-active', this.flip);
  }

  dispose(): void {
    this.unsubI18n();
    this.rootEl.remove();
  }
}
