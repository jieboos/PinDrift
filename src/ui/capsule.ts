import {
  CapsuleMode,
  DEFAULT_SHORTCUTS,
  DockEdge,
  EngineSnapshot,
  PinDriftSettings,
  ShortcutAction,
} from '../types';
import { I18n, I18nMessages, LOCALE_OPTIONS, LocaleSetting } from '../core/i18n';
import { SPEED_PRESETS, sliderToSpeed, speedToSlider } from '../core/speed';
import { formatCountdown } from '../core/sleep-timer';
import { displayKeyCombo, normalizeKeyCombo } from '../core/shortcuts';
import { ICONS } from './icons';

export interface CapsuleCallbacks {
  onTogglePlay(): void;
  onSpeedChange(speed: number): void;
  onDirectionToggle(): void;
  onRewind(): void;
  onToggleStashDrawer(): void;
  onCycleSleepTimer(): void;
  onSettingPatch(patch: Partial<PinDriftSettings>): void;
  onShortcutCapturingChange(capturing: boolean): void;
  onToast(msg: string): void;
}

const SHORTCUT_LABEL_KEYS: [ShortcutAction, keyof I18nMessages][] = [
  ['toggle', 'scToggle'],
  ['slower', 'scSlower'],
  ['faster', 'scFaster'],
  ['rewind', 'scRewind'],
  ['peek', 'scPeek'],
  ['stash', 'scStash'],
  ['zen', 'scZen'],
  ['dark', 'scDark'],
  ['gray', 'scGray'],
  ['flip', 'scFlip'],
  ['lockHover', 'scLockHover'],
];

export class FloatingCapsule {
  private wrapEl: HTMLDivElement;
  private i18n: I18n;
  private cb: CapsuleCallbacks;
  private unsubI18n: () => void;
  private settings: PinDriftSettings;
  private snapshot: EngineSnapshot;
  private stashCount = 0;
  private settingsOpen = false;
  private recordingAction: ShortcutAction | null = null;
  private dimTimer: ReturnType<typeof setTimeout> | null = null;

  private statusDots: HTMLElement[] = [];
  private statusTextEl: HTMLElement | null = null;
  private playBtns: HTMLButtonElement[] = [];
  private sliderEl: HTMLInputElement | null = null;
  private presetBtns: Map<number, HTMLButtonElement> = new Map();
  private miniSpeedEl: HTMLElement | null = null;
  private edgeStripEl: HTMLElement | null = null;
  private timerTileLabel: HTMLElement | null = null;
  private timerTileBtn: HTMLButtonElement | null = null;
  private stashBadgeEls: HTMLElement[] = [];
  private dirBtn: HTMLButtonElement | null = null;
  private tileMap = new Map<string, HTMLButtonElement>();

  constructor(
    shadow: ShadowRoot,
    i18n: I18n,
    initialSettings: PinDriftSettings,
    initialSnapshot: EngineSnapshot,
    callbacks: CapsuleCallbacks,
  ) {
    this.i18n = i18n;
    this.settings = initialSettings;
    this.snapshot = initialSnapshot;
    this.cb = callbacks;

    this.wrapEl = document.createElement('div');
    this.wrapEl.className = 'pd-capsule-wrap';
    shadow.appendChild(this.wrapEl);

    this.renderMode();
    this.applyDockPosition();
    this.scheduleAutoDim();

    this.unsubI18n = this.i18n.subscribe(() => {
      this.renderMode();
      this.applyDockPosition();
    });

    window.addEventListener('resize', this.handleWindowResize);
    window.addEventListener('keydown', this.handleKeyCapture, true);
  }

  updateSettings(next: PinDriftSettings): void {
    const modeChanged = next.capsuleMode !== this.settings.capsuleMode;
    const langChanged = next.language !== this.settings.language;
    const dockChanged =
      next.dockEdge !== this.settings.dockEdge || next.dockYRatio !== this.settings.dockYRatio;
    this.settings = next;

    if (modeChanged || langChanged) {
      this.renderMode();
    } else {
      this.syncControls();
    }
    if (dockChanged || modeChanged) {
      this.applyDockPosition();
    }
  }

  updateSnapshot(snap: EngineSnapshot): void {
    const wasRunning = this.snapshot.statusKind === 'running';
    this.snapshot = snap;

    for (const dot of this.statusDots) {
      dot.setAttribute('data-status', snap.statusKind);
    }
    if (this.edgeStripEl) {
      this.edgeStripEl.setAttribute('data-status', snap.statusKind);
    }
    if (this.statusTextEl) {
      this.statusTextEl.textContent = snap.statusText;
    }
    if (this.miniSpeedEl) {
      if (snap.statusKind === 'running') {
        this.miniSpeedEl.textContent = `${Math.round(this.settings.speed)}px/s`;
      } else if (snap.statusKind === 'buffering') {
        this.miniSpeedEl.textContent = this.i18n.t('statusMiniBuffering');
      } else if (snap.statusKind === 'paused_temp') {
        this.miniSpeedEl.textContent = this.i18n.t('statusMiniPausedTemp');
      } else if (snap.statusKind === 'ended') {
        this.miniSpeedEl.textContent = this.i18n.t('statusMiniEnded');
      } else {
        this.miniSpeedEl.textContent = 'PinDrift';
      }
    }

    const activePlay = !snap.isManuallyPaused && snap.statusKind !== 'ended';
    for (const btn of this.playBtns) {
      btn.classList.toggle('is-running', activePlay);
      btn.innerHTML = activePlay ? ICONS.pause(14) : ICONS.play(14);
      btn.title = activePlay ? this.i18n.t('pauseTitle') : this.i18n.t('playTitle');
    }

    if (this.timerTileLabel && this.timerTileBtn) {
      if (snap.sleepRemainingSec !== null) {
        this.timerTileLabel.textContent = formatCountdown(snap.sleepRemainingSec);
        this.timerTileBtn.classList.add('is-active');
      } else {
        this.timerTileLabel.textContent = this.i18n.t('tileTimer');
        this.timerTileBtn.classList.remove('is-active');
      }
    }

    if (!wasRunning && snap.statusKind === 'running') {
      this.scheduleAutoDim();
    } else if (snap.statusKind !== 'running' && this.settings.capsuleMode === 'expanded') {
      this.wrapEl.classList.remove('is-dimmed');
    }
  }

  updateStashCount(count: number): void {
    this.stashCount = count;
    for (const badge of this.stashBadgeEls) {
      badge.textContent = String(count);
      badge.style.display = count > 0 ? 'inline-flex' : 'none';
    }
  }

  resetDockPosition(): void {
    this.cb.onSettingPatch({
      capsuleMode: 'expanded',
      dockEdge: 'right',
      dockYRatio: 0.72,
    });
  }

  private setMode(mode: CapsuleMode): void {
    if (mode !== 'expanded') {
      this.settingsOpen = false;
      this.stopRecording();
    }
    this.cb.onSettingPatch({ capsuleMode: mode });
  }

  private renderMode(): void {
    this.wrapEl.innerHTML = '';
    this.statusDots = [];
    this.playBtns = [];
    this.stashBadgeEls = [];
    this.presetBtns.clear();
    this.tileMap.clear();
    this.statusTextEl = null;
    this.sliderEl = null;
    this.miniSpeedEl = null;
    this.edgeStripEl = null;
    this.timerTileLabel = null;
    this.timerTileBtn = null;
    this.dirBtn = null;

    if (this.settings.capsuleMode === 'edge') {
      this.renderEdgeStrip();
    } else if (this.settings.capsuleMode === 'mini') {
      this.renderMiniPill();
    } else {
      this.renderExpandedPanel();
    }

    this.syncControls();
    this.updateSnapshot(this.snapshot);
    this.updateStashCount(this.stashCount);
  }

  private renderEdgeStrip(): void {
    const strip = document.createElement('button');
    strip.className = 'pd-edge-strip';
    strip.title = this.i18n.t('expandEdgeTitle');
    const bar = document.createElement('span');
    bar.className = 'pd-edge-bar';
    strip.appendChild(bar);

    strip.addEventListener('click', () => this.setMode('mini'));
    this.attachDrag(strip);

    this.edgeStripEl = strip;
    this.wrapEl.appendChild(strip);
  }

  private renderMiniPill(): void {
    const mini = document.createElement('div');
    mini.className = 'pd-mini';

    const playBtn = document.createElement('button');
    playBtn.className = 'pd-play-btn';
    playBtn.addEventListener('pointerdown', (e) => e.stopPropagation());
    playBtn.addEventListener('click', (e) => {
      e.stopPropagation();
      playBtn.blur();
      this.cb.onTogglePlay();
    });
    this.playBtns.push(playBtn);

    const dot = document.createElement('span');
    dot.className = 'pd-status-dot';
    this.statusDots.push(dot);

    const label = document.createElement('button');
    label.type = 'button';
    label.className = 'pd-mini-label';
    label.title = this.i18n.t('expandPanelTitle');
    const speedSpan = document.createElement('span');
    this.miniSpeedEl = speedSpan;

    const badges = document.createElement('span');
    badges.className = 'pd-mini-badges';
    const stashBadge = document.createElement('span');
    stashBadge.className = 'pd-dot-tag pd-mini-stash-badge';
    stashBadge.title = this.i18n.t('openStashDirectTitle');
    stashBadge.style.display = 'none';
    stashBadge.addEventListener('pointerdown', (e) => e.stopPropagation());
    stashBadge.addEventListener('click', (e) => {
      e.stopPropagation();
      this.cb.onToggleStashDrawer();
    });
    this.stashBadgeEls.push(stashBadge);
    badges.appendChild(stashBadge);

    label.append(dot, speedSpan, badges);
    label.addEventListener('click', () => this.setMode('expanded'));

    const hideBtn = document.createElement('button');
    hideBtn.className = 'pd-mini-expand-btn';
    hideBtn.title = this.i18n.t('collapseEdgeTitle');
    hideBtn.innerHTML = ICONS.edgeHide(13);
    hideBtn.addEventListener('pointerdown', (e) => e.stopPropagation());
    hideBtn.addEventListener('click', (e) => {
      e.stopPropagation();
      this.setMode('edge');
    });

    mini.append(playBtn, label, hideBtn);
    this.attachDrag(mini);
    this.wrapEl.appendChild(mini);
  }

  private renderExpandedPanel(): void {
    const panel = document.createElement('div');
    panel.className = 'pd-panel';

    // 1. Header row
    const head = document.createElement('div');
    head.className = 'pd-panel-header';

    const grip = document.createElement('span');
    grip.className = 'pd-drag-handle';
    grip.title = this.i18n.t('dragHandleTitle');
    grip.innerHTML = ICONS.grip(14);
    this.attachDrag(grip);

    const playBtn = document.createElement('button');
    playBtn.className = 'pd-play-btn';
    playBtn.addEventListener('click', () => {
      playBtn.blur();
      this.cb.onTogglePlay();
    });
    this.playBtns.push(playBtn);

    const statusBlock = document.createElement('div');
    statusBlock.className = 'pd-status-block';
    const dot = document.createElement('span');
    dot.className = 'pd-status-dot';
    this.statusDots.push(dot);
    const statusText = document.createElement('span');
    statusText.className = 'pd-status-text';
    this.statusTextEl = statusText;
    statusBlock.append(dot, statusText);

    const headActions = document.createElement('div');
    headActions.className = 'pd-header-actions';

    const settingsBtn = document.createElement('button');
    settingsBtn.className = 'pd-icon-btn';
    settingsBtn.classList.toggle('is-active', this.settingsOpen);
    settingsBtn.title = this.i18n.t('settingsTitle');
    settingsBtn.innerHTML = ICONS.settings(14);
    settingsBtn.addEventListener('click', () => {
      this.settingsOpen = !this.settingsOpen;
      if (!this.settingsOpen) this.stopRecording();
      this.renderMode();
    });

    const miniBtn = document.createElement('button');
    miniBtn.className = 'pd-icon-btn';
    miniBtn.title = this.i18n.t('collapseMiniTitle');
    miniBtn.innerHTML = ICONS.minus(14);
    miniBtn.addEventListener('click', () => this.setMode('mini'));

    const edgeBtn = document.createElement('button');
    edgeBtn.className = 'pd-icon-btn';
    edgeBtn.title = this.i18n.t('collapseEdgeTitle');
    edgeBtn.innerHTML = ICONS.edgeHide(14);
    edgeBtn.addEventListener('click', () => this.setMode('edge'));

    headActions.append(settingsBtn, miniBtn, edgeBtn);
    head.append(grip, playBtn, statusBlock, headActions);

    // 2. Speed Slider + Presets
    const speedBox = document.createElement('div');
    speedBox.className = 'pd-speed-box';

    const sliderRow = document.createElement('div');
    sliderRow.className = 'pd-slider-row';
    const slider = document.createElement('input');
    slider.type = 'range';
    slider.className = 'pd-slider';
    slider.min = '0';
    slider.max = '1000';
    slider.value = String(Math.round(speedToSlider(this.settings.speed) * 1000));
    slider.addEventListener('input', () => {
      const nextSpeed = sliderToSpeed(Number(slider.value) / 1000);
      this.cb.onSpeedChange(nextSpeed);
    });
    this.sliderEl = slider;
    sliderRow.appendChild(slider);

    const presetsRow = document.createElement('div');
    presetsRow.className = 'pd-presets';
    for (const p of SPEED_PRESETS) {
      const btn = document.createElement('button');
      btn.className = 'pd-preset-btn';
      const label = this.i18n.t(p.labelKey);
      btn.textContent = label;
      btn.title = `${label} (${p.speed} px/s)`;
      btn.addEventListener('click', () => this.cb.onSpeedChange(p.speed));
      this.presetBtns.set(p.speed, btn);
      presetsRow.appendChild(btn);
    }
    speedBox.append(sliderRow, presetsRow);

    // 3. Quick action chips (Rewind / Reverse / Stash)
    const quickStrip = document.createElement('div');
    quickStrip.className = 'pd-quick-strip';

    const rewindBtn = document.createElement('button');
    rewindBtn.className = 'pd-chip-btn';
    rewindBtn.innerHTML = `${ICONS.rewind(13)} ${this.i18n.t('chipRewind')}`;
    rewindBtn.title = this.i18n.t('chipRewindTitle');
    rewindBtn.addEventListener('click', () => this.cb.onRewind());

    const dirBtn = document.createElement('button');
    dirBtn.className = 'pd-chip-btn';
    dirBtn.title = this.i18n.t('chipDirTitle');
    dirBtn.addEventListener('click', () => this.cb.onDirectionToggle());
    this.dirBtn = dirBtn;

    const stashBtn = document.createElement('button');
    stashBtn.className = 'pd-chip-btn';
    stashBtn.style.position = 'relative';
    stashBtn.title = this.i18n.t('chipStashTitle');
    stashBtn.innerHTML = `${ICONS.stash(13)} ${this.i18n.t('chipStash')}`;
    const badge = document.createElement('span');
    badge.className = 'pd-dot-tag';
    badge.style.display = 'none';
    this.stashBadgeEls.push(badge);
    stashBtn.appendChild(badge);
    stashBtn.addEventListener('click', () => this.cb.onToggleStashDrawer());

    quickStrip.append(rewindBtn, dirBtn, stashBtn);

    // 4. 4x2 Comfort Toggles Grid
    const grid = document.createElement('div');
    grid.className = 'pd-toggles-grid';

    grid.append(
      this.makeTile('zen', ICONS.zen(14), this.i18n.t('tileZen'), this.i18n.t('tileZenTitle'), () =>
        this.cb.onSettingPatch({ zenMode: !this.settings.zenMode }),
      ),
      this.makeTile('dark', ICONS.dark(14), this.i18n.t('tileDark'), this.i18n.t('tileDarkTitle'), () =>
        this.cb.onSettingPatch({ darkCanvas: !this.settings.darkCanvas }),
      ),
      this.makeTile('clean', ICONS.clean(14), this.i18n.t('tileClean'), this.i18n.t('tileCleanTitle'), () =>
        this.cb.onSettingPatch({ cleanCards: !this.settings.cleanCards }),
      ),
      this.makeTile(
        'lockHover',
        ICONS.lock(14),
        this.i18n.t('tileLockHover'),
        this.i18n.t('tileLockHoverTitle'),
        () => this.cb.onSettingPatch({ lockHover: !this.settings.lockHover }),
      ),
      this.makeTile('gray', ICONS.gray(14), this.i18n.t('tileGray'), this.i18n.t('tileGrayTitle'), () =>
        this.cb.onSettingPatch({ grayscale: !this.settings.grayscale }),
      ),
      this.makeTile('flip', ICONS.flip(14), this.i18n.t('tileFlip'), this.i18n.t('tileFlipTitle'), () =>
        this.cb.onSettingPatch({ flipHorizontal: !this.settings.flipHorizontal }),
      ),
      this.makeTimerTile(),
      this.makeTile(
        'calmVideos',
        ICONS.peek(14),
        this.i18n.t('tileCalmVideos'),
        this.i18n.t('tileCalmVideosTitle'),
        () => this.cb.onSettingPatch({ calmVideos: !this.settings.calmVideos }),
      ),
    );

    panel.append(head, speedBox, quickStrip, grid);

    // 5. Optional Expandable Settings Drawer
    if (this.settingsOpen) {
      panel.appendChild(this.buildSettingsSection());
    }

    this.wrapEl.appendChild(panel);
  }

  private makeTile(
    key: string,
    icon: string,
    label: string,
    title: string,
    onClick: () => void,
  ): HTMLButtonElement {
    const btn = document.createElement('button');
    btn.className = 'pd-tile-btn';
    btn.title = title;
    btn.innerHTML = `${icon}<span>${label}</span>`;
    btn.addEventListener('click', onClick);
    this.tileMap.set(key, btn);
    return btn;
  }

  private makeTimerTile(): HTMLButtonElement {
    const btn = document.createElement('button');
    btn.className = 'pd-tile-btn';
    btn.title = this.i18n.t('tileTimerTitle');
    btn.innerHTML = ICONS.timer(14);
    const label = document.createElement('span');
    label.textContent = this.i18n.t('tileTimer');
    btn.appendChild(label);
    btn.addEventListener('click', () => this.cb.onCycleSleepTimer());
    this.timerTileBtn = btn;
    this.timerTileLabel = label;
    return btn;
  }

  private buildSettingsSection(): HTMLElement {
    const sec = document.createElement('div');
    sec.className = 'pd-settings';

    // Language selector right at top
    sec.appendChild(this.makeSectionTitle(this.i18n.t('secLanguage')));
    const langRow = document.createElement('div');
    langRow.className = 'pd-setting-row';
    const langLabel = document.createElement('span');
    langLabel.textContent = this.i18n.t('setLanguage');

    const langSelect = document.createElement('select');
    langSelect.className = 'pd-select';
    langSelect.setAttribute('aria-label', this.i18n.t('setLanguage'));
    for (const opt of LOCALE_OPTIONS) {
      const o = document.createElement('option');
      o.value = opt.value;
      o.textContent = opt.label;
      if (opt.value === this.settings.language) o.selected = true;
      langSelect.appendChild(o);
    }
    langSelect.addEventListener('change', () => {
      const nextLang = langSelect.value as LocaleSetting;
      const optLabel = LOCALE_OPTIONS.find((x) => x.value === nextLang)?.label ?? nextLang;
      this.cb.onSettingPatch({ language: nextLang });
      this.cb.onToast(this.i18n.t('toastLanguageChanged', { lang: optLabel }));
    });
    langRow.append(langLabel, langSelect);
    sec.appendChild(langRow);

    sec.appendChild(this.makeSectionTitle(this.i18n.t('secVisual')));
    sec.appendChild(
      this.makeSwitchRow(this.i18n.t('setHidePromoted'), this.settings.hidePromoted, (v) =>
        this.cb.onSettingPatch({ hidePromoted: v }),
      ),
    );
    sec.appendChild(
      this.makeRangeRow(
        this.i18n.t('setBrightness'),
        `${this.settings.brightness}%`,
        55,
        100,
        5,
        this.settings.brightness,
        (v) => this.cb.onSettingPatch({ brightness: v }),
      ),
    );

    sec.appendChild(this.makeSectionTitle(this.i18n.t('secRhythm')));
    sec.appendChild(
      this.makeRangeRow(
        this.i18n.t('setHoverDelay'),
        `${this.settings.hoverDelayMs}ms`,
        0,
        600,
        50,
        this.settings.hoverDelayMs,
        (v) => this.cb.onSettingPatch({ hoverDelayMs: v }),
      ),
    );
    sec.appendChild(
      this.makeRangeRow(
        this.i18n.t('setResumeDelay'),
        `${(this.settings.resumeDelayMs / 1000).toFixed(1)}s`,
        200,
        2000,
        100,
        this.settings.resumeDelayMs,
        (v) => this.cb.onSettingPatch({ resumeDelayMs: v }),
      ),
    );
    sec.appendChild(
      this.makeRangeRow(
        this.i18n.t('setManualCooldown'),
        `${(this.settings.manualCooldownMs / 1000).toFixed(1)}s`,
        2000,
        8000,
        500,
        this.settings.manualCooldownMs,
        (v) => this.cb.onSettingPatch({ manualCooldownMs: v }),
      ),
    );
    sec.appendChild(
      this.makeSwitchRow(this.i18n.t('setTouchHold'), this.settings.touchHoldEnabled, (v) =>
        this.cb.onSettingPatch({ touchHoldEnabled: v }),
      ),
    );
    sec.appendChild(
      this.makeSwitchRow(this.i18n.t('setWakeLock'), this.settings.wakeLockEnabled, (v) =>
        this.cb.onSettingPatch({ wakeLockEnabled: v }),
      ),
    );
    sec.appendChild(
      this.makeSwitchRow(this.i18n.t('setAutoResume'), this.settings.autoResumeOnLoad, (v) =>
        this.cb.onSettingPatch({ autoResumeOnLoad: v }),
      ),
    );

    sec.appendChild(this.makeSectionTitle(this.i18n.t('secShortcuts')));
    const spaceName = this.i18n.t('spaceKeyName');
    for (const [action, labelKey] of SHORTCUT_LABEL_KEYS) {
      const row = document.createElement('div');
      row.className = 'pd-setting-row';
      const txt = document.createElement('span');
      txt.textContent = this.i18n.t(labelKey);

      const keyBtn = document.createElement('button');
      keyBtn.className = 'pd-key-btn';
      const isRec = this.recordingAction === action;
      keyBtn.classList.toggle('is-recording', isRec);
      keyBtn.textContent = isRec
        ? this.i18n.t('keyRecording')
        : displayKeyCombo(this.settings.shortcuts[action] || this.i18n.t('keyUnset'), spaceName);
      keyBtn.addEventListener('click', () => {
        if (this.recordingAction === action) {
          this.stopRecording();
        } else {
          this.recordingAction = action;
          this.cb.onShortcutCapturingChange(true);
        }
        this.renderMode();
      });

      row.append(txt, keyBtn);
      sec.appendChild(row);
    }

    const resetKeys = document.createElement('button');
    resetKeys.className = 'pd-link-btn';
    resetKeys.textContent = this.i18n.t('keyResetDefaults');
    resetKeys.addEventListener('click', () => {
      this.stopRecording();
      this.cb.onSettingPatch({ shortcuts: { ...DEFAULT_SHORTCUTS } });
      this.cb.onToast(this.i18n.t('toastShortcutReset'));
      this.renderMode();
    });
    sec.appendChild(resetKeys);

    return sec;
  }

  private makeSectionTitle(text: string): HTMLElement {
    const el = document.createElement('div');
    el.className = 'pd-sec-title';
    el.textContent = text;
    return el;
  }

  private makeSwitchRow(
    label: string,
    checked: boolean,
    onChange: (val: boolean) => void,
  ): HTMLElement {
    const row = document.createElement('div');
    row.className = 'pd-setting-row';
    const txt = document.createElement('span');
    txt.textContent = label;

    const sw = document.createElement('button');
    sw.className = 'pd-switch';
    sw.classList.toggle('is-on', checked);
    sw.setAttribute('role', 'switch');
    sw.setAttribute('aria-checked', String(checked));
    sw.addEventListener('click', () => {
      const next = !sw.classList.contains('is-on');
      sw.classList.toggle('is-on', next);
      sw.setAttribute('aria-checked', String(next));
      onChange(next);
    });

    row.append(txt, sw);
    return row;
  }

  private makeRangeRow(
    label: string,
    valueText: string,
    min: number,
    max: number,
    step: number,
    value: number,
    onChange: (val: number) => void,
  ): HTMLElement {
    const col = document.createElement('div');
    col.className = 'pd-setting-col';

    const meta = document.createElement('div');
    meta.className = 'pd-setting-meta';
    const nameSpan = document.createElement('span');
    nameSpan.textContent = label;
    const valSpan = document.createElement('span');
    valSpan.textContent = valueText;
    meta.append(nameSpan, valSpan);

    const input = document.createElement('input');
    input.type = 'range';
    input.className = 'pd-slider';
    input.min = String(min);
    input.max = String(max);
    input.step = String(step);
    input.value = String(value);
    input.addEventListener('input', () => {
      const num = Number(input.value);
      valSpan.textContent =
        max <= 100
          ? `${num}%`
          : max >= 2000
            ? `${(num / 1000).toFixed(1)}s`
            : `${num}ms`;
      onChange(num);
    });

    col.append(meta, input);
    return col;
  }

  private syncControls(): void {
    if (this.sliderEl) {
      this.sliderEl.value = String(Math.round(speedToSlider(this.settings.speed) * 1000));
    }
    for (const [presetSpeed, btn] of this.presetBtns) {
      btn.classList.toggle('is-active', Math.abs(this.settings.speed - presetSpeed) <= 3);
    }
    if (this.dirBtn) {
      const isUp = this.settings.direction === -1;
      this.dirBtn.classList.toggle('is-active', isUp);
      this.dirBtn.innerHTML = isUp
        ? `${ICONS.dirUp(13)} ${this.i18n.t('chipDirUp')}`
        : `${ICONS.dirDown(13)} ${this.i18n.t('chipDirDown')}`;
    }

    this.tileMap.get('zen')?.classList.toggle('is-active', this.settings.zenMode);
    this.tileMap.get('dark')?.classList.toggle('is-active', this.settings.darkCanvas);
    this.tileMap.get('clean')?.classList.toggle('is-active', this.settings.cleanCards);
    this.tileMap.get('lockHover')?.classList.toggle('is-active', this.settings.lockHover);
    this.tileMap.get('gray')?.classList.toggle('is-active', this.settings.grayscale);
    this.tileMap.get('flip')?.classList.toggle('is-active', this.settings.flipHorizontal);
    this.tileMap.get('calmVideos')?.classList.toggle('is-active', this.settings.calmVideos);
  }

  private applyDockPosition(): void {
    const vh = window.innerHeight || 800;
    const h = this.wrapEl.offsetHeight || 44;
    const edgeGap = this.settings.capsuleMode === 'edge' ? 2 : 12;
    const safeTop = 14;
    const safeBottom = Math.max(20, vh - h - 18);
    const topPx = Math.round(Math.max(safeTop, Math.min(safeBottom, vh * this.settings.dockYRatio - h / 2)));

    this.wrapEl.style.top = `${topPx}px`;
    if (this.settings.dockEdge === 'left') {
      this.wrapEl.style.left = `${edgeGap}px`;
      this.wrapEl.style.right = 'auto';
    } else {
      this.wrapEl.style.right = `${edgeGap}px`;
      this.wrapEl.style.left = 'auto';
    }
  }

  private attachDrag(handle: HTMLElement): void {
    let pointerId: number | null = null;
    let startX = 0;
    let startY = 0;
    let origLeft = 0;
    let origTop = 0;
    let moved = false;

    const onMove = (e: PointerEvent) => {
      if (pointerId !== e.pointerId) return;
      const dx = e.clientX - startX;
      const dy = e.clientY - startY;
      if (!moved && Math.hypot(dx, dy) < 6) return;
      if (!moved) {
        moved = true;
        this.wrapEl.classList.add('is-dragging');
        try {
          handle.setPointerCapture(e.pointerId);
        } catch {
          // ignore if capture is unavailable
        }
      }
      this.wrapEl.style.left = `${Math.max(4, Math.min(window.innerWidth - this.wrapEl.offsetWidth - 4, origLeft + dx))}px`;
      this.wrapEl.style.right = 'auto';
      this.wrapEl.style.top = `${Math.max(8, Math.min(window.innerHeight - this.wrapEl.offsetHeight - 8, origTop + dy))}px`;
    };

    const finishDrag = (e: PointerEvent) => {
      if (pointerId !== e.pointerId) return;
      pointerId = null;
      window.removeEventListener('pointermove', onMove);
      window.removeEventListener('pointerup', finishDrag);
      window.removeEventListener('pointercancel', finishDrag);
      this.wrapEl.classList.remove('is-dragging');
      if (!moved) return;

      const suppressClick = (ev: MouseEvent) => {
        ev.stopPropagation();
        ev.preventDefault();
      };
      this.wrapEl.addEventListener('click', suppressClick, { capture: true, once: true });
      setTimeout(() => this.wrapEl.removeEventListener('click', suppressClick, true), 60);

      const rect = this.wrapEl.getBoundingClientRect();
      const centerX = rect.left + rect.width / 2;
      const centerY = rect.top + rect.height / 2;
      const dockEdge: DockEdge = centerX < window.innerWidth / 2 ? 'left' : 'right';
      const dockYRatio = Math.max(0.08, Math.min(0.92, centerY / (window.innerHeight || 800)));

      this.cb.onSettingPatch({ dockEdge, dockYRatio });
    };

    handle.addEventListener('pointerdown', (e) => {
      if (e.button !== 0) return;
      pointerId = e.pointerId;
      startX = e.clientX;
      startY = e.clientY;
      const rect = this.wrapEl.getBoundingClientRect();
      origLeft = rect.left;
      origTop = rect.top;
      moved = false;
      window.addEventListener('pointermove', onMove);
      window.addEventListener('pointerup', finishDrag);
      window.addEventListener('pointercancel', finishDrag);
    });
  }

  private scheduleAutoDim(): void {
    if (this.dimTimer !== null) clearTimeout(this.dimTimer);
    this.wrapEl.classList.remove('is-dimmed');
    this.dimTimer = setTimeout(() => {
      if (this.settings.capsuleMode !== 'expanded' || this.snapshot.statusKind === 'running') {
        this.wrapEl.classList.add('is-dimmed');
      }
    }, 3200);
  }

  private handleWindowResize = (): void => {
    this.applyDockPosition();
  };

  private handleKeyCapture = (e: KeyboardEvent): void => {
    if (!this.recordingAction) return;
    e.preventDefault();
    e.stopPropagation();

    if (e.key === 'Escape') {
      this.stopRecording();
      this.renderMode();
      return;
    }

    const combo = normalizeKeyCombo(e);
    if (!combo) return;

    const action = this.recordingAction;
    this.stopRecording();
    const nextShortcuts = { ...this.settings.shortcuts, [action]: combo };
    this.cb.onSettingPatch({ shortcuts: nextShortcuts });
    this.cb.onToast(
      this.i18n.t('toastShortcutSet', {
        key: displayKeyCombo(combo, this.i18n.t('spaceKeyName')),
      }),
    );
    this.renderMode();
  };

  private stopRecording(): void {
    if (this.recordingAction !== null) {
      this.recordingAction = null;
      this.cb.onShortcutCapturingChange(false);
    }
  }

  dispose(): void {
    this.unsubI18n();
    if (this.dimTimer !== null) clearTimeout(this.dimTimer);
    window.removeEventListener('resize', this.handleWindowResize);
    window.removeEventListener('keydown', this.handleKeyCapture, true);
    this.wrapEl.remove();
  }
}
