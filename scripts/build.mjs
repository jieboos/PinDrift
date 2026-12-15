import esbuild from 'esbuild';
import fs from 'node:fs';
import path from 'node:path';
import zlib from 'node:zlib';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const root = path.resolve(__dirname, '..');
const distDir = path.join(root, 'dist');
const extDistDir = path.join(distDir, 'extension');
const extSrcDir = path.join(root, 'extension');
const demoDir = path.join(root, 'demo');
const testsOutDir = path.join(distDir, 'tests');

const buildTestsOnly = process.argv.includes('--tests');

const USERSCRIPT_BANNER = `// ==UserScript==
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
`;

function ensureDir(dir) {
  fs.mkdirSync(dir, { recursive: true });
}

// Pure-Node crisp PNG icon generator (rounded deep slate badge + soft coral drift wave)
function crc32(buf) {
  let c = 0xffffffff;
  for (let i = 0; i < buf.length; i++) {
    c ^= buf[i];
    for (let k = 0; k < 8; k++) {
      c = (c >>> 1) ^ (0xedb88320 & -(c & 1));
    }
  }
  return (c ^ 0xffffffff) >>> 0;
}

function pngChunk(type, data) {
  const len = Buffer.alloc(4);
  len.writeUInt32BE(data.length, 0);
  const typeBuf = Buffer.from(type, 'ascii');
  const crcBuf = Buffer.alloc(4);
  crcBuf.writeUInt32BE(crc32(Buffer.concat([typeBuf, data])), 0);
  return Buffer.concat([len, typeBuf, data, crcBuf]);
}

function generateIconPng(size) {
  const raw = Buffer.alloc((size * 4 + 1) * size);
  const r = size * 0.24;
  const cx = size / 2;
  const cy = size / 2;

  for (let y = 0; y < size; y++) {
    const rowStart = y * (size * 4 + 1);
    raw[rowStart] = 0; // filter none
    for (let x = 0; x < size; x++) {
      // Signed distance to rounded rect
      const qx = Math.abs(x + 0.5 - cx) - (size / 2 - r);
      const qy = Math.abs(y + 0.5 - cy) - (size / 2 - r);
      const dist =
        Math.hypot(Math.max(qx, 0), Math.max(qy, 0)) +
        Math.min(Math.max(qx, qy), 0) -
        r;

      const alphaMask = Math.max(0, Math.min(1, 0.5 - dist));
      let R = 24,
        G = 24,
        B = 29,
        A = Math.round(alphaMask * 255);

      if (alphaMask > 0) {
        // Subtle vertical gradient background
        const t = y / size;
        R = Math.round(28 + t * 14);
        G = Math.round(27 + t * 12);
        B = Math.round(35 + t * 18);

        // Soft coral chevron / downward drift motif
        const nx = (x + 0.5 - cx) / (size * 0.5);
        const ny = (y + 0.5 - cy) / (size * 0.5);

        // Two stacked gentle chevrons pointing down + glowing dot
        const v1 = Math.abs(ny - (Math.abs(nx) * 0.65 - 0.18));
        const v2 = Math.abs(ny - (Math.abs(nx) * 0.65 + 0.24));
        const inWidth = Math.abs(nx) <= 0.52;
        const dotDist = Math.hypot(nx, ny + 0.48);

        if (dotDist < 0.14) {
          R = 244;
          G = 114;
          B = 104;
        } else if (inWidth && (v1 < 0.11 || v2 < 0.11)) {
          const isUpper = v1 < v2;
          R = isUpper ? 245 : 230;
          G = isUpper ? 105 : 65;
          B = isUpper ? 98 : 80;
        }
      }

      const idx = rowStart + 1 + x * 4;
      raw[idx] = R;
      raw[idx + 1] = G;
      raw[idx + 2] = B;
      raw[idx + 3] = A;
    }
  }

  const ihdr = Buffer.alloc(13);
  ihdr.writeUInt32BE(size, 0);
  ihdr.writeUInt32BE(size, 4);
  ihdr[8] = 8; // bit depth
  ihdr[9] = 6; // RGBA
  ihdr[10] = 0;
  ihdr[11] = 0;
  ihdr[12] = 0;

  const signature = Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]);
  const compressed = zlib.deflateSync(raw, { level: 9 });
  return Buffer.concat([
    signature,
    pngChunk('IHDR', ihdr),
    pngChunk('IDAT', compressed),
    pngChunk('IEND', Buffer.alloc(0)),
  ]);
}

async function buildTests() {
  ensureDir(testsOutDir);
  const testDir = path.join(root, 'tests');
  if (!fs.existsSync(testDir)) return;
  const testFiles = fs
    .readdirSync(testDir)
    .filter((f) => f.endsWith('.test.ts'))
    .map((f) => path.join(testDir, f));

  if (testFiles.length === 0) return;

  await esbuild.build({
    entryPoints: testFiles,
    outdir: testsOutDir,
    bundle: true,
    platform: 'node',
    format: 'esm',
    target: 'node22',
    outExtension: { '.js': '.mjs' },
  });
}

async function buildTargets() {
  ensureDir(distDir);
  ensureDir(extDistDir);
  ensureDir(path.join(extDistDir, 'icons'));
  ensureDir(demoDir);

  const sharedOpts = {
    bundle: true,
    format: 'iife',
    target: ['es2022', 'chrome110', 'safari16'],
    charset: 'utf8',
    legalComments: 'none',
  };

  // 1. Userscript bundle (readable & clean for Tampermonkey / iPad Safari Userscripts)
  await esbuild.build({
    ...sharedOpts,
    entryPoints: [path.join(root, 'src', 'platform', 'entry-userscript.ts')],
    outfile: path.join(distDir, 'pindrift.user.js'),
    banner: { js: USERSCRIPT_BANNER },
    minify: false,
  });

  // 2. Chrome / Edge MV3 Extension content script
  await esbuild.build({
    ...sharedOpts,
    entryPoints: [path.join(root, 'src', 'platform', 'entry-extension.ts')],
    outfile: path.join(extDistDir, 'content.js'),
    minify: true,
  });

  // Copy extension static files & _locales
  for (const file of ['manifest.json', 'popup.html', 'popup.js']) {
    const srcPath = path.join(extSrcDir, file);
    if (fs.existsSync(srcPath)) {
      fs.copyFileSync(srcPath, path.join(extDistDir, file));
    }
  }

  const localesSrc = path.join(extSrcDir, '_locales');
  if (fs.existsSync(localesSrc)) {
    fs.cpSync(localesSrc, path.join(extDistDir, '_locales'), { recursive: true });
  }

  // Generate crisp extension PNG icons
  for (const size of [16, 48, 128]) {
    fs.writeFileSync(
      path.join(extDistDir, 'icons', `icon${size}.png`),
      generateIconPng(size),
    );
  }

  // 3. Local Interactive Sandbox Demo bundle
  await esbuild.build({
    ...sharedOpts,
    entryPoints: [path.join(root, 'src', 'platform', 'entry-demo.ts')],
    outfile: path.join(demoDir, 'pindrift.demo.js'),
    minify: false,
  });

  const usSize = (fs.statSync(path.join(distDir, 'pindrift.user.js')).size / 1024).toFixed(1);
  const extSize = (fs.statSync(path.join(extDistDir, 'content.js')).size / 1024).toFixed(1);
  console.log(`Built PinDrift successfully:`);
  console.log(`  - Userscript: dist/pindrift.user.js (${usSize} KB)`);
  console.log(`  - Extension:  dist/extension/ (content.js ${extSize} KB)`);
  console.log(`  - Demo:       demo/pindrift.demo.js`);
}

if (buildTestsOnly) {
  await buildTests();
} else {
  await buildTargets();
  await buildTests();
}
