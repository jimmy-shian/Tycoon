import { GameState, Worker } from '../types/game';
import { BALANCE } from '../config/balance';
import { ITEMS } from '../config/items';
import { getDistance, getFacingDirection } from '../utils/math';
import { getBackpackCapacity, getWorkerSpeedMultiplier } from './economy';

/**
 * Updates all hired workers on a single tick.
 * Moves workers toward their target positions, handles task execution when they arrive,
 * and manages resource transfers.
 */
export function updateWorkers(state: GameState): Partial<GameState> {
  const updatedWorkers = [...state.workerEntities];
  let moneyDelta = 0;
  let statsMeatHarvestedDelta = 0;
  let statsMoneyEarnedDelta = 0;

  const updatedSawmill = { ...state.sawmill };
  const updatedCrateMachine = { ...state.crateMachine };
  const updatedCowPasture = { ...state.cowPasture };
  let updatedGroundItems = [...state.groundItems];

  const playerCapacity = getBackpackCapacity(state.player.backpackLevel);
  const workerCarryCapacity = playerCapacity; // Workers now have same carry capacity as player
  const baseSpeed = BALANCE.workerMoveSpeed;
  const speedMultiplier = getWorkerSpeedMultiplier(state.workerSpeedLevel);
  const speed = baseSpeed * speedMultiplier;

  for (let i = 0; i < updatedWorkers.length; i++) {
    const worker = { ...updatedWorkers[i] };

    const distToTarget = getDistance(worker.x, worker.y, worker.targetX, worker.targetY);

    if (distToTarget > speed) {
      const ratio = speed / distToTarget;
      worker.x += (worker.targetX - worker.x) * ratio;
      worker.y += (worker.targetY - worker.y) * ratio;
      worker.facing = getFacingDirection(worker.x, worker.y, worker.targetX, worker.targetY);
      worker.isMoving = true;
    } else {
      worker.x = worker.targetX;
      worker.y = worker.targetY;
      worker.isMoving = false;

      if (worker.type === 'harvest') {
        if (worker.state === 'fetching') {
          // Find nearest standing tree on whole map to chop
          const nearestTree = state.trees.find(t => t.status === 'normal' || t.status === 'shake');
          if (nearestTree) {
            worker.targetX = nearestTree.x;
            worker.targetY = nearestTree.y;
            worker.state = 'working';
          } else {
            worker.targetX = 180 + (i % 3) * 30;
            worker.targetY = 200 + (i % 2) * 30;
          }
        } else if (worker.state === 'working') {
          // Lumberjack chops tree on-site: spawns wood ground items!
          const woodDropAmount = playerCapacity;
          updatedGroundItems.push({
            id: `wood_drop_${Date.now()}_${Math.random()}`,
            type: 'wood',
            x: worker.x + (Math.random() * 20 - 10),
            y: worker.y + (Math.random() * 20 - 10),
            amount: woodDropAmount,
          });
          worker.state = 'fetching';
        }
      } else if (worker.type === 'hunter') {
        if (worker.state === 'fetching') {
          // Find alive deer on map
          const nearestDeer = state.deers.find(d => d.status === 'normal' || d.status === 'shake');
          if (nearestDeer) {
            worker.targetX = nearestDeer.x;
            worker.targetY = nearestDeer.y;
            worker.state = 'working';
          } else {
            worker.targetX = 600 + (i % 3) * 40;
            worker.targetY = 400 + (i % 2) * 40;
          }
        } else if (worker.state === 'working') {
          // Hunter hunts deer on-site: spawns meat ground items!
          const meatDropAmount = playerCapacity;
          updatedGroundItems.push({
            id: `meat_drop_${Date.now()}_${Math.random()}`,
            type: 'meat',
            x: worker.x + (Math.random() * 20 - 10),
            y: worker.y + (Math.random() * 20 - 10),
            amount: meatDropAmount,
          });
          statsMeatHarvestedDelta += meatDropAmount;
          worker.state = 'fetching';
        }
      } else if (worker.type === 'picker') {
        if (worker.state === 'fetching') {
          // Find bush with fruit
          const bush = (state.appleBushes || []).find(b => b.hasFruit);
          if (bush) {
            worker.targetX = bush.x;
            worker.targetY = bush.y;
            worker.state = 'working';
          } else {
            worker.targetX = 300 + (i % 3) * 30;
            worker.targetY = 400 + (i % 2) * 30;
          }
        } else if (worker.state === 'working') {
          // Pick fruit and carry directly to jam factory or sell
          worker.carryAmount = playerCapacity;
          worker.carryType = 'apple';
          worker.state = 'depositing';
          if (state.jamFactory.unlocked) {
            worker.targetX = 150;
            worker.targetY = 550;
          } else {
            worker.targetX = 1350;
            worker.targetY = 600;
          }
        } else if (worker.state === 'depositing') {
          if (state.jamFactory.unlocked && worker.targetX === 150) {
            state.jamFactory.appleInput += worker.carryAmount;
          } else {
            moneyDelta += worker.carryAmount * BALANCE.appleSellPrice;
            statsMoneyEarnedDelta += worker.carryAmount * BALANCE.appleSellPrice;
          }
          worker.carryAmount = 0;
          worker.carryType = 'none';
          worker.state = 'fetching';
        }
      } else if (worker.type === 'carrier') {
        if (worker.state === 'fetching') {
          // Transport water to cows, milk to sell, jam to sell
          if (updatedCowPasture.milkOutput > 0) {
            const grab = Math.min(playerCapacity, updatedCowPasture.milkOutput);
            updatedCowPasture.milkOutput -= grab;
            worker.carryAmount = grab;
            worker.carryType = 'milk';
            worker.state = 'depositing';
            worker.targetX = 1350;
            worker.targetY = 600;
          } else if (state.jamFactory.jamOutput > 0) {
            const grab = Math.min(playerCapacity, state.jamFactory.jamOutput);
            state.jamFactory.jamOutput -= grab;
            worker.carryAmount = grab;
            worker.carryType = 'jam';
            worker.state = 'depositing';
            worker.targetX = 1350;
            worker.targetY = 600;
          } else {
            worker.targetX = 950;
            worker.targetY = 220;
          }
        } else if (worker.state === 'depositing') {
          const earnings = worker.carryAmount * (ITEMS[worker.carryType as keyof typeof ITEMS]?.sellPrice || 10);
          moneyDelta += earnings;
          statsMoneyEarnedDelta += earnings;
          worker.carryAmount = 0;
          worker.carryType = 'none';
          worker.state = 'fetching';
        }
      } else if (worker.type === 'process') {
        if (worker.state === 'fetching') {
          if (updatedSawmill.plankOutput > 0) {
            const grab = Math.min(playerCapacity, updatedSawmill.plankOutput);
            updatedSawmill.plankOutput -= grab;
            worker.carryAmount = grab;
            worker.carryType = 'plank';
            worker.state = 'depositing';
            if (updatedCrateMachine.unlocked) {
              worker.targetX = 890;
              worker.targetY = 850;
            } else {
              worker.targetX = 1350;
              worker.targetY = 600;
            }
          } else {
            worker.targetX = 560;
            worker.targetY = 850;
          }
        } else if (worker.state === 'depositing') {
          if (worker.carryType === 'plank') {
            if (updatedCrateMachine.unlocked && worker.targetX === 890) {
              updatedCrateMachine.plankInput += worker.carryAmount;
            } else {
              const earnings = worker.carryAmount * ITEMS.planks.sellPrice;
              moneyDelta += earnings;
              statsMoneyEarnedDelta += earnings;
            }
          }
          worker.carryAmount = 0;
          worker.carryType = 'none';
          worker.state = 'fetching';
          worker.targetX = 560;
          worker.targetY = 850;
        }
      } else if (worker.type === 'sell') {
        if (worker.state === 'fetching') {
          if (updatedSawmill.plankOutput > 0) {
            const grab = Math.min(playerCapacity, updatedSawmill.plankOutput);
            updatedSawmill.plankOutput -= grab;
            worker.carryAmount = grab;
            worker.carryType = 'plank';
            worker.state = 'depositing';
            if (updatedCrateMachine.unlocked) {
              worker.targetX = 890;
              worker.targetY = 850;
            } else {
              worker.targetX = 1350;
              worker.targetY = 600;
            }
          } else {
            worker.targetX = 560;
            worker.targetY = 850;
          }
        } else if (worker.state === 'depositing') {
          if (updatedCrateMachine.unlocked && worker.targetX === 890) {
            updatedCrateMachine.plankInput += worker.carryAmount;
          } else {
            const earnings = worker.carryAmount * ITEMS.planks.sellPrice;
            moneyDelta += earnings;
            statsMoneyEarnedDelta += earnings;
          }
          worker.carryAmount = 0;
          worker.carryType = 'none';
          worker.state = 'fetching';
          worker.targetX = 560;
          worker.targetY = 850;
        }
      } else if (worker.type === 'crate') {
        if (worker.state === 'fetching') {
          if (updatedCrateMachine.crateOutput > 0) {
            const grab = Math.min(playerCapacity, updatedCrateMachine.crateOutput);
            updatedCrateMachine.crateOutput -= grab;
            worker.carryAmount = grab;
            worker.carryType = 'crate';
            worker.state = 'depositing';
            worker.targetX = 1350;
            worker.targetY = 600;
          } else {
            worker.targetX = 1010;
            worker.targetY = 850;
          }
        } else if (worker.state === 'depositing') {
          const earnings = worker.carryAmount * ITEMS.crates.sellPrice;
          moneyDelta += earnings;
          statsMoneyEarnedDelta += earnings;
          worker.carryAmount = 0;
          worker.carryType = 'none';
          worker.state = 'fetching';
          worker.targetX = 1010;
          worker.targetY = 850;
        }
      } else if (worker.type === 'gatherer') {
        if (worker.state === 'fetching') {
          // Track closest ground item dynamically anywhere on the map!
          let nearestItem: typeof updatedGroundItems[0] | null = null;
          let minDistance = Infinity;

          for (const item of updatedGroundItems) {
            const d = getDistance(worker.x, worker.y, item.x, item.y);
            if (d < minDistance) {
              minDistance = d;
              nearestItem = item;
            }
          }
          
          if (nearestItem) {
            worker.targetX = nearestItem.x;
            worker.targetY = nearestItem.y;
            worker.state = 'working';
          } else {
            worker.targetX = 750 + (Math.random() * 100 - 50);
            worker.targetY = 500 + (Math.random() * 100 - 50);
          }
        } else if (worker.state === 'working') {
          const itemAtTarget = updatedGroundItems.find(item => getDistance(worker.x, worker.y, item.x, item.y) < 40);
          if (itemAtTarget) {
            worker.carryAmount = itemAtTarget.amount;
            worker.carryType = itemAtTarget.type;
            worker.state = 'depositing';
            updatedGroundItems = updatedGroundItems.filter(item => item.id !== itemAtTarget.id);

            if (worker.carryType === 'wood') {
              worker.targetX = 440;
              worker.targetY = 850;
            } else if (worker.carryType === 'apple' || worker.carryType === 'honey') {
              worker.targetX = 150;
              worker.targetY = 550;
            } else if (worker.carryType === 'water') {
              worker.targetX = 900;
              worker.targetY = 220;
            } else if (worker.carryType === 'milk') {
              worker.targetX = 1000;
              worker.targetY = 220;
            } else {
              worker.targetX = 1350;
              worker.targetY = 600;
            }
          } else {
            worker.state = 'fetching';
          }
        } else if (worker.state === 'depositing') {
          if (worker.carryType === 'wood') {
            updatedSawmill.woodInput += worker.carryAmount;
          } else if (worker.carryType === 'apple') {
            if (state.jamFactory.unlocked) {
              state.jamFactory.appleInput += worker.carryAmount;
            } else {
              moneyDelta += worker.carryAmount * BALANCE.appleSellPrice;
              statsMoneyEarnedDelta += worker.carryAmount * BALANCE.appleSellPrice;
            }
          } else if (worker.carryType === 'honey') {
            if (state.jamFactory.unlocked) {
              state.jamFactory.honeyInput += worker.carryAmount;
            } else {
              moneyDelta += worker.carryAmount * BALANCE.honeySellPrice;
              statsMoneyEarnedDelta += worker.carryAmount * BALANCE.honeySellPrice;
            }
          } else if (worker.carryType === 'plank') {
            if (updatedCrateMachine.unlocked) {
              updatedCrateMachine.plankInput += worker.carryAmount;
            } else {
              const earnings = worker.carryAmount * ITEMS.planks.sellPrice;
              moneyDelta += earnings;
              statsMoneyEarnedDelta += earnings;
            }
          } else if (worker.carryType === 'crate') {
            const earnings = worker.carryAmount * ITEMS.crates.sellPrice;
            moneyDelta += earnings;
            statsMoneyEarnedDelta += earnings;
          } else if (worker.carryType === 'water') {
            updatedCowPasture.waterInput += worker.carryAmount;
          } else if (worker.carryType === 'milk') {
            const earnings = worker.carryAmount * ITEMS.milk.sellPrice;
            moneyDelta += earnings;
            statsMoneyEarnedDelta += earnings;
          } else if (worker.carryType === 'meat') {
            const earnings = worker.carryAmount * ITEMS.meat.sellPrice;
            moneyDelta += earnings;
            statsMoneyEarnedDelta += earnings;
            statsMeatHarvestedDelta += worker.carryAmount;
          }
          worker.carryAmount = 0;
          worker.carryType = 'none';
          worker.state = 'fetching';
        }
      }
    }

    updatedWorkers[i] = worker;
  }

  return {
    workerEntities: updatedWorkers,
    money: state.money + moneyDelta,
    sawmill: updatedSawmill,
    crateMachine: updatedCrateMachine,
    cowPasture: updatedCowPasture,
    groundItems: updatedGroundItems,
    stats: {
      ...state.stats,
      totalMoneyEarned: state.stats.totalMoneyEarned + statsMoneyEarnedDelta,
      totalMeatHarvested: state.stats.totalMeatHarvested + statsMeatHarvestedDelta,
    },
  };
}
