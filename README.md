<div align="center">

![PinDrift Banner](./docs/banner.svg)

<h3>Silky hands-free slow auto-scroll &amp; visual reference companion for Pinterest</h3>

<p>
  <b>English</b> ·
  <a href="./README.zh-CN.md">简体中文</a> ·
  <a href="./README.ja.md">日本語</a>
</p>

<p>
  <img src="https://img.shields.io/badge/Manifest-V3%20Extension%20%2B%20Userscript-f0655c?style=flat-square" alt="Manifest V3 + Userscript" />
  <img src="https://img.shields.io/badge/Runtime%20Deps-Zero-4ade80?style=flat-square" alt="Zero Runtime Dependencies" />
  <img src="https://img.shields.io/badge/i18n-EN%20%7C%20%E7%AE%80%E4%B8%AD%20%7C%20%E7%B9%81%E4%B8%AD%20%7C%20%E6%97%A5%E6%9C%AC%E8%AA%9E%20%7C%20%ED%95%9C%EA%B5%AD%EC%96%B4-60a5fa?style=flat-square" alt="5 Languages" />
  <img src="https://img.shields.io/badge/License-MIT-a78bfa?style=flat-square" alt="MIT License" />
</p>

</div>

---

## Why PinDrift?

If you use Pinterest for **digital art, industrial design, 3D modeling, architecture, or moodboarding**, you already know the friction:

- Constantly flicking your mouse wheel breaks drawing/design flow—especially when Pinterest sits in a **split-screen window** next to Blender, Photoshop, Clip Studio Paint, or Figma.
- Generic auto-scroll extensions jitter at slow speeds, **freeze the moment you click back to your drawing app**, blindly scroll into blank loading skeletons, or blast bright white backgrounds next to dark creative apps.
- Clicking a Pin to inspect details navigates away and risks losing your exact place in the waterfall feed.

**PinDrift** runs directly on `pinterest.com` (keeping your login, recommendations, and native Save button intact) via a **single zero-dependency TypeScript core** compiled to both a **Chrome / Edge Manifest V3 Extension** and a **cross-platform Userscript** (PC + iPad/iPhone Safari + Android).

> **Tip before publishing:** Replace this quote with a 10-second looping GIF / WebM showing split-screen Dark Canvas drifting → Hover pause → `Q` Quick Peek + Rule of Thirds → Pin to Corner. Visual demos convert 5–10× more stars!

---

## Key Features

### Smooth, Human-Aware Auto-Scroll
| Feature | What makes it feel effortless |
| :--- | :--- |
| **Sub-Pixel Smooth Engine** | `requestAnimationFrame` + clamped delta + fractional pixel accumulator delivers jitter-free scrolling from **8 to 180 px/s** identically on 60Hz, 120Hz, and 144Hz screens, with ~300ms silky ease-in/out. |
| **Split-Screen Focus Freedom** | Intentionally ignores `window.blur` and only pauses on `visibilitychange` (tab hidden). Keep drawing in Blender/PS/Figma while Pinterest keeps drifting beside you. |
| **Composable State Machine** | `Set<PauseReason>` prevents conflicting resume bugs: hover-intent delay (200ms) + leave grace (800ms), manual wheel/touch cooldown (4s), modal/search-box auto-pause, and one-click Hover Lock (`L`). |
| **Smart Anti-Blank Guard** | Samples image readiness 1.25 viewports ahead. Gently throttles to 35% or pauses gracefully on slow networks, with a 6s stuck-image escape valve and true end-of-feed detection. |
| **Quick Rewind & Reverse** | Missed a great reference? Press `R` to smoothly rewind 0.65 screens and pause 4s, or toggle upward reverse drift. |
| **Wake Lock & Rest Timer** | Holds the browser **Screen Wake Lock** while drifting (preventing iPad/laptop sleep), plus an optional 15–60 min sleep timer that smoothly fades to a stop over the final 5 seconds. |

### Artist & Designer Comfort Suite
| Feature | Why you will love it |
| :--- | :--- |
| **Ambient Dark Canvas (`D`)** | Turns Pinterest's harsh white background into calm charcoal (`#121215`) to match dark creative suites while preserving **100% original image colors** + optional bedtime brightness veil. |
| **Zen Split-Screen (`Z`)** | Hides Pinterest's top header and left sidebar to reclaim ~25% more image space; move cursor to the top edge to peek the search bar anytime. |
| **Visual Declutter** | Optional **Clean Cards** (hide titles/avatars while keeping hover Save), **Hide Promoted Pins**, and **Calm Videos** (mute & pause auto-playing distractions). |
| **Zero-Jump Quick Peek (`Q`)** | Hover any pin and press `Q` to inspect a high-res modal **without leaving your scroll position** (auto-probes `/originals/` & `/736x/`), with wheel zoom (50%–450%), pan, and **Rule of Thirds / Golden Ratio / Crosshair** composition grids. |
| **Corner Mini-Ref PiP** | Pin any reference image into a draggable, resizable floating corner window with independent grayscale, mirror flip, and opacity—while the waterfall keeps drifting behind it. |
| **Session Stash (`S`)** | Tap `S` while hovering to drop inspiring pins into a persistent local tray without breaking flow; review later or copy all links / Markdown in one click. |
| **Media-Only Grayscale (`G`) & Mirror (`H`)** | Value-check in grayscale or mirror-flip composition **only on artwork media**—text, buttons, and scrollbars stay normal. |
| **Built-In 5-Language i18n** | Auto-detects browser locale with live instant switching inside Settings: **English, 简体中文, 繁體中文, 日本語, 한국어**. |

---

## Installation

### Option 1: Chrome / Microsoft Edge Extension (Recommended for Desktop)
1. Download or clone this repository and build (or grab the prebuilt `dist/extension` folder from Releases):
   ```bash
   npm install
   npm run build
   ```
2. Open `chrome://extensions/` (Chrome) or `edge://extensions/` (Edge).
3. Enable **Developer mode**.
4. Click **Load unpacked** and select `dist/extension/`.
5. Open `https://www.pinterest.com` — the minimal floating PinDrift capsule appears docked to the edge.

### Option 2: Userscript (Desktop + iPad / iPhone Safari + Android)
Install `dist/pindrift.user.js` in your userscript manager:
- **Desktop (Chrome / Edge / Firefox / Safari)**: [Tampermonkey](https://www.tampermonkey.net/) or [Violentmonkey](https://violentmonkey.github.io/).
- **iPad / iPhone Safari**: Free open-source [Userscripts](https://apps.apple.com/app/userscripts/id1463298887) or Stay from the App Store.
  > **iPad Tip:** Enable **Request Desktop Website** in Safari's address bar on Pinterest for the cleanest infinite masonry and touch-hold experience.
- **Android**: Firefox / Edge Canary / Kiwi / Quetta with Tampermonkey or Violentmonkey.

### Option 3: Try Locally Without Logging into Pinterest
Open `demo/index.html` directly in any browser—or run `npm run serve:demo` and visit `http://127.0.0.1:4173/`.
The offline sandbox lets you test sub-pixel smooth scrolling, simulated slow-network anti-blank throttling, 390px narrow split-screen mode, Dark Canvas, Quick Peek composition grids, Corner PiP, and live language switching immediately.

---

## Default Keyboard Shortcuts

All shortcuts can be **customized in the Settings drawer** and automatically disable themselves whenever you type in a search bar or comment box.

| Key | Action |
| :--- | :--- |
| `Space` | Play / Pause slow auto-scroll |
| `[` / `]` or `Shift + ↓/↑` | Slower / Faster (doesn't hijack native `↑`/`↓` scrolling) |
| `R` | Smooth rewind 0.65 screen & pause 4s |
| `Q` | Quick Peek HD Lightbox on hovered pin (`Esc` to close) |
| `S` | Stash hovered pin (or toggle Stash drawer when not hovering) |
| `Z` | Toggle Zen Split-Screen (hide header & sidebar) |
| `D` | Toggle Ambient Dark Canvas |
| `G` | Toggle Grayscale value study (images only) |
| `H` | Toggle Horizontal Mirror flip (images only) |
| `L` | Toggle Hover Lock (ignore mouse hover pause) |

---

## Architecture

PinDrift is built with **strict TypeScript + Vanilla DOM + Shadow DOM + esbuild**—zero runtime frameworks, completely isolated from Pinterest's React DOM and CSS.

```text
src/
├── core/
│   ├── scroll-engine.ts      # rAF sub-pixel accumulator, velocity easing, rewind
│   ├── state-controller.ts   # Set<PauseReason> composable pause machine
│   ├── lazy-load-guard.ts    # Look-ahead image readiness & 6s stuck escape valve
│   ├── i18n.ts               # 5-language runtime dictionary & locale resolver
│   ├── wake-lock.ts          # Screen Wake Lock lifecycle manager
│   ├── sleep-timer.ts        # Rest countdown with 5s smooth fade-out
│   ├── stash-store.ts        # Persistent local reference tray & Markdown export
│   ├── speed.ts              # Non-linear slow-biased speed curve
│   └── shortcuts.ts          # Capture-phase + keypress-safe hotkey manager
├── adapter/
│   ├── selectors.ts          # Semantic anti-breakage Pinterest selectors & HD upgrader
│   └── pinterest-adapter.ts  # SPA route/modal watcher, Zen/Dark/Clean/Filter CSS
├── ui/                       # Isolated Shadow DOM capsule, lightbox, PiP, stash, toast
└── platform/                 # Unified storage + Userscript / MV3 Extension / Demo entries
```

## Development & Tests

```bash
npm install
npm run typecheck   # Strict TypeScript check
npm run build       # Builds dist/pindrift.user.js, dist/extension/, and demo/pindrift.demo.js
npm test            # Runs Node native unit tests
npm run serve:demo  # Serves interactive offline sandbox at http://127.0.0.1:4173/
```

## Contributing & License

Pull requests for new languages (just add one dictionary in `src/core/i18n.ts` and `extension/_locales/`), selector resilience updates, or UX refinements are warmly welcome! See [CONTRIBUTING.md](./CONTRIBUTING.md).

Released under the [MIT License](./LICENSE).
