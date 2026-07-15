/**
 * React-side bridge for the VFX system.
 *
 * `useVfx()` returns a set of helper functions that push effect events onto
 * the shared {@link vfxBus}. The store and components call these after
 * successful game actions (harvest, sell, upgrade, unlock, etc.) so the
 * visuals stay in sync without the store depending on the canvas.
 *
 * The hook keeps a single global `vfxBus` instance shared across the app —
 * the same instance the VfxLayer component subscribes to.
 *
 * @module useVfx
 */

import { useMemo } from "react";
import { STATION_MAP } from "../config/stations";
import type { StationId } from "../types/game";
import type { VfxEffectType, VfxEvent } from "../types/vfx";
import { createVfxBus, type VfxBus } from "../engine/vfx";

/** Singleton event bus shared between the UI subscribers and the store. */
let _bus: VfxBus | null = null;

/** Lazily create (or reuse) the global VFX bus. */
export function getVfxBus(): VfxBus {
  if (!_bus) {
    _bus = createVfxBus();
  }
  return _bus;
}

/**
 * Push an effect event directly onto the bus using normalized scene coords.
 * Exported so the store (non-component) can trigger effects too.
 */
export function triggerVfx(
  type: VfxEffectType,
  x: number,
  y: number,
  options?: { mode?: "burst" | "continuous"; duration?: number },
): VfxEvent {
  return getVfxBus().push({ type, x, y, ...options });
}

/** Trigger an effect at a station's scene position by id. */
export function triggerVfxAtStation(
  type: VfxEffectType,
  stationId: StationId,
  options?: { mode?: "burst" | "continuous"; duration?: number },
): VfxEvent | null {
  const station = STATION_MAP[stationId];
  if (!station) return null;
  return triggerVfx(type, station.scene.x, station.scene.y, options);
}

export interface UseVfxApi {
  /** Subscribe to bus events; returns an unsubscribe function. */
  subscribe: (fn: (ev: VfxEvent) => void) => () => void;
  /** Trigger any effect at raw normalized (x, y). */
  burst: (type: VfxEffectType, x: number, y: number) => void;
  /** Trigger a burst effect at a station's scene position. */
  burstAtStation: (type: VfxEffectType, stationId: StationId) => void;
  /** Trigger a continuous emission at a station (returns control to caller). */
  emitAtStation: (
    type: VfxEffectType,
    stationId: StationId,
    duration?: number,
  ) => void;
  /** Trigger a one-off continuous emission for a duration. */
  emit: (
    type: VfxEffectType,
    x: number,
    y: number,
    duration?: number,
  ) => void;
}

/**
 * React hook providing effect-triggering helpers bound to the shared bus.
 * Pure side-effect — does not subscribe to store state.
 */
export function useVfx(): UseVfxApi {
  return useMemo(() => {
    const bus = getVfxBus();
    return {
      subscribe: (fn) => bus.subscribe(fn),
      burst: (type, x, y) => {
        bus.push({ type, x, y, mode: "burst" });
      },
      burstAtStation: (type, stationId) => {
        const station = STATION_MAP[stationId];
        if (station) bus.push({ type, x: station.scene.x, y: station.scene.y, mode: "burst" });
      },
      emitAtStation: (type, stationId, duration) => {
        const station = STATION_MAP[stationId];
        if (station) bus.push({ type, x: station.scene.x, y: station.scene.y, mode: "continuous", duration });
      },
      emit: (type, x, y, duration) => {
        bus.push({ type, x, y, mode: "continuous", duration });
      },
    };
  }, []);
}
