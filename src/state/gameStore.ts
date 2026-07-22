import { create } from 'zustand';
import { GameState, Player, Worker, Tree, Deer, AppleBush, PlayerOutfit, Backpack } from '../types/game';
import { Direction } from '../types/sprite';
import { BALANCE } from '../config/balance';
import { ITEMS } from '../config/items';
import { getBackpackCapacity, getBackpackUpgradeCost, getSawmillProcessingTimeMs, getSawmillUpgradeCost, getCrateMachineProcessingTimeMs, getCrateMachineUpgradeCost, getCowPastureProcessingTimeMs, getCowPastureUpgradeCost, getJamFactoryProcessingTimeMs, getJamFactoryUpgradeCost, getProgressPerTick, getUpgradeCost } from '../engine/economy';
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
  unlockJamFactory: () => void;
  buyForestExpansion: () => void;
  hireWorker: (type: 'harvest' | 'process' | 'sell' | 'crate' | 'hunter' | 'gatherer') => void;
  setTreesStandingCount: (count: number) => void;
  buyCrateMachineUpgrade: () => void;
  buyCowPastureUpgrade: () => void;
  buyJamFactoryUpgrade: () => void;
  buyWorkerSpeedUpgrade: () => void;
  updateOutfit: (outfit: Partial<PlayerOutfit>) => void;
  
  setActiveModal: (modal: 'none' | 'instructions' | 'upgrades' | 'recruitment' | 'stats' | 'outfit' | 'dressingRoom') => void;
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
  actionType: 'none',
  backpack: {
    wood: 0,
    planks: 0,
    crates: 0,
    water: 0,
    milk: 0,
    meat: 0,
    apple: 0,
    honey: 0,
    jam: 0,
    honeyJam: 0,
  },
  backpackLevel: 1,
  toolsLevel: 1,
  outfit: {
    shirtColor: '#dc2626',
    overallsColor: '#1e3a8a',
    hatColor: '#451a03',
    skinColor: '#fed7aa',
  },
  clickTarget: null,
  joystickVector: null,
});

const generateAppleBushes = (): AppleBush[] => [
  { id: 1, x: 250, y: 380, type: 'apple', hasFruit: true, regrowTimeLeft: 0 },
  { id: 2, x: 300, y: 440, type: 'apple', hasFruit: true, regrowTimeLeft: 0 },
  { id: 3, x: 220, y: 480, type: 'apple', hasFruit: true, regrowTimeLeft: 0 },
  { id: 4, x: 1100, y: 650, type: 'apple', hasFruit: true, regrowTimeLeft: 0 },
  { id: 5, x: 1150, y: 720, type: 'apple', hasFruit: true, regrowTimeLeft: 0 },
  { id: 6, x: 1250, y: 420, type: 'apple', hasFruit: true, regrowTimeLeft: 0 },
];

const generateTrees = (): Tree[] => {
  const list: Tree[] = [];
  let id = 1;
  const exclusionZones = [
    { x: 150, y: 200, r: 100 },  // dressingRoom
    { x: 150, y: 550, r: 100 },  // jamFactory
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
    { x: 180, y: 520, count: 48, radius: 130 },
    { x: 580, y: 160, count: 40, radius: 110 },
    { x: 1200, y: 980, count: 48, radius: 130 },
    { x: 150, y: 980, count: 40, radius: 110 },
    { x: 1320, y: 350, count: 36, radius: 100 },
  ];

  groves.forEach(grove => {
    for (let i = 0; i < grove.count; i++) {
      const angle = Math.random() * Math.PI * 2;
      const dist = Math.pow(Math.random(), 0.75) * grove.radius;
      const tx = Math.floor(grove.x + Math.cos(angle) * dist);
      const ty = Math.floor(grove.y + Math.sin(angle) * dist);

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

  return list;
};

const initialDeers = (): Deer[] => [
  { id: 1, x: 300, y: 550, targetX: 300, targetY: 550, health: 2, status: 'normal', respawnTimeLeft: 0, facing: 'left' },
  { id: 2, x: 1100, y: 450, targetX: 1100, targetY: 450, health: 2, status: 'normal', respawnTimeLeft: 0, facing: 'right' },
  { id: 3, x: 600, y: 280, targetX: 600, targetY: 280, health: 2, status: 'normal', respawnTimeLeft: 0, facing: 'left' },
  { id: 4, x: 1200, y: 850, targetX: 1200, targetY: 850, health: 2, status: 'normal', respawnTimeLeft: 0, facing: 'right' },
  { id: 5, x: 700, y: 650, targetX: 700, targetY: 650, health: 2, status: 'normal', respawnTimeLeft: 0, facing: 'left' },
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
    jamFactory: {
      unlocked: true,
      level: 1,
      appleInput: 0,
      honeyInput: 0,
      jamOutput: 0,
      honeyJamOutput: 0,
      progress: 0,
      isProcessing: false,
    },
    appleBushes: generateAppleBushes(),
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
      totalApplesHarvested: 0,
      totalHoneyHarvested: 0,
      totalJamProduced: 0,
      totalHoneyJamProduced: 0,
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

      // Clamp player position within map bounds (x: 20-1480, y: 20-1080)
      px = Math.max(20, Math.min(1480, px));
      py = Math.max(20, Math.min(1080, py));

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
      let totalEarnings = 0;
      const updatedBackpack = { ...state.player.backpack };

      for (const itemId of Object.keys(ITEMS) as Array<keyof Backpack>) {
        const amount = updatedBackpack[itemId] || 0;
        const sellPrice = ITEMS[itemId].sellPrice;
        if (amount > 0 && sellPrice > 0) {
          totalEarnings += amount * sellPrice;
          updatedBackpack[itemId] = 0;
        }
      }

      if (totalEarnings > 0) {
        return {
          player: {
            ...state.player,
            backpack: updatedBackpack,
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

  unlockJamFactory: () => {
    const cost = 800;
    if (!get().jamFactory.unlocked && get().money >= cost) {
      set((state) => ({
        money: state.money - cost,
        jamFactory: {
          ...state.jamFactory,
          unlocked: true,
        },
      }));
    }
  },

  updateOutfit: (outfit: Partial<PlayerOutfit>) => {
    set((state) => ({
      player: {
        ...state.player,
        outfit: {
          shirtColor: outfit.shirtColor || state.player.outfit?.shirtColor || '#dc2626',
          overallsColor: outfit.overallsColor || state.player.outfit?.overallsColor || '#1e3a8a',
          hatColor: outfit.hatColor || state.player.outfit?.hatColor || '#451a03',
          skinColor: outfit.skinColor || state.player.outfit?.skinColor || '#fed7aa',
        },
      },
    }));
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

  buyJamFactoryUpgrade: () => {
    const level = get().jamFactory.level;
    const cost = getJamFactoryUpgradeCost(level);
    if (get().money >= cost) {
      set((state) => ({
        money: state.money - cost,
        jamFactory: {
          ...state.jamFactory,
          level: state.jamFactory.level + 1,
        },
      }));
    }
  },

  buyWorkerSpeedUpgrade: () => {
    const level = get().workerSpeedLevel;
    const maxLevel = 5;
    if (level >= maxLevel) return;
    
    const cost = getUpgradeCost(level, BALANCE.workers.speedUpgradeBaseCost, BALANCE.workers.speedUpgradeGrowth);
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

  setActiveModal: (modal: 'none' | 'instructions' | 'upgrades' | 'recruitment' | 'stats' | 'outfit' | 'dressingRoom') => {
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
      const progressPerTick = getProgressPerTick(sawmillTimeMs);
      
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
      const progressPerTick = getProgressPerTick(crateTimeMs);
      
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
      const progressPerTick = getProgressPerTick(feedTimeMs);
      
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

    // 6.5 Jam Factory Progress Calculations
    set((state) => {
      if (!state.jamFactory.unlocked) return {};

      const processingTimeMs = getJamFactoryProcessingTimeMs(state.jamFactory.level);
      const progressPerTick = getProgressPerTick(processingTimeMs);
      const updatedJamFactory = { ...state.jamFactory };

      // Recipe 1: Honey Jam (1 Apple + 1 Honey -> 1 Honey Jam 🏺) - High Value Recipe
      if (updatedJamFactory.appleInput >= 1 && updatedJamFactory.honeyInput >= 1 && !updatedJamFactory.isProcessing) {
        updatedJamFactory.appleInput -= 1;
        updatedJamFactory.honeyInput -= 1;
        updatedJamFactory.isProcessing = true;
        updatedJamFactory.progress = 0;
      } 
      // Recipe 2: Standard Apple Jam (2 Apples -> 1 Apple Jam 🫙)
      else if (updatedJamFactory.appleInput >= 2 && !updatedJamFactory.isProcessing) {
        updatedJamFactory.appleInput -= 2;
        updatedJamFactory.isProcessing = true;
        updatedJamFactory.progress = 0;
      }

      let jamOutputDelta = 0;
      let honeyJamOutputDelta = 0;
      if (updatedJamFactory.isProcessing) {
        updatedJamFactory.progress += progressPerTick;
        if (updatedJamFactory.progress >= 100) {
          updatedJamFactory.progress = 0;
          updatedJamFactory.isProcessing = false;
          
          if (state.jamFactory.honeyInput > 0 || updatedJamFactory.honeyInput > 0) {
            updatedJamFactory.honeyJamOutput += 1;
            honeyJamOutputDelta = 1;
          } else {
            updatedJamFactory.jamOutput += 1;
            jamOutputDelta = 1;
          }
        }
      }

      return {
        jamFactory: updatedJamFactory,
        stats: {
          ...state.stats,
          totalJamProduced: state.stats.totalJamProduced + jamOutputDelta,
          totalHoneyJamProduced: state.stats.totalHoneyJamProduced + honeyJamOutputDelta,
        },
      };
    });

    // 7. Player Auto-Interactions based on proximity to entities & stations
    const player = get().player;
    let isInteractingAny = false;
    let currentActionType: 'harvesting' | 'hunting' | 'gathering' | 'picking' | 'none' = 'none';

    // A. Chop nearby trees (can chop any tree on map)
    set((state) => {
      let treeChopped = false;
      const toolsLevel = state.player.toolsLevel || 1;
      const requiredHits = toolsLevel >= 2 ? 1 : 2;

      const updatedTrees = state.trees.map(t => {
        if (treeChopped) return t;
        if (t.status === 'normal' || t.status === 'shake') {
          const dist = Math.sqrt((player.x - t.x) ** 2 + (player.y - t.y) ** 2);
          if (dist < 45) {
            treeChopped = true;
            isInteractingAny = true;
            currentActionType = 'harvesting';
            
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
          player: { ...state.player, backpack, isInteracting: true, actionType: 'harvesting' },
          groundItems,
          stats,
        };
      }
      return {};
    });

    // B. Pick Apple Bushes & Honey Drop Chance
    set((state) => {
      let bushPicked = false;
      const capacity = getBackpackCapacity(state.player.backpackLevel);

      const updatedBushes = state.appleBushes.map(b => {
        if (b.hasFruit) {
          const dist = Math.sqrt((player.x - b.x) ** 2 + (player.y - b.y) ** 2);
          if (dist < 45 && !bushPicked) {
            bushPicked = true;
            isInteractingAny = true;
            currentActionType = 'picking';
            return { ...b, hasFruit: false, regrowTimeLeft: 40 }; // ~10 seconds regrow
          }
        } else {
          const nextTime = b.regrowTimeLeft - 1;
          if (nextTime <= 0) {
            return { ...b, hasFruit: true, regrowTimeLeft: 0 };
          }
          return { ...b, regrowTimeLeft: nextTime };
        }
        return b;
      });

      if (bushPicked) {
        let backpack = { ...state.player.backpack };
        let stats = { ...state.stats };
        let groundItems = [...state.groundItems];

        // Add Apple
        if (backpack.apple < capacity) {
          backpack.apple += 1;
          stats.totalApplesHarvested += 1;
        } else {
          groundItems.push({
            id: `apple-${Date.now()}`,
            type: 'apple',
            x: player.x + (Math.random() - 0.5) * 20,
            y: player.y + (Math.random() - 0.5) * 20,
            amount: 1,
          });
        }

        // 35% chance to drop Rare Honey 🍯
        if (Math.random() < 0.35) {
          if (backpack.honey < capacity) {
            backpack.honey += 1;
            stats.totalHoneyHarvested += 1;
          } else {
            groundItems.push({
              id: `honey-${Date.now()}`,
              type: 'honey',
              x: player.x + (Math.random() - 0.5) * 20,
              y: player.y + (Math.random() - 0.5) * 20,
              amount: 1,
            });
          }
        }

        return {
          appleBushes: updatedBushes,
          player: { ...state.player, backpack, isInteracting: true, actionType: 'picking' },
          groundItems,
          stats,
        };
      }
      return { appleBushes: updatedBushes };
    });

    // C. Hunt nearby deers
    set((state) => {
      let deerHunted = false;
      const toolsLevel = state.player.toolsLevel || 1;
      const dmg = toolsLevel >= 2 ? 2 : 1;

      const updatedDeers = state.deers.map(d => {
        if (deerHunted) return d;
        if (d.status === 'normal' || d.status === 'shake') {
          const dist = Math.sqrt((player.x - d.x) ** 2 + (player.y - d.y) ** 2);
          if (dist < 45) {
            deerHunted = true;
            isInteractingAny = true;
            currentActionType = 'hunting';
            
            const nextHealth = d.health - dmg;
            if (nextHealth <= 0) {
              return {
                ...d,
                status: 'dead' as const,
                health: 0,
                respawnTimeLeft: 80,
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
          player: { ...state.player, backpack, isInteracting: true, actionType: 'hunting' },
          groundItems,
          stats,
        };
      }
      return {};
    });

    // D. Auto-pickup nearby ground items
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
              return true;
            }
            return false;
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

    // Station Proximity Interactions
    const distToWater = getDistance(player.x, player.y, 350, 250);
    if (distToWater < 55) {
      get().pumpWater();
      isInteractingAny = true;
    }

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

    // Jam Factory Station (150, 550) - Proximity Deposit & Collect
    const distToJamStation = getDistance(player.x, player.y, 150, 550);
    if (distToJamStation < 85 && get().jamFactory.unlocked) {
      set((state) => {
        const capacity = getBackpackCapacity(state.player.backpackLevel);
        let backpack = { ...state.player.backpack };
        let jamFactory = { ...state.jamFactory };
        let changed = false;

        // Auto deposit inputs (apples & honey)
        if (backpack.apple > 0) {
          jamFactory.appleInput += backpack.apple;
          backpack.apple = 0;
          changed = true;
        }
        if (backpack.honey > 0) {
          jamFactory.honeyInput += backpack.honey;
          backpack.honey = 0;
          changed = true;
        }

        // Auto collect outputs (jam & honeyJam)
        if (jamFactory.jamOutput > 0 && backpack.jam < capacity) {
          const take = Math.min(capacity - backpack.jam, jamFactory.jamOutput);
          backpack.jam += take;
          jamFactory.jamOutput -= take;
          changed = true;
        }
        if (jamFactory.honeyJamOutput > 0 && backpack.honeyJam < capacity) {
          const take = Math.min(capacity - backpack.honeyJam, jamFactory.honeyJamOutput);
          backpack.honeyJam += take;
          jamFactory.honeyJamOutput -= take;
          changed = true;
        }

        if (changed) {
          return { player: { ...state.player, backpack }, jamFactory };
        }
        return {};
      });
      isInteractingAny = true;
    }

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

    const distToSell = getDistance(player.x, player.y, 1350, 600);
    if (distToSell < 65) {
      get().sellItems();
      isInteractingAny = true;
    }

    if (!isInteractingAny && (player.isInteracting || player.actionType !== 'none')) {
      set((state) => ({
        player: { ...state.player, isInteracting: false, actionType: 'none' }
      }));
    }
  },

  resetGame: () => {
    set(getInitialState());
  },
}));
