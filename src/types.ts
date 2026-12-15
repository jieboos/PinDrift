import { LocaleSetting } from './core/i18n';

export type PauseReason =
  | 'manual'
  | 'tab_hidden'
  | 'modal_open'
  | 'input_focus'
  | 'lightbox_open'
  | 'hover_pin'
  | 'manual_scroll'
  | 'touch_hold'
  | 'timer_done'
  | 'reached_end';

export type ScrollDirection = 1 | -1;

export type CapsuleMode = 'mini' | 'expanded' | 'edge';

export type DockEdge = 'left' | 'right';

export type CompositionGrid = 'none' | 'thirds' | 'golden' | 'crosshair';

export type BufferingState = 'ready' | 'slow' | 'waiting' | 'ended';

export type ShortcutAction =
  | 'toggle'
  | 'slower'
  | 'faster'
  | 'rewind'
  | 'peek'
  | 'stash'
  | 'zen'
  | 'dark'
  | 'gray'
  | 'flip'
  | 'lockHover';

export type ShortcutMap = Record<ShortcutAction, string>;

export interface PinDriftSettings {
  language: LocaleSetting;
  speed: number;
  direction: ScrollDirection;
  zenMode: boolean;
  darkCanvas: boolean;
  brightness: number; // 55..100 (%)
  cleanCards: boolean;
  hidePromoted: boolean;
  calmVideos: boolean;
  grayscale: boolean;
  flipHorizontal: boolean;
  lockHover: boolean;
  hoverDelayMs: number;
  resumeDelayMs: number;
  manualCooldownMs: number;
  touchHoldEnabled: boolean;
  wakeLockEnabled: boolean;
  sleepMinutes: number; // 0 = off, 15, 30, 45, 60
  autoResumeOnLoad: boolean;
  lastWasPlaying: boolean;
  capsuleMode: CapsuleMode;
  dockEdge: DockEdge;
  dockYRatio: number; // 0.08..0.92
  shortcuts: ShortcutMap;
}

export interface PinInfo {
  id: string;
  thumbUrl: string;
  hiResCandidates: string[];
  pinUrl: string;
  title: string;
  element?: HTMLElement;
}

export interface StashItem {
  id: string;
  thumbUrl: string;
  hiResUrl: string;
  pinUrl: string;
  title: string;
  savedAt: number;
}

export type StatusKind =
  | 'running'
  | 'buffering'
  | 'paused_temp'
  | 'paused_manual'
  | 'ended';

export interface EngineSnapshot {
  isDrifting: boolean;
  isManuallyPaused: boolean;
  currentSpeed: number;
  targetSpeed: number;
  effectiveTargetSpeed: number;
  direction: ScrollDirection;
  pauseReasons: PauseReason[];
  bufferingState: BufferingState;
  throttleFactor: number;
  sleepRemainingSec: number | null;
  wakeLockActive: boolean;
  statusKind: StatusKind;
  statusText: string;
}

export const DEFAULT_SHORTCUTS: ShortcutMap = {
  toggle: 'Space',
  slower: '[',
  faster: ']',
  rewind: 'R',
  peek: 'Q',
  stash: 'S',
  zen: 'Z',
  dark: 'D',
  gray: 'G',
  flip: 'H',
  lockHover: 'L',
};

export const DEFAULT_SETTINGS: PinDriftSettings = {
  language: 'auto',
  speed: 28,
  direction: 1,
  zenMode: false,
  darkCanvas: false,
  brightness: 100,
  cleanCards: false,
  hidePromoted: true,
  calmVideos: false,
  grayscale: false,
  flipHorizontal: false,
  lockHover: false,
  hoverDelayMs: 200,
  resumeDelayMs: 800,
  manualCooldownMs: 4000,
  touchHoldEnabled: true,
  wakeLockEnabled: true,
  sleepMinutes: 0,
  autoResumeOnLoad: false,
  lastWasPlaying: false,
  capsuleMode: 'mini',
  dockEdge: 'right',
  dockYRatio: 0.72,
  shortcuts: { ...DEFAULT_SHORTCUTS },
};
