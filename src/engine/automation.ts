import { BALANCE, carryCapacity, sawmillTimeMs } from "../config/balance";
import type { WorkerTier } from "../types/game";
import { hasWorker, makeCrates, sellCrates, sellPlanks } from "./economy";

export interface AutomationState {
  money: number;
  carryWood: number;
  plank: number;
  crate: number;
  backpackLevel: number;
  machineLevel: number;
  workers: WorkerTier[];
  crateUnlocked: boolean;
  sawmillBusy: boolean;
  sawmillProgress: number;
}

const AUTO_HARVEST_PER_TICK = 3;

export function startSawmillBatch(state: AutomationState): AutomationState {
  if (state.sawmillBusy) return state;
  if (state.carryWood < BALANCE.sawmillRatio) return state;
  return {
    ...state,
    carryWood: state.carryWood - BALANCE.sawmillRatio,
    sawmillBusy: true,
    sawmillProgress: 0,
  };
}

export function runTick(state: AutomationState, dtMs: number): AutomationState {
  let next: AutomationState = { ...state };

  if (hasWorker(next.workers, "harvest")) {
    const capacity = carryCapacity(next.backpackLevel);
    const room = capacity - next.carryWood;
    if (room > 0) {
      next.carryWood = next.carryWood + Math.min(AUTO_HARVEST_PER_TICK, room);
    }
  }

  if (hasWorker(next.workers, "process")) {
    next = startSawmillBatch(next);
  }

  if (next.sawmillBusy) {
    const duration = sawmillTimeMs(next.machineLevel);
    const progress = next.sawmillProgress + dtMs / duration;
    if (progress >= 1) {
      next.sawmillBusy = false;
      next.sawmillProgress = 0;
      next.plank = next.plank + 1;
    } else {
      next.sawmillProgress = progress;
    }
  }

  if (hasWorker(next.workers, "sell") && next.plank > 0) {
    next.money = sellPlanks(next.plank, next.money);
    next.plank = 0;
  }

  if (
    hasWorker(next.workers, "crate") &&
    next.crateUnlocked &&
    (next.plank > 0 || next.crate > 0)
  ) {
    const crated = makeCrates(next.plank, next.crate);
    next.plank = crated.plank;
    next.crate = crated.crate;
    next.money = sellCrates(next.crate, next.money);
    next.crate = 0;
  }

  return next;
}
