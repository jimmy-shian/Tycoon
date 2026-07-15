# 動畫與轉場潤飾系統 — 整合驗證清單

> 子系統 7 產出物。手動測試動畫完整性、效能、無障礙。

## 1. Button 互動狀態

| # | 測試步驟 | 預期結果 | 通過 |
|---|----------|----------|------|
| 1.1 | 滑鼠移到任意按鈕 | 按鈕 translateY(-1px) 上浮,200ms 內 spring 緩動 | □ |
| 1.2 | 按下按鈕不放 | 按鈕 scale(0.97) 按壓回饋 | □ |
| 1.3 | 放開按鈕 | 回到 hover 或 idle 狀態,transform 回彈 | □ |
| 1.4 | Tab 聚焦按鈕 | :focus-ring 3px accent 光環顯示 | □ |
| 1.5 | 按鈕 disabled (資源不足) | opacity 0.45、saturate 0.6、cursor not-allowed,顏色變淡漸變 | □ |
| 1.6 | 從 disabled 變 enabled | 反向漸變 (220ms) 平滑過渡,非瞬切 | □ |
| 1.7 | Modal 關閉鈕 hover | ✕ 圖示 scale(1.1) 放大 | □ |
| 1.8 | Modal 關閉鈕 active | scale(0.92) 按壓 | □ |

## 2. Modal 進退場

| # | 測試步驟 | 預期結果 | 通過 |
|---|----------|----------|------|
| 2.1 | 靠近站點 → 打開升級選單 | overlay fade-in (150ms) + 卡片 slide-up + scale (220ms emphasized) | □ |
| 2.2 | Esc 鍵或點 overlay 關閉 | 卡片 slide-down + 縮小,overlay fade-out (150ms exit),**動畫完成後才卸載** | □ |
| 2.3 | 連續快速開關同一 modal | 不卡殘影;每次正確播進退場 | □ |
| 2.4 | 切換不同 modal (backpack → worker) | 舊的退場、新的進場不重疊 broken state | □ |
| 2.5 | modal 開啟時 focus 落在 dialog | 可立即 Tab 巡覽內部 | □ |

## 3. Toast 進退場 + Stagger

| # | 測試步驟 | 預期結果 | 通過 |
|---|----------|----------|------|
| 3.1 | 觸發 toast (如採集滿背包) | 從右側 slide-in (220ms emphasized) | □ |
| 3.2 | 連續觸發 3+ toast | 入場間隔 40ms 階梯式 stagger | □ |
| 3.3 | 等 2.6s | toast 自動 slide-out (150ms exit) 後移除 | □ |
| 3.4 | 點 toast 手動關閉 | 立即觸發 leaving → slide-out → dismiss | □ |
| 3.5 | hover toast | translateX(-4px) + shadow-lg | □ |
| 3.6 | active (點擊) toast | translateX(-4px) scale(0.97) | □ |
| 3.7 | 退場途中 hover | 不再觸發 hover transform (leaving 優先) | □ |

## 4. 數字滾動 (HUD / ControlPanel)

| # | 測試步驟 | 預期結果 | 通過 |
|---|----------|----------|------|
| 4.1 | 販售木板獲得金錢 | 💰 數字 rAF 滾動 (ease-out,大額約 700ms),金額逐步加總 | □ |
| 4.2 | 升級扣除金錢 | 數字反向遞減滾動,並觸發 flash-down (紅色下沉動畫) | □ |
| 4.3 | 採集木頭 +1 | 🪵 小額變化 (約 180ms) 快速補差,flash-up 綠色上浮 | □ |
| 4.4 | 木板/木箱數字變化 | 同步滾動 + 方向 flash | □ |
| 4.5 | 大額跳躍 (重置後再賣) | 時長自動拉長到 700ms,有慣性滾動感 | □ |
| 4.6 | 數字變動中文字寬度 | tabular-nums 不抖動 (等寬數字) | □ |
| 4.7 | ControlPanel sellStation 餘額顯示 | `AnimatedNumber` 嵌入 status 文字中正確滾動 | □ |

## 5. 進度條平滑

| # | 測試步驟 | 預期結果 | 通過 |
|---|----------|----------|------|
| 5.1 | HUD 背包容量條 (採集中) | 寬度 RAF 平滑追蹤 (260ms ease-out),非瞬跳 | □ |
| 5.2 | 鋸木進度條 (sawmill busy) | 寬度隨 sawmillProgress 平滑增長 | □ |
| 5.3 | 進度條流光 | fill 內有 shimmer 水平流動 (1.6s 線性) | □ |
| 5.4 | 進度條達 100% | 觸發 brightness 1→1.6→1 脈衝 (420ms spring) 後熄滅 | □ |
| 5.5 | 容量歸零 (販售後) | 寬度平滑回縮至 0 | □ |
| 5.6 | 進度條 aria | role=progressbar + aria-valuenow 正確更新 | □ |

## 6. 頁面級轉場

| # | 測試步驟 | 預期結果 | 通過 |
|---|----------|----------|------|
| 6.1 | 玩家走向不同站點 | ControlPanel 切換:舊站點 idle / 新站點欄位 slide-up fade-in (220ms) | □ |
| 6.2 | 離開所有站點 (nearby=null) | ControlPanel 顯示 idle "靠近工作站" 提示,fade-in | □ |
| 6.3 | 同站點停留 | 不重複觸發 enter 動畫 (key 相同不 remount) | □ |
| 6.4 | HUD 初次載入 | 4~5 個 stat 階梯式入場 (40ms 間隔) | □ |

## 7. 站點標記 (station-marker)

| # | 測試步驟 | 預期結果 | 通過 |
|---|----------|----------|------|
| 7.1 | 玩家靠近站點 | icon scale(1.18) + accent 邊框 + box-shadow,220ms spring | □ |
| 7.2 | is-nearby 持續 | icon 外圍有 pulse-ring 光環 (2 週期 loop,300ms) | □ |
| 7.3 | label 配色 | 文字 / 邊框轉 accent 色,150ms 過渡 | □ |
| 7.4 | 離開站點 | 縮回原 scale,光環消失,220ms 平滑回退 | □ |
| 7.5 | 連續在兩站點邊界來回 | 不閃爍殘影;每次正確切換 | □ |

## 8. 玩家移動

| # | 測試步驟 | 預期結果 | 通過 |
|---|----------|----------|------|
| 8.1 | WASD / 方向鍵移動 | 玩家 sprite 隨 RAF 平滑移動 (16ms loop,無 layout 抖動) | □ |
| 8.2 | 移動中 | PlayerSprite 觸發 walk / bob 步態動畫 | □ |
| 8.3 | 停止移動 | 立即回到 idle,無殘影 | □ |
| 8.4 | 滑鼠長按拖曳 | 朝指標走,bob 步態正常,滑鼠 ring pulse 不中斷 | □ |
| 8.5 | 鍵盤 + 滑鼠同時 | 鍵盤 unit 向量優先,動畫連續 | □ |

## 9. prefers-reduced-motion (無障礙)

| # | 測試步驟 | 預期結果 | 通過 |
|---|----------|----------|------|
| 9.1 | 系統開啟「減少動態效果」 | 所有 CSS transition/animation 等同 0ms,瞬切 | □ |
| 9.2 | 無限循環動畫 (shimmer / pulse-ring / bob) | 被 `animation-iteration-count:1` 停用,只播一幀 | □ |
| 9.3 | 金錢數字變化 | 瞬切至最終值,無 rAF 滾動 | □ |
| 9.4 | 進度條 | 瞬切至目標寬度,無 shimmer,無 complete pulse | □ |
| 9.5 | Modal 關閉 | 不等退場動畫,立即卸載 | □ |
| 9.6 | Toast | 立即顯示,2.6s 後直接消失 (leaving 動畫 0ms) | □ |
| 9.7 | scroll-behavior | 確保非 smooth (避免捲動動畫干擾) | □ |

## 10. 效能

| # | 測試步驟 | 預期結果 | 通過 |
|---|----------|----------|------|
| 10.1 | DevTools Performance 錄製 5s 遊戲 | 主執行緒無長任務 (>50ms),frame 維持 60fps | □ |
| 10.2 | 連續採集 + 鋸木 + 賣 | 無 layout thrashing (transform/opacity 主導) | □ |
| 10.3 | `npm run build` | JS gzip < 80kB (實測 62.24kB);CSS gzip < 10kB (實測 5.88kB) | ✅ |
| 10.4 | 記憶體 (DevTools heap snapshot) | 切換 modal/站點多次後無洩漏 (RAF/timer 已清) | □ |
| 10.5 | 同時多 toast + 鋸木進度 | 無掉幀 | □ |

## 11. 像素對齊 / 風格

| # | 測試步驟 | 預期結果 | 通過 |
|---|----------|----------|------|
| 11.1 | PlayerSprite / 圖示放大检視 | `image-rendering: pixelated`,像素邊緣銳利不模糊 | □ |
| 11.2 | 數字字符 | tabular-nums 等寬,抖動最小化 | □ |
| 11.3 | station-marker pulse-ring | 整數 px 尺寸,環不半像素破碎 | □ |

## 12. 一致性 / 邊界

| # | 測試步驟 | 預期結果 | 通過 |
|---|----------|----------|------|
| 12.1 | 重置遊戲 | 所有數字瞬間歸零 (ichunks 跳躍經 useCountUp 自動 auto-duration);toast 清空 | □ |
| 12.2 | 揹包滿 alert toast | warn tone 邊框/底色正確,動畫同一般 toast | □ |
| 12.3 | 升級成功 toast | success tone + 正常入退場 | □ |
| 12.4 | 木箱解鎖 (area) | modal 關閉、crateUnlocked=true、HUD 出現 📦 stat 並依序 stagger 入場 | □ |
| 12.5 | 極小視窗 (760px 以下) | HUD wrap、動畫仍正常 | □ |
| 12.6 | 背景分頁切換再回 | useGameLoop 暫停/恢復,數字不誤跳 | □ |

## 13. 跨瀏覽器

| # | 測試步驟 | 預期結果 | 通過 |
|---|----------|----------|------|
| 13.1 | Chrome | 全功能正常 | □ |
| 13.2 | Edge | 全功能正常 | □ |
| 13.3 | Firefox | backdrop-filter blur 支援;transform/animation 正常 | □ |
| 13.4 | Safari (若可測) | 動畫正常;backdrop-filter -webkit- prefix 由 Vite 處理 | □ |

## 14. 回歸

| # | 測試步驟 | 預期結果 | 通過 |
|---|----------|----------|------|
| 14.1 | `npm run typecheck` | 0 errors | ✅ |
| 14.2 | `npm run build` | 成功,無 404 / 無 missing asset | ✅ |
| 14.3 | 控制台無 React warning | 無 key warning、無 hydration warning | □ |
| 14.4 | 既有功能 (採集/鋸木/販售/升級/工人/解鎖) | 邏輯不受動畫影響 | □ |

---

## 產出檔案清單

| 檔案 | 動作 | 內容 |
|------|------|------|
| `src/styles/tokens.css` | 擴展 | duration ×5、easing ×6、stagger、anim-速記 ×6、keyframes ×16、reduced-motion token 降級 |
| `src/styles/components.css` | 強化 | Button / Progress / Modal / Toast / station-marker / player / HUD / ControlPanel 動畫 |
| `src/styles/global.css` | 強化 | prefers-reduced-motion iteration-count + scroll-behavior |
| `src/hooks/useCountUp.ts` | 新增 | RAF ease-out 數字插值,auto-duration,prefers-reduced-motion 瞬切 |
| `src/components/AnimatedNumber.tsx` | 新增 | useCountUp + 方向感知 flash + format/prefix |
| `src/components/AnimatedProgressBar.tsx` | 新增 | RAF 平滑寬度 + shimmer + complete 脈衝 |
| `src/components/ui/Modal.tsx` | 重寫 | 延遲卸載 grace period,reduced-motion 跳退場 |
| `src/components/ui/Toast.tsx` | 重寫 | 生命週期自管 + stagger + leaving 動畫 |
| `src/state/gameStore.ts` | 調整 | 移除 auto-dismiss (交由 ToastStack 管理) |
| `src/components/HUD.tsx` | 整合 | AnimatedNumber + AnimatedProgressBar |
| `src/components/ControlPanel.tsx` | 整合 | AnimatedProgressBar + AnimatedNumber |
| `src/components/ui/ResourceIcon.tsx` | 修補 | 加 alias (money/wood/...) → resMoney normalizer,維持 typecheck |
| `src/components/GameScene.tsx` | 整合 | moving state 銜接 PlayerSprite isMoving |
| `src/App.tsx` | 整合 | ControlPanel key 觸發站點切換入場動畫 |
