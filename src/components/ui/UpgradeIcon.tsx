import type { CSSProperties } from "react";
import { PixelIcon } from "./PixelIcon";
import { ICONS, type IconKey } from "../../assets/icons";
import type { IconSize } from "./ResourceIcon";

export type UpgradeType =
  | "backpack"
  | "machine"
  | "area"
  | "worker-harvest"
  | "worker-process"
  | "worker-sell"
  | "worker-crate";

export type UpgradeIconState = "idle" | "hired" | "affordable" | "unaffordable";

export interface UpgradeIconProps {
  type: UpgradeType;
  size?: IconSize;
  state?: UpgradeIconState;
  pulse?: boolean;
  className?: string;
  label?: string;
}

const sizePx: Record<IconSize, number> = {
  sm: 14,
  md: 22,
  lg: 36,
};

const stateClass: Record<UpgradeIconState, string> = {
  idle: "",
  hired: "px-upgrade-icon--hired",
  affordable: "px-upgrade-icon--affordable",
  unaffordable: "px-upgrade-icon--unaffordable",
};

const upgradeIconMap: Record<UpgradeType, IconKey> = {
  backpack: "modalUpgrade",
  machine: "modalMachine",
  area: "modalMap",
  "worker-harvest": "workerHarvest",
  "worker-process": "workerProcess",
  "worker-sell": "workerSell",
  "worker-crate": "workerCrate",
};

export function UpgradeIcon({
  type,
  size = "md",
  state = "idle",
  pulse = false,
  className,
  label,
}: UpgradeIconProps) {
  const def = ICONS[upgradeIconMap[type]];
  const classes = [
    "px-upgrade-icon",
    stateClass[state],
    pulse ? "px-upgrade-icon--pulse" : "",
    className ?? "",
  ]
    .filter(Boolean)
    .join(" ");

  const style: CSSProperties = {
    display: "inline-flex",
    alignItems: "center",
    justifyContent: "center",
    verticalAlign: "middle",
    flexShrink: 0,
    lineHeight: 0,
  };

  return (
    <span className={classes} style={style}>
      <PixelIcon def={def} size={sizePx[size]} ariaLabel={label} />
    </span>
  );
}
