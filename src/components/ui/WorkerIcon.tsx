import { UpgradeIcon } from "./UpgradeIcon";
import type { UpgradeIconState } from "./UpgradeIcon";
import type { IconSize } from "./ResourceIcon";
import type { WorkerTier } from "../../types/game";

export type WorkerStatus = Extract<
  UpgradeIconState,
  "hired" | "affordable" | "unaffordable"
>;

export interface WorkerIconProps {
  tier: WorkerTier;
  status: WorkerStatus;
  size?: IconSize;
  label?: string;
  className?: string;
}

const TIER_TYPE: Record<WorkerTier, "worker-harvest" | "worker-process" | "worker-sell" | "worker-crate"> = {
  harvest: "worker-harvest",
  process: "worker-process",
  sell: "worker-sell",
  crate: "worker-crate",
};

export function WorkerIcon({
  tier,
  status,
  size = "md",
  label,
  className,
}: WorkerIconProps) {
  return (
    <UpgradeIcon
      type={TIER_TYPE[tier]}
      size={size}
      state={status}
      label={label}
      className={className}
    />
  );
}
