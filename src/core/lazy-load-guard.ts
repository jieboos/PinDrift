import { BufferingState, ScrollDirection } from '../types';

export interface CardReadinessSample {
  key: object;
  top: number; // relative to viewport top (px)
  bottom: number; // relative to viewport top (px)
  ready: boolean;
  broken: boolean;
}

export interface FeedSnapshot {
  scrollY: number;
  viewportHeight: number;
  scrollHeight: number;
  cards: CardReadinessSample[];
}

export interface GuardResult {
  state: BufferingState;
  throttleFactor: number; // 0..1
  lookaheadTotal: number;
  lookaheadReady: number;
}

const STUCK_CARD_TIMEOUT_MS = 6000;
const END_OF_FEED_STABLE_MS = 10000;
const BOTTOM_THRESHOLD_PX = 28;

export class LazyLoadGuard {
  private firstUnreadyAt = new WeakMap<object, number>();
  private lastScrollHeight = 0;
  private heightStableSince = 0;
  private lastResult: GuardResult = {
    state: 'ready',
    throttleFactor: 1,
    lookaheadTotal: 0,
    lookaheadReady: 0,
  };

  getLastResult(): GuardResult {
    return this.lastResult;
  }

  reset(): void {
    this.lastScrollHeight = 0;
    this.heightStableSince = 0;
    this.lastResult = {
      state: 'ready',
      throttleFactor: 1,
      lookaheadTotal: 0,
      lookaheadReady: 0,
    };
  }

  evaluate(
    snapshot: FeedSnapshot,
    now: number,
    direction: ScrollDirection,
    isActivelyDrifting: boolean,
  ): GuardResult {
    // When scrolling upwards (reverse drift), we are viewing already-passed content
    if (direction === -1) {
      this.heightStableSince = 0;
      this.lastResult = {
        state: 'ready',
        throttleFactor: 1,
        lookaheadTotal: 0,
        lookaheadReady: 0,
      };
      return this.lastResult;
    }

    const { scrollY, viewportHeight, scrollHeight, cards } = snapshot;
    const remainingBelow = Math.max(0, scrollHeight - (scrollY + viewportHeight));

    // Track scrollHeight growth to detect true end-of-feed
    if (scrollHeight !== this.lastScrollHeight) {
      this.lastScrollHeight = scrollHeight;
      this.heightStableSince = now;
    } else if (this.heightStableSince === 0) {
      this.heightStableSince = now;
    }

    // Look-ahead zone: from slightly inside bottom of viewport down to 1.25 screens below
    const zoneTop = viewportHeight - 120;
    const zoneBottom = viewportHeight * 2.25;

    let total = 0;
    let readyCount = 0;

    for (const card of cards) {
      if (card.bottom < zoneTop || card.top > zoneBottom) continue;
      total++;

      if (card.ready || card.broken) {
        this.firstUnreadyAt.delete(card.key);
        readyCount++;
        continue;
      }

      const firstSeen = this.firstUnreadyAt.get(card.key);
      if (firstSeen === undefined) {
        this.firstUnreadyAt.set(card.key, now);
      } else if (now - firstSeen >= STUCK_CARD_TIMEOUT_MS) {
        // Escape valve: never permanently deadlock on a single slow/stuck card
        readyCount++;
      }
    }

    // 1. True end-of-feed check
    if (
      isActivelyDrifting &&
      remainingBelow <= BOTTOM_THRESHOLD_PX &&
      this.heightStableSince > 0 &&
      now - this.heightStableSince >= END_OF_FEED_STABLE_MS
    ) {
      this.lastResult = {
        state: 'ended',
        throttleFactor: 0,
        lookaheadTotal: total,
        lookaheadReady: readyCount,
      };
      return this.lastResult;
    }

    // 2. Near the bottom with no look-ahead cards yet (infinite scroll fetching next page)
    if (total === 0 && remainingBelow < viewportHeight * 1.1) {
      this.lastResult = {
        state: remainingBelow <= BOTTOM_THRESHOLD_PX ? 'waiting' : 'slow',
        throttleFactor: remainingBelow <= BOTTOM_THRESHOLD_PX ? 0 : 0.35,
        lookaheadTotal: 0,
        lookaheadReady: 0,
      };
      return this.lastResult;
    }

    // 3. Evaluate image readiness ratio in look-ahead window
    if (total > 0) {
      const ratio = readyCount / total;
      if (ratio < 0.35) {
        this.lastResult = {
          state: 'waiting',
          throttleFactor: 0,
          lookaheadTotal: total,
          lookaheadReady: readyCount,
        };
        return this.lastResult;
      }
      if (ratio < 0.7) {
        this.lastResult = {
          state: 'slow',
          throttleFactor: 0.35,
          lookaheadTotal: total,
          lookaheadReady: readyCount,
        };
        return this.lastResult;
      }
    }

    this.lastResult = {
      state: 'ready',
      throttleFactor: 1,
      lookaheadTotal: total,
      lookaheadReady: readyCount,
    };
    return this.lastResult;
  }
}
