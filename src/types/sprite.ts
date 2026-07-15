// Path: src/types/sprite.ts
// Type definitions for sprite and animation systems.

export type Direction = "up" | "down" | "left" | "right";

export type AnimationState = "idle" | "walk" | "interact";

export interface SpriteFrame {
  /** Asset URL (from Vite import). */
  src: string;
}

export interface SpriteAnimation {
  frames: string[];
  fps: number;
  loop: boolean;
}

export interface SpriteSheetLayout {
  /** Rows correspond to directions, ordered: down, left, right, up. */
  rowOrder: Direction[];
  /** Columns within each row correspond to animation frames. */
  columnCount: number;
  /** Pixel width of a single frame. */
  frameWidth: number;
  /** Pixel height of a single frame. */
  frameHeight: number;
  /** Pixel margin between frames (both axes). */
  margin: number;
}

export interface PlayerSpriteProps {
  facing: Direction | null;
  isMoving: boolean;
  isInteracting?: boolean;
}
