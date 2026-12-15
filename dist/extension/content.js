"use strict";(()=>{var w={toggle:"Space",slower:"[",faster:"]",rewind:"R",peek:"Q",stash:"S",zen:"Z",dark:"D",gray:"G",flip:"H",lockHover:"L"},b={language:"auto",speed:28,direction:1,zenMode:!1,darkCanvas:!1,brightness:100,cleanCards:!1,hidePromoted:!0,calmVideos:!1,grayscale:!1,flipHorizontal:!1,lockHover:!1,hoverDelayMs:200,resumeDelayMs:800,manualCooldownMs:4e3,touchHoldEnabled:!0,wakeLockEnabled:!0,sleepMinutes:0,autoResumeOnLoad:!1,lastWasPlaying:!1,capsuleMode:"mini",dockEdge:"right",dockYRatio:.72,shortcuts:{...w}};var Ht=new Set(["auto","en","zh-CN","zh-TW","ja","ko"]),ht="pindrift_settings_v1",pt="pindrift_stash_v1";function Rt(){return globalThis.chrome}function Dt(n){if(!n||typeof n!="object")return{...b,shortcuts:{...w}};let t=n,e=typeof t.language=="string"&&Ht.has(t.language)?t.language:b.language;return{...b,...t,language:e,speed:E(t.speed,8,180,b.speed),brightness:E(t.brightness,55,100,b.brightness),hoverDelayMs:E(t.hoverDelayMs,0,1e3,b.hoverDelayMs),resumeDelayMs:E(t.resumeDelayMs,100,3e3,b.resumeDelayMs),manualCooldownMs:E(t.manualCooldownMs,1e3,1e4,b.manualCooldownMs),dockYRatio:E(t.dockYRatio,.06,.94,b.dockYRatio),direction:t.direction===-1?-1:1,shortcuts:{...w,...t.shortcuts&&typeof t.shortcuts=="object"?t.shortcuts:{}}}}function E(n,t,e,s){return typeof n!="number"||Number.isNaN(n)?s:Math.max(t,Math.min(e,n))}function ct(n){if(typeof n=="string")try{return JSON.parse(n)}catch{return null}return n&&typeof n=="object"?n:null}function ut(){let n=Rt(),t=!!n?.storage?.local,e=typeof GM_getValue=="function"&&typeof GM_setValue=="function";async function s(a,r){if(t){let o=r&&n?.storage?.sync?n.storage.sync:n.storage.local;return new Promise(d=>{try{o.get([a],l=>{if(n?.runtime?.lastError){d(H(a));return}d(l?.[a])})}catch{d(H(a))}})}if(e)try{return GM_getValue(a,void 0)}catch{return H(a)}return H(a)}async function i(a,r,o){if(t){let d=o&&n?.storage?.sync?n.storage.sync:n.storage.local;await new Promise(l=>{try{d.set({[a]:r},()=>l())}catch{Q(a,r),l()}});return}if(e)try{GM_setValue(a,r);return}catch{Q(a,r);return}Q(a,r)}return{async loadSettings(){let a=await s(ht,!0);return Dt(ct(a))},async saveSettings(a){await i(ht,a,!0)},async loadStash(){let a=await s(pt,!1),r=ct(a);return Array.isArray(r)?r:[]},async saveStash(a){await i(pt,a,!1)}}}function H(n){try{let t=globalThis.localStorage?.getItem(n);return t?JSON.parse(t):void 0}catch{return}}function Q(n,t){try{globalThis.localStorage?.setItem(n,JSON.stringify(t))}catch{}}var J=[{value:"auto",label:"Auto (Browser)"},{value:"en",label:"English"},{value:"zh-CN",label:"简体中文"},{value:"zh-TW",label:"繁體中文"},{value:"ja",label:"日本語"},{value:"ko",label:"한국어"}],Bt={speedUltraSlow:"Drift",speedStroll:"Stroll",speedBrowse:"Browse",speedSkim:"Skim",statusPaused:"Paused",statusTimerDone:"Rest timer done",statusReachedEnd:"End of feed",statusLightbox:"Quick Peek",statusModal:"Pin open",statusInput:"Typing…",statusHidden:"Tab hidden",statusTouchHold:"Hold freeze",statusHover:"Hover pause",statusManualScroll:"Manual pause",statusWaiting:"Waiting for images…",statusSlowLoading:"Loading slow…",statusReversePrefix:"Reverse",statusMiniBuffering:"Loading…",statusMiniPausedTemp:"Hold",statusMiniEnded:"Done",playTitle:"Start drifting (Space)",pauseTitle:"Pause drifting (Space)",expandEdgeTitle:"Show PinDrift controls",expandPanelTitle:"Click to expand controls (drag to dock left/right)",collapseMiniTitle:"Collapse to mini pill",collapseEdgeTitle:"Tuck into edge handle",dragHandleTitle:"Drag to dock left/right edge",settingsTitle:"Settings & Shortcuts",openStashDirectTitle:"Open Session Stash",chipRewind:"Rewind",chipRewindTitle:"Smoothly rewind 0.65 screen & pause 4s (R)",chipDirDown:"Down",chipDirUp:"Up",chipDirTitle:"Toggle downward drift / upward rewind",chipStash:"Stash",chipStashTitle:"Open Session Stash (hover + S to save)",tileZen:"Zen",tileZenTitle:"Hide top search bar & sidebar (Z)",tileDark:"Dark",tileDarkTitle:"Ambient dark canvas, true image colors (D)",tileClean:"Clean",tileCleanTitle:"Hide card titles & clutter, pure imagery",tileLockHover:"Lock",tileLockHoverTitle:"Ignore mouse hover pause (L)",tileGray:"Gray",tileGrayTitle:"Value/grayscale study on images only (G)",tileFlip:"Flip",tileFlipTitle:"Horizontal mirror on images only (H)",tileTimer:"Timer",tileTimerTitle:"Sleep/rest fade-out timer (Off / 15 / 30 / 45 / 60m)",tileCalmVideos:"Calm Vid",tileCalmVideosTitle:"Mute & pause auto-playing feed videos",secVisual:"Visual & Declutter",secRhythm:"Rhythm & Gestures",secShortcuts:"Shortcuts (Click to rebind)",secLanguage:"Language",setLanguage:"Interface Language",setHidePromoted:"Hide promoted / ad pins",setBrightness:"Soft bedtime brightness",setHoverDelay:"Hover-pause intent delay",setResumeDelay:"Hover-leave resume delay",setManualCooldown:"Manual scroll cooldown",setTouchHold:"Touch press-and-hold freeze",setWakeLock:"Keep screen awake (Wake Lock)",setAutoResume:"Auto-resume drift on page load",keyRecording:"Press key…",keyUnset:"None",keyResetDefaults:"Reset default shortcuts",spaceKeyName:"Space",scToggle:"Play / Pause",scSlower:"Slower",scFaster:"Faster",scRewind:"Quick Rewind",scPeek:"Quick Peek HD",scStash:"Save to Stash",scZen:"Zen Split Mode",scDark:"Dark Canvas",scGray:"Grayscale",scFlip:"Mirror Flip",scLockHover:"Lock Hover",overlayPeekTitle:"Quick Peek HD (Q)",overlayStashTitle:"Save to Session Stash (S)",lbBadge:"Quick Peek",lbHdOriginal:"Original HD",lbHd736:"HD 736x",lbCloseTitle:"Close (Esc / Q)",lbResetZoomTitle:"Reset zoom",lbGray:"Gray",lbGrayTitle:"Grayscale value study",lbFlip:"Flip",lbFlipTitle:"Horizontal flip",lbGridNone:"Grid",lbGridThirds:"Thirds",lbGridGolden:"Golden",lbGridCrosshair:"Crosshair",lbGridTitle:"Cycle composition grid overlay",lbPip:"Pin Corner",lbPipTitle:"Pin as floating corner reference",lbStash:"Stash",lbStashed:"Stashed",lbStashTitle:"Save to Session Stash",lbOpenPin:"Open Pin",lbOpenPinTitle:"Open original Pin in new tab",pipTitle:"Mini Ref",pipGrayTitle:"Grayscale",pipFlipTitle:"Mirror flip",pipOpacityTitle:"Cycle opacity",pipExpandTitle:"Expand to Quick Peek",pipCloseTitle:"Close floating ref",pipResizeTitle:"Drag to resize",stashTitle:"Session Stash",stashCloseTitle:"Close stash drawer",stashEmptyHtml:"No stashed references yet.<br>Hover any pin and press <b>S</b> or tap the star to collect without breaking flow.",stashCopyMd:"Copy MD",stashCopyUrls:"Copy URLs",stashClearTitle:"Clear stash",stashPinCornerTitle:"Pin to corner",stashOpenPinTitle:"Open original Pin",stashRemoveTitle:"Remove",stashDefaultPinTitle:"Pinterest Reference",toastStart:"Drifting · {label} {speed}px/s",toastPause:"Paused",toastSpeed:"Speed: {label} · {speed} px/s",toastDirUp:"Switched to upward reverse drift",toastDirDown:"Switched to downward drift",toastRewind:"Rewound (paused for {sec}s)",toastTimerOff:"Rest timer off",toastTimerSet:"Rest timer: gentle stop in {min} min",toastTimerDone:"Rest timer complete — take a quick eye break",toastReachedEnd:"Reached the bottom of this feed",toastTopReached:"Reached the top of the page",toastHoverFirst:"Hover a pin image first to Quick Peek",toastZenOn:"Zen Split Mode · ON (move mouse to top edge to peek search)",toastZenOff:"Zen Split Mode · OFF",toastDarkOn:"Ambient Dark Canvas · ON",toastDarkOff:"Ambient Dark Canvas · OFF",toastGrayOn:"Grayscale Study · ON",toastGrayOff:"Grayscale Study · OFF",toastFlipOn:"Horizontal Mirror · ON",toastFlipOff:"Horizontal Mirror · OFF",toastLockOn:"Hover Lock · ON (hover will not pause)",toastLockOff:"Hover Lock · OFF (hover pauses drift)",toastStashedCount:"Stashed ({count} total)",toastStashedSingle:"Saved to Session Stash",toastAlreadyStashed:"Already in Session Stash",toastPinnedCorner:"Pinned to corner as floating reference",toastCopiedMd:"Copied Markdown list",toastCopiedUrls:"Copied all URLs",toastStashEmpty:"Stash is empty",toastStashCleared:"Cleared Session Stash",toastShortcutSet:"Shortcut set to {key}",toastShortcutReset:"Shortcuts reset to defaults",toastLanguageChanged:"Language switched to {lang}"},Ot={speedUltraSlow:"极慢",speedStroll:"漫步",speedBrowse:"浏览",speedSkim:"速览",statusPaused:"已暂停",statusTimerDone:"定时护眼已停",statusReachedEnd:"已到底部",statusLightbox:"大图预览中",statusModal:"查看详情暂停",statusInput:"输入暂停中",statusHidden:"后台暂停",statusTouchHold:"按住定格中",statusHover:"悬停暂停",statusManualScroll:"手动接管冷却",statusWaiting:"等待图片加载…",statusSlowLoading:"缓行等图中…",statusReversePrefix:"倒带",statusMiniBuffering:"等图中…",statusMiniPausedTemp:"暂定",statusMiniEnded:"已停",playTitle:"开始慢滚 (空格)",pauseTitle:"暂停慢滚 (空格)",expandEdgeTitle:"展开 PinDrift 控制条",expandPanelTitle:"点击展开完整控制面板（可拖拽停靠左右边缘）",collapseMiniTitle:"折叠为迷你胶囊",collapseEdgeTitle:"收折为侧边隐身条",dragHandleTitle:"按住拖拽到屏幕左/右边缘",settingsTitle:"高级设置与自定义快捷键",openStashDirectTitle:"点击直接打开灵感暂存篮",chipRewind:"回看",chipRewindTitle:"平滑向上回退 0.65 屏并暂停 4 秒 (R)",chipDirDown:"向下",chipDirUp:"倒带中",chipDirTitle:"切换向下漫步 / 向上倒带",chipStash:"灵感篮",chipStashTitle:"打开灵感暂存篮（悬停按 S 收藏）",tileZen:"纯净屏",tileZenTitle:"收起顶部搜索栏与侧边栏 (Z)",tileDark:"暗色底",tileDarkTitle:"暗色画廊背景，图片原色不变 (D)",tileClean:"去杂字",tileCleanTitle:"隐藏图下标题与作者，仅留纯图",tileLockHover:"防误停",tileLockHoverTitle:"锁定慢滚，忽略鼠标悬停暂停 (L)",tileGray:"灰度",tileGrayTitle:"素描明度参考，仅作用于图片 (G)",tileFlip:"镜像",tileFlipTitle:"水平翻转构图参考，文字不翻 (H)",tileTimer:"护眼定时",tileTimerTitle:"定时渐停护眼（点击循环：关 / 15 / 30 / 45 / 60 分钟）",tileCalmVideos:"静视频",tileCalmVideosTitle:"静音并暂停自动播放的干扰视频",secVisual:"视觉与净化",secRhythm:"节奏与手势",secShortcuts:"自定义快捷键 (点击录制)",secLanguage:"语言 / Language",setLanguage:"界面语言",setHidePromoted:"过滤推广广告卡片",setBrightness:"睡前柔和亮度",setHoverDelay:"悬停触发防误触延迟",setResumeDelay:"移开后平滑恢复延迟",setManualCooldown:"手动滑动后冷却时间",setTouchHold:"触屏按住画面临时定格",setWakeLock:"慢滚期间防息屏 (Wake Lock)",setAutoResume:"打开页面自动恢复上次滚动",keyRecording:"请按键…",keyUnset:"未设",keyResetDefaults:"恢复默认快捷键",spaceKeyName:"空格",scToggle:"启停滚动",scSlower:"减速",scFaster:"加速",scRewind:"回看一步",scPeek:"原地高清预览",scStash:"收入灵感篮",scZen:"纯净分屏",scDark:"暗色画廊",scGray:"素描灰度",scFlip:"水平镜像",scLockHover:"防误停锁定",overlayPeekTitle:"原地高清预览 (Q)",overlayStashTitle:"收入灵感暂存篮 (S)",lbBadge:"原地预览",lbHdOriginal:"原图 HD",lbHd736:"高清 736x",lbCloseTitle:"关闭 (Esc / Q)",lbResetZoomTitle:"重置缩放",lbGray:"灰度",lbGrayTitle:"素描灰度",lbFlip:"镜像",lbFlipTitle:"水平翻转",lbGridNone:"构图线",lbGridThirds:"三分法",lbGridGolden:"黄金比",lbGridCrosshair:"中心十字",lbGridTitle:"切换构图辅助线",lbPip:"钉在角落",lbPipTitle:"作为独立参考浮窗钉在角落",lbStash:"灵感篮",lbStashed:"已暂存",lbStashTitle:"收入本次会话灵感篮",lbOpenPin:"原 Pin",lbOpenPinTitle:"在新标签页打开原 Pin 收藏",pipTitle:"参考浮窗",pipGrayTitle:"灰度",pipFlipTitle:"水平翻转",pipOpacityTitle:"切换透明度",pipExpandTitle:"放大预览",pipCloseTitle:"关闭浮窗",pipResizeTitle:"拖拽调整大小",stashTitle:"灵感暂存篮",stashCloseTitle:"关闭灵感篮",stashEmptyHtml:"还没有暂存参考图<br>悬停图片按 <b>S</b> 或点星标<br>即可不打断心流随时收录",stashCopyMd:"复制 Markdown",stashCopyUrls:"复制链接",stashClearTitle:"清空灵感篮",stashPinCornerTitle:"钉在角落",stashOpenPinTitle:"打开原 Pin",stashRemoveTitle:"移出",stashDefaultPinTitle:"Pinterest 参考图",toastStart:"开始慢滚 · {label} {speed}px/s",toastPause:"已暂停慢滚",toastSpeed:"速度：{label} · {speed} px/s",toastDirUp:"切换为向上倒带慢滚",toastDirDown:"切换为向下漫步慢滚",toastRewind:"回看上一段（暂停 {sec} 秒）",toastTimerOff:"护眼定时已关闭",toastTimerSet:"护眼定时：{min} 分钟后温柔渐停",toastTimerDone:"定时护眼时间到，已温柔暂停 — 休息一下眼睛吧",toastReachedEnd:"已到达当前信息流底部",toastTopReached:"已回到页面顶部",toastHoverFirst:"请先将鼠标移到某张图片上再按预览键",toastZenOn:"纯净分屏 · 开（鼠标贴顶可呼出搜索栏）",toastZenOff:"纯净分屏 · 关",toastDarkOn:"暗色画廊背景 · 开",toastDarkOff:"暗色画廊背景 · 关",toastGrayOn:"素描灰度参考 · 开",toastGrayOff:"素描灰度参考 · 关",toastFlipOn:"水平镜像翻转 · 开",toastFlipOff:"水平镜像翻转 · 关",toastLockOn:"防误停锁定 · 开（悬停不暂停）",toastLockOff:"防误停锁定 · 关（悬停自动暂停）",toastStashedCount:"已收入灵感篮（共 {count} 张）",toastStashedSingle:"已收入灵感篮",toastAlreadyStashed:"已在灵感篮中",toastPinnedCorner:"已钉在角落作为参考浮窗",toastCopiedMd:"已复制 Markdown 清单",toastCopiedUrls:"已复制全部链接",toastStashEmpty:"灵感篮为空",toastStashCleared:"已清空灵感篮",toastShortcutSet:"快捷键已设为 {key}",toastShortcutReset:"已恢复默认快捷键",toastLanguageChanged:"界面语言已切换为 {lang}"},It={speedUltraSlow:"極慢",speedStroll:"漫步",speedBrowse:"瀏覽",speedSkim:"速覽",statusPaused:"已暫停",statusTimerDone:"定時護眼已停",statusReachedEnd:"已到底部",statusLightbox:"大圖預覽中",statusModal:"檢視詳情暫停",statusInput:"輸入暫停中",statusHidden:"背景暫停",statusTouchHold:"按住定格中",statusHover:"懸停暫停",statusManualScroll:"手動接管冷卻",statusWaiting:"等待圖片載入…",statusSlowLoading:"緩行等圖中…",statusReversePrefix:"倒帶",statusMiniBuffering:"等圖中…",statusMiniPausedTemp:"暫定",statusMiniEnded:"已停",playTitle:"開始慢滾 (空白鍵)",pauseTitle:"暫停慢滾 (空白鍵)",expandEdgeTitle:"展開 PinDrift 控制列",expandPanelTitle:"點擊展開完整控制面板（可拖曳停靠左右邊緣）",collapseMiniTitle:"收合為迷你膠囊",collapseEdgeTitle:"收折為側邊隱身條",dragHandleTitle:"按住拖曳至螢幕左/右邊緣",settingsTitle:"進階設定與自訂快捷鍵",openStashDirectTitle:"點擊開啟靈感暫存籃",chipRewind:"回看",chipRewindTitle:"平滑向上回退 0.65 屏並暫停 4 秒 (R)",chipDirDown:"向下",chipDirUp:"倒帶中",chipDirTitle:"切換向下漫步 / 向上倒帶",chipStash:"靈感籃",chipStashTitle:"開啟靈感暫存籃（懸停按 S 收藏）",tileZen:"純淨屏",tileZenTitle:"隱藏頂部搜尋列與側邊欄 (Z)",tileDark:"暗色底",tileDarkTitle:"暗色畫廊背景，圖片原色不變 (D)",tileClean:"去雜字",tileCleanTitle:"隱藏圖下標題與作者，僅留純圖",tileLockHover:"防誤停",tileLockHoverTitle:"鎖定慢滾，忽略滑鼠懸停暫停 (L)",tileGray:"灰階",tileGrayTitle:"素描明度參考，僅作用於圖片 (G)",tileFlip:"鏡像",tileFlipTitle:"水平翻轉構圖參考，文字不翻 (H)",tileTimer:"護眼定時",tileTimerTitle:"定時漸停護眼（點擊循環：關 / 15 / 30 / 45 / 60 分鐘）",tileCalmVideos:"靜影片",tileCalmVideosTitle:"靜音並暫停自動播放的干擾影片",secVisual:"視覺與淨化",secRhythm:"節奏與手勢",secShortcuts:"自訂快捷鍵 (點擊錄製)",secLanguage:"語言 / Language",setLanguage:"介面語言",setHidePromoted:"過濾推廣廣告卡片",setBrightness:"睡前柔和亮度",setHoverDelay:"懸停觸發防誤觸延遲",setResumeDelay:"移開後平滑恢復延遲",setManualCooldown:"手動滑動後冷卻時間",setTouchHold:"觸控按住畫面臨時定格",setWakeLock:"慢滾期間防熄屏 (Wake Lock)",setAutoResume:"開啟頁面自動恢復上次滾動",keyRecording:"請按鍵…",keyUnset:"未設",keyResetDefaults:"恢復預設快捷鍵",spaceKeyName:"空白鍵",scToggle:"啟停滾動",scSlower:"減速",scFaster:"加速",scRewind:"回看一步",scPeek:"原地高清預覽",scStash:"收入靈感籃",scZen:"純淨分屏",scDark:"暗色畫廊",scGray:"素描灰階",scFlip:"水平鏡像",scLockHover:"防誤停鎖定",overlayPeekTitle:"原地高清預覽 (Q)",overlayStashTitle:"收入靈感暫存籃 (S)",lbBadge:"原地預覽",lbHdOriginal:"原圖 HD",lbHd736:"高清 736x",lbCloseTitle:"關閉 (Esc / Q)",lbResetZoomTitle:"重設縮放",lbGray:"灰階",lbGrayTitle:"素描灰階",lbFlip:"鏡像",lbFlipTitle:"水平翻轉",lbGridNone:"構圖線",lbGridThirds:"三分法",lbGridGolden:"黃金比",lbGridCrosshair:"中心十字",lbGridTitle:"切換構圖輔助線",lbPip:"釘在角落",lbPipTitle:"作為獨立參考浮窗釘在角落",lbStash:"靈感籃",lbStashed:"已暫存",lbStashTitle:"收入本次工作階段靈感籃",lbOpenPin:"原 Pin",lbOpenPinTitle:"在新分頁開啟原 Pin 收藏",pipTitle:"參考浮窗",pipGrayTitle:"灰階",pipFlipTitle:"水平翻轉",pipOpacityTitle:"切換透明度",pipExpandTitle:"放大預覽",pipCloseTitle:"關閉浮窗",pipResizeTitle:"拖曳調整大小",stashTitle:"靈感暫存籃",stashCloseTitle:"關閉靈感籃",stashEmptyHtml:"還沒有暫存參考圖<br>懸停圖片按 <b>S</b> 或點星號<br>即可不打斷心流隨時收錄",stashCopyMd:"複製 Markdown",stashCopyUrls:"複製連結",stashClearTitle:"清空靈感籃",stashPinCornerTitle:"釘在角落",stashOpenPinTitle:"開啟原 Pin",stashRemoveTitle:"移出",stashDefaultPinTitle:"Pinterest 參考圖",toastStart:"開始慢滾 · {label} {speed}px/s",toastPause:"已暫停慢滾",toastSpeed:"速度：{label} · {speed} px/s",toastDirUp:"切換為向上倒帶慢滾",toastDirDown:"切換為向下漫步慢滾",toastRewind:"回看上一段（暫停 {sec} 秒）",toastTimerOff:"護眼定時已關閉",toastTimerSet:"護眼定時：{min} 分鐘後溫柔漸停",toastTimerDone:"定時護眼時間到，已溫柔暫停 — 休息一下眼睛吧",toastReachedEnd:"已到達目前資訊流底部",toastTopReached:"已回到頁面頂部",toastHoverFirst:"請先將滑鼠移到某張圖片上再按預覽鍵",toastZenOn:"純淨分屏 · 開（滑鼠貼頂可呼出搜尋列）",toastZenOff:"純淨分屏 · 關",toastDarkOn:"暗色畫廊背景 · 開",toastDarkOff:"暗色畫廊背景 · 關",toastGrayOn:"素描灰階參考 · 開",toastGrayOff:"素描灰階參考 · 關",toastFlipOn:"水平鏡像翻轉 · 開",toastFlipOff:"水平鏡像翻轉 · 關",toastLockOn:"防誤停鎖定 · 開（懸停不暫停）",toastLockOff:"防誤停鎖定 · 關（懸停自動暫停）",toastStashedCount:"已收入靈感籃（共 {count} 張）",toastStashedSingle:"已收入靈感籃",toastAlreadyStashed:"已在靈感籃中",toastPinnedCorner:"已釘在角落作為參考浮窗",toastCopiedMd:"已複製 Markdown 清單",toastCopiedUrls:"已複製全部連結",toastStashEmpty:"靈感籃為空",toastStashCleared:"已清空靈感籃",toastShortcutSet:"快捷鍵已設為 {key}",toastShortcutReset:"已恢復預設快捷鍵",toastLanguageChanged:"介面語言已切換為 {lang}"},At={speedUltraSlow:"極低速",speedStroll:"ゆったり",speedBrowse:"標準",speedSkim:"速見",statusPaused:"一時停止",statusTimerDone:"タイマー終了",statusReachedEnd:"最下部に到達",statusLightbox:"プレビュー中",statusModal:"詳細表示中",statusInput:"入力中は停止",statusHidden:"非表示で停止",statusTouchHold:"長押し停止中",statusHover:"ホバー停止",statusManualScroll:"手動操作待機",statusWaiting:"画像読込待ち…",statusSlowLoading:"読込減速中…",statusReversePrefix:"逆戻し",statusMiniBuffering:"読込中…",statusMiniPausedTemp:"待機",statusMiniEnded:"完了",playTitle:"自動スクロール開始 (Space)",pauseTitle:"一時停止 (Space)",expandEdgeTitle:"PinDrift パネルを開く",expandPanelTitle:"クリックで展開（ドラッグで左右端に固定）",collapseMiniTitle:"ミニカプセルに折りたたむ",collapseEdgeTitle:"画面端にスリム収納",dragHandleTitle:"ドラッグで左右端へ移動",settingsTitle:"詳細設定・ショートカット",openStashDirectTitle:"一時保存トレイを開く",chipRewind:"少し戻す",chipRewindTitle:"0.65画面ぶん滑らかに戻して4秒停止 (R)",chipDirDown:"下方向",chipDirUp:"逆戻し",chipDirTitle:"下スクロール / 上逆戻し切替",chipStash:"保存箱",chipStashTitle:"一時保存トレイを開く (ホバー+S)",tileZen:"集中表示",tileZenTitle:"検索バーとサイドバーを隠す (Z)",tileDark:"ダーク",tileDarkTitle:"目に優しい暗色背景・画像の色は維持 (D)",tileClean:"純画像",tileCleanTitle:"タイトルや文字情報を隠して画像のみ表示",tileLockHover:"誤停止防止",tileLockHoverTitle:"マウスホバーでの自動停止を無効化 (L)",tileGray:"白黒",tileGrayTitle:"明度確認用グレースケール・画像のみ (G)",tileFlip:"左右反転",tileFlipTitle:"構図確認用ミラー反転・文字は反転しない (H)",tileTimer:"タイマー",tileTimerTitle:"休憩フェードアウト (OFF/15/30/45/60分)",tileCalmVideos:"動画静音",tileCalmVideosTitle:"自動再生動画をミュート＆停止",secVisual:"表示・ノイズ除去",secRhythm:"スクロール・操作",secShortcuts:"ショートカット (クリックで変更)",secLanguage:"言語 / Language",setLanguage:"表示言語",setHidePromoted:"プロモーション広告を非表示",setBrightness:"夜間ソフト明るさ",setHoverDelay:"ホバー停止までの遅延",setResumeDelay:"ホバー解除後の再開遅延",setManualCooldown:"手動スクロール後の待機時間",setTouchHold:"タッチ長押しで一時停止",setWakeLock:"スクロール中のスリープ防止",setAutoResume:"ページ読み込み時に自動再開",keyRecording:"キーを押す…",keyUnset:"未設定",keyResetDefaults:"デフォルトに戻す",spaceKeyName:"Space",scToggle:"開始 / 停止",scSlower:"減速",scFaster:"加速",scRewind:"少し戻す",scPeek:"高画質プレビュー",scStash:"保存箱に追加",scZen:"集中表示",scDark:"ダーク背景",scGray:"グレースケール",scFlip:"左右反転",scLockHover:"ホバー停止ロック",overlayPeekTitle:"その場で高画質プレビュー (Q)",overlayStashTitle:"一時保存トレイに追加 (S)",lbBadge:"クイック表示",lbHdOriginal:"原寸 HD",lbHd736:"高画質 736x",lbCloseTitle:"閉じる (Esc / Q)",lbResetZoomTitle:"倍率リセット",lbGray:"白黒",lbGrayTitle:"グレースケール表示",lbFlip:"反転",lbFlipTitle:"左右反転",lbGridNone:"構図線",lbGridThirds:"三分割",lbGridGolden:"黄金比",lbGridCrosshair:"中心線",lbGridTitle:"構図ガイド線を切替",lbPip:"隅に固定",lbPipTitle:"角にミニ資料ウィンドウとして固定",lbStash:"保存箱",lbStashed:"保存済",lbStashTitle:"一時保存トレイに追加",lbOpenPin:"元Pin",lbOpenPinTitle:"新しいタブで元のピンを開く",pipTitle:"資料小窓",pipGrayTitle:"白黒",pipFlipTitle:"左右反転",pipOpacityTitle:"透過度を切替",pipExpandTitle:"拡大表示",pipCloseTitle:"閉じる",pipResizeTitle:"ドラッグでサイズ変更",stashTitle:"一時保存トレイ",stashCloseTitle:"閉じる",stashEmptyHtml:"保存した資料はまだありません<br>画像にカーソルを合わせて <b>S</b> または★で<br>閲覧を止めずに集められます",stashCopyMd:"MD コピー",stashCopyUrls:"URL コピー",stashClearTitle:"すべてクリア",stashPinCornerTitle:"隅に固定",stashOpenPinTitle:"元のピンを開く",stashRemoveTitle:"削除",stashDefaultPinTitle:"Pinterest 資料",toastStart:"スクロール開始 · {label} {speed}px/s",toastPause:"一時停止しました",toastSpeed:"速度：{label} · {speed} px/s",toastDirUp:"上方向（逆戻し）に切替",toastDirDown:"下方向に切替",toastRewind:"少し戻しました（{sec}秒停止）",toastTimerOff:"休憩タイマー OFF",toastTimerSet:"休憩タイマー：{min}分後にゆっくり停止",toastTimerDone:"タイマー終了 — 目を少し休めましょう",toastReachedEnd:"フィードの最下部に到達しました",toastTopReached:"ページの先頭に戻りました",toastHoverFirst:"画像の上にカーソルを置いてから押してください",toastZenOn:"集中表示 ON（画面上端へマウスを動かすと検索バー表示）",toastZenOff:"集中表示 OFF",toastDarkOn:"ダーク背景 ON",toastDarkOff:"ダーク背景 OFF",toastGrayOn:"グレースケール ON",toastGrayOff:"グレースケール OFF",toastFlipOn:"左右反転 ON",toastFlipOff:"左右反転 OFF",toastLockOn:"ホバー停止ロック ON",toastLockOff:"ホバー停止ロック OFF",toastStashedCount:"保存箱に追加しました（計 {count} 件）",toastStashedSingle:"保存箱に追加しました",toastAlreadyStashed:"すでに保存箱にあります",toastPinnedCorner:"角にミニ資料として固定しました",toastCopiedMd:"Markdown リストをコピーしました",toastCopiedUrls:"URL 一覧をコピーしました",toastStashEmpty:"保存箱は空です",toastStashCleared:"保存箱を空にしました",toastShortcutSet:"ショートカットを {key} に設定しました",toastShortcutReset:"ショートカットを初期化しました",toastLanguageChanged:"言語を {lang} に変更しました"},Ft={speedUltraSlow:"초저속",speedStroll:"산책",speedBrowse:"보통",speedSkim:"빠르게",statusPaused:"일시정지",statusTimerDone:"휴식 타이머 종료",statusReachedEnd:"피드 끝 도달",statusLightbox:"확대 미리보기",statusModal:"핀 상세 열림",statusInput:"입력 중 일시정지",statusHidden:"백그라운드 정지",statusTouchHold:"길게 눌러 정지",statusHover:"호버 일시정지",statusManualScroll:"수동 조작 대기",statusWaiting:"이미지 로딩 대기…",statusSlowLoading:"로딩 감속 중…",statusReversePrefix:"역방향",statusMiniBuffering:"로딩중…",statusMiniPausedTemp:"대기",statusMiniEnded:"완료",playTitle:"자동 스크롤 시작 (Space)",pauseTitle:"일시정지 (Space)",expandEdgeTitle:"PinDrift 패널 열기",expandPanelTitle:"클릭하여 펼치기 (드래그해 좌/우 고정)",collapseMiniTitle:"미니 캡슐로 접기",collapseEdgeTitle:"화면 가장자리로 숨기기",dragHandleTitle:"드래그하여 좌/우 가장자리에 고정",settingsTitle:"설정 및 단축키",openStashDirectTitle:"임시 보관함 열기",chipRewind:"되감기",chipRewindTitle:"0.65화면 위로 부드럽게 되감고 4초 정지 (R)",chipDirDown:"아래로",chipDirUp:"역방향",chipDirTitle:"아래로 / 위로 방향 전환",chipStash:"보관함",chipStashTitle:"임시 보관함 열기 (호버 + S로 저장)",tileZen:"집중모드",tileZenTitle:"상단 검색바와 사이드바 숨기기 (Z)",tileDark:"다크배경",tileDarkTitle:"어두운 배경, 이미지 원색 유지 (D)",tileClean:"순수뷰",tileCleanTitle:"카드 제목과 불필요한 요소 숨기기",tileLockHover:"오작동잠금",tileLockHoverTitle:"마우스 호버 자동 정지 무시 (L)",tileGray:"흑백",tileGrayTitle:"명도 확인용 흑백 필터 · 이미지만 적용 (G)",tileFlip:"좌우반전",tileFlipTitle:"구도 확인용 좌우 반전 · 글자 유지 (H)",tileTimer:"타이머",tileTimerTitle:"눈 휴식 자동 정지 (꺼짐/15/30/45/60분)",tileCalmVideos:"영상정지",tileCalmVideosTitle:"자동 재생 피드 영상 음소거 및 정지",secVisual:"화면 및 정리",secRhythm:"리듬 및 제스처",secShortcuts:"단축키 설정 (클릭 후 입력)",secLanguage:"언어 / Language",setLanguage:"인터페이스 언어",setHidePromoted:"광고 / 프로모션 핀 숨기기",setBrightness:"취침용 부드러운 밝기",setHoverDelay:"호버 정지 반응 지연",setResumeDelay:"호버 해제 후 재개 지연",setManualCooldown:"수동 스크롤 후 대기 시간",setTouchHold:"터치 길게 눌러 일시정지",setWakeLock:"스크롤 중 화면 꺼짐 방지",setAutoResume:"페이지 로드 시 이전 스크롤 재개",keyRecording:"키 입력…",keyUnset:"없음",keyResetDefaults:"기본 단축키 복원",spaceKeyName:"Space",scToggle:"재생 / 정지",scSlower:"속도 줄이기",scFaster:"속도 높이기",scRewind:"한 단계 되감기",scPeek:"고화질 미리보기",scStash:"보관함에 저장",scZen:"집중 분할 모드",scDark:"다크 갤러리",scGray:"흑백 명도 보기",scFlip:"좌우 반전",scLockHover:"호버 정지 잠금",overlayPeekTitle:"제자리 고화질 미리보기 (Q)",overlayStashTitle:"임시 보관함에 담기 (S)",lbBadge:"빠른 보기",lbHdOriginal:"원본 HD",lbHd736:"고화질 736x",lbCloseTitle:"닫기 (Esc / Q)",lbResetZoomTitle:"배율 초기화",lbGray:"흑백",lbGrayTitle:"흑백 명도 보기",lbFlip:"반전",lbFlipTitle:"좌우 반전",lbGridNone:"구도선",lbGridThirds:"삼분할",lbGridGolden:"황금비",lbGridCrosshair:"십자선",lbGridTitle:"구도 가이드 전환",lbPip:"모서리 고정",lbPipTitle:"모서리에 미니 레퍼런스 창 고정",lbStash:"보관함",lbStashed:"보관됨",lbStashTitle:"임시 보관함에 저장",lbOpenPin:"원본 핀",lbOpenPinTitle:"새 탭에서 원본 핀 열기",pipTitle:"미니 레퍼런스",pipGrayTitle:"흑백",pipFlipTitle:"좌우 반전",pipOpacityTitle:"투명도 전환",pipExpandTitle:"크게 보기",pipCloseTitle:"닫기",pipResizeTitle:"드래그하여 크기 조절",stashTitle:"임시 보관함",stashCloseTitle:"닫기",stashEmptyHtml:"아직 저장된 레퍼런스가 없습니다.<br>이미지에 마우스를 올리고 <b>S</b> 또는 ★을 눌러<br>흐름을 끊지 않고 수집하세요.",stashCopyMd:"MD 복사",stashCopyUrls:"URL 복사",stashClearTitle:"모두 비우기",stashPinCornerTitle:"모서리에 고정",stashOpenPinTitle:"원본 핀 열기",stashRemoveTitle:"삭제",stashDefaultPinTitle:"Pinterest 레퍼런스",toastStart:"스크롤 시작 · {label} {speed}px/s",toastPause:"일시정지됨",toastSpeed:"속도: {label} · {speed} px/s",toastDirUp:"위쪽 역방향 스크롤로 전환",toastDirDown:"아래쪽 스크롤로 전환",toastRewind:"이전 구간으로 되감기 ({sec}초 정지)",toastTimerOff:"휴식 타이머 꺼짐",toastTimerSet:"휴식 타이머: {min}분 후 부드럽게 정지",toastTimerDone:"타이머 종료 — 잠시 눈을 쉬어 주세요",toastReachedEnd:"피드 맨 아래에 도달했습니다",toastTopReached:"페이지 맨 위로 돌아왔습니다",toastHoverFirst:"이미지 위에 마우스를 올린 뒤 눌러주세요",toastZenOn:"집중 모드 켜짐 (상단 가장자리에 마우스를 대면 검색바 표시)",toastZenOff:"집중 모드 꺼짐",toastDarkOn:"다크 갤러리 배경 켜짐",toastDarkOff:"다크 갤러리 배경 꺼짐",toastGrayOn:"흑백 명도 참고 켜짐",toastGrayOff:"흑백 명도 참고 꺼짐",toastFlipOn:"좌우 반전 켜짐",toastFlipOff:"좌우 반전 꺼짐",toastLockOn:"호버 정지 잠금 켜짐",toastLockOff:"호버 정지 잠금 꺼짐",toastStashedCount:"보관함에 담김 (총 {count}개)",toastStashedSingle:"임시 보관함에 담았습니다",toastAlreadyStashed:"이미 보관함에 있습니다",toastPinnedCorner:"모서리에 미니 레퍼런스로 고정됨",toastCopiedMd:"Markdown 목록 복사됨",toastCopiedUrls:"전체 링크 복사됨",toastStashEmpty:"보관함이 비어 있습니다",toastStashCleared:"보관함을 비웠습니다",toastShortcutSet:"단축키가 {key}(으)로 설정됨",toastShortcutReset:"기본 단축키로 복원됨",toastLanguageChanged:"언어가 {lang}(으)로 변경됨"},R={en:Bt,"zh-CN":Ot,"zh-TW":It,ja:At,ko:Ft};function gt(n,t){if(n!=="auto"&&n in R)return n;let e=(t??(typeof navigator<"u"?navigator.language:"en")??"en").toLowerCase().trim();return e.startsWith("zh-tw")||e.startsWith("zh-hk")||e.startsWith("zh-mo")||e.includes("hant")?"zh-TW":e.startsWith("zh")?"zh-CN":e.startsWith("ja")?"ja":e.startsWith("ko")?"ko":"en"}var D=class{locale;listeners=new Set;constructor(t="auto",e){this.locale=gt(t,e)}getLocale(){return this.locale}setSetting(t,e){let s=gt(t,e);if(s===this.locale)return!1;this.locale=s;for(let i of this.listeners)i();return!0}subscribe(t){return this.listeners.add(t),()=>this.listeners.delete(t)}t(t,e){let i=(R[this.locale]??R.en)[t]??R.en[t]??String(t);if(e)for(let[a,r]of Object.entries(e))i=i.replaceAll(`{${a}}`,String(r));return i}};var P=8,tt=180,mt=2.2,ft=[{id:"ultra-slow",labelKey:"speedUltraSlow",label:"极慢",speed:14},{id:"stroll",labelKey:"speedStroll",label:"漫步",speed:28},{id:"browse",labelKey:"speedBrowse",label:"浏览",speed:55},{id:"skim",labelKey:"speedSkim",label:"速览",speed:110}];function B(n){return Number.isFinite(n)?Math.round(Math.max(P,Math.min(tt,n))):28}function bt(n){let t=Math.max(0,Math.min(1,n)),e=P+(tt-P)*Math.pow(t,mt);return B(e)}function et(n){let t=Math.max(0,Math.min(1,(n-P)/(tt-P)));return Math.pow(t,1/mt)}function it(n,t){let e=n,s=Math.abs(t),i=t>=0?1:-1;for(let a=0;a<s;a++){let r=Math.max(2,Math.round(e*.16));e=B(e+i*r)}return e}function O(n){return n<=19?"speedUltraSlow":n<=40?"speedStroll":n<=82?"speedBrowse":"speedSkim"}var _t={setTimeout:(n,t)=>globalThis.setTimeout(n,t),clearTimeout:n=>globalThis.clearTimeout(n)},I=class{reasons=new Set;hoverEnterTimer=null;hoverLeaveTimer=null;manualScrollTimer=null;touchReleaseTimer=null;isPointerOnPin=!1;listeners=new Set;timers;hoverDelayMs;resumeDelayMs;manualCooldownMs;lockHover;constructor(t){this.hoverDelayMs=t.hoverDelayMs,this.resumeDelayMs=t.resumeDelayMs,this.manualCooldownMs=t.manualCooldownMs,this.lockHover=t.lockHover,this.timers=t.timers??_t,t.startPaused!==!1&&this.reasons.add("manual")}subscribe(t){return this.listeners.add(t),()=>this.listeners.delete(t)}emit(){for(let t of this.listeners)t()}getReasons(){return Array.from(this.reasons)}hasReason(t){return this.reasons.has(t)}isManuallyPaused(){return this.reasons.has("manual")}canDrift(){return this.reasons.size===0}play(){let t=!1;for(let e of["manual","timer_done","reached_end","manual_scroll"])this.reasons.delete(e)&&(t=!0);this.clearTimer("manualScroll"),t&&this.emit()}pause(){this.reasons.has("manual")||(this.reasons.add("manual"),this.emit())}toggle(){return this.isManuallyPaused()||this.reasons.has("timer_done")||this.reasons.has("reached_end")?(this.play(),!0):(this.pause(),!1)}setReason(t,e){let s=this.reasons.has(t);e&&!s?(this.reasons.add(t),this.emit()):!e&&s&&(this.reasons.delete(t),this.emit())}setLockHover(t){this.lockHover=t,t?(this.clearTimer("hoverEnter"),this.clearTimer("hoverLeave"),this.reasons.delete("hover_pin")&&this.emit()):this.isPointerOnPin&&this.notifyPinHoverStart()}notifyPinHoverStart(){if(this.isPointerOnPin=!0,!this.lockHover&&(this.clearTimer("hoverLeave"),!this.reasons.has("hover_pin"))){if(this.clearTimer("hoverEnter"),this.hoverDelayMs<=0){this.reasons.add("hover_pin"),this.emit();return}this.hoverEnterTimer=this.timers.setTimeout(()=>{this.hoverEnterTimer=null,this.isPointerOnPin&&!this.lockHover&&(this.reasons.add("hover_pin"),this.emit())},this.hoverDelayMs)}}notifyPinHoverEnd(){if(this.isPointerOnPin=!1,this.clearTimer("hoverEnter"),!!this.reasons.has("hover_pin")){if(this.clearTimer("hoverLeave"),this.resumeDelayMs<=0){this.reasons.delete("hover_pin"),this.emit();return}this.hoverLeaveTimer=this.timers.setTimeout(()=>{this.hoverLeaveTimer=null,this.isPointerOnPin||(this.reasons.delete("hover_pin"),this.emit())},this.resumeDelayMs)}}notifyManualScroll(t){if(this.isManuallyPaused())return;let e=t??this.manualCooldownMs,s=this.reasons.has("manual_scroll");this.reasons.add("manual_scroll"),this.clearTimer("manualScroll"),this.manualScrollTimer=this.timers.setTimeout(()=>{this.manualScrollTimer=null,this.reasons.delete("manual_scroll")&&this.emit()},e),s||this.emit()}notifyTouchHoldStart(){this.clearTimer("touchRelease"),this.setReason("touch_hold",!0)}notifyTouchHoldEnd(t=380){if(this.reasons.has("touch_hold")){if(this.clearTimer("touchRelease"),t<=0){this.setReason("touch_hold",!1);return}this.touchReleaseTimer=this.timers.setTimeout(()=>{this.touchReleaseTimer=null,this.setReason("touch_hold",!1)},t)}}getStatusSummary(t,e,s,i,a){let r=(d,l)=>a?a.t(d):l;return this.reasons.has("manual")?{kind:"paused_manual",text:r("statusPaused","Paused")}:this.reasons.has("timer_done")?{kind:"ended",text:r("statusTimerDone","Rest timer done")}:this.reasons.has("reached_end")||t==="ended"?{kind:"ended",text:r("statusReachedEnd","End of feed")}:this.reasons.has("lightbox_open")?{kind:"paused_temp",text:r("statusLightbox","Quick Peek")}:this.reasons.has("modal_open")?{kind:"paused_temp",text:r("statusModal","Pin open")}:this.reasons.has("input_focus")?{kind:"paused_temp",text:r("statusInput","Typing…")}:this.reasons.has("tab_hidden")?{kind:"paused_temp",text:r("statusHidden","Tab hidden")}:this.reasons.has("touch_hold")?{kind:"paused_temp",text:r("statusTouchHold","Hold freeze")}:this.reasons.has("hover_pin")?{kind:"paused_temp",text:r("statusHover","Hover pause")}:this.reasons.has("manual_scroll")?{kind:"paused_temp",text:r("statusManualScroll","Manual pause")}:t==="waiting"?{kind:"buffering",text:r("statusWaiting","Waiting for images…")}:t==="slow"?{kind:"buffering",text:r("statusSlowLoading","Loading slow…")}:{kind:"running",text:`${i===-1?r("statusReversePrefix","Reverse"):e} · ${Math.round(s)}px/s`}}dispose(){this.clearTimer("hoverEnter"),this.clearTimer("hoverLeave"),this.clearTimer("manualScroll"),this.clearTimer("touchRelease"),this.listeners.clear()}clearTimer(t){t==="hoverEnter"&&this.hoverEnterTimer!==null?(this.timers.clearTimeout(this.hoverEnterTimer),this.hoverEnterTimer=null):t==="hoverLeave"&&this.hoverLeaveTimer!==null?(this.timers.clearTimeout(this.hoverLeaveTimer),this.hoverLeaveTimer=null):t==="manualScroll"&&this.manualScrollTimer!==null?(this.timers.clearTimeout(this.manualScrollTimer),this.manualScrollTimer=null):t==="touchRelease"&&this.touchReleaseTimer!==null&&(this.timers.clearTimeout(this.touchReleaseTimer),this.touchReleaseTimer=null)}};function Nt(){return{getScrollY:()=>window.scrollY||document.documentElement.scrollTop||0,getViewportHeight:()=>window.innerHeight||document.documentElement.clientHeight||800,getScrollHeight:()=>Math.max(document.documentElement.scrollHeight,document.body?document.body.scrollHeight:0),scrollBy:n=>{window.scrollBy({top:n,left:0,behavior:"instant"})},now:()=>performance.now(),requestFrame:n=>window.requestAnimationFrame(n),cancelFrame:n=>window.cancelAnimationFrame(n)}}var zt=.05,Gt=.14,Ut=.085,Wt=.12,A=class{host;cb;rafId=null;lastFrameTime=null;currentSpeed=0;pixelCarry=0;lastProgrammaticTime=-1/0;lastProgrammaticScrollY=0;rewindAnim=null;runningLoop=!1;constructor(t,e){this.cb=t,this.host=e??Nt(),this.lastProgrammaticScrollY=this.host.getScrollY()}getCurrentSpeed(){return this.currentSpeed}isRewinding(){return this.rewindAnim!==null}wake(){this.runningLoop||(this.runningLoop=!0,this.lastFrameTime=null,this.rafId=this.host.requestFrame(this.handleFrame))}stopImmediate(){this.currentSpeed=0,this.pixelCarry=0,this.rewindAnim=null,this.sleepLoop()}rewind(t=.65,e=420){let s=this.host.getScrollY(),i=Math.round(this.host.getViewportHeight()*t),a=Math.max(0,s-i);if(Math.abs(s-a)<2){this.cb.onRewindComplete?.();return}this.currentSpeed=0,this.pixelCarry=0,this.rewindAnim={startY:s,targetY:a,startTime:this.host.now(),durationMs:e,lastAppliedY:s},this.wake()}isLikelyProgrammaticScroll(){return this.host.now()-this.lastProgrammaticTime<=75&&Math.abs(this.host.getScrollY()-this.lastProgrammaticScrollY)<=4}step(t){if(this.lastFrameTime===null){this.lastFrameTime=t;return}let e=(t-this.lastFrameTime)/1e3;if(this.lastFrameTime=t,e<=0)return;let s=Math.min(e,zt);if(this.rewindAnim){let l=this.rewindAnim,u=t-l.startTime,g=Math.max(0,Math.min(1,u/l.durationMs)),p=1-Math.pow(1-g,3),c=l.startY+(l.targetY-l.startY)*p,f=Math.round(c-this.host.getScrollY());f!==0&&this.applyScroll(f,t),g>=1&&(this.rewindAnim=null,this.cb.onRewindComplete?.()),this.cb.onTick?.(0,t);return}let i=Math.max(0,this.cb.getDesiredSpeed()),a=i>=this.currentSpeed?Gt:Ut,r=1-Math.exp(-s/a);if(this.currentSpeed+=(i-this.currentSpeed)*r,i===0&&this.currentSpeed<Wt){this.currentSpeed=0,this.pixelCarry=0,this.cb.onTick?.(0,t),this.sleepLoop();return}let o=this.cb.getDirection();this.pixelCarry+=this.currentSpeed*s*o;let d=Math.trunc(this.pixelCarry);if(d!==0){this.pixelCarry-=d;let l=this.host.getScrollY();d<0&&l<=0?(this.pixelCarry=0,this.currentSpeed=0,this.cb.onTopReached?.()):this.applyScroll(d,t)}this.cb.onTick?.(this.currentSpeed,t)}dispose(){this.stopImmediate()}applyScroll(t,e){this.lastProgrammaticTime=e,this.host.scrollBy(t),this.lastProgrammaticScrollY=this.host.getScrollY()}handleFrame=t=>{this.runningLoop&&(this.step(t),this.runningLoop&&(this.rafId=this.host.requestFrame(this.handleFrame)))};sleepLoop(){this.runningLoop=!1,this.lastFrameTime=null,this.rafId!==null&&(this.host.cancelFrame(this.rafId),this.rafId=null)}};function vt(n,t,e,s,i){if(!t||i==="ended")return 0;let a=B(n),r=Math.max(0,Math.min(1,e))*Math.max(0,Math.min(1,s));return a*r}var Yt=6e3,Kt=1e4,st=28,F=class{firstUnreadyAt=new WeakMap;lastScrollHeight=0;heightStableSince=0;lastResult={state:"ready",throttleFactor:1,lookaheadTotal:0,lookaheadReady:0};getLastResult(){return this.lastResult}reset(){this.lastScrollHeight=0,this.heightStableSince=0,this.lastResult={state:"ready",throttleFactor:1,lookaheadTotal:0,lookaheadReady:0}}evaluate(t,e,s,i){if(s===-1)return this.heightStableSince=0,this.lastResult={state:"ready",throttleFactor:1,lookaheadTotal:0,lookaheadReady:0},this.lastResult;let{scrollY:a,viewportHeight:r,scrollHeight:o,cards:d}=t,l=Math.max(0,o-(a+r));o!==this.lastScrollHeight?(this.lastScrollHeight=o,this.heightStableSince=e):this.heightStableSince===0&&(this.heightStableSince=e);let u=r-120,g=r*2.25,p=0,c=0;for(let f of d){if(f.bottom<u||f.top>g)continue;if(p++,f.ready||f.broken){this.firstUnreadyAt.delete(f.key),c++;continue}let y=this.firstUnreadyAt.get(f.key);y===void 0?this.firstUnreadyAt.set(f.key,e):e-y>=Yt&&c++}if(i&&l<=st&&this.heightStableSince>0&&e-this.heightStableSince>=Kt)return this.lastResult={state:"ended",throttleFactor:0,lookaheadTotal:p,lookaheadReady:c},this.lastResult;if(p===0&&l<r*1.1)return this.lastResult={state:l<=st?"waiting":"slow",throttleFactor:l<=st?0:.35,lookaheadTotal:0,lookaheadReady:0},this.lastResult;if(p>0){let f=c/p;if(f<.35)return this.lastResult={state:"waiting",throttleFactor:0,lookaheadTotal:p,lookaheadReady:c},this.lastResult;if(f<.7)return this.lastResult={state:"slow",throttleFactor:.35,lookaheadTotal:p,lookaheadReady:c},this.lastResult}return this.lastResult={state:"ready",throttleFactor:1,lookaheadTotal:p,lookaheadReady:c},this.lastResult}};var _=class{sentinel=null;wanted=!1;enabled=!0;onChange;constructor(t,e){this.enabled=t,this.onChange=e}isSupported(){return!!globalThis.navigator?.wakeLock?.request}isActive(){return this.sentinel!==null&&!this.sentinel.released}setEnabled(t){this.enabled=t,t?this.wanted&&this.acquire():this.release()}setDesired(t){this.wanted=t,t&&this.enabled?this.acquire():this.release()}async acquire(){if(!this.enabled||!this.wanted||this.isActive()||typeof document<"u"&&document.visibilityState!=="visible")return;let t=globalThis.navigator;if(t?.wakeLock?.request)try{let e=await t.wakeLock.request("screen");if(!this.wanted||!this.enabled){await e.release().catch(()=>{});return}this.sentinel=e,e.addEventListener?.("release",()=>{this.sentinel===e&&(this.sentinel=null,this.onChange?.(!1))}),this.onChange?.(!0)}catch{}}async release(){let t=this.sentinel;if(this.sentinel=null,t&&!t.released){try{await t.release()}catch{}this.onChange?.(!1)}}dispose(){this.wanted=!1,this.release()}};var N=class{remainingSec=0;active=!1;completed=!1;lastTickMs=null;onComplete;constructor(t){this.onComplete=t}setMinutes(t){if(t<=0){this.cancel();return}this.remainingSec=t*60,this.active=!0,this.completed=!1,this.lastTickMs=null}setSeconds(t){if(t<=0){this.cancel();return}this.remainingSec=t,this.active=!0,this.completed=!1,this.lastTickMs=null}cancel(){this.remainingSec=0,this.active=!1,this.completed=!1,this.lastTickMs=null}isActive(){return this.active&&!this.completed}getRemainingSec(){return this.active?Math.max(0,Math.ceil(this.remainingSec)):null}getFadeFactor(){return this.active?this.completed||this.remainingSec<=0?0:this.remainingSec>=5?1:Math.max(0,this.remainingSec/5):1}tick(t,e){if(!this.active||this.completed){this.lastTickMs=null;return}if(!e){this.lastTickMs=null;return}if(this.lastTickMs===null){this.lastTickMs=t;return}let s=Math.max(0,Math.min((t-this.lastTickMs)/1e3,1));this.lastTickMs=t,this.remainingSec=Math.max(0,this.remainingSec-s),this.remainingSec<=0&&!this.completed&&(this.completed=!0,this.active=!1,this.onComplete?.())}};function yt(n){let t=Math.max(0,Math.ceil(n)),e=Math.floor(t/60),s=t%60;return`${String(e).padStart(2,"0")}:${String(s).padStart(2,"0")}`}var Tt=200,z=class{items=[];listeners=new Set;persistFn;constructor(t=[],e){this.items=t.slice(0,Tt),this.persistFn=e}subscribe(t){return this.listeners.add(t),()=>this.listeners.delete(t)}getAll(){return this.items}count(){return this.items.length}has(t){return this.items.some(e=>e.id===t||e.pinUrl===t||e.thumbUrl===t)}add(t,e=Date.now()){let s=this.items.find(a=>a.id===t.id||t.pinUrl&&a.pinUrl===t.pinUrl||a.thumbUrl===t.thumbUrl);if(s)return{added:!1,item:s};let i={id:t.id,thumbUrl:t.thumbUrl,hiResUrl:t.hiResCandidates[0]||t.thumbUrl,pinUrl:t.pinUrl,title:t.title||"Pinterest 参考图",savedAt:e};return this.items=[i,...this.items].slice(0,Tt),this.notify(),{added:!0,item:i}}remove(t){let e=this.items.filter(s=>s.id!==t);return e.length===this.items.length?!1:(this.items=e,this.notify(),!0)}clear(){this.items.length!==0&&(this.items=[],this.notify())}exportMarkdown(){return this.items.map((t,e)=>{let s=(t.title||`参考图 ${e+1}`).replace(/[\[\]]/g,""),i=t.pinUrl||t.hiResUrl||t.thumbUrl;return`- [${s}](${i})`}).join(`
`)}exportUrls(){return this.items.map(t=>t.pinUrl||t.hiResUrl||t.thumbUrl).join(`
`)}notify(){this.persistFn?.(this.items);for(let t of this.listeners)t()}};function v(n){if(!n||typeof n!="object")return!1;let t=n,e=t.tagName?.toUpperCase();return!!(e==="INPUT"||e==="TEXTAREA"||e==="SELECT"||t.isContentEditable)}function G(n){let t=n.key;if(!t||t==="Control"||t==="Shift"||t==="Alt"||t==="Meta")return null;let e=[];n.ctrlKey&&e.push("Ctrl"),n.metaKey&&e.push("Meta"),n.altKey&&e.push("Alt");let s;return n.code==="Space"||t===" "?(s="Space",n.shiftKey&&e.push("Shift")):t.startsWith("Arrow")?(s=t,n.shiftKey&&e.push("Shift")):/^[a-zA-Z]$/.test(t)?(s=t.toUpperCase(),n.shiftKey&&(n.ctrlKey||n.altKey||n.metaKey)&&e.push("Shift")):s=t,e.push(s),e.join("+")}function nt(n,t="Space"){return n.replace("Space",t).replace("ArrowUp","↑").replace("ArrowDown","↓").replace("ArrowLeft","←").replace("ArrowRight","→")}var U=class{map;isCapturing=!1;onAction;isLightboxOpen;onEscape;constructor(t,e,s,i){this.map={...t},this.onAction=e,this.isLightboxOpen=s,this.onEscape=i}updateMap(t){this.map={...t}}setCapturing(t){this.isCapturing=t}handleKeyDown=t=>{if(this.isCapturing)return;if(t.key==="Escape"&&this.isLightboxOpen()){t.preventDefault(),this.onEscape?.();return}let e=typeof t.composedPath=="function"?t.composedPath()[0]:t.target;if(v(e)||v(t.target)||v(typeof document<"u"?document.activeElement:null))return;let s=G(t);if(s){if(s==="Shift+ArrowUp"){t.preventDefault(),this.onAction("faster");return}if(s==="Shift+ArrowDown"){t.preventDefault(),this.onAction("slower");return}for(let[i,a]of Object.entries(this.map))if(a&&a.toLowerCase()===s.toLowerCase()){let r=i==="faster"||i==="slower";if(t.repeat&&!r){t.preventDefault(),t.stopPropagation?.();return}t.preventDefault(),t.stopPropagation?.(),this.onAction(i);return}}};handleKeyPress=t=>{if(this.isCapturing)return;let e=typeof t.composedPath=="function"?t.composedPath()[0]:t.target;if(v(e)||v(t.target)||v(typeof document<"u"?document.activeElement:null))return;let s=G(t);if(s){for(let i of Object.values(this.map))if(i&&i.toLowerCase()===s.toLowerCase()){t.preventDefault(),t.stopPropagation?.();return}}}};var at=["[data-pindrift-pin]",'[data-test-id="pin"]','[data-test-id="pinWrapper"]'].join(", "),St=['[data-pindrift-modal="open"]','[role="dialog"][aria-modal="true"]','[data-test-id="closeup-container"]','[data-test-id="pin-closeup-image"]'],$t=/^(promoted(\s+by)?|sponsored|ad|推广|赞助|广告)\b/i;function Vt(n,t){let e=[];if(t&&t!==n&&e.push(t),n&&/pinimg\.com\/(170x|236x|474x|564x)\//i.test(n)){let s=n.replace(/\/(170x|236x|474x|564x)\//i,"/originals/"),i=n.replace(/\/(170x|236x|474x|564x)\//i,"/736x/");e.push(s,i)}return n&&!e.includes(n)&&e.push(n),e}function xt(n){if(!n||!(n instanceof Element))return null;let t=n.closest(at);if(t instanceof HTMLElement)return t;let e=n.closest('[role="listitem"], [data-grid-item="true"]');return e instanceof HTMLElement&&e.querySelector("img")&&e.querySelector('a[href*="/pin/"]')?e:null}function rt(n=document){let t=Array.from(n.querySelectorAll(at));return t.length>0?t.filter(e=>!e.parentElement?.closest(at)):Array.from(n.querySelectorAll('[data-grid-item="true"], [role="listitem"]')).filter(e=>!!(e.querySelector("img")&&e.querySelector('a[href*="/pin/"]')))}function kt(n){if(n.dataset.pindriftPromoted==="true"||n.querySelector('[data-test-id*="promoted"], [data-test-id*="ad-badge"], [aria-label*="Promoted"], [aria-label*="推广"]'))return!0;let t=n.querySelectorAll("span, div, a"),e=0;for(let s of t){if(e>18)break;if(s.children.length>0)continue;let i=s.textContent?.trim();if(!(!i||i.length>36)&&(e++,$t.test(i)))return!0}return!1}function wt(n){let t=n.querySelector("img");if(!t)return null;let e=t.currentSrc||t.src||t.getAttribute("data-src")||"";if(!e)return null;let s=n.querySelector('a[href*="/pin/"]'),i=s?.href||n.dataset.pindriftUrl||"",a=i.match(/\/pin\/([^/?#]+)/),r=n.dataset.pindriftId||n.getAttribute("data-pin-id")||a?.[1]||e,o=t.dataset.pindriftHires||n.dataset.pindriftHires,d=n.dataset.pindriftTitle||t.alt?.trim()||s?.getAttribute("aria-label")?.trim()||"Pinterest 参考图";return{id:r,thumbUrl:e,hiResCandidates:Vt(e,o),pinUrl:i,title:d,element:n}}function Et(n){return/^\/pin\/[^/]+/.test(n)}var Mt="pindrift-host-styles",Zt=`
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
`,W=class{cb;styleEl=null;veilEl=null;observer=null;scanTimer=null;lastModalOpen=!1;lastPathname=location.pathname;settings;origPushState=null;origReplaceState=null;zenPeekActive=!1;constructor(t,e){this.settings=t,this.cb=e,this.mountHostStyles(),this.applySettings(t),this.setupSpaListeners(),this.setupMutationObserver(),window.addEventListener("pointermove",this.handleTopEdgePeek,{passive:!0})}mountHostStyles(){if(!document.getElementById(Mt)){let t=document.createElement("style");t.id=Mt,t.textContent=Zt,(document.head||document.documentElement).appendChild(t),this.styleEl=t}if(!document.getElementById("pindrift-dim-veil")){let t=document.createElement("div");t.id="pindrift-dim-veil",document.documentElement.appendChild(t),this.veilEl=t}}applySettings(t){let e=t.zenMode!==this.settings.zenMode;this.settings=t;let s=document.documentElement;s.dataset.pindriftZen=t.zenMode?"1":"0",s.dataset.pindriftDark=t.darkCanvas?"1":"0",s.dataset.pindriftClean=t.cleanCards?"1":"0",s.dataset.pindriftHideAds=t.hidePromoted?"1":"0",s.dataset.pindriftGray=t.grayscale?"1":"0",s.dataset.pindriftFlip=t.flipHorizontal?"1":"0";let i=Math.max(0,Math.min(.55,(100-t.brightness)/100));s.style.setProperty("--pindrift-dim-opacity",i.toFixed(3)),t.zenMode||(this.zenPeekActive=!1,s.dataset.pindriftZenPeek="0"),e&&setTimeout(()=>window.dispatchEvent(new Event("resize")),180),this.scanFeedEnhancements()}findPinAtEvent(t){let e=xt(t);return!e||this.settings.hidePromoted&&e.dataset.pindriftAdDetected==="1"?null:wt(e)}captureFeedSnapshot(){let t=window.scrollY||document.documentElement.scrollTop||0,e=window.innerHeight||document.documentElement.clientHeight||800,s=Math.max(document.documentElement.scrollHeight,document.body?document.body.scrollHeight:0),i=rt(),a=[];for(let r of i){if(this.settings.hidePromoted&&r.dataset.pindriftAdDetected==="1")continue;let o=r.getBoundingClientRect();if(o.width===0&&o.height===0)continue;let d=r.querySelector("img"),l=!0,u=!1;r.dataset.pindriftLoading==="true"?l=!1:r.dataset.pindriftBroken==="true"?(l=!1,u=!0):d&&(!!(d.currentSrc||d.src)&&d.complete?d.naturalWidth>0?l=!0:(l=!1,u=!0):l=!1),a.push({key:r,top:o.top,bottom:o.bottom,ready:l,broken:u})}return{scrollY:t,viewportHeight:e,scrollHeight:s,cards:a}}checkModalState(){let t=Et(location.pathname),e=!1;for(let i of St){let a=document.querySelector(i);if(a&&a.offsetParent!==null){e=!0;break}}let s=t||e;return s!==this.lastModalOpen&&(this.lastModalOpen=s,this.cb.onModalStateChange(s)),s}scanFeedEnhancements(){let t=rt();for(let e of t)if(e.dataset.pindriftCheckedAd!=="1"&&(kt(e)&&(e.dataset.pindriftAdDetected="1"),e.dataset.pindriftCheckedAd="1"),this.settings.calmVideos){let s=e.querySelectorAll("video");for(let i of s)if(i.muted=!0,!i.paused)try{i.pause()}catch{}}}setupMutationObserver(){let t=()=>{this.scanTimer===null&&(this.scanTimer=setTimeout(()=>{this.scanTimer=null,this.scanFeedEnhancements(),this.checkModalState()},220))};this.observer=new MutationObserver(t),document.body&&this.observer.observe(document.body,{childList:!0,subtree:!0}),t()}setupSpaListeners(){let t=()=>{location.pathname!==this.lastPathname&&(this.lastPathname=location.pathname,this.cb.onRouteChange(location.pathname)),this.checkModalState()};try{this.origPushState=history.pushState.bind(history),this.origReplaceState=history.replaceState.bind(history),history.pushState=(...e)=>{this.origPushState?.(...e),setTimeout(t,40)},history.replaceState=(...e)=>{this.origReplaceState?.(...e),setTimeout(t,40)}}catch{}window.addEventListener("popstate",t)}handleTopEdgePeek=t=>{!this.settings.zenMode||t.pointerType!=="mouse"||(!this.zenPeekActive&&t.clientY<=12?(this.zenPeekActive=!0,document.documentElement.dataset.pindriftZenPeek="1"):this.zenPeekActive&&t.clientY>88&&(this.zenPeekActive=!1,document.documentElement.dataset.pindriftZenPeek="0"))};dispose(){this.scanTimer!==null&&clearTimeout(this.scanTimer),this.observer?.disconnect(),window.removeEventListener("pointermove",this.handleTopEdgePeek),this.origPushState&&(history.pushState=this.origPushState),this.origReplaceState&&(history.replaceState=this.origReplaceState),this.styleEl?.remove(),this.veilEl?.remove()}};var Lt=`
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
`;var Y=class{el;hideTimer=null;constructor(t){this.el=document.createElement("div"),this.el.className="pd-toast",this.el.setAttribute("role","status"),this.el.setAttribute("aria-live","polite"),t.appendChild(this.el)}show(t,e=1150){this.el.textContent=t,this.el.classList.add("is-show"),this.hideTimer!==null&&clearTimeout(this.hideTimer),this.hideTimer=setTimeout(()=>{this.el.classList.remove("is-show"),this.hideTimer=null},e)}dispose(){this.hideTimer!==null&&clearTimeout(this.hideTimer),this.el.remove()}};function m(n,t=16){return`<svg width="${t}" height="${t}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${n}</svg>`}var h={play:(n=16)=>m('<polygon points="6 4 20 12 6 20 6 4" fill="currentColor" stroke="none"/>',n),pause:(n=16)=>m('<rect x="6" y="4" width="4" height="16" rx="1" fill="currentColor" stroke="none"/><rect x="14" y="4" width="4" height="16" rx="1" fill="currentColor" stroke="none"/>',n),rewind:(n=15)=>m('<polyline points="17 11 12 6 7 11"/><polyline points="17 18 12 13 7 18"/>',n),dirDown:(n=14)=>m('<line x1="12" y1="5" x2="12" y2="19"/><polyline points="19 12 12 19 5 12"/>',n),dirUp:(n=14)=>m('<line x1="12" y1="19" x2="12" y2="5"/><polyline points="5 12 12 5 19 12"/>',n),zen:(n=15)=>m('<path d="M8 3H5a2 2 0 0 0-2 2v3m18 0V5a2 2 0 0 0-2-2h-3m0 18h3a2 2 0 0 0 2-2v-3M3 16v3a2 2 0 0 0 2 2h3"/>',n),dark:(n=15)=>m('<path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z"/>',n),clean:(n=15)=>m('<rect x="3" y="3" width="18" height="18" rx="3"/><circle cx="9" cy="9" r="1.5"/><path d="M21 15l-5-5L5 21"/>',n),lock:(n=15)=>m('<rect x="4" y="11" width="16" height="10" rx="2"/><path d="M8 11V7a4 4 0 0 1 8 0v4"/>',n),unlock:(n=15)=>m('<rect x="4" y="11" width="16" height="10" rx="2"/><path d="M8 11V7a4 4 0 0 1 7.4-2"/>',n),gray:(n=15)=>m('<circle cx="12" cy="12" r="9"/><path d="M12 3a9 9 0 0 1 0 18z" fill="currentColor"/>',n),flip:(n=15)=>m('<polyline points="7 8 3 12 7 16"/><polyline points="17 8 21 12 17 16"/><line x1="12" y1="4" x2="12" y2="20" stroke-dasharray="2 3"/>',n),timer:(n=15)=>m('<circle cx="12" cy="13" r="8"/><polyline points="12 9 12 13 15 15"/><line x1="9" y1="2" x2="15" y2="2"/>',n),stash:(n=15)=>m('<polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"/>',n),stashFilled:(n=15)=>m('<polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2" fill="currentColor"/>',n),settings:(n=15)=>m('<circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 1 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 1 1-4 0v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 1 1-2.83-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 1 1 0-4h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 1 1 2.83-2.83l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 1 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 1 1 2.83 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9c.26.6.85 1 1.51 1H21a2 2 0 1 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1z"/>',n),peek:(n=15)=>m('<circle cx="11" cy="11" r="7"/><line x1="21" y1="21" x2="16.65" y2="16.65"/><line x1="11" y1="8" x2="11" y2="14"/><line x1="8" y1="11" x2="14" y2="11"/>',n),pip:(n=15)=>m('<rect x="3" y="4" width="18" height="16" rx="2"/><rect x="11" y="11" width="8" height="6" rx="1" fill="currentColor" stroke="none"/>',n),grid:(n=15)=>m('<rect x="3" y="3" width="18" height="18" rx="2"/><line x1="9" y1="3" x2="9" y2="21"/><line x1="15" y1="3" x2="15" y2="21"/><line x1="3" y1="9" x2="21" y2="9"/><line x1="3" y1="15" x2="21" y2="15"/>',n),close:(n=15)=>m('<line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/>',n),minus:(n=15)=>m('<line x1="5" y1="12" x2="19" y2="12"/>',n),edgeHide:(n=15)=>m('<polyline points="13 17 18 12 13 7"/><polyline points="6 17 11 12 6 7"/>',n),external:(n=14)=>m('<path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6"/><polyline points="15 3 21 3 21 9"/><line x1="10" y1="14" x2="21" y2="3"/>',n),copy:(n=14)=>m('<rect x="9" y="9" width="13" height="13" rx="2"/><path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"/>',n),trash:(n=14)=>m('<polyline points="3 6 5 6 21 6"/><path d="M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6"/><path d="M10 11v6M14 11v6"/>',n),opacity:(n=14)=>m('<circle cx="12" cy="12" r="9"/><path d="M12 3v18" stroke-dasharray="2 2"/>',n),grip:(n=14)=>m('<circle cx="9" cy="6" r="1.2" fill="currentColor" stroke="none"/><circle cx="15" cy="6" r="1.2" fill="currentColor" stroke="none"/><circle cx="9" cy="12" r="1.2" fill="currentColor" stroke="none"/><circle cx="15" cy="12" r="1.2" fill="currentColor" stroke="none"/><circle cx="9" cy="18" r="1.2" fill="currentColor" stroke="none"/><circle cx="15" cy="18" r="1.2" fill="currentColor" stroke="none"/>',n)};var Xt=[["toggle","scToggle"],["slower","scSlower"],["faster","scFaster"],["rewind","scRewind"],["peek","scPeek"],["stash","scStash"],["zen","scZen"],["dark","scDark"],["gray","scGray"],["flip","scFlip"],["lockHover","scLockHover"]],K=class{wrapEl;i18n;cb;unsubI18n;settings;snapshot;stashCount=0;settingsOpen=!1;recordingAction=null;dimTimer=null;statusDots=[];statusTextEl=null;playBtns=[];sliderEl=null;presetBtns=new Map;miniSpeedEl=null;edgeStripEl=null;timerTileLabel=null;timerTileBtn=null;stashBadgeEls=[];dirBtn=null;tileMap=new Map;constructor(t,e,s,i,a){this.i18n=e,this.settings=s,this.snapshot=i,this.cb=a,this.wrapEl=document.createElement("div"),this.wrapEl.className="pd-capsule-wrap",t.appendChild(this.wrapEl),this.renderMode(),this.applyDockPosition(),this.scheduleAutoDim(),this.unsubI18n=this.i18n.subscribe(()=>{this.renderMode(),this.applyDockPosition()}),window.addEventListener("resize",this.handleWindowResize),window.addEventListener("keydown",this.handleKeyCapture,!0)}updateSettings(t){let e=t.capsuleMode!==this.settings.capsuleMode,s=t.language!==this.settings.language,i=t.dockEdge!==this.settings.dockEdge||t.dockYRatio!==this.settings.dockYRatio;this.settings=t,e||s?this.renderMode():this.syncControls(),(i||e)&&this.applyDockPosition()}updateSnapshot(t){let e=this.snapshot.statusKind==="running";this.snapshot=t;for(let i of this.statusDots)i.setAttribute("data-status",t.statusKind);this.edgeStripEl&&this.edgeStripEl.setAttribute("data-status",t.statusKind),this.statusTextEl&&(this.statusTextEl.textContent=t.statusText),this.miniSpeedEl&&(t.statusKind==="running"?this.miniSpeedEl.textContent=`${Math.round(this.settings.speed)}px/s`:t.statusKind==="buffering"?this.miniSpeedEl.textContent=this.i18n.t("statusMiniBuffering"):t.statusKind==="paused_temp"?this.miniSpeedEl.textContent=this.i18n.t("statusMiniPausedTemp"):t.statusKind==="ended"?this.miniSpeedEl.textContent=this.i18n.t("statusMiniEnded"):this.miniSpeedEl.textContent="PinDrift");let s=!t.isManuallyPaused&&t.statusKind!=="ended";for(let i of this.playBtns)i.classList.toggle("is-running",s),i.innerHTML=s?h.pause(14):h.play(14),i.title=s?this.i18n.t("pauseTitle"):this.i18n.t("playTitle");this.timerTileLabel&&this.timerTileBtn&&(t.sleepRemainingSec!==null?(this.timerTileLabel.textContent=yt(t.sleepRemainingSec),this.timerTileBtn.classList.add("is-active")):(this.timerTileLabel.textContent=this.i18n.t("tileTimer"),this.timerTileBtn.classList.remove("is-active"))),!e&&t.statusKind==="running"?this.scheduleAutoDim():t.statusKind!=="running"&&this.settings.capsuleMode==="expanded"&&this.wrapEl.classList.remove("is-dimmed")}updateStashCount(t){this.stashCount=t;for(let e of this.stashBadgeEls)e.textContent=String(t),e.style.display=t>0?"inline-flex":"none"}resetDockPosition(){this.cb.onSettingPatch({capsuleMode:"expanded",dockEdge:"right",dockYRatio:.72})}setMode(t){t!=="expanded"&&(this.settingsOpen=!1,this.stopRecording()),this.cb.onSettingPatch({capsuleMode:t})}renderMode(){this.wrapEl.innerHTML="",this.statusDots=[],this.playBtns=[],this.stashBadgeEls=[],this.presetBtns.clear(),this.tileMap.clear(),this.statusTextEl=null,this.sliderEl=null,this.miniSpeedEl=null,this.edgeStripEl=null,this.timerTileLabel=null,this.timerTileBtn=null,this.dirBtn=null,this.settings.capsuleMode==="edge"?this.renderEdgeStrip():this.settings.capsuleMode==="mini"?this.renderMiniPill():this.renderExpandedPanel(),this.syncControls(),this.updateSnapshot(this.snapshot),this.updateStashCount(this.stashCount)}renderEdgeStrip(){let t=document.createElement("button");t.className="pd-edge-strip",t.title=this.i18n.t("expandEdgeTitle");let e=document.createElement("span");e.className="pd-edge-bar",t.appendChild(e),t.addEventListener("click",()=>this.setMode("mini")),this.attachDrag(t),this.edgeStripEl=t,this.wrapEl.appendChild(t)}renderMiniPill(){let t=document.createElement("div");t.className="pd-mini";let e=document.createElement("button");e.className="pd-play-btn",e.addEventListener("pointerdown",l=>l.stopPropagation()),e.addEventListener("click",l=>{l.stopPropagation(),e.blur(),this.cb.onTogglePlay()}),this.playBtns.push(e);let s=document.createElement("span");s.className="pd-status-dot",this.statusDots.push(s);let i=document.createElement("button");i.type="button",i.className="pd-mini-label",i.title=this.i18n.t("expandPanelTitle");let a=document.createElement("span");this.miniSpeedEl=a;let r=document.createElement("span");r.className="pd-mini-badges";let o=document.createElement("span");o.className="pd-dot-tag pd-mini-stash-badge",o.title=this.i18n.t("openStashDirectTitle"),o.style.display="none",o.addEventListener("pointerdown",l=>l.stopPropagation()),o.addEventListener("click",l=>{l.stopPropagation(),this.cb.onToggleStashDrawer()}),this.stashBadgeEls.push(o),r.appendChild(o),i.append(s,a,r),i.addEventListener("click",()=>this.setMode("expanded"));let d=document.createElement("button");d.className="pd-mini-expand-btn",d.title=this.i18n.t("collapseEdgeTitle"),d.innerHTML=h.edgeHide(13),d.addEventListener("pointerdown",l=>l.stopPropagation()),d.addEventListener("click",l=>{l.stopPropagation(),this.setMode("edge")}),t.append(e,i,d),this.attachDrag(t),this.wrapEl.appendChild(t)}renderExpandedPanel(){let t=document.createElement("div");t.className="pd-panel";let e=document.createElement("div");e.className="pd-panel-header";let s=document.createElement("span");s.className="pd-drag-handle",s.title=this.i18n.t("dragHandleTitle"),s.innerHTML=h.grip(14),this.attachDrag(s);let i=document.createElement("button");i.className="pd-play-btn",i.addEventListener("click",()=>{i.blur(),this.cb.onTogglePlay()}),this.playBtns.push(i);let a=document.createElement("div");a.className="pd-status-block";let r=document.createElement("span");r.className="pd-status-dot",this.statusDots.push(r);let o=document.createElement("span");o.className="pd-status-text",this.statusTextEl=o,a.append(r,o);let d=document.createElement("div");d.className="pd-header-actions";let l=document.createElement("button");l.className="pd-icon-btn",l.classList.toggle("is-active",this.settingsOpen),l.title=this.i18n.t("settingsTitle"),l.innerHTML=h.settings(14),l.addEventListener("click",()=>{this.settingsOpen=!this.settingsOpen,this.settingsOpen||this.stopRecording(),this.renderMode()});let u=document.createElement("button");u.className="pd-icon-btn",u.title=this.i18n.t("collapseMiniTitle"),u.innerHTML=h.minus(14),u.addEventListener("click",()=>this.setMode("mini"));let g=document.createElement("button");g.className="pd-icon-btn",g.title=this.i18n.t("collapseEdgeTitle"),g.innerHTML=h.edgeHide(14),g.addEventListener("click",()=>this.setMode("edge")),d.append(l,u,g),e.append(s,i,a,d);let p=document.createElement("div");p.className="pd-speed-box";let c=document.createElement("div");c.className="pd-slider-row";let f=document.createElement("input");f.type="range",f.className="pd-slider",f.min="0",f.max="1000",f.value=String(Math.round(et(this.settings.speed)*1e3)),f.addEventListener("input",()=>{let x=bt(Number(f.value)/1e3);this.cb.onSpeedChange(x)}),this.sliderEl=f,c.appendChild(f);let y=document.createElement("div");y.className="pd-presets";for(let x of ft){let k=document.createElement("button");k.className="pd-preset-btn";let dt=this.i18n.t(x.labelKey);k.textContent=dt,k.title=`${dt} (${x.speed} px/s)`,k.addEventListener("click",()=>this.cb.onSpeedChange(x.speed)),this.presetBtns.set(x.speed,k),y.appendChild(k)}p.append(c,y);let M=document.createElement("div");M.className="pd-quick-strip";let T=document.createElement("button");T.className="pd-chip-btn",T.innerHTML=`${h.rewind(13)} ${this.i18n.t("chipRewind")}`,T.title=this.i18n.t("chipRewindTitle"),T.addEventListener("click",()=>this.cb.onRewind());let L=document.createElement("button");L.className="pd-chip-btn",L.title=this.i18n.t("chipDirTitle"),L.addEventListener("click",()=>this.cb.onDirectionToggle()),this.dirBtn=L;let S=document.createElement("button");S.className="pd-chip-btn",S.style.position="relative",S.title=this.i18n.t("chipStashTitle"),S.innerHTML=`${h.stash(13)} ${this.i18n.t("chipStash")}`;let C=document.createElement("span");C.className="pd-dot-tag",C.style.display="none",this.stashBadgeEls.push(C),S.appendChild(C),S.addEventListener("click",()=>this.cb.onToggleStashDrawer()),M.append(T,L,S);let q=document.createElement("div");q.className="pd-toggles-grid",q.append(this.makeTile("zen",h.zen(14),this.i18n.t("tileZen"),this.i18n.t("tileZenTitle"),()=>this.cb.onSettingPatch({zenMode:!this.settings.zenMode})),this.makeTile("dark",h.dark(14),this.i18n.t("tileDark"),this.i18n.t("tileDarkTitle"),()=>this.cb.onSettingPatch({darkCanvas:!this.settings.darkCanvas})),this.makeTile("clean",h.clean(14),this.i18n.t("tileClean"),this.i18n.t("tileCleanTitle"),()=>this.cb.onSettingPatch({cleanCards:!this.settings.cleanCards})),this.makeTile("lockHover",h.lock(14),this.i18n.t("tileLockHover"),this.i18n.t("tileLockHoverTitle"),()=>this.cb.onSettingPatch({lockHover:!this.settings.lockHover})),this.makeTile("gray",h.gray(14),this.i18n.t("tileGray"),this.i18n.t("tileGrayTitle"),()=>this.cb.onSettingPatch({grayscale:!this.settings.grayscale})),this.makeTile("flip",h.flip(14),this.i18n.t("tileFlip"),this.i18n.t("tileFlipTitle"),()=>this.cb.onSettingPatch({flipHorizontal:!this.settings.flipHorizontal})),this.makeTimerTile(),this.makeTile("calmVideos",h.peek(14),this.i18n.t("tileCalmVideos"),this.i18n.t("tileCalmVideosTitle"),()=>this.cb.onSettingPatch({calmVideos:!this.settings.calmVideos}))),t.append(e,p,M,q),this.settingsOpen&&t.appendChild(this.buildSettingsSection()),this.wrapEl.appendChild(t)}makeTile(t,e,s,i,a){let r=document.createElement("button");return r.className="pd-tile-btn",r.title=i,r.innerHTML=`${e}<span>${s}</span>`,r.addEventListener("click",a),this.tileMap.set(t,r),r}makeTimerTile(){let t=document.createElement("button");t.className="pd-tile-btn",t.title=this.i18n.t("tileTimerTitle"),t.innerHTML=h.timer(14);let e=document.createElement("span");return e.textContent=this.i18n.t("tileTimer"),t.appendChild(e),t.addEventListener("click",()=>this.cb.onCycleSleepTimer()),this.timerTileBtn=t,this.timerTileLabel=e,t}buildSettingsSection(){let t=document.createElement("div");t.className="pd-settings",t.appendChild(this.makeSectionTitle(this.i18n.t("secLanguage")));let e=document.createElement("div");e.className="pd-setting-row";let s=document.createElement("span");s.textContent=this.i18n.t("setLanguage");let i=document.createElement("select");i.className="pd-select",i.setAttribute("aria-label",this.i18n.t("setLanguage"));for(let o of J){let d=document.createElement("option");d.value=o.value,d.textContent=o.label,o.value===this.settings.language&&(d.selected=!0),i.appendChild(d)}i.addEventListener("change",()=>{let o=i.value,d=J.find(l=>l.value===o)?.label??o;this.cb.onSettingPatch({language:o}),this.cb.onToast(this.i18n.t("toastLanguageChanged",{lang:d}))}),e.append(s,i),t.appendChild(e),t.appendChild(this.makeSectionTitle(this.i18n.t("secVisual"))),t.appendChild(this.makeSwitchRow(this.i18n.t("setHidePromoted"),this.settings.hidePromoted,o=>this.cb.onSettingPatch({hidePromoted:o}))),t.appendChild(this.makeRangeRow(this.i18n.t("setBrightness"),`${this.settings.brightness}%`,55,100,5,this.settings.brightness,o=>this.cb.onSettingPatch({brightness:o}))),t.appendChild(this.makeSectionTitle(this.i18n.t("secRhythm"))),t.appendChild(this.makeRangeRow(this.i18n.t("setHoverDelay"),`${this.settings.hoverDelayMs}ms`,0,600,50,this.settings.hoverDelayMs,o=>this.cb.onSettingPatch({hoverDelayMs:o}))),t.appendChild(this.makeRangeRow(this.i18n.t("setResumeDelay"),`${(this.settings.resumeDelayMs/1e3).toFixed(1)}s`,200,2e3,100,this.settings.resumeDelayMs,o=>this.cb.onSettingPatch({resumeDelayMs:o}))),t.appendChild(this.makeRangeRow(this.i18n.t("setManualCooldown"),`${(this.settings.manualCooldownMs/1e3).toFixed(1)}s`,2e3,8e3,500,this.settings.manualCooldownMs,o=>this.cb.onSettingPatch({manualCooldownMs:o}))),t.appendChild(this.makeSwitchRow(this.i18n.t("setTouchHold"),this.settings.touchHoldEnabled,o=>this.cb.onSettingPatch({touchHoldEnabled:o}))),t.appendChild(this.makeSwitchRow(this.i18n.t("setWakeLock"),this.settings.wakeLockEnabled,o=>this.cb.onSettingPatch({wakeLockEnabled:o}))),t.appendChild(this.makeSwitchRow(this.i18n.t("setAutoResume"),this.settings.autoResumeOnLoad,o=>this.cb.onSettingPatch({autoResumeOnLoad:o}))),t.appendChild(this.makeSectionTitle(this.i18n.t("secShortcuts")));let a=this.i18n.t("spaceKeyName");for(let[o,d]of Xt){let l=document.createElement("div");l.className="pd-setting-row";let u=document.createElement("span");u.textContent=this.i18n.t(d);let g=document.createElement("button");g.className="pd-key-btn";let p=this.recordingAction===o;g.classList.toggle("is-recording",p),g.textContent=p?this.i18n.t("keyRecording"):nt(this.settings.shortcuts[o]||this.i18n.t("keyUnset"),a),g.addEventListener("click",()=>{this.recordingAction===o?this.stopRecording():(this.recordingAction=o,this.cb.onShortcutCapturingChange(!0)),this.renderMode()}),l.append(u,g),t.appendChild(l)}let r=document.createElement("button");return r.className="pd-link-btn",r.textContent=this.i18n.t("keyResetDefaults"),r.addEventListener("click",()=>{this.stopRecording(),this.cb.onSettingPatch({shortcuts:{...w}}),this.cb.onToast(this.i18n.t("toastShortcutReset")),this.renderMode()}),t.appendChild(r),t}makeSectionTitle(t){let e=document.createElement("div");return e.className="pd-sec-title",e.textContent=t,e}makeSwitchRow(t,e,s){let i=document.createElement("div");i.className="pd-setting-row";let a=document.createElement("span");a.textContent=t;let r=document.createElement("button");return r.className="pd-switch",r.classList.toggle("is-on",e),r.setAttribute("role","switch"),r.setAttribute("aria-checked",String(e)),r.addEventListener("click",()=>{let o=!r.classList.contains("is-on");r.classList.toggle("is-on",o),r.setAttribute("aria-checked",String(o)),s(o)}),i.append(a,r),i}makeRangeRow(t,e,s,i,a,r,o){let d=document.createElement("div");d.className="pd-setting-col";let l=document.createElement("div");l.className="pd-setting-meta";let u=document.createElement("span");u.textContent=t;let g=document.createElement("span");g.textContent=e,l.append(u,g);let p=document.createElement("input");return p.type="range",p.className="pd-slider",p.min=String(s),p.max=String(i),p.step=String(a),p.value=String(r),p.addEventListener("input",()=>{let c=Number(p.value);g.textContent=i<=100?`${c}%`:i>=2e3?`${(c/1e3).toFixed(1)}s`:`${c}ms`,o(c)}),d.append(l,p),d}syncControls(){this.sliderEl&&(this.sliderEl.value=String(Math.round(et(this.settings.speed)*1e3)));for(let[t,e]of this.presetBtns)e.classList.toggle("is-active",Math.abs(this.settings.speed-t)<=3);if(this.dirBtn){let t=this.settings.direction===-1;this.dirBtn.classList.toggle("is-active",t),this.dirBtn.innerHTML=t?`${h.dirUp(13)} ${this.i18n.t("chipDirUp")}`:`${h.dirDown(13)} ${this.i18n.t("chipDirDown")}`}this.tileMap.get("zen")?.classList.toggle("is-active",this.settings.zenMode),this.tileMap.get("dark")?.classList.toggle("is-active",this.settings.darkCanvas),this.tileMap.get("clean")?.classList.toggle("is-active",this.settings.cleanCards),this.tileMap.get("lockHover")?.classList.toggle("is-active",this.settings.lockHover),this.tileMap.get("gray")?.classList.toggle("is-active",this.settings.grayscale),this.tileMap.get("flip")?.classList.toggle("is-active",this.settings.flipHorizontal),this.tileMap.get("calmVideos")?.classList.toggle("is-active",this.settings.calmVideos)}applyDockPosition(){let t=window.innerHeight||800,e=this.wrapEl.offsetHeight||44,s=this.settings.capsuleMode==="edge"?2:12,i=14,a=Math.max(20,t-e-18),r=Math.round(Math.max(i,Math.min(a,t*this.settings.dockYRatio-e/2)));this.wrapEl.style.top=`${r}px`,this.settings.dockEdge==="left"?(this.wrapEl.style.left=`${s}px`,this.wrapEl.style.right="auto"):(this.wrapEl.style.right=`${s}px`,this.wrapEl.style.left="auto")}attachDrag(t){let e=null,s=0,i=0,a=0,r=0,o=!1,d=u=>{if(e!==u.pointerId)return;let g=u.clientX-s,p=u.clientY-i;if(!(!o&&Math.hypot(g,p)<6)){if(!o){o=!0,this.wrapEl.classList.add("is-dragging");try{t.setPointerCapture(u.pointerId)}catch{}}this.wrapEl.style.left=`${Math.max(4,Math.min(window.innerWidth-this.wrapEl.offsetWidth-4,a+g))}px`,this.wrapEl.style.right="auto",this.wrapEl.style.top=`${Math.max(8,Math.min(window.innerHeight-this.wrapEl.offsetHeight-8,r+p))}px`}},l=u=>{if(e!==u.pointerId||(e=null,window.removeEventListener("pointermove",d),window.removeEventListener("pointerup",l),window.removeEventListener("pointercancel",l),this.wrapEl.classList.remove("is-dragging"),!o))return;let g=T=>{T.stopPropagation(),T.preventDefault()};this.wrapEl.addEventListener("click",g,{capture:!0,once:!0}),setTimeout(()=>this.wrapEl.removeEventListener("click",g,!0),60);let p=this.wrapEl.getBoundingClientRect(),c=p.left+p.width/2,f=p.top+p.height/2,y=c<window.innerWidth/2?"left":"right",M=Math.max(.08,Math.min(.92,f/(window.innerHeight||800)));this.cb.onSettingPatch({dockEdge:y,dockYRatio:M})};t.addEventListener("pointerdown",u=>{if(u.button!==0)return;e=u.pointerId,s=u.clientX,i=u.clientY;let g=this.wrapEl.getBoundingClientRect();a=g.left,r=g.top,o=!1,window.addEventListener("pointermove",d),window.addEventListener("pointerup",l),window.addEventListener("pointercancel",l)})}scheduleAutoDim(){this.dimTimer!==null&&clearTimeout(this.dimTimer),this.wrapEl.classList.remove("is-dimmed"),this.dimTimer=setTimeout(()=>{(this.settings.capsuleMode!=="expanded"||this.snapshot.statusKind==="running")&&this.wrapEl.classList.add("is-dimmed")},3200)}handleWindowResize=()=>{this.applyDockPosition()};handleKeyCapture=t=>{if(!this.recordingAction)return;if(t.preventDefault(),t.stopPropagation(),t.key==="Escape"){this.stopRecording(),this.renderMode();return}let e=G(t);if(!e)return;let s=this.recordingAction;this.stopRecording();let i={...this.settings.shortcuts,[s]:e};this.cb.onSettingPatch({shortcuts:i}),this.cb.onToast(this.i18n.t("toastShortcutSet",{key:nt(e,this.i18n.t("spaceKeyName"))})),this.renderMode()};stopRecording(){this.recordingAction!==null&&(this.recordingAction=null,this.cb.onShortcutCapturingChange(!1))}dispose(){this.unsubI18n(),this.dimTimer!==null&&clearTimeout(this.dimTimer),window.removeEventListener("resize",this.handleWindowResize),window.removeEventListener("keydown",this.handleKeyCapture,!0),this.wrapEl.remove()}};var ot=["none","thirds","golden","crosshair"],jt={none:"lbGridNone",thirds:"lbGridThirds",golden:"lbGridGolden",crosshair:"lbGridCrosshair"};function qt(n){return n==="none"?"":n==="thirds"?`<svg width="100%" height="100%" viewBox="0 0 100 100" preserveAspectRatio="none">
      <line x1="33.33" y1="0" x2="33.33" y2="100" stroke="rgba(255,255,255,0.55)" stroke-width="0.4"/>
      <line x1="66.67" y1="0" x2="66.67" y2="100" stroke="rgba(255,255,255,0.55)" stroke-width="0.4"/>
      <line x1="0" y1="33.33" x2="100" y2="33.33" stroke="rgba(255,255,255,0.55)" stroke-width="0.4"/>
      <line x1="0" y1="66.67" x2="100" y2="66.67" stroke="rgba(255,255,255,0.55)" stroke-width="0.4"/>
    </svg>`:n==="golden"?`<svg width="100%" height="100%" viewBox="0 0 100 100" preserveAspectRatio="none">
      <line x1="38.2" y1="0" x2="38.2" y2="100" stroke="rgba(251,191,36,0.65)" stroke-width="0.45"/>
      <line x1="61.8" y1="0" x2="61.8" y2="100" stroke="rgba(251,191,36,0.65)" stroke-width="0.45"/>
      <line x1="0" y1="38.2" x2="100" y2="38.2" stroke="rgba(251,191,36,0.65)" stroke-width="0.45"/>
      <line x1="0" y1="61.8" x2="100" y2="61.8" stroke="rgba(251,191,36,0.65)" stroke-width="0.45"/>
    </svg>`:`<svg width="100%" height="100%" viewBox="0 0 100 100" preserveAspectRatio="none">
    <line x1="50" y1="0" x2="50" y2="100" stroke="rgba(255,255,255,0.55)" stroke-width="0.4" stroke-dasharray="2 2"/>
    <line x1="0" y1="50" x2="100" y2="50" stroke="rgba(255,255,255,0.55)" stroke-width="0.4" stroke-dasharray="2 2"/>
    <line x1="0" y1="0" x2="100" y2="100" stroke="rgba(255,255,255,0.28)" stroke-width="0.35"/>
    <line x1="100" y1="0" x2="0" y2="100" stroke="rgba(255,255,255,0.28)" stroke-width="0.35"/>
  </svg>`}var $=class{rootEl;stageEl;mediaWrap;imgEl;gridEl;hdBadge;closeBtn;zoomBtn;grayBtn;flipBtn;gridBtn;pipBtn;stashBtn;openPinBtn;i18n;cb;unsubI18n;openState=!1;currentPin=null;activeUrl="";hdKind="none";openSession=0;scale=1;panX=0;panY=0;isPanning=!1;panStartX=0;panStartY=0;panOriginX=0;panOriginY=0;gray=!1;flip=!1;grid="none";constructor(t,e,s){this.i18n=e,this.cb=s,this.rootEl=document.createElement("div"),this.rootEl.className="pd-lightbox",this.hdBadge=document.createElement("div"),this.hdBadge.className="pd-lb-hd-badge",this.closeBtn=document.createElement("button"),this.closeBtn.className="pd-lb-close",this.closeBtn.innerHTML=h.close(18),this.closeBtn.addEventListener("click",()=>this.close()),this.stageEl=document.createElement("div"),this.stageEl.className="pd-lb-stage",this.mediaWrap=document.createElement("div"),this.mediaWrap.className="pd-lb-media-wrap",this.imgEl=document.createElement("img"),this.imgEl.className="pd-lb-img",this.imgEl.alt="PinDrift Preview",this.gridEl=document.createElement("div"),this.gridEl.className="pd-lb-grid-overlay",this.mediaWrap.append(this.imgEl,this.gridEl),this.stageEl.appendChild(this.mediaWrap);let i=document.createElement("div");i.className="pd-lb-toolbar",this.zoomBtn=this.makeBtn("100%",()=>this.resetTransform()),this.grayBtn=this.makeBtn("",()=>{this.gray=!this.gray,this.syncVisuals()}),this.flipBtn=this.makeBtn("",()=>{this.flip=!this.flip,this.syncVisuals()}),this.gridBtn=this.makeBtn("",()=>{let o=(ot.indexOf(this.grid)+1)%ot.length;this.grid=ot[o],this.syncVisuals()}),this.pipBtn=this.makeBtn("",()=>{this.currentPin&&(this.cb.onPinToCorner(this.currentPin,this.activeUrl,this.gray,this.flip),this.close())}),this.stashBtn=this.makeBtn("",()=>{if(!this.currentPin)return;let o=this.cb.onStash(this.currentPin);this.syncStashBtn(),this.cb.onToast(o?this.i18n.t("toastStashedSingle"):this.i18n.t("toastAlreadyStashed"))}),this.openPinBtn=this.makeBtn("",()=>{this.currentPin?.pinUrl&&window.open(this.currentPin.pinUrl,"_blank","noopener,noreferrer")});let a=document.createElement("span");a.className="pd-lb-sep";let r=document.createElement("span");r.className="pd-lb-sep",i.append(this.zoomBtn,a,this.grayBtn,this.flipBtn,this.gridBtn,r,this.pipBtn,this.stashBtn,this.openPinBtn),this.rootEl.append(this.hdBadge,this.closeBtn,this.stageEl,i),t.appendChild(this.rootEl),this.syncLocalizedLabels(),this.unsubI18n=this.i18n.subscribe(()=>this.syncLocalizedLabels()),this.bindInteractions()}makeBtn(t,e){let s=document.createElement("button");return s.className="pd-lb-btn",s.innerHTML=t,s.addEventListener("click",i=>{i.stopPropagation(),e()}),s}syncLocalizedLabels(){this.closeBtn.title=this.i18n.t("lbCloseTitle"),this.zoomBtn.title=this.i18n.t("lbResetZoomTitle"),this.grayBtn.innerHTML=`${h.gray(14)} ${this.i18n.t("lbGray")}`,this.grayBtn.title=this.i18n.t("lbGrayTitle"),this.flipBtn.innerHTML=`${h.flip(14)} ${this.i18n.t("lbFlip")}`,this.flipBtn.title=this.i18n.t("lbFlipTitle"),this.gridBtn.title=this.i18n.t("lbGridTitle"),this.pipBtn.innerHTML=`${h.pip(14)} ${this.i18n.t("lbPip")}`,this.pipBtn.title=this.i18n.t("lbPipTitle"),this.stashBtn.title=this.i18n.t("lbStashTitle"),this.openPinBtn.innerHTML=`${h.external(14)} ${this.i18n.t("lbOpenPin")}`,this.openPinBtn.title=this.i18n.t("lbOpenPinTitle"),this.renderHdBadge(),this.syncVisuals(),this.syncStashBtn()}renderHdBadge(){let t=`<span>${this.i18n.t("lbBadge")}</span>`;this.hdKind==="orig"?this.hdBadge.innerHTML=`${t}<span class="pd-lb-hd-pill">${this.i18n.t("lbHdOriginal")}</span>`:this.hdKind==="736"?this.hdBadge.innerHTML=`${t}<span class="pd-lb-hd-pill">${this.i18n.t("lbHd736")}</span>`:this.hdBadge.innerHTML=t}bindInteractions(){this.stageEl.addEventListener("click",e=>{e.target===this.stageEl&&this.close()}),this.stageEl.addEventListener("wheel",e=>{e.preventDefault();let s=e.deltaY<0?1.14:1/1.14;this.scale=Math.max(.5,Math.min(4.5,this.scale*s)),Math.abs(this.scale-1)<.04&&(this.scale=1,this.panX=0,this.panY=0),this.applyTransform()},{passive:!1}),this.mediaWrap.addEventListener("dblclick",e=>{e.stopPropagation(),this.scale>1.1?this.resetTransform():(this.scale=2,this.applyTransform())}),this.mediaWrap.addEventListener("pointerdown",e=>{e.button===0&&(e.stopPropagation(),this.isPanning=!0,this.panStartX=e.clientX,this.panStartY=e.clientY,this.panOriginX=this.panX,this.panOriginY=this.panY,this.stageEl.classList.add("is-panning"),this.mediaWrap.setPointerCapture(e.pointerId))}),this.mediaWrap.addEventListener("pointermove",e=>{this.isPanning&&(this.panX=this.panOriginX+(e.clientX-this.panStartX),this.panY=this.panOriginY+(e.clientY-this.panStartY),this.applyTransform())});let t=()=>{this.isPanning=!1,this.stageEl.classList.remove("is-panning")};this.mediaWrap.addEventListener("pointerup",t),this.mediaWrap.addEventListener("pointercancel",t)}isOpen(){return this.openState}getCurrentPin(){return this.currentPin}open(t,e,s){this.openSession++;let i=this.openSession;this.currentPin=t,this.activeUrl=t.thumbUrl,this.hdKind="none",this.gray=e,this.flip=s,this.resetTransform(),this.imgEl.src=t.thumbUrl,this.openPinBtn.style.display=t.pinUrl?"inline-flex":"none",this.renderHdBadge(),this.syncVisuals(),this.syncStashBtn(),this.openState=!0,this.rootEl.classList.add("is-open"),this.cb.onOpenChange(!0),this.upgradeResolution(t.hiResCandidates,i)}close(){this.openState&&(this.openState=!1,this.openSession++,this.rootEl.classList.remove("is-open"),this.cb.onOpenChange(!1))}async upgradeResolution(t,e){for(let s of t){if(!s||s===this.activeUrl)continue;let i=await this.probeImage(s);if(e!==this.openSession||!this.openState)return;if(i){this.activeUrl=s,this.imgEl.src=s,this.hdKind=s.includes("/originals/")?"orig":"736",this.renderHdBadge();return}}}probeImage(t){return new Promise(e=>{let s=new Image,i=setTimeout(()=>e(!1),6e3);s.onload=()=>{clearTimeout(i),e(s.naturalWidth>0)},s.onerror=()=>{clearTimeout(i),e(!1)},s.src=t})}resetTransform(){this.scale=1,this.panX=0,this.panY=0,this.applyTransform()}applyTransform(){this.mediaWrap.style.transform=`translate3d(${this.panX}px, ${this.panY}px, 0) scale(${this.scale})`,this.zoomBtn.textContent=`${Math.round(this.scale*100)}%`}syncVisuals(){this.imgEl.classList.toggle("is-gray",this.gray),this.imgEl.classList.toggle("is-flip",this.flip),this.grayBtn.classList.toggle("is-active",this.gray),this.flipBtn.classList.toggle("is-active",this.flip),this.gridBtn.classList.toggle("is-active",this.grid!=="none"),this.gridBtn.innerHTML=`${h.grid(14)} ${this.i18n.t(jt[this.grid])}`,this.gridEl.innerHTML=qt(this.grid)}syncStashBtn(){let t=this.currentPin?this.cb.isStashed(this.currentPin):!1;this.stashBtn.classList.toggle("is-active",t),this.stashBtn.innerHTML=`${t?h.stashFilled(14):h.stash(14)} ${t?this.i18n.t("lbStashed"):this.i18n.t("lbStash")}`}dispose(){this.unsubI18n(),this.rootEl.remove()}};var Pt=[1,.78,.52],V=class{rootEl;barEl;titleEl;imgEl;grayBtn;flipBtn;opacityBtn;expandBtn;closeBtn;resizeEl;i18n;cb;unsubI18n;pin=null;gray=!1;flip=!1;opacityIdx=0;left=20;top=80;width=230;height=290;constructor(t,e,s){this.i18n=e,this.cb=s,this.rootEl=document.createElement("div"),this.rootEl.className="pd-pip",this.barEl=document.createElement("div"),this.barEl.className="pd-pip-bar",this.titleEl=document.createElement("span"),this.titleEl.className="pd-pip-title";let i=document.createElement("div");i.className="pd-pip-actions",this.grayBtn=this.makeBarBtn(h.gray(13),()=>{this.gray=!this.gray,this.syncVisuals()}),this.flipBtn=this.makeBarBtn(h.flip(13),()=>{this.flip=!this.flip,this.syncVisuals()}),this.opacityBtn=this.makeBarBtn(h.opacity(13),()=>{this.opacityIdx=(this.opacityIdx+1)%Pt.length,this.rootEl.style.opacity=String(Pt[this.opacityIdx])}),this.expandBtn=this.makeBarBtn(h.peek(13),()=>{this.pin&&this.cb.onExpandToLightbox(this.pin,this.gray,this.flip)}),this.closeBtn=this.makeBarBtn(h.close(13),()=>this.close()),i.append(this.grayBtn,this.flipBtn,this.opacityBtn,this.expandBtn,this.closeBtn),this.barEl.append(this.titleEl,i);let a=document.createElement("div");a.className="pd-pip-body",this.imgEl=document.createElement("img"),this.imgEl.className="pd-pip-img",this.imgEl.alt="Corner Reference",this.resizeEl=document.createElement("div"),this.resizeEl.className="pd-pip-resize",a.append(this.imgEl,this.resizeEl),this.rootEl.append(this.barEl,a),t.appendChild(this.rootEl),this.syncLabels(),this.unsubI18n=this.i18n.subscribe(()=>this.syncLabels()),this.bindDragAndResize()}syncLabels(){this.titleEl.innerHTML=`${h.grip(12)} ${this.i18n.t("pipTitle")}`,this.grayBtn.title=this.i18n.t("pipGrayTitle"),this.flipBtn.title=this.i18n.t("pipFlipTitle"),this.opacityBtn.title=this.i18n.t("pipOpacityTitle"),this.expandBtn.title=this.i18n.t("pipExpandTitle"),this.closeBtn.title=this.i18n.t("pipCloseTitle"),this.resizeEl.title=this.i18n.t("pipResizeTitle")}makeBarBtn(t,e){let s=document.createElement("button");return s.className="pd-icon-btn",s.style.width="22px",s.style.height="22px",s.innerHTML=t,s.addEventListener("pointerdown",i=>i.stopPropagation()),s.addEventListener("click",i=>{i.stopPropagation(),e()}),s}bindDragAndResize(){let t=!1,e=0,s=0,i=0,a=0;this.barEl.addEventListener("pointerdown",c=>{t=!0,e=c.clientX,s=c.clientY,i=this.left,a=this.top,this.barEl.setPointerCapture(c.pointerId)}),this.barEl.addEventListener("pointermove",c=>{t&&(this.left=Math.max(8,Math.min(window.innerWidth-this.width-8,i+(c.clientX-e))),this.top=Math.max(8,Math.min(window.innerHeight-this.height-8,a+(c.clientY-s))),this.applyBox())});let r=()=>{t=!1};this.barEl.addEventListener("pointerup",r),this.barEl.addEventListener("pointercancel",r);let o=!1,d=0,l=0,u=0,g=0;this.resizeEl.addEventListener("pointerdown",c=>{c.stopPropagation(),o=!0,d=c.clientX,l=c.clientY,u=this.width,g=this.height,this.resizeEl.setPointerCapture(c.pointerId)}),this.resizeEl.addEventListener("pointermove",c=>{o&&(this.width=Math.max(150,Math.min(window.innerWidth-this.left-12,u+(c.clientX-d))),this.height=Math.max(130,Math.min(window.innerHeight-this.top-12,g+(c.clientY-l))),this.applyBox())});let p=()=>{o=!1};this.resizeEl.addEventListener("pointerup",p),this.resizeEl.addEventListener("pointercancel",p)}show(t,e,s,i){this.pin=t,this.gray=s,this.flip=i,this.opacityIdx=0,this.imgEl.src=e||t.thumbUrl,this.width=Math.min(240,Math.max(160,Math.round(window.innerWidth*.44))),this.height=Math.min(300,Math.round(window.innerHeight*.42)),this.left=Math.max(12,Math.min(this.left,window.innerWidth-this.width-12)),this.top=Math.max(12,Math.min(this.top,window.innerHeight-this.height-12)),this.rootEl.style.opacity="1",this.applyBox(),this.syncVisuals(),this.rootEl.classList.add("is-open")}close(){this.rootEl.classList.remove("is-open")}applyBox(){this.rootEl.style.left=`${this.left}px`,this.rootEl.style.top=`${this.top}px`,this.rootEl.style.width=`${this.width}px`,this.rootEl.style.height=`${this.height}px`}syncVisuals(){this.imgEl.classList.toggle("is-gray",this.gray),this.imgEl.classList.toggle("is-flip",this.flip),this.grayBtn.classList.toggle("is-active",this.gray),this.flipBtn.classList.toggle("is-active",this.flip)}dispose(){this.unsubI18n(),this.rootEl.remove()}};var Z=class{rootEl;titleEl;closeBtn;listEl;countBadge;copyMdBtn;copyUrlBtn;clearBtn;i18n;store;cb;openState=!1;unsubStore;unsubI18n;constructor(t,e,s,i){this.i18n=e,this.store=s,this.cb=i,this.rootEl=document.createElement("div"),this.rootEl.className="pd-stash-drawer";let a=document.createElement("div");a.className="pd-drawer-head",this.titleEl=document.createElement("div"),this.titleEl.className="pd-drawer-title",this.countBadge=document.createElement("span"),this.countBadge.className="pd-dot-tag pd-drawer-count",this.closeBtn=document.createElement("button"),this.closeBtn.className="pd-icon-btn",this.closeBtn.innerHTML=h.close(16),this.closeBtn.addEventListener("click",()=>this.close()),a.append(this.titleEl,this.closeBtn),this.listEl=document.createElement("div"),this.listEl.className="pd-drawer-list";let r=document.createElement("div");r.className="pd-drawer-foot",this.copyMdBtn=document.createElement("button"),this.copyMdBtn.className="pd-foot-btn",this.copyMdBtn.addEventListener("click",()=>void this.copyText(this.store.exportMarkdown(),this.i18n.t("toastCopiedMd"))),this.copyUrlBtn=document.createElement("button"),this.copyUrlBtn.className="pd-foot-btn",this.copyUrlBtn.addEventListener("click",()=>void this.copyText(this.store.exportUrls(),this.i18n.t("toastCopiedUrls"))),this.clearBtn=document.createElement("button"),this.clearBtn.className="pd-foot-btn",this.clearBtn.style.flex="0 0 auto",this.clearBtn.style.padding="0 9px",this.clearBtn.innerHTML=h.trash(13),this.clearBtn.addEventListener("click",()=>{this.store.count()!==0&&(this.store.clear(),this.cb.onToast(this.i18n.t("toastStashCleared")))}),r.append(this.copyMdBtn,this.copyUrlBtn,this.clearBtn),this.rootEl.append(a,this.listEl,r),t.appendChild(this.rootEl),this.unsubStore=this.store.subscribe(()=>this.render()),this.unsubI18n=this.i18n.subscribe(()=>this.render()),this.render()}isOpen(){return this.openState}toggle(){this.openState?this.close():this.open()}open(){this.openState=!0,this.rootEl.classList.add("is-open"),this.render()}close(){this.openState=!1,this.rootEl.classList.remove("is-open")}render(){let t=this.store.getAll();if(this.titleEl.innerHTML=`${h.stashFilled(14)} ${this.i18n.t("stashTitle")}`,this.countBadge.textContent=String(t.length),this.titleEl.appendChild(this.countBadge),this.closeBtn.title=this.i18n.t("stashCloseTitle"),this.copyMdBtn.innerHTML=`${h.copy(13)} ${this.i18n.t("stashCopyMd")}`,this.copyUrlBtn.innerHTML=`${h.copy(13)} ${this.i18n.t("stashCopyUrls")}`,this.clearBtn.title=this.i18n.t("stashClearTitle"),this.listEl.innerHTML="",t.length===0){let e=document.createElement("div");e.className="pd-drawer-empty",e.innerHTML=this.i18n.t("stashEmptyHtml"),this.listEl.appendChild(e);return}for(let e of t)this.listEl.appendChild(this.createCard(e))}createCard(t){let e=document.createElement("div");e.className="pd-stash-card";let s={id:t.id,thumbUrl:t.thumbUrl,hiResCandidates:[t.hiResUrl,t.thumbUrl],pinUrl:t.pinUrl,title:t.title},i=document.createElement("img");i.src=t.thumbUrl,i.alt=t.title,i.loading="lazy",i.addEventListener("click",()=>this.cb.onPeek(s));let a=document.createElement("div");a.className="pd-stash-card-bar";let r=this.miniBtn(h.pip(12),this.i18n.t("stashPinCornerTitle"),()=>this.cb.onPinToCorner(s)),o=this.miniBtn(h.external(12),this.i18n.t("stashOpenPinTitle"),()=>{t.pinUrl&&window.open(t.pinUrl,"_blank","noopener,noreferrer")}),d=this.miniBtn(h.trash(12),this.i18n.t("stashRemoveTitle"),()=>this.store.remove(t.id));return a.append(r,o,d),e.append(i,a),e}miniBtn(t,e,s){let i=document.createElement("button");return i.className="pd-stash-mini-btn",i.innerHTML=t,i.title=e,i.addEventListener("click",a=>{a.stopPropagation(),s()}),i}async copyText(t,e){if(!t){this.cb.onToast(this.i18n.t("toastStashEmpty"));return}try{await navigator.clipboard.writeText(t),this.cb.onToast(e)}catch{let s=document.createElement("textarea");s.value=t,s.style.position="fixed",s.style.opacity="0",document.body.appendChild(s),s.select(),document.execCommand("copy"),s.remove(),this.cb.onToast(e)}}dispose(){this.unsubStore(),this.unsubI18n(),this.rootEl.remove()}};var X=class{el;peekBtn;stashBtn;cb;i18n;currentPin=null;hoveringOverlay=!1;unsubI18n;constructor(t,e,s){this.i18n=e,this.cb=s,this.el=document.createElement("div"),this.el.className="pd-card-actions",this.peekBtn=document.createElement("button"),this.peekBtn.className="pd-card-act-btn",this.peekBtn.innerHTML=h.peek(14),this.peekBtn.addEventListener("click",i=>{i.preventDefault(),i.stopPropagation(),this.currentPin&&this.cb.onPeek(this.currentPin)}),this.stashBtn=document.createElement("button"),this.stashBtn.className="pd-card-act-btn",this.stashBtn.innerHTML=h.stash(14),this.stashBtn.addEventListener("click",i=>{i.preventDefault(),i.stopPropagation(),this.currentPin&&(this.cb.onStash(this.currentPin),this.syncStashIcon())}),this.el.append(this.peekBtn,this.stashBtn),t.appendChild(this.el),this.syncLabels(),this.unsubI18n=this.i18n.subscribe(()=>this.syncLabels()),this.el.addEventListener("pointerenter",()=>{this.hoveringOverlay=!0,this.cb.onOverlayHoverChange(!0)}),this.el.addEventListener("pointerleave",()=>{this.hoveringOverlay=!1,this.cb.onOverlayHoverChange(!1)})}syncLabels(){this.peekBtn.title=this.i18n.t("overlayPeekTitle"),this.stashBtn.title=this.i18n.t("overlayStashTitle")}isHovering(){return this.hoveringOverlay}showForPin(t){if(!t.element)return;let e=t.element.getBoundingClientRect();if(e.width<60||e.height<60||e.bottom<0||e.top>window.innerHeight){this.hide();return}this.currentPin=t,this.syncStashIcon();let s=Math.max(8,Math.min(window.innerWidth-84,e.left+8)),i=Math.max(8,Math.min(window.innerHeight-48,e.top+8));this.el.style.left=`${Math.round(s)}px`,this.el.style.top=`${Math.round(i)}px`,this.el.classList.add("is-visible")}reposition(){if(!this.currentPin?.element||!this.el.classList.contains("is-visible"))return;let t=this.currentPin.element.getBoundingClientRect();if(t.bottom<16||t.top>window.innerHeight-16){this.hide();return}let e=Math.max(8,Math.min(window.innerWidth-84,t.left+8)),s=Math.max(8,Math.min(window.innerHeight-48,t.top+8));this.el.style.left=`${Math.round(e)}px`,this.el.style.top=`${Math.round(s)}px`}hide(){this.currentPin=null,this.el.classList.remove("is-visible")}syncStashIcon(){if(!this.currentPin)return;let t=this.cb.isStashed(this.currentPin);this.stashBtn.classList.toggle("is-stashed",t),this.stashBtn.innerHTML=t?h.stashFilled(14):h.stash(14)}dispose(){this.unsubI18n(),this.el.remove()}};var lt=[0,15,30,45,60],Qt="pindrift-root",j=class n{storage;settings;i18n;state;engine;guard=new F;wakeLock;sleepTimer;stash;shortcuts;adapter;hostEl;shadow;toast;capsule;lightbox;pip;stashDrawer;cardOverlay;hoveredPin=null;lastGuardEvalMs=0;lastUiSyncMs=0;saveTimer=null;heartbeatId=null;touchHoldTimer=null;touchStartX=0;touchStartY=0;isTouchHolding=!1;constructor(t){this.storage=t??ut()}static async mount(t){if(window.__PINDRIFT_INSTANCE__)return window.__PINDRIFT_INSTANCE__;let e=new n(t);return window.__PINDRIFT_INSTANCE__=e,await e.init(),e}async init(){this.settings=await this.storage.loadSettings();let t=await this.storage.loadStash();this.i18n=new D(this.settings.language);let e=this.settings.autoResumeOnLoad&&this.settings.lastWasPlaying;this.state=new I({hoverDelayMs:this.settings.hoverDelayMs,resumeDelayMs:this.settings.resumeDelayMs,manualCooldownMs:this.settings.manualCooldownMs,lockHover:this.settings.lockHover,startPaused:!e}),this.wakeLock=new _(this.settings.wakeLockEnabled,()=>{this.syncUiSnapshot()}),this.sleepTimer=new N(()=>{this.state.setReason("timer_done",!0),this.wakeLock.setDesired(!1),this.toast.show(this.i18n.t("toastTimerDone"),3200),this.syncUiSnapshot()}),this.settings.sleepMinutes>0&&this.sleepTimer.setMinutes(this.settings.sleepMinutes),this.stash=new z(t,i=>this.storage.saveStash(i)),this.engine=new A({getDesiredSpeed:()=>this.computeDesiredSpeed(),getDirection:()=>this.settings.direction,onTick:(i,a)=>this.handleEngineTick(a),onTopReached:()=>{this.state.pause(),this.toast.show(this.i18n.t("toastTopReached")),this.syncUiSnapshot()},onRewindComplete:()=>{this.state.notifyManualScroll(this.settings.manualCooldownMs),this.syncUiSnapshot()}}),this.hostEl=document.createElement("div"),this.hostEl.id=Qt,document.documentElement.appendChild(this.hostEl),this.shadow=this.hostEl.attachShadow({mode:"open"});let s=document.createElement("style");s.textContent=Lt,this.shadow.appendChild(s),this.toast=new Y(this.shadow),this.adapter=new W(this.settings,{onModalStateChange:i=>{this.state.setReason("modal_open",i),i&&this.cardOverlay.hide()},onRouteChange:()=>{this.guard.reset(),this.state.setReason("reached_end",!1),this.cardOverlay.hide()}}),this.lightbox=new $(this.shadow,this.i18n,{onOpenChange:i=>{this.state.setReason("lightbox_open",i),i&&this.cardOverlay.hide()},onPinToCorner:(i,a,r,o)=>{this.pip.show(i,a,r,o),this.toast.show(this.i18n.t("toastPinnedCorner"))},onStash:i=>{let a=this.stash.add(i);return this.cardOverlay.syncStashIcon(),a.added},isStashed:i=>this.stash.has(i.id)||this.stash.has(i.pinUrl||i.thumbUrl),onToast:i=>this.toast.show(i)}),this.pip=new V(this.shadow,this.i18n,{onExpandToLightbox:(i,a,r)=>{this.lightbox.open(i,a,r)}}),this.stashDrawer=new Z(this.shadow,this.i18n,this.stash,{onPeek:i=>this.lightbox.open(i,this.settings.grayscale,this.settings.flipHorizontal),onPinToCorner:i=>{this.pip.show(i,i.hiResCandidates[0]||i.thumbUrl,this.settings.grayscale,this.settings.flipHorizontal),this.toast.show(this.i18n.t("toastPinnedCorner"))},onToast:i=>this.toast.show(i)}),this.cardOverlay=new X(this.shadow,this.i18n,{onPeek:i=>this.openQuickPeek(i),onStash:i=>this.stashPin(i),isStashed:i=>this.stash.has(i.id)||this.stash.has(i.pinUrl||i.thumbUrl),onOverlayHoverChange:i=>{i?this.state.notifyPinHoverStart():this.hoveredPin||this.state.notifyPinHoverEnd()}}),this.capsule=new K(this.shadow,this.i18n,this.settings,this.getSnapshot(),{onTogglePlay:()=>this.togglePlay(),onSpeedChange:i=>this.setSpeed(i,!1),onDirectionToggle:()=>this.toggleDirection(),onRewind:()=>this.triggerRewind(),onToggleStashDrawer:()=>this.stashDrawer.toggle(),onCycleSleepTimer:()=>this.cycleSleepTimer(),onSettingPatch:i=>this.patchSettings(i),onShortcutCapturingChange:i=>this.shortcuts.setCapturing(i),onToast:i=>this.toast.show(i)}),this.capsule.updateStashCount(this.stash.count()),this.stash.subscribe(()=>{this.capsule.updateStashCount(this.stash.count()),this.cardOverlay.syncStashIcon()}),this.shortcuts=new U(this.settings.shortcuts,i=>this.handleShortcut(i),()=>this.lightbox.isOpen(),()=>this.lightbox.close()),this.state.subscribe(()=>{this.syncWakeLock(),(this.computeDesiredSpeed()>0||this.engine.getCurrentSpeed()>0)&&this.engine.wake(),this.syncUiSnapshot()}),this.bindGlobalEvents(),this.bindExtensionMessaging(),this.heartbeatId=setInterval(()=>this.handleHeartbeat(),500),window.__PINDRIFT_DEBUG__=()=>this.getSnapshot(),e&&(this.engine.wake(),this.syncWakeLock()),this.adapter.checkModalState(),this.syncUiSnapshot()}getSnapshot(){let t=this.guard.getLastResult(),e=this.computeDesiredSpeed(),s=this.i18n.t(O(this.settings.speed)),i=this.state.getStatusSummary(t.state,s,this.settings.speed,this.settings.direction,this.i18n);return{isDrifting:this.state.canDrift()&&e>0,isManuallyPaused:this.state.isManuallyPaused(),currentSpeed:Number(this.engine.getCurrentSpeed().toFixed(1)),targetSpeed:this.settings.speed,effectiveTargetSpeed:Number(e.toFixed(1)),direction:this.settings.direction,pauseReasons:this.state.getReasons(),bufferingState:t.state,throttleFactor:t.throttleFactor,sleepRemainingSec:this.sleepTimer.getRemainingSec(),wakeLockActive:this.wakeLock.isActive(),statusKind:i.kind,statusText:i.text}}togglePlay(){let t=this.state.toggle();t?(this.guard.reset(),this.settings.sleepMinutes>0&&!this.sleepTimer.isActive()&&this.sleepTimer.setMinutes(this.settings.sleepMinutes),this.engine.wake(),this.toast.show(this.i18n.t("toastStart",{label:this.i18n.t(O(this.settings.speed)),speed:this.settings.speed}))):this.toast.show(this.i18n.t("toastPause")),this.patchSettings({lastWasPlaying:t},!0),this.syncWakeLock(),this.syncUiSnapshot()}setSpeed(t,e=!0){this.patchSettings({speed:t}),e&&this.toast.show(this.i18n.t("toastSpeed",{label:this.i18n.t(O(t)),speed:t})),this.state.canDrift()&&this.engine.wake()}toggleDirection(){let t=this.settings.direction===1?-1:1;this.guard.reset(),this.state.setReason("reached_end",!1),this.patchSettings({direction:t}),this.toast.show(t===-1?this.i18n.t("toastDirUp"):this.i18n.t("toastDirDown")),this.state.canDrift()&&this.engine.wake()}triggerRewind(){this.state.setReason("reached_end",!1),this.engine.rewind(.65,420),this.toast.show(this.i18n.t("toastRewind",{sec:Math.round(this.settings.manualCooldownMs/1e3)}))}cycleSleepTimer(){let t=lt.indexOf(this.settings.sleepMinutes),e=lt[(t+1)%lt.length];this.patchSettings({sleepMinutes:e}),e===0?(this.sleepTimer.cancel(),this.state.setReason("timer_done",!1),this.toast.show(this.i18n.t("toastTimerOff"))):(this.sleepTimer.setMinutes(e),this.state.setReason("timer_done",!1),this.toast.show(this.i18n.t("toastTimerSet",{min:e}))),this.syncUiSnapshot()}patchSettings(t,e=!1){this.settings={...this.settings,...t,shortcuts:t.shortcuts?{...t.shortcuts}:this.settings.shortcuts},t.hoverDelayMs!==void 0&&(this.state.hoverDelayMs=this.settings.hoverDelayMs),t.resumeDelayMs!==void 0&&(this.state.resumeDelayMs=this.settings.resumeDelayMs),t.manualCooldownMs!==void 0&&(this.state.manualCooldownMs=this.settings.manualCooldownMs),t.lockHover!==void 0&&this.state.setLockHover(this.settings.lockHover),t.wakeLockEnabled!==void 0&&this.wakeLock.setEnabled(this.settings.wakeLockEnabled),t.shortcuts&&this.shortcuts.updateMap(this.settings.shortcuts),this.adapter.applySettings(this.settings),this.capsule.updateSettings(this.settings),t.language!==void 0&&this.i18n.setSetting(this.settings.language),e||this.syncUiSnapshot(),this.scheduleSave()}handleShortcut(t){switch(t){case"toggle":this.togglePlay();break;case"slower":this.setSpeed(it(this.settings.speed,-1),!0);break;case"faster":this.setSpeed(it(this.settings.speed,1),!0);break;case"rewind":this.triggerRewind();break;case"peek":this.lightbox.isOpen()?this.lightbox.close():this.hoveredPin?this.openQuickPeek(this.hoveredPin):this.toast.show(this.i18n.t("toastHoverFirst"));break;case"stash":{let e=this.lightbox.isOpen()?this.lightbox.getCurrentPin():this.hoveredPin;e?this.stashPin(e):this.stashDrawer.toggle();break}case"zen":{let e=!this.settings.zenMode;this.patchSettings({zenMode:e}),this.toast.show(e?this.i18n.t("toastZenOn"):this.i18n.t("toastZenOff"));break}case"dark":{let e=!this.settings.darkCanvas;this.patchSettings({darkCanvas:e}),this.toast.show(e?this.i18n.t("toastDarkOn"):this.i18n.t("toastDarkOff"));break}case"gray":{let e=!this.settings.grayscale;this.patchSettings({grayscale:e}),this.toast.show(e?this.i18n.t("toastGrayOn"):this.i18n.t("toastGrayOff"));break}case"flip":{let e=!this.settings.flipHorizontal;this.patchSettings({flipHorizontal:e}),this.toast.show(e?this.i18n.t("toastFlipOn"):this.i18n.t("toastFlipOff"));break}case"lockHover":{let e=!this.settings.lockHover;this.patchSettings({lockHover:e}),this.toast.show(e?this.i18n.t("toastLockOn"):this.i18n.t("toastLockOff"));break}}}openQuickPeek(t){this.lightbox.open(t,this.settings.grayscale,this.settings.flipHorizontal)}stashPin(t){let e=this.stash.add(t);this.toast.show(e.added?this.i18n.t("toastStashedCount",{count:this.stash.count()}):this.i18n.t("toastAlreadyStashed"))}computeDesiredSpeed(){let t=this.guard.getLastResult();return vt(this.settings.speed,this.state.canDrift(),t.throttleFactor,this.sleepTimer.getFadeFactor(),t.state)}handleEngineTick(t){t-this.lastGuardEvalMs>=240&&(this.lastGuardEvalMs=t,this.evaluateLazyLoad(t)),this.cardOverlay.reposition(),t-this.lastUiSyncMs>=180&&(this.lastUiSyncMs=t,this.syncUiSnapshot())}handleHeartbeat(){let t=performance.now(),e=document.visibilityState==="visible",s=!this.state.isManuallyPaused()&&e&&!this.state.hasReason("timer_done");this.sleepTimer.tick(t,s),this.state.canDrift()&&(this.evaluateLazyLoad(t),this.computeDesiredSpeed()>0&&this.engine.wake()),this.syncUiSnapshot()}evaluateLazyLoad(t){let e=this.adapter.captureFeedSnapshot(),s=this.guard.evaluate(e,t,this.settings.direction,this.state.canDrift());s.state==="ended"&&!this.state.hasReason("reached_end")?(this.state.setReason("reached_end",!0),this.toast.show(this.i18n.t("toastReachedEnd"))):s.state!=="ended"&&this.state.hasReason("reached_end")&&this.state.setReason("reached_end",!1)}syncWakeLock(){let t=!this.state.isManuallyPaused()&&document.visibilityState==="visible"&&!this.state.hasReason("timer_done")&&!this.state.hasReason("reached_end");this.wakeLock.setDesired(t)}syncUiSnapshot(){this.capsule.updateSnapshot(this.getSnapshot())}scheduleSave(){this.saveTimer!==null&&clearTimeout(this.saveTimer),this.saveTimer=setTimeout(()=>{this.saveTimer=null,this.storage.saveSettings(this.settings)},260)}bindGlobalEvents(){document.addEventListener("visibilitychange",()=>{let e=document.visibilityState==="hidden";this.state.setReason("tab_hidden",e),this.syncWakeLock()}),document.addEventListener("focusin",e=>{v(e.target)&&this.state.setReason("input_focus",!0)}),document.addEventListener("focusout",()=>{setTimeout(()=>{v(document.activeElement)||this.state.setReason("input_focus",!1)},20)}),document.addEventListener("pointermove",e=>{if(e.pointerType!=="mouse"||this.lightbox.isOpen()||e.target===this.hostEl)return;let s=this.adapter.findPinAtEvent(e.target);if(s){let i=s.element!==this.hoveredPin?.element;this.hoveredPin=s,i&&this.cardOverlay.showForPin(s),this.state.notifyPinHoverStart()}else this.cardOverlay.isHovering()||(this.hoveredPin&&(this.hoveredPin=null,this.cardOverlay.hide()),this.state.notifyPinHoverEnd())},{passive:!0}),document.addEventListener("pointerleave",()=>{this.cardOverlay.isHovering()||(this.hoveredPin=null,this.cardOverlay.hide(),this.state.notifyPinHoverEnd())}),window.addEventListener("wheel",e=>{this.lightbox.isOpen()||e.target!==this.hostEl&&this.state.notifyManualScroll()},{passive:!0}),window.addEventListener("scroll",()=>{this.cardOverlay.reposition(),!this.engine.isRewinding()&&(this.engine.isLikelyProgrammaticScroll()||this.state.notifyManualScroll())},{passive:!0}),window.addEventListener("pointerdown",e=>{e.pointerType==="touch"&&(e.target===this.hostEl||this.lightbox.isOpen()||(this.touchStartX=e.clientX,this.touchStartY=e.clientY,this.isTouchHolding=!1,!(!this.settings.touchHoldEnabled||this.state.isManuallyPaused())&&(this.clearTouchTimer(),this.touchHoldTimer=setTimeout(()=>{this.isTouchHolding=!0,this.state.notifyTouchHoldStart()},180))))},{passive:!0}),window.addEventListener("pointermove",e=>{if(e.pointerType!=="touch")return;Math.hypot(e.clientX-this.touchStartX,e.clientY-this.touchStartY)>10&&(this.clearTouchTimer(),this.isTouchHolding&&(this.isTouchHolding=!1,this.state.notifyTouchHoldEnd(0)),this.state.notifyManualScroll())},{passive:!0});let t=e=>{e.pointerType==="touch"&&(this.clearTouchTimer(),this.isTouchHolding&&(this.isTouchHolding=!1,this.state.notifyTouchHoldEnd(380)))};window.addEventListener("pointerup",t,{passive:!0}),window.addEventListener("pointercancel",t,{passive:!0}),window.addEventListener("keydown",this.shortcuts.handleKeyDown,{capture:!0}),window.addEventListener("keypress",this.shortcuts.handleKeyPress,{capture:!0})}clearTouchTimer(){this.touchHoldTimer!==null&&(clearTimeout(this.touchHoldTimer),this.touchHoldTimer=null)}bindExtensionMessaging(){globalThis.chrome?.runtime?.onMessage?.addListener((e,s,i)=>{e?.type&&(e.type==="PINDRIFT_GET_STATE"?i({snapshot:this.getSnapshot(),settings:this.settings,locale:this.i18n.getLocale()}):e.type==="PINDRIFT_TOGGLE"?(this.togglePlay(),i({snapshot:this.getSnapshot(),locale:this.i18n.getLocale()})):e.type==="PINDRIFT_RESET_POS"?(this.capsule.resetDockPosition(),i({ok:!0})):e.type==="PINDRIFT_TOGGLE_ZEN"?(this.handleShortcut("zen"),i({ok:!0})):e.type==="PINDRIFT_TOGGLE_DARK"&&(this.handleShortcut("dark"),i({ok:!0})))})}dispose(){this.heartbeatId!==null&&clearInterval(this.heartbeatId),this.saveTimer!==null&&clearTimeout(this.saveTimer),this.clearTouchTimer(),window.removeEventListener("keydown",this.shortcuts.handleKeyDown,{capture:!0}),window.removeEventListener("keypress",this.shortcuts.handleKeyPress,{capture:!0}),this.engine.dispose(),this.state.dispose(),this.wakeLock.dispose(),this.adapter.dispose(),this.capsule.dispose(),this.lightbox.dispose(),this.pip.dispose(),this.stashDrawer.dispose(),this.cardOverlay.dispose(),this.toast.dispose(),this.hostEl.remove(),delete window.__PINDRIFT_INSTANCE__}};function Ct(){window.top===window.self&&j.mount()}document.readyState==="loading"?document.addEventListener("DOMContentLoaded",Ct,{once:!0}):Ct();})();
