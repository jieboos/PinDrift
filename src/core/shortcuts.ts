import { ShortcutAction, ShortcutMap } from '../types';

export interface KeyboardEventLike {
  key: string;
  code: string;
  ctrlKey: boolean;
  metaKey: boolean;
  altKey: boolean;
  shiftKey: boolean;
  repeat?: boolean;
  target?: EventTarget | null;
  composedPath?(): EventTarget[];
  preventDefault(): void;
  stopPropagation?(): void;
}

export function isEditableElement(target: EventTarget | null | undefined): boolean {
  if (!target || typeof target !== 'object') return false;
  const el = target as HTMLElement;
  const tag = el.tagName?.toUpperCase();
  if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return true;
  if (el.isContentEditable) return true;
  return false;
}

export function normalizeKeyCombo(e: KeyboardEventLike): string | null {
  const key = e.key;
  if (!key || key === 'Control' || key === 'Shift' || key === 'Alt' || key === 'Meta') {
    return null;
  }

  const parts: string[] = [];
  if (e.ctrlKey) parts.push('Ctrl');
  if (e.metaKey) parts.push('Meta');
  if (e.altKey) parts.push('Alt');

  let base: string;
  if (e.code === 'Space' || key === ' ') {
    base = 'Space';
    if (e.shiftKey) parts.push('Shift');
  } else if (key.startsWith('Arrow')) {
    base = key;
    if (e.shiftKey) parts.push('Shift');
  } else if (/^[a-zA-Z]$/.test(key)) {
    base = key.toUpperCase();
    if (e.shiftKey && (e.ctrlKey || e.altKey || e.metaKey)) {
      parts.push('Shift');
    }
  } else {
    base = key;
  }

  parts.push(base);
  return parts.join('+');
}

export function displayKeyCombo(combo: string, spaceLabel = 'Space'): string {
  return combo
    .replace('Space', spaceLabel)
    .replace('ArrowUp', '↑')
    .replace('ArrowDown', '↓')
    .replace('ArrowLeft', '←')
    .replace('ArrowRight', '→');
}

export class ShortcutManager {
  private map: ShortcutMap;
  private isCapturing = false;
  private onAction: (action: ShortcutAction) => void;
  private isLightboxOpen: () => boolean;
  private onEscape?: () => void;

  constructor(
    map: ShortcutMap,
    onAction: (action: ShortcutAction) => void,
    isLightboxOpen: () => boolean,
    onEscape?: () => void,
  ) {
    this.map = { ...map };
    this.onAction = onAction;
    this.isLightboxOpen = isLightboxOpen;
    this.onEscape = onEscape;
  }

  updateMap(map: ShortcutMap): void {
    this.map = { ...map };
  }

  setCapturing(capturing: boolean): void {
    this.isCapturing = capturing;
  }

  handleKeyDown = (e: KeyboardEventLike): void => {
    if (this.isCapturing) return;

    // Escape closes Lightbox cleanly
    if (e.key === 'Escape' && this.isLightboxOpen()) {
      e.preventDefault();
      this.onEscape?.();
      return;
    }

    // Never hijack typing in inputs / search bars / comments (including inside Shadow DOM)
    const deepTarget = typeof e.composedPath === 'function' ? e.composedPath()[0] : e.target;
    if (
      isEditableElement(deepTarget) ||
      isEditableElement(e.target) ||
      isEditableElement(typeof document !== 'undefined' ? document.activeElement : null)
    ) {
      return;
    }

    // Ignore Ctrl/Cmd system shortcuts (copy/paste/refresh/find) unless explicitly bound
    const combo = normalizeKeyCombo(e);
    if (!combo) return;

    // Built-in ergonomic aliases: Shift+ArrowUp / Shift+ArrowDown always adjust speed
    if (combo === 'Shift+ArrowUp') {
      e.preventDefault();
      this.onAction('faster');
      return;
    }
    if (combo === 'Shift+ArrowDown') {
      e.preventDefault();
      this.onAction('slower');
      return;
    }

    // Avoid key repeat toggling on/off rapidly for non-speed actions
    for (const [action, binding] of Object.entries(this.map) as [ShortcutAction, string][]) {
      if (!binding) continue;
      if (binding.toLowerCase() === combo.toLowerCase()) {
        const allowRepeat = action === 'faster' || action === 'slower';
        if (e.repeat && !allowRepeat) {
          e.preventDefault();
          e.stopPropagation?.();
          return;
        }
        e.preventDefault();
        e.stopPropagation?.();
        this.onAction(action);
        return;
      }
    }
  };

  /**
   * Blink/Chromium triggers Spacebar PageDown on `keypress` (char event) in
   * certain keyboard/IME/automation paths even when `keydown` was prevented.
   * Cancelling `keypress` for bound single-char shortcuts (especially Space)
   * eliminates any unintended PageDown jump.
   */
  handleKeyPress = (e: KeyboardEventLike): void => {
    if (this.isCapturing) return;
    const deepTarget = typeof e.composedPath === 'function' ? e.composedPath()[0] : e.target;
    if (
      isEditableElement(deepTarget) ||
      isEditableElement(e.target) ||
      isEditableElement(typeof document !== 'undefined' ? document.activeElement : null)
    ) {
      return;
    }

    const combo = normalizeKeyCombo(e);
    if (!combo) return;

    for (const binding of Object.values(this.map)) {
      if (binding && binding.toLowerCase() === combo.toLowerCase()) {
        e.preventDefault();
        e.stopPropagation?.();
        return;
      }
    }
  };
}
