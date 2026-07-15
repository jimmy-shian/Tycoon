import { useEffect, useRef, useState } from "react";
import { BALANCE } from "../config/balance";
import type { AnimationState, Direction } from "../types/sprite";

export interface AnimationOutput {
  /** Current animation state class suffix, e.g. "walk" -> `player-sprite--walk`. */
  state: AnimationState;
  /** Current frame index (0-based) into the active frame sequence. */
  frame: number;
}

const { walkFps, interactFps } = BALANCE.playerSprite;
const IDLE_FPS = BALANCE.playerSprite.idleFps;

const FPS_BY_STATE: Record<AnimationState, number> = {
  idle: IDLE_FPS,
  walk: walkFps,
  interact: interactFps,
};

/** Frames per state — kept in sync with the CSS keyframe step counts. */
const FRAME_COUNTS: Record<AnimationState, number> = {
  idle: 2,
  walk: 4,
  interact: 4,
};

const FRAME_STEP_PCT = 100 / 4;

/**
 * Drives the player sprite animation via requestAnimationFrame.
 *
 * The hook advances a frame counter at a state-dependent FPS. The component
 * renders the counter as a CSS animation-delay offset so the GPU handles the
 * actual sprite-sheet sliding, while this hook only ticks the logical frame
 * index and resolves the current animation state.
 */
export function usePlayerAnimation(
  facing: Direction | null,
  isMoving: boolean,
  isInteracting: boolean,
): AnimationOutput {
  const [frame, setFrame] = useState(0);
  void facing;

  const state: AnimationState = isInteracting
    ? "interact"
    : isMoving
      ? "walk"
      : "idle";

  const rafRef = useRef<number | undefined>(undefined);
  const accumRef = useRef(0);
  const lastRef = useRef(0);
  const stateRef = useRef<AnimationState>(state);
  const frameRef = useRef(0);

  useEffect(() => {
    stateRef.current = state;
    if (state === "idle") {
      accumRef.current = 0;
      lastRef.current = 0;
    }
  }, [state]);

  useEffect(() => {
    const tick = (now: number) => {
      const last = lastRef.current || now;
      const dt = now - last;
      lastRef.current = now;

      accumRef.current += dt;
      const stepMs = 1000 / FPS_BY_STATE[stateRef.current];
      if (accumRef.current >= stepMs) {
        accumRef.current %= stepMs;
        const count = FRAME_COUNTS[stateRef.current];
        frameRef.current = (frameRef.current + 1) % count;
        setFrame(frameRef.current);
      }
      rafRef.current = requestAnimationFrame(tick);
    };

    rafRef.current = requestAnimationFrame(tick);
    return () => {
      if (rafRef.current !== undefined) cancelAnimationFrame(rafRef.current);
    };
  }, []);

  return { state, frame };
}

export { FRAME_STEP_PCT };
