import type { CSSProperties } from "react";
import { PixelIcon } from "./PixelIcon";
import { ICONS } from "../../assets/icons";
import type { ResourceIconKey } from "../../assets/icons";

export type IconSize = "sm" | "md" | "lg";
export type IconState = "idle" | "gain" | "insufficient";
export type ResourceAlias = "money" | "wood" | "plank" | "crate";
export type ResourceType = ResourceIconKey | ResourceAlias;

export interface ResourceIconProps {
  type: ResourceType;
  size?: IconSize;
  state?: IconState;
  className?: string;
  label?: string;
}

const sizePx: Record<IconSize, number> = {
  sm: 14,
  md: 22,
  lg: 36,
};

const stateClass: Record<IconState, string> = {
  idle: "",
  gain: "px-res-icon--gain",
  insufficient: "px-res-icon--insufficient",
};

const aliasToKey: Record<ResourceAlias, ResourceIconKey> = {
  money: "resMoney",
  wood: "resWood",
  plank: "resPlank",
  crate: "resCrate",
};

function normalizeType(type: ResourceType): ResourceIconKey {
  if (type in aliasToKey) {
    return aliasToKey[type as ResourceAlias];
  }
  return type as ResourceIconKey;
}

const typeClass: Record<ResourceIconKey, string> = {
  resMoney: "px-res-icon--money",
  resWood: "px-res-icon--wood",
  resPlank: "px-res-icon--plank",
  resCrate: "px-res-icon--crate",
};

export function ResourceIcon({
  type,
  size = "md",
  state = "idle",
  className,
  label,
}: ResourceIconProps) {
  const key = normalizeType(type);
  const def = ICONS[key];
  const classes = [
    "px-res-icon",
    typeClass[key],
    stateClass[state],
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
