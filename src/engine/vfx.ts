/**
 * Pure-logic particle/VFX system with zero React dependencies.
 *
 * Architecture:
 *
 * 1. **VfxSystem** owns the mutable particle array, emitter list, event queue,
 *    and id counters. It exposes imperative mutation methods (`emit`, `spawn`,
 *    `update`, `clear`).
 * 2. **VFX_EFFECTS** is a config-driven registry of effect definitions — a
 *    factory for {@link EffectConfig} objects keyed by {@link VfxEffectType}.
 *    No hardcode magic numbers live outside this registry and `(src/config/balance.ts)`.
 * 3. Rendering primitives (`renderParticle`) are exported separately so the
 *    React component can stay thin: it asks the system for the live particles
 *    and draws each one on its Canvas context.
 *
 * The system uses normalized coordinates (0..1) for all particle positions,
 * velocities and gravity. The renderer scales these by canvas dimensions.
 *
 * @module vfx
 */

import { BALANCE } from "../config/balance";
import type {
  Emitter,
  EffectConfig,
  Particle,
  ParticleShape,
  VfxEffectType,
  VfxEvent,
  VfxStats,
} from "../types/vfx";

const TAU = Math.PI * 2;

let pidCounter = 0;
function nextParticleId(): number {
  pidCounter += 1;
  return pidCounter;
}

let emitterIdCounter = 0;
function nextEmitterId(): number {
  emitterIdCounter += 1;
  return emitterIdCounter;
}

let eventIdCounter = 0;
function nextEventId(): number {
  eventIdCounter += 1;
  return eventIdCounter;
}

/** A small RNG interface to allow injected determinism for testing. */
export interface Rng {
  next(): number;
  range(min: number, max: number): number;
}

/** Default Math.random-backed RNG. */
export const defaultRng: Rng = {
  next: () => Math.random(),
  range: (min, max) => min + Math.random() * (max - min),
};

function pickColor(colors: string[], rng: Rng): string {
  return colors[Math.floor(rng.next() * colors.length)] ?? colors[0] ?? "#ffffff";
}

function randomAngle(
  range: { min: number; max: number },
  rng: Rng,
): number {
  return rng.range(range.min, range.max);
}

const MAX = BALANCE.vfx.maxParticles;

/**
 * Create a single particle from a config, emitted at (x, y).
 * Velocities are derived from angle + speed in normalized units per second.
 */
export function createParticle(
  cfg: EffectConfig,
  x: number,
  y: number,
  rng: Rng = defaultRng,
): Particle {
  const angle = randomAngle(cfg.angle, rng);
  const speed = rng.range(cfg.speed.min, cfg.speed.max);
  const life = rng.range(cfg.life.min, cfg.life.max);
  const size = rng.range(cfg.size.min, cfg.size.max);
  const spin = rng.range(cfg.spin.min, cfg.spin.max);

  return {
    id: nextParticleId(),
    x: x + rng.range(-cfg.spread, cfg.spread),
    y: y + rng.range(-cfg.spread, cfg.spread),
    vx: Math.cos(angle) * speed,
    vy: Math.sin(angle) * speed,
    gravity: cfg.gravity,
    life: 0,
    maxLife: life,
    size,
    endSize: size * cfg.endSizeRatio,
    color: pickColor(cfg.colors, rng),
    fadeIn: cfg.fadeIn,
    fadeOut: cfg.fadeOut,
    shape: cfg.shape,
    rotation: rng.range(0, TAU),
    spin,
  };
}

/** Compute the current alpha for a particle based on fade in/out timing. */
export function particleAlpha(p: Particle): number {
  if (p.maxLife <= 0) return 0;
  const remaining = p.maxLife - p.life;
  let alpha = 1;

  if (p.fadeIn > 0 && p.life < p.fadeIn) {
    alpha = Math.min(alpha, p.life / p.fadeIn);
  }

  if (p.fadeOut > 0 && remaining < p.fadeOut) {
    alpha = Math.min(alpha, remaining / p.fadeOut);
  }

  return Math.max(0, Math.min(1, alpha));
}

/** Current interpolated particle size (start → endSize over life). */
export function currentSize(p: Particle): number {
  if (p.maxLife <= 0) return p.size;
  const t = Math.min(1, p.life / p.maxLife);
  return p.size + (p.endSize - p.size) * t;
}

/**
 * Colors used by each effect. Kept here (engine) rather than in components so
 * the palette is part of effect configuration, not rendering code.
 */
const PALETTE = {
  wood: ["#c08a4a", "#a0703a", "#d4a060", "#8a5c2c"],
  sawdust: ["#e0c898", "#d4b878", "#c8a868", "#f0d8a8"],
  coin: ["#f2c14e", "#f9d676", "#e0a838", "#ffd700"],
  upgrade: ["#7bd88f", "#4cc46a", "#a0e8b0", "#ffffff"],
  unlock: ["#6fb3e0", "#7bd88f", "#b0a0f0", "#ffffff"],
  leaf: ["#4cc46a", "#7bd88f", "#3a9a50", "#a0e8b0"],
  sparkle: ["#ffffff", "#f2c14e", "#7bd88f"],
} as const;

/**
 * Registry of all effect configs. Each entry is a factory returning a fresh
 * {@link EffectConfig} copy so emitters snapshot their own config (avoids
 * shared-mutation bugs if a continuous emitter is spawned multiple times).
 */
export const VFX_EFFECTS: Record<VfxEffectType, () => EffectConfig> = {
  woodChip: () => ({
    count: BALANCE.vfx.woodChipParticleCount,
    duration: 0,
    speed: { min: 0.25, max: 0.55 },
    angle: { min: -Math.PI * 0.85, max: -Math.PI * 0.15 },
    gravity: 1.6,
    life: { min: 0.35, max: 0.6 },
    size: { min: 3, max: 6 },
    endSizeRatio: 0.2,
    fadeIn: 0,
    fadeOut: 0.12,
    shape: "square",
    colors: [...PALETTE.wood],
    spread: 0.02,
    spin: { min: -6, max: 6 },
  }),

  sawdust: () => ({
    count: BALANCE.vfx.sawdustParticleCount,
    duration: 0,
    speed: { min: 0.15, max: 0.35 },
    angle: { min: -Math.PI * 0.95, max: -Math.PI * 0.05 },
    gravity: 0.8,
    life: { min: 0.25, max: 0.45 },
    size: { min: 2, max: 4 },
    endSizeRatio: 0.1,
    fadeIn: 0,
    fadeOut: 0.08,
    shape: "square",
    colors: [...PALETTE.sawdust],
    spread: 0.015,
    spin: { min: -4, max: 4 },
  }),

  coin: () => ({
    count: BALANCE.vfx.coinParticleCount,
    duration: 0,
    speed: { min: BALANCE.vfx.coinSpeed * 0.7, max: BALANCE.vfx.coinSpeed },
    angle: { min: -Math.PI * 0.85, max: -Math.PI * 0.15 },
    gravity: 1.2,
    life: { min: 0.6, max: 0.9 },
    size: { min: 6, max: 9 },
    endSizeRatio: 0.8,
    fadeIn: 0,
    fadeOut: 0.2,
    shape: "circle",
    colors: [...PALETTE.coin],
    spread: 0.02,
    spin: { min: 0, max: 0 },
  }),

  upgradeFlash: () => ({
    count: BALANCE.vfx.upgradeFlashParticleCount,
    duration: 0,
    speed: { min: 0.3, max: 0.75 },
    angle: { min: -Math.PI, max: 0 },
    gravity: 0.5,
    life: { min: 0.5, max: 0.85 },
    size: { min: 4, max: 8 },
    endSizeRatio: 0.15,
    fadeIn: 0.03,
    fadeOut: 0.25,
    shape: "square",
    colors: [...PALETTE.upgrade],
    spread: 0.025,
    spin: { min: -8, max: 8 },
  }),

  unlockAura: () => ({
    count: 30,
    duration: 0,
    speed: { min: 0.3, max: 0.6 },
    angle: { min: 0, max: TAU },
    gravity: -0.35,
    life: { min: 1.2, max: 1.8 },
    size: { min: 4, max: 8 },
    endSizeRatio: 0.25,
    fadeIn: 0.05,
    fadeOut: 0.4,
    shape: "circle",
    colors: [...PALETTE.unlock],
    spread: 0.04,
    spin: { min: -3, max: 3 },
  }),

  harvestLeaf: () => ({
    count: BALANCE.vfx.harvestLeafParticleCount,
    duration: 0,
    speed: { min: 0.12, max: 0.3 },
    angle: { min: -Math.PI, max: 0 },
    gravity: 0.4,
    life: { min: 0.5, max: 0.85 },
    size: { min: 3, max: 6 },
    endSizeRatio: 0.3,
    fadeIn: 0,
    fadeOut: 0.18,
    shape: "square",
    colors: [...PALETTE.leaf],
    spread: 0.03,
    spin: { min: -4, max: 4 },
  }),

  sparkle: () => ({
    count: 6,
    duration: 0,
    speed: { min: 0.08, max: 0.2 },
    angle: { min: 0, max: TAU },
    gravity: 0,
    life: { min: 0.4, max: 0.7 },
    size: { min: 3, max: 5 },
    endSizeRatio: 0.1,
    fadeIn: 0.05,
    fadeOut: 0.15,
    shape: "circle",
    colors: [...PALETTE.sparkle],
    spread: 0.05,
    spin: { min: 0, max: 0 },
  }),
};

/**
 * Which effects emit in "continuous" mode by default (i.e. support an emitter
 * that lives for a duration). Effects not listed here default to "burst".
 */
const CONTINUOUS_EFFECTS = new Set<VfxEffectType>([
  // sawmill dust, for instance, can be continuous — but we use burst pinging
  // when triggered from the store. If the store spawns an explicit continuous
  // emitter (startEmit / stopEmit), fine for any effect because config is
  // added per call.  All effects are supported but burst is the default.
  "sawdust",
]);

/**
 * The VfxSystem owns particles, emitters, and pending events.
 * It is framework-agnostic: the UI layer constructs one instance and drives
 * `update(dt)` each frame, and reads `particles` and `stats` at render time.
 */
export class VfxSystem {
  readonly particles: Particle[] = [];
  readonly emitters: Emitter[] = [];
  events: VfxEvent[] = [];

  private totalEvents = 0;
  private totalEmitted = 0;
  private readonly maxParticles: number;
  private readonly rng: Rng;

  constructor({
    maxParticles = MAX,
    rng = defaultRng,
  }: { maxParticles?: number; rng?: Rng } = {}) {
    this.maxParticles = maxParticles;
    this.rng = rng;
  }

  /** Total active particles. */
  get count(): number {
    return this.particles.length;
  }

  /** Snapshot of performance stats for the current frame. */
  get stats(): VfxStats {
    return {
      particleCount: this.particles.length,
      emitterCount: this.emitters.length,
      totalEvents: this.totalEvents,
      totalEmitted: this.totalEmitted,
      maxParticles: this.maxParticles,
    };
  }

  /**
   * Enqueue a burst or continuous emission event.
   *
   * - For "burst" mode, the system immediately spawns all particles based on
   *   the config's count.
   * - For "continuous" mode, the system creates an emitter with remaining =
   *   `duration ?? config.duration`. The emitter releases `rate` particles
   *   per second, pooled from its `count` budget.
   */
  emit(
    type: VfxEffectType,
    x: number,
    y: number,
    options?: { mode?: "burst" | "continuous"; duration?: number },
  ): void {
    this.events.push({
      id: nextEventId(),
      type,
      x,
      y,
      mode: options?.mode,
      duration: options?.duration,
    });
  }

  /**
   * Advanced: spawn an emitter bound to a station that auto-lives until
   * stopped via its id. Returns the emitter id so the caller can stop it.
   */
  startEmitter(
    type: VfxEffectType,
    x: number,
    y: number,
    options?: { rate?: number; duration?: number },
  ): number {
    const cfg = VFX_EFFECTS[type]();
    const rate = options?.rate ?? cfg.count;
    const id = nextEmitterId();
    const remaining = options?.duration ?? cfg.duration;

    this.emitters.push({
      id,
      effect: type,
      x,
      y,
      rate,
      accumulator: 0,
      remaining,
      config: cfg,
    });
    this.totalEvents += 1;
    return id;
  }

  /** Stop a continuous emitter by id. Safe to call on a missing id. */
  stopEmitter(id: number): void {
    const i = this.emitters.findIndex((e) => e.id === id);
    if (i >= 0) {
      this.emitters.splice(i, 1);
    }
  }

  /** Stop all emitters / clear the field (used on reset). */
  clear(): void {
    this.particles.length = 0;
    this.emitters.length = 0;
    this.events.length = 0;
  }

  private spawnBurst(cfg: EffectConfig, x: number, y: number): void {
    const count = cfg.count;
    for (let i = 0; i < count; i++) {
      if (this.particles.length >= this.maxParticles) return;
      this.particles.push(createParticle(cfg, x, y, this.rng));
      this.totalEmitted += 1;
    }
  }

  private spawnFromEmitter(emitter: Emitter, n: number): void {
    const cfg = emitter.config;
    for (let i = 0; i < n; i++) {
      if (this.particles.length >= this.maxParticles) return;
      // For continuous emitters the angle range is re-randomized per spawn so
      // they look like a steady "shower" of dust over time.
      this.particles.push(createParticle(cfg, emitter.x, emitter.y, this.rng));
      this.totalEmitted += 1;
    }
  }

  /**
   * Advance all simulation by `dt` seconds.
   *
   * - Process queue: consume all pending events, spawning bursts or emitters.
   * - Update emitters: accumulate rate, spawn partial particles.
   * - Update particles: integrate position, apply gravity, tick age, remove dead.
   *
   * The update mutates internal state in place. Arrays are swapped/spliced
   * atomically so the caller can read `particles` without locks after.
   */
  update(dt: number): void {
    if (dt <= 0) return;

    // 1. Consume queued events.
    while (this.events.length > 0) {
      const ev = this.events.shift()!;
      this.totalEvents += 1;
      const cfg = VFX_EFFECTS[ev.type]();
      const mode =
        ev.mode ?? (CONTINUOUS_EFFECTS.has(ev.type) ? "continuous" : "burst");

      if (mode === "burst") {
        this.spawnBurst(cfg, ev.x, ev.y);
      } else {
        // Build an emitter with remaining = ev.duration ?? config.duration.
        // But unlock aura and a few effects have duration 0 — they need an explicit duration.
        const remaining =
          ev.duration ?? (cfg.duration > 0 ? cfg.duration : Number.POSITIVE_INFINITY);
        const id = nextEmitterId();
        this.emitters.push({
          id,
          effect: ev.type,
          x: ev.x,
          y: ev.y,
          rate: Math.max(1, cfg.count),
          accumulator: 0,
          remaining,
          config: cfg,
        });
      }
    }

    // 2. Tick emitters.
    for (let i = this.emitters.length - 1; i >= 0; i--) {
      const e = this.emitters[i];
      if (Number.isFinite(e.remaining)) {
        e.remaining -= dt;
        if (e.remaining <= 0) {
          this.emitters.splice(i, 1);
          continue;
        }
      }

      if (e.rate > 0) {
        e.accumulator += e.rate * dt;
        const floored = Math.floor(e.accumulator);
        if (floored > 0) {
          e.accumulator -= floored;
          this.spawnFromEmitter(e, floored);
        }
      }
    }

    // 3. Tick particles.
    for (let i = this.particles.length - 1; i >= 0; i--) {
      const p = this.particles[i];
      p.vy += p.gravity * dt;
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      p.rotation += p.spin * dt;
      p.life += dt;

      if (p.life >= p.maxLife) {
        this.particles.splice(i, 1);
      }
    }
  }
}

/**
 * A lightweight event-bus for VFX events that the store / UI can use without
 * directly coupling to the VfxSystem instance.
 *
 * Usage:
 *   // Trigger from a store action:
 *   vfxBus.push({ type: "coin", x: 0.84, y: 0.64 });
 *   // In the VfxLayer component (each frame):
 *   vfxBus.drain().forEach((ev) => system.emit(ev.type, ev.x, ev.y));
 */
export interface VfxBus {
  /** Subscribe to effect events; returns an unsubscribe function. */
  subscribe(fn: (ev: VfxEvent) => void): () => void;
  /** Push an effect event onto the bus (id is auto-assigned). */
  push(ev: Omit<VfxEvent, "id">): VfxEvent;
  /** Number of active subscribers. */
  readonly listenerCount: number;
}

export function createVfxBus(): VfxBus {
  return newVfxBus();
}

function newVfxBus(): VfxBus {
  const listeners: Array<(ev: VfxEvent) => void> = [];
  return {
    get listenerCount() {
      return listeners.length;
    },
    push(ev) {
      const full: VfxEvent = { id: nextEventId(), ...ev };
      for (const l of listeners) l(full);
      return full;
    },
    subscribe(fn) {
      listeners.push(fn);
      return () => {
        const idx = listeners.indexOf(fn);
        if (idx >= 0) listeners.splice(idx, 1);
      };
    },
  };
}

/**
 * Render a single particle to a 2D canvas context.
 *
 * — `ctx` must already have imageSmoothingEnabled=false for pixel look.
 * — `scaleX` / `scaleY` convert normalized coords to pixels.
 * — `pixelScale` is drawn-pixels-per-pixel for chunky pixel-art look.
 *   Square particles are snapped to integer pixel grid multiples.
 */
export function renderParticle(
  ctx: CanvasRenderingContext2D,
  p: Particle,
  scaleX: number,
  scaleY: number,
  pixelScale: number,
): void {
  const px = p.x * scaleX;
  const py = p.y * scaleY;
  const size = currentSize(p);
  const alpha = particleAlpha(p);
  if (alpha <= 0 || size <= 0.1) return;

  ctx.save();
  ctx.globalAlpha = alpha;

  if (p.shape === "circle") {
    ctx.beginPath();
    ctx.fillStyle = p.color;
    const radius = Math.max(0.5, size / 2);
    ctx.arc(px, py, radius, 0, TAU);
    ctx.fill();

    // Highlight dot for a subtle coin/sparkle sheen.
    if (size >= 5) {
      ctx.globalAlpha = alpha * 0.5;
      ctx.fillStyle = "rgba(255,255,255,0.7)";
      ctx.beginPath();
      ctx.arc(
        px - radius * 0.3,
        py - radius * 0.3,
        Math.max(0.5, radius * 0.35),
        0,
        TAU,
      );
      ctx.fill();
    }
  } else {
    // Square pixel-art chunk: snap to pixel grid, rotate in quarter increments.
    const snapped = Math.max(pixelScale, Math.round(size / pixelScale) * pixelScale);
    ctx.translate(px, py);
    ctx.rotate(p.rotation);
    ctx.fillStyle = p.color;
    ctx.fillRect(-snapped / 2, -snapped / 2, snapped, snapped);
  }

  ctx.restore();
}

/** Backwards-compat re-export for code that uses single-signature emit wrappers. */
export function effectConfig(type: VfxEffectType): EffectConfig {
  return VFX_EFFECTS[type]();
}

/** Re-export the shape union type for convenience. */
export type { ParticleShape };
