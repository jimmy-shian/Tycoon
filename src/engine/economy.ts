import { BALANCE } from '../config/balance';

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
  return Math.round(BALANCE.baseBackpackUpgradeCost * Math.pow(BALANCE.backpackCostGrowth, level - 1));
}

/**
 * Calculates sawmill speed (processing time in milliseconds) based on level.
 */
export function getSawmillProcessingTimeMs(level: number): number {
  return Math.max(
    BALANCE.minSawmillTimeMs,
    BALANCE.baseSawmillTimeMs - (level - 1) * BALANCE.sawmillTimeDecreasePerLevelMs
  );
}

/**
 * Calculates sawmill speed upgrade cost based on current level.
 */
export function getSawmillUpgradeCost(level: number): number {
  return Math.round(BALANCE.baseMachineUpgradeCost * Math.pow(BALANCE.machineCostGrowth, level - 1));
}

/**
 * Calculates crate machine speed (processing time in milliseconds) based on level.
 */
export function getCrateMachineProcessingTimeMs(level: number): number {
  return Math.max(
    BALANCE.minCrateMachineTimeMs,
    BALANCE.baseCrateMachineTimeMs - (level - 1) * BALANCE.crateMachineTimeDecreasePerLevelMs
  );
}

/**
 * Calculates crate machine speed upgrade cost based on current level.
 */
export function getCrateMachineUpgradeCost(level: number): number {
  return Math.round(BALANCE.baseCrateMachineUpgradeCost * Math.pow(BALANCE.machineCostGrowth, level - 1));
}

/**
 * Calculates cow pasture speed (processing time in milliseconds) based on level.
 */
export function getCowPastureProcessingTimeMs(level: number): number {
  return Math.max(
    BALANCE.minCowPastureTimeMs,
    BALANCE.baseCowPastureTimeMs - (level - 1) * BALANCE.cowPastureTimeDecreasePerLevelMs
  );
}

/**
 * Calculates cow pasture speed upgrade cost based on current level.
 */
export function getCowPastureUpgradeCost(level: number): number {
  return Math.round(BALANCE.baseCowPastureUpgradeCost * Math.pow(BALANCE.machineCostGrowth, level - 1));
}

/**
 * Calculates current fill percentage of player's backpack.
 */
export function getBackpackFillPercentage(wood: number, planks: number, crates: number, capacity: number): number {
  const total = wood + planks + crates;
  return Math.min(100, Math.round((total / capacity) * 100));
}
