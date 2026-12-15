<div align="center">

![PinDrift Banner](./docs/banner.svg)

<h3>イラスト・デザイン制作者のための Pinterest 滑らか自動スクロール＆資料閲覧ツール</h3>

<p>
  <a href="./README.md">English</a> ·
  <a href="./README.zh-CN.md">简体中文</a> ·
  <b>日本語</b>
</p>

<p>
  <img src="https://img.shields.io/badge/Manifest-V3%20%E6%8B%A1%E5%BC%B5%E6%A9%9F%E8%83%BD%20%2B%20Userscript-f0655c?style=flat-square" alt="MV3 + Userscript" />
  <img src="https://img.shields.io/badge/Runtime%20Deps-Zero-4ade80?style=flat-square" alt="Zero Dependencies" />
  <img src="https://img.shields.io/badge/i18n-EN%20%7C%20%E7%AE%80%E4%B8%AD%20%7C%20%E7%B9%81%E4%B8%AD%20%7C%20%E6%97%A5%E6%9C%AC%E8%AA%9E%20%7C%20%ED%95%9C%EA%B5%AD%EC%96%B4-60a5fa?style=flat-square" alt="5 Languages" />
  <img src="https://img.shields.io/badge/License-MIT-a78bfa?style=flat-square" alt="MIT License" />
</p>

</div>

---

## PinDrift とは？

CLIP STUDIO PAINT・Photoshop・Blender・Figma などの横に **Pinterest を分割表示しながら資料を眺める** クリエイターのために設計された、軽量・高機能な伴走ツールです。

- **サブピクセル滑らか自動スクロール**：60Hz / 120Hz / 144Hz 環境でも `8 px/s` の極低速からカクつかず、加減速もやわらかく動作します。
- **分割画面で非アクティブ時も継続**：作画ソフト側をクリックしてブラウザからフォーカスが外れても止まりません（タブ切替・最小化時のみ自動停止）。
- **誤停止しないスマート制御**：画像ホバー後 200ms で優しく一時停止・離れると 800ms 後に再開、手動ホイール後は 4 秒待機。読込待ちの白紙エリアへ突っ込まない先読み減速ガード付き。
- **ダーク背景＆集中表示 (`D` / `Z`)**：画像の色味を一切変えずに背景だけを落ち着いたダークグレーに変更。検索バーやサイドバーを隠して狭い分割画面を広く使えます。
- **その場高画質プレビュー＆構図ガイド (`Q`)**：ページ遷移せずスクロール位置を保ったまま高解像度表示（`/originals/`・`/736x/` 自動取得）。ホイール拡大縮小・**三分割 / 黄金比 / 中心線** ガイド対応。
- **隅に固定する資料小窓（PiP）＆一時保存トレイ (`S`)**：気になる資料を角にドラッグ＆リサイズ可能なミニウィンドウで固定したり、閲覧を止めずに一時保存して後で Markdown / URL を一括コピーできます。
- **グレースケール (`G`)＆左右反転 (`H`)**：画像のみに適用されるため、文字や保存ボタンは読みやすいまま明度・構図チェックが可能です。
- **スリープ防止（Wake Lock）＆休憩タイマー**：自動スクロール中の画面消灯を防ぎ、15〜60分のフェードアウト休憩タイマーも搭載。

---

## インストール方法

### Chrome / Microsoft Edge 拡張機能（PC 推奨）
1. リポジトリを取得してビルド（または Release から `dist/extension` を入手）：
   ```bash
   npm install
   npm run build
   ```
2. `chrome://extensions/` または `edge://extensions/` を開き、**デベロッパーモード** をオンにします。
3. **パッケージ化されていない拡張機能を読み込む** から `dist/extension` フォルダを選択します。
4. `pinterest.com` を開くと、画面端に半透明のミニカプセルが表示されます。

### ユーザースクリプト（PC + iPad / iPhone Safari + Android）
`dist/pindrift.user.js` をスクリプトマネージャーに導入します：
- **PC**：Tampermonkey / Violentmonkey
- **iPad / iPhone Safari**：無料オープンソースの **Userscripts**（App Store）または Stay（Safari のアドレスバーで **「デスクトップ用Webサイトを表示」** にすると最も快適です）

---

## デフォルトショートカット（設定から自由に変更可能）

| キー | 動作 |
| :--- | :--- |
| `Space` | 自動スクロール開始 / 一時停止 |
| `[` / `]` または `Shift + ↓/↑` | 減速 / 加速 |
| `R` | 0.65画面ぶん滑らかに少し戻す（4秒停止） |
| `Q` | ホバー中の画像をその場で高画質プレビュー |
| `S` | 一時保存トレイに追加（未ホバー時はトレイ開閉） |
| `Z` | 集中表示（ヘッダー・サイドバー非表示） |
| `D` | ダーク背景切替 |
| `G` | グレースケール切替（画像のみ） |
| `H` | 左右反転切替（画像のみ） |
| `L` | ホバー自動停止ロック |

MIT License で公開されています。新言語の追加や改善 PR も大歓迎です！
