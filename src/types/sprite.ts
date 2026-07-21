export type Direction = 'up' | 'down' | 'left' | 'right';
export type AnimationState = 'idle' | 'walk' | 'interact';

export interface SpriteSheetLayout {
  up: string[];
  down: string[];
  left: string[];
  right: string[];
}

export interface PlayerSpriteProps {
  facing: Direction;
  isMoving: boolean;
  isInteracting: boolean;
}
