import { I18nMessages } from './i18n';

export const MIN_SPEED = 8;
export const MAX_SPEED = 180;
const CURVE_EXPONENT = 2.2;

export type SpeedLabelKey = 'speedUltraSlow' | 'speedStroll' | 'speedBrowse' | 'speedSkim';

export interface SpeedPreset {
  id: string;
  labelKey: SpeedLabelKey;
  label: string;
  speed: number;
}

export const SPEED_PRESETS: SpeedPreset[] = [
  { id: 'ultra-slow', labelKey: 'speedUltraSlow', label: '极慢', speed: 14 },
  { id: 'stroll', labelKey: 'speedStroll', label: '漫步', speed: 28 },
  { id: 'browse', labelKey: 'speedBrowse', label: '浏览', speed: 55 },
  { id: 'skim', labelKey: 'speedSkim', label: '速览', speed: 110 },
];

export function clampSpeed(speed: number): number {
  if (!Number.isFinite(speed)) return 28;
  return Math.round(Math.max(MIN_SPEED, Math.min(MAX_SPEED, speed)));
}

/**
 * Maps slider position t in [0, 1] onto [MIN_SPEED, MAX_SPEED] with
 * higher resolution in the comfortable slow band (8..55 px/s).
 */
export function sliderToSpeed(t: number): number {
  const clamped = Math.max(0, Math.min(1, t));
  const raw = MIN_SPEED + (MAX_SPEED - MIN_SPEED) * Math.pow(clamped, CURVE_EXPONENT);
  return clampSpeed(raw);
}

/**
 * Inverse mapping from speed (px/s) back to slider position t in [0, 1].
 */
export function speedToSlider(speed: number): number {
  const norm = Math.max(0, Math.min(1, (speed - MIN_SPEED) / (MAX_SPEED - MIN_SPEED)));
  return Math.pow(norm, 1 / CURVE_EXPONENT);
}

/**
 * Adjusts speed smoothly by perceptual steps (+/-16% per step, minimum 2 px/s).
 */
export function stepSpeed(currentSpeed: number, deltaSteps: number): number {
  let next = currentSpeed;
  const steps = Math.abs(deltaSteps);
  const sign = deltaSteps >= 0 ? 1 : -1;
  for (let i = 0; i < steps; i++) {
    const delta = Math.max(2, Math.round(next * 0.16));
    next = clampSpeed(next + sign * delta);
  }
  return next;
}

export function describeSpeedKey(speed: number): SpeedLabelKey & keyof I18nMessages {
  if (speed <= 19) return 'speedUltraSlow';
  if (speed <= 40) return 'speedStroll';
  if (speed <= 82) return 'speedBrowse';
  return 'speedSkim';
}

export function describeSpeed(speed: number): string {
  if (speed <= 19) return '极慢';
  if (speed <= 40) return '漫步';
  if (speed <= 82) return '浏览';
  return '速览';
}
