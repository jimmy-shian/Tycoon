import { Direction } from './sprite';

export interface Backpack {
  wood: number;
  planks: number;
  crates: number;
  water: number;
  milk: number;
  meat: number;
}

export interface Player {
  x: number;
  y: number;
  facing: Direction;
  isMoving: boolean;
  isInteracting: boolean;
  backpack: Backpack;
  backpackLevel: number;
  toolsLevel: number;
  clickTarget?: { x: number; y: number } | null;
  joystickVector?: { x: number; y: number } | null;
}

export interface SawmillState {
  level: number;
  woodInput: number;
  plankOutput: number;
  progress: number; // 0 to 100
  isProcessing: boolean;
}

export interface CrateMachineState {
  unlocked: boolean;
  level: number;
  plankInput: number;
  crateOutput: number;
  progress: number; // 0 to 100
  isProcessing: boolean;
}

export interface CowPastureState {
  level: number;
  waterInput: number;
  milkOutput: number;
  progress: number; // 0 to 100
  isProcessing: boolean;
}

export interface Worker {
  id: string;
  type: 'harvest' | 'process' | 'sell' | 'crate' | 'hunter' | 'gatherer';
  x: number;
  y: number;
  targetX: number;
  targetY: number;
  facing: Direction;
  isMoving: boolean;
  carryAmount: number;
  carryType: 'wood' | 'plank' | 'crate' | 'meat' | 'water' | 'milk' | 'none';
  state: 'fetching' | 'depositing' | 'working';
}

export interface Tree {
  id: number;
  x: number;
  y: number;
  scale: number;
  status: 'normal' | 'shake' | 'falling' | 'stump';
  regrowTimeLeft: number;
  fallAngle?: number;
  chopProgress: number;
}

export interface Deer {
  id: number;
  x: number;
  y: number;
  targetX: number;
  targetY: number;
  health: number;
  status: 'normal' | 'shake' | 'dead';
  respawnTimeLeft: number;
  facing: 'left' | 'right';
}

export interface GroundItem {
  id: string;
  type: 'wood' | 'meat' | 'plank' | 'crate' | 'water' | 'milk';
  x: number;
  y: number;
  amount: number;
}

export interface GameState {
  player: Player;
  money: number;
  sawmill: SawmillState;
  crateMachine: CrateMachineState;
  cowPasture: CowPastureState;
  workers: {
    harvest: number;
    process: number;
    sell: number;
    crate: number;
    hunter: number;
    gatherer: number;
  };
  workerSpeedLevel: number;
  workerEntities: Worker[];
  trees: Tree[];
  deers: Deer[];
  groundItems: GroundItem[];
  stats: {
    totalWoodHarvested: number;
    totalPlanksProduced: number;
    totalCratesProduced: number;
    totalMilkProduced: number;
    totalMeatHarvested: number;
    totalMoneyEarned: number;
  };
  activeModal: 'none' | 'instructions' | 'upgrades' | 'recruitment' | 'stats';
  forestExpanded: boolean;
  treesStandingCount: number;
}
