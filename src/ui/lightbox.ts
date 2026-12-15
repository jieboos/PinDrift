import { CompositionGrid, PinInfo } from '../types';
import { I18n, I18nMessages } from '../core/i18n';
import { ICONS } from './icons';

export interface LightboxCallbacks {
  onOpenChange(open: boolean): void;
  onPinToCorner(pin: PinInfo, activeUrl: string, gray: boolean, flip: boolean): void;
  onStash(pin: PinInfo): boolean;
  isStashed(pin: PinInfo): boolean;
  onToast(msg: string): void;
}

const GRID_ORDER: CompositionGrid[] = ['none', 'thirds', 'golden', 'crosshair'];
const GRID_LABEL_KEYS: Record<CompositionGrid, keyof I18nMessages> = {
  none: 'lbGridNone',
  thirds: 'lbGridThirds',
  golden: 'lbGridGolden',
  crosshair: 'lbGridCrosshair',
};

function renderGridSvg(mode: CompositionGrid): string {
  if (mode === 'none') return '';
  if (mode === 'thirds') {
    return `<svg width="100%" height="100%" viewBox="0 0 100 100" preserveAspectRatio="none">
      <line x1="33.33" y1="0" x2="33.33" y2="100" stroke="rgba(255,255,255,0.55)" stroke-width="0.4"/>
      <line x1="66.67" y1="0" x2="66.67" y2="100" stroke="rgba(255,255,255,0.55)" stroke-width="0.4"/>
      <line x1="0" y1="33.33" x2="100" y2="33.33" stroke="rgba(255,255,255,0.55)" stroke-width="0.4"/>
      <line x1="0" y1="66.67" x2="100" y2="66.67" stroke="rgba(255,255,255,0.55)" stroke-width="0.4"/>
    </svg>`;
  }
  if (mode === 'golden') {
    return `<svg width="100%" height="100%" viewBox="0 0 100 100" preserveAspectRatio="none">
      <line x1="38.2" y1="0" x2="38.2" y2="100" stroke="rgba(251,191,36,0.65)" stroke-width="0.45"/>
      <line x1="61.8" y1="0" x2="61.8" y2="100" stroke="rgba(251,191,36,0.65)" stroke-width="0.45"/>
      <line x1="0" y1="38.2" x2="100" y2="38.2" stroke="rgba(251,191,36,0.65)" stroke-width="0.45"/>
      <line x1="0" y1="61.8" x2="100" y2="61.8" stroke="rgba(251,191,36,0.65)" stroke-width="0.45"/>
    </svg>`;
  }
  return `<svg width="100%" height="100%" viewBox="0 0 100 100" preserveAspectRatio="none">
    <line x1="50" y1="0" x2="50" y2="100" stroke="rgba(255,255,255,0.55)" stroke-width="0.4" stroke-dasharray="2 2"/>
    <line x1="0" y1="50" x2="100" y2="50" stroke="rgba(255,255,255,0.55)" stroke-width="0.4" stroke-dasharray="2 2"/>
    <line x1="0" y1="0" x2="100" y2="100" stroke="rgba(255,255,255,0.28)" stroke-width="0.35"/>
    <line x1="100" y1="0" x2="0" y2="100" stroke="rgba(255,255,255,0.28)" stroke-width="0.35"/>
  </svg>`;
}

export class QuickPeekLightbox {
  private rootEl: HTMLDivElement;
  private stageEl: HTMLDivElement;
  private mediaWrap: HTMLDivElement;
  private imgEl: HTMLImageElement;
  private gridEl: HTMLDivElement;
  private hdBadge: HTMLDivElement;
  private closeBtn: HTMLButtonElement;
  private zoomBtn: HTMLButtonElement;
  private grayBtn: HTMLButtonElement;
  private flipBtn: HTMLButtonElement;
  private gridBtn: HTMLButtonElement;
  private pipBtn: HTMLButtonElement;
  private stashBtn: HTMLButtonElement;
  private openPinBtn: HTMLButtonElement;

  private i18n: I18n;
  private cb: LightboxCallbacks;
  private unsubI18n: () => void;
  private openState = false;
  private currentPin: PinInfo | null = null;
  private activeUrl = '';
  private hdKind: 'none' | 'orig' | '736' = 'none';
  private openSession = 0;

  private scale = 1;
  private panX = 0;
  private panY = 0;
  private isPanning = false;
  private panStartX = 0;
  private panStartY = 0;
  private panOriginX = 0;
  private panOriginY = 0;

  private gray = false;
  private flip = false;
  private grid: CompositionGrid = 'none';

  constructor(shadow: ShadowRoot, i18n: I18n, callbacks: LightboxCallbacks) {
    this.i18n = i18n;
    this.cb = callbacks;

    this.rootEl = document.createElement('div');
    this.rootEl.className = 'pd-lightbox';

    this.hdBadge = document.createElement('div');
    this.hdBadge.className = 'pd-lb-hd-badge';

    this.closeBtn = document.createElement('button');
    this.closeBtn.className = 'pd-lb-close';
    this.closeBtn.innerHTML = ICONS.close(18);
    this.closeBtn.addEventListener('click', () => this.close());

    this.stageEl = document.createElement('div');
    this.stageEl.className = 'pd-lb-stage';

    this.mediaWrap = document.createElement('div');
    this.mediaWrap.className = 'pd-lb-media-wrap';

    this.imgEl = document.createElement('img');
    this.imgEl.className = 'pd-lb-img';
    this.imgEl.alt = 'PinDrift Preview';

    this.gridEl = document.createElement('div');
    this.gridEl.className = 'pd-lb-grid-overlay';

    this.mediaWrap.append(this.imgEl, this.gridEl);
    this.stageEl.appendChild(this.mediaWrap);

    const toolbar = document.createElement('div');
    toolbar.className = 'pd-lb-toolbar';

    this.zoomBtn = this.makeBtn('100%', () => this.resetTransform());
    this.grayBtn = this.makeBtn('', () => {
      this.gray = !this.gray;
      this.syncVisuals();
    });
    this.flipBtn = this.makeBtn('', () => {
      this.flip = !this.flip;
      this.syncVisuals();
    });
    this.gridBtn = this.makeBtn('', () => {
      const nextIdx = (GRID_ORDER.indexOf(this.grid) + 1) % GRID_ORDER.length;
      this.grid = GRID_ORDER[nextIdx];
      this.syncVisuals();
    });

    this.pipBtn = this.makeBtn('', () => {
      if (!this.currentPin) return;
      this.cb.onPinToCorner(this.currentPin, this.activeUrl, this.gray, this.flip);
      this.close();
    });

    this.stashBtn = this.makeBtn('', () => {
      if (!this.currentPin) return;
      const added = this.cb.onStash(this.currentPin);
      this.syncStashBtn();
      this.cb.onToast(
        added ? this.i18n.t('toastStashedSingle') : this.i18n.t('toastAlreadyStashed'),
      );
    });

    this.openPinBtn = this.makeBtn('', () => {
      if (this.currentPin?.pinUrl) {
        window.open(this.currentPin.pinUrl, '_blank', 'noopener,noreferrer');
      }
    });

    const sep1 = document.createElement('span');
    sep1.className = 'pd-lb-sep';
    const sep2 = document.createElement('span');
    sep2.className = 'pd-lb-sep';

    toolbar.append(
      this.zoomBtn,
      sep1,
      this.grayBtn,
      this.flipBtn,
      this.gridBtn,
      sep2,
      this.pipBtn,
      this.stashBtn,
      this.openPinBtn,
    );

    this.rootEl.append(this.hdBadge, this.closeBtn, this.stageEl, toolbar);
    shadow.appendChild(this.rootEl);

    this.syncLocalizedLabels();
    this.unsubI18n = this.i18n.subscribe(() => this.syncLocalizedLabels());
    this.bindInteractions();
  }

  private makeBtn(html: string, onClick: () => void): HTMLButtonElement {
    const b = document.createElement('button');
    b.className = 'pd-lb-btn';
    b.innerHTML = html;
    b.addEventListener('click', (e) => {
      e.stopPropagation();
      onClick();
    });
    return b;
  }

  private syncLocalizedLabels(): void {
    this.closeBtn.title = this.i18n.t('lbCloseTitle');
    this.zoomBtn.title = this.i18n.t('lbResetZoomTitle');
    this.grayBtn.innerHTML = `${ICONS.gray(14)} ${this.i18n.t('lbGray')}`;
    this.grayBtn.title = this.i18n.t('lbGrayTitle');
    this.flipBtn.innerHTML = `${ICONS.flip(14)} ${this.i18n.t('lbFlip')}`;
    this.flipBtn.title = this.i18n.t('lbFlipTitle');
    this.gridBtn.title = this.i18n.t('lbGridTitle');
    this.pipBtn.innerHTML = `${ICONS.pip(14)} ${this.i18n.t('lbPip')}`;
    this.pipBtn.title = this.i18n.t('lbPipTitle');
    this.stashBtn.title = this.i18n.t('lbStashTitle');
    this.openPinBtn.innerHTML = `${ICONS.external(14)} ${this.i18n.t('lbOpenPin')}`;
    this.openPinBtn.title = this.i18n.t('lbOpenPinTitle');
    this.renderHdBadge();
    this.syncVisuals();
    this.syncStashBtn();
  }

  private renderHdBadge(): void {
    const base = `<span>${this.i18n.t('lbBadge')}</span>`;
    if (this.hdKind === 'orig') {
      this.hdBadge.innerHTML = `${base}<span class="pd-lb-hd-pill">${this.i18n.t('lbHdOriginal')}</span>`;
    } else if (this.hdKind === '736') {
      this.hdBadge.innerHTML = `${base}<span class="pd-lb-hd-pill">${this.i18n.t('lbHd736')}</span>`;
    } else {
      this.hdBadge.innerHTML = base;
    }
  }

  private bindInteractions(): void {
    this.stageEl.addEventListener('click', (e) => {
      if (e.target === this.stageEl) this.close();
    });

    this.stageEl.addEventListener(
      'wheel',
      (e) => {
        e.preventDefault();
        const factor = e.deltaY < 0 ? 1.14 : 1 / 1.14;
        this.scale = Math.max(0.5, Math.min(4.5, this.scale * factor));
        if (Math.abs(this.scale - 1) < 0.04) {
          this.scale = 1;
          this.panX = 0;
          this.panY = 0;
        }
        this.applyTransform();
      },
      { passive: false },
    );

    this.mediaWrap.addEventListener('dblclick', (e) => {
      e.stopPropagation();
      if (this.scale > 1.1) {
        this.resetTransform();
      } else {
        this.scale = 2;
        this.applyTransform();
      }
    });

    this.mediaWrap.addEventListener('pointerdown', (e) => {
      if (e.button !== 0) return;
      e.stopPropagation();
      this.isPanning = true;
      this.panStartX = e.clientX;
      this.panStartY = e.clientY;
      this.panOriginX = this.panX;
      this.panOriginY = this.panY;
      this.stageEl.classList.add('is-panning');
      this.mediaWrap.setPointerCapture(e.pointerId);
    });

    this.mediaWrap.addEventListener('pointermove', (e) => {
      if (!this.isPanning) return;
      this.panX = this.panOriginX + (e.clientX - this.panStartX);
      this.panY = this.panOriginY + (e.clientY - this.panStartY);
      this.applyTransform();
    });

    const stopPan = () => {
      this.isPanning = false;
      this.stageEl.classList.remove('is-panning');
    };
    this.mediaWrap.addEventListener('pointerup', stopPan);
    this.mediaWrap.addEventListener('pointercancel', stopPan);
  }

  isOpen(): boolean {
    return this.openState;
  }

  getCurrentPin(): PinInfo | null {
    return this.currentPin;
  }

  open(pin: PinInfo, initialGray: boolean, initialFlip: boolean): void {
    this.openSession++;
    const session = this.openSession;

    this.currentPin = pin;
    this.activeUrl = pin.thumbUrl;
    this.hdKind = 'none';
    this.gray = initialGray;
    this.flip = initialFlip;
    this.resetTransform();

    this.imgEl.src = pin.thumbUrl;
    this.openPinBtn.style.display = pin.pinUrl ? 'inline-flex' : 'none';
    this.renderHdBadge();
    this.syncVisuals();
    this.syncStashBtn();

    this.openState = true;
    this.rootEl.classList.add('is-open');
    this.cb.onOpenChange(true);

    void this.upgradeResolution(pin.hiResCandidates, session);
  }

  close(): void {
    if (!this.openState) return;
    this.openState = false;
    this.openSession++;
    this.rootEl.classList.remove('is-open');
    this.cb.onOpenChange(false);
  }

  private async upgradeResolution(candidates: string[], session: number): Promise<void> {
    for (const url of candidates) {
      if (!url || url === this.activeUrl) continue;
      const ok = await this.probeImage(url);
      if (session !== this.openSession || !this.openState) return;
      if (ok) {
        this.activeUrl = url;
        this.imgEl.src = url;
        this.hdKind = url.includes('/originals/') ? 'orig' : '736';
        this.renderHdBadge();
        return;
      }
    }
  }

  private probeImage(url: string): Promise<boolean> {
    return new Promise((resolve) => {
      const probe = new Image();
      const timeout = setTimeout(() => resolve(false), 6000);
      probe.onload = () => {
        clearTimeout(timeout);
        resolve(probe.naturalWidth > 0);
      };
      probe.onerror = () => {
        clearTimeout(timeout);
        resolve(false);
      };
      probe.src = url;
    });
  }

  private resetTransform(): void {
    this.scale = 1;
    this.panX = 0;
    this.panY = 0;
    this.applyTransform();
  }

  private applyTransform(): void {
    this.mediaWrap.style.transform = `translate3d(${this.panX}px, ${this.panY}px, 0) scale(${this.scale})`;
    this.zoomBtn.textContent = `${Math.round(this.scale * 100)}%`;
  }

  private syncVisuals(): void {
    this.imgEl.classList.toggle('is-gray', this.gray);
    this.imgEl.classList.toggle('is-flip', this.flip);
    this.grayBtn.classList.toggle('is-active', this.gray);
    this.flipBtn.classList.toggle('is-active', this.flip);
    this.gridBtn.classList.toggle('is-active', this.grid !== 'none');
    this.gridBtn.innerHTML = `${ICONS.grid(14)} ${this.i18n.t(GRID_LABEL_KEYS[this.grid])}`;
    this.gridEl.innerHTML = renderGridSvg(this.grid);
  }

  private syncStashBtn(): void {
    const saved = this.currentPin ? this.cb.isStashed(this.currentPin) : false;
    this.stashBtn.classList.toggle('is-active', saved);
    this.stashBtn.innerHTML = `${saved ? ICONS.stashFilled(14) : ICONS.stash(14)} ${
      saved ? this.i18n.t('lbStashed') : this.i18n.t('lbStash')
    }`;
  }

  dispose(): void {
    this.unsubI18n();
    this.rootEl.remove();
  }
}
