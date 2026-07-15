import { useRef } from "react";
import { useGameStore } from "../state/gameStore";
import { carryCapacity } from "../config/balance";
import { formatNumber } from "../utils/format";
import { AnimatedNumber } from "./AnimatedNumber";
import { AnimatedProgressBar } from "./AnimatedProgressBar";
import { ResourceIcon } from "./ui/ResourceIcon";
import type { IconState } from "./ui/ResourceIcon";

export function HUD() {
  const money = useGameStore((s) => s.money);
  const carryWood = useGameStore((s) => s.carryWood);
  const plank = useGameStore((s) => s.plank);
  const crate = useGameStore((s) => s.crate);
  const backpackLevel = useGameStore((s) => s.backpackLevel);
  const crateUnlocked = useGameStore((s) => s.crateUnlocked);

  const capacity = carryCapacity(backpackLevel);
  const woodFull = carryWood >= capacity;

  const moneyState = usePulseState(money);
  const woodState: IconState = woodFull ? "insufficient" : "idle";

  return (
    <div className="hud">
      <div className="hud-stat hud-stat--money">
        <div className="hud-stat__value">
          <ResourceIcon type="resMoney" size="md" state={moneyState} />
          <AnimatedNumber
            value={money}
            format={(v) => `$${v.toLocaleString("en-US")}`}
          />
        </div>
      </div>
      <div className="hud-stat hud-stat--wood">
        <div className="hud-stat__value">
          <ResourceIcon type="resWood" size="md" state={woodState} />
          <AnimatedNumber value={carryWood} /> / {formatNumber(capacity)}
        </div>
        <AnimatedProgressBar value={carryWood} max={capacity} tone="wood" label="背包容量" />
      </div>
      <div className="hud-stat hud-stat--plank">
        <div className="hud-stat__value">
          <ResourceIcon type="resPlank" size="md" />
          <AnimatedNumber value={plank} />
        </div>
      </div>
      {crateUnlocked && (
        <div className="hud-stat hud-stat--crate">
          <div className="hud-stat__value">
            <ResourceIcon type="resCrate" size="md" />
            <AnimatedNumber value={crate} />
          </div>
        </div>
      )}
    </div>
  );
}

function usePulseState(value: number): IconState {
  const prevRef = useRef(value);
  const phaseRef = useRef<IconState>("idle");

  if (value > prevRef.current) {
    phaseRef.current = "gain" as IconState;
  }
  prevRef.current = value;

  return phaseRef.current;
}
