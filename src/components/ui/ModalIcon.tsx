import { PixelIcon } from "./PixelIcon";
import { ICONS, type IconKey } from "../../assets/icons";

export type ModalIconTone = "accent" | "wood" | "info" | "warn";

export interface ModalIconProps {
  icon: IconKey;
  tone?: ModalIconTone;
  pulse?: boolean;
  size?: number;
  label?: string;
}

const toneClass: Record<ModalIconTone, string> = {
  accent: "modal-icon--accent",
  wood: "modal-icon--wood",
  info: "modal-icon--info",
  warn: "modal-icon--warn",
};

export function ModalIcon({
  icon,
  tone = "accent",
  pulse = false,
  size = 48,
  label,
}: ModalIconProps) {
  const def = ICONS[icon];
  const classes = [
    "modal-pixel-icon",
    toneClass[tone],
    pulse ? "modal-pixel-icon--pulse" : "",
  ]
    .filter(Boolean)
    .join(" ");

  return (
    <span className={classes}>
      <PixelIcon def={def} size={size} ariaLabel={label} />
    </span>
  );
}
