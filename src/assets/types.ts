import type { StationSpriteKind, StationSpriteActiveKind } from "../types/game";

// ---------------------------------------------------------------------------
// 像素美術風格規範 constants
// ---------------------------------------------------------------------------

/** 網格尺寸（像素）。所有精靈的 frame 寬高必須是此值的整數倍。 */
export const PIXEL_GRID = 16 as const;

/** 精靈邏輯解析度（每格像素）。實際顯示由 CSS `--sprite-scale` 放大。 */
export const SPRITE_CELL_PX = 32 as const;

/** 半3D 斜視角（dimetric）的水平偏移比例，用於基座陰影錨定。 */
export const ISO_TILE_RATIO = 0.5 as const;

// ---------------------------------------------------------------------------
// 方向性動畫
// ---------------------------------------------------------------------------

export type Direction = "down" | "up" | "left" | "right";

/** 動畫狀態名稱（閒置 / 移動 / 工作中 / 互動）。 */
export type AnimationState =
  | "idle"
  | "walk"
  | "work"
  | "interact";

// ---------------------------------------------------------------------------
// Spritesheet 描述
// ---------------------------------------------------------------------------

/**
 * 單一動畫的影格定義。
 *
 * 每個 animation 由多個 frame 組成，frames 存放每幀在 spritesheet
 * 中的起始座標（像素為單位）。`fps` 決定播放速度。
 */
export interface AnimationDef {
  /** 影格在 spritesheet 上的起始座標序列 (px)。 */
  frames: { x: number; y: number }[];
  /** 播放速率（每秒影格數）。 */
  fps: number;
  /** 是否循環播放；`false` 表示播放完最後一幀後停止。 */
  loop: boolean;
}

/**
 * 一張 spritesheet 的完整描述。
 *
 * spritesheet 採用水平排列：行 = direction，列 = animationState。
 * 每幀固定寬高 `frameWidth × frameHeight`。
 * 檔案放於 `public/assets/sprites/{sheetId}.webp`（如啟用 WebP），
 * 回退檔案路徑為 `{baseDir}/{sheetId}.png`。
 */
export interface SpriteSheetDef {
  /** sheets manifest 內的唯一 ID（對應檔名）。 */
  sheetId: string;
  /** 單幀寬度（像素）。 */
  frameWidth: number;
  /** 單幀高度（像素）。 */
  frameHeight: number;
  /** 此 sheet 包含的方向集合。靜態精靈可為空陣列。 */
  directions: Direction[];
  /** 此 sheet 包含的動畫狀態集合。靜態精靈可為空陣列。 */
  states: AnimationState[];
  /** 每個 state × direction 的動畫影格（key 格式：`${state}:${direction}`）。 */
  animations: Partial<Record<string, AnimationDef>>;
}

// ---------------------------------------------------------------------------
// 資源 manifest
// ---------------------------------------------------------------------------

/** 精靈的邏輯鍵，列舉所有需要 spritesheet 的實體。 */
export type SpriteAssetKey =
  | "player"
  | StationSpriteKind
  | Exclude<NonNullable<StationSpriteActiveKind>, undefined>
  | "hudMoney"
  | "hudWood"
  | "hudPlank"
  | "hudCrate";

/** 單一資源在 manifest 中的項目。 */
export interface AssetManifestEntry {
  /** manifest 內的唯一 key。 */
  key: SpriteAssetKey;
  /** 對應的 spritesheet 描述。 */
  sheet: SpriteSheetDef;
  /** 載入失敗時回退的 emoji 字串。 */
  fallbackEmoji: string;
}

/** 完整資源 manifest；由 `src/config/sprites.ts` 匯出。 */
export type AssetManifest = Record<SpriteAssetKey, AssetManifestEntry>;

// ---------------------------------------------------------------------------
// 載入狀態
// ---------------------------------------------------------------------------

export type AssetStatus = "pending" | "loading" | "loaded" | "error";

export interface AssetLoadResult {
  key: SpriteAssetKey;
  status: AssetStatus;
  /** 載入完成後的 HTMLImageElement（供 canvas 渲染或 cache-busting）。 */
  image: HTMLImageElement | null;
  /** 載入耗時 (ms)。 */
  durationMs: number;
  /** 若為 error，填入錯誤訊息。 */
  error: string | null;
}

export interface AssetPreloadState {
  /** 所有資源的載入結果。 */
  results: Record<SpriteAssetKey, AssetLoadResult>;
  /** 已成功載入的資源數。 */
  loadedCount: number;
  /** 載入失敗的資源數。 */
  errorCount: number;
  /** 總資源數。 */
  totalCount: number;
  /** 進度百分比（0..100）。 */
  progress: number;
  /** 是否全部載入完畢（含錯誤）。 */
  isDone: boolean;
}

// ---------------------------------------------------------------------------
// CSS 背景位置工具
// ---------------------------------------------------------------------------

/**
 * 計算 CSS `background-position` 值，將特定 frame 定位到元素左上角。
 *
 * spritesheet 採用「負偏移」慣例：`background-position: -fxPx -fyPx`。
 * 回傳值可直接用於 inline style 或 CSS 變數。
 */
export function frameBackgroundPosition(
  sheet: SpriteSheetDef,
  frameX: number,
  frameY: number,
): string {
  return `-${frameX * sheet.frameWidth}px -${frameY * sheet.frameHeight}px`;
}

/**
 * 計算 CSS `background-size` 值，確保 spritesheet 正確縮放。
 *
 * 當顯示尺寸不等於原始 frame 尺寸時使用 cover 模式。
 */
export function sheetBackgroundSize(
  sheet: SpriteSheetDef,
  displayWidth: number,
  displayHeight: number,
): string {
  const totalWidth = sheet.frameWidth * (sheet.directions.length || 1);
  const totalHeight = sheet.frameHeight * (sheet.states.length || 1);
  const scaleX = displayWidth / sheet.frameWidth;
  const scaleY = displayHeight / sheet.frameHeight;
  return `${totalWidth * scaleX}px ${totalHeight * scaleY}px`;
}
