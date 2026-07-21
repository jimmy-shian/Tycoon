import { GameState, Worker } from '../types/game';
import { BALANCE } from '../config/balance';
import { getDistance, getFacingDirection } from '../utils/math';
import { getBackpackCapacity } from './economy';

function getWorkerSpeedMultiplier(workerSpeedLevel: number): number {
  const base = 1.0;
  const perLevel = 0.5;
  const max = 3.0;
  return Math.min(base + (workerSpeedLevel - 1) * perLevel, max);
}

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
          if (state.treesStandingCount > 0) {
            worker.state = 'working';
          }
        } else if (worker.state === 'working') {
          worker.carryAmount = playerCapacity;
          worker.carryType = 'wood';
          worker.state = 'depositing';
          worker.targetX = 440;
          worker.targetY = 850;
        } else if (worker.state === 'depositing') {
          updatedSawmill.woodInput += worker.carryAmount;
          worker.carryAmount = 0;
          worker.carryType = 'none';
          worker.state = 'fetching';
          worker.targetX = 150;
          worker.targetY = 200;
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
          }
        } else if (worker.state === 'depositing') {
          if (worker.carryType === 'plank') {
            if (updatedCrateMachine.unlocked && worker.targetX === 890) {
              updatedCrateMachine.plankInput += worker.carryAmount;
            } else {
              const earnings = worker.carryAmount * BALANCE.plankSellPrice;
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
            worker.targetX = 1350;
            worker.targetY = 600;
          }
        } else if (worker.state === 'depositing') {
          const earnings = worker.carryAmount * BALANCE.plankSellPrice;
          moneyDelta += earnings;
          statsMoneyEarnedDelta += earnings;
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
          }
        } else if (worker.state === 'depositing') {
          const earnings = worker.carryAmount * BALANCE.crateSellPrice;
          moneyDelta += earnings;
          statsMoneyEarnedDelta += earnings;
          worker.carryAmount = 0;
          worker.carryType = 'none';
          worker.state = 'fetching';
          worker.targetX = 1010;
          worker.targetY = 850;
        }
      } else if (worker.type === 'hunter') {
        if (worker.state === 'fetching') {
          if (state.treesStandingCount > 0) {
            worker.state = 'working';
          }
        } else if (worker.state === 'working') {
          worker.carryAmount = playerCapacity;
          worker.carryType = 'meat';
          worker.state = 'depositing';
          worker.targetX = 1350;
          worker.targetY = 600;
        } else if (worker.state === 'depositing') {
          const earnings = worker.carryAmount * BALANCE.meatSellPrice;
          moneyDelta += earnings;
          statsMoneyEarnedDelta += earnings;
          statsMeatHarvestedDelta += worker.carryAmount;
          worker.carryAmount = 0;
          worker.carryType = 'none';
          worker.state = 'fetching';
          worker.targetX = 150;
          worker.targetY = 200;
        }
      } else if (worker.type === 'gatherer') {
        if (worker.state === 'fetching') {
          const nearbyItem = updatedGroundItems.find(item => {
            const dist = getDistance(worker.x, worker.y, item.x, item.y);
            return dist < 80;
          });
          
          if (nearbyItem) {
            worker.carryAmount = nearbyItem.amount;
            worker.carryType = nearbyItem.type as 'wood' | 'meat' | 'plank' | 'crate' | 'water' | 'milk';
            worker.state = 'depositing';
            updatedGroundItems = updatedGroundItems.filter(item => item.id !== nearbyItem.id);
            
            if (worker.carryType === 'wood') {
              worker.targetX = 440;
              worker.targetY = 850;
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
            worker.targetX = 400 + Math.random() * 600;
            worker.targetY = 300 + Math.random() * 500;
          }
        } else if (worker.state === 'depositing') {
          if (worker.carryType === 'wood') {
            updatedSawmill.woodInput += worker.carryAmount;
          } else if (worker.carryType === 'plank') {
            if (updatedCrateMachine.unlocked) {
              updatedCrateMachine.plankInput += worker.carryAmount;
            } else {
              const earnings = worker.carryAmount * BALANCE.plankSellPrice;
              moneyDelta += earnings;
              statsMoneyEarnedDelta += earnings;
            }
          } else if (worker.carryType === 'crate') {
            const earnings = worker.carryAmount * BALANCE.crateSellPrice;
            moneyDelta += earnings;
            statsMoneyEarnedDelta += earnings;
          } else if (worker.carryType === 'water') {
            updatedCowPasture.waterInput += worker.carryAmount;
          } else if (worker.carryType === 'milk') {
            const earnings = worker.carryAmount * BALANCE.milkSellPrice;
            moneyDelta += earnings;
            statsMoneyEarnedDelta += earnings;
          } else if (worker.carryType === 'meat') {
            const earnings = worker.carryAmount * BALANCE.meatSellPrice;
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
