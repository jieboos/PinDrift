import { PinInfo } from '../types';

export const PIN_CARD_SELECTOR = [
  '[data-pindrift-pin]',
  '[data-test-id="pin"]',
  '[data-test-id="pinWrapper"]',
].join(', ');

export const MODAL_SELECTORS = [
  '[data-pindrift-modal="open"]',
  '[role="dialog"][aria-modal="true"]',
  '[data-test-id="closeup-container"]',
  '[data-test-id="pin-closeup-image"]',
];

const PROMOTED_TEXT_RE = /^(promoted(\s+by)?|sponsored|ad|推广|赞助|广告)\b/i;

/**
 * Upgrades Pinterest thumbnail URLs (/236x/, /474x/, /564x/) to higher-resolution
 * candidates (/originals/ and /736x/) while always keeping the original src as fallback.
 */
export function buildHiResCandidates(src: string, explicitHiRes?: string | null): string[] {
  const candidates: string[] = [];
  if (explicitHiRes && explicitHiRes !== src) {
    candidates.push(explicitHiRes);
  }

  if (src && /pinimg\.com\/(170x|236x|474x|564x)\//i.test(src)) {
    const orig = src.replace(/\/(170x|236x|474x|564x)\//i, '/originals/');
    const x736 = src.replace(/\/(170x|236x|474x|564x)\//i, '/736x/');
    candidates.push(orig, x736);
  }

  if (src && !candidates.includes(src)) {
    candidates.push(src);
  }
  return candidates;
}

export function findPinCardFromTarget(target: EventTarget | null): HTMLElement | null {
  if (!target || !(target instanceof Element)) return null;
  const matched = target.closest(PIN_CARD_SELECTOR);
  if (matched instanceof HTMLElement) return matched;

  // Resilient fallback if Pinterest changes data-test-id: a listitem containing a pin link & image
  const listItem = target.closest('[role="listitem"], [data-grid-item="true"]');
  if (
    listItem instanceof HTMLElement &&
    listItem.querySelector('img') &&
    listItem.querySelector('a[href*="/pin/"]')
  ) {
    return listItem;
  }
  return null;
}

export function queryAllPinCards(root: Document | HTMLElement = document): HTMLElement[] {
  const primary = Array.from(root.querySelectorAll<HTMLElement>(PIN_CARD_SELECTOR));
  if (primary.length > 0) {
    // Deduplicate nested wrappers (e.g. pinWrapper containing pin)
    return primary.filter((el) => !el.parentElement?.closest(PIN_CARD_SELECTOR));
  }

  // Fallback selector chain
  return Array.from(root.querySelectorAll<HTMLElement>('[data-grid-item="true"], [role="listitem"]')).filter(
    (el) => Boolean(el.querySelector('img') && el.querySelector('a[href*="/pin/"]')),
  );
}

export function isPromotedPinElement(el: HTMLElement): boolean {
  if (el.dataset.pindriftPromoted === 'true') return true;
  if (
    el.querySelector(
      '[data-test-id*="promoted"], [data-test-id*="ad-badge"], [aria-label*="Promoted"], [aria-label*="推广"]',
    )
  ) {
    return true;
  }

  // Inspect small metadata spans/divs strictly to avoid matching artwork titles
  const shortNodes = el.querySelectorAll('span, div, a');
  let checked = 0;
  for (const node of shortNodes) {
    if (checked > 18) break;
    if (node.children.length > 0) continue;
    const text = node.textContent?.trim();
    if (!text || text.length > 36) continue;
    checked++;
    if (PROMOTED_TEXT_RE.test(text)) {
      return true;
    }
  }
  return false;
}

export function extractPinInfo(cardEl: HTMLElement): PinInfo | null {
  const img = cardEl.querySelector<HTMLImageElement>('img');
  if (!img) return null;

  const thumbUrl = img.currentSrc || img.src || img.getAttribute('data-src') || '';
  if (!thumbUrl) return null;

  const link = cardEl.querySelector<HTMLAnchorElement>('a[href*="/pin/"]');
  const pinUrl = link?.href || cardEl.dataset.pindriftUrl || '';
  const idMatch = pinUrl.match(/\/pin\/([^/?#]+)/);
  const id =
    cardEl.dataset.pindriftId ||
    cardEl.getAttribute('data-pin-id') ||
    idMatch?.[1] ||
    thumbUrl;

  const explicitHiRes = img.dataset.pindriftHires || cardEl.dataset.pindriftHires;
  const title =
    cardEl.dataset.pindriftTitle ||
    img.alt?.trim() ||
    link?.getAttribute('aria-label')?.trim() ||
    'Pinterest 参考图';

  return {
    id,
    thumbUrl,
    hiResCandidates: buildHiResCandidates(thumbUrl, explicitHiRes),
    pinUrl,
    title,
    element: cardEl,
  };
}

export function isPinDetailRoute(pathname: string): boolean {
  return /^\/pin\/[^/]+/.test(pathname);
}
