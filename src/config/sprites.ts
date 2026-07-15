// Path: src/config/sprites.ts
// Art asset mapping configuration.
// All visual assets are centralized here so components stay asset-agnostic.
//
// Assets sourced from Kenney (https://kenney.nl) under CC0 license:
//   - Roguelike Characters (16x16 character sprites)
//   - Tiny Town (16x16 building/tile sprites)
//   - Tiny Farm (16x16 farm/tile sprites)
//   - Game Icons (50x50 UI icons)
//   - UI Pack - Pixel Adventure (16x16 UI panel/button tiles)

import playerDown0 from "../assets/sprites/player/player_down_0.png";
import playerDown1 from "../assets/sprites/player/player_down_1.png";
import playerDown2 from "../assets/sprites/player/player_down_2.png";
import playerDown3 from "../assets/sprites/player/player_down_3.png";
import playerLeft0 from "../assets/sprites/player/player_left_0.png";
import playerLeft1 from "../assets/sprites/player/player_left_1.png";
import playerLeft2 from "../assets/sprites/player/player_left_2.png";
import playerLeft3 from "../assets/sprites/player/player_left_3.png";
import playerRight0 from "../assets/sprites/player/player_right_0.png";
import playerRight1 from "../assets/sprites/player/player_right_1.png";
import playerRight2 from "../assets/sprites/player/player_right_2.png";
import playerRight3 from "../assets/sprites/player/player_right_3.png";
import playerUp0 from "../assets/sprites/player/player_up_0.png";
import playerUp1 from "../assets/sprites/player/player_up_1.png";
import playerUp2 from "../assets/sprites/player/player_up_2.png";
import playerUp3 from "../assets/sprites/player/player_up_3.png";

import basketIcon from "../assets/icons/game/basket.png";
import cartIcon from "../assets/icons/game/cart.png";
import gearIcon from "../assets/icons/game/gear.png";
import lockedIcon from "../assets/icons/game/locked.png";
import unlockedIcon from "../assets/icons/game/unlocked.png";
import wrenchIcon from "../assets/icons/game/wrench.png";
import exclamationIcon from "../assets/icons/game/exclamation.png";
import checkmarkIcon from "../assets/icons/game/checkmark.png";
import informationIcon from "../assets/icons/game/information.png";
import warningIcon from "../assets/icons/game/warning.png";
import starIcon from "../assets/icons/game/star.png";
import doorIcon from "../assets/icons/game/door.png";

export type Direction = "up" | "down" | "left" | "right";

export interface PlayerSpriteFrames {
  idle: string;
  walk: string[];
}

export type PlayerSpriteSheet = Record<Direction, PlayerSpriteFrames>;

export const PLAYER_SPRITES: PlayerSpriteSheet = {
  down: {
    idle: playerDown0,
    walk: [playerDown0, playerDown1, playerDown2, playerDown3],
  },
  left: {
    idle: playerLeft0,
    walk: [playerLeft0, playerLeft1, playerLeft2, playerLeft3],
  },
  right: {
    idle: playerRight0,
    walk: [playerRight0, playerRight1, playerRight2, playerRight3],
  },
  up: {
    idle: playerUp0,
    walk: [playerUp0, playerUp1, playerUp2, playerUp3],
  },
};

export const PLAYER_SPRITE_SIZE = 16;
export const PLAYER_WALK_FPS = 10;

export type IconId =
  | "money"
  | "wood"
  | "plank"
  | "crate"
  | "backpack"
  | "machine"
  | "worker"
  | "unlock"
  | "locked"
  | "harvest"
  | "sell"
  | "process"
  | "crateWorker"
  | "exclamation"
  | "checkmark"
  | "information"
  | "warning"
  | "star"
  | "door";

export const GAME_ICONS: Record<IconId, string> = {
  money: cartIcon,
  wood: basketIcon,
  plank: basketIcon,
  crate: basketIcon,
  backpack: basketIcon,
  machine: gearIcon,
  worker: wrenchIcon,
  unlock: unlockedIcon,
  locked: lockedIcon,
  harvest: wrenchIcon,
  sell: cartIcon,
  process: gearIcon,
  crateWorker: basketIcon,
  exclamation: exclamationIcon,
  checkmark: checkmarkIcon,
  information: informationIcon,
  warning: warningIcon,
  star: starIcon,
  door: doorIcon,
};

export const ICON_SIZE = 50;

// ---------------------------------------------------------------------------
// Asset manifest for useAssetPreloader (spritesheet-based loader compatibility)
// ---------------------------------------------------------------------------

import { BALANCE } from "../config/balance";
import type {
  AssetManifest,
  AssetManifestEntry,
  SpriteAssetKey,
} from "../assets/types";

function makeSheetEntry(
  key: SpriteAssetKey,
  fallback: string,
): AssetManifestEntry {
  const px = BALANCE.playerSprite.framePx;
  return {
    key,
    sheet: {
      sheetId: key,
      frameWidth: px,
      frameHeight: px,
      directions: ["down", "left", "right", "up"],
      states: ["idle", "walk", "interact"],
      animations: {},
    },
    fallbackEmoji: fallback,
  };
}

const ALL_KEYS: SpriteAssetKey[] = [
  "player",
  "woodArea",
  "sawmill",
  "plankStorage",
  "sellStation",
  "backpackUpgrade",
  "machineUpgrade",
  "workerStation",
  "areaUnlock",
  "sawmillActive",
  "woodAreaActive",
  "sellStationActive",
  "hudMoney",
  "hudWood",
  "hudPlank",
  "hudCrate",
];

const FALLBACKS: Record<SpriteAssetKey, string> = {
  player: "🧑",
  woodArea: "🌲",
  sawmill: "🪚",
  plankStorage: "🗂️",
  sellStation: "💰",
  backpackUpgrade: "🎒",
  machineUpgrade: "⚙️",
  workerStation: "🧑\u200d🔧",
  areaUnlock: "🗺️",
  sawmillActive: "🪚",
  woodAreaActive: "🌲",
  sellStationActive: "💰",
  hudMoney: "💰",
  hudWood: "🪵",
  hudPlank: "🪚",
  hudCrate: "📦",
};

export const ASSET_MANIFEST = ALL_KEYS.reduce((acc, key) => {
  acc[key] = makeSheetEntry(key, FALLBACKS[key]);
  return acc;
}, {} as AssetManifest);

export const ALL_ASSET_KEYS: SpriteAssetKey[] = ALL_KEYS;

export function getSheetPath(
  key: SpriteAssetKey,
  extension: string,
): string {
  void key;
  void extension;
  return "";
}
