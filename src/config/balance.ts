export const BALANCE = {
  // Timing
  tickMs: 16,
  playerSpeed: 6,

  // Economy & Values
  plankSellPrice: 6,
  crateSellPrice: 18,
  milkSellPrice: 30,
  meatSellPrice: 45,
  appleSellPrice: 15,
  honeySellPrice: 40,
  crateUnlockCost: 500,

  // Player Backpack
  baseBackpackCapacity: 20,
  backpackUpgradeStep: 15,
  baseBackpackUpgradeCost: 50,
  backpackCostGrowth: 1.6,

  // Machine (Sawmill) Speed
  baseSawmillTimeMs: 900,
  sawmillTimeDecreasePerLevelMs: 70,
  minSawmillTimeMs: 220,
  baseMachineUpgradeCost: 80,
  machineCostGrowth: 1.7,

  // Crate Machine Speed
  baseCrateMachineTimeMs: 1200,
  crateMachineTimeDecreasePerLevelMs: 100,
  minCrateMachineTimeMs: 400,
  baseCrateMachineUpgradeCost: 150,
  crateMachineCostGrowth: 1.7,

  // Cow Pasture Speed
  baseCowPastureTimeMs: 1500,
  cowPastureTimeDecreasePerLevelMs: 120,
  minCowPastureTimeMs: 500,
  baseCowPastureUpgradeCost: 100,
  cowPastureCostGrowth: 1.7,

  // Jam Factory Speed
  baseJamFactoryTimeMs: 3200,
  jamFactoryTimeDecreasePerLevelMs: 250,
  minJamFactoryTimeMs: 800,
  baseJamFactoryUpgradeCost: 200,
  jamFactoryCostGrowth: 1.7,

// Worker Settings
  workerCosts: {
    harvest: 120,
    process: 320,
    sell: 800,
    crate: 2000,
    hunter: 500,
    gatherer: 400,
    picker: 350,
    carrier: 600,
  },
  // Worker carry capacity now matches player backpack capacity
  // This will be dynamically calculated based on player backpack level
  workerMoveSpeed: 6,
  workers: {
    maxWorkers: 10,
    speedUpgradeBaseCost: 1000,
    speedUpgradeGrowth: 2.0,
  },

  // Area / Canvas Configuration
  canvasWidth: 800,
  canvasHeight: 600,
};
