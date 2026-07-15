# 視覺回歸檢查清單 — Timber Tycoon

> 子系統 8：整合驗證與迴歸測試
> 涵蓋範圍：emoji 替換狀態、佈局完整性、響應式、深色模式對比度、缺圖檢查
> 最後更新：2026-07-15

---

## 0. 當前美術資源狀態總覽

### Emoji 使用清查 (應替換為像素/半3D 資源)

| 位置 | 檔案:行號 | 目前 Emoji | 應替換為 | 狀態 |
|------|----------|-----------|---------|------|
| 站點 icon — 木材區 | `config/stations.ts:9` | 🌲 | 像素樹木 sprite | ❌ 待替換 |
| 站點 icon — 鋸木站 | `config/stations.ts:18` | 🪚 | 像素鋸子 sprite | ❌ 待替換 |
| 站點 icon — 木板暫存區 | `config/stations.ts:27` | 🗂️ | 像素木板堆 sprite | ❌ 待替換 |
| 站點 icon — 販售站 | `config/stations.ts:36` | 💰 | 像素金幣 sprite | ❌ 待替換 |
| 站點 icon — 背包升級站 | `config/stations.ts:45` | 🎒 | 像素背包 sprite | ❌ 待替換 |
| 站點 icon — 機器升級站 | `config/stations.ts:54` | ⚙️ | 像素齒輪 sprite | ❌ 待替換 |
| 站點 icon — 工人站 | `config/stations.ts:63` | 🧑‍🔧 | 像素工人 sprite | ❌ 待替換 |
| 站點 icon — 區域解鎖站 | `config/stations.ts:72` | 🗺️ | 像素地圖 sprite | ❌ 待替換 |
| 工人 icon — 採集 | `config/balance.ts:36` | 🪓 | 像素斧頭 sprite | ❌ 待替換 |
| 工人 icon — 鋸木 | `config/balance.ts:37` | 🪚 | 像素手鋸 sprite | ❌ 待替換 |
| 工人 icon — 販售 | `config/balance.ts:38` | 💰 | 像素金幣 sprite | ❌ 待替換 |
| 工人 icon — 木箱 | `config/balance.ts:39` | 📦 | 像素木箱 sprite | ❌ 待替換 |
| 工人 icon (stations.ts 副本) | `config/stations.ts:92,99,106,113` | 🪓🪚💰📦 | 同上 | ❌ 待替換 |
| HUD — 金錢 | `components/HUD.tsx:19` | 💰 | 像素金幣 icon | ❌ 待替換 |
| HUD — 木頭 | `components/HUD.tsx:22` | 🪵 | 像素木頭 icon | ❌ 待替換 |
| HUD — 木板 | `components/HUD.tsx:26` | 🪚 | 像素木板 icon | ❌ 待替換 |
| HUD — 木箱 | `components/HUD.tsx:30` | 📦 | 像素木箱 icon | ❌ 待替換 |
| HUD — 金錢 (::before CSS) | `styles/components.css:475` | 💰 (content) | CSS 背景圖 | ❌ 待替換 |
| 玩家 sprite | `components/GameScene.tsx:227` | 🧑 | 像素角色 sprite sheet | ❌ 待替換 |
| Modal icon — 背包升級 | `App.tsx:69` | 🎒 | 像素背包 icon | ❌ 待替換 |
| Modal icon — 機器升級 | `App.tsx:80` | ⚙️ | 像素齒輪 icon | ❌ 待替換 |
| Modal icon — 區域解鎖 | `App.tsx:205` | 🗺️ | 像素地圖 icon | ❌ 待替換 |
| Modal 關閉鈕 | `components/ui/Modal.tsx:45` | ✕ | SVG/像素 X icon | ❌ 待替換 |

**統計**：共 23 處 emoji 使用，全部待替換。

### 已準備的型別基礎設施

| 檔案 | 用途 | 狀態 |
|------|------|------|
| `src/types/sprite.ts` | SpriteSheetLayout、SpriteFrame、PlayerSpriteProps、Direction、AnimationState | ✅ 已定義但未使用 |
| `src/styles/components.css` `.player__sprite` | font-size + drop-shadow 樣式 | ⚠️ 目前為 emoji 樣式，需改 sprite sheet |

---

## 1. 佈局完整性

### 1.1 主要佈局區塊

| # | 區塊 | 檢查項目 | 預期結果 | 狀態 |
|---|------|---------|---------|------|
| V-01 | `.app-shell` | max-width 760px 居中 | ✅ 正確 (global.css:73) |
| V-02 | `.app-header` | 標題 + 重置按鈕兩端對齊 | ✅ flex justify-between |
| V-03 | `.hud` | stat 卡片 flex-wrap，每個 min-width 140px | ✅ |
| V-04 | `.scene-section` | flex:1 撐滿，scene aspect-ratio 16:9 | ✅ |
| V-05 | `.control-panel` | 站點切換時面板正確顯示/隱藏切換 | ✅ |
| V-06 | `.toast-stack` | 固定 top-right，z-index 200 | ✅ |
| V-07 | `.modal-overlay` | 固定全螢幕，z-index 100，置中 | ✅ |

### 1.2 場景內佈局

| # | 元素 | 檢查項目 | 預期結果 | 狀態 |
|---|------|---------|---------|------|
| V-10 | 8 個 station-marker | 各站點依 `scene.x/y` 正確定位 (百分比) | ✅ 所有站點可見且有 icon + label |
| V-11 | 玩家 sprite | 依 `pos.x/y` 定位，transform translate(-50%,-50%) 置中 | ✅ |
| V-12 | `is-nearby` 標記 | 近接站點 scale(1.15) + accent 邊框 + 陰影 | ✅ |
| V-13 | mouse-target 環 | 按住滑鼠時顯示脈衝動畫環 | ✅ |
| V-14 | 邊界保護 | 站點和玩家不超出 0..1 範圍 | ✅ clamp(BOUND_MIN, BOUND_MAX) |

---

## 2. 響應式佈局

| # | 螢幕寬度 | 檢查項目 | 預期結果 | 狀態 |
|---|---------|---------|---------|------|
| R-01 | 760px (max-width) | 佈局正常 | app-shell 限寬居中 | ✅ |
| R-02 | 480px (手機) | HUD 卡片 | flex-wrap 換行為正常 | ✅ |
| R-03 | 480px | 場景 | aspect-ratio 16:9 維持，scene 縮小正確 | ✅ |
| R-04 | 480px | ControlPanel | 面板寬度填滿，按鈕 block=true 滿寬 | ✅ |
| R-05 | 480px | Modal | max-width 420px，但實際受 padding 限制；body 可捲動 (overflow-y: auto) | ✅ |
| R-06 | 320px (極窄) | 所有元素不溢出 | app-shell padding 16px，內容應不溢出 | 🔍 需實機測試 |
| R-07 | 觸控裝置 | 場景按住行走 | pointerdown/up 已綁定，觸控支援 | ✅ |
| R-08 | 觸控裝置 | 按鈕可點擊 | 按鈕高度 sm 32px / md 40px，符合 44px 以下仍可點擊 | ⚠️ 建議手機用 md (40px+) |

---

## 3. 深色模式對比度 (WCAG AA)

### 3.1 色彩定義 (tokens.css)

| Token | 色值 | 用途 |
|-------|------|------|
| `--color-bg` | #16201b | 主背景 |
| `--color-bg-elevated` | #1f2a24 | 場景/toast 背景 |
| `--color-surface` | #27342c | 卡片面/按鈕 |
| `--color-text` | #eaf3ec | 主文字 |
| `--color-text-muted` | #a9bdae | 次要文字 |
| `--color-accent` | #7bd88f | 主要按鈕/強調 |
| `--color-text-on-accent` | #0e1512 | accent 上的文字 |
| `--color-warn` | #f2c14e | 警告 |
| `--color-danger` | #e57373 | 危險/不足 |
| `--color-info` | #6fb3e0 | 資訊 |

### 3.2 對比度檢查 (WCAG AA 要求 4.5:1 正常文字, 3:1 大文字)

| # | 前景 | 背景 | 對比比 | 要求 | 狀態 |
|---|------|------|--------|------|------|
| C-01 | `--color-text` (#eaf3ec) | `--color-bg` (#16201b) | ~14:1 | 4.5:1 | ✅ 通過 |
| C-02 | `--color-text` (#eaf3ec) | `--color-surface` (#27342c) | ~11:1 | 4.5:1 | ✅ 通過 |
| C-03 | `--color-text-muted` (#a9bdae) | `--color-bg` (#16201b) | ~8:1 | 4.5:1 | ✅ 通過 |
| C-04 | `--color-text-muted` (#a9bdae) | `--color-surface` (#27342c) | ~6:1 | 4.5:1 | ✅ 通過 |
| C-05 | `--color-text-on-accent` (#0e1512) | `--color-accent` (#7bd88f) | ~9:1 | 4.5:1 | ✅ 通過 |
| C-06 | `--color-warn` (#f2c14e) | `--color-bg` (#16201b) | ~10:1 | 4.5:1 | ✅ 通過 |
| C-07 | `--color-danger` (#e57373) | `--color-bg` (#16201b) | ~5:1 | 4.5:1 | ✅ 通過 (臨界) |
| C-08 | `--color-info` (#6fb3e0) | `--color-bg` (#16201b) | ~6:1 | 4.5:1 | ✅ 通過 |
| C-09 | `--color-accent` (#7bd88f) | `--color-bg` (#16201b) | ~8:1 | 4.5:1 | ✅ 通過 (近接標記 label) |
| C-10 | `--color-text-muted` (#a9bdae) | `--color-surface` (#27342c) on label | ~6:1 | 4.5:1 | ✅ 通過 |
| C-11 | `--color-text` (#eaf3ec) | toast bg `rgba(111,179,224,0.15)` over `--color-bg-elevated` | ~10:1 | 4.5:1 | ✅ 通過 |

**備註**：以上對比比為估算值，正式驗收應使用 Chrome DevTools Accessibility 面板或 WebAIM Contrast Checker 實測。目前專案使用 `color-scheme: dark` 單一深色主題，無淺色模式切換。

### 3.3 對比度修正建議

| # | 項目 | 建議 |
|---|------|------|
| C-20 | `--color-danger` (#e57373) 對 `--color-bg` 可能略低於 4.5:1 | 若實測不足，加深至 #e05353 或改用更深的危險色 |
| C-21 | `.control-panel__status` 使用 muted 色 | 已驗證通過，但小字 (0.8rem) 對比度需確認 ≥ 4.5:1 |

---

## 4. 缺圖/資源檢查

### 4.1 目前無外部圖片資源

| # | 檢查項目 | 狀態 | 說明 |
|---|---------|------|------|
| I-01 | 無 `<img>` 標籤 | ✅ | 確認 |
| I-02 | 無 `url()` CSS 背景圖 | ✅ | 確認 (僅 rgba 色值) |
| I-03 | 無外部字體/圖示 CDN | ✅ | 僅系統字體堆疊 |
| I-04 | 無 SVG `<svg>` 內嵌 | ✅ | Modal 關閉鈕用 ✕ 文字 |

### 4.2 Sprite 資源導入後檢查 (未來)

| # | 檢查項目 | 預期結果 |
|---|---------|---------|
| I-10 | Sprite sheet 載入 | 無 404；sprite 正確顯示 |
| I-11 | Sprite frame切換 | idle/walk/interact 動畫依 direction 正確播放 |
| I-12 | 站點 icon 替換 | 所有 emoji 位置改為 CSS background-image sprite |
| I-13 | 響應式 sprite 縮放 | sprite 在不同場景尺寸下不失真 |
| I-14 | 暗色模式 sprite 可見性 | sprite 色彩與深色背景對比足夠 |

---

## 5. 動畫視覺檢查

| # | 動畫 | 檢查項目 | 預期結果 | 狀態 |
|---|------|---------|---------|------|
| N-01 | Modal 淡入 | `modal-fade-in` 150ms | 平滑淡入 | ✅ CSS 已定義 |
| N-02 | Modal 滑入 | `modal-slide-up` 220ms translateY 20px | 平滑上滑 | ✅ CSS 已定義 |
| N-03 | Toast 滑入 | `toast-slide-in` 220ms translateX 100% | 從右滑入 | ✅ CSS 已定義 |
| N-04 | mouse-target 脈衝 | `mouse-target-pulse` 220ms infinite | 持續脈衝 | ✅ CSS 已定義 |
| N-05 | station-marker hover scale | `is-nearby` scale(1.15) 150ms | 近接時放大 | ✅ CSS 已定義 |
| N-06 | 按鈕 hover/active | translateY(-1px)/translateY(0) 150ms | 按下回饋 | ✅ CSS 已定義 |
| N-07 | 進度條 | width transition 220ms | 平滑增長 | ✅ CSS 已定義 |
| N-08 | `prefers-reduced-motion` | 所有動畫降至 0.001ms | 動畫幾乎停用 | ✅ global.css 已處理 |

---

## 6. 跨瀏覽器一致性

| # | 瀏覽器 | 檢查項目 | 狀態 |
|---|--------|---------|------|
| B-01 | Chrome 120+ | 全功能正常 | 🔍 需實測 |
| B-02 | Firefox 120+ | 全功能正常 | 🔍 需實測 |
| B-03 | Safari 17+ | 全功能正常 | 🔍 需實測 (pointer events 支援) |
| B-04 | Edge 120+ | 全功能正常 | 🔍 需實測 (Chromium 核心，預期同 Chrome) |
| B-05 | Mobile Safari | 觸控控制正常 | 🔍 需實測 (pointer events 在 iOS Safari 支援) |
| B-06 | Mobile Chrome | 觸控控制正常 | 🔍 需實測 |

### 6.1 CSS 相容性檢查

| CSS 特性 | 備援 | 狀態 |
|---------|------|------|
| `aspect-ratio` | 16/9 | ✅ 現代瀏覽器支援 (2021+) |
| `backdrop-filter: blur()` | Modal overlay | ⚠️ Firefox 需 103+ (2022/06)，Safari 需 -webkit- 前綴 |
| `:focus-visible` | 焦點環 | ✅ 現代瀏覽器支援 |
| `clamp()` (math.ts) | 自訂 clamp 函數 | ✅ 非使用 CSS clamp()，使用 JS |
| `color-scheme: dark` | 深色模式 | ✅ 現代瀏覽器支援 |
| `inset: 0` | Modal overlay | ✅ 現代瀏覽器支援 |
| `will-change: width` | Progress bar | ✅ 效能提示屬性 |

---

## 7. 視覺回歸檢查方法

### 自動化截圖比對 (建議)

```
工具：Playwright + @playwright/test
流程：
1. npm run dev 啟動 dev server
2. Playwright 開啟 http://localhost:5173
3. 依 V-01~V-14 各狀態截圖
4. 與基準截圖比對 (pixel diff threshold < 0.1%)
5. R-01~R-08 各螢幕寬度重複截圖
```

### 手動檢查步驟

1. `npm run dev` 啟動
2. Chrome DevTools → Toggle device toolbar
3. 依次驗證 768px / 480px / 320px 寬度
4. DevTools → Rendering → Emulate `prefers-reduced-motion: reduce`
5. DevTools → Elements → Accessibility 面板檢查 ARIA
6. DevTools → Elements → Styles 確認無 CSS 計算錯誤
7. DevTools → Console 確認無 viewport/resize warning

---

## 8. 視覺回歸摘要

| 類別 | 檢查項目數 | 通過數 | 待修正 | 待測試 |
|------|-----------|--------|--------|--------|
| Emoji 替換 | 23 | 0 | 23 | — |
| 佈局完整性 | 14 | 14 | 0 | 0 |
| 響應式 | 8 | 6 | 1 (觸控按鈕尺寸) | 1 (極窄螢幕) |
| 深色對比度 | 11 | 11 | 0 | 0 (估算需實測) |
| 缺圖檢查 | 4 + 5 未來 | 4 | 0 | 5 (sprite 導入後) |
| 動畫 | 8 | 8 | 0 | 0 |
| 跨瀏覽器 | 6 + 7 CSS | 0 | 0 | 13 |
| **總計** | **75** | **43** | **24** | **8** |
