import type { StationId } from "../types/game";
import { STATION_MAP } from "../config/stations";
import { useGameStore } from "../state/gameStore";
import { Button } from "./ui/Button";
import { StationSprite } from "./StationSprite";
import { AnimatedProgressBar } from "./AnimatedProgressBar";
import { AnimatedNumber } from "./AnimatedNumber";
import { ResourceIcon } from "./ui/ResourceIcon";
import { UpgradeIcon } from "./ui/UpgradeIcon";
import { formatCost } from "../utils/format";
import {
  BALANCE,
  sawmillTimeMs,
  upgradeCost,
  carryCapacity,
} from "../config/balance";

export interface ControlPanelProps {
  stationId: StationId | null;
}

export function ControlPanel({ stationId }: ControlPanelProps) {
  const harvest = useGameStore((s) => s.harvest);
  const processSawmill = useGameStore((s) => s.processSawmill);
  const sellPlanks = useGameStore((s) => s.sellPlanks);
  const sellCrates = useGameStore((s) => s.sellCrates);

  const money = useGameStore((s) => s.money);
  const sawmillBusy = useGameStore((s) => s.sawmillBusy);
  const sawmillProgress = useGameStore((s) => s.sawmillProgress);
  const carryWood = useGameStore((s) => s.carryWood);
  const backpackLevel = useGameStore((s) => s.backpackLevel);
  const machineLevel = useGameStore((s) => s.machineLevel);
  const plank = useGameStore((s) => s.plank);
  const crate = useGameStore((s) => s.crate);
  const crateUnlocked = useGameStore((s) => s.crateUnlocked);
  const setOpenModal = useGameStore((s) => s.setOpenModal);

  if (stationId === null) {
    return (
      <div className="control-panel control-panel--idle">
        靠近工作站以進行操作
      </div>
    );
  }

  const station = STATION_MAP[stationId];
  const woodCap = carryCapacity(backpackLevel);

  return (
    <div className="control-panel">
      <header className="control-panel__header">
        <span className="control-panel__icon control-panel__icon--sprite" aria-hidden="true">
          <StationSprite kind={station.sprite} locked={stationId === "areaUnlock" && !crateUnlocked} classNamePrefix="station-building-sm" />
        </span>
        <div className="control-panel__title">
          <h3 className="control-panel__name">{station.name}</h3>
          <p className="control-panel__desc">{station.description}</p>
        </div>
      </header>

      <div className="control-panel__actions">
        {stationId === "woodArea" && (
          <>
            <Button block onClick={harvest}>
              採集木頭
            </Button>
            <p className="control-panel__status">
              <ResourceIcon type="resWood" size="sm" />
              木頭：{carryWood} / {woodCap}
            </p>
          </>
        )}

        {stationId === "sawmill" && (
          <>
            <Button
              block
              onClick={processSawmill}
              disabled={sawmillBusy || carryWood < BALANCE.sawmillRatio}
            >
              啟動鋸木 (消耗2木頭→1木板)
            </Button>
            {sawmillBusy && (
              <AnimatedProgressBar
                value={sawmillProgress}
                max={sawmillTimeMs(machineLevel)}
                label="鋸木進度"
                tone="wood"
              />
            )}
            <p className="control-panel__status">
              <ResourceIcon type="resWood" size="sm" />
              木頭：{carryWood}
              ｜<UpgradeIcon type="machine" size="sm" />
              機器等級：Lv.{machineLevel}
            </p>
          </>
        )}

        {stationId === "plankStorage" && (
          <>
            <Button block onClick={sellPlanks} disabled={plank <= 0}>
              販售所有木板
            </Button>
            <p className="control-panel__status">
              <ResourceIcon type="resPlank" size="sm" />
              木板庫存：<AnimatedNumber value={plank} />
            </p>
          </>
        )}

        {stationId === "sellStation" && (
          <>
            <Button block onClick={sellPlanks} disabled={plank <= 0}>
              販售木板
            </Button>
            <Button
              block
              onClick={sellCrates}
              disabled={crate <= 0 || !crateUnlocked}
            >
              販售木箱
            </Button>
            <p className="control-panel__status">
              <ResourceIcon type="resPlank" size="sm" />
              木板：<AnimatedNumber value={plank} />
              ｜<ResourceIcon type="resCrate" size="sm" />
              木箱：<AnimatedNumber value={crate} />
              ｜<ResourceIcon type="resMoney" size="sm" />
              餘額：{formatCost(money)}
            </p>
          </>
        )}

        {stationId === "backpackUpgrade" && (
          <>
            <Button block onClick={() => setOpenModal("backpackUpgrade")}>
              打開升級選單
            </Button>
            <p className="control-panel__status">
              <UpgradeIcon type="backpack" size="sm" />
              背包等級：Lv.{backpackLevel}｜容量：{woodCap}｜下一級費用：
              {formatCost(upgradeCost("backpack", backpackLevel))}
            </p>
          </>
        )}

        {stationId === "machineUpgrade" && (
          <>
            <Button block onClick={() => setOpenModal("machineUpgrade")}>
              打開升級選單
            </Button>
            <p className="control-panel__status">
              <UpgradeIcon type="machine" size="sm" />
              機器等級：Lv.{machineLevel}｜下一級費用：
              {formatCost(upgradeCost("machine", machineLevel))}
            </p>
          </>
        )}

        {stationId === "workerStation" && (
          <Button block onClick={() => setOpenModal("workerStation")}>
            打開工人選單
          </Button>
        )}

        {stationId === "areaUnlock" && (
          <Button block onClick={() => setOpenModal("areaUnlock")}>
            打開解鎖選單
          </Button>
        )}
      </div>
    </div>
  );
}
