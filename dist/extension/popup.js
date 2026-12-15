const POPUP_I18N = {
  en: {
    checking: 'Checking…',
    noTab: 'No active tab',
    openPinterest: 'Open Pinterest',
    openPinterestHint: 'Open any pinterest.com page to use the floating PinDrift capsule and shortcuts.',
    ready: 'Ready',
    start: 'Start Drifting (Space)',
    pause: 'Pause Drifting (Space)',
    zen: 'Zen Mode',
    dark: 'Dark Canvas',
    resetPos: 'Expand & Reset Capsule',
    hint: 'Keys: <span class="kbd">Space</span> Play/Pause · <span class="kbd">[</span><span class="kbd">]</span> Speed · <span class="kbd">Q</span> HD Peek · <span class="kbd">S</span> Stash · <span class="kbd">R</span> Rewind',
  },
  'zh-CN': {
    checking: '检测中…',
    noTab: '未检测到标签页',
    openPinterest: '请打开 Pinterest',
    openPinterestHint: '打开任意 pinterest.com 页面后即可使用 PinDrift 悬浮胶囊与快捷键。',
    ready: '就绪',
    start: '开始慢滚 (空格)',
    pause: '暂停慢滚 (空格)',
    zen: '纯净分屏',
    dark: '暗色画廊',
    resetPos: '展开并重置悬浮胶囊位置',
    hint: '快捷键：<span class="kbd">空格</span> 启停 · <span class="kbd">[</span><span class="kbd">]</span> 调速 · <span class="kbd">Q</span> 原地高清预览 · <span class="kbd">S</span> 灵感篮 · <span class="kbd">R</span> 回看',
  },
  'zh-TW': {
    checking: '偵測中…',
    noTab: '未偵測到分頁',
    openPinterest: '請開啟 Pinterest',
    openPinterestHint: '開啟任意 pinterest.com 頁面後即可使用 PinDrift 懸浮膠囊與快捷鍵。',
    ready: '就緒',
    start: '開始慢滾 (空白鍵)',
    pause: '暫停慢滾 (空白鍵)',
    zen: '純淨分屏',
    dark: '暗色畫廊',
    resetPos: '展開並重設懸浮膠囊位置',
    hint: '快捷鍵：<span class="kbd">空白鍵</span> 啟停 · <span class="kbd">[</span><span class="kbd">]</span> 調速 · <span class="kbd">Q</span> 原地高清預覽 · <span class="kbd">S</span> 靈感籃 · <span class="kbd">R</span> 回看',
  },
  ja: {
    checking: '確認中…',
    noTab: 'タブなし',
    openPinterest: 'Pinterestを開く',
    openPinterestHint: 'pinterest.com を開くと、PinDrift のフローティングパネルとショートカットが利用できます。',
    ready: '準備完了',
    start: 'スクロール開始 (Space)',
    pause: '一時停止 (Space)',
    zen: '集中表示',
    dark: 'ダーク背景',
    resetPos: 'パネルを展開・位置リセット',
    hint: '操作：<span class="kbd">Space</span> 開始/停止 · <span class="kbd">[</span><span class="kbd">]</span> 速度 · <span class="kbd">Q</span> 高画質表示 · <span class="kbd">S</span> 保存箱 · <span class="kbd">R</span> 戻す',
  },
  ko: {
    checking: '확인 중…',
    noTab: '활성 탭 없음',
    openPinterest: 'Pinterest 열기',
    openPinterestHint: 'pinterest.com 페이지를 열면 PinDrift 플로팅 캡슐과 단축키를 사용할 수 있습니다.',
    ready: '준비됨',
    start: '스크롤 시작 (Space)',
    pause: '일시정지 (Space)',
    zen: '집중모드',
    dark: '다크배경',
    resetPos: '캡슐 펼치기 및 위치 초기화',
    hint: '단축키: <span class="kbd">Space</span> 재생/정지 · <span class="kbd">[</span><span class="kbd">]</span> 속도 · <span class="kbd">Q</span> 확대보기 · <span class="kbd">S</span> 보관함 · <span class="kbd">R</span> 되감기',
  },
};

function detectBrowserLocale() {
  const raw = (navigator.language || 'en').toLowerCase();
  if (raw.startsWith('zh-tw') || raw.startsWith('zh-hk') || raw.includes('hant')) return 'zh-TW';
  if (raw.startsWith('zh')) return 'zh-CN';
  if (raw.startsWith('ja')) return 'ja';
  if (raw.startsWith('ko')) return 'ko';
  return 'en';
}

let lang = detectBrowserLocale();
function t(key) {
  return (POPUP_I18N[lang] || POPUP_I18N.en)[key] || POPUP_I18N.en[key];
}

const statusEl = document.getElementById('status');
const toggleBtn = document.getElementById('toggleBtn');
const zenBtn = document.getElementById('zenBtn');
const darkBtn = document.getElementById('darkBtn');
const resetPosBtn = document.getElementById('resetPosBtn');
const hintEl = document.getElementById('hint');

function applyStaticLabels() {
  zenBtn.textContent = t('zen');
  darkBtn.textContent = t('dark');
  resetPosBtn.textContent = t('resetPos');
  hintEl.innerHTML = t('hint');
}

applyStaticLabels();
statusEl.textContent = t('checking');

function sendToActiveTab(type, cb) {
  chrome.tabs.query({ active: true, currentWindow: true }, (tabs) => {
    const tab = tabs && tabs[0];
    if (!tab || !tab.id) {
      statusEl.textContent = t('noTab');
      return;
    }
    chrome.tabs.sendMessage(tab.id, { type }, (resp) => {
      if (chrome.runtime.lastError || !resp) {
        statusEl.textContent = t('openPinterest');
        statusEl.className = 'pill';
        toggleBtn.disabled = true;
        toggleBtn.style.opacity = '0.5';
        hintEl.textContent = t('openPinterestHint');
        return;
      }
      if (resp.locale && POPUP_I18N[resp.locale]) {
        lang = resp.locale;
        applyStaticLabels();
      }
      cb && cb(resp);
    });
  });
}

function renderState(resp) {
  const snap = resp.snapshot;
  if (!snap) return;
  statusEl.textContent = snap.statusText || t('ready');
  statusEl.className = snap.statusKind === 'running' ? 'pill live' : 'pill';
  toggleBtn.textContent = snap.isManuallyPaused ? t('start') : t('pause');
}

sendToActiveTab('PINDRIFT_GET_STATE', renderState);

toggleBtn.addEventListener('click', () => {
  sendToActiveTab('PINDRIFT_TOGGLE', renderState);
});

zenBtn.addEventListener('click', () => {
  sendToActiveTab('PINDRIFT_TOGGLE_ZEN');
});

darkBtn.addEventListener('click', () => {
  sendToActiveTab('PINDRIFT_TOGGLE_DARK');
});

resetPosBtn.addEventListener('click', () => {
  sendToActiveTab('PINDRIFT_RESET_POS', () => {
    window.close();
  });
});
