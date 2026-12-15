export type ResolvedLocale = 'en' | 'zh-CN' | 'zh-TW' | 'ja' | 'ko';
export type LocaleSetting = 'auto' | ResolvedLocale;

export const LOCALE_OPTIONS: { value: LocaleSetting; label: string }[] = [
  { value: 'auto', label: 'Auto (Browser)' },
  { value: 'en', label: 'English' },
  { value: 'zh-CN', label: '简体中文' },
  { value: 'zh-TW', label: '繁體中文' },
  { value: 'ja', label: '日本語' },
  { value: 'ko', label: '한국어' },
];

export interface I18nMessages {
  // Speed presets & descriptors
  speedUltraSlow: string;
  speedStroll: string;
  speedBrowse: string;
  speedSkim: string;

  // Status summaries
  statusPaused: string;
  statusTimerDone: string;
  statusReachedEnd: string;
  statusLightbox: string;
  statusModal: string;
  statusInput: string;
  statusHidden: string;
  statusTouchHold: string;
  statusHover: string;
  statusManualScroll: string;
  statusWaiting: string;
  statusSlowLoading: string;
  statusReversePrefix: string;
  statusMiniBuffering: string;
  statusMiniPausedTemp: string;
  statusMiniEnded: string;

  // Capsule controls
  playTitle: string;
  pauseTitle: string;
  expandEdgeTitle: string;
  expandPanelTitle: string;
  collapseMiniTitle: string;
  collapseEdgeTitle: string;
  dragHandleTitle: string;
  settingsTitle: string;
  openStashDirectTitle: string;
  chipRewind: string;
  chipRewindTitle: string;
  chipDirDown: string;
  chipDirUp: string;
  chipDirTitle: string;
  chipStash: string;
  chipStashTitle: string;

  // 8 Comfort tiles
  tileZen: string;
  tileZenTitle: string;
  tileDark: string;
  tileDarkTitle: string;
  tileClean: string;
  tileCleanTitle: string;
  tileLockHover: string;
  tileLockHoverTitle: string;
  tileGray: string;
  tileGrayTitle: string;
  tileFlip: string;
  tileFlipTitle: string;
  tileTimer: string;
  tileTimerTitle: string;
  tileCalmVideos: string;
  tileCalmVideosTitle: string;

  // Settings sections & rows
  secVisual: string;
  secRhythm: string;
  secShortcuts: string;
  secLanguage: string;
  setLanguage: string;
  setHidePromoted: string;
  setBrightness: string;
  setHoverDelay: string;
  setResumeDelay: string;
  setManualCooldown: string;
  setTouchHold: string;
  setWakeLock: string;
  setAutoResume: string;
  keyRecording: string;
  keyUnset: string;
  keyResetDefaults: string;
  spaceKeyName: string;

  // Shortcut labels
  scToggle: string;
  scSlower: string;
  scFaster: string;
  scRewind: string;
  scPeek: string;
  scStash: string;
  scZen: string;
  scDark: string;
  scGray: string;
  scFlip: string;
  scLockHover: string;

  // Card hover overlay
  overlayPeekTitle: string;
  overlayStashTitle: string;

  // Lightbox
  lbBadge: string;
  lbHdOriginal: string;
  lbHd736: string;
  lbCloseTitle: string;
  lbResetZoomTitle: string;
  lbGray: string;
  lbGrayTitle: string;
  lbFlip: string;
  lbFlipTitle: string;
  lbGridNone: string;
  lbGridThirds: string;
  lbGridGolden: string;
  lbGridCrosshair: string;
  lbGridTitle: string;
  lbPip: string;
  lbPipTitle: string;
  lbStash: string;
  lbStashed: string;
  lbStashTitle: string;
  lbOpenPin: string;
  lbOpenPinTitle: string;

  // PiP Corner window
  pipTitle: string;
  pipGrayTitle: string;
  pipFlipTitle: string;
  pipOpacityTitle: string;
  pipExpandTitle: string;
  pipCloseTitle: string;
  pipResizeTitle: string;

  // Stash drawer
  stashTitle: string;
  stashCloseTitle: string;
  stashEmptyHtml: string;
  stashCopyMd: string;
  stashCopyUrls: string;
  stashClearTitle: string;
  stashPinCornerTitle: string;
  stashOpenPinTitle: string;
  stashRemoveTitle: string;
  stashDefaultPinTitle: string;

  // Toasts
  toastStart: string;
  toastPause: string;
  toastSpeed: string;
  toastDirUp: string;
  toastDirDown: string;
  toastRewind: string;
  toastTimerOff: string;
  toastTimerSet: string;
  toastTimerDone: string;
  toastReachedEnd: string;
  toastTopReached: string;
  toastHoverFirst: string;
  toastZenOn: string;
  toastZenOff: string;
  toastDarkOn: string;
  toastDarkOff: string;
  toastGrayOn: string;
  toastGrayOff: string;
  toastFlipOn: string;
  toastFlipOff: string;
  toastLockOn: string;
  toastLockOff: string;
  toastStashedCount: string;
  toastStashedSingle: string;
  toastAlreadyStashed: string;
  toastPinnedCorner: string;
  toastCopiedMd: string;
  toastCopiedUrls: string;
  toastStashEmpty: string;
  toastStashCleared: string;
  toastShortcutSet: string;
  toastShortcutReset: string;
  toastLanguageChanged: string;
}

const EN: I18nMessages = {
  speedUltraSlow: 'Drift',
  speedStroll: 'Stroll',
  speedBrowse: 'Browse',
  speedSkim: 'Skim',

  statusPaused: 'Paused',
  statusTimerDone: 'Rest timer done',
  statusReachedEnd: 'End of feed',
  statusLightbox: 'Quick Peek',
  statusModal: 'Pin open',
  statusInput: 'Typing…',
  statusHidden: 'Tab hidden',
  statusTouchHold: 'Hold freeze',
  statusHover: 'Hover pause',
  statusManualScroll: 'Manual pause',
  statusWaiting: 'Waiting for images…',
  statusSlowLoading: 'Loading slow…',
  statusReversePrefix: 'Reverse',
  statusMiniBuffering: 'Loading…',
  statusMiniPausedTemp: 'Hold',
  statusMiniEnded: 'Done',

  playTitle: 'Start drifting (Space)',
  pauseTitle: 'Pause drifting (Space)',
  expandEdgeTitle: 'Show PinDrift controls',
  expandPanelTitle: 'Click to expand controls (drag to dock left/right)',
  collapseMiniTitle: 'Collapse to mini pill',
  collapseEdgeTitle: 'Tuck into edge handle',
  dragHandleTitle: 'Drag to dock left/right edge',
  settingsTitle: 'Settings & Shortcuts',
  openStashDirectTitle: 'Open Session Stash',
  chipRewind: 'Rewind',
  chipRewindTitle: 'Smoothly rewind 0.65 screen & pause 4s (R)',
  chipDirDown: 'Down',
  chipDirUp: 'Up',
  chipDirTitle: 'Toggle downward drift / upward rewind',
  chipStash: 'Stash',
  chipStashTitle: 'Open Session Stash (hover + S to save)',

  tileZen: 'Zen',
  tileZenTitle: 'Hide top search bar & sidebar (Z)',
  tileDark: 'Dark',
  tileDarkTitle: 'Ambient dark canvas, true image colors (D)',
  tileClean: 'Clean',
  tileCleanTitle: 'Hide card titles & clutter, pure imagery',
  tileLockHover: 'Lock',
  tileLockHoverTitle: 'Ignore mouse hover pause (L)',
  tileGray: 'Gray',
  tileGrayTitle: 'Value/grayscale study on images only (G)',
  tileFlip: 'Flip',
  tileFlipTitle: 'Horizontal mirror on images only (H)',
  tileTimer: 'Timer',
  tileTimerTitle: 'Sleep/rest fade-out timer (Off / 15 / 30 / 45 / 60m)',
  tileCalmVideos: 'Calm Vid',
  tileCalmVideosTitle: 'Mute & pause auto-playing feed videos',

  secVisual: 'Visual & Declutter',
  secRhythm: 'Rhythm & Gestures',
  secShortcuts: 'Shortcuts (Click to rebind)',
  secLanguage: 'Language',
  setLanguage: 'Interface Language',
  setHidePromoted: 'Hide promoted / ad pins',
  setBrightness: 'Soft bedtime brightness',
  setHoverDelay: 'Hover-pause intent delay',
  setResumeDelay: 'Hover-leave resume delay',
  setManualCooldown: 'Manual scroll cooldown',
  setTouchHold: 'Touch press-and-hold freeze',
  setWakeLock: 'Keep screen awake (Wake Lock)',
  setAutoResume: 'Auto-resume drift on page load',
  keyRecording: 'Press key…',
  keyUnset: 'None',
  keyResetDefaults: 'Reset default shortcuts',
  spaceKeyName: 'Space',

  scToggle: 'Play / Pause',
  scSlower: 'Slower',
  scFaster: 'Faster',
  scRewind: 'Quick Rewind',
  scPeek: 'Quick Peek HD',
  scStash: 'Save to Stash',
  scZen: 'Zen Split Mode',
  scDark: 'Dark Canvas',
  scGray: 'Grayscale',
  scFlip: 'Mirror Flip',
  scLockHover: 'Lock Hover',

  overlayPeekTitle: 'Quick Peek HD (Q)',
  overlayStashTitle: 'Save to Session Stash (S)',

  lbBadge: 'Quick Peek',
  lbHdOriginal: 'Original HD',
  lbHd736: 'HD 736x',
  lbCloseTitle: 'Close (Esc / Q)',
  lbResetZoomTitle: 'Reset zoom',
  lbGray: 'Gray',
  lbGrayTitle: 'Grayscale value study',
  lbFlip: 'Flip',
  lbFlipTitle: 'Horizontal flip',
  lbGridNone: 'Grid',
  lbGridThirds: 'Thirds',
  lbGridGolden: 'Golden',
  lbGridCrosshair: 'Crosshair',
  lbGridTitle: 'Cycle composition grid overlay',
  lbPip: 'Pin Corner',
  lbPipTitle: 'Pin as floating corner reference',
  lbStash: 'Stash',
  lbStashed: 'Stashed',
  lbStashTitle: 'Save to Session Stash',
  lbOpenPin: 'Open Pin',
  lbOpenPinTitle: 'Open original Pin in new tab',

  pipTitle: 'Mini Ref',
  pipGrayTitle: 'Grayscale',
  pipFlipTitle: 'Mirror flip',
  pipOpacityTitle: 'Cycle opacity',
  pipExpandTitle: 'Expand to Quick Peek',
  pipCloseTitle: 'Close floating ref',
  pipResizeTitle: 'Drag to resize',

  stashTitle: 'Session Stash',
  stashCloseTitle: 'Close stash drawer',
  stashEmptyHtml: 'No stashed references yet.<br>Hover any pin and press <b>S</b> or tap the star to collect without breaking flow.',
  stashCopyMd: 'Copy MD',
  stashCopyUrls: 'Copy URLs',
  stashClearTitle: 'Clear stash',
  stashPinCornerTitle: 'Pin to corner',
  stashOpenPinTitle: 'Open original Pin',
  stashRemoveTitle: 'Remove',
  stashDefaultPinTitle: 'Pinterest Reference',

  toastStart: 'Drifting · {label} {speed}px/s',
  toastPause: 'Paused',
  toastSpeed: 'Speed: {label} · {speed} px/s',
  toastDirUp: 'Switched to upward reverse drift',
  toastDirDown: 'Switched to downward drift',
  toastRewind: 'Rewound (paused for {sec}s)',
  toastTimerOff: 'Rest timer off',
  toastTimerSet: 'Rest timer: gentle stop in {min} min',
  toastTimerDone: 'Rest timer complete — take a quick eye break',
  toastReachedEnd: 'Reached the bottom of this feed',
  toastTopReached: 'Reached the top of the page',
  toastHoverFirst: 'Hover a pin image first to Quick Peek',
  toastZenOn: 'Zen Split Mode · ON (move mouse to top edge to peek search)',
  toastZenOff: 'Zen Split Mode · OFF',
  toastDarkOn: 'Ambient Dark Canvas · ON',
  toastDarkOff: 'Ambient Dark Canvas · OFF',
  toastGrayOn: 'Grayscale Study · ON',
  toastGrayOff: 'Grayscale Study · OFF',
  toastFlipOn: 'Horizontal Mirror · ON',
  toastFlipOff: 'Horizontal Mirror · OFF',
  toastLockOn: 'Hover Lock · ON (hover will not pause)',
  toastLockOff: 'Hover Lock · OFF (hover pauses drift)',
  toastStashedCount: 'Stashed ({count} total)',
  toastStashedSingle: 'Saved to Session Stash',
  toastAlreadyStashed: 'Already in Session Stash',
  toastPinnedCorner: 'Pinned to corner as floating reference',
  toastCopiedMd: 'Copied Markdown list',
  toastCopiedUrls: 'Copied all URLs',
  toastStashEmpty: 'Stash is empty',
  toastStashCleared: 'Cleared Session Stash',
  toastShortcutSet: 'Shortcut set to {key}',
  toastShortcutReset: 'Shortcuts reset to defaults',
  toastLanguageChanged: 'Language switched to {lang}',
};

const ZH_CN: I18nMessages = {
  speedUltraSlow: '极慢',
  speedStroll: '漫步',
  speedBrowse: '浏览',
  speedSkim: '速览',

  statusPaused: '已暂停',
  statusTimerDone: '定时护眼已停',
  statusReachedEnd: '已到底部',
  statusLightbox: '大图预览中',
  statusModal: '查看详情暂停',
  statusInput: '输入暂停中',
  statusHidden: '后台暂停',
  statusTouchHold: '按住定格中',
  statusHover: '悬停暂停',
  statusManualScroll: '手动接管冷却',
  statusWaiting: '等待图片加载…',
  statusSlowLoading: '缓行等图中…',
  statusReversePrefix: '倒带',
  statusMiniBuffering: '等图中…',
  statusMiniPausedTemp: '暂定',
  statusMiniEnded: '已停',

  playTitle: '开始慢滚 (空格)',
  pauseTitle: '暂停慢滚 (空格)',
  expandEdgeTitle: '展开 PinDrift 控制条',
  expandPanelTitle: '点击展开完整控制面板（可拖拽停靠左右边缘）',
  collapseMiniTitle: '折叠为迷你胶囊',
  collapseEdgeTitle: '收折为侧边隐身条',
  dragHandleTitle: '按住拖拽到屏幕左/右边缘',
  settingsTitle: '高级设置与自定义快捷键',
  openStashDirectTitle: '点击直接打开灵感暂存篮',
  chipRewind: '回看',
  chipRewindTitle: '平滑向上回退 0.65 屏并暂停 4 秒 (R)',
  chipDirDown: '向下',
  chipDirUp: '倒带中',
  chipDirTitle: '切换向下漫步 / 向上倒带',
  chipStash: '灵感篮',
  chipStashTitle: '打开灵感暂存篮（悬停按 S 收藏）',

  tileZen: '纯净屏',
  tileZenTitle: '收起顶部搜索栏与侧边栏 (Z)',
  tileDark: '暗色底',
  tileDarkTitle: '暗色画廊背景，图片原色不变 (D)',
  tileClean: '去杂字',
  tileCleanTitle: '隐藏图下标题与作者，仅留纯图',
  tileLockHover: '防误停',
  tileLockHoverTitle: '锁定慢滚，忽略鼠标悬停暂停 (L)',
  tileGray: '灰度',
  tileGrayTitle: '素描明度参考，仅作用于图片 (G)',
  tileFlip: '镜像',
  tileFlipTitle: '水平翻转构图参考，文字不翻 (H)',
  tileTimer: '护眼定时',
  tileTimerTitle: '定时渐停护眼（点击循环：关 / 15 / 30 / 45 / 60 分钟）',
  tileCalmVideos: '静视频',
  tileCalmVideosTitle: '静音并暂停自动播放的干扰视频',

  secVisual: '视觉与净化',
  secRhythm: '节奏与手势',
  secShortcuts: '自定义快捷键 (点击录制)',
  secLanguage: '语言 / Language',
  setLanguage: '界面语言',
  setHidePromoted: '过滤推广广告卡片',
  setBrightness: '睡前柔和亮度',
  setHoverDelay: '悬停触发防误触延迟',
  setResumeDelay: '移开后平滑恢复延迟',
  setManualCooldown: '手动滑动后冷却时间',
  setTouchHold: '触屏按住画面临时定格',
  setWakeLock: '慢滚期间防息屏 (Wake Lock)',
  setAutoResume: '打开页面自动恢复上次滚动',
  keyRecording: '请按键…',
  keyUnset: '未设',
  keyResetDefaults: '恢复默认快捷键',
  spaceKeyName: '空格',

  scToggle: '启停滚动',
  scSlower: '减速',
  scFaster: '加速',
  scRewind: '回看一步',
  scPeek: '原地高清预览',
  scStash: '收入灵感篮',
  scZen: '纯净分屏',
  scDark: '暗色画廊',
  scGray: '素描灰度',
  scFlip: '水平镜像',
  scLockHover: '防误停锁定',

  overlayPeekTitle: '原地高清预览 (Q)',
  overlayStashTitle: '收入灵感暂存篮 (S)',

  lbBadge: '原地预览',
  lbHdOriginal: '原图 HD',
  lbHd736: '高清 736x',
  lbCloseTitle: '关闭 (Esc / Q)',
  lbResetZoomTitle: '重置缩放',
  lbGray: '灰度',
  lbGrayTitle: '素描灰度',
  lbFlip: '镜像',
  lbFlipTitle: '水平翻转',
  lbGridNone: '构图线',
  lbGridThirds: '三分法',
  lbGridGolden: '黄金比',
  lbGridCrosshair: '中心十字',
  lbGridTitle: '切换构图辅助线',
  lbPip: '钉在角落',
  lbPipTitle: '作为独立参考浮窗钉在角落',
  lbStash: '灵感篮',
  lbStashed: '已暂存',
  lbStashTitle: '收入本次会话灵感篮',
  lbOpenPin: '原 Pin',
  lbOpenPinTitle: '在新标签页打开原 Pin 收藏',

  pipTitle: '参考浮窗',
  pipGrayTitle: '灰度',
  pipFlipTitle: '水平翻转',
  pipOpacityTitle: '切换透明度',
  pipExpandTitle: '放大预览',
  pipCloseTitle: '关闭浮窗',
  pipResizeTitle: '拖拽调整大小',

  stashTitle: '灵感暂存篮',
  stashCloseTitle: '关闭灵感篮',
  stashEmptyHtml: '还没有暂存参考图<br>悬停图片按 <b>S</b> 或点星标<br>即可不打断心流随时收录',
  stashCopyMd: '复制 Markdown',
  stashCopyUrls: '复制链接',
  stashClearTitle: '清空灵感篮',
  stashPinCornerTitle: '钉在角落',
  stashOpenPinTitle: '打开原 Pin',
  stashRemoveTitle: '移出',
  stashDefaultPinTitle: 'Pinterest 参考图',

  toastStart: '开始慢滚 · {label} {speed}px/s',
  toastPause: '已暂停慢滚',
  toastSpeed: '速度：{label} · {speed} px/s',
  toastDirUp: '切换为向上倒带慢滚',
  toastDirDown: '切换为向下漫步慢滚',
  toastRewind: '回看上一段（暂停 {sec} 秒）',
  toastTimerOff: '护眼定时已关闭',
  toastTimerSet: '护眼定时：{min} 分钟后温柔渐停',
  toastTimerDone: '定时护眼时间到，已温柔暂停 — 休息一下眼睛吧',
  toastReachedEnd: '已到达当前信息流底部',
  toastTopReached: '已回到页面顶部',
  toastHoverFirst: '请先将鼠标移到某张图片上再按预览键',
  toastZenOn: '纯净分屏 · 开（鼠标贴顶可呼出搜索栏）',
  toastZenOff: '纯净分屏 · 关',
  toastDarkOn: '暗色画廊背景 · 开',
  toastDarkOff: '暗色画廊背景 · 关',
  toastGrayOn: '素描灰度参考 · 开',
  toastGrayOff: '素描灰度参考 · 关',
  toastFlipOn: '水平镜像翻转 · 开',
  toastFlipOff: '水平镜像翻转 · 关',
  toastLockOn: '防误停锁定 · 开（悬停不暂停）',
  toastLockOff: '防误停锁定 · 关（悬停自动暂停）',
  toastStashedCount: '已收入灵感篮（共 {count} 张）',
  toastStashedSingle: '已收入灵感篮',
  toastAlreadyStashed: '已在灵感篮中',
  toastPinnedCorner: '已钉在角落作为参考浮窗',
  toastCopiedMd: '已复制 Markdown 清单',
  toastCopiedUrls: '已复制全部链接',
  toastStashEmpty: '灵感篮为空',
  toastStashCleared: '已清空灵感篮',
  toastShortcutSet: '快捷键已设为 {key}',
  toastShortcutReset: '已恢复默认快捷键',
  toastLanguageChanged: '界面语言已切换为 {lang}',
};

const ZH_TW: I18nMessages = {
  speedUltraSlow: '極慢',
  speedStroll: '漫步',
  speedBrowse: '瀏覽',
  speedSkim: '速覽',

  statusPaused: '已暫停',
  statusTimerDone: '定時護眼已停',
  statusReachedEnd: '已到底部',
  statusLightbox: '大圖預覽中',
  statusModal: '檢視詳情暫停',
  statusInput: '輸入暫停中',
  statusHidden: '背景暫停',
  statusTouchHold: '按住定格中',
  statusHover: '懸停暫停',
  statusManualScroll: '手動接管冷卻',
  statusWaiting: '等待圖片載入…',
  statusSlowLoading: '緩行等圖中…',
  statusReversePrefix: '倒帶',
  statusMiniBuffering: '等圖中…',
  statusMiniPausedTemp: '暫定',
  statusMiniEnded: '已停',

  playTitle: '開始慢滾 (空白鍵)',
  pauseTitle: '暫停慢滾 (空白鍵)',
  expandEdgeTitle: '展開 PinDrift 控制列',
  expandPanelTitle: '點擊展開完整控制面板（可拖曳停靠左右邊緣）',
  collapseMiniTitle: '收合為迷你膠囊',
  collapseEdgeTitle: '收折為側邊隱身條',
  dragHandleTitle: '按住拖曳至螢幕左/右邊緣',
  settingsTitle: '進階設定與自訂快捷鍵',
  openStashDirectTitle: '點擊開啟靈感暫存籃',
  chipRewind: '回看',
  chipRewindTitle: '平滑向上回退 0.65 屏並暫停 4 秒 (R)',
  chipDirDown: '向下',
  chipDirUp: '倒帶中',
  chipDirTitle: '切換向下漫步 / 向上倒帶',
  chipStash: '靈感籃',
  chipStashTitle: '開啟靈感暫存籃（懸停按 S 收藏）',

  tileZen: '純淨屏',
  tileZenTitle: '隱藏頂部搜尋列與側邊欄 (Z)',
  tileDark: '暗色底',
  tileDarkTitle: '暗色畫廊背景，圖片原色不變 (D)',
  tileClean: '去雜字',
  tileCleanTitle: '隱藏圖下標題與作者，僅留純圖',
  tileLockHover: '防誤停',
  tileLockHoverTitle: '鎖定慢滾，忽略滑鼠懸停暫停 (L)',
  tileGray: '灰階',
  tileGrayTitle: '素描明度參考，僅作用於圖片 (G)',
  tileFlip: '鏡像',
  tileFlipTitle: '水平翻轉構圖參考，文字不翻 (H)',
  tileTimer: '護眼定時',
  tileTimerTitle: '定時漸停護眼（點擊循環：關 / 15 / 30 / 45 / 60 分鐘）',
  tileCalmVideos: '靜影片',
  tileCalmVideosTitle: '靜音並暫停自動播放的干擾影片',

  secVisual: '視覺與淨化',
  secRhythm: '節奏與手勢',
  secShortcuts: '自訂快捷鍵 (點擊錄製)',
  secLanguage: '語言 / Language',
  setLanguage: '介面語言',
  setHidePromoted: '過濾推廣廣告卡片',
  setBrightness: '睡前柔和亮度',
  setHoverDelay: '懸停觸發防誤觸延遲',
  setResumeDelay: '移開後平滑恢復延遲',
  setManualCooldown: '手動滑動後冷卻時間',
  setTouchHold: '觸控按住畫面臨時定格',
  setWakeLock: '慢滾期間防熄屏 (Wake Lock)',
  setAutoResume: '開啟頁面自動恢復上次滾動',
  keyRecording: '請按鍵…',
  keyUnset: '未設',
  keyResetDefaults: '恢復預設快捷鍵',
  spaceKeyName: '空白鍵',

  scToggle: '啟停滾動',
  scSlower: '減速',
  scFaster: '加速',
  scRewind: '回看一步',
  scPeek: '原地高清預覽',
  scStash: '收入靈感籃',
  scZen: '純淨分屏',
  scDark: '暗色畫廊',
  scGray: '素描灰階',
  scFlip: '水平鏡像',
  scLockHover: '防誤停鎖定',

  overlayPeekTitle: '原地高清預覽 (Q)',
  overlayStashTitle: '收入靈感暫存籃 (S)',

  lbBadge: '原地預覽',
  lbHdOriginal: '原圖 HD',
  lbHd736: '高清 736x',
  lbCloseTitle: '關閉 (Esc / Q)',
  lbResetZoomTitle: '重設縮放',
  lbGray: '灰階',
  lbGrayTitle: '素描灰階',
  lbFlip: '鏡像',
  lbFlipTitle: '水平翻轉',
  lbGridNone: '構圖線',
  lbGridThirds: '三分法',
  lbGridGolden: '黃金比',
  lbGridCrosshair: '中心十字',
  lbGridTitle: '切換構圖輔助線',
  lbPip: '釘在角落',
  lbPipTitle: '作為獨立參考浮窗釘在角落',
  lbStash: '靈感籃',
  lbStashed: '已暫存',
  lbStashTitle: '收入本次工作階段靈感籃',
  lbOpenPin: '原 Pin',
  lbOpenPinTitle: '在新分頁開啟原 Pin 收藏',

  pipTitle: '參考浮窗',
  pipGrayTitle: '灰階',
  pipFlipTitle: '水平翻轉',
  pipOpacityTitle: '切換透明度',
  pipExpandTitle: '放大預覽',
  pipCloseTitle: '關閉浮窗',
  pipResizeTitle: '拖曳調整大小',

  stashTitle: '靈感暫存籃',
  stashCloseTitle: '關閉靈感籃',
  stashEmptyHtml: '還沒有暫存參考圖<br>懸停圖片按 <b>S</b> 或點星號<br>即可不打斷心流隨時收錄',
  stashCopyMd: '複製 Markdown',
  stashCopyUrls: '複製連結',
  stashClearTitle: '清空靈感籃',
  stashPinCornerTitle: '釘在角落',
  stashOpenPinTitle: '開啟原 Pin',
  stashRemoveTitle: '移出',
  stashDefaultPinTitle: 'Pinterest 參考圖',

  toastStart: '開始慢滾 · {label} {speed}px/s',
  toastPause: '已暫停慢滾',
  toastSpeed: '速度：{label} · {speed} px/s',
  toastDirUp: '切換為向上倒帶慢滾',
  toastDirDown: '切換為向下漫步慢滾',
  toastRewind: '回看上一段（暫停 {sec} 秒）',
  toastTimerOff: '護眼定時已關閉',
  toastTimerSet: '護眼定時：{min} 分鐘後溫柔漸停',
  toastTimerDone: '定時護眼時間到，已溫柔暫停 — 休息一下眼睛吧',
  toastReachedEnd: '已到達目前資訊流底部',
  toastTopReached: '已回到頁面頂部',
  toastHoverFirst: '請先將滑鼠移到某張圖片上再按預覽鍵',
  toastZenOn: '純淨分屏 · 開（滑鼠貼頂可呼出搜尋列）',
  toastZenOff: '純淨分屏 · 關',
  toastDarkOn: '暗色畫廊背景 · 開',
  toastDarkOff: '暗色畫廊背景 · 關',
  toastGrayOn: '素描灰階參考 · 開',
  toastGrayOff: '素描灰階參考 · 關',
  toastFlipOn: '水平鏡像翻轉 · 開',
  toastFlipOff: '水平鏡像翻轉 · 關',
  toastLockOn: '防誤停鎖定 · 開（懸停不暫停）',
  toastLockOff: '防誤停鎖定 · 關（懸停自動暫停）',
  toastStashedCount: '已收入靈感籃（共 {count} 張）',
  toastStashedSingle: '已收入靈感籃',
  toastAlreadyStashed: '已在靈感籃中',
  toastPinnedCorner: '已釘在角落作為參考浮窗',
  toastCopiedMd: '已複製 Markdown 清單',
  toastCopiedUrls: '已複製全部連結',
  toastStashEmpty: '靈感籃為空',
  toastStashCleared: '已清空靈感籃',
  toastShortcutSet: '快捷鍵已設為 {key}',
  toastShortcutReset: '已恢復預設快捷鍵',
  toastLanguageChanged: '介面語言已切換為 {lang}',
};

const JA: I18nMessages = {
  speedUltraSlow: '極低速',
  speedStroll: 'ゆったり',
  speedBrowse: '標準',
  speedSkim: '速見',

  statusPaused: '一時停止',
  statusTimerDone: 'タイマー終了',
  statusReachedEnd: '最下部に到達',
  statusLightbox: 'プレビュー中',
  statusModal: '詳細表示中',
  statusInput: '入力中は停止',
  statusHidden: '非表示で停止',
  statusTouchHold: '長押し停止中',
  statusHover: 'ホバー停止',
  statusManualScroll: '手動操作待機',
  statusWaiting: '画像読込待ち…',
  statusSlowLoading: '読込減速中…',
  statusReversePrefix: '逆戻し',
  statusMiniBuffering: '読込中…',
  statusMiniPausedTemp: '待機',
  statusMiniEnded: '完了',

  playTitle: '自動スクロール開始 (Space)',
  pauseTitle: '一時停止 (Space)',
  expandEdgeTitle: 'PinDrift パネルを開く',
  expandPanelTitle: 'クリックで展開（ドラッグで左右端に固定）',
  collapseMiniTitle: 'ミニカプセルに折りたたむ',
  collapseEdgeTitle: '画面端にスリム収納',
  dragHandleTitle: 'ドラッグで左右端へ移動',
  settingsTitle: '詳細設定・ショートカット',
  openStashDirectTitle: '一時保存トレイを開く',
  chipRewind: '少し戻す',
  chipRewindTitle: '0.65画面ぶん滑らかに戻して4秒停止 (R)',
  chipDirDown: '下方向',
  chipDirUp: '逆戻し',
  chipDirTitle: '下スクロール / 上逆戻し切替',
  chipStash: '保存箱',
  chipStashTitle: '一時保存トレイを開く (ホバー+S)',

  tileZen: '集中表示',
  tileZenTitle: '検索バーとサイドバーを隠す (Z)',
  tileDark: 'ダーク',
  tileDarkTitle: '目に優しい暗色背景・画像の色は維持 (D)',
  tileClean: '純画像',
  tileCleanTitle: 'タイトルや文字情報を隠して画像のみ表示',
  tileLockHover: '誤停止防止',
  tileLockHoverTitle: 'マウスホバーでの自動停止を無効化 (L)',
  tileGray: '白黒',
  tileGrayTitle: '明度確認用グレースケール・画像のみ (G)',
  tileFlip: '左右反転',
  tileFlipTitle: '構図確認用ミラー反転・文字は反転しない (H)',
  tileTimer: 'タイマー',
  tileTimerTitle: '休憩フェードアウト (OFF/15/30/45/60分)',
  tileCalmVideos: '動画静音',
  tileCalmVideosTitle: '自動再生動画をミュート＆停止',

  secVisual: '表示・ノイズ除去',
  secRhythm: 'スクロール・操作',
  secShortcuts: 'ショートカット (クリックで変更)',
  secLanguage: '言語 / Language',
  setLanguage: '表示言語',
  setHidePromoted: 'プロモーション広告を非表示',
  setBrightness: '夜間ソフト明るさ',
  setHoverDelay: 'ホバー停止までの遅延',
  setResumeDelay: 'ホバー解除後の再開遅延',
  setManualCooldown: '手動スクロール後の待機時間',
  setTouchHold: 'タッチ長押しで一時停止',
  setWakeLock: 'スクロール中のスリープ防止',
  setAutoResume: 'ページ読み込み時に自動再開',
  keyRecording: 'キーを押す…',
  keyUnset: '未設定',
  keyResetDefaults: 'デフォルトに戻す',
  spaceKeyName: 'Space',

  scToggle: '開始 / 停止',
  scSlower: '減速',
  scFaster: '加速',
  scRewind: '少し戻す',
  scPeek: '高画質プレビュー',
  scStash: '保存箱に追加',
  scZen: '集中表示',
  scDark: 'ダーク背景',
  scGray: 'グレースケール',
  scFlip: '左右反転',
  scLockHover: 'ホバー停止ロック',

  overlayPeekTitle: 'その場で高画質プレビュー (Q)',
  overlayStashTitle: '一時保存トレイに追加 (S)',

  lbBadge: 'クイック表示',
  lbHdOriginal: '原寸 HD',
  lbHd736: '高画質 736x',
  lbCloseTitle: '閉じる (Esc / Q)',
  lbResetZoomTitle: '倍率リセット',
  lbGray: '白黒',
  lbGrayTitle: 'グレースケール表示',
  lbFlip: '反転',
  lbFlipTitle: '左右反転',
  lbGridNone: '構図線',
  lbGridThirds: '三分割',
  lbGridGolden: '黄金比',
  lbGridCrosshair: '中心線',
  lbGridTitle: '構図ガイド線を切替',
  lbPip: '隅に固定',
  lbPipTitle: '角にミニ資料ウィンドウとして固定',
  lbStash: '保存箱',
  lbStashed: '保存済',
  lbStashTitle: '一時保存トレイに追加',
  lbOpenPin: '元Pin',
  lbOpenPinTitle: '新しいタブで元のピンを開く',

  pipTitle: '資料小窓',
  pipGrayTitle: '白黒',
  pipFlipTitle: '左右反転',
  pipOpacityTitle: '透過度を切替',
  pipExpandTitle: '拡大表示',
  pipCloseTitle: '閉じる',
  pipResizeTitle: 'ドラッグでサイズ変更',

  stashTitle: '一時保存トレイ',
  stashCloseTitle: '閉じる',
  stashEmptyHtml: '保存した資料はまだありません<br>画像にカーソルを合わせて <b>S</b> または★で<br>閲覧を止めずに集められます',
  stashCopyMd: 'MD コピー',
  stashCopyUrls: 'URL コピー',
  stashClearTitle: 'すべてクリア',
  stashPinCornerTitle: '隅に固定',
  stashOpenPinTitle: '元のピンを開く',
  stashRemoveTitle: '削除',
  stashDefaultPinTitle: 'Pinterest 資料',

  toastStart: 'スクロール開始 · {label} {speed}px/s',
  toastPause: '一時停止しました',
  toastSpeed: '速度：{label} · {speed} px/s',
  toastDirUp: '上方向（逆戻し）に切替',
  toastDirDown: '下方向に切替',
  toastRewind: '少し戻しました（{sec}秒停止）',
  toastTimerOff: '休憩タイマー OFF',
  toastTimerSet: '休憩タイマー：{min}分後にゆっくり停止',
  toastTimerDone: 'タイマー終了 — 目を少し休めましょう',
  toastReachedEnd: 'フィードの最下部に到達しました',
  toastTopReached: 'ページの先頭に戻りました',
  toastHoverFirst: '画像の上にカーソルを置いてから押してください',
  toastZenOn: '集中表示 ON（画面上端へマウスを動かすと検索バー表示）',
  toastZenOff: '集中表示 OFF',
  toastDarkOn: 'ダーク背景 ON',
  toastDarkOff: 'ダーク背景 OFF',
  toastGrayOn: 'グレースケール ON',
  toastGrayOff: 'グレースケール OFF',
  toastFlipOn: '左右反転 ON',
  toastFlipOff: '左右反転 OFF',
  toastLockOn: 'ホバー停止ロック ON',
  toastLockOff: 'ホバー停止ロック OFF',
  toastStashedCount: '保存箱に追加しました（計 {count} 件）',
  toastStashedSingle: '保存箱に追加しました',
  toastAlreadyStashed: 'すでに保存箱にあります',
  toastPinnedCorner: '角にミニ資料として固定しました',
  toastCopiedMd: 'Markdown リストをコピーしました',
  toastCopiedUrls: 'URL 一覧をコピーしました',
  toastStashEmpty: '保存箱は空です',
  toastStashCleared: '保存箱を空にしました',
  toastShortcutSet: 'ショートカットを {key} に設定しました',
  toastShortcutReset: 'ショートカットを初期化しました',
  toastLanguageChanged: '言語を {lang} に変更しました',
};

const KO: I18nMessages = {
  speedUltraSlow: '초저속',
  speedStroll: '산책',
  speedBrowse: '보통',
  speedSkim: '빠르게',

  statusPaused: '일시정지',
  statusTimerDone: '휴식 타이머 종료',
  statusReachedEnd: '피드 끝 도달',
  statusLightbox: '확대 미리보기',
  statusModal: '핀 상세 열림',
  statusInput: '입력 중 일시정지',
  statusHidden: '백그라운드 정지',
  statusTouchHold: '길게 눌러 정지',
  statusHover: '호버 일시정지',
  statusManualScroll: '수동 조작 대기',
  statusWaiting: '이미지 로딩 대기…',
  statusSlowLoading: '로딩 감속 중…',
  statusReversePrefix: '역방향',
  statusMiniBuffering: '로딩중…',
  statusMiniPausedTemp: '대기',
  statusMiniEnded: '완료',

  playTitle: '자동 스크롤 시작 (Space)',
  pauseTitle: '일시정지 (Space)',
  expandEdgeTitle: 'PinDrift 패널 열기',
  expandPanelTitle: '클릭하여 펼치기 (드래그해 좌/우 고정)',
  collapseMiniTitle: '미니 캡슐로 접기',
  collapseEdgeTitle: '화면 가장자리로 숨기기',
  dragHandleTitle: '드래그하여 좌/우 가장자리에 고정',
  settingsTitle: '설정 및 단축키',
  openStashDirectTitle: '임시 보관함 열기',
  chipRewind: '되감기',
  chipRewindTitle: '0.65화면 위로 부드럽게 되감고 4초 정지 (R)',
  chipDirDown: '아래로',
  chipDirUp: '역방향',
  chipDirTitle: '아래로 / 위로 방향 전환',
  chipStash: '보관함',
  chipStashTitle: '임시 보관함 열기 (호버 + S로 저장)',

  tileZen: '집중모드',
  tileZenTitle: '상단 검색바와 사이드바 숨기기 (Z)',
  tileDark: '다크배경',
  tileDarkTitle: '어두운 배경, 이미지 원색 유지 (D)',
  tileClean: '순수뷰',
  tileCleanTitle: '카드 제목과 불필요한 요소 숨기기',
  tileLockHover: '오작동잠금',
  tileLockHoverTitle: '마우스 호버 자동 정지 무시 (L)',
  tileGray: '흑백',
  tileGrayTitle: '명도 확인용 흑백 필터 · 이미지만 적용 (G)',
  tileFlip: '좌우반전',
  tileFlipTitle: '구도 확인용 좌우 반전 · 글자 유지 (H)',
  tileTimer: '타이머',
  tileTimerTitle: '눈 휴식 자동 정지 (꺼짐/15/30/45/60분)',
  tileCalmVideos: '영상정지',
  tileCalmVideosTitle: '자동 재생 피드 영상 음소거 및 정지',

  secVisual: '화면 및 정리',
  secRhythm: '리듬 및 제스처',
  secShortcuts: '단축키 설정 (클릭 후 입력)',
  secLanguage: '언어 / Language',
  setLanguage: '인터페이스 언어',
  setHidePromoted: '광고 / 프로모션 핀 숨기기',
  setBrightness: '취침용 부드러운 밝기',
  setHoverDelay: '호버 정지 반응 지연',
  setResumeDelay: '호버 해제 후 재개 지연',
  setManualCooldown: '수동 스크롤 후 대기 시간',
  setTouchHold: '터치 길게 눌러 일시정지',
  setWakeLock: '스크롤 중 화면 꺼짐 방지',
  setAutoResume: '페이지 로드 시 이전 스크롤 재개',
  keyRecording: '키 입력…',
  keyUnset: '없음',
  keyResetDefaults: '기본 단축키 복원',
  spaceKeyName: 'Space',

  scToggle: '재생 / 정지',
  scSlower: '속도 줄이기',
  scFaster: '속도 높이기',
  scRewind: '한 단계 되감기',
  scPeek: '고화질 미리보기',
  scStash: '보관함에 저장',
  scZen: '집중 분할 모드',
  scDark: '다크 갤러리',
  scGray: '흑백 명도 보기',
  scFlip: '좌우 반전',
  scLockHover: '호버 정지 잠금',

  overlayPeekTitle: '제자리 고화질 미리보기 (Q)',
  overlayStashTitle: '임시 보관함에 담기 (S)',

  lbBadge: '빠른 보기',
  lbHdOriginal: '원본 HD',
  lbHd736: '고화질 736x',
  lbCloseTitle: '닫기 (Esc / Q)',
  lbResetZoomTitle: '배율 초기화',
  lbGray: '흑백',
  lbGrayTitle: '흑백 명도 보기',
  lbFlip: '반전',
  lbFlipTitle: '좌우 반전',
  lbGridNone: '구도선',
  lbGridThirds: '삼분할',
  lbGridGolden: '황금비',
  lbGridCrosshair: '십자선',
  lbGridTitle: '구도 가이드 전환',
  lbPip: '모서리 고정',
  lbPipTitle: '모서리에 미니 레퍼런스 창 고정',
  lbStash: '보관함',
  lbStashed: '보관됨',
  lbStashTitle: '임시 보관함에 저장',
  lbOpenPin: '원본 핀',
  lbOpenPinTitle: '새 탭에서 원본 핀 열기',

  pipTitle: '미니 레퍼런스',
  pipGrayTitle: '흑백',
  pipFlipTitle: '좌우 반전',
  pipOpacityTitle: '투명도 전환',
  pipExpandTitle: '크게 보기',
  pipCloseTitle: '닫기',
  pipResizeTitle: '드래그하여 크기 조절',

  stashTitle: '임시 보관함',
  stashCloseTitle: '닫기',
  stashEmptyHtml: '아직 저장된 레퍼런스가 없습니다.<br>이미지에 마우스를 올리고 <b>S</b> 또는 ★을 눌러<br>흐름을 끊지 않고 수집하세요.',
  stashCopyMd: 'MD 복사',
  stashCopyUrls: 'URL 복사',
  stashClearTitle: '모두 비우기',
  stashPinCornerTitle: '모서리에 고정',
  stashOpenPinTitle: '원본 핀 열기',
  stashRemoveTitle: '삭제',
  stashDefaultPinTitle: 'Pinterest 레퍼런스',

  toastStart: '스크롤 시작 · {label} {speed}px/s',
  toastPause: '일시정지됨',
  toastSpeed: '속도: {label} · {speed} px/s',
  toastDirUp: '위쪽 역방향 스크롤로 전환',
  toastDirDown: '아래쪽 스크롤로 전환',
  toastRewind: '이전 구간으로 되감기 ({sec}초 정지)',
  toastTimerOff: '휴식 타이머 꺼짐',
  toastTimerSet: '휴식 타이머: {min}분 후 부드럽게 정지',
  toastTimerDone: '타이머 종료 — 잠시 눈을 쉬어 주세요',
  toastReachedEnd: '피드 맨 아래에 도달했습니다',
  toastTopReached: '페이지 맨 위로 돌아왔습니다',
  toastHoverFirst: '이미지 위에 마우스를 올린 뒤 눌러주세요',
  toastZenOn: '집중 모드 켜짐 (상단 가장자리에 마우스를 대면 검색바 표시)',
  toastZenOff: '집중 모드 꺼짐',
  toastDarkOn: '다크 갤러리 배경 켜짐',
  toastDarkOff: '다크 갤러리 배경 꺼짐',
  toastGrayOn: '흑백 명도 참고 켜짐',
  toastGrayOff: '흑백 명도 참고 꺼짐',
  toastFlipOn: '좌우 반전 켜짐',
  toastFlipOff: '좌우 반전 꺼짐',
  toastLockOn: '호버 정지 잠금 켜짐',
  toastLockOff: '호버 정지 잠금 꺼짐',
  toastStashedCount: '보관함에 담김 (총 {count}개)',
  toastStashedSingle: '임시 보관함에 담았습니다',
  toastAlreadyStashed: '이미 보관함에 있습니다',
  toastPinnedCorner: '모서리에 미니 레퍼런스로 고정됨',
  toastCopiedMd: 'Markdown 목록 복사됨',
  toastCopiedUrls: '전체 링크 복사됨',
  toastStashEmpty: '보관함이 비어 있습니다',
  toastStashCleared: '보관함을 비웠습니다',
  toastShortcutSet: '단축키가 {key}(으)로 설정됨',
  toastShortcutReset: '기본 단축키로 복원됨',
  toastLanguageChanged: '언어가 {lang}(으)로 변경됨',
};

export const DICTIONARIES: Record<ResolvedLocale, I18nMessages> = {
  en: EN,
  'zh-CN': ZH_CN,
  'zh-TW': ZH_TW,
  ja: JA,
  ko: KO,
};

export function resolveLocale(setting: LocaleSetting, browserLang?: string): ResolvedLocale {
  if (setting !== 'auto' && setting in DICTIONARIES) {
    return setting;
  }
  const raw = (browserLang ?? (typeof navigator !== 'undefined' ? navigator.language : 'en') ?? 'en')
    .toLowerCase()
    .trim();

  if (
    raw.startsWith('zh-tw') ||
    raw.startsWith('zh-hk') ||
    raw.startsWith('zh-mo') ||
    raw.includes('hant')
  ) {
    return 'zh-TW';
  }
  if (raw.startsWith('zh')) return 'zh-CN';
  if (raw.startsWith('ja')) return 'ja';
  if (raw.startsWith('ko')) return 'ko';
  return 'en';
}

export class I18n {
  private locale: ResolvedLocale;
  private listeners = new Set<() => void>();

  constructor(setting: LocaleSetting = 'auto', browserLang?: string) {
    this.locale = resolveLocale(setting, browserLang);
  }

  getLocale(): ResolvedLocale {
    return this.locale;
  }

  setSetting(setting: LocaleSetting, browserLang?: string): boolean {
    const next = resolveLocale(setting, browserLang);
    if (next === this.locale) return false;
    this.locale = next;
    for (const fn of this.listeners) fn();
    return true;
  }

  subscribe(fn: () => void): () => void {
    this.listeners.add(fn);
    return () => this.listeners.delete(fn);
  }

  t(key: keyof I18nMessages, vars?: Record<string, string | number>): string {
    const dict = DICTIONARIES[this.locale] ?? DICTIONARIES.en;
    let text = dict[key] ?? DICTIONARIES.en[key] ?? String(key);
    if (vars) {
      for (const [k, v] of Object.entries(vars)) {
        text = text.replaceAll(`{${k}}`, String(v));
      }
    }
    return text;
  }
}
