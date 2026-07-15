export type ResourceKind = "wood" | "plank" | "crate";

export type StationId =
  | "woodArea"
  | "sawmill"
  | "plankStorage"
  | "sellStation"
  | "backpackUpgrade"
  | "machineUpgrade"
  | "workerStation"
  | "areaUnlock";

export type StationCategory = "production" | "logistics" | "upgrade";

/** 建築/設施精靈鍵，對應 StationSprite 內部的繪圖函式。 */
export type StationSpriteKind =
  | "woodArea"
  | "sawmill"
  | "plankStorage"
  | "sellStation"
  | "backpackUpgrade"
  | "machineUpgrade"
  | "workerStation"
  | "areaUnlock";

/** 動態狀態變體鍵；undefined 表示無動態變體（使用靜態精靈）。 */
export type StationSpriteActiveKind =
  | "sawmillActive"
  | "woodAreaActive"
  | "sellStationActive"
  | undefined;

/** 建築在場景中的像素尺寸規範（半3D 基座統一以此為錨）。 */
export interface StationBuildingSize {
  width: number;
  height: number;
}

export interface StationDef {
  id: StationId;
  name: string;
  category: StationCategory;
  description: string;
  /** emoji 回退圖示（控制面板標題等小圖仍可使用）。 */
  icon: string;
  /** 像素/半3D 建築精靈鍵。 */
  sprite: StationSpriteKind;
  /** 動態（工作中）狀態精靈鍵；無動態變體時為 undefined。 */
  spriteActive: StationSpriteActiveKind;
  /** 建築像素尺寸，用於基座陰影與排版。 */
  buildingSize: StationBuildingSize;
  /** Normalized scene position (0..1) for the player sprite target. */
  scene: { x: number; y: number };
  accentVar: string;
}

export type WorkerTier = "harvest" | "process" | "sell" | "crate";

export interface WorkerTierDef {
  tier: WorkerTier;
  name: string;
  description: string;
  cost: number;
  icon: string;
}

export interface GameSnapshot {
  money: number;
  carryWood: number;
  plank: number;
  crate: number;
  backpackLevel: number;
  machineLevel: number;
  workers: WorkerTier[];
  crateUnlocked: boolean;
  sawmillProgress: number;
  sawmillBusy: boolean;
}

export interface ToastMessage {
  id: string;
  text: string;
  tone: "info" | "success" | "warn" | "error";
}
