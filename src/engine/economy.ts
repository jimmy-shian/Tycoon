import { BALANCE } from '../config/balance';

/**
 * Core mathematical helpers to avoid redundant balance logic.
 */

export function getProcessingTime(level: number, base: number, decrease: number, min: number): number {
  return Math.max(min, base - (level - 1) * decrease);
}

export function getUpgradeCost(level: number, baseCost: number, growth: number): number {
  return Math.round(baseCost * Math.pow(growth, level - 1));
}

export function getProgressPerTick(processingTimeMs: number): number {
  return (BALANCE.tickMs / processingTimeMs) * 100;
}

export function getWorkerSpeedMultiplier(workerSpeedLevel: number): number {
  const base = 1.0;
  const perLevel = 0.5;
  const max = 3.0;
  return Math.min(base + (workerSpeedLevel - 1) * perLevel, max);
}

/**
 * Calculates player backpack capacity based on level.
 */
export function getBackpackCapacity(level: number): number {
  return BALANCE.baseBackpackCapacity + (level - 1) * BALANCE.backpackUpgradeStep;
}

/**
 * Calculates backpack upgrade cost based on current level.
 */
export function getBackpackUpgradeCost(level: number): number {
  return getUpgradeCost(level, BALANCE.baseBackpackUpgradeCost, BALANCE.backpackCostGrowth);
}

/**
 * Calculates sawmill speed (processing time in milliseconds) based on level.
 */
export function getSawmillProcessingTimeMs(level: number): number {
  return getProcessingTime(
    level,
    BALANCE.baseSawmillTimeMs,
    BALANCE.sawmillTimeDecreasePerLevelMs,
    BALANCE.minSawmillTimeMs
  );
}

/**
 * Calculates sawmill speed upgrade cost based on current level.
 */
export function getSawmillUpgradeCost(level: number): number {
  return getUpgradeCost(level, BALANCE.baseMachineUpgradeCost, BALANCE.machineCostGrowth);
}

/**
 * Calculates crate machine speed (processing time in milliseconds) based on level.
 */
export function getCrateMachineProcessingTimeMs(level: number): number {
  return getProcessingTime(
    level,
    BALANCE.baseCrateMachineTimeMs,
    BALANCE.crateMachineTimeDecreasePerLevelMs,
    BALANCE.minCrateMachineTimeMs
  );
}

/**
 * Calculates crate machine speed upgrade cost based on current level.
 */
export function getCrateMachineUpgradeCost(level: number): number {
  return getUpgradeCost(level, BALANCE.baseCrateMachineUpgradeCost, BALANCE.machineCostGrowth);
}

/**
 * Calculates cow pasture speed (processing time in milliseconds) based on level.
 */
export function getCowPastureProcessingTimeMs(level: number): number {
  return getProcessingTime(
    level,
    BALANCE.baseCowPastureTimeMs,
    BALANCE.cowPastureTimeDecreasePerLevelMs,
    BALANCE.minCowPastureTimeMs
  );
}

/**
 * Calculates cow pasture speed upgrade cost based on current level.
 */
export function getCowPastureUpgradeCost(level: number): number {
  return getUpgradeCost(level, BALANCE.baseCowPastureUpgradeCost, BALANCE.machineCostGrowth);
}

/**
 * Calculates jam factory speed (processing time in milliseconds) based on level.
 */
export function getJamFactoryProcessingTimeMs(level: number): number {
  return getProcessingTime(
    level,
    BALANCE.baseJamFactoryTimeMs,
    BALANCE.jamFactoryTimeDecreasePerLevelMs,
    BALANCE.minJamFactoryTimeMs
  );
}

/**
 * Calculates jam factory speed upgrade cost based on current level.
 */
export function getJamFactoryUpgradeCost(level: number): number {
  return getUpgradeCost(level, BALANCE.baseJamFactoryUpgradeCost, BALANCE.jamFactoryCostGrowth);
}

/**
 * Calculates current fill percentage of player's backpack.
 */
export function getBackpackFillPercentage(wood: number, planks: number, crates: number, capacity: number): number {
  const total = wood + planks + crates;
  return Math.min(100, Math.round((total / capacity) * 100));
}
