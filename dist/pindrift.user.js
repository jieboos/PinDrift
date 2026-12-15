// ==UserScript==
// @name         PinDrift — Smooth Auto-Scroll & Visual Reference Companion for Pinterest
// @name:zh-CN   PinDrift — Pinterest 舒适慢滚与灵感参考伴读工具
// @name:zh-TW   PinDrift — Pinterest 舒適慢滾與靈感參考伴讀工具
// @name:ja      PinDrift — Pinterest 滑らか自動スクロール＆資料閲覧ツール
// @name:ko      PinDrift — Pinterest 부드러운 자동 스크롤 & 레퍼런스 뷰어
// @namespace    https://github.com/pindrift/pindrift
// @version      1.0.0
// @description  Silky sub-pixel auto-scroll for Pinterest with split-screen focus freedom, smart anti-blank loading guard, dark canvas, HD Quick Peek + composition grids, corner PiP reference, session stash & Wake Lock.
// @description:zh-CN  丝滑亚像素慢滚、分屏失焦不停、智能防滚空、暗色画廊、纯净去噪、原地高清预览与构图线、角落参考浮窗、灵感暂存篮与防息屏护眼（支持中/英/繁/日/韩 5 语言）。
// @description:zh-TW  絲滑亞像素慢滾、分屏失焦不停、智慧防滾空、暗色畫廊、純淨去噪、原地高清預覽與構圖線、角落參考浮窗、靈感暫存籃與防熄屏護眼。
// @description:ja     サブピクセル滑らか自動スクロール、分割画面で非アクティブ時も継続、ダーク背景、その場高画質プレビュー＆構図線、隅ピン留め資料小窓、一時保存トレイ＆スリープ防止。
// @description:ko     서브픽셀 부드러운 자동 스크롤, 분할 화면 비활성 유지, 다크 갤러리, 제자리 고화질 미리보기 및 구도선, 모서리 고정 미니 창, 임시 보관함 및 화면 꺼짐 방지.
// @author       PinDrift
// @license      MIT
// @match        https://*.pinterest.com/*
// @match        https://*.pinterest.jp/*
// @match        https://*.pinterest.co.uk/*
// @match        https://*.pinterest.de/*
// @match        https://*.pinterest.fr/*
// @match        https://*.pinterest.ca/*
// @match        https://*.pinterest.com.au/*
// @match        https://*.pinterest.es/*
// @match        https://*.pinterest.it/*
// @match        https://*.pinterest.kr/*
// @match        https://*.pinterest.co.kr/*
// @match        https://*.pinterest.ph/*
// @match        https://*.pinterest.nz/*
// @match        https://*.pinterest.pt/*
// @match        https://*.pinterest.se/*
// @match        https://*.pinterest.ch/*
// @match        https://*.pinterest.at/*
// @match        https://*.pinterest.cl/*
// @match        https://*.pinterest.com.mx/*
// @grant        GM_getValue
// @grant        GM_setValue
// @grant        GM_deleteValue
// @run-at       document-idle
// @noframes
// ==/UserScript==

"use strict";
(() => {
  // src/types.ts
  var DEFAULT_SHORTCUTS = {
    toggle: "Space",
    slower: "[",
    faster: "]",
    rewind: "R",
    peek: "Q",
    stash: "S",
    zen: "Z",
    dark: "D",
    gray: "G",
    flip: "H",
    lockHover: "L"
  };
  var DEFAULT_SETTINGS = {
    language: "auto",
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
    manualCooldownMs: 4e3,
    touchHoldEnabled: true,
    wakeLockEnabled: true,
    sleepMinutes: 0,
    autoResumeOnLoad: false,
    lastWasPlaying: false,
    capsuleMode: "mini",
    dockEdge: "right",
    dockYRatio: 0.72,
    shortcuts: { ...DEFAULT_SHORTCUTS }
  };

  // src/platform/storage.ts
  var VALID_LOCALES = /* @__PURE__ */ new Set(["auto", "en", "zh-CN", "zh-TW", "ja", "ko"]);
  var SETTINGS_KEY = "pindrift_settings_v1";
  var STASH_KEY = "pindrift_stash_v1";
  function getChrome() {
    return globalThis.chrome;
  }
  function mergeSettings(raw) {
    if (!raw || typeof raw !== "object") {
      return {
        ...DEFAULT_SETTINGS,
        shortcuts: { ...DEFAULT_SHORTCUTS }
      };
    }
    const obj = raw;
    const language = typeof obj.language === "string" && VALID_LOCALES.has(obj.language) ? obj.language : DEFAULT_SETTINGS.language;
    return {
      ...DEFAULT_SETTINGS,
      ...obj,
      language,
      speed: clampNumber(obj.speed, 8, 180, DEFAULT_SETTINGS.speed),
      brightness: clampNumber(obj.brightness, 55, 100, DEFAULT_SETTINGS.brightness),
      hoverDelayMs: clampNumber(obj.hoverDelayMs, 0, 1e3, DEFAULT_SETTINGS.hoverDelayMs),
      resumeDelayMs: clampNumber(obj.resumeDelayMs, 100, 3e3, DEFAULT_SETTINGS.resumeDelayMs),
      manualCooldownMs: clampNumber(obj.manualCooldownMs, 1e3, 1e4, DEFAULT_SETTINGS.manualCooldownMs),
      dockYRatio: clampNumber(obj.dockYRatio, 0.06, 0.94, DEFAULT_SETTINGS.dockYRatio),
      direction: obj.direction === -1 ? -1 : 1,
      shortcuts: {
        ...DEFAULT_SHORTCUTS,
        ...obj.shortcuts && typeof obj.shortcuts === "object" ? obj.shortcuts : {}
      }
    };
  }
  function clampNumber(val, min, max, fallback) {
    if (typeof val !== "number" || Number.isNaN(val)) return fallback;
    return Math.max(min, Math.min(max, val));
  }
  function safeParseJson(raw) {
    if (typeof raw === "string") {
      try {
        return JSON.parse(raw);
      } catch {
        return null;
      }
    }
    if (raw && typeof raw === "object") {
      return raw;
    }
    return null;
  }
  function createStorageBackend() {
    const chromeApi = getChrome();
    const hasChromeStorage = Boolean(chromeApi?.storage?.local);
    const hasGM = typeof GM_getValue === "function" && typeof GM_setValue === "function";
    async function readRaw(key, preferSync) {
      if (hasChromeStorage) {
        const area = preferSync && chromeApi?.storage?.sync ? chromeApi.storage.sync : chromeApi.storage.local;
        return new Promise((resolve) => {
          try {
            area.get([key], (res) => {
              if (chromeApi?.runtime?.lastError) {
                resolve(readLocalStorage(key));
                return;
              }
              resolve(res?.[key]);
            });
          } catch {
            resolve(readLocalStorage(key));
          }
        });
      }
      if (hasGM) {
        try {
          return GM_getValue(key, void 0);
        } catch {
          return readLocalStorage(key);
        }
      }
      return readLocalStorage(key);
    }
    async function writeRaw(key, value, preferSync) {
      if (hasChromeStorage) {
        const area = preferSync && chromeApi?.storage?.sync ? chromeApi.storage.sync : chromeApi.storage.local;
        await new Promise((resolve) => {
          try {
            area.set({ [key]: value }, () => resolve());
          } catch {
            writeLocalStorage(key, value);
            resolve();
          }
        });
        return;
      }
      if (hasGM) {
        try {
          GM_setValue(key, value);
          return;
        } catch {
          writeLocalStorage(key, value);
          return;
        }
      }
      writeLocalStorage(key, value);
    }
    return {
      async loadSettings() {
        const raw = await readRaw(SETTINGS_KEY, true);
        return mergeSettings(safeParseJson(raw));
      },
      async saveSettings(settings) {
        await writeRaw(SETTINGS_KEY, settings, true);
      },
      async loadStash() {
        const raw = await readRaw(STASH_KEY, false);
        const parsed = safeParseJson(raw);
        return Array.isArray(parsed) ? parsed : [];
      },
      async saveStash(items) {
        await writeRaw(STASH_KEY, items, false);
      }
    };
  }
  function readLocalStorage(key) {
    try {
      const raw = globalThis.localStorage?.getItem(key);
      return raw ? JSON.parse(raw) : void 0;
    } catch {
      return void 0;
    }
  }
  function writeLocalStorage(key, value) {
    try {
      globalThis.localStorage?.setItem(key, JSON.stringify(value));
    } catch {
    }
  }

  // src/core/i18n.ts
  var LOCALE_OPTIONS = [
    { value: "auto", label: "Auto (Browser)" },
    { value: "en", label: "English" },
    { value: "zh-CN", label: "简体中文" },
    { value: "zh-TW", label: "繁體中文" },
    { value: "ja", label: "日本語" },
    { value: "ko", label: "한국어" }
  ];
  var EN = {
    speedUltraSlow: "Drift",
    speedStroll: "Stroll",
    speedBrowse: "Browse",
    speedSkim: "Skim",
    statusPaused: "Paused",
    statusTimerDone: "Rest timer done",
    statusReachedEnd: "End of feed",
    statusLightbox: "Quick Peek",
    statusModal: "Pin open",
    statusInput: "Typing…",
    statusHidden: "Tab hidden",
    statusTouchHold: "Hold freeze",
    statusHover: "Hover pause",
    statusManualScroll: "Manual pause",
    statusWaiting: "Waiting for images…",
    statusSlowLoading: "Loading slow…",
    statusReversePrefix: "Reverse",
    statusMiniBuffering: "Loading…",
    statusMiniPausedTemp: "Hold",
    statusMiniEnded: "Done",
    playTitle: "Start drifting (Space)",
    pauseTitle: "Pause drifting (Space)",
    expandEdgeTitle: "Show PinDrift controls",
    expandPanelTitle: "Click to expand controls (drag to dock left/right)",
    collapseMiniTitle: "Collapse to mini pill",
    collapseEdgeTitle: "Tuck into edge handle",
    dragHandleTitle: "Drag to dock left/right edge",
    settingsTitle: "Settings & Shortcuts",
    openStashDirectTitle: "Open Session Stash",
    chipRewind: "Rewind",
    chipRewindTitle: "Smoothly rewind 0.65 screen & pause 4s (R)",
    chipDirDown: "Down",
    chipDirUp: "Up",
    chipDirTitle: "Toggle downward drift / upward rewind",
    chipStash: "Stash",
    chipStashTitle: "Open Session Stash (hover + S to save)",
    tileZen: "Zen",
    tileZenTitle: "Hide top search bar & sidebar (Z)",
    tileDark: "Dark",
    tileDarkTitle: "Ambient dark canvas, true image colors (D)",
    tileClean: "Clean",
    tileCleanTitle: "Hide card titles & clutter, pure imagery",
    tileLockHover: "Lock",
    tileLockHoverTitle: "Ignore mouse hover pause (L)",
    tileGray: "Gray",
    tileGrayTitle: "Value/grayscale study on images only (G)",
    tileFlip: "Flip",
    tileFlipTitle: "Horizontal mirror on images only (H)",
    tileTimer: "Timer",
    tileTimerTitle: "Sleep/rest fade-out timer (Off / 15 / 30 / 45 / 60m)",
    tileCalmVideos: "Calm Vid",
    tileCalmVideosTitle: "Mute & pause auto-playing feed videos",
    secVisual: "Visual & Declutter",
    secRhythm: "Rhythm & Gestures",
    secShortcuts: "Shortcuts (Click to rebind)",
    secLanguage: "Language",
    setLanguage: "Interface Language",
    setHidePromoted: "Hide promoted / ad pins",
    setBrightness: "Soft bedtime brightness",
    setHoverDelay: "Hover-pause intent delay",
    setResumeDelay: "Hover-leave resume delay",
    setManualCooldown: "Manual scroll cooldown",
    setTouchHold: "Touch press-and-hold freeze",
    setWakeLock: "Keep screen awake (Wake Lock)",
    setAutoResume: "Auto-resume drift on page load",
    keyRecording: "Press key…",
    keyUnset: "None",
    keyResetDefaults: "Reset default shortcuts",
    spaceKeyName: "Space",
    scToggle: "Play / Pause",
    scSlower: "Slower",
    scFaster: "Faster",
    scRewind: "Quick Rewind",
    scPeek: "Quick Peek HD",
    scStash: "Save to Stash",
    scZen: "Zen Split Mode",
    scDark: "Dark Canvas",
    scGray: "Grayscale",
    scFlip: "Mirror Flip",
    scLockHover: "Lock Hover",
    overlayPeekTitle: "Quick Peek HD (Q)",
    overlayStashTitle: "Save to Session Stash (S)",
    lbBadge: "Quick Peek",
    lbHdOriginal: "Original HD",
    lbHd736: "HD 736x",
    lbCloseTitle: "Close (Esc / Q)",
    lbResetZoomTitle: "Reset zoom",
    lbGray: "Gray",
    lbGrayTitle: "Grayscale value study",
    lbFlip: "Flip",
    lbFlipTitle: "Horizontal flip",
    lbGridNone: "Grid",
    lbGridThirds: "Thirds",
    lbGridGolden: "Golden",
    lbGridCrosshair: "Crosshair",
    lbGridTitle: "Cycle composition grid overlay",
    lbPip: "Pin Corner",
    lbPipTitle: "Pin as floating corner reference",
    lbStash: "Stash",
    lbStashed: "Stashed",
    lbStashTitle: "Save to Session Stash",
    lbOpenPin: "Open Pin",
    lbOpenPinTitle: "Open original Pin in new tab",
    pipTitle: "Mini Ref",
    pipGrayTitle: "Grayscale",
    pipFlipTitle: "Mirror flip",
    pipOpacityTitle: "Cycle opacity",
    pipExpandTitle: "Expand to Quick Peek",
    pipCloseTitle: "Close floating ref",
    pipResizeTitle: "Drag to resize",
    stashTitle: "Session Stash",
    stashCloseTitle: "Close stash drawer",
    stashEmptyHtml: "No stashed references yet.<br>Hover any pin and press <b>S</b> or tap the star to collect without breaking flow.",
    stashCopyMd: "Copy MD",
    stashCopyUrls: "Copy URLs",
    stashClearTitle: "Clear stash",
    stashPinCornerTitle: "Pin to corner",
    stashOpenPinTitle: "Open original Pin",
    stashRemoveTitle: "Remove",
    stashDefaultPinTitle: "Pinterest Reference",
    toastStart: "Drifting · {label} {speed}px/s",
    toastPause: "Paused",
    toastSpeed: "Speed: {label} · {speed} px/s",
    toastDirUp: "Switched to upward reverse drift",
    toastDirDown: "Switched to downward drift",
    toastRewind: "Rewound (paused for {sec}s)",
    toastTimerOff: "Rest timer off",
    toastTimerSet: "Rest timer: gentle stop in {min} min",
    toastTimerDone: "Rest timer complete — take a quick eye break",
    toastReachedEnd: "Reached the bottom of this feed",
    toastTopReached: "Reached the top of the page",
    toastHoverFirst: "Hover a pin image first to Quick Peek",
    toastZenOn: "Zen Split Mode · ON (move mouse to top edge to peek search)",
    toastZenOff: "Zen Split Mode · OFF",
    toastDarkOn: "Ambient Dark Canvas · ON",
    toastDarkOff: "Ambient Dark Canvas · OFF",
    toastGrayOn: "Grayscale Study · ON",
    toastGrayOff: "Grayscale Study · OFF",
    toastFlipOn: "Horizontal Mirror · ON",
    toastFlipOff: "Horizontal Mirror · OFF",
    toastLockOn: "Hover Lock · ON (hover will not pause)",
    toastLockOff: "Hover Lock · OFF (hover pauses drift)",
    toastStashedCount: "Stashed ({count} total)",
    toastStashedSingle: "Saved to Session Stash",
    toastAlreadyStashed: "Already in Session Stash",
    toastPinnedCorner: "Pinned to corner as floating reference",
    toastCopiedMd: "Copied Markdown list",
    toastCopiedUrls: "Copied all URLs",
    toastStashEmpty: "Stash is empty",
    toastStashCleared: "Cleared Session Stash",
    toastShortcutSet: "Shortcut set to {key}",
    toastShortcutReset: "Shortcuts reset to defaults",
    toastLanguageChanged: "Language switched to {lang}"
  };
  var ZH_CN = {
    speedUltraSlow: "极慢",
    speedStroll: "漫步",
    speedBrowse: "浏览",
    speedSkim: "速览",
    statusPaused: "已暂停",
    statusTimerDone: "定时护眼已停",
    statusReachedEnd: "已到底部",
    statusLightbox: "大图预览中",
    statusModal: "查看详情暂停",
    statusInput: "输入暂停中",
    statusHidden: "后台暂停",
    statusTouchHold: "按住定格中",
    statusHover: "悬停暂停",
    statusManualScroll: "手动接管冷却",
    statusWaiting: "等待图片加载…",
    statusSlowLoading: "缓行等图中…",
    statusReversePrefix: "倒带",
    statusMiniBuffering: "等图中…",
    statusMiniPausedTemp: "暂定",
    statusMiniEnded: "已停",
    playTitle: "开始慢滚 (空格)",
    pauseTitle: "暂停慢滚 (空格)",
    expandEdgeTitle: "展开 PinDrift 控制条",
    expandPanelTitle: "点击展开完整控制面板（可拖拽停靠左右边缘）",
    collapseMiniTitle: "折叠为迷你胶囊",
    collapseEdgeTitle: "收折为侧边隐身条",
    dragHandleTitle: "按住拖拽到屏幕左/右边缘",
    settingsTitle: "高级设置与自定义快捷键",
    openStashDirectTitle: "点击直接打开灵感暂存篮",
    chipRewind: "回看",
    chipRewindTitle: "平滑向上回退 0.65 屏并暂停 4 秒 (R)",
    chipDirDown: "向下",
    chipDirUp: "倒带中",
    chipDirTitle: "切换向下漫步 / 向上倒带",
    chipStash: "灵感篮",
    chipStashTitle: "打开灵感暂存篮（悬停按 S 收藏）",
    tileZen: "纯净屏",
    tileZenTitle: "收起顶部搜索栏与侧边栏 (Z)",
    tileDark: "暗色底",
    tileDarkTitle: "暗色画廊背景，图片原色不变 (D)",
    tileClean: "去杂字",
    tileCleanTitle: "隐藏图下标题与作者，仅留纯图",
    tileLockHover: "防误停",
    tileLockHoverTitle: "锁定慢滚，忽略鼠标悬停暂停 (L)",
    tileGray: "灰度",
    tileGrayTitle: "素描明度参考，仅作用于图片 (G)",
    tileFlip: "镜像",
    tileFlipTitle: "水平翻转构图参考，文字不翻 (H)",
    tileTimer: "护眼定时",
    tileTimerTitle: "定时渐停护眼（点击循环：关 / 15 / 30 / 45 / 60 分钟）",
    tileCalmVideos: "静视频",
    tileCalmVideosTitle: "静音并暂停自动播放的干扰视频",
    secVisual: "视觉与净化",
    secRhythm: "节奏与手势",
    secShortcuts: "自定义快捷键 (点击录制)",
    secLanguage: "语言 / Language",
    setLanguage: "界面语言",
    setHidePromoted: "过滤推广广告卡片",
    setBrightness: "睡前柔和亮度",
    setHoverDelay: "悬停触发防误触延迟",
    setResumeDelay: "移开后平滑恢复延迟",
    setManualCooldown: "手动滑动后冷却时间",
    setTouchHold: "触屏按住画面临时定格",
    setWakeLock: "慢滚期间防息屏 (Wake Lock)",
    setAutoResume: "打开页面自动恢复上次滚动",
    keyRecording: "请按键…",
    keyUnset: "未设",
    keyResetDefaults: "恢复默认快捷键",
    spaceKeyName: "空格",
    scToggle: "启停滚动",
    scSlower: "减速",
    scFaster: "加速",
    scRewind: "回看一步",
    scPeek: "原地高清预览",
    scStash: "收入灵感篮",
    scZen: "纯净分屏",
    scDark: "暗色画廊",
    scGray: "素描灰度",
    scFlip: "水平镜像",
    scLockHover: "防误停锁定",
    overlayPeekTitle: "原地高清预览 (Q)",
    overlayStashTitle: "收入灵感暂存篮 (S)",
    lbBadge: "原地预览",
    lbHdOriginal: "原图 HD",
    lbHd736: "高清 736x",
    lbCloseTitle: "关闭 (Esc / Q)",
    lbResetZoomTitle: "重置缩放",
    lbGray: "灰度",
    lbGrayTitle: "素描灰度",
    lbFlip: "镜像",
    lbFlipTitle: "水平翻转",
    lbGridNone: "构图线",
    lbGridThirds: "三分法",
    lbGridGolden: "黄金比",
    lbGridCrosshair: "中心十字",
    lbGridTitle: "切换构图辅助线",
    lbPip: "钉在角落",
    lbPipTitle: "作为独立参考浮窗钉在角落",
    lbStash: "灵感篮",
    lbStashed: "已暂存",
    lbStashTitle: "收入本次会话灵感篮",
    lbOpenPin: "原 Pin",
    lbOpenPinTitle: "在新标签页打开原 Pin 收藏",
    pipTitle: "参考浮窗",
    pipGrayTitle: "灰度",
    pipFlipTitle: "水平翻转",
    pipOpacityTitle: "切换透明度",
    pipExpandTitle: "放大预览",
    pipCloseTitle: "关闭浮窗",
    pipResizeTitle: "拖拽调整大小",
    stashTitle: "灵感暂存篮",
    stashCloseTitle: "关闭灵感篮",
    stashEmptyHtml: "还没有暂存参考图<br>悬停图片按 <b>S</b> 或点星标<br>即可不打断心流随时收录",
    stashCopyMd: "复制 Markdown",
    stashCopyUrls: "复制链接",
    stashClearTitle: "清空灵感篮",
    stashPinCornerTitle: "钉在角落",
    stashOpenPinTitle: "打开原 Pin",
    stashRemoveTitle: "移出",
    stashDefaultPinTitle: "Pinterest 参考图",
    toastStart: "开始慢滚 · {label} {speed}px/s",
    toastPause: "已暂停慢滚",
    toastSpeed: "速度：{label} · {speed} px/s",
    toastDirUp: "切换为向上倒带慢滚",
    toastDirDown: "切换为向下漫步慢滚",
    toastRewind: "回看上一段（暂停 {sec} 秒）",
    toastTimerOff: "护眼定时已关闭",
    toastTimerSet: "护眼定时：{min} 分钟后温柔渐停",
    toastTimerDone: "定时护眼时间到，已温柔暂停 — 休息一下眼睛吧",
    toastReachedEnd: "已到达当前信息流底部",
    toastTopReached: "已回到页面顶部",
    toastHoverFirst: "请先将鼠标移到某张图片上再按预览键",
    toastZenOn: "纯净分屏 · 开（鼠标贴顶可呼出搜索栏）",
    toastZenOff: "纯净分屏 · 关",
    toastDarkOn: "暗色画廊背景 · 开",
    toastDarkOff: "暗色画廊背景 · 关",
    toastGrayOn: "素描灰度参考 · 开",
    toastGrayOff: "素描灰度参考 · 关",
    toastFlipOn: "水平镜像翻转 · 开",
    toastFlipOff: "水平镜像翻转 · 关",
    toastLockOn: "防误停锁定 · 开（悬停不暂停）",
    toastLockOff: "防误停锁定 · 关（悬停自动暂停）",
    toastStashedCount: "已收入灵感篮（共 {count} 张）",
    toastStashedSingle: "已收入灵感篮",
    toastAlreadyStashed: "已在灵感篮中",
    toastPinnedCorner: "已钉在角落作为参考浮窗",
    toastCopiedMd: "已复制 Markdown 清单",
    toastCopiedUrls: "已复制全部链接",
    toastStashEmpty: "灵感篮为空",
    toastStashCleared: "已清空灵感篮",
    toastShortcutSet: "快捷键已设为 {key}",
    toastShortcutReset: "已恢复默认快捷键",
    toastLanguageChanged: "界面语言已切换为 {lang}"
  };
  var ZH_TW = {
    speedUltraSlow: "極慢",
    speedStroll: "漫步",
    speedBrowse: "瀏覽",
    speedSkim: "速覽",
    statusPaused: "已暫停",
    statusTimerDone: "定時護眼已停",
    statusReachedEnd: "已到底部",
    statusLightbox: "大圖預覽中",
    statusModal: "檢視詳情暫停",
    statusInput: "輸入暫停中",
    statusHidden: "背景暫停",
    statusTouchHold: "按住定格中",
    statusHover: "懸停暫停",
    statusManualScroll: "手動接管冷卻",
    statusWaiting: "等待圖片載入…",
    statusSlowLoading: "緩行等圖中…",
    statusReversePrefix: "倒帶",
    statusMiniBuffering: "等圖中…",
    statusMiniPausedTemp: "暫定",
    statusMiniEnded: "已停",
    playTitle: "開始慢滾 (空白鍵)",
    pauseTitle: "暫停慢滾 (空白鍵)",
    expandEdgeTitle: "展開 PinDrift 控制列",
    expandPanelTitle: "點擊展開完整控制面板（可拖曳停靠左右邊緣）",
    collapseMiniTitle: "收合為迷你膠囊",
    collapseEdgeTitle: "收折為側邊隱身條",
    dragHandleTitle: "按住拖曳至螢幕左/右邊緣",
    settingsTitle: "進階設定與自訂快捷鍵",
    openStashDirectTitle: "點擊開啟靈感暫存籃",
    chipRewind: "回看",
    chipRewindTitle: "平滑向上回退 0.65 屏並暫停 4 秒 (R)",
    chipDirDown: "向下",
    chipDirUp: "倒帶中",
    chipDirTitle: "切換向下漫步 / 向上倒帶",
    chipStash: "靈感籃",
    chipStashTitle: "開啟靈感暫存籃（懸停按 S 收藏）",
    tileZen: "純淨屏",
    tileZenTitle: "隱藏頂部搜尋列與側邊欄 (Z)",
    tileDark: "暗色底",
    tileDarkTitle: "暗色畫廊背景，圖片原色不變 (D)",
    tileClean: "去雜字",
    tileCleanTitle: "隱藏圖下標題與作者，僅留純圖",
    tileLockHover: "防誤停",
    tileLockHoverTitle: "鎖定慢滾，忽略滑鼠懸停暫停 (L)",
    tileGray: "灰階",
    tileGrayTitle: "素描明度參考，僅作用於圖片 (G)",
    tileFlip: "鏡像",
    tileFlipTitle: "水平翻轉構圖參考，文字不翻 (H)",
    tileTimer: "護眼定時",
    tileTimerTitle: "定時漸停護眼（點擊循環：關 / 15 / 30 / 45 / 60 分鐘）",
    tileCalmVideos: "靜影片",
    tileCalmVideosTitle: "靜音並暫停自動播放的干擾影片",
    secVisual: "視覺與淨化",
    secRhythm: "節奏與手勢",
    secShortcuts: "自訂快捷鍵 (點擊錄製)",
    secLanguage: "語言 / Language",
    setLanguage: "介面語言",
    setHidePromoted: "過濾推廣廣告卡片",
    setBrightness: "睡前柔和亮度",
    setHoverDelay: "懸停觸發防誤觸延遲",
    setResumeDelay: "移開後平滑恢復延遲",
    setManualCooldown: "手動滑動後冷卻時間",
    setTouchHold: "觸控按住畫面臨時定格",
    setWakeLock: "慢滾期間防熄屏 (Wake Lock)",
    setAutoResume: "開啟頁面自動恢復上次滾動",
    keyRecording: "請按鍵…",
    keyUnset: "未設",
    keyResetDefaults: "恢復預設快捷鍵",
    spaceKeyName: "空白鍵",
    scToggle: "啟停滾動",
    scSlower: "減速",
    scFaster: "加速",
    scRewind: "回看一步",
    scPeek: "原地高清預覽",
    scStash: "收入靈感籃",
    scZen: "純淨分屏",
    scDark: "暗色畫廊",
    scGray: "素描灰階",
    scFlip: "水平鏡像",
    scLockHover: "防誤停鎖定",
    overlayPeekTitle: "原地高清預覽 (Q)",
    overlayStashTitle: "收入靈感暫存籃 (S)",
    lbBadge: "原地預覽",
    lbHdOriginal: "原圖 HD",
    lbHd736: "高清 736x",
    lbCloseTitle: "關閉 (Esc / Q)",
    lbResetZoomTitle: "重設縮放",
    lbGray: "灰階",
    lbGrayTitle: "素描灰階",
    lbFlip: "鏡像",
    lbFlipTitle: "水平翻轉",
    lbGridNone: "構圖線",
    lbGridThirds: "三分法",
    lbGridGolden: "黃金比",
    lbGridCrosshair: "中心十字",
    lbGridTitle: "切換構圖輔助線",
    lbPip: "釘在角落",
    lbPipTitle: "作為獨立參考浮窗釘在角落",
    lbStash: "靈感籃",
    lbStashed: "已暫存",
    lbStashTitle: "收入本次工作階段靈感籃",
    lbOpenPin: "原 Pin",
    lbOpenPinTitle: "在新分頁開啟原 Pin 收藏",
    pipTitle: "參考浮窗",
    pipGrayTitle: "灰階",
    pipFlipTitle: "水平翻轉",
    pipOpacityTitle: "切換透明度",
    pipExpandTitle: "放大預覽",
    pipCloseTitle: "關閉浮窗",
    pipResizeTitle: "拖曳調整大小",
    stashTitle: "靈感暫存籃",
    stashCloseTitle: "關閉靈感籃",
    stashEmptyHtml: "還沒有暫存參考圖<br>懸停圖片按 <b>S</b> 或點星號<br>即可不打斷心流隨時收錄",
    stashCopyMd: "複製 Markdown",
    stashCopyUrls: "複製連結",
    stashClearTitle: "清空靈感籃",
    stashPinCornerTitle: "釘在角落",
    stashOpenPinTitle: "開啟原 Pin",
    stashRemoveTitle: "移出",
    stashDefaultPinTitle: "Pinterest 參考圖",
    toastStart: "開始慢滾 · {label} {speed}px/s",
    toastPause: "已暫停慢滾",
    toastSpeed: "速度：{label} · {speed} px/s",
    toastDirUp: "切換為向上倒帶慢滾",
    toastDirDown: "切換為向下漫步慢滾",
    toastRewind: "回看上一段（暫停 {sec} 秒）",
    toastTimerOff: "護眼定時已關閉",
    toastTimerSet: "護眼定時：{min} 分鐘後溫柔漸停",
    toastTimerDone: "定時護眼時間到，已溫柔暫停 — 休息一下眼睛吧",
    toastReachedEnd: "已到達目前資訊流底部",
    toastTopReached: "已回到頁面頂部",
    toastHoverFirst: "請先將滑鼠移到某張圖片上再按預覽鍵",
    toastZenOn: "純淨分屏 · 開（滑鼠貼頂可呼出搜尋列）",
    toastZenOff: "純淨分屏 · 關",
    toastDarkOn: "暗色畫廊背景 · 開",
    toastDarkOff: "暗色畫廊背景 · 關",
    toastGrayOn: "素描灰階參考 · 開",
    toastGrayOff: "素描灰階參考 · 關",
    toastFlipOn: "水平鏡像翻轉 · 開",
    toastFlipOff: "水平鏡像翻轉 · 關",
    toastLockOn: "防誤停鎖定 · 開（懸停不暫停）",
    toastLockOff: "防誤停鎖定 · 關（懸停自動暫停）",
    toastStashedCount: "已收入靈感籃（共 {count} 張）",
    toastStashedSingle: "已收入靈感籃",
    toastAlreadyStashed: "已在靈感籃中",
    toastPinnedCorner: "已釘在角落作為參考浮窗",
    toastCopiedMd: "已複製 Markdown 清單",
    toastCopiedUrls: "已複製全部連結",
    toastStashEmpty: "靈感籃為空",
    toastStashCleared: "已清空靈感籃",
    toastShortcutSet: "快捷鍵已設為 {key}",
    toastShortcutReset: "已恢復預設快捷鍵",
    toastLanguageChanged: "介面語言已切換為 {lang}"
  };
  var JA = {
    speedUltraSlow: "極低速",
    speedStroll: "ゆったり",
    speedBrowse: "標準",
    speedSkim: "速見",
    statusPaused: "一時停止",
    statusTimerDone: "タイマー終了",
    statusReachedEnd: "最下部に到達",
    statusLightbox: "プレビュー中",
    statusModal: "詳細表示中",
    statusInput: "入力中は停止",
    statusHidden: "非表示で停止",
    statusTouchHold: "長押し停止中",
    statusHover: "ホバー停止",
    statusManualScroll: "手動操作待機",
    statusWaiting: "画像読込待ち…",
    statusSlowLoading: "読込減速中…",
    statusReversePrefix: "逆戻し",
    statusMiniBuffering: "読込中…",
    statusMiniPausedTemp: "待機",
    statusMiniEnded: "完了",
    playTitle: "自動スクロール開始 (Space)",
    pauseTitle: "一時停止 (Space)",
    expandEdgeTitle: "PinDrift パネルを開く",
    expandPanelTitle: "クリックで展開（ドラッグで左右端に固定）",
    collapseMiniTitle: "ミニカプセルに折りたたむ",
    collapseEdgeTitle: "画面端にスリム収納",
    dragHandleTitle: "ドラッグで左右端へ移動",
    settingsTitle: "詳細設定・ショートカット",
    openStashDirectTitle: "一時保存トレイを開く",
    chipRewind: "少し戻す",
    chipRewindTitle: "0.65画面ぶん滑らかに戻して4秒停止 (R)",
    chipDirDown: "下方向",
    chipDirUp: "逆戻し",
    chipDirTitle: "下スクロール / 上逆戻し切替",
    chipStash: "保存箱",
    chipStashTitle: "一時保存トレイを開く (ホバー+S)",
    tileZen: "集中表示",
    tileZenTitle: "検索バーとサイドバーを隠す (Z)",
    tileDark: "ダーク",
    tileDarkTitle: "目に優しい暗色背景・画像の色は維持 (D)",
    tileClean: "純画像",
    tileCleanTitle: "タイトルや文字情報を隠して画像のみ表示",
    tileLockHover: "誤停止防止",
    tileLockHoverTitle: "マウスホバーでの自動停止を無効化 (L)",
    tileGray: "白黒",
    tileGrayTitle: "明度確認用グレースケール・画像のみ (G)",
    tileFlip: "左右反転",
    tileFlipTitle: "構図確認用ミラー反転・文字は反転しない (H)",
    tileTimer: "タイマー",
    tileTimerTitle: "休憩フェードアウト (OFF/15/30/45/60分)",
    tileCalmVideos: "動画静音",
    tileCalmVideosTitle: "自動再生動画をミュート＆停止",
    secVisual: "表示・ノイズ除去",
    secRhythm: "スクロール・操作",
    secShortcuts: "ショートカット (クリックで変更)",
    secLanguage: "言語 / Language",
    setLanguage: "表示言語",
    setHidePromoted: "プロモーション広告を非表示",
    setBrightness: "夜間ソフト明るさ",
    setHoverDelay: "ホバー停止までの遅延",
    setResumeDelay: "ホバー解除後の再開遅延",
    setManualCooldown: "手動スクロール後の待機時間",
    setTouchHold: "タッチ長押しで一時停止",
    setWakeLock: "スクロール中のスリープ防止",
    setAutoResume: "ページ読み込み時に自動再開",
    keyRecording: "キーを押す…",
    keyUnset: "未設定",
    keyResetDefaults: "デフォルトに戻す",
    spaceKeyName: "Space",
    scToggle: "開始 / 停止",
    scSlower: "減速",
    scFaster: "加速",
    scRewind: "少し戻す",
    scPeek: "高画質プレビュー",
    scStash: "保存箱に追加",
    scZen: "集中表示",
    scDark: "ダーク背景",
    scGray: "グレースケール",
    scFlip: "左右反転",
    scLockHover: "ホバー停止ロック",
    overlayPeekTitle: "その場で高画質プレビュー (Q)",
    overlayStashTitle: "一時保存トレイに追加 (S)",
    lbBadge: "クイック表示",
    lbHdOriginal: "原寸 HD",
    lbHd736: "高画質 736x",
    lbCloseTitle: "閉じる (Esc / Q)",
    lbResetZoomTitle: "倍率リセット",
    lbGray: "白黒",
    lbGrayTitle: "グレースケール表示",
    lbFlip: "反転",
    lbFlipTitle: "左右反転",
    lbGridNone: "構図線",
    lbGridThirds: "三分割",
    lbGridGolden: "黄金比",
    lbGridCrosshair: "中心線",
    lbGridTitle: "構図ガイド線を切替",
    lbPip: "隅に固定",
    lbPipTitle: "角にミニ資料ウィンドウとして固定",
    lbStash: "保存箱",
    lbStashed: "保存済",
    lbStashTitle: "一時保存トレイに追加",
    lbOpenPin: "元Pin",
    lbOpenPinTitle: "新しいタブで元のピンを開く",
    pipTitle: "資料小窓",
    pipGrayTitle: "白黒",
    pipFlipTitle: "左右反転",
    pipOpacityTitle: "透過度を切替",
    pipExpandTitle: "拡大表示",
    pipCloseTitle: "閉じる",
    pipResizeTitle: "ドラッグでサイズ変更",
    stashTitle: "一時保存トレイ",
    stashCloseTitle: "閉じる",
    stashEmptyHtml: "保存した資料はまだありません<br>画像にカーソルを合わせて <b>S</b> または★で<br>閲覧を止めずに集められます",
    stashCopyMd: "MD コピー",
    stashCopyUrls: "URL コピー",
    stashClearTitle: "すべてクリア",
    stashPinCornerTitle: "隅に固定",
    stashOpenPinTitle: "元のピンを開く",
    stashRemoveTitle: "削除",
    stashDefaultPinTitle: "Pinterest 資料",
    toastStart: "スクロール開始 · {label} {speed}px/s",
    toastPause: "一時停止しました",
    toastSpeed: "速度：{label} · {speed} px/s",
    toastDirUp: "上方向（逆戻し）に切替",
    toastDirDown: "下方向に切替",
    toastRewind: "少し戻しました（{sec}秒停止）",
    toastTimerOff: "休憩タイマー OFF",
    toastTimerSet: "休憩タイマー：{min}分後にゆっくり停止",
    toastTimerDone: "タイマー終了 — 目を少し休めましょう",
    toastReachedEnd: "フィードの最下部に到達しました",
    toastTopReached: "ページの先頭に戻りました",
    toastHoverFirst: "画像の上にカーソルを置いてから押してください",
    toastZenOn: "集中表示 ON（画面上端へマウスを動かすと検索バー表示）",
    toastZenOff: "集中表示 OFF",
    toastDarkOn: "ダーク背景 ON",
    toastDarkOff: "ダーク背景 OFF",
    toastGrayOn: "グレースケール ON",
    toastGrayOff: "グレースケール OFF",
    toastFlipOn: "左右反転 ON",
    toastFlipOff: "左右反転 OFF",
    toastLockOn: "ホバー停止ロック ON",
    toastLockOff: "ホバー停止ロック OFF",
    toastStashedCount: "保存箱に追加しました（計 {count} 件）",
    toastStashedSingle: "保存箱に追加しました",
    toastAlreadyStashed: "すでに保存箱にあります",
    toastPinnedCorner: "角にミニ資料として固定しました",
    toastCopiedMd: "Markdown リストをコピーしました",
    toastCopiedUrls: "URL 一覧をコピーしました",
    toastStashEmpty: "保存箱は空です",
    toastStashCleared: "保存箱を空にしました",
    toastShortcutSet: "ショートカットを {key} に設定しました",
    toastShortcutReset: "ショートカットを初期化しました",
    toastLanguageChanged: "言語を {lang} に変更しました"
  };
  var KO = {
    speedUltraSlow: "초저속",
    speedStroll: "산책",
    speedBrowse: "보통",
    speedSkim: "빠르게",
    statusPaused: "일시정지",
    statusTimerDone: "휴식 타이머 종료",
    statusReachedEnd: "피드 끝 도달",
    statusLightbox: "확대 미리보기",
    statusModal: "핀 상세 열림",
    statusInput: "입력 중 일시정지",
    statusHidden: "백그라운드 정지",
    statusTouchHold: "길게 눌러 정지",
    statusHover: "호버 일시정지",
    statusManualScroll: "수동 조작 대기",
    statusWaiting: "이미지 로딩 대기…",
    statusSlowLoading: "로딩 감속 중…",
    statusReversePrefix: "역방향",
    statusMiniBuffering: "로딩중…",
    statusMiniPausedTemp: "대기",
    statusMiniEnded: "완료",
    playTitle: "자동 스크롤 시작 (Space)",
    pauseTitle: "일시정지 (Space)",
    expandEdgeTitle: "PinDrift 패널 열기",
    expandPanelTitle: "클릭하여 펼치기 (드래그해 좌/우 고정)",
    collapseMiniTitle: "미니 캡슐로 접기",
    collapseEdgeTitle: "화면 가장자리로 숨기기",
    dragHandleTitle: "드래그하여 좌/우 가장자리에 고정",
    settingsTitle: "설정 및 단축키",
    openStashDirectTitle: "임시 보관함 열기",
    chipRewind: "되감기",
    chipRewindTitle: "0.65화면 위로 부드럽게 되감고 4초 정지 (R)",
    chipDirDown: "아래로",
    chipDirUp: "역방향",
    chipDirTitle: "아래로 / 위로 방향 전환",
    chipStash: "보관함",
    chipStashTitle: "임시 보관함 열기 (호버 + S로 저장)",
    tileZen: "집중모드",
    tileZenTitle: "상단 검색바와 사이드바 숨기기 (Z)",
    tileDark: "다크배경",
    tileDarkTitle: "어두운 배경, 이미지 원색 유지 (D)",
    tileClean: "순수뷰",
    tileCleanTitle: "카드 제목과 불필요한 요소 숨기기",
    tileLockHover: "오작동잠금",
    tileLockHoverTitle: "마우스 호버 자동 정지 무시 (L)",
    tileGray: "흑백",
    tileGrayTitle: "명도 확인용 흑백 필터 · 이미지만 적용 (G)",
    tileFlip: "좌우반전",
    tileFlipTitle: "구도 확인용 좌우 반전 · 글자 유지 (H)",
    tileTimer: "타이머",
    tileTimerTitle: "눈 휴식 자동 정지 (꺼짐/15/30/45/60분)",
    tileCalmVideos: "영상정지",
    tileCalmVideosTitle: "자동 재생 피드 영상 음소거 및 정지",
    secVisual: "화면 및 정리",
    secRhythm: "리듬 및 제스처",
    secShortcuts: "단축키 설정 (클릭 후 입력)",
    secLanguage: "언어 / Language",
    setLanguage: "인터페이스 언어",
    setHidePromoted: "광고 / 프로모션 핀 숨기기",
    setBrightness: "취침용 부드러운 밝기",
    setHoverDelay: "호버 정지 반응 지연",
    setResumeDelay: "호버 해제 후 재개 지연",
    setManualCooldown: "수동 스크롤 후 대기 시간",
    setTouchHold: "터치 길게 눌러 일시정지",
    setWakeLock: "스크롤 중 화면 꺼짐 방지",
    setAutoResume: "페이지 로드 시 이전 스크롤 재개",
    keyRecording: "키 입력…",
    keyUnset: "없음",
    keyResetDefaults: "기본 단축키 복원",
    spaceKeyName: "Space",
    scToggle: "재생 / 정지",
    scSlower: "속도 줄이기",
    scFaster: "속도 높이기",
    scRewind: "한 단계 되감기",
    scPeek: "고화질 미리보기",
    scStash: "보관함에 저장",
    scZen: "집중 분할 모드",
    scDark: "다크 갤러리",
    scGray: "흑백 명도 보기",
    scFlip: "좌우 반전",
    scLockHover: "호버 정지 잠금",
    overlayPeekTitle: "제자리 고화질 미리보기 (Q)",
    overlayStashTitle: "임시 보관함에 담기 (S)",
    lbBadge: "빠른 보기",
    lbHdOriginal: "원본 HD",
    lbHd736: "고화질 736x",
    lbCloseTitle: "닫기 (Esc / Q)",
    lbResetZoomTitle: "배율 초기화",
    lbGray: "흑백",
    lbGrayTitle: "흑백 명도 보기",
    lbFlip: "반전",
    lbFlipTitle: "좌우 반전",
    lbGridNone: "구도선",
    lbGridThirds: "삼분할",
    lbGridGolden: "황금비",
    lbGridCrosshair: "십자선",
    lbGridTitle: "구도 가이드 전환",
    lbPip: "모서리 고정",
    lbPipTitle: "모서리에 미니 레퍼런스 창 고정",
    lbStash: "보관함",
    lbStashed: "보관됨",
    lbStashTitle: "임시 보관함에 저장",
    lbOpenPin: "원본 핀",
    lbOpenPinTitle: "새 탭에서 원본 핀 열기",
    pipTitle: "미니 레퍼런스",
    pipGrayTitle: "흑백",
    pipFlipTitle: "좌우 반전",
    pipOpacityTitle: "투명도 전환",
    pipExpandTitle: "크게 보기",
    pipCloseTitle: "닫기",
    pipResizeTitle: "드래그하여 크기 조절",
    stashTitle: "임시 보관함",
    stashCloseTitle: "닫기",
    stashEmptyHtml: "아직 저장된 레퍼런스가 없습니다.<br>이미지에 마우스를 올리고 <b>S</b> 또는 ★을 눌러<br>흐름을 끊지 않고 수집하세요.",
    stashCopyMd: "MD 복사",
    stashCopyUrls: "URL 복사",
    stashClearTitle: "모두 비우기",
    stashPinCornerTitle: "모서리에 고정",
    stashOpenPinTitle: "원본 핀 열기",
    stashRemoveTitle: "삭제",
    stashDefaultPinTitle: "Pinterest 레퍼런스",
    toastStart: "스크롤 시작 · {label} {speed}px/s",
    toastPause: "일시정지됨",
    toastSpeed: "속도: {label} · {speed} px/s",
    toastDirUp: "위쪽 역방향 스크롤로 전환",
    toastDirDown: "아래쪽 스크롤로 전환",
    toastRewind: "이전 구간으로 되감기 ({sec}초 정지)",
    toastTimerOff: "휴식 타이머 꺼짐",
    toastTimerSet: "휴식 타이머: {min}분 후 부드럽게 정지",
    toastTimerDone: "타이머 종료 — 잠시 눈을 쉬어 주세요",
    toastReachedEnd: "피드 맨 아래에 도달했습니다",
    toastTopReached: "페이지 맨 위로 돌아왔습니다",
    toastHoverFirst: "이미지 위에 마우스를 올린 뒤 눌러주세요",
    toastZenOn: "집중 모드 켜짐 (상단 가장자리에 마우스를 대면 검색바 표시)",
    toastZenOff: "집중 모드 꺼짐",
    toastDarkOn: "다크 갤러리 배경 켜짐",
    toastDarkOff: "다크 갤러리 배경 꺼짐",
    toastGrayOn: "흑백 명도 참고 켜짐",
    toastGrayOff: "흑백 명도 참고 꺼짐",
    toastFlipOn: "좌우 반전 켜짐",
    toastFlipOff: "좌우 반전 꺼짐",
    toastLockOn: "호버 정지 잠금 켜짐",
    toastLockOff: "호버 정지 잠금 꺼짐",
    toastStashedCount: "보관함에 담김 (총 {count}개)",
    toastStashedSingle: "임시 보관함에 담았습니다",
    toastAlreadyStashed: "이미 보관함에 있습니다",
    toastPinnedCorner: "모서리에 미니 레퍼런스로 고정됨",
    toastCopiedMd: "Markdown 목록 복사됨",
    toastCopiedUrls: "전체 링크 복사됨",
    toastStashEmpty: "보관함이 비어 있습니다",
    toastStashCleared: "보관함을 비웠습니다",
    toastShortcutSet: "단축키가 {key}(으)로 설정됨",
    toastShortcutReset: "기본 단축키로 복원됨",
    toastLanguageChanged: "언어가 {lang}(으)로 변경됨"
  };
  var DICTIONARIES = {
    en: EN,
    "zh-CN": ZH_CN,
    "zh-TW": ZH_TW,
    ja: JA,
    ko: KO
  };
  function resolveLocale(setting, browserLang) {
    if (setting !== "auto" && setting in DICTIONARIES) {
      return setting;
    }
    const raw = (browserLang ?? (typeof navigator !== "undefined" ? navigator.language : "en") ?? "en").toLowerCase().trim();
    if (raw.startsWith("zh-tw") || raw.startsWith("zh-hk") || raw.startsWith("zh-mo") || raw.includes("hant")) {
      return "zh-TW";
    }
    if (raw.startsWith("zh")) return "zh-CN";
    if (raw.startsWith("ja")) return "ja";
    if (raw.startsWith("ko")) return "ko";
    return "en";
  }
  var I18n = class {
    locale;
    listeners = /* @__PURE__ */ new Set();
    constructor(setting = "auto", browserLang) {
      this.locale = resolveLocale(setting, browserLang);
    }
    getLocale() {
      return this.locale;
    }
    setSetting(setting, browserLang) {
      const next = resolveLocale(setting, browserLang);
      if (next === this.locale) return false;
      this.locale = next;
      for (const fn of this.listeners) fn();
      return true;
    }
    subscribe(fn) {
      this.listeners.add(fn);
      return () => this.listeners.delete(fn);
    }
    t(key, vars) {
      const dict = DICTIONARIES[this.locale] ?? DICTIONARIES.en;
      let text = dict[key] ?? DICTIONARIES.en[key] ?? String(key);
      if (vars) {
        for (const [k, v] of Object.entries(vars)) {
          text = text.replaceAll(`{${k}}`, String(v));
        }
      }
      return text;
    }
  };

  // src/core/speed.ts
  var MIN_SPEED = 8;
  var MAX_SPEED = 180;
  var CURVE_EXPONENT = 2.2;
  var SPEED_PRESETS = [
    { id: "ultra-slow", labelKey: "speedUltraSlow", label: "极慢", speed: 14 },
    { id: "stroll", labelKey: "speedStroll", label: "漫步", speed: 28 },
    { id: "browse", labelKey: "speedBrowse", label: "浏览", speed: 55 },
    { id: "skim", labelKey: "speedSkim", label: "速览", speed: 110 }
  ];
  function clampSpeed(speed) {
    if (!Number.isFinite(speed)) return 28;
    return Math.round(Math.max(MIN_SPEED, Math.min(MAX_SPEED, speed)));
  }
  function sliderToSpeed(t) {
    const clamped = Math.max(0, Math.min(1, t));
    const raw = MIN_SPEED + (MAX_SPEED - MIN_SPEED) * Math.pow(clamped, CURVE_EXPONENT);
    return clampSpeed(raw);
  }
  function speedToSlider(speed) {
    const norm = Math.max(0, Math.min(1, (speed - MIN_SPEED) / (MAX_SPEED - MIN_SPEED)));
    return Math.pow(norm, 1 / CURVE_EXPONENT);
  }
  function stepSpeed(currentSpeed, deltaSteps) {
    let next = currentSpeed;
    const steps = Math.abs(deltaSteps);
    const sign = deltaSteps >= 0 ? 1 : -1;
    for (let i = 0; i < steps; i++) {
      const delta = Math.max(2, Math.round(next * 0.16));
      next = clampSpeed(next + sign * delta);
    }
    return next;
  }
  function describeSpeedKey(speed) {
    if (speed <= 19) return "speedUltraSlow";
    if (speed <= 40) return "speedStroll";
    if (speed <= 82) return "speedBrowse";
    return "speedSkim";
  }

  // src/core/state-controller.ts
  var DEFAULT_TIMERS = {
    setTimeout: (fn, ms) => globalThis.setTimeout(fn, ms),
    clearTimeout: (id) => globalThis.clearTimeout(id)
  };
  var StateController = class {
    reasons = /* @__PURE__ */ new Set();
    hoverEnterTimer = null;
    hoverLeaveTimer = null;
    manualScrollTimer = null;
    touchReleaseTimer = null;
    isPointerOnPin = false;
    listeners = /* @__PURE__ */ new Set();
    timers;
    hoverDelayMs;
    resumeDelayMs;
    manualCooldownMs;
    lockHover;
    constructor(opts) {
      this.hoverDelayMs = opts.hoverDelayMs;
      this.resumeDelayMs = opts.resumeDelayMs;
      this.manualCooldownMs = opts.manualCooldownMs;
      this.lockHover = opts.lockHover;
      this.timers = opts.timers ?? DEFAULT_TIMERS;
      if (opts.startPaused !== false) {
        this.reasons.add("manual");
      }
    }
    subscribe(fn) {
      this.listeners.add(fn);
      return () => this.listeners.delete(fn);
    }
    emit() {
      for (const fn of this.listeners) {
        fn();
      }
    }
    getReasons() {
      return Array.from(this.reasons);
    }
    hasReason(reason) {
      return this.reasons.has(reason);
    }
    isManuallyPaused() {
      return this.reasons.has("manual");
    }
    /**
     * True when no pause reasons are active (engine should target user speed * throttle).
     */
    canDrift() {
      return this.reasons.size === 0;
    }
    play() {
      let changed = false;
      for (const r of ["manual", "timer_done", "reached_end", "manual_scroll"]) {
        if (this.reasons.delete(r)) changed = true;
      }
      this.clearTimer("manualScroll");
      if (changed) this.emit();
    }
    pause() {
      if (!this.reasons.has("manual")) {
        this.reasons.add("manual");
        this.emit();
      }
    }
    toggle() {
      if (this.isManuallyPaused() || this.reasons.has("timer_done") || this.reasons.has("reached_end")) {
        this.play();
        return true;
      } else {
        this.pause();
        return false;
      }
    }
    setReason(reason, active) {
      const had = this.reasons.has(reason);
      if (active && !had) {
        this.reasons.add(reason);
        this.emit();
      } else if (!active && had) {
        this.reasons.delete(reason);
        this.emit();
      }
    }
    setLockHover(locked) {
      this.lockHover = locked;
      if (locked) {
        this.clearTimer("hoverEnter");
        this.clearTimer("hoverLeave");
        if (this.reasons.delete("hover_pin")) {
          this.emit();
        }
      } else if (this.isPointerOnPin) {
        this.notifyPinHoverStart();
      }
    }
    notifyPinHoverStart() {
      this.isPointerOnPin = true;
      if (this.lockHover) return;
      this.clearTimer("hoverLeave");
      if (this.reasons.has("hover_pin")) return;
      this.clearTimer("hoverEnter");
      if (this.hoverDelayMs <= 0) {
        this.reasons.add("hover_pin");
        this.emit();
        return;
      }
      this.hoverEnterTimer = this.timers.setTimeout(() => {
        this.hoverEnterTimer = null;
        if (this.isPointerOnPin && !this.lockHover) {
          this.reasons.add("hover_pin");
          this.emit();
        }
      }, this.hoverDelayMs);
    }
    notifyPinHoverEnd() {
      this.isPointerOnPin = false;
      this.clearTimer("hoverEnter");
      if (!this.reasons.has("hover_pin")) return;
      this.clearTimer("hoverLeave");
      if (this.resumeDelayMs <= 0) {
        this.reasons.delete("hover_pin");
        this.emit();
        return;
      }
      this.hoverLeaveTimer = this.timers.setTimeout(() => {
        this.hoverLeaveTimer = null;
        if (!this.isPointerOnPin) {
          this.reasons.delete("hover_pin");
          this.emit();
        }
      }, this.resumeDelayMs);
    }
    notifyManualScroll(customCooldownMs) {
      if (this.isManuallyPaused()) return;
      const ms = customCooldownMs ?? this.manualCooldownMs;
      const had = this.reasons.has("manual_scroll");
      this.reasons.add("manual_scroll");
      this.clearTimer("manualScroll");
      this.manualScrollTimer = this.timers.setTimeout(() => {
        this.manualScrollTimer = null;
        if (this.reasons.delete("manual_scroll")) {
          this.emit();
        }
      }, ms);
      if (!had) this.emit();
    }
    notifyTouchHoldStart() {
      this.clearTimer("touchRelease");
      this.setReason("touch_hold", true);
    }
    notifyTouchHoldEnd(graceMs = 380) {
      if (!this.reasons.has("touch_hold")) return;
      this.clearTimer("touchRelease");
      if (graceMs <= 0) {
        this.setReason("touch_hold", false);
        return;
      }
      this.touchReleaseTimer = this.timers.setTimeout(() => {
        this.touchReleaseTimer = null;
        this.setReason("touch_hold", false);
      }, graceMs);
    }
    getStatusSummary(buffering, speedLabel, speedValue, direction, i18n) {
      const tr = (key, fallback) => i18n ? i18n.t(key) : fallback;
      if (this.reasons.has("manual")) {
        return { kind: "paused_manual", text: tr("statusPaused", "Paused") };
      }
      if (this.reasons.has("timer_done")) {
        return { kind: "ended", text: tr("statusTimerDone", "Rest timer done") };
      }
      if (this.reasons.has("reached_end") || buffering === "ended") {
        return { kind: "ended", text: tr("statusReachedEnd", "End of feed") };
      }
      if (this.reasons.has("lightbox_open")) {
        return { kind: "paused_temp", text: tr("statusLightbox", "Quick Peek") };
      }
      if (this.reasons.has("modal_open")) {
        return { kind: "paused_temp", text: tr("statusModal", "Pin open") };
      }
      if (this.reasons.has("input_focus")) {
        return { kind: "paused_temp", text: tr("statusInput", "Typing…") };
      }
      if (this.reasons.has("tab_hidden")) {
        return { kind: "paused_temp", text: tr("statusHidden", "Tab hidden") };
      }
      if (this.reasons.has("touch_hold")) {
        return { kind: "paused_temp", text: tr("statusTouchHold", "Hold freeze") };
      }
      if (this.reasons.has("hover_pin")) {
        return { kind: "paused_temp", text: tr("statusHover", "Hover pause") };
      }
      if (this.reasons.has("manual_scroll")) {
        return { kind: "paused_temp", text: tr("statusManualScroll", "Manual pause") };
      }
      if (buffering === "waiting") {
        return { kind: "buffering", text: tr("statusWaiting", "Waiting for images…") };
      }
      if (buffering === "slow") {
        return { kind: "buffering", text: tr("statusSlowLoading", "Loading slow…") };
      }
      const dirPrefix = direction === -1 ? tr("statusReversePrefix", "Reverse") : speedLabel;
      return { kind: "running", text: `${dirPrefix} · ${Math.round(speedValue)}px/s` };
    }
    dispose() {
      this.clearTimer("hoverEnter");
      this.clearTimer("hoverLeave");
      this.clearTimer("manualScroll");
      this.clearTimer("touchRelease");
      this.listeners.clear();
    }
    clearTimer(kind) {
      if (kind === "hoverEnter" && this.hoverEnterTimer !== null) {
        this.timers.clearTimeout(this.hoverEnterTimer);
        this.hoverEnterTimer = null;
      } else if (kind === "hoverLeave" && this.hoverLeaveTimer !== null) {
        this.timers.clearTimeout(this.hoverLeaveTimer);
        this.hoverLeaveTimer = null;
      } else if (kind === "manualScroll" && this.manualScrollTimer !== null) {
        this.timers.clearTimeout(this.manualScrollTimer);
        this.manualScrollTimer = null;
      } else if (kind === "touchRelease" && this.touchReleaseTimer !== null) {
        this.timers.clearTimeout(this.touchReleaseTimer);
        this.touchReleaseTimer = null;
      }
    }
  };

  // src/core/scroll-engine.ts
  function createBrowserScrollHost() {
    return {
      getScrollY: () => window.scrollY || document.documentElement.scrollTop || 0,
      getViewportHeight: () => window.innerHeight || document.documentElement.clientHeight || 800,
      getScrollHeight: () => Math.max(
        document.documentElement.scrollHeight,
        document.body ? document.body.scrollHeight : 0
      ),
      scrollBy: (dy) => {
        window.scrollBy({ top: dy, left: 0, behavior: "instant" });
      },
      now: () => performance.now(),
      requestFrame: (cb) => window.requestAnimationFrame(cb),
      cancelFrame: (id) => window.cancelAnimationFrame(id)
    };
  }
  var MAX_DT_SEC = 0.05;
  var ACCEL_TAU = 0.14;
  var DECEL_TAU = 0.085;
  var STOP_EPSILON = 0.12;
  var ScrollEngine = class {
    host;
    cb;
    rafId = null;
    lastFrameTime = null;
    currentSpeed = 0;
    // px/s (always >= 0)
    pixelCarry = 0;
    lastProgrammaticTime = -Infinity;
    lastProgrammaticScrollY = 0;
    rewindAnim = null;
    runningLoop = false;
    constructor(callbacks, host) {
      this.cb = callbacks;
      this.host = host ?? createBrowserScrollHost();
      this.lastProgrammaticScrollY = this.host.getScrollY();
    }
    getCurrentSpeed() {
      return this.currentSpeed;
    }
    isRewinding() {
      return this.rewindAnim !== null;
    }
    /**
     * Wake up the rAF loop whenever desired speed or rewind state changes.
     * When completely stopped (desired === 0 && currentSpeed === 0), the loop
     * goes idle to consume zero CPU/battery.
     */
    wake() {
      if (this.runningLoop) return;
      this.runningLoop = true;
      this.lastFrameTime = null;
      this.rafId = this.host.requestFrame(this.handleFrame);
    }
    stopImmediate() {
      this.currentSpeed = 0;
      this.pixelCarry = 0;
      this.rewindAnim = null;
      this.sleepLoop();
    }
    /**
     * Smoothly scrolls upward by `viewportFraction` of the viewport height so the
     * user can re-inspect a pin that just drifted out of sight.
     */
    rewind(viewportFraction = 0.65, durationMs = 420) {
      const startY = this.host.getScrollY();
      const distance = Math.round(this.host.getViewportHeight() * viewportFraction);
      const targetY = Math.max(0, startY - distance);
      if (Math.abs(startY - targetY) < 2) {
        this.cb.onRewindComplete?.();
        return;
      }
      this.currentSpeed = 0;
      this.pixelCarry = 0;
      this.rewindAnim = {
        startY,
        targetY,
        startTime: this.host.now(),
        durationMs,
        lastAppliedY: startY
      };
      this.wake();
    }
    /**
     * Helps external scroll listeners distinguish our programmatic scroll ticks
     * from real user scrollbar drags or momentum scrolling.
     */
    isLikelyProgrammaticScroll() {
      const dt = this.host.now() - this.lastProgrammaticTime;
      if (dt <= 75) {
        const diff = Math.abs(this.host.getScrollY() - this.lastProgrammaticScrollY);
        if (diff <= 4) return true;
      }
      return false;
    }
    /**
     * Public deterministic step method (also used by rAF and unit tests).
     */
    step(now) {
      if (this.lastFrameTime === null) {
        this.lastFrameTime = now;
        return;
      }
      const rawDt = (now - this.lastFrameTime) / 1e3;
      this.lastFrameTime = now;
      if (rawDt <= 0) return;
      const dt = Math.min(rawDt, MAX_DT_SEC);
      if (this.rewindAnim) {
        const anim = this.rewindAnim;
        const elapsed = now - anim.startTime;
        const t = Math.max(0, Math.min(1, elapsed / anim.durationMs));
        const eased = 1 - Math.pow(1 - t, 3);
        const desiredY = anim.startY + (anim.targetY - anim.startY) * eased;
        const delta = Math.round(desiredY - this.host.getScrollY());
        if (delta !== 0) {
          this.applyScroll(delta, now);
        }
        if (t >= 1) {
          this.rewindAnim = null;
          this.cb.onRewindComplete?.();
        }
        this.cb.onTick?.(0, now);
        return;
      }
      const desired = Math.max(0, this.cb.getDesiredSpeed());
      const tau = desired >= this.currentSpeed ? ACCEL_TAU : DECEL_TAU;
      const alpha = 1 - Math.exp(-dt / tau);
      this.currentSpeed += (desired - this.currentSpeed) * alpha;
      if (desired === 0 && this.currentSpeed < STOP_EPSILON) {
        this.currentSpeed = 0;
        this.pixelCarry = 0;
        this.cb.onTick?.(0, now);
        this.sleepLoop();
        return;
      }
      const direction = this.cb.getDirection();
      this.pixelCarry += this.currentSpeed * dt * direction;
      const wholePixels = Math.trunc(this.pixelCarry);
      if (wholePixels !== 0) {
        this.pixelCarry -= wholePixels;
        const beforeY = this.host.getScrollY();
        if (wholePixels < 0 && beforeY <= 0) {
          this.pixelCarry = 0;
          this.currentSpeed = 0;
          this.cb.onTopReached?.();
        } else {
          this.applyScroll(wholePixels, now);
        }
      }
      this.cb.onTick?.(this.currentSpeed, now);
    }
    dispose() {
      this.stopImmediate();
    }
    applyScroll(dy, now) {
      this.lastProgrammaticTime = now;
      this.host.scrollBy(dy);
      this.lastProgrammaticScrollY = this.host.getScrollY();
    }
    handleFrame = (ts) => {
      if (!this.runningLoop) return;
      this.step(ts);
      if (this.runningLoop) {
        this.rafId = this.host.requestFrame(this.handleFrame);
      }
    };
    sleepLoop() {
      this.runningLoop = false;
      this.lastFrameTime = null;
      if (this.rafId !== null) {
        this.host.cancelFrame(this.rafId);
        this.rafId = null;
      }
    }
  };
  function computeEffectiveTargetSpeed(baseSpeed, canDrift, throttleFactor, sleepFadeFactor, bufferingState) {
    if (!canDrift || bufferingState === "ended") return 0;
    const clampedBase = clampSpeed(baseSpeed);
    const mult = Math.max(0, Math.min(1, throttleFactor)) * Math.max(0, Math.min(1, sleepFadeFactor));
    return clampedBase * mult;
  }

  // src/core/lazy-load-guard.ts
  var STUCK_CARD_TIMEOUT_MS = 6e3;
  var END_OF_FEED_STABLE_MS = 1e4;
  var BOTTOM_THRESHOLD_PX = 28;
  var LazyLoadGuard = class {
    firstUnreadyAt = /* @__PURE__ */ new WeakMap();
    lastScrollHeight = 0;
    heightStableSince = 0;
    lastResult = {
      state: "ready",
      throttleFactor: 1,
      lookaheadTotal: 0,
      lookaheadReady: 0
    };
    getLastResult() {
      return this.lastResult;
    }
    reset() {
      this.lastScrollHeight = 0;
      this.heightStableSince = 0;
      this.lastResult = {
        state: "ready",
        throttleFactor: 1,
        lookaheadTotal: 0,
        lookaheadReady: 0
      };
    }
    evaluate(snapshot, now, direction, isActivelyDrifting) {
      if (direction === -1) {
        this.heightStableSince = 0;
        this.lastResult = {
          state: "ready",
          throttleFactor: 1,
          lookaheadTotal: 0,
          lookaheadReady: 0
        };
        return this.lastResult;
      }
      const { scrollY, viewportHeight, scrollHeight, cards } = snapshot;
      const remainingBelow = Math.max(0, scrollHeight - (scrollY + viewportHeight));
      if (scrollHeight !== this.lastScrollHeight) {
        this.lastScrollHeight = scrollHeight;
        this.heightStableSince = now;
      } else if (this.heightStableSince === 0) {
        this.heightStableSince = now;
      }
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
        if (firstSeen === void 0) {
          this.firstUnreadyAt.set(card.key, now);
        } else if (now - firstSeen >= STUCK_CARD_TIMEOUT_MS) {
          readyCount++;
        }
      }
      if (isActivelyDrifting && remainingBelow <= BOTTOM_THRESHOLD_PX && this.heightStableSince > 0 && now - this.heightStableSince >= END_OF_FEED_STABLE_MS) {
        this.lastResult = {
          state: "ended",
          throttleFactor: 0,
          lookaheadTotal: total,
          lookaheadReady: readyCount
        };
        return this.lastResult;
      }
      if (total === 0 && remainingBelow < viewportHeight * 1.1) {
        this.lastResult = {
          state: remainingBelow <= BOTTOM_THRESHOLD_PX ? "waiting" : "slow",
          throttleFactor: remainingBelow <= BOTTOM_THRESHOLD_PX ? 0 : 0.35,
          lookaheadTotal: 0,
          lookaheadReady: 0
        };
        return this.lastResult;
      }
      if (total > 0) {
        const ratio = readyCount / total;
        if (ratio < 0.35) {
          this.lastResult = {
            state: "waiting",
            throttleFactor: 0,
            lookaheadTotal: total,
            lookaheadReady: readyCount
          };
          return this.lastResult;
        }
        if (ratio < 0.7) {
          this.lastResult = {
            state: "slow",
            throttleFactor: 0.35,
            lookaheadTotal: total,
            lookaheadReady: readyCount
          };
          return this.lastResult;
        }
      }
      this.lastResult = {
        state: "ready",
        throttleFactor: 1,
        lookaheadTotal: total,
        lookaheadReady: readyCount
      };
      return this.lastResult;
    }
  };

  // src/core/wake-lock.ts
  var WakeLockManager = class {
    sentinel = null;
    wanted = false;
    enabled = true;
    onChange;
    constructor(enabled, onChange) {
      this.enabled = enabled;
      this.onChange = onChange;
    }
    isSupported() {
      const nav = globalThis.navigator;
      return Boolean(nav?.wakeLock?.request);
    }
    isActive() {
      return this.sentinel !== null && !this.sentinel.released;
    }
    setEnabled(enabled) {
      this.enabled = enabled;
      if (!enabled) {
        void this.release();
      } else if (this.wanted) {
        void this.acquire();
      }
    }
    setDesired(active) {
      this.wanted = active;
      if (active && this.enabled) {
        void this.acquire();
      } else {
        void this.release();
      }
    }
    async acquire() {
      if (!this.enabled || !this.wanted || this.isActive()) return;
      if (typeof document !== "undefined" && document.visibilityState !== "visible") return;
      const nav = globalThis.navigator;
      if (!nav?.wakeLock?.request) return;
      try {
        const sentinel = await nav.wakeLock.request("screen");
        if (!this.wanted || !this.enabled) {
          await sentinel.release().catch(() => {
          });
          return;
        }
        this.sentinel = sentinel;
        sentinel.addEventListener?.("release", () => {
          if (this.sentinel === sentinel) {
            this.sentinel = null;
            this.onChange?.(false);
          }
        });
        this.onChange?.(true);
      } catch {
      }
    }
    async release() {
      const current = this.sentinel;
      this.sentinel = null;
      if (current && !current.released) {
        try {
          await current.release();
        } catch {
        }
        this.onChange?.(false);
      }
    }
    dispose() {
      this.wanted = false;
      void this.release();
    }
  };

  // src/core/sleep-timer.ts
  var FADE_WINDOW_SEC = 5;
  var SleepTimer = class {
    remainingSec = 0;
    active = false;
    completed = false;
    lastTickMs = null;
    onComplete;
    constructor(onComplete) {
      this.onComplete = onComplete;
    }
    setMinutes(minutes) {
      if (minutes <= 0) {
        this.cancel();
        return;
      }
      this.remainingSec = minutes * 60;
      this.active = true;
      this.completed = false;
      this.lastTickMs = null;
    }
    setSeconds(seconds) {
      if (seconds <= 0) {
        this.cancel();
        return;
      }
      this.remainingSec = seconds;
      this.active = true;
      this.completed = false;
      this.lastTickMs = null;
    }
    cancel() {
      this.remainingSec = 0;
      this.active = false;
      this.completed = false;
      this.lastTickMs = null;
    }
    isActive() {
      return this.active && !this.completed;
    }
    getRemainingSec() {
      if (!this.active) return null;
      return Math.max(0, Math.ceil(this.remainingSec));
    }
    /**
     * Returns 1.0 normally, gently fades from 1.0 -> 0.0 during the final 5 seconds,
     * and returns 0.0 once elapsed.
     */
    getFadeFactor() {
      if (!this.active) return 1;
      if (this.completed || this.remainingSec <= 0) return 0;
      if (this.remainingSec >= FADE_WINDOW_SEC) return 1;
      return Math.max(0, this.remainingSec / FADE_WINDOW_SEC);
    }
    /**
     * Advances countdown only when timer is active and shouldCount is true
     * (e.g., page visible and not manually paused).
     */
    tick(nowMs, shouldCount) {
      if (!this.active || this.completed) {
        this.lastTickMs = null;
        return;
      }
      if (!shouldCount) {
        this.lastTickMs = null;
        return;
      }
      if (this.lastTickMs === null) {
        this.lastTickMs = nowMs;
        return;
      }
      const dtSec = Math.max(0, Math.min((nowMs - this.lastTickMs) / 1e3, 1));
      this.lastTickMs = nowMs;
      this.remainingSec = Math.max(0, this.remainingSec - dtSec);
      if (this.remainingSec <= 0 && !this.completed) {
        this.completed = true;
        this.active = false;
        this.onComplete?.();
      }
    }
  };
  function formatCountdown(totalSec) {
    const safe = Math.max(0, Math.ceil(totalSec));
    const m = Math.floor(safe / 60);
    const s = safe % 60;
    return `${String(m).padStart(2, "0")}:${String(s).padStart(2, "0")}`;
  }

  // src/core/stash-store.ts
  var MAX_STASH_ITEMS = 200;
  var StashStore = class {
    items = [];
    listeners = /* @__PURE__ */ new Set();
    persistFn;
    constructor(initial = [], persistFn) {
      this.items = initial.slice(0, MAX_STASH_ITEMS);
      this.persistFn = persistFn;
    }
    subscribe(fn) {
      this.listeners.add(fn);
      return () => this.listeners.delete(fn);
    }
    getAll() {
      return this.items;
    }
    count() {
      return this.items.length;
    }
    has(idOrUrl) {
      return this.items.some((it) => it.id === idOrUrl || it.pinUrl === idOrUrl || it.thumbUrl === idOrUrl);
    }
    add(pin, now = Date.now()) {
      const existing = this.items.find(
        (it) => it.id === pin.id || pin.pinUrl && it.pinUrl === pin.pinUrl || it.thumbUrl === pin.thumbUrl
      );
      if (existing) {
        return { added: false, item: existing };
      }
      const item = {
        id: pin.id,
        thumbUrl: pin.thumbUrl,
        hiResUrl: pin.hiResCandidates[0] || pin.thumbUrl,
        pinUrl: pin.pinUrl,
        title: pin.title || "Pinterest 参考图",
        savedAt: now
      };
      this.items = [item, ...this.items].slice(0, MAX_STASH_ITEMS);
      this.notify();
      return { added: true, item };
    }
    remove(id) {
      const next = this.items.filter((it) => it.id !== id);
      if (next.length === this.items.length) return false;
      this.items = next;
      this.notify();
      return true;
    }
    clear() {
      if (this.items.length === 0) return;
      this.items = [];
      this.notify();
    }
    exportMarkdown() {
      return this.items.map((it, idx) => {
        const label = (it.title || `参考图 ${idx + 1}`).replace(/[\[\]]/g, "");
        const link = it.pinUrl || it.hiResUrl || it.thumbUrl;
        return `- [${label}](${link})`;
      }).join("\n");
    }
    exportUrls() {
      return this.items.map((it) => it.pinUrl || it.hiResUrl || it.thumbUrl).join("\n");
    }
    notify() {
      void this.persistFn?.(this.items);
      for (const fn of this.listeners) fn();
    }
  };

  // src/core/shortcuts.ts
  function isEditableElement(target) {
    if (!target || typeof target !== "object") return false;
    const el = target;
    const tag = el.tagName?.toUpperCase();
    if (tag === "INPUT" || tag === "TEXTAREA" || tag === "SELECT") return true;
    if (el.isContentEditable) return true;
    return false;
  }
  function normalizeKeyCombo(e) {
    const key = e.key;
    if (!key || key === "Control" || key === "Shift" || key === "Alt" || key === "Meta") {
      return null;
    }
    const parts = [];
    if (e.ctrlKey) parts.push("Ctrl");
    if (e.metaKey) parts.push("Meta");
    if (e.altKey) parts.push("Alt");
    let base;
    if (e.code === "Space" || key === " ") {
      base = "Space";
      if (e.shiftKey) parts.push("Shift");
    } else if (key.startsWith("Arrow")) {
      base = key;
      if (e.shiftKey) parts.push("Shift");
    } else if (/^[a-zA-Z]$/.test(key)) {
      base = key.toUpperCase();
      if (e.shiftKey && (e.ctrlKey || e.altKey || e.metaKey)) {
        parts.push("Shift");
      }
    } else {
      base = key;
    }
    parts.push(base);
    return parts.join("+");
  }
  function displayKeyCombo(combo, spaceLabel = "Space") {
    return combo.replace("Space", spaceLabel).replace("ArrowUp", "↑").replace("ArrowDown", "↓").replace("ArrowLeft", "←").replace("ArrowRight", "→");
  }
  var ShortcutManager = class {
    map;
    isCapturing = false;
    onAction;
    isLightboxOpen;
    onEscape;
    constructor(map, onAction, isLightboxOpen, onEscape) {
      this.map = { ...map };
      this.onAction = onAction;
      this.isLightboxOpen = isLightboxOpen;
      this.onEscape = onEscape;
    }
    updateMap(map) {
      this.map = { ...map };
    }
    setCapturing(capturing) {
      this.isCapturing = capturing;
    }
    handleKeyDown = (e) => {
      if (this.isCapturing) return;
      if (e.key === "Escape" && this.isLightboxOpen()) {
        e.preventDefault();
        this.onEscape?.();
        return;
      }
      const deepTarget = typeof e.composedPath === "function" ? e.composedPath()[0] : e.target;
      if (isEditableElement(deepTarget) || isEditableElement(e.target) || isEditableElement(typeof document !== "undefined" ? document.activeElement : null)) {
        return;
      }
      const combo = normalizeKeyCombo(e);
      if (!combo) return;
      if (combo === "Shift+ArrowUp") {
        e.preventDefault();
        this.onAction("faster");
        return;
      }
      if (combo === "Shift+ArrowDown") {
        e.preventDefault();
        this.onAction("slower");
        return;
      }
      for (const [action, binding] of Object.entries(this.map)) {
        if (!binding) continue;
        if (binding.toLowerCase() === combo.toLowerCase()) {
          const allowRepeat = action === "faster" || action === "slower";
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
    handleKeyPress = (e) => {
      if (this.isCapturing) return;
      const deepTarget = typeof e.composedPath === "function" ? e.composedPath()[0] : e.target;
      if (isEditableElement(deepTarget) || isEditableElement(e.target) || isEditableElement(typeof document !== "undefined" ? document.activeElement : null)) {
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
  };

  // src/adapter/selectors.ts
  var PIN_CARD_SELECTOR = [
    "[data-pindrift-pin]",
    '[data-test-id="pin"]',
    '[data-test-id="pinWrapper"]'
  ].join(", ");
  var MODAL_SELECTORS = [
    '[data-pindrift-modal="open"]',
    '[role="dialog"][aria-modal="true"]',
    '[data-test-id="closeup-container"]',
    '[data-test-id="pin-closeup-image"]'
  ];
  var PROMOTED_TEXT_RE = /^(promoted(\s+by)?|sponsored|ad|推广|赞助|广告)\b/i;
  function buildHiResCandidates(src, explicitHiRes) {
    const candidates = [];
    if (explicitHiRes && explicitHiRes !== src) {
      candidates.push(explicitHiRes);
    }
    if (src && /pinimg\.com\/(170x|236x|474x|564x)\//i.test(src)) {
      const orig = src.replace(/\/(170x|236x|474x|564x)\//i, "/originals/");
      const x736 = src.replace(/\/(170x|236x|474x|564x)\//i, "/736x/");
      candidates.push(orig, x736);
    }
    if (src && !candidates.includes(src)) {
      candidates.push(src);
    }
    return candidates;
  }
  function findPinCardFromTarget(target) {
    if (!target || !(target instanceof Element)) return null;
    const matched = target.closest(PIN_CARD_SELECTOR);
    if (matched instanceof HTMLElement) return matched;
    const listItem = target.closest('[role="listitem"], [data-grid-item="true"]');
    if (listItem instanceof HTMLElement && listItem.querySelector("img") && listItem.querySelector('a[href*="/pin/"]')) {
      return listItem;
    }
    return null;
  }
  function queryAllPinCards(root = document) {
    const primary = Array.from(root.querySelectorAll(PIN_CARD_SELECTOR));
    if (primary.length > 0) {
      return primary.filter((el) => !el.parentElement?.closest(PIN_CARD_SELECTOR));
    }
    return Array.from(root.querySelectorAll('[data-grid-item="true"], [role="listitem"]')).filter(
      (el) => Boolean(el.querySelector("img") && el.querySelector('a[href*="/pin/"]'))
    );
  }
  function isPromotedPinElement(el) {
    if (el.dataset.pindriftPromoted === "true") return true;
    if (el.querySelector(
      '[data-test-id*="promoted"], [data-test-id*="ad-badge"], [aria-label*="Promoted"], [aria-label*="推广"]'
    )) {
      return true;
    }
    const shortNodes = el.querySelectorAll("span, div, a");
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
  function extractPinInfo(cardEl) {
    const img = cardEl.querySelector("img");
    if (!img) return null;
    const thumbUrl = img.currentSrc || img.src || img.getAttribute("data-src") || "";
    if (!thumbUrl) return null;
    const link = cardEl.querySelector('a[href*="/pin/"]');
    const pinUrl = link?.href || cardEl.dataset.pindriftUrl || "";
    const idMatch = pinUrl.match(/\/pin\/([^/?#]+)/);
    const id = cardEl.dataset.pindriftId || cardEl.getAttribute("data-pin-id") || idMatch?.[1] || thumbUrl;
    const explicitHiRes = img.dataset.pindriftHires || cardEl.dataset.pindriftHires;
    const title = cardEl.dataset.pindriftTitle || img.alt?.trim() || link?.getAttribute("aria-label")?.trim() || "Pinterest 参考图";
    return {
      id,
      thumbUrl,
      hiResCandidates: buildHiResCandidates(thumbUrl, explicitHiRes),
      pinUrl,
      title,
      element: cardEl
    };
  }
  function isPinDetailRoute(pathname) {
    return /^\/pin\/[^/]+/.test(pathname);
  }

  // src/adapter/pinterest-adapter.ts
  var PAGE_STYLE_ID = "pindrift-host-styles";
  var HOST_PAGE_CSS = `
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
  var PinterestAdapter = class {
    cb;
    styleEl = null;
    veilEl = null;
    observer = null;
    scanTimer = null;
    lastModalOpen = false;
    lastPathname = location.pathname;
    settings;
    origPushState = null;
    origReplaceState = null;
    zenPeekActive = false;
    constructor(initialSettings, callbacks) {
      this.settings = initialSettings;
      this.cb = callbacks;
      this.mountHostStyles();
      this.applySettings(initialSettings);
      this.setupSpaListeners();
      this.setupMutationObserver();
      window.addEventListener("pointermove", this.handleTopEdgePeek, { passive: true });
    }
    mountHostStyles() {
      if (!document.getElementById(PAGE_STYLE_ID)) {
        const style = document.createElement("style");
        style.id = PAGE_STYLE_ID;
        style.textContent = HOST_PAGE_CSS;
        (document.head || document.documentElement).appendChild(style);
        this.styleEl = style;
      }
      if (!document.getElementById("pindrift-dim-veil")) {
        const veil = document.createElement("div");
        veil.id = "pindrift-dim-veil";
        document.documentElement.appendChild(veil);
        this.veilEl = veil;
      }
    }
    applySettings(next) {
      const zenChanged = next.zenMode !== this.settings.zenMode;
      this.settings = next;
      const root = document.documentElement;
      root.dataset.pindriftZen = next.zenMode ? "1" : "0";
      root.dataset.pindriftDark = next.darkCanvas ? "1" : "0";
      root.dataset.pindriftClean = next.cleanCards ? "1" : "0";
      root.dataset.pindriftHideAds = next.hidePromoted ? "1" : "0";
      root.dataset.pindriftGray = next.grayscale ? "1" : "0";
      root.dataset.pindriftFlip = next.flipHorizontal ? "1" : "0";
      const dimOpacity = Math.max(0, Math.min(0.55, (100 - next.brightness) / 100));
      root.style.setProperty("--pindrift-dim-opacity", dimOpacity.toFixed(3));
      if (!next.zenMode) {
        this.zenPeekActive = false;
        root.dataset.pindriftZenPeek = "0";
      }
      if (zenChanged) {
        setTimeout(() => window.dispatchEvent(new Event("resize")), 180);
      }
      this.scanFeedEnhancements();
    }
    findPinAtEvent(target) {
      const card = findPinCardFromTarget(target);
      if (!card) return null;
      if (this.settings.hidePromoted && card.dataset.pindriftAdDetected === "1") {
        return null;
      }
      return extractPinInfo(card);
    }
    captureFeedSnapshot() {
      const scrollY = window.scrollY || document.documentElement.scrollTop || 0;
      const viewportHeight = window.innerHeight || document.documentElement.clientHeight || 800;
      const scrollHeight = Math.max(
        document.documentElement.scrollHeight,
        document.body ? document.body.scrollHeight : 0
      );
      const cardEls = queryAllPinCards();
      const cards = [];
      for (const el of cardEls) {
        if (this.settings.hidePromoted && el.dataset.pindriftAdDetected === "1") {
          continue;
        }
        const rect = el.getBoundingClientRect();
        if (rect.width === 0 && rect.height === 0) continue;
        const img = el.querySelector("img");
        let ready = true;
        let broken = false;
        if (el.dataset.pindriftLoading === "true") {
          ready = false;
        } else if (el.dataset.pindriftBroken === "true") {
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
          broken
        });
      }
      return { scrollY, viewportHeight, scrollHeight, cards };
    }
    checkModalState() {
      const onPinRoute = isPinDetailRoute(location.pathname);
      let hasDialog = false;
      for (const sel of MODAL_SELECTORS) {
        const found = document.querySelector(sel);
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
    scanFeedEnhancements() {
      const cards = queryAllPinCards();
      for (const card of cards) {
        if (card.dataset.pindriftCheckedAd !== "1") {
          if (isPromotedPinElement(card)) {
            card.dataset.pindriftAdDetected = "1";
          }
          card.dataset.pindriftCheckedAd = "1";
        }
        if (this.settings.calmVideos) {
          const videos = card.querySelectorAll("video");
          for (const v of videos) {
            v.muted = true;
            if (!v.paused) {
              try {
                v.pause();
              } catch {
              }
            }
          }
        }
      }
    }
    setupMutationObserver() {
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
    setupSpaListeners() {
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
      }
      window.addEventListener("popstate", checkRoute);
    }
    handleTopEdgePeek = (e) => {
      if (!this.settings.zenMode || e.pointerType !== "mouse") return;
      if (!this.zenPeekActive && e.clientY <= 12) {
        this.zenPeekActive = true;
        document.documentElement.dataset.pindriftZenPeek = "1";
      } else if (this.zenPeekActive && e.clientY > 88) {
        this.zenPeekActive = false;
        document.documentElement.dataset.pindriftZenPeek = "0";
      }
    };
    dispose() {
      if (this.scanTimer !== null) clearTimeout(this.scanTimer);
      this.observer?.disconnect();
      window.removeEventListener("pointermove", this.handleTopEdgePeek);
      if (this.origPushState) history.pushState = this.origPushState;
      if (this.origReplaceState) history.replaceState = this.origReplaceState;
      this.styleEl?.remove();
      this.veilEl?.remove();
    }
  };

  // src/ui/styles.ts
  var SHADOW_STYLES = `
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

  // src/ui/toast.ts
  var MicroToast = class {
    el;
    hideTimer = null;
    constructor(root) {
      this.el = document.createElement("div");
      this.el.className = "pd-toast";
      this.el.setAttribute("role", "status");
      this.el.setAttribute("aria-live", "polite");
      root.appendChild(this.el);
    }
    show(message, durationMs = 1150) {
      this.el.textContent = message;
      this.el.classList.add("is-show");
      if (this.hideTimer !== null) clearTimeout(this.hideTimer);
      this.hideTimer = setTimeout(() => {
        this.el.classList.remove("is-show");
        this.hideTimer = null;
      }, durationMs);
    }
    dispose() {
      if (this.hideTimer !== null) clearTimeout(this.hideTimer);
      this.el.remove();
    }
  };

  // src/ui/icons.ts
  function svg(paths, size = 16) {
    return `<svg width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${paths}</svg>`;
  }
  var ICONS = {
    play: (s = 16) => svg('<polygon points="6 4 20 12 6 20 6 4" fill="currentColor" stroke="none"/>', s),
    pause: (s = 16) => svg('<rect x="6" y="4" width="4" height="16" rx="1" fill="currentColor" stroke="none"/><rect x="14" y="4" width="4" height="16" rx="1" fill="currentColor" stroke="none"/>', s),
    rewind: (s = 15) => svg('<polyline points="17 11 12 6 7 11"/><polyline points="17 18 12 13 7 18"/>', s),
    dirDown: (s = 14) => svg('<line x1="12" y1="5" x2="12" y2="19"/><polyline points="19 12 12 19 5 12"/>', s),
    dirUp: (s = 14) => svg('<line x1="12" y1="19" x2="12" y2="5"/><polyline points="5 12 12 5 19 12"/>', s),
    zen: (s = 15) => svg('<path d="M8 3H5a2 2 0 0 0-2 2v3m18 0V5a2 2 0 0 0-2-2h-3m0 18h3a2 2 0 0 0 2-2v-3M3 16v3a2 2 0 0 0 2 2h3"/>', s),
    dark: (s = 15) => svg('<path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z"/>', s),
    clean: (s = 15) => svg('<rect x="3" y="3" width="18" height="18" rx="3"/><circle cx="9" cy="9" r="1.5"/><path d="M21 15l-5-5L5 21"/>', s),
    lock: (s = 15) => svg('<rect x="4" y="11" width="16" height="10" rx="2"/><path d="M8 11V7a4 4 0 0 1 8 0v4"/>', s),
    unlock: (s = 15) => svg('<rect x="4" y="11" width="16" height="10" rx="2"/><path d="M8 11V7a4 4 0 0 1 7.4-2"/>', s),
    gray: (s = 15) => svg('<circle cx="12" cy="12" r="9"/><path d="M12 3a9 9 0 0 1 0 18z" fill="currentColor"/>', s),
    flip: (s = 15) => svg('<polyline points="7 8 3 12 7 16"/><polyline points="17 8 21 12 17 16"/><line x1="12" y1="4" x2="12" y2="20" stroke-dasharray="2 3"/>', s),
    timer: (s = 15) => svg('<circle cx="12" cy="13" r="8"/><polyline points="12 9 12 13 15 15"/><line x1="9" y1="2" x2="15" y2="2"/>', s),
    stash: (s = 15) => svg('<polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"/>', s),
    stashFilled: (s = 15) => svg('<polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2" fill="currentColor"/>', s),
    settings: (s = 15) => svg('<circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 1 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 1 1-4 0v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 1 1-2.83-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 1 1 0-4h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 1 1 2.83-2.83l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 1 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 1 1 2.83 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9c.26.6.85 1 1.51 1H21a2 2 0 1 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1z"/>', s),
    peek: (s = 15) => svg('<circle cx="11" cy="11" r="7"/><line x1="21" y1="21" x2="16.65" y2="16.65"/><line x1="11" y1="8" x2="11" y2="14"/><line x1="8" y1="11" x2="14" y2="11"/>', s),
    pip: (s = 15) => svg('<rect x="3" y="4" width="18" height="16" rx="2"/><rect x="11" y="11" width="8" height="6" rx="1" fill="currentColor" stroke="none"/>', s),
    grid: (s = 15) => svg('<rect x="3" y="3" width="18" height="18" rx="2"/><line x1="9" y1="3" x2="9" y2="21"/><line x1="15" y1="3" x2="15" y2="21"/><line x1="3" y1="9" x2="21" y2="9"/><line x1="3" y1="15" x2="21" y2="15"/>', s),
    close: (s = 15) => svg('<line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/>', s),
    minus: (s = 15) => svg('<line x1="5" y1="12" x2="19" y2="12"/>', s),
    edgeHide: (s = 15) => svg('<polyline points="13 17 18 12 13 7"/><polyline points="6 17 11 12 6 7"/>', s),
    external: (s = 14) => svg('<path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6"/><polyline points="15 3 21 3 21 9"/><line x1="10" y1="14" x2="21" y2="3"/>', s),
    copy: (s = 14) => svg('<rect x="9" y="9" width="13" height="13" rx="2"/><path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"/>', s),
    trash: (s = 14) => svg('<polyline points="3 6 5 6 21 6"/><path d="M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6"/><path d="M10 11v6M14 11v6"/>', s),
    opacity: (s = 14) => svg('<circle cx="12" cy="12" r="9"/><path d="M12 3v18" stroke-dasharray="2 2"/>', s),
    grip: (s = 14) => svg('<circle cx="9" cy="6" r="1.2" fill="currentColor" stroke="none"/><circle cx="15" cy="6" r="1.2" fill="currentColor" stroke="none"/><circle cx="9" cy="12" r="1.2" fill="currentColor" stroke="none"/><circle cx="15" cy="12" r="1.2" fill="currentColor" stroke="none"/><circle cx="9" cy="18" r="1.2" fill="currentColor" stroke="none"/><circle cx="15" cy="18" r="1.2" fill="currentColor" stroke="none"/>', s)
  };

  // src/ui/capsule.ts
  var SHORTCUT_LABEL_KEYS = [
    ["toggle", "scToggle"],
    ["slower", "scSlower"],
    ["faster", "scFaster"],
    ["rewind", "scRewind"],
    ["peek", "scPeek"],
    ["stash", "scStash"],
    ["zen", "scZen"],
    ["dark", "scDark"],
    ["gray", "scGray"],
    ["flip", "scFlip"],
    ["lockHover", "scLockHover"]
  ];
  var FloatingCapsule = class {
    wrapEl;
    i18n;
    cb;
    unsubI18n;
    settings;
    snapshot;
    stashCount = 0;
    settingsOpen = false;
    recordingAction = null;
    dimTimer = null;
    statusDots = [];
    statusTextEl = null;
    playBtns = [];
    sliderEl = null;
    presetBtns = /* @__PURE__ */ new Map();
    miniSpeedEl = null;
    edgeStripEl = null;
    timerTileLabel = null;
    timerTileBtn = null;
    stashBadgeEls = [];
    dirBtn = null;
    tileMap = /* @__PURE__ */ new Map();
    constructor(shadow, i18n, initialSettings, initialSnapshot, callbacks) {
      this.i18n = i18n;
      this.settings = initialSettings;
      this.snapshot = initialSnapshot;
      this.cb = callbacks;
      this.wrapEl = document.createElement("div");
      this.wrapEl.className = "pd-capsule-wrap";
      shadow.appendChild(this.wrapEl);
      this.renderMode();
      this.applyDockPosition();
      this.scheduleAutoDim();
      this.unsubI18n = this.i18n.subscribe(() => {
        this.renderMode();
        this.applyDockPosition();
      });
      window.addEventListener("resize", this.handleWindowResize);
      window.addEventListener("keydown", this.handleKeyCapture, true);
    }
    updateSettings(next) {
      const modeChanged = next.capsuleMode !== this.settings.capsuleMode;
      const langChanged = next.language !== this.settings.language;
      const dockChanged = next.dockEdge !== this.settings.dockEdge || next.dockYRatio !== this.settings.dockYRatio;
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
    updateSnapshot(snap) {
      const wasRunning = this.snapshot.statusKind === "running";
      this.snapshot = snap;
      for (const dot of this.statusDots) {
        dot.setAttribute("data-status", snap.statusKind);
      }
      if (this.edgeStripEl) {
        this.edgeStripEl.setAttribute("data-status", snap.statusKind);
      }
      if (this.statusTextEl) {
        this.statusTextEl.textContent = snap.statusText;
      }
      if (this.miniSpeedEl) {
        if (snap.statusKind === "running") {
          this.miniSpeedEl.textContent = `${Math.round(this.settings.speed)}px/s`;
        } else if (snap.statusKind === "buffering") {
          this.miniSpeedEl.textContent = this.i18n.t("statusMiniBuffering");
        } else if (snap.statusKind === "paused_temp") {
          this.miniSpeedEl.textContent = this.i18n.t("statusMiniPausedTemp");
        } else if (snap.statusKind === "ended") {
          this.miniSpeedEl.textContent = this.i18n.t("statusMiniEnded");
        } else {
          this.miniSpeedEl.textContent = "PinDrift";
        }
      }
      const activePlay = !snap.isManuallyPaused && snap.statusKind !== "ended";
      for (const btn of this.playBtns) {
        btn.classList.toggle("is-running", activePlay);
        btn.innerHTML = activePlay ? ICONS.pause(14) : ICONS.play(14);
        btn.title = activePlay ? this.i18n.t("pauseTitle") : this.i18n.t("playTitle");
      }
      if (this.timerTileLabel && this.timerTileBtn) {
        if (snap.sleepRemainingSec !== null) {
          this.timerTileLabel.textContent = formatCountdown(snap.sleepRemainingSec);
          this.timerTileBtn.classList.add("is-active");
        } else {
          this.timerTileLabel.textContent = this.i18n.t("tileTimer");
          this.timerTileBtn.classList.remove("is-active");
        }
      }
      if (!wasRunning && snap.statusKind === "running") {
        this.scheduleAutoDim();
      } else if (snap.statusKind !== "running" && this.settings.capsuleMode === "expanded") {
        this.wrapEl.classList.remove("is-dimmed");
      }
    }
    updateStashCount(count) {
      this.stashCount = count;
      for (const badge of this.stashBadgeEls) {
        badge.textContent = String(count);
        badge.style.display = count > 0 ? "inline-flex" : "none";
      }
    }
    resetDockPosition() {
      this.cb.onSettingPatch({
        capsuleMode: "expanded",
        dockEdge: "right",
        dockYRatio: 0.72
      });
    }
    setMode(mode) {
      if (mode !== "expanded") {
        this.settingsOpen = false;
        this.stopRecording();
      }
      this.cb.onSettingPatch({ capsuleMode: mode });
    }
    renderMode() {
      this.wrapEl.innerHTML = "";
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
      if (this.settings.capsuleMode === "edge") {
        this.renderEdgeStrip();
      } else if (this.settings.capsuleMode === "mini") {
        this.renderMiniPill();
      } else {
        this.renderExpandedPanel();
      }
      this.syncControls();
      this.updateSnapshot(this.snapshot);
      this.updateStashCount(this.stashCount);
    }
    renderEdgeStrip() {
      const strip = document.createElement("button");
      strip.className = "pd-edge-strip";
      strip.title = this.i18n.t("expandEdgeTitle");
      const bar = document.createElement("span");
      bar.className = "pd-edge-bar";
      strip.appendChild(bar);
      strip.addEventListener("click", () => this.setMode("mini"));
      this.attachDrag(strip);
      this.edgeStripEl = strip;
      this.wrapEl.appendChild(strip);
    }
    renderMiniPill() {
      const mini = document.createElement("div");
      mini.className = "pd-mini";
      const playBtn = document.createElement("button");
      playBtn.className = "pd-play-btn";
      playBtn.addEventListener("pointerdown", (e) => e.stopPropagation());
      playBtn.addEventListener("click", (e) => {
        e.stopPropagation();
        playBtn.blur();
        this.cb.onTogglePlay();
      });
      this.playBtns.push(playBtn);
      const dot = document.createElement("span");
      dot.className = "pd-status-dot";
      this.statusDots.push(dot);
      const label = document.createElement("button");
      label.type = "button";
      label.className = "pd-mini-label";
      label.title = this.i18n.t("expandPanelTitle");
      const speedSpan = document.createElement("span");
      this.miniSpeedEl = speedSpan;
      const badges = document.createElement("span");
      badges.className = "pd-mini-badges";
      const stashBadge = document.createElement("span");
      stashBadge.className = "pd-dot-tag pd-mini-stash-badge";
      stashBadge.title = this.i18n.t("openStashDirectTitle");
      stashBadge.style.display = "none";
      stashBadge.addEventListener("pointerdown", (e) => e.stopPropagation());
      stashBadge.addEventListener("click", (e) => {
        e.stopPropagation();
        this.cb.onToggleStashDrawer();
      });
      this.stashBadgeEls.push(stashBadge);
      badges.appendChild(stashBadge);
      label.append(dot, speedSpan, badges);
      label.addEventListener("click", () => this.setMode("expanded"));
      const hideBtn = document.createElement("button");
      hideBtn.className = "pd-mini-expand-btn";
      hideBtn.title = this.i18n.t("collapseEdgeTitle");
      hideBtn.innerHTML = ICONS.edgeHide(13);
      hideBtn.addEventListener("pointerdown", (e) => e.stopPropagation());
      hideBtn.addEventListener("click", (e) => {
        e.stopPropagation();
        this.setMode("edge");
      });
      mini.append(playBtn, label, hideBtn);
      this.attachDrag(mini);
      this.wrapEl.appendChild(mini);
    }
    renderExpandedPanel() {
      const panel = document.createElement("div");
      panel.className = "pd-panel";
      const head = document.createElement("div");
      head.className = "pd-panel-header";
      const grip = document.createElement("span");
      grip.className = "pd-drag-handle";
      grip.title = this.i18n.t("dragHandleTitle");
      grip.innerHTML = ICONS.grip(14);
      this.attachDrag(grip);
      const playBtn = document.createElement("button");
      playBtn.className = "pd-play-btn";
      playBtn.addEventListener("click", () => {
        playBtn.blur();
        this.cb.onTogglePlay();
      });
      this.playBtns.push(playBtn);
      const statusBlock = document.createElement("div");
      statusBlock.className = "pd-status-block";
      const dot = document.createElement("span");
      dot.className = "pd-status-dot";
      this.statusDots.push(dot);
      const statusText = document.createElement("span");
      statusText.className = "pd-status-text";
      this.statusTextEl = statusText;
      statusBlock.append(dot, statusText);
      const headActions = document.createElement("div");
      headActions.className = "pd-header-actions";
      const settingsBtn = document.createElement("button");
      settingsBtn.className = "pd-icon-btn";
      settingsBtn.classList.toggle("is-active", this.settingsOpen);
      settingsBtn.title = this.i18n.t("settingsTitle");
      settingsBtn.innerHTML = ICONS.settings(14);
      settingsBtn.addEventListener("click", () => {
        this.settingsOpen = !this.settingsOpen;
        if (!this.settingsOpen) this.stopRecording();
        this.renderMode();
      });
      const miniBtn = document.createElement("button");
      miniBtn.className = "pd-icon-btn";
      miniBtn.title = this.i18n.t("collapseMiniTitle");
      miniBtn.innerHTML = ICONS.minus(14);
      miniBtn.addEventListener("click", () => this.setMode("mini"));
      const edgeBtn = document.createElement("button");
      edgeBtn.className = "pd-icon-btn";
      edgeBtn.title = this.i18n.t("collapseEdgeTitle");
      edgeBtn.innerHTML = ICONS.edgeHide(14);
      edgeBtn.addEventListener("click", () => this.setMode("edge"));
      headActions.append(settingsBtn, miniBtn, edgeBtn);
      head.append(grip, playBtn, statusBlock, headActions);
      const speedBox = document.createElement("div");
      speedBox.className = "pd-speed-box";
      const sliderRow = document.createElement("div");
      sliderRow.className = "pd-slider-row";
      const slider = document.createElement("input");
      slider.type = "range";
      slider.className = "pd-slider";
      slider.min = "0";
      slider.max = "1000";
      slider.value = String(Math.round(speedToSlider(this.settings.speed) * 1e3));
      slider.addEventListener("input", () => {
        const nextSpeed = sliderToSpeed(Number(slider.value) / 1e3);
        this.cb.onSpeedChange(nextSpeed);
      });
      this.sliderEl = slider;
      sliderRow.appendChild(slider);
      const presetsRow = document.createElement("div");
      presetsRow.className = "pd-presets";
      for (const p of SPEED_PRESETS) {
        const btn = document.createElement("button");
        btn.className = "pd-preset-btn";
        const label = this.i18n.t(p.labelKey);
        btn.textContent = label;
        btn.title = `${label} (${p.speed} px/s)`;
        btn.addEventListener("click", () => this.cb.onSpeedChange(p.speed));
        this.presetBtns.set(p.speed, btn);
        presetsRow.appendChild(btn);
      }
      speedBox.append(sliderRow, presetsRow);
      const quickStrip = document.createElement("div");
      quickStrip.className = "pd-quick-strip";
      const rewindBtn = document.createElement("button");
      rewindBtn.className = "pd-chip-btn";
      rewindBtn.innerHTML = `${ICONS.rewind(13)} ${this.i18n.t("chipRewind")}`;
      rewindBtn.title = this.i18n.t("chipRewindTitle");
      rewindBtn.addEventListener("click", () => this.cb.onRewind());
      const dirBtn = document.createElement("button");
      dirBtn.className = "pd-chip-btn";
      dirBtn.title = this.i18n.t("chipDirTitle");
      dirBtn.addEventListener("click", () => this.cb.onDirectionToggle());
      this.dirBtn = dirBtn;
      const stashBtn = document.createElement("button");
      stashBtn.className = "pd-chip-btn";
      stashBtn.style.position = "relative";
      stashBtn.title = this.i18n.t("chipStashTitle");
      stashBtn.innerHTML = `${ICONS.stash(13)} ${this.i18n.t("chipStash")}`;
      const badge = document.createElement("span");
      badge.className = "pd-dot-tag";
      badge.style.display = "none";
      this.stashBadgeEls.push(badge);
      stashBtn.appendChild(badge);
      stashBtn.addEventListener("click", () => this.cb.onToggleStashDrawer());
      quickStrip.append(rewindBtn, dirBtn, stashBtn);
      const grid = document.createElement("div");
      grid.className = "pd-toggles-grid";
      grid.append(
        this.makeTile(
          "zen",
          ICONS.zen(14),
          this.i18n.t("tileZen"),
          this.i18n.t("tileZenTitle"),
          () => this.cb.onSettingPatch({ zenMode: !this.settings.zenMode })
        ),
        this.makeTile(
          "dark",
          ICONS.dark(14),
          this.i18n.t("tileDark"),
          this.i18n.t("tileDarkTitle"),
          () => this.cb.onSettingPatch({ darkCanvas: !this.settings.darkCanvas })
        ),
        this.makeTile(
          "clean",
          ICONS.clean(14),
          this.i18n.t("tileClean"),
          this.i18n.t("tileCleanTitle"),
          () => this.cb.onSettingPatch({ cleanCards: !this.settings.cleanCards })
        ),
        this.makeTile(
          "lockHover",
          ICONS.lock(14),
          this.i18n.t("tileLockHover"),
          this.i18n.t("tileLockHoverTitle"),
          () => this.cb.onSettingPatch({ lockHover: !this.settings.lockHover })
        ),
        this.makeTile(
          "gray",
          ICONS.gray(14),
          this.i18n.t("tileGray"),
          this.i18n.t("tileGrayTitle"),
          () => this.cb.onSettingPatch({ grayscale: !this.settings.grayscale })
        ),
        this.makeTile(
          "flip",
          ICONS.flip(14),
          this.i18n.t("tileFlip"),
          this.i18n.t("tileFlipTitle"),
          () => this.cb.onSettingPatch({ flipHorizontal: !this.settings.flipHorizontal })
        ),
        this.makeTimerTile(),
        this.makeTile(
          "calmVideos",
          ICONS.peek(14),
          this.i18n.t("tileCalmVideos"),
          this.i18n.t("tileCalmVideosTitle"),
          () => this.cb.onSettingPatch({ calmVideos: !this.settings.calmVideos })
        )
      );
      panel.append(head, speedBox, quickStrip, grid);
      if (this.settingsOpen) {
        panel.appendChild(this.buildSettingsSection());
      }
      this.wrapEl.appendChild(panel);
    }
    makeTile(key, icon, label, title, onClick) {
      const btn = document.createElement("button");
      btn.className = "pd-tile-btn";
      btn.title = title;
      btn.innerHTML = `${icon}<span>${label}</span>`;
      btn.addEventListener("click", onClick);
      this.tileMap.set(key, btn);
      return btn;
    }
    makeTimerTile() {
      const btn = document.createElement("button");
      btn.className = "pd-tile-btn";
      btn.title = this.i18n.t("tileTimerTitle");
      btn.innerHTML = ICONS.timer(14);
      const label = document.createElement("span");
      label.textContent = this.i18n.t("tileTimer");
      btn.appendChild(label);
      btn.addEventListener("click", () => this.cb.onCycleSleepTimer());
      this.timerTileBtn = btn;
      this.timerTileLabel = label;
      return btn;
    }
    buildSettingsSection() {
      const sec = document.createElement("div");
      sec.className = "pd-settings";
      sec.appendChild(this.makeSectionTitle(this.i18n.t("secLanguage")));
      const langRow = document.createElement("div");
      langRow.className = "pd-setting-row";
      const langLabel = document.createElement("span");
      langLabel.textContent = this.i18n.t("setLanguage");
      const langSelect = document.createElement("select");
      langSelect.className = "pd-select";
      langSelect.setAttribute("aria-label", this.i18n.t("setLanguage"));
      for (const opt of LOCALE_OPTIONS) {
        const o = document.createElement("option");
        o.value = opt.value;
        o.textContent = opt.label;
        if (opt.value === this.settings.language) o.selected = true;
        langSelect.appendChild(o);
      }
      langSelect.addEventListener("change", () => {
        const nextLang = langSelect.value;
        const optLabel = LOCALE_OPTIONS.find((x) => x.value === nextLang)?.label ?? nextLang;
        this.cb.onSettingPatch({ language: nextLang });
        this.cb.onToast(this.i18n.t("toastLanguageChanged", { lang: optLabel }));
      });
      langRow.append(langLabel, langSelect);
      sec.appendChild(langRow);
      sec.appendChild(this.makeSectionTitle(this.i18n.t("secVisual")));
      sec.appendChild(
        this.makeSwitchRow(
          this.i18n.t("setHidePromoted"),
          this.settings.hidePromoted,
          (v) => this.cb.onSettingPatch({ hidePromoted: v })
        )
      );
      sec.appendChild(
        this.makeRangeRow(
          this.i18n.t("setBrightness"),
          `${this.settings.brightness}%`,
          55,
          100,
          5,
          this.settings.brightness,
          (v) => this.cb.onSettingPatch({ brightness: v })
        )
      );
      sec.appendChild(this.makeSectionTitle(this.i18n.t("secRhythm")));
      sec.appendChild(
        this.makeRangeRow(
          this.i18n.t("setHoverDelay"),
          `${this.settings.hoverDelayMs}ms`,
          0,
          600,
          50,
          this.settings.hoverDelayMs,
          (v) => this.cb.onSettingPatch({ hoverDelayMs: v })
        )
      );
      sec.appendChild(
        this.makeRangeRow(
          this.i18n.t("setResumeDelay"),
          `${(this.settings.resumeDelayMs / 1e3).toFixed(1)}s`,
          200,
          2e3,
          100,
          this.settings.resumeDelayMs,
          (v) => this.cb.onSettingPatch({ resumeDelayMs: v })
        )
      );
      sec.appendChild(
        this.makeRangeRow(
          this.i18n.t("setManualCooldown"),
          `${(this.settings.manualCooldownMs / 1e3).toFixed(1)}s`,
          2e3,
          8e3,
          500,
          this.settings.manualCooldownMs,
          (v) => this.cb.onSettingPatch({ manualCooldownMs: v })
        )
      );
      sec.appendChild(
        this.makeSwitchRow(
          this.i18n.t("setTouchHold"),
          this.settings.touchHoldEnabled,
          (v) => this.cb.onSettingPatch({ touchHoldEnabled: v })
        )
      );
      sec.appendChild(
        this.makeSwitchRow(
          this.i18n.t("setWakeLock"),
          this.settings.wakeLockEnabled,
          (v) => this.cb.onSettingPatch({ wakeLockEnabled: v })
        )
      );
      sec.appendChild(
        this.makeSwitchRow(
          this.i18n.t("setAutoResume"),
          this.settings.autoResumeOnLoad,
          (v) => this.cb.onSettingPatch({ autoResumeOnLoad: v })
        )
      );
      sec.appendChild(this.makeSectionTitle(this.i18n.t("secShortcuts")));
      const spaceName = this.i18n.t("spaceKeyName");
      for (const [action, labelKey] of SHORTCUT_LABEL_KEYS) {
        const row = document.createElement("div");
        row.className = "pd-setting-row";
        const txt = document.createElement("span");
        txt.textContent = this.i18n.t(labelKey);
        const keyBtn = document.createElement("button");
        keyBtn.className = "pd-key-btn";
        const isRec = this.recordingAction === action;
        keyBtn.classList.toggle("is-recording", isRec);
        keyBtn.textContent = isRec ? this.i18n.t("keyRecording") : displayKeyCombo(this.settings.shortcuts[action] || this.i18n.t("keyUnset"), spaceName);
        keyBtn.addEventListener("click", () => {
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
      const resetKeys = document.createElement("button");
      resetKeys.className = "pd-link-btn";
      resetKeys.textContent = this.i18n.t("keyResetDefaults");
      resetKeys.addEventListener("click", () => {
        this.stopRecording();
        this.cb.onSettingPatch({ shortcuts: { ...DEFAULT_SHORTCUTS } });
        this.cb.onToast(this.i18n.t("toastShortcutReset"));
        this.renderMode();
      });
      sec.appendChild(resetKeys);
      return sec;
    }
    makeSectionTitle(text) {
      const el = document.createElement("div");
      el.className = "pd-sec-title";
      el.textContent = text;
      return el;
    }
    makeSwitchRow(label, checked, onChange) {
      const row = document.createElement("div");
      row.className = "pd-setting-row";
      const txt = document.createElement("span");
      txt.textContent = label;
      const sw = document.createElement("button");
      sw.className = "pd-switch";
      sw.classList.toggle("is-on", checked);
      sw.setAttribute("role", "switch");
      sw.setAttribute("aria-checked", String(checked));
      sw.addEventListener("click", () => {
        const next = !sw.classList.contains("is-on");
        sw.classList.toggle("is-on", next);
        sw.setAttribute("aria-checked", String(next));
        onChange(next);
      });
      row.append(txt, sw);
      return row;
    }
    makeRangeRow(label, valueText, min, max, step, value, onChange) {
      const col = document.createElement("div");
      col.className = "pd-setting-col";
      const meta = document.createElement("div");
      meta.className = "pd-setting-meta";
      const nameSpan = document.createElement("span");
      nameSpan.textContent = label;
      const valSpan = document.createElement("span");
      valSpan.textContent = valueText;
      meta.append(nameSpan, valSpan);
      const input = document.createElement("input");
      input.type = "range";
      input.className = "pd-slider";
      input.min = String(min);
      input.max = String(max);
      input.step = String(step);
      input.value = String(value);
      input.addEventListener("input", () => {
        const num = Number(input.value);
        valSpan.textContent = max <= 100 ? `${num}%` : max >= 2e3 ? `${(num / 1e3).toFixed(1)}s` : `${num}ms`;
        onChange(num);
      });
      col.append(meta, input);
      return col;
    }
    syncControls() {
      if (this.sliderEl) {
        this.sliderEl.value = String(Math.round(speedToSlider(this.settings.speed) * 1e3));
      }
      for (const [presetSpeed, btn] of this.presetBtns) {
        btn.classList.toggle("is-active", Math.abs(this.settings.speed - presetSpeed) <= 3);
      }
      if (this.dirBtn) {
        const isUp = this.settings.direction === -1;
        this.dirBtn.classList.toggle("is-active", isUp);
        this.dirBtn.innerHTML = isUp ? `${ICONS.dirUp(13)} ${this.i18n.t("chipDirUp")}` : `${ICONS.dirDown(13)} ${this.i18n.t("chipDirDown")}`;
      }
      this.tileMap.get("zen")?.classList.toggle("is-active", this.settings.zenMode);
      this.tileMap.get("dark")?.classList.toggle("is-active", this.settings.darkCanvas);
      this.tileMap.get("clean")?.classList.toggle("is-active", this.settings.cleanCards);
      this.tileMap.get("lockHover")?.classList.toggle("is-active", this.settings.lockHover);
      this.tileMap.get("gray")?.classList.toggle("is-active", this.settings.grayscale);
      this.tileMap.get("flip")?.classList.toggle("is-active", this.settings.flipHorizontal);
      this.tileMap.get("calmVideos")?.classList.toggle("is-active", this.settings.calmVideos);
    }
    applyDockPosition() {
      const vh = window.innerHeight || 800;
      const h = this.wrapEl.offsetHeight || 44;
      const edgeGap = this.settings.capsuleMode === "edge" ? 2 : 12;
      const safeTop = 14;
      const safeBottom = Math.max(20, vh - h - 18);
      const topPx = Math.round(Math.max(safeTop, Math.min(safeBottom, vh * this.settings.dockYRatio - h / 2)));
      this.wrapEl.style.top = `${topPx}px`;
      if (this.settings.dockEdge === "left") {
        this.wrapEl.style.left = `${edgeGap}px`;
        this.wrapEl.style.right = "auto";
      } else {
        this.wrapEl.style.right = `${edgeGap}px`;
        this.wrapEl.style.left = "auto";
      }
    }
    attachDrag(handle) {
      let pointerId = null;
      let startX = 0;
      let startY = 0;
      let origLeft = 0;
      let origTop = 0;
      let moved = false;
      const onMove = (e) => {
        if (pointerId !== e.pointerId) return;
        const dx = e.clientX - startX;
        const dy = e.clientY - startY;
        if (!moved && Math.hypot(dx, dy) < 6) return;
        if (!moved) {
          moved = true;
          this.wrapEl.classList.add("is-dragging");
          try {
            handle.setPointerCapture(e.pointerId);
          } catch {
          }
        }
        this.wrapEl.style.left = `${Math.max(4, Math.min(window.innerWidth - this.wrapEl.offsetWidth - 4, origLeft + dx))}px`;
        this.wrapEl.style.right = "auto";
        this.wrapEl.style.top = `${Math.max(8, Math.min(window.innerHeight - this.wrapEl.offsetHeight - 8, origTop + dy))}px`;
      };
      const finishDrag = (e) => {
        if (pointerId !== e.pointerId) return;
        pointerId = null;
        window.removeEventListener("pointermove", onMove);
        window.removeEventListener("pointerup", finishDrag);
        window.removeEventListener("pointercancel", finishDrag);
        this.wrapEl.classList.remove("is-dragging");
        if (!moved) return;
        const suppressClick = (ev) => {
          ev.stopPropagation();
          ev.preventDefault();
        };
        this.wrapEl.addEventListener("click", suppressClick, { capture: true, once: true });
        setTimeout(() => this.wrapEl.removeEventListener("click", suppressClick, true), 60);
        const rect = this.wrapEl.getBoundingClientRect();
        const centerX = rect.left + rect.width / 2;
        const centerY = rect.top + rect.height / 2;
        const dockEdge = centerX < window.innerWidth / 2 ? "left" : "right";
        const dockYRatio = Math.max(0.08, Math.min(0.92, centerY / (window.innerHeight || 800)));
        this.cb.onSettingPatch({ dockEdge, dockYRatio });
      };
      handle.addEventListener("pointerdown", (e) => {
        if (e.button !== 0) return;
        pointerId = e.pointerId;
        startX = e.clientX;
        startY = e.clientY;
        const rect = this.wrapEl.getBoundingClientRect();
        origLeft = rect.left;
        origTop = rect.top;
        moved = false;
        window.addEventListener("pointermove", onMove);
        window.addEventListener("pointerup", finishDrag);
        window.addEventListener("pointercancel", finishDrag);
      });
    }
    scheduleAutoDim() {
      if (this.dimTimer !== null) clearTimeout(this.dimTimer);
      this.wrapEl.classList.remove("is-dimmed");
      this.dimTimer = setTimeout(() => {
        if (this.settings.capsuleMode !== "expanded" || this.snapshot.statusKind === "running") {
          this.wrapEl.classList.add("is-dimmed");
        }
      }, 3200);
    }
    handleWindowResize = () => {
      this.applyDockPosition();
    };
    handleKeyCapture = (e) => {
      if (!this.recordingAction) return;
      e.preventDefault();
      e.stopPropagation();
      if (e.key === "Escape") {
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
        this.i18n.t("toastShortcutSet", {
          key: displayKeyCombo(combo, this.i18n.t("spaceKeyName"))
        })
      );
      this.renderMode();
    };
    stopRecording() {
      if (this.recordingAction !== null) {
        this.recordingAction = null;
        this.cb.onShortcutCapturingChange(false);
      }
    }
    dispose() {
      this.unsubI18n();
      if (this.dimTimer !== null) clearTimeout(this.dimTimer);
      window.removeEventListener("resize", this.handleWindowResize);
      window.removeEventListener("keydown", this.handleKeyCapture, true);
      this.wrapEl.remove();
    }
  };

  // src/ui/lightbox.ts
  var GRID_ORDER = ["none", "thirds", "golden", "crosshair"];
  var GRID_LABEL_KEYS = {
    none: "lbGridNone",
    thirds: "lbGridThirds",
    golden: "lbGridGolden",
    crosshair: "lbGridCrosshair"
  };
  function renderGridSvg(mode) {
    if (mode === "none") return "";
    if (mode === "thirds") {
      return `<svg width="100%" height="100%" viewBox="0 0 100 100" preserveAspectRatio="none">
      <line x1="33.33" y1="0" x2="33.33" y2="100" stroke="rgba(255,255,255,0.55)" stroke-width="0.4"/>
      <line x1="66.67" y1="0" x2="66.67" y2="100" stroke="rgba(255,255,255,0.55)" stroke-width="0.4"/>
      <line x1="0" y1="33.33" x2="100" y2="33.33" stroke="rgba(255,255,255,0.55)" stroke-width="0.4"/>
      <line x1="0" y1="66.67" x2="100" y2="66.67" stroke="rgba(255,255,255,0.55)" stroke-width="0.4"/>
    </svg>`;
    }
    if (mode === "golden") {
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
  var QuickPeekLightbox = class {
    rootEl;
    stageEl;
    mediaWrap;
    imgEl;
    gridEl;
    hdBadge;
    closeBtn;
    zoomBtn;
    grayBtn;
    flipBtn;
    gridBtn;
    pipBtn;
    stashBtn;
    openPinBtn;
    i18n;
    cb;
    unsubI18n;
    openState = false;
    currentPin = null;
    activeUrl = "";
    hdKind = "none";
    openSession = 0;
    scale = 1;
    panX = 0;
    panY = 0;
    isPanning = false;
    panStartX = 0;
    panStartY = 0;
    panOriginX = 0;
    panOriginY = 0;
    gray = false;
    flip = false;
    grid = "none";
    constructor(shadow, i18n, callbacks) {
      this.i18n = i18n;
      this.cb = callbacks;
      this.rootEl = document.createElement("div");
      this.rootEl.className = "pd-lightbox";
      this.hdBadge = document.createElement("div");
      this.hdBadge.className = "pd-lb-hd-badge";
      this.closeBtn = document.createElement("button");
      this.closeBtn.className = "pd-lb-close";
      this.closeBtn.innerHTML = ICONS.close(18);
      this.closeBtn.addEventListener("click", () => this.close());
      this.stageEl = document.createElement("div");
      this.stageEl.className = "pd-lb-stage";
      this.mediaWrap = document.createElement("div");
      this.mediaWrap.className = "pd-lb-media-wrap";
      this.imgEl = document.createElement("img");
      this.imgEl.className = "pd-lb-img";
      this.imgEl.alt = "PinDrift Preview";
      this.gridEl = document.createElement("div");
      this.gridEl.className = "pd-lb-grid-overlay";
      this.mediaWrap.append(this.imgEl, this.gridEl);
      this.stageEl.appendChild(this.mediaWrap);
      const toolbar = document.createElement("div");
      toolbar.className = "pd-lb-toolbar";
      this.zoomBtn = this.makeBtn("100%", () => this.resetTransform());
      this.grayBtn = this.makeBtn("", () => {
        this.gray = !this.gray;
        this.syncVisuals();
      });
      this.flipBtn = this.makeBtn("", () => {
        this.flip = !this.flip;
        this.syncVisuals();
      });
      this.gridBtn = this.makeBtn("", () => {
        const nextIdx = (GRID_ORDER.indexOf(this.grid) + 1) % GRID_ORDER.length;
        this.grid = GRID_ORDER[nextIdx];
        this.syncVisuals();
      });
      this.pipBtn = this.makeBtn("", () => {
        if (!this.currentPin) return;
        this.cb.onPinToCorner(this.currentPin, this.activeUrl, this.gray, this.flip);
        this.close();
      });
      this.stashBtn = this.makeBtn("", () => {
        if (!this.currentPin) return;
        const added = this.cb.onStash(this.currentPin);
        this.syncStashBtn();
        this.cb.onToast(
          added ? this.i18n.t("toastStashedSingle") : this.i18n.t("toastAlreadyStashed")
        );
      });
      this.openPinBtn = this.makeBtn("", () => {
        if (this.currentPin?.pinUrl) {
          window.open(this.currentPin.pinUrl, "_blank", "noopener,noreferrer");
        }
      });
      const sep1 = document.createElement("span");
      sep1.className = "pd-lb-sep";
      const sep2 = document.createElement("span");
      sep2.className = "pd-lb-sep";
      toolbar.append(
        this.zoomBtn,
        sep1,
        this.grayBtn,
        this.flipBtn,
        this.gridBtn,
        sep2,
        this.pipBtn,
        this.stashBtn,
        this.openPinBtn
      );
      this.rootEl.append(this.hdBadge, this.closeBtn, this.stageEl, toolbar);
      shadow.appendChild(this.rootEl);
      this.syncLocalizedLabels();
      this.unsubI18n = this.i18n.subscribe(() => this.syncLocalizedLabels());
      this.bindInteractions();
    }
    makeBtn(html, onClick) {
      const b = document.createElement("button");
      b.className = "pd-lb-btn";
      b.innerHTML = html;
      b.addEventListener("click", (e) => {
        e.stopPropagation();
        onClick();
      });
      return b;
    }
    syncLocalizedLabels() {
      this.closeBtn.title = this.i18n.t("lbCloseTitle");
      this.zoomBtn.title = this.i18n.t("lbResetZoomTitle");
      this.grayBtn.innerHTML = `${ICONS.gray(14)} ${this.i18n.t("lbGray")}`;
      this.grayBtn.title = this.i18n.t("lbGrayTitle");
      this.flipBtn.innerHTML = `${ICONS.flip(14)} ${this.i18n.t("lbFlip")}`;
      this.flipBtn.title = this.i18n.t("lbFlipTitle");
      this.gridBtn.title = this.i18n.t("lbGridTitle");
      this.pipBtn.innerHTML = `${ICONS.pip(14)} ${this.i18n.t("lbPip")}`;
      this.pipBtn.title = this.i18n.t("lbPipTitle");
      this.stashBtn.title = this.i18n.t("lbStashTitle");
      this.openPinBtn.innerHTML = `${ICONS.external(14)} ${this.i18n.t("lbOpenPin")}`;
      this.openPinBtn.title = this.i18n.t("lbOpenPinTitle");
      this.renderHdBadge();
      this.syncVisuals();
      this.syncStashBtn();
    }
    renderHdBadge() {
      const base = `<span>${this.i18n.t("lbBadge")}</span>`;
      if (this.hdKind === "orig") {
        this.hdBadge.innerHTML = `${base}<span class="pd-lb-hd-pill">${this.i18n.t("lbHdOriginal")}</span>`;
      } else if (this.hdKind === "736") {
        this.hdBadge.innerHTML = `${base}<span class="pd-lb-hd-pill">${this.i18n.t("lbHd736")}</span>`;
      } else {
        this.hdBadge.innerHTML = base;
      }
    }
    bindInteractions() {
      this.stageEl.addEventListener("click", (e) => {
        if (e.target === this.stageEl) this.close();
      });
      this.stageEl.addEventListener(
        "wheel",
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
        { passive: false }
      );
      this.mediaWrap.addEventListener("dblclick", (e) => {
        e.stopPropagation();
        if (this.scale > 1.1) {
          this.resetTransform();
        } else {
          this.scale = 2;
          this.applyTransform();
        }
      });
      this.mediaWrap.addEventListener("pointerdown", (e) => {
        if (e.button !== 0) return;
        e.stopPropagation();
        this.isPanning = true;
        this.panStartX = e.clientX;
        this.panStartY = e.clientY;
        this.panOriginX = this.panX;
        this.panOriginY = this.panY;
        this.stageEl.classList.add("is-panning");
        this.mediaWrap.setPointerCapture(e.pointerId);
      });
      this.mediaWrap.addEventListener("pointermove", (e) => {
        if (!this.isPanning) return;
        this.panX = this.panOriginX + (e.clientX - this.panStartX);
        this.panY = this.panOriginY + (e.clientY - this.panStartY);
        this.applyTransform();
      });
      const stopPan = () => {
        this.isPanning = false;
        this.stageEl.classList.remove("is-panning");
      };
      this.mediaWrap.addEventListener("pointerup", stopPan);
      this.mediaWrap.addEventListener("pointercancel", stopPan);
    }
    isOpen() {
      return this.openState;
    }
    getCurrentPin() {
      return this.currentPin;
    }
    open(pin, initialGray, initialFlip) {
      this.openSession++;
      const session = this.openSession;
      this.currentPin = pin;
      this.activeUrl = pin.thumbUrl;
      this.hdKind = "none";
      this.gray = initialGray;
      this.flip = initialFlip;
      this.resetTransform();
      this.imgEl.src = pin.thumbUrl;
      this.openPinBtn.style.display = pin.pinUrl ? "inline-flex" : "none";
      this.renderHdBadge();
      this.syncVisuals();
      this.syncStashBtn();
      this.openState = true;
      this.rootEl.classList.add("is-open");
      this.cb.onOpenChange(true);
      void this.upgradeResolution(pin.hiResCandidates, session);
    }
    close() {
      if (!this.openState) return;
      this.openState = false;
      this.openSession++;
      this.rootEl.classList.remove("is-open");
      this.cb.onOpenChange(false);
    }
    async upgradeResolution(candidates, session) {
      for (const url of candidates) {
        if (!url || url === this.activeUrl) continue;
        const ok = await this.probeImage(url);
        if (session !== this.openSession || !this.openState) return;
        if (ok) {
          this.activeUrl = url;
          this.imgEl.src = url;
          this.hdKind = url.includes("/originals/") ? "orig" : "736";
          this.renderHdBadge();
          return;
        }
      }
    }
    probeImage(url) {
      return new Promise((resolve) => {
        const probe = new Image();
        const timeout = setTimeout(() => resolve(false), 6e3);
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
    resetTransform() {
      this.scale = 1;
      this.panX = 0;
      this.panY = 0;
      this.applyTransform();
    }
    applyTransform() {
      this.mediaWrap.style.transform = `translate3d(${this.panX}px, ${this.panY}px, 0) scale(${this.scale})`;
      this.zoomBtn.textContent = `${Math.round(this.scale * 100)}%`;
    }
    syncVisuals() {
      this.imgEl.classList.toggle("is-gray", this.gray);
      this.imgEl.classList.toggle("is-flip", this.flip);
      this.grayBtn.classList.toggle("is-active", this.gray);
      this.flipBtn.classList.toggle("is-active", this.flip);
      this.gridBtn.classList.toggle("is-active", this.grid !== "none");
      this.gridBtn.innerHTML = `${ICONS.grid(14)} ${this.i18n.t(GRID_LABEL_KEYS[this.grid])}`;
      this.gridEl.innerHTML = renderGridSvg(this.grid);
    }
    syncStashBtn() {
      const saved = this.currentPin ? this.cb.isStashed(this.currentPin) : false;
      this.stashBtn.classList.toggle("is-active", saved);
      this.stashBtn.innerHTML = `${saved ? ICONS.stashFilled(14) : ICONS.stash(14)} ${saved ? this.i18n.t("lbStashed") : this.i18n.t("lbStash")}`;
    }
    dispose() {
      this.unsubI18n();
      this.rootEl.remove();
    }
  };

  // src/ui/pip-window.ts
  var OPACITY_LEVELS = [1, 0.78, 0.52];
  var CornerPipWindow = class {
    rootEl;
    barEl;
    titleEl;
    imgEl;
    grayBtn;
    flipBtn;
    opacityBtn;
    expandBtn;
    closeBtn;
    resizeEl;
    i18n;
    cb;
    unsubI18n;
    pin = null;
    gray = false;
    flip = false;
    opacityIdx = 0;
    left = 20;
    top = 80;
    width = 230;
    height = 290;
    constructor(shadow, i18n, callbacks) {
      this.i18n = i18n;
      this.cb = callbacks;
      this.rootEl = document.createElement("div");
      this.rootEl.className = "pd-pip";
      this.barEl = document.createElement("div");
      this.barEl.className = "pd-pip-bar";
      this.titleEl = document.createElement("span");
      this.titleEl.className = "pd-pip-title";
      const actions = document.createElement("div");
      actions.className = "pd-pip-actions";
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
      const body = document.createElement("div");
      body.className = "pd-pip-body";
      this.imgEl = document.createElement("img");
      this.imgEl.className = "pd-pip-img";
      this.imgEl.alt = "Corner Reference";
      this.resizeEl = document.createElement("div");
      this.resizeEl.className = "pd-pip-resize";
      body.append(this.imgEl, this.resizeEl);
      this.rootEl.append(this.barEl, body);
      shadow.appendChild(this.rootEl);
      this.syncLabels();
      this.unsubI18n = this.i18n.subscribe(() => this.syncLabels());
      this.bindDragAndResize();
    }
    syncLabels() {
      this.titleEl.innerHTML = `${ICONS.grip(12)} ${this.i18n.t("pipTitle")}`;
      this.grayBtn.title = this.i18n.t("pipGrayTitle");
      this.flipBtn.title = this.i18n.t("pipFlipTitle");
      this.opacityBtn.title = this.i18n.t("pipOpacityTitle");
      this.expandBtn.title = this.i18n.t("pipExpandTitle");
      this.closeBtn.title = this.i18n.t("pipCloseTitle");
      this.resizeEl.title = this.i18n.t("pipResizeTitle");
    }
    makeBarBtn(iconHtml, onClick) {
      const b = document.createElement("button");
      b.className = "pd-icon-btn";
      b.style.width = "22px";
      b.style.height = "22px";
      b.innerHTML = iconHtml;
      b.addEventListener("pointerdown", (e) => e.stopPropagation());
      b.addEventListener("click", (e) => {
        e.stopPropagation();
        onClick();
      });
      return b;
    }
    bindDragAndResize() {
      let dragging = false;
      let startX = 0;
      let startY = 0;
      let originLeft = 0;
      let originTop = 0;
      this.barEl.addEventListener("pointerdown", (e) => {
        dragging = true;
        startX = e.clientX;
        startY = e.clientY;
        originLeft = this.left;
        originTop = this.top;
        this.barEl.setPointerCapture(e.pointerId);
      });
      this.barEl.addEventListener("pointermove", (e) => {
        if (!dragging) return;
        this.left = Math.max(8, Math.min(window.innerWidth - this.width - 8, originLeft + (e.clientX - startX)));
        this.top = Math.max(8, Math.min(window.innerHeight - this.height - 8, originTop + (e.clientY - startY)));
        this.applyBox();
      });
      const endDrag = () => {
        dragging = false;
      };
      this.barEl.addEventListener("pointerup", endDrag);
      this.barEl.addEventListener("pointercancel", endDrag);
      let resizing = false;
      let rStartX = 0;
      let rStartY = 0;
      let rOrigW = 0;
      let rOrigH = 0;
      this.resizeEl.addEventListener("pointerdown", (e) => {
        e.stopPropagation();
        resizing = true;
        rStartX = e.clientX;
        rStartY = e.clientY;
        rOrigW = this.width;
        rOrigH = this.height;
        this.resizeEl.setPointerCapture(e.pointerId);
      });
      this.resizeEl.addEventListener("pointermove", (e) => {
        if (!resizing) return;
        this.width = Math.max(150, Math.min(window.innerWidth - this.left - 12, rOrigW + (e.clientX - rStartX)));
        this.height = Math.max(130, Math.min(window.innerHeight - this.top - 12, rOrigH + (e.clientY - rStartY)));
        this.applyBox();
      });
      const endResize = () => {
        resizing = false;
      };
      this.resizeEl.addEventListener("pointerup", endResize);
      this.resizeEl.addEventListener("pointercancel", endResize);
    }
    show(pin, imgUrl, gray, flip) {
      this.pin = pin;
      this.gray = gray;
      this.flip = flip;
      this.opacityIdx = 0;
      this.imgEl.src = imgUrl || pin.thumbUrl;
      this.width = Math.min(240, Math.max(160, Math.round(window.innerWidth * 0.44)));
      this.height = Math.min(300, Math.round(window.innerHeight * 0.42));
      this.left = Math.max(12, Math.min(this.left, window.innerWidth - this.width - 12));
      this.top = Math.max(12, Math.min(this.top, window.innerHeight - this.height - 12));
      this.rootEl.style.opacity = "1";
      this.applyBox();
      this.syncVisuals();
      this.rootEl.classList.add("is-open");
    }
    close() {
      this.rootEl.classList.remove("is-open");
    }
    applyBox() {
      this.rootEl.style.left = `${this.left}px`;
      this.rootEl.style.top = `${this.top}px`;
      this.rootEl.style.width = `${this.width}px`;
      this.rootEl.style.height = `${this.height}px`;
    }
    syncVisuals() {
      this.imgEl.classList.toggle("is-gray", this.gray);
      this.imgEl.classList.toggle("is-flip", this.flip);
      this.grayBtn.classList.toggle("is-active", this.gray);
      this.flipBtn.classList.toggle("is-active", this.flip);
    }
    dispose() {
      this.unsubI18n();
      this.rootEl.remove();
    }
  };

  // src/ui/stash-drawer.ts
  var StashDrawer = class {
    rootEl;
    titleEl;
    closeBtn;
    listEl;
    countBadge;
    copyMdBtn;
    copyUrlBtn;
    clearBtn;
    i18n;
    store;
    cb;
    openState = false;
    unsubStore;
    unsubI18n;
    constructor(shadow, i18n, store, callbacks) {
      this.i18n = i18n;
      this.store = store;
      this.cb = callbacks;
      this.rootEl = document.createElement("div");
      this.rootEl.className = "pd-stash-drawer";
      const head = document.createElement("div");
      head.className = "pd-drawer-head";
      this.titleEl = document.createElement("div");
      this.titleEl.className = "pd-drawer-title";
      this.countBadge = document.createElement("span");
      this.countBadge.className = "pd-dot-tag pd-drawer-count";
      this.closeBtn = document.createElement("button");
      this.closeBtn.className = "pd-icon-btn";
      this.closeBtn.innerHTML = ICONS.close(16);
      this.closeBtn.addEventListener("click", () => this.close());
      head.append(this.titleEl, this.closeBtn);
      this.listEl = document.createElement("div");
      this.listEl.className = "pd-drawer-list";
      const foot = document.createElement("div");
      foot.className = "pd-drawer-foot";
      this.copyMdBtn = document.createElement("button");
      this.copyMdBtn.className = "pd-foot-btn";
      this.copyMdBtn.addEventListener(
        "click",
        () => void this.copyText(this.store.exportMarkdown(), this.i18n.t("toastCopiedMd"))
      );
      this.copyUrlBtn = document.createElement("button");
      this.copyUrlBtn.className = "pd-foot-btn";
      this.copyUrlBtn.addEventListener(
        "click",
        () => void this.copyText(this.store.exportUrls(), this.i18n.t("toastCopiedUrls"))
      );
      this.clearBtn = document.createElement("button");
      this.clearBtn.className = "pd-foot-btn";
      this.clearBtn.style.flex = "0 0 auto";
      this.clearBtn.style.padding = "0 9px";
      this.clearBtn.innerHTML = ICONS.trash(13);
      this.clearBtn.addEventListener("click", () => {
        if (this.store.count() === 0) return;
        this.store.clear();
        this.cb.onToast(this.i18n.t("toastStashCleared"));
      });
      foot.append(this.copyMdBtn, this.copyUrlBtn, this.clearBtn);
      this.rootEl.append(head, this.listEl, foot);
      shadow.appendChild(this.rootEl);
      this.unsubStore = this.store.subscribe(() => this.render());
      this.unsubI18n = this.i18n.subscribe(() => this.render());
      this.render();
    }
    isOpen() {
      return this.openState;
    }
    toggle() {
      if (this.openState) this.close();
      else this.open();
    }
    open() {
      this.openState = true;
      this.rootEl.classList.add("is-open");
      this.render();
    }
    close() {
      this.openState = false;
      this.rootEl.classList.remove("is-open");
    }
    render() {
      const items = this.store.getAll();
      this.titleEl.innerHTML = `${ICONS.stashFilled(14)} ${this.i18n.t("stashTitle")}`;
      this.countBadge.textContent = String(items.length);
      this.titleEl.appendChild(this.countBadge);
      this.closeBtn.title = this.i18n.t("stashCloseTitle");
      this.copyMdBtn.innerHTML = `${ICONS.copy(13)} ${this.i18n.t("stashCopyMd")}`;
      this.copyUrlBtn.innerHTML = `${ICONS.copy(13)} ${this.i18n.t("stashCopyUrls")}`;
      this.clearBtn.title = this.i18n.t("stashClearTitle");
      this.listEl.innerHTML = "";
      if (items.length === 0) {
        const empty = document.createElement("div");
        empty.className = "pd-drawer-empty";
        empty.innerHTML = this.i18n.t("stashEmptyHtml");
        this.listEl.appendChild(empty);
        return;
      }
      for (const item of items) {
        this.listEl.appendChild(this.createCard(item));
      }
    }
    createCard(item) {
      const card = document.createElement("div");
      card.className = "pd-stash-card";
      const pinInfo = {
        id: item.id,
        thumbUrl: item.thumbUrl,
        hiResCandidates: [item.hiResUrl, item.thumbUrl],
        pinUrl: item.pinUrl,
        title: item.title
      };
      const img = document.createElement("img");
      img.src = item.thumbUrl;
      img.alt = item.title;
      img.loading = "lazy";
      img.addEventListener("click", () => this.cb.onPeek(pinInfo));
      const bar = document.createElement("div");
      bar.className = "pd-stash-card-bar";
      const pipBtn = this.miniBtn(
        ICONS.pip(12),
        this.i18n.t("stashPinCornerTitle"),
        () => this.cb.onPinToCorner(pinInfo)
      );
      const extBtn = this.miniBtn(ICONS.external(12), this.i18n.t("stashOpenPinTitle"), () => {
        if (item.pinUrl) window.open(item.pinUrl, "_blank", "noopener,noreferrer");
      });
      const delBtn = this.miniBtn(
        ICONS.trash(12),
        this.i18n.t("stashRemoveTitle"),
        () => this.store.remove(item.id)
      );
      bar.append(pipBtn, extBtn, delBtn);
      card.append(img, bar);
      return card;
    }
    miniBtn(html, title, onClick) {
      const b = document.createElement("button");
      b.className = "pd-stash-mini-btn";
      b.innerHTML = html;
      b.title = title;
      b.addEventListener("click", (e) => {
        e.stopPropagation();
        onClick();
      });
      return b;
    }
    async copyText(text, okMsg) {
      if (!text) {
        this.cb.onToast(this.i18n.t("toastStashEmpty"));
        return;
      }
      try {
        await navigator.clipboard.writeText(text);
        this.cb.onToast(okMsg);
      } catch {
        const ta = document.createElement("textarea");
        ta.value = text;
        ta.style.position = "fixed";
        ta.style.opacity = "0";
        document.body.appendChild(ta);
        ta.select();
        document.execCommand("copy");
        ta.remove();
        this.cb.onToast(okMsg);
      }
    }
    dispose() {
      this.unsubStore();
      this.unsubI18n();
      this.rootEl.remove();
    }
  };

  // src/ui/card-overlay.ts
  var CardHoverOverlay = class {
    el;
    peekBtn;
    stashBtn;
    cb;
    i18n;
    currentPin = null;
    hoveringOverlay = false;
    unsubI18n;
    constructor(shadow, i18n, callbacks) {
      this.i18n = i18n;
      this.cb = callbacks;
      this.el = document.createElement("div");
      this.el.className = "pd-card-actions";
      this.peekBtn = document.createElement("button");
      this.peekBtn.className = "pd-card-act-btn";
      this.peekBtn.innerHTML = ICONS.peek(14);
      this.peekBtn.addEventListener("click", (e) => {
        e.preventDefault();
        e.stopPropagation();
        if (this.currentPin) this.cb.onPeek(this.currentPin);
      });
      this.stashBtn = document.createElement("button");
      this.stashBtn.className = "pd-card-act-btn";
      this.stashBtn.innerHTML = ICONS.stash(14);
      this.stashBtn.addEventListener("click", (e) => {
        e.preventDefault();
        e.stopPropagation();
        if (this.currentPin) {
          this.cb.onStash(this.currentPin);
          this.syncStashIcon();
        }
      });
      this.el.append(this.peekBtn, this.stashBtn);
      shadow.appendChild(this.el);
      this.syncLabels();
      this.unsubI18n = this.i18n.subscribe(() => this.syncLabels());
      this.el.addEventListener("pointerenter", () => {
        this.hoveringOverlay = true;
        this.cb.onOverlayHoverChange(true);
      });
      this.el.addEventListener("pointerleave", () => {
        this.hoveringOverlay = false;
        this.cb.onOverlayHoverChange(false);
      });
    }
    syncLabels() {
      this.peekBtn.title = this.i18n.t("overlayPeekTitle");
      this.stashBtn.title = this.i18n.t("overlayStashTitle");
    }
    isHovering() {
      return this.hoveringOverlay;
    }
    showForPin(pin) {
      if (!pin.element) return;
      const rect = pin.element.getBoundingClientRect();
      if (rect.width < 60 || rect.height < 60 || rect.bottom < 0 || rect.top > window.innerHeight) {
        this.hide();
        return;
      }
      this.currentPin = pin;
      this.syncStashIcon();
      const left = Math.max(8, Math.min(window.innerWidth - 84, rect.left + 8));
      const top = Math.max(8, Math.min(window.innerHeight - 48, rect.top + 8));
      this.el.style.left = `${Math.round(left)}px`;
      this.el.style.top = `${Math.round(top)}px`;
      this.el.classList.add("is-visible");
    }
    reposition() {
      if (!this.currentPin?.element || !this.el.classList.contains("is-visible")) return;
      const rect = this.currentPin.element.getBoundingClientRect();
      if (rect.bottom < 16 || rect.top > window.innerHeight - 16) {
        this.hide();
        return;
      }
      const left = Math.max(8, Math.min(window.innerWidth - 84, rect.left + 8));
      const top = Math.max(8, Math.min(window.innerHeight - 48, rect.top + 8));
      this.el.style.left = `${Math.round(left)}px`;
      this.el.style.top = `${Math.round(top)}px`;
    }
    hide() {
      this.currentPin = null;
      this.el.classList.remove("is-visible");
    }
    syncStashIcon() {
      if (!this.currentPin) return;
      const saved = this.cb.isStashed(this.currentPin);
      this.stashBtn.classList.toggle("is-stashed", saved);
      this.stashBtn.innerHTML = saved ? ICONS.stashFilled(14) : ICONS.stash(14);
    }
    dispose() {
      this.unsubI18n();
      this.el.remove();
    }
  };

  // src/app.ts
  var SLEEP_CYCLE_MINUTES = [0, 15, 30, 45, 60];
  var HOST_ELEMENT_ID = "pindrift-root";
  var PinDriftApp = class _PinDriftApp {
    storage;
    settings;
    i18n;
    state;
    engine;
    guard = new LazyLoadGuard();
    wakeLock;
    sleepTimer;
    stash;
    shortcuts;
    adapter;
    hostEl;
    shadow;
    toast;
    capsule;
    lightbox;
    pip;
    stashDrawer;
    cardOverlay;
    hoveredPin = null;
    lastGuardEvalMs = 0;
    lastUiSyncMs = 0;
    saveTimer = null;
    heartbeatId = null;
    touchHoldTimer = null;
    touchStartX = 0;
    touchStartY = 0;
    isTouchHolding = false;
    constructor(storage) {
      this.storage = storage ?? createStorageBackend();
    }
    static async mount(storage) {
      if (window.__PINDRIFT_INSTANCE__) {
        return window.__PINDRIFT_INSTANCE__;
      }
      const app = new _PinDriftApp(storage);
      window.__PINDRIFT_INSTANCE__ = app;
      await app.init();
      return app;
    }
    async init() {
      this.settings = await this.storage.loadSettings();
      const initialStash = await this.storage.loadStash();
      this.i18n = new I18n(this.settings.language);
      const shouldAutoPlay = this.settings.autoResumeOnLoad && this.settings.lastWasPlaying;
      this.state = new StateController({
        hoverDelayMs: this.settings.hoverDelayMs,
        resumeDelayMs: this.settings.resumeDelayMs,
        manualCooldownMs: this.settings.manualCooldownMs,
        lockHover: this.settings.lockHover,
        startPaused: !shouldAutoPlay
      });
      this.wakeLock = new WakeLockManager(this.settings.wakeLockEnabled, () => {
        this.syncUiSnapshot();
      });
      this.sleepTimer = new SleepTimer(() => {
        this.state.setReason("timer_done", true);
        this.wakeLock.setDesired(false);
        this.toast.show(this.i18n.t("toastTimerDone"), 3200);
        this.syncUiSnapshot();
      });
      if (this.settings.sleepMinutes > 0) {
        this.sleepTimer.setMinutes(this.settings.sleepMinutes);
      }
      this.stash = new StashStore(initialStash, (items) => this.storage.saveStash(items));
      this.engine = new ScrollEngine({
        getDesiredSpeed: () => this.computeDesiredSpeed(),
        getDirection: () => this.settings.direction,
        onTick: (_speed, now) => this.handleEngineTick(now),
        onTopReached: () => {
          this.state.pause();
          this.toast.show(this.i18n.t("toastTopReached"));
          this.syncUiSnapshot();
        },
        onRewindComplete: () => {
          this.state.notifyManualScroll(this.settings.manualCooldownMs);
          this.syncUiSnapshot();
        }
      });
      this.hostEl = document.createElement("div");
      this.hostEl.id = HOST_ELEMENT_ID;
      document.documentElement.appendChild(this.hostEl);
      this.shadow = this.hostEl.attachShadow({ mode: "open" });
      const styleEl = document.createElement("style");
      styleEl.textContent = SHADOW_STYLES;
      this.shadow.appendChild(styleEl);
      this.toast = new MicroToast(this.shadow);
      this.adapter = new PinterestAdapter(this.settings, {
        onModalStateChange: (open) => {
          this.state.setReason("modal_open", open);
          if (open) this.cardOverlay.hide();
        },
        onRouteChange: () => {
          this.guard.reset();
          this.state.setReason("reached_end", false);
          this.cardOverlay.hide();
        }
      });
      this.lightbox = new QuickPeekLightbox(this.shadow, this.i18n, {
        onOpenChange: (open) => {
          this.state.setReason("lightbox_open", open);
          if (open) this.cardOverlay.hide();
        },
        onPinToCorner: (pin, activeUrl, gray, flip) => {
          this.pip.show(pin, activeUrl, gray, flip);
          this.toast.show(this.i18n.t("toastPinnedCorner"));
        },
        onStash: (pin) => {
          const res = this.stash.add(pin);
          this.cardOverlay.syncStashIcon();
          return res.added;
        },
        isStashed: (pin) => this.stash.has(pin.id) || this.stash.has(pin.pinUrl || pin.thumbUrl),
        onToast: (msg) => this.toast.show(msg)
      });
      this.pip = new CornerPipWindow(this.shadow, this.i18n, {
        onExpandToLightbox: (pin, gray, flip) => {
          this.lightbox.open(pin, gray, flip);
        }
      });
      this.stashDrawer = new StashDrawer(this.shadow, this.i18n, this.stash, {
        onPeek: (pin) => this.lightbox.open(pin, this.settings.grayscale, this.settings.flipHorizontal),
        onPinToCorner: (pin) => {
          this.pip.show(
            pin,
            pin.hiResCandidates[0] || pin.thumbUrl,
            this.settings.grayscale,
            this.settings.flipHorizontal
          );
          this.toast.show(this.i18n.t("toastPinnedCorner"));
        },
        onToast: (msg) => this.toast.show(msg)
      });
      this.cardOverlay = new CardHoverOverlay(this.shadow, this.i18n, {
        onPeek: (pin) => this.openQuickPeek(pin),
        onStash: (pin) => this.stashPin(pin),
        isStashed: (pin) => this.stash.has(pin.id) || this.stash.has(pin.pinUrl || pin.thumbUrl),
        onOverlayHoverChange: (hovering) => {
          if (hovering) {
            this.state.notifyPinHoverStart();
          } else if (!this.hoveredPin) {
            this.state.notifyPinHoverEnd();
          }
        }
      });
      this.capsule = new FloatingCapsule(this.shadow, this.i18n, this.settings, this.getSnapshot(), {
        onTogglePlay: () => this.togglePlay(),
        onSpeedChange: (speed) => this.setSpeed(speed, false),
        onDirectionToggle: () => this.toggleDirection(),
        onRewind: () => this.triggerRewind(),
        onToggleStashDrawer: () => this.stashDrawer.toggle(),
        onCycleSleepTimer: () => this.cycleSleepTimer(),
        onSettingPatch: (patch) => this.patchSettings(patch),
        onShortcutCapturingChange: (cap) => this.shortcuts.setCapturing(cap),
        onToast: (msg) => this.toast.show(msg)
      });
      this.capsule.updateStashCount(this.stash.count());
      this.stash.subscribe(() => {
        this.capsule.updateStashCount(this.stash.count());
        this.cardOverlay.syncStashIcon();
      });
      this.shortcuts = new ShortcutManager(
        this.settings.shortcuts,
        (action) => this.handleShortcut(action),
        () => this.lightbox.isOpen(),
        () => this.lightbox.close()
      );
      this.state.subscribe(() => {
        this.syncWakeLock();
        if (this.computeDesiredSpeed() > 0 || this.engine.getCurrentSpeed() > 0) {
          this.engine.wake();
        }
        this.syncUiSnapshot();
      });
      this.bindGlobalEvents();
      this.bindExtensionMessaging();
      this.heartbeatId = setInterval(() => this.handleHeartbeat(), 500);
      window.__PINDRIFT_DEBUG__ = () => this.getSnapshot();
      if (shouldAutoPlay) {
        this.engine.wake();
        this.syncWakeLock();
      }
      this.adapter.checkModalState();
      this.syncUiSnapshot();
    }
    getSnapshot() {
      const guardRes = this.guard.getLastResult();
      const effectiveTarget = this.computeDesiredSpeed();
      const speedLabel = this.i18n.t(describeSpeedKey(this.settings.speed));
      const summary = this.state.getStatusSummary(
        guardRes.state,
        speedLabel,
        this.settings.speed,
        this.settings.direction,
        this.i18n
      );
      return {
        isDrifting: this.state.canDrift() && effectiveTarget > 0,
        isManuallyPaused: this.state.isManuallyPaused(),
        currentSpeed: Number(this.engine.getCurrentSpeed().toFixed(1)),
        targetSpeed: this.settings.speed,
        effectiveTargetSpeed: Number(effectiveTarget.toFixed(1)),
        direction: this.settings.direction,
        pauseReasons: this.state.getReasons(),
        bufferingState: guardRes.state,
        throttleFactor: guardRes.throttleFactor,
        sleepRemainingSec: this.sleepTimer.getRemainingSec(),
        wakeLockActive: this.wakeLock.isActive(),
        statusKind: summary.kind,
        statusText: summary.text
      };
    }
    togglePlay() {
      const playing = this.state.toggle();
      if (playing) {
        this.guard.reset();
        if (this.settings.sleepMinutes > 0 && !this.sleepTimer.isActive()) {
          this.sleepTimer.setMinutes(this.settings.sleepMinutes);
        }
        this.engine.wake();
        this.toast.show(
          this.i18n.t("toastStart", {
            label: this.i18n.t(describeSpeedKey(this.settings.speed)),
            speed: this.settings.speed
          })
        );
      } else {
        this.toast.show(this.i18n.t("toastPause"));
      }
      this.patchSettings({ lastWasPlaying: playing }, true);
      this.syncWakeLock();
      this.syncUiSnapshot();
    }
    setSpeed(nextSpeed, showToast = true) {
      this.patchSettings({ speed: nextSpeed });
      if (showToast) {
        this.toast.show(
          this.i18n.t("toastSpeed", {
            label: this.i18n.t(describeSpeedKey(nextSpeed)),
            speed: nextSpeed
          })
        );
      }
      if (this.state.canDrift()) this.engine.wake();
    }
    toggleDirection() {
      const nextDir = this.settings.direction === 1 ? -1 : 1;
      this.guard.reset();
      this.state.setReason("reached_end", false);
      this.patchSettings({ direction: nextDir });
      this.toast.show(nextDir === -1 ? this.i18n.t("toastDirUp") : this.i18n.t("toastDirDown"));
      if (this.state.canDrift()) this.engine.wake();
    }
    triggerRewind() {
      this.state.setReason("reached_end", false);
      this.engine.rewind(0.65, 420);
      this.toast.show(
        this.i18n.t("toastRewind", { sec: Math.round(this.settings.manualCooldownMs / 1e3) })
      );
    }
    cycleSleepTimer() {
      const idx = SLEEP_CYCLE_MINUTES.indexOf(this.settings.sleepMinutes);
      const nextMin = SLEEP_CYCLE_MINUTES[(idx + 1) % SLEEP_CYCLE_MINUTES.length];
      this.patchSettings({ sleepMinutes: nextMin });
      if (nextMin === 0) {
        this.sleepTimer.cancel();
        this.state.setReason("timer_done", false);
        this.toast.show(this.i18n.t("toastTimerOff"));
      } else {
        this.sleepTimer.setMinutes(nextMin);
        this.state.setReason("timer_done", false);
        this.toast.show(this.i18n.t("toastTimerSet", { min: nextMin }));
      }
      this.syncUiSnapshot();
    }
    patchSettings(patch, silent = false) {
      this.settings = {
        ...this.settings,
        ...patch,
        shortcuts: patch.shortcuts ? { ...patch.shortcuts } : this.settings.shortcuts
      };
      if (patch.hoverDelayMs !== void 0) this.state.hoverDelayMs = this.settings.hoverDelayMs;
      if (patch.resumeDelayMs !== void 0) this.state.resumeDelayMs = this.settings.resumeDelayMs;
      if (patch.manualCooldownMs !== void 0) {
        this.state.manualCooldownMs = this.settings.manualCooldownMs;
      }
      if (patch.lockHover !== void 0) this.state.setLockHover(this.settings.lockHover);
      if (patch.wakeLockEnabled !== void 0) this.wakeLock.setEnabled(this.settings.wakeLockEnabled);
      if (patch.shortcuts) this.shortcuts.updateMap(this.settings.shortcuts);
      this.adapter.applySettings(this.settings);
      this.capsule.updateSettings(this.settings);
      if (patch.language !== void 0) {
        this.i18n.setSetting(this.settings.language);
      }
      if (!silent) {
        this.syncUiSnapshot();
      }
      this.scheduleSave();
    }
    handleShortcut(action) {
      switch (action) {
        case "toggle":
          this.togglePlay();
          break;
        case "slower":
          this.setSpeed(stepSpeed(this.settings.speed, -1), true);
          break;
        case "faster":
          this.setSpeed(stepSpeed(this.settings.speed, 1), true);
          break;
        case "rewind":
          this.triggerRewind();
          break;
        case "peek":
          if (this.lightbox.isOpen()) {
            this.lightbox.close();
          } else if (this.hoveredPin) {
            this.openQuickPeek(this.hoveredPin);
          } else {
            this.toast.show(this.i18n.t("toastHoverFirst"));
          }
          break;
        case "stash": {
          const target = this.lightbox.isOpen() ? this.lightbox.getCurrentPin() : this.hoveredPin;
          if (target) {
            this.stashPin(target);
          } else {
            this.stashDrawer.toggle();
          }
          break;
        }
        case "zen": {
          const next = !this.settings.zenMode;
          this.patchSettings({ zenMode: next });
          this.toast.show(next ? this.i18n.t("toastZenOn") : this.i18n.t("toastZenOff"));
          break;
        }
        case "dark": {
          const next = !this.settings.darkCanvas;
          this.patchSettings({ darkCanvas: next });
          this.toast.show(next ? this.i18n.t("toastDarkOn") : this.i18n.t("toastDarkOff"));
          break;
        }
        case "gray": {
          const next = !this.settings.grayscale;
          this.patchSettings({ grayscale: next });
          this.toast.show(next ? this.i18n.t("toastGrayOn") : this.i18n.t("toastGrayOff"));
          break;
        }
        case "flip": {
          const next = !this.settings.flipHorizontal;
          this.patchSettings({ flipHorizontal: next });
          this.toast.show(next ? this.i18n.t("toastFlipOn") : this.i18n.t("toastFlipOff"));
          break;
        }
        case "lockHover": {
          const next = !this.settings.lockHover;
          this.patchSettings({ lockHover: next });
          this.toast.show(next ? this.i18n.t("toastLockOn") : this.i18n.t("toastLockOff"));
          break;
        }
      }
    }
    openQuickPeek(pin) {
      this.lightbox.open(pin, this.settings.grayscale, this.settings.flipHorizontal);
    }
    stashPin(pin) {
      const res = this.stash.add(pin);
      this.toast.show(
        res.added ? this.i18n.t("toastStashedCount", { count: this.stash.count() }) : this.i18n.t("toastAlreadyStashed")
      );
    }
    computeDesiredSpeed() {
      const guardRes = this.guard.getLastResult();
      return computeEffectiveTargetSpeed(
        this.settings.speed,
        this.state.canDrift(),
        guardRes.throttleFactor,
        this.sleepTimer.getFadeFactor(),
        guardRes.state
      );
    }
    handleEngineTick(now) {
      if (now - this.lastGuardEvalMs >= 240) {
        this.lastGuardEvalMs = now;
        this.evaluateLazyLoad(now);
      }
      this.cardOverlay.reposition();
      if (now - this.lastUiSyncMs >= 180) {
        this.lastUiSyncMs = now;
        this.syncUiSnapshot();
      }
    }
    handleHeartbeat() {
      const now = performance.now();
      const pageVisible = document.visibilityState === "visible";
      const activelyRunning = !this.state.isManuallyPaused() && pageVisible && !this.state.hasReason("timer_done");
      this.sleepTimer.tick(now, activelyRunning);
      if (this.state.canDrift()) {
        this.evaluateLazyLoad(now);
        if (this.computeDesiredSpeed() > 0) {
          this.engine.wake();
        }
      }
      this.syncUiSnapshot();
    }
    evaluateLazyLoad(now) {
      const snap = this.adapter.captureFeedSnapshot();
      const res = this.guard.evaluate(snap, now, this.settings.direction, this.state.canDrift());
      if (res.state === "ended" && !this.state.hasReason("reached_end")) {
        this.state.setReason("reached_end", true);
        this.toast.show(this.i18n.t("toastReachedEnd"));
      } else if (res.state !== "ended" && this.state.hasReason("reached_end")) {
        this.state.setReason("reached_end", false);
      }
    }
    syncWakeLock() {
      const shouldHold = !this.state.isManuallyPaused() && document.visibilityState === "visible" && !this.state.hasReason("timer_done") && !this.state.hasReason("reached_end");
      this.wakeLock.setDesired(shouldHold);
    }
    syncUiSnapshot() {
      this.capsule.updateSnapshot(this.getSnapshot());
    }
    scheduleSave() {
      if (this.saveTimer !== null) clearTimeout(this.saveTimer);
      this.saveTimer = setTimeout(() => {
        this.saveTimer = null;
        void this.storage.saveSettings(this.settings);
      }, 260);
    }
    bindGlobalEvents() {
      document.addEventListener("visibilitychange", () => {
        const hidden = document.visibilityState === "hidden";
        this.state.setReason("tab_hidden", hidden);
        this.syncWakeLock();
      });
      document.addEventListener("focusin", (e) => {
        if (isEditableElement(e.target)) {
          this.state.setReason("input_focus", true);
        }
      });
      document.addEventListener("focusout", () => {
        setTimeout(() => {
          if (!isEditableElement(document.activeElement)) {
            this.state.setReason("input_focus", false);
          }
        }, 20);
      });
      document.addEventListener(
        "pointermove",
        (e) => {
          if (e.pointerType !== "mouse") return;
          if (this.lightbox.isOpen()) return;
          if (e.target === this.hostEl) return;
          const pin = this.adapter.findPinAtEvent(e.target);
          if (pin) {
            const changed = pin.element !== this.hoveredPin?.element;
            this.hoveredPin = pin;
            if (changed) {
              this.cardOverlay.showForPin(pin);
            }
            this.state.notifyPinHoverStart();
          } else if (!this.cardOverlay.isHovering()) {
            if (this.hoveredPin) {
              this.hoveredPin = null;
              this.cardOverlay.hide();
            }
            this.state.notifyPinHoverEnd();
          }
        },
        { passive: true }
      );
      document.addEventListener("pointerleave", () => {
        if (!this.cardOverlay.isHovering()) {
          this.hoveredPin = null;
          this.cardOverlay.hide();
          this.state.notifyPinHoverEnd();
        }
      });
      window.addEventListener(
        "wheel",
        (e) => {
          if (this.lightbox.isOpen()) return;
          if (e.target === this.hostEl) return;
          this.state.notifyManualScroll();
        },
        { passive: true }
      );
      window.addEventListener(
        "scroll",
        () => {
          this.cardOverlay.reposition();
          if (this.engine.isRewinding()) return;
          if (!this.engine.isLikelyProgrammaticScroll()) {
            this.state.notifyManualScroll();
          }
        },
        { passive: true }
      );
      window.addEventListener(
        "pointerdown",
        (e) => {
          if (e.pointerType !== "touch") return;
          if (e.target === this.hostEl || this.lightbox.isOpen()) return;
          this.touchStartX = e.clientX;
          this.touchStartY = e.clientY;
          this.isTouchHolding = false;
          if (!this.settings.touchHoldEnabled || this.state.isManuallyPaused()) return;
          this.clearTouchTimer();
          this.touchHoldTimer = setTimeout(() => {
            this.isTouchHolding = true;
            this.state.notifyTouchHoldStart();
          }, 180);
        },
        { passive: true }
      );
      window.addEventListener(
        "pointermove",
        (e) => {
          if (e.pointerType !== "touch") return;
          const dist = Math.hypot(e.clientX - this.touchStartX, e.clientY - this.touchStartY);
          if (dist > 10) {
            this.clearTouchTimer();
            if (this.isTouchHolding) {
              this.isTouchHolding = false;
              this.state.notifyTouchHoldEnd(0);
            }
            this.state.notifyManualScroll();
          }
        },
        { passive: true }
      );
      const endTouch = (e) => {
        if (e.pointerType !== "touch") return;
        this.clearTouchTimer();
        if (this.isTouchHolding) {
          this.isTouchHolding = false;
          this.state.notifyTouchHoldEnd(380);
        }
      };
      window.addEventListener("pointerup", endTouch, { passive: true });
      window.addEventListener("pointercancel", endTouch, { passive: true });
      window.addEventListener("keydown", this.shortcuts.handleKeyDown, { capture: true });
      window.addEventListener("keypress", this.shortcuts.handleKeyPress, { capture: true });
    }
    clearTouchTimer() {
      if (this.touchHoldTimer !== null) {
        clearTimeout(this.touchHoldTimer);
        this.touchHoldTimer = null;
      }
    }
    bindExtensionMessaging() {
      const chromeApi = globalThis.chrome;
      chromeApi?.runtime?.onMessage?.addListener((msg, _sender, sendResponse) => {
        if (!msg?.type) return;
        if (msg.type === "PINDRIFT_GET_STATE") {
          sendResponse({
            snapshot: this.getSnapshot(),
            settings: this.settings,
            locale: this.i18n.getLocale()
          });
        } else if (msg.type === "PINDRIFT_TOGGLE") {
          this.togglePlay();
          sendResponse({ snapshot: this.getSnapshot(), locale: this.i18n.getLocale() });
        } else if (msg.type === "PINDRIFT_RESET_POS") {
          this.capsule.resetDockPosition();
          sendResponse({ ok: true });
        } else if (msg.type === "PINDRIFT_TOGGLE_ZEN") {
          this.handleShortcut("zen");
          sendResponse({ ok: true });
        } else if (msg.type === "PINDRIFT_TOGGLE_DARK") {
          this.handleShortcut("dark");
          sendResponse({ ok: true });
        }
      });
    }
    dispose() {
      if (this.heartbeatId !== null) clearInterval(this.heartbeatId);
      if (this.saveTimer !== null) clearTimeout(this.saveTimer);
      this.clearTouchTimer();
      window.removeEventListener("keydown", this.shortcuts.handleKeyDown, { capture: true });
      window.removeEventListener("keypress", this.shortcuts.handleKeyPress, { capture: true });
      this.engine.dispose();
      this.state.dispose();
      this.wakeLock.dispose();
      this.adapter.dispose();
      this.capsule.dispose();
      this.lightbox.dispose();
      this.pip.dispose();
      this.stashDrawer.dispose();
      this.cardOverlay.dispose();
      this.toast.dispose();
      this.hostEl.remove();
      delete window.__PINDRIFT_INSTANCE__;
    }
  };

  // src/platform/entry-userscript.ts
  function boot() {
    if (window.top !== window.self) return;
    void PinDriftApp.mount();
  }
  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", boot, { once: true });
  } else {
    boot();
  }
})();
