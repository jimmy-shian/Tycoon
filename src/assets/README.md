# 美術資源管線與像素藝術規範

## 目錄結構

```
public/
└── assets/
    └── sprites/
        ├── player.webp          # 玩家 spritesheet (16×16 帧, 10 rows × 4 cols)
        ├── player.png           # PNG 回退
        ├── woodArea.webp        # 木材區 (靜態 + active)
        ├── woodAreaActive.webp  # 木材區工作中動畫
        ├── sawmill.webp         # 鋸木站
        ├── sawmillActive.webp   # 鋸木站工作中動畫
        ├── plankStorage.webp    # 木板暫存區
        ├── sellStation.webp     # 販售站
        ├── sellStationActive.webp
        ├── backpackUpgrade.webp # 背包升級站
        ├── machineUpgrade.webp  # 機器升級站
        ├── workerStation.webp   # 工人站
        ├── areaUnlock.webp      # 區域解鎖站
        └── hud-icons.webp       # HUD 資源圖示 (16×16, 4 frames in one row)
```

## 像素網格規範

| 參數 | 值 | 說明 |
| --- | --- | --- |
| `PIXEL_GRID` | 16px | 最小繪製網格。所有精靈的 frame 寬高必須為此值的整數倍 |
| `SPRITE_CELL_PX` | 32px | 邏輯解析度基準。玩家與 HUD 使用 16px frames，站點建築使用自訂尺寸 |
| `--sprite-scale` | 2 | CSS 縮放倍率。`--sprite-display-size = 32 × 2 = 64px` |
| `ISO_TILE_RATIO` | 0.5 | 半3D 斜視角基座水平偏移比 |

### 色彩調色盤

沿用既有 CSS 變數（`tokens.css`），確保精靈色彩與 UI 一致：

| Token | 色碼 | 用途 |
| --- | --- | --- |
| `--color-wood` | `#c08a4a` | 木頭資源、木材區 |
| `--color-plank` | `#e0b878` | 木板、鋸木站 |
| `--color-crate` | `#b5763c` | 木箱、區域解鎖 |
| `--color-money` | `#f2c14e` | 金錢、販售站 |
| `--color-accent` | `#7bd88f` | 強調色、升級站 |
| `--color-info` | `#6fb3e0` | 工人站 |
| `--color-value-text` | `#eaf3ec` | 精靈亮部 |
| `--color-surface` | `#27342c` | 精靈暗部/輪廓 |

### 半3D（斜視角）規範

- **視角**：dimetric（2:1 等距投影），水平偏移 `ISO_TILE_RATIO = 0.5`
- **基座**：每棟建築底部繪製橢圓陰影，高度 = `buildingSize.height × 0.15`
- **光照**：左上光源，亮部在左上、暗部在右下
- **描邊**：使用 `--color-surface` 系列深色，1px 描邊

## Spritesheet 排列規範

### 玩家（`player.webp`）

Frame 尺寸：16×16px

```
         Col0  Col1  Col2  Col3
Row 0    idle-down[0]  idle-down[1]
Row 1    idle-up[0]   idle-up[1]
Row 2    idle-left[0] idle-left[1]
Row 3    idle-right[0] idle-right[1]
Row 4    walk-down[0] walk-down[1] walk-down[2] walk-down[3]
Row 5    walk-up[0]   walk-up[1]   walk-up[2]   walk-up[3]
Row 6    walk-left[0] walk-left[1] walk-left[2] walk-left[3]
Row 7    walk-right[0] walk-right[1] walk-right[2] walk-right[3]
Row 8    work-down[0] work-down[1] work-down[2]
Row 9    interact-down[0] interact-down[1]
```

總尺寸：64×160px（4 cols × 16px = 64px 寬，10 rows × 16px = 160px 高）

### 動畫狀態

| 狀態 | 幀數 | FPS | 循環 | 觸發條件 |
| --- | --- | --- | --- | --- |
| `idle` | 2 | 2 | 是 | 玩家靜止 |
| `walk` | 4 | 8 | 是 | 玩家移動中（4 方向） |
| `work` | 3 | 6 | 否 | 採集/鋸木等互動 |
| `interact` | 2 | 4 | 否 | 按鍵互動閃光 |

### 站點建築

每個站點為獨立 spritesheet，frame 尺寸由 `buildingSize` 決定：

| 站點 | Frame 尺寸 | 幀數 | 備註 |
| --- | --- | --- | --- |
| woodArea | 64×64 | 靜態1 + active4 | active 為樹木搖動 |
| sawmill | 64×56 | 靜態1 + active4 | active 為鋸片旋轉，8fps |
| plankStorage | 56×48 | 靜態1 | 無動態 |
| sellStation | 56×52 | 靜態1 + active4 | active 為金幣彈跳 |
| backpackUpgrade | 48×56 | 靜態1 | 無動態 |
| machineUpgrade | 48×56 | 靜態1 | 無動態 |
| workerStation | 48×56 | 靜態1 | 無動態 |
| areaUnlock | 56×64 | 靜態1 | 無動態 |

### HUD 圖示（`hud-icons.webp`）

Frame 尺寸：16×16px，4 幀水平排列於同一張 sheet：

```
  Col0   Col1   Col2   Col3
  💰     🪵     🪚     📦
  money  wood   plank  crate
```

總尺寸：64×16px

## 檔案命名規範

```
/assets/sprites/{sheetId}.{ext}
```

- `sheetId`：全小寫駝峰，與 `SpriteSheetDef.sheetId` 一致
- `ext`：`webp`（優先）、`png`（回退）
- Active 變體：`{sheetId}Active.webp`（如 `sawmillActive.webp`）

## 載入策略

1. **格式協商**：`useAssetPreloader` 在 mount 時偵測瀏覽器 WebP/AVIF 支援，動態選擇副檔名
2. **預載入**：`useAssetPreloader({ autoStart: true })` 在 App 初始化時載入所有資源
3. **逾時**：預設 8 秒逾時；逾時或載入失敗時使用 `fallbackEmoji`
4. **回退**：先嘗試 WebP → 再嘗試 PNG → 最終回退至 emoji
5. **全域快取**：`cacheImage()` / `getCachedImage()` 跨元件共享已載入 `HTMLImageElement`

## CSS 變數

在 `tokens.css` 中新增以下變數，控制精靈縮放與動畫：

```css
--pixel-grid: 16px;
--sprite-cell: 32px;
--sprite-scale: 2;
--sprite-display-size: calc(var(--sprite-cell) * var(--sprite-scale));

--sprite-fps-idle: 2;
--sprite-fps-walk: 8;
--sprite-fps-work: 6;
--sprite-fps-interact: 4;

--sprite-duration-idle: calc(1s / var(--sprite-fps-idle));
--sprite-duration-walk: calc(1s / var(--sprite-fps-walk));
--sprite-duration-work: calc(1s / var(--sprite-fps-work));
--sprite-duration-interact: calc(1s / var(--sprite-fps-interact));

--sprite-render-optimize: crisp-edges;
```

### prefers-reduced-motion

當使用者啟用「減少動態效果」時，所有精靈動畫 FPS 設為 0， durations 設為 `0s`，精靈停在第一幀。

## TypeScript 型別

核心型別定義於 `src/assets/types.ts`：

| 型別 | 用途 |
| --- | --- |
| `SpriteSheetDef` | 單張 spritesheet 的完整描述（frame 尺寸、方向、動畫） |
| `AnimationDef` | 單一動畫的幀序列、FPS、循環設定 |
| `AssetManifestEntry` | manifest 項目：sheet + fallbackEmoji |
| `AssetManifest` | 所有人 manifest 的鍵值對 |
| `SpriteAssetKey` | 所有可用精靈的聯集型別 |
| `AssetPreloadState` | 預載入狀態（進度、結果） |
| `AssetLoadResult` | 單一資源載入結果 |

精靈配置定義於 `src/config/sprites.ts`，匯出 `ASSET_MANIFEST` 與查詢函式。

## 使用範例

```tsx
import { useAssetPreloader } from "../hooks/useAssetPreloader";
import { getSheetPath } from "../config/sprites";
import { frameBackgroundPosition, ASSET_MANIFEST } from "../assets/types";

function PlayerSprite() {
  const { state, getFallback } = useAssetPreloader();
  const sheet = ASSET_MANIFEST.player.sheet;
  const url = getSheetPath("player");

  if (state.results.player?.status === "error") {
    return <span>{getFallback("player")}</span>;
  }

  return (
    <div
      className="sprite sprite--16"
      style={{
        backgroundImage: `url(${url})`,
        backgroundPosition: frameBackgroundPosition(sheet, 0, 0),
      }}
    />
  );
}
```
