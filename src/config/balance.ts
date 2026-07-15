export const BALANCE = {
  startMoney: 0,

  baseCarryCapacity: 20,
  carryCapacityStep: 15,

  woodPerHarvest: 1,
  woodRegenPerTick: 0,

  sawmillRatio: 2,
  sawmillBaseTimeMs: 900,
  sawmillTimeReductionPerLevel: 70,
  sawmillMinTimeMs: 220,

  batchesPerTickBase: 1,
  batchesPerTickPerLevel: 1,

  plankSellPrice: 6,
  crateMakeRatio: 1,
  crateSellPrice: 18,

  plankStorageCapacity: 999,

  upgradeBaseCost: {
    backpack: 50,
    machine: 80,
  },
  upgradeCostGrowth: {
    backpack: 1.6,
    machine: 1.7,
  },

  crateUnlockCost: 500,

  workerTiers: [
    { tier: "harvest", name: "採集工人", description: "自動從木材區收集木頭", cost: 120, icon: "🪓" },
    { tier: "process", name: "鋸木工人", description: "自動將木頭加工為木板", cost: 320, icon: "🪚" },
    { tier: "sell", name: "販售工人", description: "自動將木板送往販售站", cost: 800, icon: "💰" },
    { tier: "crate", name: "木箱工人", description: "自動生產並販售木箱", cost: 2000, icon: "📦" },
  ] as const,

  tickMs: 250,

  playerSprite: {
    /** Pixel size of one sprite frame (square). */
    framePx: 64,
    /** Walk animation frame rate in FPS. */
    walkFps: 10,
    /** Idle animation frame rate in FPS. */
    idleFps: 5,
    /** Interaction (chop/operate) animation frame rate in FPS. */
    interactFps: 12,
  },

  /** VFX / particle system tuning. */
  vfx: {
    maxParticles: 200,
    sawmillEmitIntervalMs: 200,
    coinParticleCount: 8,
    coinSpeed: 0.45,
    woodChipParticleCount: 10,
    sawdustParticleCount: 6,
    upgradeFlashParticleCount: 20,
    harvestLeafParticleCount: 8,
    unlockAuraDurationSec: 2,
    pixelScale: 2,
  },
} as const;

export function carryCapacity(backpackLevel: number): number {
  return BALANCE.baseCarryCapacity + backpackLevel * BALANCE.carryCapacityStep;
}

export function sawmillTimeMs(machineLevel: number): number {
  const reduced =
    BALANCE.sawmillBaseTimeMs - machineLevel * BALANCE.sawmillTimeReductionPerLevel;
  return Math.max(BALANCE.sawmillMinTimeMs, reduced);
}

export function batchesPerTick(machineLevel: number): number {
  return (
    BALANCE.batchesPerTickBase + machineLevel * BALANCE.batchesPerTickPerLevel
  );
}

export function upgradeCost(
  kind: keyof typeof BALANCE.upgradeBaseCost,
  level: number,
): number {
  const base = BALANCE.upgradeBaseCost[kind];
  const growth = BALANCE.upgradeCostGrowth[kind];
  return Math.round(base * Math.pow(growth, level));
}
