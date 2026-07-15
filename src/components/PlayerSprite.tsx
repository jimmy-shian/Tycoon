import { memo } from "react";
import type { CSSProperties } from "react";
import type { PlayerSpriteProps, Direction } from "../types/sprite";

const DEFAULT_DIRECTION: Direction = "down";

function PlayerSpriteBase({
  facing,
  isMoving,
  isInteracting,
}: PlayerSpriteProps): JSX.Element {
  const dir = facing ?? DEFAULT_DIRECTION;
  const stateClass = isInteracting
    ? "player-sprite--interact"
    : isMoving
      ? "player-sprite--walk"
      : "player-sprite--idle";

  return (
    <div
      className={`player-sprite ${stateClass} player-sprite--${dir}`}
      style={
        {
          "--ps-dir": dir,
        } as CSSProperties
      }
      aria-label="玩家"
      role="img"
    >
      <span className="player-shadow" aria-hidden="true" />
      <span className="player-sprite__body" aria-hidden="true" />
    </div>
  );
}

export const PlayerSprite = memo(PlayerSpriteBase);
