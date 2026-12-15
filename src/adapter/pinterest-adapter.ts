import { PinDriftSettings, PinInfo } from '../types';
import { CardReadinessSample, FeedSnapshot } from '../core/lazy-load-guard';
import {
  MODAL_SELECTORS,
  extractPinInfo,
  findPinCardFromTarget,
  isPinDetailRoute,
  isPromotedPinElement,
  queryAllPinCards,
} from './selectors';

const PAGE_STYLE_ID = 'pindrift-host-styles';

const HOST_PAGE_CSS = `
/* ===== Zen Mode (Hide Top Search Header & Left Rail) ===== */
html[data-pindrift-zen="1"] [data-test-id="header"],
html[data-pindrift-zen="1"] [data-test-id="header-background"],
html[data-pindrift-zen="1"] #HeaderContent,
html[data-pindrift-zen="1"] header[role="banner"],
html[data-pindrift-zen="1"] [data-pindrift-header] {
  transform: translateY(-108%) !important;
  opacity: 0 !important;
  pointer-events: none !important;
  transition: transform 0.22s ease, opacity 0.22s ease !important;
}

html[data-pindrift-zen="1"][data-pindrift-zen-peek="1"] [data-test-id="header"],
html[data-pindrift-zen="1"][data-pindrift-zen-peek="1"] [data-test-id="header-background"],
html[data-pindrift-zen="1"][data-pindrift-zen-peek="1"] #HeaderContent,
html[data-pindrift-zen="1"][data-pindrift-zen-peek="1"] header[role="banner"],
html[data-pindrift-zen="1"][data-pindrift-zen-peek="1"] [data-pindrift-header] {
  transform: translateY(0) !important;
  opacity: 1 !important;
  pointer-events: auto !important;
}

html[data-pindrift-zen="1"] [data-test-id="navigation-sidebar"],
html[data-pindrift-zen="1"] [data-test-id="side-nav"],
html[data-pindrift-zen="1"] [data-pindrift-sidebar] {
  display: none !important;
}

html[data-pindrift-zen="1"] [data-pindrift-main] {
  padding-top: 12px !important;
  margin-left: 0 !important;
}

/* ===== Ambient Dark Canvas (Preserves 100% True Image Colors) ===== */
html[data-pindrift-dark="1"],
html[data-pindrift-dark="1"] body {
  background-color: #121215 !important;
  color: #e5e7eb !important;
  color-scheme: dark;
}

html[data-pindrift-dark="1"] [data-test-id="header-background"],
html[data-pindrift-dark="1"] [data-test-id="header"],
html[data-pindrift-dark="1"] #HeaderContent,
html[data-pindrift-dark="1"] [data-test-id="navigation-sidebar"],
html[data-pindrift-dark="1"] [data-test-id="homefeed-feed"],
html[data-pindrift-dark="1"] [data-test-id="search-feed"],
html[data-pindrift-dark="1"] [role="main"],
html[data-pindrift-dark="1"] [data-pindrift-header],
html[data-pindrift-dark="1"] [data-pindrift-sidebar],
html[data-pindrift-dark="1"] [data-pindrift-main],
html[data-pindrift-dark="1"] [data-pindrift-surface] {
  background-color: #121215 !important;
  color: #e5e7eb !important;
  border-color: rgba(255, 255, 255, 0.08) !important;
}

html[data-pindrift-dark="1"] [data-pindrift-pin],
html[data-pindrift-dark="1"] [data-test-id="pin"] {
  background-color: transparent !important;
}

html[data-pindrift-dark="1"] [data-pindrift-card-meta] {
  color: #cbd5e1 !important;
}

/* ===== Clean Cards (Hide Cluttered Titles / Avatars Below Images) ===== */
html[data-pindrift-clean="1"] [data-test-id="pinrep-footer"],
html[data-pindrift-clean="1"] [data-test-id="pinner-attribution"],
html[data-pindrift-clean="1"] [data-test-id="pin-title"],
html[data-pindrift-clean="1"] [data-pindrift-card-meta] {
  display: none !important;
}

/* ===== Hide / Fade Promoted Pins Without Breaking Virtual Masonry ===== */
html[data-pindrift-hide-ads="1"] [data-pindrift-ad-detected="1"] {
  opacity: 0.04 !important;
  pointer-events: none !important;
  filter: grayscale(100%) !important;
  transition: opacity 0.2s ease !important;
}

html[data-pindrift-hide-ads="1"] [data-pindrift-demo="1"] [data-pindrift-ad-detected="1"] {
  display: none !important;
}

/* ===== Media-Only Artist Reference Filters (Never Flip Text/Buttons) ===== */
html[data-pindrift-gray="1"] [data-test-id="pin"] img,
html[data-pindrift-gray="1"] [data-test-id="pin"] video,
html[data-pindrift-gray="1"] [data-test-id="pinWrapper"] img,
html[data-pindrift-gray="1"] [data-test-id="pin-closeup-image"] img,
html[data-pindrift-gray="1"] [data-pindrift-pin] img,
html[data-pindrift-gray="1"] [data-pindrift-pin] video {
  filter: grayscale(100%) contrast(1.03) !important;
}

html[data-pindrift-flip="1"] [data-test-id="pin"] img,
html[data-pindrift-flip="1"] [data-test-id="pin"] video,
html[data-pindrift-flip="1"] [data-test-id="pinWrapper"] img,
html[data-pindrift-flip="1"] [data-test-id="pin-closeup-image"] img,
html[data-pindrift-flip="1"] [data-pindrift-pin] img,
html[data-pindrift-flip="1"] [data-pindrift-pin] video {
  transform: scaleX(-1) !important;
}

/* ===== Soft Bedtime Brightness Veil (Never Breaks position:fixed) ===== */
#pindrift-dim-veil {
  position: fixed;
  inset: 0;
  z-index: 2147483630;
  pointer-events: none;
  background: #08090c;
  opacity: var(--pindrift-dim-opacity, 0);
  transition: opacity 0.2s ease;
}
`;

export interface AdapterCallbacks {
  onModalStateChange(open: boolean): void;
  onRouteChange(pathname: string): void;
}

export class PinterestAdapter {
  private cb: AdapterCallbacks;
  private styleEl: HTMLStyleElement | null = null;
  private veilEl: HTMLDivElement | null = null;
  private observer: MutationObserver | null = null;
  private scanTimer: ReturnType<typeof setTimeout> | null = null;
  private lastModalOpen = false;
  private lastPathname = location.pathname;
  private settings: PinDriftSettings;
  private origPushState: History['pushState'] | null = null;
  private origReplaceState: History['replaceState'] | null = null;
  private zenPeekActive = false;

  constructor(initialSettings: PinDriftSettings, callbacks: AdapterCallbacks) {
    this.settings = initialSettings;
    this.cb = callbacks;
    this.mountHostStyles();
    this.applySettings(initialSettings);
    this.setupSpaListeners();
    this.setupMutationObserver();
    window.addEventListener('pointermove', this.handleTopEdgePeek, { passive: true });
  }

  private mountHostStyles(): void {
    if (!document.getElementById(PAGE_STYLE_ID)) {
      const style = document.createElement('style');
      style.id = PAGE_STYLE_ID;
      style.textContent = HOST_PAGE_CSS;
      (document.head || document.documentElement).appendChild(style);
      this.styleEl = style;
    }
    if (!document.getElementById('pindrift-dim-veil')) {
      const veil = document.createElement('div');
      veil.id = 'pindrift-dim-veil';
      document.documentElement.appendChild(veil);
      this.veilEl = veil;
    }
  }

  applySettings(next: PinDriftSettings): void {
    const zenChanged = next.zenMode !== this.settings.zenMode;
    this.settings = next;

    const root = document.documentElement;
    root.dataset.pindriftZen = next.zenMode ? '1' : '0';
    root.dataset.pindriftDark = next.darkCanvas ? '1' : '0';
    root.dataset.pindriftClean = next.cleanCards ? '1' : '0';
    root.dataset.pindriftHideAds = next.hidePromoted ? '1' : '0';
    root.dataset.pindriftGray = next.grayscale ? '1' : '0';
    root.dataset.pindriftFlip = next.flipHorizontal ? '1' : '0';

    const dimOpacity = Math.max(0, Math.min(0.55, (100 - next.brightness) / 100));
    root.style.setProperty('--pindrift-dim-opacity', dimOpacity.toFixed(3));

    if (!next.zenMode) {
      this.zenPeekActive = false;
      root.dataset.pindriftZenPeek = '0';
    }

    if (zenChanged) {
      // Prompt Pinterest's virtualized masonry to recalculate clean column widths
      setTimeout(() => window.dispatchEvent(new Event('resize')), 180);
    }

    this.scanFeedEnhancements();
  }

  findPinAtEvent(target: EventTarget | null): PinInfo | null {
    const card = findPinCardFromTarget(target);
    if (!card) return null;
    if (this.settings.hidePromoted && card.dataset.pindriftAdDetected === '1') {
      return null;
    }
    return extractPinInfo(card);
  }

  captureFeedSnapshot(): FeedSnapshot {
    const scrollY = window.scrollY || document.documentElement.scrollTop || 0;
    const viewportHeight = window.innerHeight || document.documentElement.clientHeight || 800;
    const scrollHeight = Math.max(
      document.documentElement.scrollHeight,
      document.body ? document.body.scrollHeight : 0,
    );

    const cardEls = queryAllPinCards();
    const cards: CardReadinessSample[] = [];

    for (const el of cardEls) {
      if (this.settings.hidePromoted && el.dataset.pindriftAdDetected === '1') {
        continue;
      }
      const rect = el.getBoundingClientRect();
      if (rect.width === 0 && rect.height === 0) continue;

      const img = el.querySelector<HTMLImageElement>('img');
      let ready = true;
      let broken = false;

      if (el.dataset.pindriftLoading === 'true') {
        ready = false;
      } else if (el.dataset.pindriftBroken === 'true') {
        ready = false;
        broken = true;
      } else if (img) {
        const hasSrc = Boolean(img.currentSrc || img.src);
        if (!hasSrc) {
          ready = false;
        } else if (img.complete) {
          if (img.naturalWidth > 0) {
            ready = true;
          } else {
            ready = false;
            broken = true;
          }
        } else {
          ready = false;
        }
      }

      cards.push({
        key: el,
        top: rect.top,
        bottom: rect.bottom,
        ready,
        broken,
      });
    }

    return { scrollY, viewportHeight, scrollHeight, cards };
  }

  checkModalState(): boolean {
    const onPinRoute = isPinDetailRoute(location.pathname);
    let hasDialog = false;
    for (const sel of MODAL_SELECTORS) {
      const found = document.querySelector<HTMLElement>(sel);
      if (found && found.offsetParent !== null) {
        hasDialog = true;
        break;
      }
    }
    const open = onPinRoute || hasDialog;
    if (open !== this.lastModalOpen) {
      this.lastModalOpen = open;
      this.cb.onModalStateChange(open);
    }
    return open;
  }

  private scanFeedEnhancements(): void {
    const cards = queryAllPinCards();
    for (const card of cards) {
      if (card.dataset.pindriftCheckedAd !== '1') {
        if (isPromotedPinElement(card)) {
          card.dataset.pindriftAdDetected = '1';
        }
        card.dataset.pindriftCheckedAd = '1';
      }

      if (this.settings.calmVideos) {
        const videos = card.querySelectorAll<HTMLVideoElement>('video');
        for (const v of videos) {
          v.muted = true;
          if (!v.paused) {
            try {
              v.pause();
            } catch {
              // ignore
            }
          }
        }
      }
    }
  }

  private setupMutationObserver(): void {
    const scheduleScan = () => {
      if (this.scanTimer !== null) return;
      this.scanTimer = setTimeout(() => {
        this.scanTimer = null;
        this.scanFeedEnhancements();
        this.checkModalState();
      }, 220);
    };

    this.observer = new MutationObserver(scheduleScan);
    if (document.body) {
      this.observer.observe(document.body, { childList: true, subtree: true });
    }
    scheduleScan();
  }

  private setupSpaListeners(): void {
    const checkRoute = () => {
      if (location.pathname !== this.lastPathname) {
        this.lastPathname = location.pathname;
        this.cb.onRouteChange(location.pathname);
      }
      this.checkModalState();
    };

    try {
      this.origPushState = history.pushState.bind(history);
      this.origReplaceState = history.replaceState.bind(history);

      history.pushState = (...args) => {
        this.origPushState?.(...args);
        setTimeout(checkRoute, 40);
      };
      history.replaceState = (...args) => {
        this.origReplaceState?.(...args);
        setTimeout(checkRoute, 40);
      };
    } catch {
      // Some sandboxed environments restrict history patching
    }

    window.addEventListener('popstate', checkRoute);
  }

  private handleTopEdgePeek = (e: PointerEvent): void => {
    if (!this.settings.zenMode || e.pointerType !== 'mouse') return;
    if (!this.zenPeekActive && e.clientY <= 12) {
      this.zenPeekActive = true;
      document.documentElement.dataset.pindriftZenPeek = '1';
    } else if (this.zenPeekActive && e.clientY > 88) {
      this.zenPeekActive = false;
      document.documentElement.dataset.pindriftZenPeek = '0';
    }
  };

  dispose(): void {
    if (this.scanTimer !== null) clearTimeout(this.scanTimer);
    this.observer?.disconnect();
    window.removeEventListener('pointermove', this.handleTopEdgePeek);
    if (this.origPushState) history.pushState = this.origPushState;
    if (this.origReplaceState) history.replaceState = this.origReplaceState;
    this.styleEl?.remove();
    this.veilEl?.remove();
  }
}
