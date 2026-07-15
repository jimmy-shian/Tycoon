import type { StationDef } from "../types/game";
import { StationSprite } from "./StationSprite";

export interface StationMarkerProps {
  station: StationDef;
  nearby: boolean;
  active: boolean;
  locked: boolean;
}

export function StationMarker({
  station,
  nearby,
  active,
  locked,
}: StationMarkerProps): JSX.Element {
  const markerClass = [
    "station-marker",
    `station-marker--${station.category}`,
    nearby ? "is-nearby" : "",
    active ? "is-active" : "",
    locked ? "is-locked" : "",
  ]
    .filter(Boolean)
    .join(" ");

  const spriteActive = active ? station.spriteActive : undefined;

  return (
    <div
      className={markerClass}
      style={{
        left: `${station.scene.x * 100}%`,
        top: `${station.scene.y * 100}%`,
        "--marker-w": `${station.buildingSize.width}px`,
        "--marker-h": `${station.buildingSize.height}px`,
      } as React.CSSProperties}
    >
      <div className="station-marker__sprite-wrap">
        <StationSprite
          kind={station.sprite}
          active={spriteActive}
          locked={locked}
        />
        <span className="station-marker__hint" aria-hidden="true">
          {!locked && nearby ? station.icon : ""}
        </span>
      </div>
      <span className="station-marker__label">{station.name}</span>
    </div>
  );
}
