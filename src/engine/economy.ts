import { BALANCE, carryCapacity } from "../config/balance";
import type { WorkerTier } from "../types/game";

export interface ProcessResult {
  carryWood: number;
  plank: number;
  processed: number;
}

export function processBatches(
  carryWood: number,
  plank: number,
  batches: number,
): ProcessResult {
  const possible = Math.min(batches, Math.floor(carryWood / BALANCE.sawmillRatio));
  const processed = Math.max(0, possible);
  return {
    carryWood: carryWood - processed * BALANCE.sawmillRatio,
    plank: plank + processed,
    processed,
  };
}

export function sellPlanks(plank: number, money: number): number {
  if (plank <= 0) return money;
  return money + plank * BALANCE.plankSellPrice;
}

export interface CrateResult {
  plank: number;
  crate: number;
}

export function makeCrates(plank: number, crate: number): CrateResult {
  const made = Math.floor(plank / BALANCE.crateMakeRatio);
  if (made <= 0) return { plank, crate };
  return {
    plank: plank - made * BALANCE.crateMakeRatio,
    crate: crate + made,
  };
}

export function sellCrates(crate: number, money: number): number {
  if (crate <= 0) return money;
  return money + crate * BALANCE.crateSellPrice;
}

export function hasWorker(workers: WorkerTier[], tier: WorkerTier): boolean {
  return workers.includes(tier);
}

export function isFull(carryWood: number, backpackLevel: number): boolean {
  return carryWood >= carryCapacity(backpackLevel);
}
