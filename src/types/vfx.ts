/**
 * VFX / Particle system type definitions.
 *
 * All positions are stored as normalized coordinates (0..1) so the system is
 * resolution-independent. The VfxLayer component converts them into pixel
 * space at render time using the canvas dimensions.
 *
 * @module vfx
 */

/** A single active particle in the system. */
export interface Particle {
  /** Unique incrementing id, used for stable references. */
  id: number;
  /** Normalized x position (0..1). */
  x: number;
  /** Normalized y position (0..1). */
  y: number;
  /** Normalized velocity x per second. */
  vx: number;
  /** Normalized velocity y per second. */
  vy: number;
  /** Downward acceleration per second (normalized). 0 = no gravity. */
  gravity: number;
  /** Current life in seconds. */
  life: number;
  /** Maximum life in seconds; particle is removed when life >= maxLife. */
  maxLife: number;
  /** Pixel size at spawn. */
  size: number;
  /** Size at end of life (for shrink animation). */
  endSize: number;
  /** Render color as hex (#rrggbb) or rgba string. */
  color: string;
  /** Fade-in duration in seconds (0 = no fade-in). */
  fadeIn: number;
  /** Fade-out duration at end of life (0 = no fade-out). */
  fadeOut: number;
  /** Particle shape for pixel-art rendering. */
  shape: ParticleShape;
  /** Rotation in radians (for square shapes, if spin is desired). */
  rotation: number;
  /** Rotation speed in radians per second. */
  spin: number;
}

export type ParticleShape = "square" | "circle";

/** Emission mode controlling how an emitter releases particles. */
export type EmissionMode = "burst" | "continuous";

/**
 * An emitter continuously spawns particles based on a config.
 * Used for ongoing effects (e.g. sawmill working dust).
 */
export interface Emitter {
  id: number;
  /** Effect type identifier for this emitter. */
  effect: VfxEffectType;
  /** Normalized origin x. */
  x: number;
  /** Normalized origin y. */
  y: number;
  /** Particles to emit per second. */
  rate: number;
  /** Accumulated fractional emission counter. */
  accumulator: number;
  /** Remaining time in seconds before this emitter auto-stops (Infinity = forever). */
  remaining: number;
  /** Config snapshot at emission time. */
  config: EffectConfig;
}

/**
 * Predefined effect configuration template.
 * Each effect type has a factory in VFX_EFFECTS that produces these.
 */
export interface EffectConfig {
  /** Total particles to emit (burst) or particles per second (continuous). */
  count: number;
  /** Duration in seconds for continuous emitters. */
  duration: number;
  /** Per-particle settings range. Ranges use min/max for randomized spawning. */
  speed: { min: number; max: number };
  /** Emission angle range in radians [0 = right, PI/2 = down]. */
  angle: { min: number; max: number };
  /** Gravity (normalized downward accel per second). */
  gravity: number;
  /** Life range in seconds. */
  life: { min: number; max: number };
  /** Starting pixel size range. */
  size: { min: number; max: number };
  /** Ending pixel size (shrink ratio * start). */
  endSizeRatio: number;
  /** Fade-in duration in seconds. */
  fadeIn: number;
  /** Fade-out duration in seconds (before maxLife). */
  fadeOut: number;
  /** Particle shape. */
  shape: ParticleShape;
  /** Color palette; particles pick a random entry. */
  colors: string[];
  /** Spread radius around origin (normalized). */
  spread: number;
  /** Spin range in radians per second. */
  spin: { min: number; max: number };
}

/** All effect types recognized by the VFX system. */
export type VfxEffectType =
  | "woodChip"
  | "sawdust"
  | "coin"
  | "upgradeFlash"
  | "unlockAura"
  | "harvestLeaf"
  | "sparkle";

/**
 * Event pushed onto the VFX event bus to trigger an effect.
 * The event bus decouples store actions from the VFX system.
 */
export interface VfxEvent {
  /** Unique incrementing id. */
  id: number;
  /** Which effect to spawn. */
  type: VfxEffectType;
  /** Normalized origin x in scene coordinates. */
  x: number;
  /** Normalized origin y in scene coordinates. */
  y: number;
  /** Emission mode — override the config default if provided. */
  mode?: EmissionMode;
  /** Duration override for continuous emitters (seconds). */
  duration?: number;
}

/** Summary stats for performance monitoring. */
export interface VfxStats {
  /** Current live particle count. */
  particleCount: number;
  /** Current active emitter count. */
  emitterCount: number;
  /** Total events processed since creation. */
  totalEvents: number;
  /** Total particles emitted since creation. */
  totalEmitted: number;
  /** Max particles config cap. */
  maxParticles: number;
}
