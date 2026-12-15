export const SHADOW_STYLES = `
:host {
  all: initial;
  font-family: -apple-system, BlinkMacSystemFont, "SF Pro Text", "Segoe UI", "PingFang SC", "Hiragino Sans GB", "Microsoft YaHei", sans-serif;
  color: #f3f4f6;
  --pd-bg: rgba(20, 21, 26, 0.88);
  --pd-bg-solid: #16171c;
  --pd-surface: rgba(255, 255, 255, 0.07);
  --pd-surface-hover: rgba(255, 255, 255, 0.13);
  --pd-border: rgba(255, 255, 255, 0.11);
  --pd-text: #f3f4f6;
  --pd-muted: #9ca3af;
  --pd-accent: #f0655c;
  --pd-accent-soft: rgba(240, 101, 92, 0.18);
  --pd-green: #4ade80;
  --pd-amber: #fbbf24;
  --pd-shadow: 0 12px 34px rgba(0, 0, 0, 0.42), 0 2px 8px rgba(0, 0, 0, 0.28);
  --pd-radius: 16px;
}

*, *::before, *::after {
  box-sizing: border-box;
  -webkit-tap-highlight-color: transparent;
}

button, input {
  font-family: inherit;
  color: inherit;
}

button {
  cursor: pointer;
  border: none;
  background: transparent;
  padding: 0;
  display: inline-flex;
  align-items: center;
  justify-content: center;
}

/* ============ Capsule Container ============ */
.pd-capsule-wrap {
  position: fixed;
  z-index: 2147483640;
  user-select: none;
  touch-action: none;
  transition: opacity 0.28s ease, transform 0.22s cubic-bezier(0.22, 1, 0.36, 1);
}

.pd-capsule-wrap.is-dimmed {
  opacity: 0.42;
}

.pd-capsule-wrap:hover,
.pd-capsule-wrap:focus-within {
  opacity: 1 !important;
}

.pd-capsule-wrap.is-dragging {
  transition: none !important;
  opacity: 1 !important;
}

/* Edge-hidden 6px peek strip */
.pd-edge-strip {
  width: 10px;
  height: 60px;
  border-radius: 999px;
  background: var(--pd-bg);
  border: 1px solid var(--pd-border);
  backdrop-filter: blur(14px);
  -webkit-backdrop-filter: blur(14px);
  box-shadow: var(--pd-shadow);
  display: flex;
  align-items: center;
  justify-content: center;
  transition: width 0.18s ease, background 0.18s ease;
}

.pd-edge-strip:hover {
  width: 16px;
  background: rgba(28, 29, 36, 0.96);
}

.pd-edge-bar {
  width: 3px;
  height: 26px;
  border-radius: 3px;
  background: var(--pd-muted);
  transition: background 0.2s ease;
}

.pd-edge-strip[data-status="running"] .pd-edge-bar {
  background: var(--pd-green);
  box-shadow: 0 0 8px rgba(74, 222, 128, 0.65);
}

.pd-edge-strip[data-status="buffering"] .pd-edge-bar {
  background: var(--pd-amber);
  animation: pd-pulse 1.2s ease-in-out infinite;
}

/* Mini pill */
.pd-mini {
  display: flex;
  align-items: center;
  gap: 6px;
  height: 40px;
  padding: 4px 10px 4px 6px;
  border-radius: 999px;
  background: var(--pd-bg);
  border: 1px solid var(--pd-border);
  backdrop-filter: blur(18px) saturate(160%);
  -webkit-backdrop-filter: blur(18px) saturate(160%);
  box-shadow: var(--pd-shadow);
}

.pd-play-btn {
  width: 28px;
  height: 28px;
  border-radius: 999px;
  background: var(--pd-accent);
  color: #fff;
  flex-shrink: 0;
  transition: transform 0.14s ease, filter 0.14s ease;
}

.pd-play-btn:hover {
  filter: brightness(1.08);
  transform: scale(1.04);
}

.pd-play-btn:active {
  transform: scale(0.95);
}

.pd-play-btn.is-running {
  background: rgba(255, 255, 255, 0.14);
  color: #fff;
}

.pd-status-dot {
  width: 7px;
  height: 7px;
  border-radius: 50%;
  background: #6b7280;
  flex-shrink: 0;
  transition: background 0.2s ease, box-shadow 0.2s ease;
}

.pd-status-dot[data-status="running"] {
  background: var(--pd-green);
  box-shadow: 0 0 8px rgba(74, 222, 128, 0.65);
}

.pd-status-dot[data-status="buffering"] {
  background: var(--pd-amber);
  animation: pd-pulse 1.1s ease-in-out infinite;
}

.pd-status-dot[data-status="paused_temp"] {
  background: #60a5fa;
}

.pd-status-dot[data-status="ended"] {
  background: var(--pd-accent);
}

@keyframes pd-pulse {
  0%, 100% { opacity: 1; transform: scale(1); }
  50% { opacity: 0.4; transform: scale(0.8); }
}

.pd-mini-label {
  font-size: 12px;
  font-weight: 500;
  color: var(--pd-text);
  white-space: nowrap;
  cursor: pointer;
  padding: 2px 2px;
  display: inline-flex;
  align-items: center;
  gap: 5px;
}

.pd-mini-badges {
  display: inline-flex;
  align-items: center;
  gap: 3px;
}

.pd-dot-tag {
  font-size: 10px;
  padding: 1px 5px;
  border-radius: 999px;
  background: var(--pd-accent-soft);
  color: #fca5a5;
  font-weight: 600;
}

.pd-mini-expand-btn {
  width: 22px;
  height: 22px;
  border-radius: 999px;
  color: var(--pd-muted);
}

.pd-mini-expand-btn:hover {
  background: var(--pd-surface-hover);
  color: var(--pd-text);
}

/* Expanded Card (<= 260px so 320px split-screen fits easily) */
.pd-panel {
  width: 258px;
  max-width: calc(100vw - 16px);
  border-radius: var(--pd-radius);
  background: var(--pd-bg);
  border: 1px solid var(--pd-border);
  backdrop-filter: blur(20px) saturate(165%);
  -webkit-backdrop-filter: blur(20px) saturate(165%);
  box-shadow: var(--pd-shadow);
  padding: 10px 11px;
  display: flex;
  flex-direction: column;
  gap: 9px;
}

.pd-panel-header {
  display: flex;
  align-items: center;
  gap: 7px;
}

.pd-drag-handle {
  color: var(--pd-muted);
  cursor: grab;
  padding: 2px 1px;
  display: inline-flex;
  align-items: center;
}

.pd-drag-handle:active {
  cursor: grabbing;
}

.pd-status-block {
  flex: 1;
  min-width: 0;
  display: flex;
  align-items: center;
  gap: 6px;
}

.pd-status-text {
  font-size: 12px;
  font-weight: 600;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.pd-header-actions {
  display: flex;
  align-items: center;
  gap: 2px;
}

.pd-icon-btn {
  width: 26px;
  height: 26px;
  border-radius: 8px;
  color: var(--pd-muted);
  transition: background 0.14s ease, color 0.14s ease;
  position: relative;
}

.pd-icon-btn:hover {
  background: var(--pd-surface-hover);
  color: var(--pd-text);
}

.pd-icon-btn.is-active {
  background: var(--pd-accent-soft);
  color: #ff8e86;
}

/* Speed Slider & Presets */
.pd-speed-box {
  display: flex;
  flex-direction: column;
  gap: 6px;
}

.pd-slider-row {
  display: flex;
  align-items: center;
  gap: 8px;
}

.pd-slider {
  -webkit-appearance: none;
  appearance: none;
  flex: 1;
  height: 5px;
  border-radius: 999px;
  background: rgba(255, 255, 255, 0.14);
  outline: none;
  cursor: pointer;
}

.pd-slider::-webkit-slider-thumb {
  -webkit-appearance: none;
  appearance: none;
  width: 15px;
  height: 15px;
  border-radius: 50%;
  background: #ffffff;
  border: 2px solid var(--pd-accent);
  box-shadow: 0 1px 6px rgba(0, 0, 0, 0.45);
  transition: transform 0.12s ease;
}

.pd-slider::-webkit-slider-thumb:hover {
  transform: scale(1.12);
}

.pd-slider::-moz-range-thumb {
  width: 15px;
  height: 15px;
  border-radius: 50%;
  background: #ffffff;
  border: 2px solid var(--pd-accent);
  box-shadow: 0 1px 6px rgba(0, 0, 0, 0.45);
}

.pd-presets {
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  gap: 4px;
}

.pd-preset-btn {
  height: 24px;
  border-radius: 7px;
  font-size: 11px;
  font-weight: 500;
  color: var(--pd-muted);
  background: var(--pd-surface);
  transition: background 0.14s ease, color 0.14s ease;
}

.pd-preset-btn:hover {
  background: var(--pd-surface-hover);
  color: var(--pd-text);
}

.pd-preset-btn.is-active {
  background: var(--pd-accent-soft);
  color: #ff9c95;
  box-shadow: inset 0 0 0 1px rgba(240, 101, 92, 0.42);
}

/* Quick Controls Bar (Rewind + Reverse + Stash) */
.pd-quick-strip {
  display: grid;
  grid-template-columns: 0.9fr 0.9fr 1.2fr;
  gap: 5px;
}

.pd-chip-btn {
  height: 28px;
  border-radius: 8px;
  background: var(--pd-surface);
  color: var(--pd-text);
  font-size: 11px;
  font-weight: 500;
  gap: 4px;
  padding: 0 5px;
  white-space: nowrap;
  overflow: hidden;
  transition: background 0.14s ease, color 0.14s ease;
}

.pd-chip-btn:hover {
  background: var(--pd-surface-hover);
}

.pd-chip-btn.is-active {
  background: var(--pd-accent-soft);
  color: #ff9c95;
  box-shadow: inset 0 0 0 1px rgba(240, 101, 92, 0.42);
}

/* 4x2 Comfort Toggles Grid */
.pd-toggles-grid {
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  gap: 5px;
}

.pd-tile-btn {
  flex-direction: column;
  gap: 3px;
  padding: 6px 2px;
  border-radius: 9px;
  background: var(--pd-surface);
  color: var(--pd-muted);
  font-size: 10px;
  font-weight: 500;
  position: relative;
  transition: background 0.14s ease, color 0.14s ease, box-shadow 0.14s ease;
}

.pd-tile-btn:hover {
  background: var(--pd-surface-hover);
  color: var(--pd-text);
}

.pd-tile-btn.is-active {
  background: var(--pd-accent-soft);
  color: #ff9c95;
  box-shadow: inset 0 0 0 1px rgba(240, 101, 92, 0.42);
}

.pd-badge-count {
  position: absolute;
  top: 2px;
  right: 3px;
  min-width: 15px;
  height: 15px;
  padding: 0 4px;
  border-radius: 999px;
  background: var(--pd-accent);
  color: #fff;
  font-size: 9px;
  font-weight: 700;
  display: inline-flex;
  align-items: center;
  justify-content: center;
}

/* Settings Drawer inside Expanded Panel */
.pd-settings {
  border-top: 1px solid var(--pd-border);
  padding-top: 8px;
  display: flex;
  flex-direction: column;
  gap: 8px;
  max-height: min(320px, 44vh);
  overflow-y: auto;
  scrollbar-width: thin;
  scrollbar-color: rgba(255, 255, 255, 0.2) transparent;
}

.pd-settings::-webkit-scrollbar {
  width: 4px;
}

.pd-settings::-webkit-scrollbar-thumb {
  background: rgba(255, 255, 255, 0.22);
  border-radius: 999px;
}

.pd-sec-title {
  font-size: 10px;
  font-weight: 700;
  text-transform: uppercase;
  letter-spacing: 0.06em;
  color: var(--pd-muted);
  margin-top: 2px;
}

.pd-setting-row {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
  font-size: 11.5px;
  color: var(--pd-text);
}

.pd-setting-col {
  display: flex;
  flex-direction: column;
  gap: 4px;
  font-size: 11.5px;
}

.pd-setting-meta {
  display: flex;
  justify-content: space-between;
  color: var(--pd-muted);
  font-size: 11px;
}

.pd-switch {
  width: 32px;
  height: 18px;
  border-radius: 999px;
  background: rgba(255, 255, 255, 0.16);
  position: relative;
  flex-shrink: 0;
  transition: background 0.16s ease;
}

.pd-switch::after {
  content: "";
  position: absolute;
  top: 2px;
  left: 2px;
  width: 14px;
  height: 14px;
  border-radius: 50%;
  background: #fff;
  transition: transform 0.16s ease;
}

.pd-switch.is-on {
  background: var(--pd-accent);
}

.pd-switch.is-on::after {
  transform: translateX(14px);
}

.pd-key-btn {
  min-width: 54px;
  height: 22px;
  padding: 0 7px;
  border-radius: 6px;
  background: var(--pd-surface);
  border: 1px solid var(--pd-border);
  font-size: 11px;
  font-weight: 600;
  color: var(--pd-text);
}

.pd-key-btn.is-recording {
  border-color: var(--pd-accent);
  background: var(--pd-accent-soft);
  color: #ffb4ae;
}

.pd-select {
  height: 24px;
  padding: 0 7px;
  border-radius: 6px;
  background: rgba(28, 30, 38, 0.96);
  border: 1px solid var(--pd-border);
  color: var(--pd-text);
  font-size: 11px;
  font-family: inherit;
  outline: none;
  cursor: pointer;
}

.pd-select option {
  background: #1a1b22;
  color: #f3f4f6;
}

.pd-link-btn {
  font-size: 11px;
  color: var(--pd-muted);
  text-decoration: underline;
  align-self: flex-end;
}

.pd-link-btn:hover {
  color: var(--pd-text);
}

/* ============ Floating Card Hover Quick Actions ============ */
.pd-card-actions {
  position: fixed;
  z-index: 2147483635;
  display: flex;
  align-items: center;
  gap: 5px;
  padding: 4px;
  border-radius: 999px;
  background: rgba(18, 19, 24, 0.82);
  border: 1px solid rgba(255, 255, 255, 0.14);
  backdrop-filter: blur(12px);
  -webkit-backdrop-filter: blur(12px);
  box-shadow: 0 6px 18px rgba(0, 0, 0, 0.35);
  transition: opacity 0.14s ease, transform 0.14s ease;
  opacity: 0;
  pointer-events: none;
  transform: translateY(3px);
}

.pd-card-actions.is-visible {
  opacity: 1;
  pointer-events: auto;
  transform: translateY(0);
}

.pd-card-act-btn {
  width: 28px;
  height: 28px;
  border-radius: 999px;
  color: #f3f4f6;
  transition: background 0.12s ease, transform 0.12s ease;
}

.pd-card-act-btn:hover {
  background: rgba(255, 255, 255, 0.18);
  transform: scale(1.06);
}

.pd-card-act-btn.is-stashed {
  color: #fbbf24;
}

/* ============ Quick Peek High-Res Lightbox ============ */
.pd-lightbox {
  position: fixed;
  inset: 0;
  z-index: 2147483645;
  background: rgba(10, 11, 15, 0.88);
  backdrop-filter: blur(14px);
  -webkit-backdrop-filter: blur(14px);
  display: none;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  padding: 58px 16px 78px;
}

.pd-lightbox.is-open {
  display: flex;
  animation: pd-fade-in 0.16s ease;
}

@keyframes pd-fade-in {
  from { opacity: 0; }
  to { opacity: 1; }
}

.pd-lb-stage {
  position: relative;
  flex: 1;
  width: 100%;
  display: flex;
  align-items: center;
  justify-content: center;
  overflow: hidden;
  cursor: grab;
}

.pd-lb-stage.is-panning {
  cursor: grabbing;
}

.pd-lb-media-wrap {
  position: relative;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  transform-origin: center center;
  will-change: transform;
}

.pd-lb-img {
  display: block;
  max-width: 90vw;
  max-height: calc(100vh - 152px);
  border-radius: 10px;
  box-shadow: 0 22px 60px rgba(0, 0, 0, 0.6);
  user-select: none;
  -webkit-user-drag: none;
  transition: filter 0.18s ease;
}

.pd-lb-img.is-gray {
  filter: grayscale(100%) contrast(1.03);
}

.pd-lb-img.is-flip {
  transform: scaleX(-1);
}

.pd-lb-grid-overlay {
  position: absolute;
  inset: 0;
  pointer-events: none;
  border-radius: 10px;
  overflow: hidden;
}

.pd-lb-hd-badge {
  position: fixed;
  top: 16px;
  left: 16px;
  padding: 4px 9px;
  border-radius: 999px;
  background: rgba(20, 21, 26, 0.85);
  border: 1px solid var(--pd-border);
  font-size: 11px;
  color: var(--pd-muted);
  display: flex;
  align-items: center;
  gap: 6px;
}

.pd-lb-hd-pill {
  color: var(--pd-green);
  font-weight: 700;
}

.pd-lb-close {
  position: fixed;
  top: 14px;
  right: 16px;
  width: 36px;
  height: 36px;
  border-radius: 999px;
  background: rgba(255, 255, 255, 0.12);
  color: #fff;
}

.pd-lb-close:hover {
  background: rgba(255, 255, 255, 0.22);
}

.pd-lb-toolbar {
  position: fixed;
  bottom: max(16px, env(safe-area-inset-bottom, 16px));
  left: 50%;
  transform: translateX(-50%);
  display: flex;
  align-items: center;
  gap: 4px;
  padding: 6px 8px;
  border-radius: 999px;
  background: rgba(20, 21, 26, 0.92);
  border: 1px solid var(--pd-border);
  box-shadow: var(--pd-shadow);
  max-width: calc(100vw - 24px);
  overflow-x: auto;
}

.pd-lb-btn {
  height: 30px;
  padding: 0 10px;
  border-radius: 999px;
  font-size: 12px;
  font-weight: 500;
  color: var(--pd-text);
  gap: 5px;
  white-space: nowrap;
}

.pd-lb-btn:hover {
  background: var(--pd-surface-hover);
}

.pd-lb-btn.is-active {
  background: var(--pd-accent-soft);
  color: #ff9c95;
}

.pd-lb-sep {
  width: 1px;
  height: 16px;
  background: var(--pd-border);
  margin: 0 2px;
}

/* ============ Corner Mini-Ref PiP Window ============ */
.pd-pip {
  position: fixed;
  z-index: 2147483638;
  display: none;
  flex-direction: column;
  border-radius: 12px;
  overflow: hidden;
  background: rgba(16, 17, 21, 0.92);
  border: 1px solid rgba(255, 255, 255, 0.16);
  box-shadow: 0 16px 44px rgba(0, 0, 0, 0.55);
  min-width: 140px;
  min-height: 120px;
  max-width: 82vw;
  max-height: 82vh;
  user-select: none;
}

.pd-pip.is-open {
  display: flex;
}

.pd-pip-bar {
  height: 28px;
  padding: 0 6px;
  display: flex;
  align-items: center;
  justify-content: space-between;
  background: rgba(12, 13, 17, 0.85);
  cursor: grab;
  gap: 4px;
}

.pd-pip-bar:active {
  cursor: grabbing;
}

.pd-pip-title {
  font-size: 11px;
  color: var(--pd-muted);
  display: flex;
  align-items: center;
  gap: 4px;
}

.pd-pip-actions {
  display: flex;
  align-items: center;
  gap: 2px;
}

.pd-pip-body {
  flex: 1;
  position: relative;
  overflow: hidden;
  display: flex;
  align-items: center;
  justify-content: center;
  background: #0d0e11;
}

.pd-pip-img {
  width: 100%;
  height: 100%;
  object-fit: contain;
  display: block;
  pointer-events: none;
}

.pd-pip-img.is-gray {
  filter: grayscale(100%) contrast(1.03);
}

.pd-pip-img.is-flip {
  transform: scaleX(-1);
}

.pd-pip-resize {
  position: absolute;
  right: 0;
  bottom: 0;
  width: 18px;
  height: 18px;
  cursor: nwse-resize;
  background: linear-gradient(135deg, transparent 50%, rgba(255, 255, 255, 0.35) 50%, rgba(255, 255, 255, 0.35) 62%, transparent 62%, transparent 75%, rgba(255, 255, 255, 0.45) 75%);
}

/* ============ Session Stash Drawer ============ */
.pd-stash-drawer {
  position: fixed;
  top: 12px;
  right: 12px;
  bottom: max(12px, env(safe-area-inset-bottom, 12px));
  width: min(300px, calc(100vw - 24px));
  z-index: 2147483642;
  border-radius: var(--pd-radius);
  background: var(--pd-bg);
  border: 1px solid var(--pd-border);
  backdrop-filter: blur(22px) saturate(160%);
  -webkit-backdrop-filter: blur(22px) saturate(160%);
  box-shadow: var(--pd-shadow);
  display: none;
  flex-direction: column;
  overflow: hidden;
}

.pd-stash-drawer.is-open {
  display: flex;
  animation: pd-fade-in 0.16s ease;
}

.pd-drawer-head {
  padding: 12px 13px;
  border-bottom: 1px solid var(--pd-border);
  display: flex;
  align-items: center;
  justify-content: space-between;
}

.pd-drawer-title {
  font-size: 13px;
  font-weight: 700;
  display: flex;
  align-items: center;
  gap: 6px;
}

.pd-drawer-list {
  flex: 1;
  overflow-y: auto;
  padding: 10px;
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  gap: 8px;
  align-content: start;
}

.pd-drawer-empty {
  grid-column: 1 / -1;
  text-align: center;
  padding: 40px 16px;
  color: var(--pd-muted);
  font-size: 12px;
  line-height: 1.65;
}

.pd-stash-card {
  position: relative;
  border-radius: 10px;
  overflow: hidden;
  background: rgba(255, 255, 255, 0.05);
  border: 1px solid rgba(255, 255, 255, 0.08);
  aspect-ratio: 3 / 4;
}

.pd-stash-card img {
  width: 100%;
  height: 100%;
  object-fit: cover;
  display: block;
  cursor: pointer;
}

.pd-stash-card-bar {
  position: absolute;
  left: 0;
  right: 0;
  bottom: 0;
  padding: 5px;
  display: flex;
  justify-content: space-between;
  background: linear-gradient(transparent, rgba(0, 0, 0, 0.78));
}

.pd-stash-mini-btn {
  width: 24px;
  height: 24px;
  border-radius: 7px;
  color: #fff;
  background: rgba(255, 255, 255, 0.14);
}

.pd-stash-mini-btn:hover {
  background: rgba(255, 255, 255, 0.28);
}

.pd-drawer-foot {
  padding: 9px 10px;
  border-top: 1px solid var(--pd-border);
  display: flex;
  gap: 6px;
}

.pd-foot-btn {
  flex: 1;
  height: 28px;
  border-radius: 8px;
  background: var(--pd-surface);
  font-size: 11px;
  font-weight: 500;
  gap: 4px;
}

.pd-foot-btn:hover {
  background: var(--pd-surface-hover);
}

/* ============ Micro-Toast ============ */
.pd-toast {
  position: fixed;
  left: 50%;
  bottom: max(26px, env(safe-area-inset-bottom, 26px));
  transform: translate(-50%, 10px);
  z-index: 2147483647;
  padding: 7px 14px;
  border-radius: 999px;
  background: rgba(18, 19, 24, 0.9);
  border: 1px solid rgba(255, 255, 255, 0.14);
  backdrop-filter: blur(16px);
  -webkit-backdrop-filter: blur(16px);
  color: #f9fafb;
  font-size: 12px;
  font-weight: 500;
  box-shadow: 0 8px 24px rgba(0, 0, 0, 0.42);
  pointer-events: none;
  opacity: 0;
  transition: opacity 0.18s ease, transform 0.22s cubic-bezier(0.22, 1, 0.36, 1);
  white-space: nowrap;
}

.pd-toast.is-show {
  opacity: 1;
  transform: translate(-50%, 0);
}
`;
