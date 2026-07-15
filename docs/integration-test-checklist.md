# 整合測試清單 — Timber Tycoon

> 子系統 8：整合驗證與迴歸測試
> 涵蓋範圍：正常流、邊界條件、異常流
> 最後更新：2026-07-15

---

## 1. 玩家移動

### 1.1 正常流

| # | 測試案例 | 前置條件 | 預期結果 | 測試方法 |
|---|---------|---------|---------|---------|
| M-01 | 鍵盤 WASD 四方向移動 | 遊戲已載入，玩家在場景中央 | 按住 W/A/S/D 玩家分別向上/左/下/右移動，依更新率連續位移 | 手動：逐一按住各鍵觀察 `pos` 變化 |
| M-02 | 方向鍵移動 | 同上 | ↑←↓→ 產生相同方向移動 | 手動 |
| M-03 | 斜向移動 (同時按兩鍵) | 玩家在中央 | W+D 同時按住 → 東北方向移動，速度經向量長度正規化後不超過 `MOVE_SPEED` | 手動：觀察對角線速度不快於單方向 |
| M-04 | 滑鼠/觸控按住行走 | 滑鼠指標位於場景內 | 按住滑鼠 → 玩家朝指標位置移動；顯示 `mouse-target` 環形指示器 | 手動：按住場景右下角觀察玩家移動 |
| M-05 | 鍵盤＋滑鼠混合輸入 | 兩者同時作用 | 鍵盤方向向量加上滑鼠方向向量；鍵盤單位向量視覺上主導 | 手動：同時按 W 與按住右側滑鼠觀察朝向 |
| M-06 | 移動時 facing 朝向更新 | 玩家移動 | `facing` 依主軸 (`abs(dx) >= abs(dy)`) 設為 left/right/up/down；停止時保持最後朝向 | 觀察 `player--{facing}` class 切換 |

### 1.2 遊界條件

| # | 測試案例 | 前置條件 | 預期結果 |
|---|---------|---------|---------|
| M-10 | 玩家到達左上邊界 | 持續按住 W+A | 座標 clamp 至 `BOUND_MIN = 0.03`，不再超出場景 |
| M-11 | 玩家到達右下邊界 | 持續按住 S+D | 座標 clamp 至 `BOUND_MAX = 0.97` |
| M-12 | 滑鼠點擊場景邊緣外 | 按住滑鼠拖出場景 | `updatePointer` 將座標 clamp 至 [0,1]，玩家走到邊界停止 |
| M-13 | 場景尺寸為 0 (未渲染) | `rect.width === 0` | `updatePointer` 回傳 `null`，不發生例外 |
| M-14 | 滑鼠死區內不移動 | 玩家已在指標位置 | `Math.hypot(mdx, mdy) <= MOUSE_DEAD_ZONE (0.01)` → 不產生位移 |

### 1.3 異常流

| # | 測試案例 | 前置條件 | 預期結果 |
|---|---------|---------|---------|
| M-20 | 分頁隱藏時暫停 tick | 切換至其他分頁 | `visibilitychange` → `stop()` 清除 interval；玩家不移動、遊戲 tick 暫停 |
| M-21 | 分頁重新可見後恢復 | 從隱藏切回 | `start()` 重新建立 interval，`last = performance.now()` 重設避免 dt 躍遷 |
| M-22 | 快速按鍵彈跳 (keydown repeat) | 持續按住 W | `e.repeat` 為 true 時 `onDown` 直接 return，不重複觸發 state 更新 |
| M-23 | 非預期按鍵不影響移動 | 按下 Q, R 等 | `KEY_MAP` 中不存在 → `setKey` 直接 return，移動不受影響 |

---

## 2. 站點互動 (8 個站點)

### 2.1 正常流 — 各站點逐一驗證

| # | 站點 | 操作 | 預期結果 |
|---|------|------|---------|
| S-01 | 木材區 (`woodArea`) | 走近 → 按 E → ControlPanel 顯示「採集木頭」按鈕 → 點擊 | `carryWood += min(1, capacity - carryWood)`；HUD 木頭計數增加 |
| S-02 | 鋸木站 (`sawmill`) | 走近 → carryWood >= 2 → 點擊「啟動鋸木」 | `sawmillBusy = true`，`sawmillProgress` 從 0 開始遞增；完成後 `plank += 1` |
| S-03 | 木板暫存區 (`plankStorage`) | 走近 → plank > 0 → 點擊「販售所有木板」 | `plank → 0`，`money += plank * 6` (等同 sellPlanks 因 SellStation 與此共用動作) |
| S-04 | 販售站 (`sellStation`) | 走近 → 顯示「販售木板」與「販售木箱」兩按鈕 |木板販售 → `money += plank * 6`；木箱販售 → `money += crate * 18` |
| S-05 | 背包升級站 (`backpackUpgrade`) | 走近 → 點擊「打開升級選單」 → Modal 開啟 → 點擊「升級」 | `backpackLevel += 1`，`money -= upgradeCost("backpack", level)`，容量 +15 |
| S-06 | 機器升級站 (`machineUpgrade`) | 走近 → 開啟 Modal → 升級 | `machineLevel += 1`，`money -= upgradeCost("machine", level)` |
| S-07 | 工人站 (`workerStation`) | 走近 → 開啟 Modal → 聘請工人 | `workers` 陣列新增 tier，`money -= cost`，已聘請項顯示「已聘請」 |
| S-08 | 區域解鎖站 (`areaUnlock`) | 走近 → 開啟 Modal → 解鎖 | `crateUnlocked = true`，`money -= 500`；解鎖後 Modal 不再 show (`unlocked` return null) |

### 2.2 近接偵測邊界條件

| # | 測試案例 | 前置條件 | 預期結果 |
|---|---------|---------|---------|
| S-20 | 進入站點近接範圍 (`PROXIMITY_THRESHOLD = 0.08`) | 玩家步行至站點 0.07 距離內 | `nearbyStationId` 設為該站點；station-marker 加上 `is-nearby` class；ControlPanel 切換為該站點面板 |
| S-21 | 離開站點近接範圍 | 玩家步行離站點 0.09 距離 | `nearbyStationId → null`；ControlPanel 顯示 idle 訊息 |
| S-22 | 同時在兩站點近接範圍 | 兩站點距離 < 0.16 且玩家位於中間 | `nearestStation` 回傳距離最近者 (首次 `<= nearestDist` 比較) |
| S-23 | 相同站點連續觸發不重複 | 停留在同一站點範圍內 tick 多次 | `nearestStation !== nearbyStationRef.current` 防護：只在變化時觸發 `onNearbyStationChange` |

### 2.3 異常流 — 站點互動保護

| # | 測試案例 | 前置條件 | 預期結果 |
|---|---------|---------|---------|
| S-30 | 背包滿時採集 | `carryWood >= carryCapacity(level)` | 不增加木頭；Toast：`背包已滿，請先加工或升級背包` (tone: warn) |
| S-31 | 木頭不足啟動鋸木 | `carryWood < 2` 且 `sawmillBusy === false` | `startSawmillBatch` 回傳原 state；Toast：`木頭不足，無法啟動鋸木` |
| S-32 | 鋸木忙碌中再次啟動 | `sawmillBusy === true` | `startSawmillBatch` 直接 return 原 state，不重啟 |
| S-33 | 無木板販售 | `plank <= 0` | sellPlanks 動作 return；Toast：`沒有可販售的木板` |
| S-34 | 無木箱販售 | `crate <= 0` | sellCrates 動作 return；Toast：`沒有可販售的木箱` |
| S-35 | 未解鎖製作木箱 | `crateUnlocked === false` → 嘗試 makeCrates | Toast：`請先解鎖木箱製作區` |
| S-36 | 金錢不足以升級 | `money < upgradeCost(...)` | Toast：`金錢不足，無法升級背包/機器` |
| S-37 | 金錢不足以聘請工人 | `money < def.cost` | Toast：`金錢不足，無法聘請工人` |
| S-38 | 重複聘請已聘請工人 | `workers.includes(tier)` | `hireWorker` 直接 return，不扣錢 |
| S-39 | 重複解鎖已解鎖區域 | `crateUnlocked === true` | `unlockCrate` 直接 return |
| S-40 | 無木板製作木箱 | `plank <= 0` 且已解鎖 | Toast：`沒有可製作的木板` |

---

## 3. 工人自動化邏輯

### 3.1 正常流 — runTick 逐工人驗證

| # | 工人 | 測試案例 | 預期結果 |
|---|------|---------|---------|
| W-01 | 採集工人 (`harvest`) | workers 含 harvest → tick | `carryWood += min(3, capacity - carryWood)` 每 tick 最多 3 個 |
| W-02 | 採集工人背包滿 | `carryWood >= capacity` | `room <= 0` → 不增加，不溢出 |
| W-03 | 鋸木工人 (`process`) | workers 含 process → tick | `startSawmillBatch` 自動啟動 (carryWood >= 2 時) |
| W-04 | 鋸木工人進度推進 | sawmillBusy 且 process 已聘 | `sawmillProgress += dtMs / sawmillTimeMs(machineLevel)` 直到 >= 1 → `plank += 1` |
| W-05 | 販售工人 (`sell`) | workers 含 sell 且 plank > 0 → tick | `sellPlanks(plank, money)` → money 增加，`plank → 0` |
| W-06 | 木箱工人 (`crate`) | workers 含 crate、crateUnlocked、plank > 0 → tick | `makeCrates` → `sellCrates` → money 增加，plank 依 ratio 消耗 |
| W-07 | 四工人同時聘請 | workers = [harvest, process, sell, crate] | 全鏈自動化：採集→加工→販售木板→製箱販售，連續 tick 後 money 持續增加 |

### 3.2 邊界條件

| # | 測試案例 | 預期結果 |
|---|---------|---------|
| W-20 | 鋸木進度恰好 >= 1 | `sawmillBusy → false`，`sawmillProgress → 0`，`plank += 1` |
| W-21 | 鋸木進度逼近但未達 1 | 維持 `sawmillBusy`，`sawmillProgress` 為小數，下一 tick 補完 |
| W-22 | crate 工人但 crateUnlocked = false | 跳過 crate 邏輯 (`next.crateUnlocked` 檢查) |
| W-23 | crate 工人但 plank = 0 且 crate = 0 | `plank > 0 \|\| crate > 0` 為 false → 跳過 crate 邏輯 |
| W-24 | sell 工人 plank = 0 | `plank > 0` 為 false → 跳過 sell 邏輯 |
| W-25 | 多 tick 連續調用 | 每次回傳新 state 物件 (不可變更新)，原 state 不被修改 |

### 3.3 異常流

| # | 測試案例 | 預期結果 |
|---|---------|---------|
| W-30 | dtMs 傳 0 | `progress = 0 + 0/duration = 0`，不推進；不拋錯 |
| W-31 | dtMs 傳極大值 (如分頁恢復後) | visibilitychange 恢復時 `last = performance.now()` 重設，dt 正常；即使 dt 大，progress 一次完成 |
| W-32 | workers 為空陣列 | 所有 hasWorker 回傳 false，runTick 回傳淺拷貝原 state |

---

## 4. 遊戲循環 (250ms Tick)

### 4.1 正常流

| # | 測試案例 | 預期結果 |
|---|---------|---------|
| T-01 | tick 間隔為 250ms | `useGameLoop` 以 `BALANCE.tickMs = 250` 設定 interval |
| T-02 | 每次調用 store.tick(dt) | `tick` → `set(runTick(get(), dtMs))` → store 更新 |
| T-03 | dt 由 performance.now() 差值計算 | `now - last` 為實際經過時間，非固定 250 |
| T-04 | scene 移動迴圈 16ms | `GameScene` 內 `useGameLoop` 另以 `LOOP_INTERVAL_MS = 16` 運行移動更新 |

### 4.2 邊界條件

| # | 測試案例 | 預期結果 |
|---|---------|---------|
| T-10 | tickRef 更新但 effect 不重啟 | `tickRef.current = onTick` 在每次 render 更新，但 `useEffect` 依賴僅 `intervalMs`，interval 不被重建 |
| T-11 | document.hidden 初始為 true | `if (!document.hidden) start()` → 不啟動；待 visible 後啟動 |

### 4.3 異常流

| # | 測試案例 | 預期結果 |
|---|---------|---------|
| T-20 | 元件卸載 | cleanup 函數 `stop()` + `removeEventListener("visibilitychange")`，無 interval 洩漏 |
| T-21 | intervalMs 動態改變 (未曾發生) | effect 重新執行：stop 舊 → start 新 |

---

## 5. 存檔/重置

### 5.1 正常流

| # | 測試案例 | 預期結果 |
|---|---------|---------|
| R-01 | 點擊「重置遊戲」按鈕 | `reset()` → `set({ ...INITIAL, toasts: [] })`；所有狀態回到初始值 |
| R-02 | 重置後遊戲可繼續 | 初始 money = 0, carryWood = 0, plank = 0, crate = 0, levels = 0, workers = [], crateUnlocked = false, sawmillBusy = false, openModal = null, nearbyStationId = null |
| R-03 | 重置清除 toast | `toasts → []`，已有 Toast 全部消失 |

### 5.2 邊界條件

| # | 測試案例 | 預期結果 |
|---|---------|---------|
| R-10 | 重置時 Modal 開啟中 | `openModal → null`，Modal 關閉 |
| R-11 | 重置時鋸木進行中 | `sawmillBusy → false`, `sawmillProgress → 0` |

### 5.3 異常流

| # | 測試案例 | 預期結果 |
|---|---------|---------|
| R-20 | 持續點擊重置 | 每次 `set({ ...INITIAL, toasts: [] })`，無累積副作用 |
| R-21 | 重置後 toast 的 setTimeout 仍觸發dismissToast | dismissToast filter 找不到 ID → toasts 不變 (已為空)，無例外 |

---

## 6. 經濟函數 (純函數)

### 6.1 正常流

| # | 函數 | 輸入 | 預期輸出 |
|---|------|------|---------|
| E-01 | `sellPlanks(5, 100)` | plank=5, money=100 | 100 + 5*6 = 130 |
| E-02 | `sellCrates(3, 50)` | crate=3, money=50 | 50 + 3*18 = 104 |
| E-03 | `makeCrates(10, 0)` | plank=10, crate=0 | { plank: 0, crate: 10 } (ratio=1) |
| E-04 | `processBatches(5, 0, 2)` | | possible=min(2, floor(5/2))=2 → { carryWood:1, plank:2, processed:2 } |
| E-05 | `hasWorker(["harvest"], "harvest")` | | true |
| E-06 | `isFull(20, 0)` | | true (capacity=20, carryWood=20) |

### 6.2 邊界條件

| # | 函數 | 輸入 | 預期輸出 |
|---|------|------|---------|
| E-10 | `sellPlanks(0, 100)` | plank=0 | 100 (不變，guard `<= 0`) |
| E-11 | `sellCrates(0, 50)` | | 50 (不變) |
| E-12 | `makeCrates(0, 5)` | plank=0 | { plank: 0, crate: 5 } (made=0，guard `<= 0`) |
| E-13 | `makeCrates(0, 0)` | | { plank: 0, crate: 0 } |
| E-14 | `processBatches(1, 0, 5)` | carryWood < ratio | possible=0 → { carryWood:1, plank:0, processed:0 } |
| E-15 | `carryCapacity(10)` | | 20 + 10*15 = 170 |
| E-16 | `sawmillTimeMs(10)` | | max(220, 900-700) = 220 (觸底) |
| E-17 | `sawmillTimeMs(20)` | | max(220, 900-1400) = 220 (負值觸底) |
| E-18 | `upgradeCost("backpack", 0)` | | round(50 * 1.6^0) = 50 |
| E-19 | `upgradeCost("machine", 5)` | | round(80 * 1.7^5) = round(80*14.198) = 1136 |

### 6.3 異常流

| # | 函數 | 輸入 | 預期輸出 |
|---|------|------|---------|
| E-30 | `sellPlanks(-1, 100)` | plank=-1 | 100 (guard `<= 0`) |
| E-31 | `sellCrates(-5, 0)` | | 0 |
| E-32 | `hasWorker([], "harvest")` | 空陣列 | false |
| E-33 | `isFull(0, 0)` | | false |
| E-34 | `formatMoney(0)` | | "$0" |
| E-35 | `formatCost(0)` | | "$0" (0 < 1000 → floor path) |
| E-36 | `formatCost(1000)` | | "$1k" (>= 1000 → round(1000/100)/10 = 10/10 = 1 → "$1k") |
| E-37 | `formatPercent(1.5)` | | "100%" (clamped) |
| E-38 | `formatPercent(-0.5)` | | "0%" (clamped) |
| E-39 | `clamp(NaN, 0, 1)` | | 0 (NaN → min) |
| E-40 | `createId("toast")` 連續呼叫 | | 每次回傳唯一 ID (counter 遞增 + timestamp) |

---

## 7. Modal 系統

### 7.1 正常流

| # | 測試案例 | 預期結果 |
|---|---------|---------|
| D-01 | `setOpenModal("backpackUpgrade")` → Modal open | `openModal` 設為該 ID；Modal 渲染 overlay + dialog |
| D-02 | 升級 Modal 顯示目前等級/成本/描述 | 顯示 `Lv.{level}`、`${Math.round(cost).toLocaleString()}`、description |
| D-03 | 工人 Modal 列出 4 個 tier | WORKER_TIERS 逐項渲染為 worker-card；已聘、可負擔/不可負擔按鈕狀態正確 |
| D-04 | 區域解鎖 Modal | crateUnlocked=false 時顯示；點擊解鎖 → unlockCrate |

### 7.2 邊界條件

| # | 測試案例 | 預期結果 |
|---|---------|---------|
| D-10 | `closeModal()` | `openModal → null`；Modal `open` prop = false → return null (不渲染) |
| D-11 | 區域已解鎖 modal 仍被請求 | `AreaUnlockModal` `unlocked=true` → component return null |
| D-12 | Esc 鍵關閉 Modal | `keydown` listener → `onClose()` → `closeModal()` |

### 7.3 異常流

| # | 測試案例 | 預期結果 |
|---|---------|---------|
| D-20 | Modal 開啟時 dialog 取得焦點 | `dialog?.focus()` 呼叫，`tabIndex={-1}` 允許程式聚焦 |
| D-21 | Modal overlay 點擊 → onClose | `onClick={onClose}` 在 overlay 層；dialog `stopPropagation` 防止穿透 |
| D-22 | 重置後 Modal 自動關閉 | `openModal → null`，所有 Modal `open=false` → return null |

---

## 8. 無障礙 (Accessibility)

| # | 測試案例 | 預期結果 |
|---|---------|---------|
| A-01 | Tab 鍵可依序聚焦所有可互動元素 | 按鈕、Modal 關閉鈕、Toast 按鈕可 Tab 到達 |
| A-02 | Enter/Space 觸發互動 | `useKeyboard` 中 Enter/Space 映射為 interact；按鈕原生支援 Enter/Space |
| A-03 | Esc 關閉 Modal | Modal `keydown` listener 攔截 Escape → onClose |
| A-04 | Modal 有 `role="dialog"` + `aria-modal="true"` + `aria-label` | Modal.tsx 已設定 |
| A-05 | ProgressBar 有 `role="progressbar"` + aria-valuemin/max/now + aria-label | ProgressBar.tsx 已設定 |
| A-06 | Toast 有 `aria-live="polite"` | ToastStack `aria-live="polite"` `aria-atomic="false"` |
| A-07 | 場景有 `aria-label="遊戲場景"` | App.tsx 段落已設定 |
| A-08 | Player 有 `aria-label="玩家"` | GameScene.tsx 已設定 |
| A-09 | 裝飾性 icon 有 `aria-hidden="true"` | station-marker__icon、player__sprite、mouse-target、control-panel__icon 已設定 |
| A-10 | `prefers-reduced-motion` | global.css 媒體查詢將所有 animation/transition 降至 0.001ms |
| A-11 | `:focus-visible` 焦點環 | global.css 使用 `box-shadow: var(--focus-ring)` |
| A-12 | `index.html` lang="zh-Hant" | 正確標記繁中文語言 |

---

## 9. 迴歸測試 — 跨子系統互動

| # | 測試案例 | 前置條件 | 預期結果 |
|---|---------|---------|---------|
| G-01 | 完整遊戲流程：採集→加工→販售→升級→聘工人→解鎖→製箱 | 初始狀態 | 全鏈可完成，money 持續增長，無例外 |
| G-02 | 長時運行 10 分鐘 | 已聘四工人 | 木頭不溢出、木板/木箱不為負、money 單調遞增 |
| G-03 | Tab 切換 10 次後遊戲狀態一致 | 中途切換分頁 | 恢復後 tick 正常，無 dt 躍遷導致瞬間完成大量批次 |
| G-04 | Reset 在各狀態下執行 | Modal 開啟、鋸木中、有 toast | 全部歸零，無殘留 |
| G-05 | 快速連續採集 100 次 | 持續點擊採集 | carryWood clamp 至 capacity，不溢出 |
| G-06 | 快速連續升級 10 次 | 足夠金錢 | backpackLevel 正確遞增，cost 指數成長 |
| G-07 | 快速連續聘請四工人 | 足夠金錢 | workers 含 4 項，不重複 |
| G-08 | 所有 Modal 同時嘗試開啟 | 連續 setOpenModal | 僅最後一個 Modal 顯示 (openModal 為單一值) |

---

## 測試執行方式

### 手動測試 (適用於 UI/移動/視覺)

1. `npm run dev` 啟動開發伺服器 (port 5173)
2. 依照上表逐項驗證
3. 使用 DevTools Console 檢查 store 狀態：`useGameStore.getState()`

### 自動化測試 (適用於純函數)

以下函數可無需 DOM 直接在 Node 環境測試：

```bash
node --input-type=module -e "
  import { sellPlanks, sellCrates, makeCrates, processBatches, hasWorker, isFull } from './src/engine/economy.ts';
  import { runTick, startSawmillBatch } from './src/engine/automation.ts';
  import { carryCapacity, sawmillTimeMs, upgradeCost } from './src/config/balance.ts';
  import { formatMoney, formatNumber, formatCost, formatPercent } from './src/utils/format.ts';
  import { clamp, lerp, moveToward, createId } from './src/utils/math.ts';
  // 執行 E-01 ~ E-40 測試…
"
```

### 測試覆蓋率目標

| 模組 | 目標覆蓋率 | 優先級 |
|------|-----------|--------|
| `engine/economy.ts` | 100% | 最高 (純函數) |
| `engine/automation.ts` | 100% | 最高 (純函數) |
| `config/balance.ts` | 100% | 高 (計算函數) |
| `utils/format.ts` | 100% | 高 (純函數) |
| `utils/math.ts` | 100% | 高 (純函數) |
| `state/gameStore.ts` | 80%+ | 中 (需 DOM mock) |
| `hooks/*` | 60%+ | 低 (需 React testing) |
| `components/*` | 50%+ | 低 (需瀏覽器環境) |
