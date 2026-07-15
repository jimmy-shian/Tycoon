import type {
  StationSpriteActiveKind,
  StationSpriteKind,
} from "../types/game";

export interface StationSpriteProps {
  kind: StationSpriteKind;
  active?: StationSpriteActiveKind;
  locked?: boolean;
  /** CSS class 前綴，預設 "station-building"。 */
  classNamePrefix?: string;
}

const SPRITE_VIEWS: Record<StationSpriteKind, () => JSX.Element> = {
  woodArea: WoodAreaView,
  sawmill: SawmillView,
  plankStorage: PlankStorageView,
  sellStation: SellStationView,
  backpackUpgrade: BackpackUpgradeView,
  machineUpgrade: MachineUpgradeView,
  workerStation: WorkerStationView,
  areaUnlock: AreaUnlockView,
};

export function StationSprite({
  kind,
  active,
  locked = false,
  classNamePrefix = "station-building",
}: StationSpriteProps): JSX.Element {
  const View = SPRITE_VIEWS[kind];
  const isActive = active !== undefined;
  const rootClass = [
    classNamePrefix,
    isActive ? `${classNamePrefix}--active` : "",
    locked ? `${classNamePrefix}--locked` : "",
  ]
    .filter(Boolean)
    .join(" ");

  return (
    <svg
      className={rootClass}
      viewBox="0 0 64 64"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
    >
      {/* 統一半3D 基座陰影 */}
      <ellipse
        className={`${classNamePrefix}__shadow`}
        cx="32"
        cy="58"
        rx="24"
        ry="5"
      />
      {/* 半3D 基座 */}
      <ellipse
        className={`${classNamePrefix}__base`}
        cx="32"
        cy="56"
        rx="22"
        ry="6"
      />
      <ellipse
        className={`${classNamePrefix}__base-top`}
        cx="32"
        cy="54"
        rx="22"
        ry="6"
      />
      <View />
    </svg>
  );
}

/* ==========================================================================
   1. woodArea 木材區 — 樹林/伐木區
   ========================================================================== */

function WoodAreaView(): JSX.Element {
  return (
    <g className="station-sprite station-sprite--wood">
      {/* 地面草地 */}
      <path
        className="station-sprite__ground"
        d="M 10 54 Q 32 48 54 54 L 54 58 L 10 58 Z"
      />
      {/* 後排樹 */}
      <g className="station-sprite__tree station-sprite__tree--back">
        <rect x="18" y="40" width="3" height="10" fill="#5a3a1e" />
        <circle cx="19.5" cy="36" r="7" fill="#2f5e3a" />
        <circle cx="22" cy="33" r="4" fill="#3a7050" />
      </g>
      {/* 前排主樹（動態搖擺） */}
      <g className="station-sprite__tree station-sprite__tree--front">
        <rect x="40" y="38" width="4" height="14" fill="#6b4423" />
        <circle cx="42" cy="32" r="9" fill="#3a7a4a" />
        <circle cx="38" cy="28" r="5" fill="#4a8a5a" />
        <circle cx="46" cy="29" r="5" fill="#4a8a5a" />
      </g>
      {/* 伐木樹樁 */}
      <ellipse cx="12" cy="52" rx="4" ry="2" fill="#7a5230" />
      <ellipse cx="12" cy="51" rx="4" ry="1.5" fill="#a07a4a" />
    </g>
  );
}

/* ==========================================================================
   2. sawmill 鋸木站 — 鋸木機建築（鋸片旋轉）
   ========================================================================== */

function SawmillView(): JSX.Element {
  return (
    <g className="station-sprite station-sprite--sawmill">
      {/* 機台本體 */}
      <rect x="14" y="34" width="36" height="18" rx="2" fill="#6b5238" />
      <rect x="14" y="34" width="36" height="4" fill="#7a6048" />
      {/* 進料口 */}
      <rect x="18" y="40" width="10" height="8" fill="#3a2818" />
      {/* 鋸片（動態旋轉 by CSS） */}
      <g className="station-sprite__sawblade">
        <circle cx="42" cy="42" r="8" fill="#b8c0c8" stroke="#6a7078" strokeWidth="1.5" />
        <circle cx="42" cy="42" r="2.5" fill="#3a3e44" />
        {/* 鋸齒 */}
        {[0, 45, 90, 135, 180, 225, 270, 315].map((deg) => (
          <rect
            key={deg}
            x="41.2"
            y="33"
            width="1.6"
            height="3"
            fill="#909aa0"
            transform={`rotate(${deg} 42 42)`}
          />
        ))}
      </g>
      {/* 支架 */}
      <rect x="38" y="48" width="8" height="4" fill="#4a3a28" />
      {/* 木板產出 */}
      <rect className="station-sprite__output-plank" x="10" y="48" width="8" height="3" fill="#c09858" />
    </g>
  );
}

/* ==========================================================================
   3. plankStorage 木板暫存區 — 木板堆疊棚
   ========================================================================== */

function PlankStorageView(): JSX.Element {
  return (
    <g className="station-sprite station-sprite--storage">
      {/* 棚頂 */}
      <path d="M 12 32 L 32 24 L 52 32 Z" fill="#7a5836" />
      <path d="M 12 32 L 32 26 L 52 32" fill="none" stroke="#5a3a1e" strokeWidth="1" />
      {/* 支柱 */}
      <rect x="14" y="32" width="3" height="18" fill="#6b4423" />
      <rect x="47" y="32" width="3" height="18" fill="#6b4423" />
      {/* 木板堆疊（由下往上 4 層） */}
      <g className="station-sprite__planks">
        <rect x="18" y="46" width="28" height="4" fill="#c09858" stroke="#8a6838" strokeWidth="0.5" />
        <rect x="18" y="41" width="28" height="4" fill="#d0a868" stroke="#8a6838" strokeWidth="0.5" />
        <rect x="18" y="36" width="28" height="4" fill="#c09858" stroke="#8a6838" strokeWidth="0.5" />
      </g>
    </g>
  );
}

/* ==========================================================================
   4. sellStation 販售站 — 販售櫃台/商店（金幣彈出）
   ========================================================================== */

function SellStationView(): JSX.Element {
  return (
    <g className="station-sprite station-sprite--sell">
      {/* 櫃台本體 */}
      <rect x="16" y="36" width="32" height="16" rx="2" fill="#5a6878" />
      <rect x="16" y="36" width="32" height="4" fill="#6a7888" />
      {/* 櫃台板 */}
      <rect x="14" y="34" width="36" height="4" rx="1" fill="#7a8898" />
      {/* 櫃窗 */}
      <rect x="20" y="42" width="10" height="8" rx="1" fill="#a8e0c0" opacity="0.6" />
      {/* 收銀機 */}
      <rect x="34" y="40" width="8" height="6" rx="1" fill="#3a3e44" />
      <circle cx="38" cy="43" r="1.2" fill="#7bd88f" />
      {/* 金幣（動態彈出 by CSS） */}
      <g className="station-sprite__coins">
        <circle className="station-sprite__coin station-sprite__coin--1" cx="28" cy="30" r="3" fill="#f2c14e" stroke="#c89a2e" strokeWidth="1" />
        <circle className="station-sprite__coin station-sprite__coin--2" cx="36" cy="28" r="2.5" fill="#f2c14e" stroke="#c89a2e" strokeWidth="1" />
        <circle className="station-sprite__coin station-sprite__coin--3" cx="24" cy="26" r="2" fill="#f2c14e" stroke="#c89a2e" strokeWidth="1" />
      </g>
    </g>
  );
}

/* ==========================================================================
   5. backpackUpgrade 背包升級站 — 升級終端
   ========================================================================== */

function BackpackUpgradeView(): JSX.Element {
  return (
    <g className="station-sprite station-sprite--terminal">
      {/* 終端機台 */}
      <rect x="20" y="32" width="24" height="20" rx="2" fill="#4a5a6a" />
      <rect x="20" y="32" width="24" height="3" fill="#5a6a7a" />
      {/* 螢幕 */}
      <rect x="24" y="37" width="16" height="10" rx="1" fill="#0e1512" />
      {/* 螢幕圖示（背包） */}
      <rect x="29" y="39" width="6" height="5" rx="0.5" fill="#7bd88f" />
      <rect x="29" y="39" width="6" height="1.5" fill="#4cc46a" />
      {/* 向上箭頭（升級意象） */}
      <path
        className="station-sprite__arrow"
        d="M 32 34 L 29 37 L 31 37 L 31 39 L 33 39 L 33 37 L 35 37 Z"
        fill="#7bd88f"
      />
      {/* 底座燈 */}
      <circle cx="22" cy="49" r="1" fill="#7bd88f" />
      <circle cx="42" cy="49" r="1" fill="#7bd88f" />
    </g>
  );
}

/* ==========================================================================
   6. machineUpgrade 機器升級站 — 升級終端（齒輪變體）
   ========================================================================== */

function MachineUpgradeView(): JSX.Element {
  return (
    <g className="station-sprite station-sprite--terminal">
      {/* 終端機台 */}
      <rect x="20" y="32" width="24" height="20" rx="2" fill="#4a5a6a" />
      <rect x="20" y="32" width="24" height="3" fill="#5a6a7a" />
      {/* 螢幕 */}
      <rect x="24" y="37" width="16" height="10" rx="1" fill="#0e1512" />
      {/* 齒輪圖示（緩慢旋轉 by CSS） */}
      <g className="station-sprite__gear" transform="translate(32 42)">
        <circle r="4" fill="none" stroke="#7bd88f" strokeWidth="1.5" />
        {[
          [0, -5],
          [3.5, -3.5],
          [5, 0],
          [3.5, 3.5],
          [0, 5],
          [-3.5, 3.5],
          [-5, 0],
          [-3.5, -3.5],
        ].map(([x, y], i) => (
          <rect key={i} x={x - 0.8} y={y - 0.8} width="1.6" height="1.6" fill="#7bd88f" />
        ))}
        <circle r="1.5" fill="#0e1512" />
      </g>
      {/* 底座燈 */}
      <circle cx="22" cy="49" r="1" fill="#7bd88f" />
      <circle cx="42" cy="49" r="1" fill="#7bd88f" />
    </g>
  );
}

/* ==========================================================================
   7. workerStation 工人站 — 工人管理站
   ========================================================================== */

function WorkerStationView(): JSX.Element {
  return (
    <g className="station-sprite station-sprite--worker">
      {/* 公告板支柱 */}
      <rect x="22" y="40" width="2" height="12" fill="#6b4423" />
      <rect x="40" y="40" width="2" height="12" fill="#6b4423" />
      {/* 公告板本體 */}
      <rect x="16" y="30" width="32" height="14" rx="1" fill="#7a5836" />
      <rect x="16" y="30" width="32" height="3" fill="#8a6846" />
      {/* 公告內容（工人速記符號） */}
      <circle cx="24" cy="38" r="2.5" fill="#6fb3e0" />
      <rect x="28" y="36" width="12" height="1.5" fill="#a9bdae" />
      <rect x="28" y="39" width="8" height="1.5" fill="#a9bdae" />
      {/* 帽子圖示 */}
      <path d="M 38 34 L 44 34 L 44 36 L 38 36 Z" fill="#f2c14e" />
      <rect x="37" y="36" width="8" height="1.5" fill="#c89a2e" />
    </g>
  );
}

/* ==========================================================================
   8. areaUnlock 區域解鎖站 — 傳送門/大門
   ========================================================================== */

function AreaUnlockView(): JSX.Element {
  return (
    <g className="station-sprite station-sprite--portal">
      {/* 門框 */}
      <path d="M 20 52 L 20 30 Q 20 22 32 22 Q 44 22 44 30 L 44 52 Z" fill="#4a3a28" />
      <path d="M 22 52 L 22 31 Q 22 24 32 24 Q 42 24 42 31 L 42 52 Z" fill="#1a2a1e" />
      {/* 傳送門光環（動態脈動 by CSS） */}
      <ellipse
        className="station-sprite__portal-glow"
        cx="32"
        cy="38"
        rx="9"
        ry="12"
        fill="none"
        stroke="#7bd88f"
        strokeWidth="2"
        opacity="0.7"
      />
      <ellipse
        className="station-sprite__portal-core"
        cx="32"
        cy="38"
        rx="6"
        ry="9"
        fill="#2c4a34"
        opacity="0.6"
      />
      {/* 鎖頭（locked 狀態由 CSS 顯示/隱藏） */}
      <g className="station-sprite__lock">
        <rect x="28" y="36" width="8" height="6" rx="1" fill="#3a3e44" />
        <path d="M 30 36 L 30 33 Q 30 30 32 30 Q 34 30 34 33 L 34 36" fill="none" stroke="#3a3e44" strokeWidth="1.5" />
        <circle cx="32" cy="39" r="1" fill="#7bd88f" />
      </g>
    </g>
  );
}
