import { create } from 'zustand';
import { GameState, Player, Worker, Tree, Deer } from '../types/game';
import { Direction } from '../types/sprite';
import { BALANCE } from '../config/balance';
import { getBackpackCapacity, getBackpackUpgradeCost, getSawmillProcessingTimeMs, getSawmillUpgradeCost, getCrateMachineProcessingTimeMs, getCrateMachineUpgradeCost, getCowPastureProcessingTimeMs, getCowPastureUpgradeCost } from '../engine/economy';
import { getDistance, clamp } from '../utils/math';
import { updateWorkers } from '../engine/automation';

interface GameActions {
  movePlayer: (dx: number, dy: number) => void;
  setPlayerMoving: (isMoving: boolean) => void;
  setPlayerInteracting: (isInteracting: boolean) => void;
  setPlayerFacing: (facing: Direction) => void;
  setPlayerClickTarget: (x: number, y: number) => void;
  clearPlayerClickTarget: () => void;
  setPlayerJoystickVector: (vx: number, vy: number) => void;
  clearPlayerJoystickVector: () => void;
  
  harvestWood: () => void;
  depositWoodToSawmill: () => void;
  collectPlanksFromSawmill: () => void;
  depositPlanksToCrateMachine: () => void;
  collectCratesFromCrateMachine: () => void;
  pumpWater: () => void;
  depositWaterToCow: () => void;
  collectMilkFromCow: () => void;
  huntDeer: () => void;
  sellItems: () => void;
  
  buyBackpackUpgrade: () => void;
  buyMachineUpgrade: () => void;
  buyToolsUpgrade: () => void;
  unlockCrateMachine: () => void;
  buyForestExpansion: () => void;
  hireWorker: (type: 'harvest' | 'process' | 'sell' | 'crate' | 'hunter' | 'gatherer') => void;
  setTreesStandingCount: (count: number) => void;
  buyCrateMachineUpgrade: () => void;
  buyCowPastureUpgrade: () => void;
  buyWorkerSpeedUpgrade: () => void;
  
  setActiveModal: (modal: 'none' | 'instructions' | 'upgrades' | 'recruitment' | 'stats') => void;
  tick: () => void;
  resetGame: () => void;
}

type FullStore = GameState & GameActions;

const initialPlayer = (): Player => ({
  x: 450,
  y: 480, // centered nicely in the middle near the recruitment camp
  facing: 'down',
  isMoving: false,
  isInteracting: false,
  backpack: {
    wood: 0,
    planks: 0,
    crates: 0,
    water: 0,
    milk: 0,
    meat: 0,
  },
  backpackLevel: 1,
  toolsLevel: 1,
  clickTarget: null,
  joystickVector: null,
});

const generateTrees = (): Tree[] => {
  const list: Tree[] = [];
  let id = 1;
  const exclusionZones = [
    { x: 150, y: 200, r: 100 },  // forest camp
    { x: 350, y: 250, r: 100 },  // waterWell
    { x: 950, y: 220, r: 110 },  // cowPasture
    { x: 500, y: 850, r: 110 },  // sawmill
    { x: 950, y: 850, r: 110 },  // crateMachine
    { x: 1350, y: 600, r: 110 }, // sellStation
    { x: 1300, y: 200, r: 100 }, // upgrades
    { x: 750, y: 480, r: 110 },  // recruitment
  ];

  // We define 5 major forest groves / clusters
  const groves = [
    { x: 180, y: 520, count: 48, radius: 130 }, // dense western grove
    { x: 580, y: 160, count: 40, radius: 110 }, // north-central grove
    { x: 1200, y: 980, count: 48, radius: 130 }, // south-east grove
    { x: 150, y: 980, count: 40, radius: 110 }, // south-west grove
    { x: 1320, y: 350, count: 36, radius: 100 }, // eastern grove
  ];

  // 1. Generate trees in groves (clustered)
  groves.forEach(grove => {
    for (let i = 0; i < grove.count; i++) {
      const angle = Math.random() * Math.PI * 2;
      const dist = Math.pow(Math.random(), 0.75) * grove.radius; // slightly denser near center
      const tx = Math.floor(grove.x + Math.cos(angle) * dist);
      const ty = Math.floor(grove.y + Math.sin(angle) * dist);

      // Keep within map boundaries
      const boundedX = Math.max(40, Math.min(1460, tx));
      const boundedY = Math.max(40, Math.min(1060, ty));

      const nearStation = exclusionZones.some(zone => {
        const d = Math.sqrt((boundedX - zone.x) ** 2 + (boundedY - zone.y) ** 2);
        return d < zone.r;
      });

      const tooClose = list.some(t => {
        const d = Math.sqrt((boundedX - t.x) ** 2 + (boundedY - t.y) ** 2);
        return d < 32;
      });

      if (!nearStation && !tooClose) {
        list.push({
          id: id++,
          x: boundedX,
          y: boundedY,
          scale: 0.8 + Math.random() * 0.45,
          status: 'normal',
          regrowTimeLeft: 0,
          chopProgress: 0,
        });
      }
    }
  });

  // 2. Add some scattered standalone trees on the rest of the map
  const scatteredCount = 40;
  for (let i = 0; i < scatteredCount; i++) {
    const rx = Math.floor(Math.random() * 1400 + 50);
    const ry = Math.floor(Math.random() * 1000 + 50);

    const nearStation = exclusionZones.some(zone => {
      const d = Math.sqrt((rx - zone.x) ** 2 + (ry - zone.y) ** 2);
      return d < zone.r;
    });

    const tooClose = list.some(t => {
      const d = Math.sqrt((rx - t.x) ** 2 + (ry - t.y) ** 2);
      return d < 32;
    });

    if (!nearStation && !tooClose) {
      list.push({
        id: id++,
        x: rx,
        y: ry,
        scale: 0.75 + Math.random() * 0.4,
        status: 'normal',
        regrowTimeLeft: 0,
        chopProgress: 0,
      });
    }
  }

  return list;
};

const initialDeers = (): Deer[] => [
  { id: 1, x: 300, y: 550, targetX: 300, targetY: 550, health: 2, status: 'normal', respawnTimeLeft: 0, facing: 'left' },
  { id: 2, x: 1100, y: 450, targetX: 1100, targetY: 450, health: 2, status: 'normal', respawnTimeLeft: 0, facing: 'right' },
  { id: 3, x: 600, y: 280, targetX: 600, targetY: 280, health: 2, status: 'normal', respawnTimeLeft: 0, facing: 'left' },
  { id: 4, x: 1200, y: 850, targetX: 1200, targetY: 850, health: 2, status: 'normal', respawnTimeLeft: 0, facing: 'right' },
  { id: 5, x: 700, y: 650, targetX: 700, targetY: 650, health: 2, status: 'normal', respawnTimeLeft: 0, facing: 'left' },
  { id: 6, x: 200, y: 750, targetX: 200, targetY: 750, health: 2, status: 'normal', respawnTimeLeft: 0, facing: 'right' },
  { id: 7, x: 1000, y: 700, targetX: 1000, targetY: 700, health: 2, status: 'normal', respawnTimeLeft: 0, facing: 'left' },
  { id: 8, x: 450, y: 350, targetX: 450, targetY: 350, health: 2, status: 'normal', respawnTimeLeft: 0, facing: 'right' },
  { id: 9, x: 850, y: 550, targetX: 850, targetY: 550, health: 2, status: 'normal', respawnTimeLeft: 0, facing: 'left' },
  { id: 10, x: 1300, y: 150, targetX: 1300, targetY: 150, health: 2, status: 'normal', respawnTimeLeft: 0, facing: 'right' },
  { id: 11, x: 550, y: 950, targetX: 550, targetY: 950, health: 2, status: 'normal', respawnTimeLeft: 0, facing: 'left' },
  { id: 12, x: 1400, y: 450, targetX: 1400, targetY: 450, health: 2, status: 'normal', respawnTimeLeft: 0, facing: 'right' },
  { id: 13, x: 150, y: 350, targetX: 150, targetY: 350, health: 2, status: 'normal', respawnTimeLeft: 0, facing: 'left' },
  { id: 14, x: 900, y: 950, targetX: 900, targetY: 950, health: 2, status: 'normal', respawnTimeLeft: 0, facing: 'right' },
  { id: 15, x: 1150, y: 300, targetX: 1150, targetY: 300, health: 2, status: 'normal', respawnTimeLeft: 0, facing: 'left' },
  { id: 16, x: 380, y: 600, targetX: 380, targetY: 600, health: 2, status: 'normal', respawnTimeLeft: 0, facing: 'right' },
  { id: 17, x: 1100, y: 150, targetX: 1100, targetY: 150, health: 2, status: 'normal', respawnTimeLeft: 0, facing: 'left' },
  { id: 18, x: 750, y: 850, targetX: 750, targetY: 850, health: 2, status: 'normal', respawnTimeLeft: 0, facing: 'right' },
  { id: 19, x: 250, y: 150, targetX: 250, targetY: 150, health: 2, status: 'normal', respawnTimeLeft: 0, facing: 'left' },
  { id: 20, x: 1350, y: 850, targetX: 1350, targetY: 850, health: 2, status: 'normal', respawnTimeLeft: 0, facing: 'right' },
];

const getInitialState = (): GameState => {
  const initialTrees = generateTrees();
  return {
    player: initialPlayer(),
    money: 0,
    sawmill: {
      level: 1,
      woodInput: 0,
      plankOutput: 0,
      progress: 0,
      isProcessing: false,
    },
    crateMachine: {
      unlocked: false,
      level: 1,
      plankInput: 0,
      crateOutput: 0,
      progress: 0,
      isProcessing: false,
    },
    cowPasture: {
      level: 1,
      waterInput: 0,
      milkOutput: 0,
      progress: 0,
      isProcessing: false,
    },
    workers: {
      harvest: 0,
      process: 0,
      sell: 0,
      crate: 0,
      hunter: 0,
      gatherer: 0,
    },
    workerSpeedLevel: 1,
    workerEntities: [],
    trees: initialTrees,
    deers: initialDeers(),
    groundItems: [],
    stats: {
      totalWoodHarvested: 0,
      totalPlanksProduced: 0,
      totalCratesProduced: 0,
      totalMilkProduced: 0,
      totalMeatHarvested: 0,
      totalMoneyEarned: 0,
    },
    activeModal: 'none',
    forestExpanded: false,
    treesStandingCount: initialTrees.length,
  };
};

export const useGameStore = create<FullStore>((set, get) => ({
  ...getInitialState(),

  movePlayer: (dx: number, dy: number) => {
    set((state) => {
      let px = state.player.x + dx;
      let py = state.player.y + dy;

      // Wrap horizontal coordinates (x-axis)
      if (px < 0) {
        px += 1500;
      } else if (px > 1500) {
        px -= 1500;
      }

      // Bound clamping for vertical coordinates (y-axis)
      py = Math.max(15, Math.min(1085, py));

      // Determine facing direction
      let facing = state.player.facing;
      if (dx !== 0 || dy !== 0) {
        if (Math.abs(dx) > Math.abs(dy)) {
          facing = dx > 0 ? 'right' : 'left';
        } else {
          facing = dy > 0 ? 'down' : 'up';
        }
      }

      return {
        player: {
          ...state.player,
          x: px,
          y: py,
          facing,
          isMoving: dx !== 0 || dy !== 0,
        },
      };
    });
  },

  setPlayerMoving: (isMoving: boolean) => {
    set((state) => ({
      player: { ...state.player, isMoving },
    }));
  },

  setPlayerInteracting: (isInteracting: boolean) => {
    set((state) => ({
      player: { ...state.player, isInteracting },
    }));
  },

  setPlayerFacing: (facing: Direction) => {
    set((state) => ({
      player: { ...state.player, facing },
    }));
  },

  setPlayerClickTarget: (x: number, y: number) => {
    set((state) => ({
      player: {
        ...state.player,
        clickTarget: { x, y },
      },
    }));
  },

  clearPlayerClickTarget: () => {
    set((state) => ({
      player: {
        ...state.player,
        clickTarget: null,
      },
    }));
  },

  setPlayerJoystickVector: (vx: number, vy: number) => {
    set((state) => ({
      player: {
        ...state.player,
        joystickVector: { x: vx, y: vy },
      },
    }));
  },

  clearPlayerJoystickVector: () => {
    set((state) => ({
      player: {
        ...state.player,
        joystickVector: null,
      },
    }));
  },

  harvestWood: () => {
    set((state) => {
      const capacity = getBackpackCapacity(state.player.backpackLevel);
      if (state.player.backpack.wood < capacity) {
        return {
          player: {
            ...state.player,
            backpack: {
              ...state.player.backpack,
              wood: state.player.backpack.wood + 1,
            },
            isInteracting: true,
          },
          stats: {
            ...state.stats,
            totalWoodHarvested: state.stats.totalWoodHarvested + 1,
          },
        };
      }
      return {};
    });
  },

  depositWoodToSawmill: () => {
    set((state) => {
      const woodCarried = state.player.backpack.wood;
      if (woodCarried > 0) {
        return {
          player: {
            ...state.player,
            backpack: {
              ...state.player.backpack,
              wood: woodCarried - 1,
            },
          },
          sawmill: {
            ...state.sawmill,
            woodInput: state.sawmill.woodInput + 1,
          },
        };
      }
      return {};
    });
  },

  collectPlanksFromSawmill: () => {
    set((state) => {
      const planksAvailable = state.sawmill.plankOutput;
      if (planksAvailable > 0) {
        const capacity = getBackpackCapacity(state.player.backpackLevel);
        const planksCarried = state.player.backpack.planks;
        const roomLeft = capacity - planksCarried;

        if (roomLeft > 0) {
          const collectAmount = Math.min(planksAvailable, roomLeft);
          return {
            player: {
              ...state.player,
              backpack: {
                ...state.player.backpack,
                planks: planksCarried + collectAmount,
              },
            },
            sawmill: {
              ...state.sawmill,
              plankOutput: planksAvailable - collectAmount,
            },
          };
        }
      }
      return {};
    });
  },

  depositPlanksToCrateMachine: () => {
    set((state) => {
      if (!state.crateMachine.unlocked) return {};
      const planksCarried = state.player.backpack.planks;
      if (planksCarried > 0) {
        return {
          player: {
            ...state.player,
            backpack: {
              ...state.player.backpack,
              planks: planksCarried - 1,
            },
          },
          crateMachine: {
            ...state.crateMachine,
            plankInput: state.crateMachine.plankInput + 1,
          },
        };
      }
      return {};
    });
  },

  collectCratesFromCrateMachine: () => {
    set((state) => {
      if (!state.crateMachine.unlocked) return {};
      const cratesAvailable = state.crateMachine.crateOutput;
      if (cratesAvailable > 0) {
        const capacity = getBackpackCapacity(state.player.backpackLevel);
        const cratesCarried = state.player.backpack.crates;
        const roomLeft = capacity - cratesCarried;

        if (roomLeft > 0) {
          const collectAmount = Math.min(cratesAvailable, roomLeft);
          return {
            player: {
              ...state.player,
              backpack: {
                ...state.player.backpack,
                crates: cratesCarried + collectAmount,
              },
            },
            crateMachine: {
              ...state.crateMachine,
              crateOutput: cratesAvailable - collectAmount,
            },
          };
        }
      }
      return {};
    });
  },

  pumpWater: () => {
    set((state) => {
      const capacity = getBackpackCapacity(state.player.backpackLevel);
      const water = state.player.backpack.water;
      if (water < capacity) {
        return {
          player: {
            ...state.player,
            backpack: {
              ...state.player.backpack,
              water: water + 1,
            },
            isInteracting: true,
          },
        };
      }
      return {};
    });
  },

  depositWaterToCow: () => {
    set((state) => {
      const waterCarried = state.player.backpack.water;
      if (waterCarried > 0) {
        return {
          player: {
            ...state.player,
            backpack: {
              ...state.player.backpack,
              water: waterCarried - 1,
            },
          },
          cowPasture: {
            ...state.cowPasture,
            waterInput: state.cowPasture.waterInput + 1,
          },
        };
      }
      return {};
    });
  },

  collectMilkFromCow: () => {
    set((state) => {
      const milkAvailable = state.cowPasture.milkOutput;
      if (milkAvailable > 0) {
        const capacity = getBackpackCapacity(state.player.backpackLevel);
        const milkCarried = state.player.backpack.milk;
        const roomLeft = capacity - milkCarried;

        if (roomLeft > 0) {
          const collectAmount = Math.min(milkAvailable, roomLeft);
          return {
            player: {
              ...state.player,
              backpack: {
                ...state.player.backpack,
                milk: milkCarried + collectAmount,
              },
            },
            cowPasture: {
              ...state.cowPasture,
              milkOutput: milkAvailable - collectAmount,
            },
          };
        }
      }
      return {};
    });
  },

  huntDeer: () => {
    set((state) => {
      const capacity = getBackpackCapacity(state.player.backpackLevel);
      const meatCarried = state.player.backpack.meat;
      if (meatCarried < capacity) {
        return {
          player: {
            ...state.player,
            backpack: {
              ...state.player.backpack,
              meat: meatCarried + 1,
            },
            isInteracting: true,
          },
          stats: {
            ...state.stats,
            totalMeatHarvested: state.stats.totalMeatHarvested + 1,
          },
        };
      }
      return {};
    });
  },

  sellItems: () => {
    set((state) => {
      const planks = state.player.backpack.planks;
      const crates = state.player.backpack.crates;
      const milk = state.player.backpack.milk;
      const meat = state.player.backpack.meat;

      if (planks > 0 || crates > 0 || milk > 0 || meat > 0) {
        const plankEarnings = planks * BALANCE.plankSellPrice;
        const crateEarnings = crates * BALANCE.crateSellPrice;
        const milkEarnings = milk * 30; // $30 per Milk
        const meatEarnings = meat * 45; // $45 per Meat
        const totalEarnings = plankEarnings + crateEarnings + milkEarnings + meatEarnings;

        return {
          player: {
            ...state.player,
            backpack: {
              ...state.player.backpack,
              planks: 0,
              crates: 0,
              milk: 0,
              meat: 0,
            },
          },
          money: state.money + totalEarnings,
          stats: {
            ...state.stats,
            totalMoneyEarned: state.stats.totalMoneyEarned + totalEarnings,
          },
        };
      }
      return {};
    });
  },

  buyBackpackUpgrade: () => {
    const cost = getBackpackUpgradeCost(get().player.backpackLevel);
    if (get().money >= cost) {
      set((state) => ({
        money: state.money - cost,
        player: {
          ...state.player,
          backpackLevel: state.player.backpackLevel + 1,
        },
      }));
    }
  },

  buyMachineUpgrade: () => {
    const cost = getSawmillUpgradeCost(get().sawmill.level);
    if (get().money >= cost) {
      set((state) => ({
        money: state.money - cost,
        sawmill: {
          ...state.sawmill,
          level: state.sawmill.level + 1,
        },
      }));
    }
  },

  unlockCrateMachine: () => {
    const cost = BALANCE.crateUnlockCost;
    if (!get().crateMachine.unlocked && get().money >= cost) {
      set((state) => ({
        money: state.money - cost,
        crateMachine: {
          ...state.crateMachine,
          unlocked: true,
        },
      }));
    }
  },

  buyForestExpansion: () => {
    const cost = 1000;
    if (!get().forestExpanded && get().money >= cost) {
      set((state) => ({
        money: state.money - cost,
        forestExpanded: true,
      }));
    }
  },

  buyToolsUpgrade: () => {
    const level = get().player.toolsLevel;
    const costs = [0, 250, 800, 2500]; // level 2 costs 250, level 3 costs 800, level 4 costs 2500
    if (level < 4) {
      const cost = costs[level];
      if (get().money >= cost) {
        set((state) => ({
          money: state.money - cost,
          player: {
            ...state.player,
            toolsLevel: state.player.toolsLevel + 1,
          },
        }));
      }
    }
  },

  hireWorker: (type: 'harvest' | 'process' | 'sell' | 'crate' | 'hunter' | 'gatherer') => {
    const cost = BALANCE.workerCosts[type];
    if (get().money >= cost) {
      set((state) => {
        const spawnX = 750;
        const spawnY = 480;
        let targetX = 750;
        let targetY = 480;

        if (type === 'harvest') {
          targetX = 150; targetY = 200;
        } else if (type === 'process') {
          targetX = 560; targetY = 850;
        } else if (type === 'sell') {
          targetX = 560; targetY = 850;
        } else if (type === 'crate') {
          targetX = 1010; targetY = 850;
        } else if (type === 'hunter') {
          targetX = 1350; targetY = 600;
        } else if (type === 'gatherer') {
          targetX = 750; targetY = 480;
        }

        const newWorker: Worker = {
          id: `${type}_${Date.now()}_${Math.random().toString(36).substr(2, 4)}`,
          type,
          x: spawnX,
          y: spawnY,
          targetX,
          targetY,
          facing: 'down',
          isMoving: false,
          carryAmount: 0,
          carryType: 'none',
          state: 'fetching',
        };

        return {
          money: state.money - cost,
          workers: {
            ...state.workers,
            [type]: state.workers[type] + 1,
          },
          workerEntities: [...state.workerEntities, newWorker],
        };
      });
    }
  },

  buyCrateMachineUpgrade: () => {
    const level = get().crateMachine.level;
    if (get().crateMachine.unlocked) {
      const cost = getCrateMachineUpgradeCost(level);
      if (get().money >= cost) {
        set((state) => ({
          money: state.money - cost,
          crateMachine: {
            ...state.crateMachine,
            level: state.crateMachine.level + 1,
          },
        }));
      }
    }
  },

  buyCowPastureUpgrade: () => {
    const level = get().cowPasture.level;
    const cost = getCowPastureUpgradeCost(level);
    if (get().money >= cost) {
      set((state) => ({
        money: state.money - cost,
        cowPasture: {
          ...state.cowPasture,
          level: state.cowPasture.level + 1,
        },
      }));
    }
  },

  buyWorkerSpeedUpgrade: () => {
    const level = get().workerSpeedLevel;
    const maxLevel = 5;
    if (level >= maxLevel) return;
    
    const cost = Math.round(BALANCE.workers.speedUpgradeBaseCost * Math.pow(BALANCE.workers.speedUpgradeGrowth, level - 1));
    if (get().money >= cost) {
      set((state) => ({
        money: state.money - cost,
        workerSpeedLevel: state.workerSpeedLevel + 1,
      }));
    }
  },

  setTreesStandingCount: (count: number) => {
    if (get().treesStandingCount !== count) {
      set({ treesStandingCount: count });
    }
  },

  setActiveModal: (modal: 'none' | 'instructions' | 'upgrades' | 'recruitment' | 'stats') => {
    set({ activeModal: modal });
  },

  tick: () => {
    // 1. Process Worker Automation Movement and resource deposits
    const workerUpdates = updateWorkers(get() as GameState);
    set(workerUpdates);

    // 2. Tree Status Progress/Regrowth Tick
    set((state) => {
      const updatedTrees = state.trees.map(t => {
        if (t.status === 'falling') {
          return { ...t, status: 'stump' as const, regrowTimeLeft: 55 }; // 55 ticks to regrow (~14 seconds)
        }
        if (t.status === 'stump') {
          const nextTime = t.regrowTimeLeft - 1;
          if (nextTime <= 0) {
            return { ...t, status: 'normal' as const, chopProgress: 0, regrowTimeLeft: 0 };
          }
          return { ...t, regrowTimeLeft: nextTime };
        }
        return t;
      });
      const standing = updatedTrees.filter(t => t.status === 'normal' || t.status === 'shake').length;
      return { trees: updatedTrees, treesStandingCount: standing };
    });

    // 3. Deer Wander AI & Respawn Tick
    set((state) => {
      const updatedDeers = state.deers.map(d => {
        if (d.status === 'dead') {
          const nextTime = d.respawnTimeLeft - 1;
          if (nextTime <= 0) {
            // Respawn at a random map location
            const rx = 100 + Math.random() * 1300;
            const ry = 100 + Math.random() * 900;
            return {
              ...d,
              status: 'normal' as const,
              health: 2,
              x: rx,
              y: ry,
              targetX: rx,
              targetY: ry,
              respawnTimeLeft: 0,
            };
          }
          return { ...d, respawnTimeLeft: nextTime };
        }

        // Living deer movement AI
        let dx = d.targetX - d.x;
        let dy = d.targetY - d.y;
        let dist = Math.sqrt(dx * dx + dy * dy);
        let px = d.x;
        let py = d.y;
        let facing = d.facing;

        if (dist > 4) {
          const moveSpeed = 3.5; // slow wander speed
          px += (dx / dist) * moveSpeed;
          py += (dy / dist) * moveSpeed;
          facing = dx > 0 ? 'right' : 'left';
        } else {
          // Arrived or standing. 5% chance to pick a new random target nearby
          if (Math.random() < 0.05) {
            const wanderRange = 250;
            const tx = clamp(d.x + (Math.random() - 0.5) * wanderRange, 100, 1400);
            const ty = clamp(d.y + (Math.random() - 0.5) * wanderRange, 100, 1000);
            return { ...d, targetX: tx, targetY: ty, facing };
          }
        }

        return {
          ...d,
          x: px,
          y: py,
          facing,
        };
      });

      return { deers: updatedDeers };
    });

    // 4. Sawmill Progress Calculations
    set((state) => {
      const sawmillTimeMs = getSawmillProcessingTimeMs(state.sawmill.level);
      const progressPerTick = (BALANCE.tickMs / sawmillTimeMs) * 100;
      
      const updatedSawmill = { ...state.sawmill };

      if (updatedSawmill.woodInput >= 2 && !updatedSawmill.isProcessing) {
        updatedSawmill.woodInput -= 2;
        updatedSawmill.isProcessing = true;
        updatedSawmill.progress = 0;
      }

      let plankOutputDelta = 0;
      if (updatedSawmill.isProcessing) {
        updatedSawmill.progress += progressPerTick;
        if (updatedSawmill.progress >= 100) {
          updatedSawmill.progress = 0;
          updatedSawmill.isProcessing = false;
          updatedSawmill.plankOutput += 1;
          plankOutputDelta = 1;
        }
      }

      return {
        sawmill: updatedSawmill,
        stats: {
          ...state.stats,
          totalPlanksProduced: state.stats.totalPlanksProduced + plankOutputDelta,
        },
      };
    });

    // 5. Crate Machine Progress Calculations
    set((state) => {
      if (!state.crateMachine.unlocked) return {};

      const crateTimeMs = getCrateMachineProcessingTimeMs(state.crateMachine.level);
      const progressPerTick = (BALANCE.tickMs / crateTimeMs) * 100;
      
      const updatedCrateMachine = { ...state.crateMachine };

      if (updatedCrateMachine.plankInput >= 1 && !updatedCrateMachine.isProcessing) {
        updatedCrateMachine.plankInput -= 1;
        updatedCrateMachine.isProcessing = true;
        updatedCrateMachine.progress = 0;
      }

      let crateOutputDelta = 0;
      if (updatedCrateMachine.isProcessing) {
        updatedCrateMachine.progress += progressPerTick;
        if (updatedCrateMachine.progress >= 100) {
          updatedCrateMachine.progress = 0;
          updatedCrateMachine.isProcessing = false;
          updatedCrateMachine.crateOutput += 1;
          crateOutputDelta = 1;
        }
      }

      return {
        crateMachine: updatedCrateMachine,
        stats: {
          ...state.stats,
          totalCratesProduced: state.stats.totalCratesProduced + crateOutputDelta,
        },
      };
    });

    // 6. Cow Pasture Progress Calculations
    set((state) => {
      const feedTimeMs = getCowPastureProcessingTimeMs(state.cowPasture.level);
      const progressPerTick = (BALANCE.tickMs / feedTimeMs) * 100;
      
      const updatedCowPasture = { ...state.cowPasture };

      if (updatedCowPasture.waterInput >= 1 && !updatedCowPasture.isProcessing) {
        updatedCowPasture.waterInput -= 1;
        updatedCowPasture.isProcessing = true;
        updatedCowPasture.progress = 0;
      }

      let milkOutputDelta = 0;
      if (updatedCowPasture.isProcessing) {
        updatedCowPasture.progress += progressPerTick;
        if (updatedCowPasture.progress >= 100) {
          updatedCowPasture.progress = 0;
          updatedCowPasture.isProcessing = false;
          updatedCowPasture.milkOutput += 1;
          milkOutputDelta = 1;
        }
      }

      return {
        cowPasture: updatedCowPasture,
        stats: {
          ...state.stats,
          totalMilkProduced: state.stats.totalMilkProduced + milkOutputDelta,
        },
      };
    });

    // 7. Player Auto-Interactions based on proximity to entities & stations
    const player = get().player;
    let isInteractingAny = false;

    // A. Chop nearby trees (can chop any tree on map)
    set((state) => {
      let treeChopped = false;
      const toolsLevel = state.player.toolsLevel || 1;
      const requiredHits = toolsLevel >= 2 ? 1 : 2; // 2 hits base, 1 hit if tools level >= 2

      const updatedTrees = state.trees.map(t => {
        if (treeChopped) return t; // Only chop one tree at a time
        if (t.status === 'normal' || t.status === 'shake') {
          const dist = Math.sqrt((player.x - t.x) ** 2 + (player.y - t.y) ** 2);
          if (dist < 45) {
            treeChopped = true;
            isInteractingAny = true;
            
            // Increment chop progress
            const nextChop = t.chopProgress + 1;
            if (nextChop >= requiredHits) {
              return {
                ...t,
                status: 'falling' as const,
                fallAngle: Math.random() * 360,
                chopProgress: 0,
              };
            } else {
              return {
                ...t,
                status: 'shake' as const,
                chopProgress: nextChop,
              };
            }
          }
        }
        if (t.status === 'shake') {
          const dist = Math.sqrt((player.x - t.x) ** 2 + (player.y - t.y) ** 2);
          if (dist >= 45) {
            return { ...t, status: 'normal' as const, chopProgress: 0 };
          }
        }
        return t;
      });

      if (treeChopped) {
        const newlyFallen = updatedTrees.some((t, idx) => t.status === 'falling' && state.trees[idx].status !== 'falling');
        let backpack = { ...state.player.backpack };
        let stats = { ...state.stats };
        let groundItems = [...state.groundItems];
        
        if (newlyFallen) {
          const capacity = getBackpackCapacity(state.player.backpackLevel);
          const gatherAmount = toolsLevel;
          const currentWood = backpack.wood;
          const fits = Math.min(capacity - currentWood, gatherAmount);
          
          if (fits > 0) {
            backpack.wood += fits;
            stats.totalWoodHarvested += fits;
          }
          
          const drops = gatherAmount - fits;
          if (drops > 0) {
            groundItems.push({
              id: `wood-${Date.now()}-${Math.random().toString(36).substring(2, 5)}`,
              type: 'wood' as const,
              x: player.x + (Math.random() - 0.5) * 20,
              y: player.y + (Math.random() - 0.5) * 20,
              amount: drops,
            });
          }
        }
        
        return {
          trees: updatedTrees,
          player: { ...state.player, backpack, isInteracting: true },
          groundItems,
          stats,
        };
      }
      return {};
    });

    // B. Hunt nearby deers
    set((state) => {
      let deerHunted = false;
      const toolsLevel = state.player.toolsLevel || 1;
      const dmg = toolsLevel >= 2 ? 2 : 1; // 2 dmg if upgraded tools, kills in 1 hit!

      const updatedDeers = state.deers.map(d => {
        if (deerHunted) return d;
        if (d.status === 'normal' || d.status === 'shake') {
          const dist = Math.sqrt((player.x - d.x) ** 2 + (player.y - d.y) ** 2);
          if (dist < 45) {
            deerHunted = true;
            isInteractingAny = true;
            
            const nextHealth = d.health - dmg;
            if (nextHealth <= 0) {
              return {
                ...d,
                status: 'dead' as const,
                health: 0,
                respawnTimeLeft: 80, // ~20 seconds to respawn
              };
            } else {
              return {
                ...d,
                status: 'shake' as const,
                health: nextHealth,
              };
            }
          }
        }
        if (d.status === 'shake') {
          const dist = Math.sqrt((player.x - d.x) ** 2 + (player.y - d.y) ** 2);
          if (dist >= 45) {
            return { ...d, status: 'normal' as const };
          }
        }
        return d;
      });

      if (deerHunted) {
        const newlyDead = updatedDeers.some((d, idx) => d.status === 'dead' && state.deers[idx].status !== 'dead');
        let backpack = { ...state.player.backpack };
        let stats = { ...state.stats };
        let groundItems = [...state.groundItems];

        if (newlyDead) {
          const capacity = getBackpackCapacity(state.player.backpackLevel);
          const gatherAmount = toolsLevel;
          const currentMeat = backpack.meat;
          const fits = Math.min(capacity - currentMeat, gatherAmount);

          if (fits > 0) {
            backpack.meat += fits;
            stats.totalMeatHarvested += fits;
          }

          const drops = gatherAmount - fits;
          if (drops > 0) {
            groundItems.push({
              id: `meat-${Date.now()}-${Math.random().toString(36).substring(2, 5)}`,
              type: 'meat' as const,
              x: player.x + (Math.random() - 0.5) * 20,
              y: player.y + (Math.random() - 0.5) * 20,
              amount: drops,
            });
          }
        }

        return {
          deers: updatedDeers,
          player: { ...state.player, backpack, isInteracting: true },
          groundItems,
          stats,
        };
      }
      return {};
    });

    // H. Auto-pickup nearby ground items
    set((state) => {
      if (state.groundItems.length === 0) return {};
      const capacity = getBackpackCapacity(state.player.backpackLevel);
      let backpack = { ...state.player.backpack };
      let groundItems = [...state.groundItems];
      let changed = false;

      groundItems = groundItems.filter((item) => {
        const dist = Math.sqrt((player.x - item.x) ** 2 + (player.y - item.y) ** 2);
        if (dist < 40) {
          const currentAmount = backpack[item.type];
          const room = capacity - currentAmount;
          if (room > 0) {
            const takeAmount = Math.min(room, item.amount);
            backpack[item.type] += takeAmount;
            changed = true;

            if (takeAmount < item.amount) {
              item.amount -= takeAmount;
              return true; // keep on ground with reduced amount
            }
            return false; // fully picked up, remove from ground
          }
        }
        return true;
      });

      if (changed) {
        return {
          player: { ...state.player, backpack },
          groundItems,
        };
      }
      return {};
    });

    // C. Water Well Pump Station: x: 350, y: 250
    const distToWater = getDistance(player.x, player.y, 350, 250);
    if (distToWater < 55) {
      get().pumpWater();
      isInteractingAny = true;
    }

    // D. Cow Pasture Station: x: 950, y: 220
    const distToCowDeposit = getDistance(player.x, player.y, 900, 220);
    const distToCowCollect = getDistance(player.x, player.y, 1000, 220);
    if (distToCowDeposit < 55) {
      get().depositWaterToCow();
      isInteractingAny = true;
    }
    if (distToCowCollect < 55) {
      get().collectMilkFromCow();
      isInteractingAny = true;
    }

    // E. Sawmill Station: x: 500, y: 850
    const distToSawmillInput = getDistance(player.x, player.y, 440, 850);
    const distToSawmillOutput = getDistance(player.x, player.y, 560, 850);
    if (distToSawmillInput < 55) {
      get().depositWoodToSawmill();
      isInteractingAny = true;
    }
    if (distToSawmillOutput < 55) {
      get().collectPlanksFromSawmill();
      isInteractingAny = true;
    }

    // F. Crate Machine Station: x: 950, y: 850
    const distToCrateInput = getDistance(player.x, player.y, 890, 850);
    const distToCrateOutput = getDistance(player.x, player.y, 1010, 850);
    if (distToCrateInput < 55) {
      get().depositPlanksToCrateMachine();
      isInteractingAny = true;
    }
    if (distToCrateOutput < 55) {
      get().collectCratesFromCrateMachine();
      isInteractingAny = true;
    }

    // G. Sell Station: x: 1350, y: 600
    const distToSell = getDistance(player.x, player.y, 1350, 600);
    if (distToSell < 65) {
      get().sellItems();
      isInteractingAny = true;
    }

    if (!isInteractingAny && player.isInteracting) {
      set((state) => ({
        player: { ...state.player, isInteracting: false }
      }));
    }
  },

  resetGame: () => {
    set(getInitialState());
  },
}));
