import { create } from 'zustand';
import {
  FISH_SPECIES,
  BAIT_ITEMS,
  ROD_UPGRADES,
  COOKING_RECIPES,
  getOceanLuck,
  getFisheryLevelInfo
} from '../config/fishingConfig';

export interface ActiveBuff {
  id: string;
  name: string;
  type: 'reelSpeed' | 'rareChance' | 'goldMultiplier';
  value: number;
  expiresAt: number;
}

export interface FloatingNotice {
  id: string;
  text: string;
  color: string;
  createdAt: number;
}

export interface GameState {
  gold: number;
  totalMoneyEarned: number;
  totalTimePlayedSec: number;

  inventory: { [itemId: string]: number };
  unlockedFish: string[];
  unlockedBaits: string[];
  currentBaitId: string;
  currentRodId: string;
  autoFisherLevel: number;
  
  // Fishing Minigame State
  fishingState: 'idle' | 'casting' | 'waiting' | 'biting' | 'reeling';
  biteTimer: number;
  reelProgress: number;
  targetFishId: string | null;

  // Boat Position (for camera/movement sync)
  boatPos: { x: number; z: number };

  // Active Buffs & UI
  activeBuffs: ActiveBuff[];
  floatingNotices: FloatingNotice[];
  activeModal: 'shop' | 'kitchen' | 'market' | 'encyclopedia' | null;

  // Actions
  castRod: (targetX?: number, targetZ?: number) => void;
  reelIn: () => void;
  cancelFishing: () => void;
  setBoatPos: (x: number, z: number) => void;
  sellItem: (itemId: string, count?: number) => void;
  sellAll: () => void;
  cookRecipe: (recipeId: string) => boolean;
  unlockFishSpecies: (fishId: string) => boolean;
  selectBait: (baitId: string) => void;
  upgradeRod: (rodId: string) => boolean;
  upgradeAutoFisher: () => boolean;
  setActiveModal: (modal: 'shop' | 'kitchen' | 'market' | 'encyclopedia' | null) => void;
  tickGameLoop: (deltaSec: number) => void;
  addNotice: (text: string, color?: string) => void;
  clearSave: () => void;
}

const SAVE_KEY = 'ocean_fishery_save_v1';
let lastSaveTimestamp = 0;

const generateId = (): string => {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return crypto.randomUUID();
  }
  return `${Date.now()}-${Math.random().toString(36).slice(2, 9)}`;
};

const getInitialState = () => {
  const defaultState = {
    gold: 150,
    totalMoneyEarned: 0,
    totalTimePlayedSec: 0,
    boatPos: { x: 0, z: 0 },
    inventory: { sardine: 3, clownfish: 2 },
    unlockedFish: ['sardine', 'clownfish'],
    unlockedBaits: ['bait_worm'],
    currentBaitId: 'bait_worm',
    currentRodId: 'rod_bamboo',
    autoFisherLevel: 0,
    fishingState: 'idle' as const,
    biteTimer: 0,
    reelProgress: 0,
    targetFishId: null,
    activeBuffs: [],
    floatingNotices: [],
    activeModal: null
  };

  try {
    const saved = localStorage.getItem(SAVE_KEY);
    if (saved) {
      const parsed = JSON.parse(saved);
      return { ...defaultState, ...parsed, fishingState: 'idle' };
    }
  } catch (e) {
    console.warn('Failed to load save from localStorage:', e);
  }
  return defaultState;
};

export const useGameStore = create<GameState>((set, get) => ({
  ...getInitialState(),

  addNotice: (text: string, color = '#66ffff') => {
    const notice: FloatingNotice = {
      id: generateId(),
      text,
      color,
      createdAt: Date.now()
    };
    set((state) => ({
      floatingNotices: [...state.floatingNotices.slice(-4), notice]
    }));
  },

  castRod: (targetX?: number, targetZ?: number) => {
    const { fishingState, unlockedFish, currentBaitId, activeBuffs, totalTimePlayedSec, boatPos } = get();
    if (fishingState !== 'idle') return;

    const bait = BAIT_ITEMS.find((b) => b.id === currentBaitId) || BAIT_ITEMS[0];
    
    // Calculate dynamic time bonus (capped at maxLuck)
    const timeLuck = getOceanLuck(totalTimePlayedSec);

    // Dynamic Bite Speed Calculation
    let biteSpeedMult = bait.biteSpeedMultiplier + timeLuck.biteSpeedBonus;
    const speedBuff = activeBuffs.find((b) => b.type === 'reelSpeed');
    if (speedBuff) biteSpeedMult += speedBuff.value;

    const baseDuration = 3.5 / biteSpeedMult;
    const biteDuration = Math.max(0.8, baseDuration + (Math.random() * 1.2 - 0.6));

    // Dynamic Rare Chance Calculation
    let rareChanceBonus = bait.rareChanceBonus + timeLuck.rareChanceBonus;
    const rareBuff = activeBuffs.find((b) => b.type === 'rareChance');
    if (rareBuff) rareChanceBonus += rareBuff.value;

    const availableSpecies = FISH_SPECIES.filter((f) => unlockedFish.includes(f.id));
    let selectedFish = availableSpecies[0] || FISH_SPECIES[0];

    // Roll for rare fish
    const rand = Math.random();
    if (rand < 0.15 + rareChanceBonus * 0.25) {
      const rarePool = availableSpecies.filter((f) => f.rarity !== 'common');
      if (rarePool.length > 0) {
        selectedFish = rarePool[Math.floor(Math.random() * rarePool.length)];
      }
    } else {
      selectedFish = availableSpecies[Math.floor(Math.random() * availableSpecies.length)];
    }

    set({
      fishingState: 'casting',
      biteTimer: biteDuration,
      targetFishId: selectedFish.id,
      reelProgress: 0
    });

    get().addNotice('🎣 拋竿入海...', '#80d4ff');

    // Switch to waiting after 800ms casting animation
    setTimeout(() => {
      if (get().fishingState === 'casting') {
        set({ fishingState: 'waiting' });
      }
    }, 800);
  },

  cancelFishing: () => {
    set({ fishingState: 'idle', targetFishId: null, reelProgress: 0 });
    get().addNotice('收回釣竿', '#aaaaaa');
  },

  setBoatPos: (x: number, z: number) => {
    set({ boatPos: { x, z } });
  },

  reelIn: () => {
    const { fishingState, currentRodId, activeBuffs, targetFishId, totalMoneyEarned } = get();
    
    if (fishingState === 'biting') {
      // Start reeling
      set({ fishingState: 'reeling', reelProgress: 25 });
      get().addNotice('⚡ 咬鉤！開始搏魚提竿！', '#ffcc00');
      return;
    }

    if (fishingState === 'reeling') {
      const rod = ROD_UPGRADES.find((r) => r.id === currentRodId) || ROD_UPGRADES[0];
      const moneyScaling = getFisheryLevelInfo(totalMoneyEarned);

      // Reeling power calculation (Base rod * Rod Mult + Money Level Bonus)
      let power = 20 * rod.reelSpeedMultiplier * (1 + moneyScaling.reelPowerBonus);
      
      const speedBuff = activeBuffs.find((b) => b.type === 'reelSpeed');
      if (speedBuff) power *= (1 + speedBuff.value);

      const nextProgress = get().reelProgress + power;

      if (nextProgress >= 100) {
        // Successful Catch!
        const fish = FISH_SPECIES.find((f) => f.id === targetFishId) || FISH_SPECIES[0];
        
        // Double catch chance
        const isDouble = Math.random() < rod.doubleCatchChance;
        const addCount = isDouble ? 2 : 1;

        set((state) => ({
          inventory: {
            ...state.inventory,
            [fish.id]: (state.inventory[fish.id] || 0) + addCount
          },
          fishingState: 'idle',
          reelProgress: 0,
          targetFishId: null
        }));

        const doubleText = isDouble ? ' (雙倍暴擊捕獲 x2!)' : '';
        get().addNotice(`🎉 成功釣到 ${fish.icon} ${fish.name}${doubleText}！`, '#55ff99');
      } else {
        set({ reelProgress: nextProgress });
      }
    }
  },

  sellItem: (itemId: string, count = 1) => {
    const { inventory, gold, totalMoneyEarned, activeBuffs } = get();
    const currentCount = inventory[itemId] || 0;
    if (currentCount <= 0) return;

    const sellAmount = Math.min(currentCount, count);
    
    // Base item price
    const fish = FISH_SPECIES.find((f) => f.id === itemId);
    const recipe = COOKING_RECIPES.find((r) => r.id === itemId);
    const basePrice = fish ? fish.basePrice : recipe ? recipe.sellPrice : 10;

    // Money-based dynamic sell bonus (capped at maxLevel)
    const moneyScaling = getFisheryLevelInfo(totalMoneyEarned);
    let goldMult = 1.0 + moneyScaling.sellPriceBonus;

    const goldBuff = activeBuffs.find((b) => b.type === 'goldMultiplier');
    if (goldBuff) goldMult += goldBuff.value;

    const earnedGold = Math.floor(basePrice * sellAmount * goldMult);

    set({
      gold: gold + earnedGold,
      totalMoneyEarned: totalMoneyEarned + earnedGold,
      inventory: {
        ...inventory,
        [itemId]: currentCount - sellAmount
      }
    });

    const itemName = fish ? fish.name : recipe ? recipe.name : itemId;
    get().addNotice(`💰 賣出 ${itemName} x${sellAmount}，獲得 +$${earnedGold} 金幣`, '#ffd700');
  },

  sellAll: () => {
    const { inventory, totalMoneyEarned, activeBuffs } = get();
    let rawTotal = 0;
    
    Object.keys(inventory).forEach((itemId) => {
      const count = inventory[itemId];
      if (count > 0) {
        const fish = FISH_SPECIES.find((f) => f.id === itemId);
        const recipe = COOKING_RECIPES.find((r) => r.id === itemId);
        const price = fish ? fish.basePrice : recipe ? recipe.sellPrice : 10;
        rawTotal += price * count;
      }
    });

    if (rawTotal <= 0) return;

    const moneyScaling = getFisheryLevelInfo(totalMoneyEarned);
    let goldMult = 1.0 + moneyScaling.sellPriceBonus;

    const goldBuff = activeBuffs.find((b) => b.type === 'goldMultiplier');
    if (goldBuff) goldMult += goldBuff.value;

    const totalEarned = Math.floor(rawTotal * goldMult);

    set({
      gold: get().gold + totalEarned,
      totalMoneyEarned: totalMoneyEarned + totalEarned,
      inventory: {}
    });

    get().addNotice(`💰 一鍵清空售出海鮮與料理，總計獲得 +$${totalEarned} 金幣！`, '#ffd700');
  },

  cookRecipe: (recipeId: string) => {
    const { inventory } = get();
    const recipe = COOKING_RECIPES.find((r) => r.id === recipeId);
    if (!recipe) return false;

    // Check ingredients
    for (const [fishId, reqCount] of Object.entries(recipe.ingredients)) {
      if ((inventory[fishId] || 0) < reqCount) {
        get().addNotice(`❌ 食材不足！需要 ${reqCount} 個 ${fishId}`, '#ff6666');
        return false;
      }
    }

    // Deduct ingredients
    const nextInventory = { ...inventory };
    for (const [fishId, reqCount] of Object.entries(recipe.ingredients)) {
      nextInventory[fishId] = (nextInventory[fishId] || 0) - reqCount;
    }

    // Add cooked dish
    nextInventory[recipe.id] = (nextInventory[recipe.id] || 0) + 1;

    // Apply Buff
    const newBuff: ActiveBuff = {
      id: generateId(),
      name: recipe.name,
      type: recipe.buffType,
      value: recipe.buffValue,
      expiresAt: Date.now() + recipe.buffDurationSec * 1000
    };

    set((state) => ({
      inventory: nextInventory,
      activeBuffs: [...state.activeBuffs.filter((b) => b.name !== recipe.name), newBuff]
    }));

    get().addNotice(`🍳 成功烹飪美味 ${recipe.name}！獲得 Buff: ${recipe.buffDescription}`, '#ffaa00');
    return true;
  },

  unlockFishSpecies: (fishId: string) => {
    const { gold, unlockedFish } = get();
    const fish = FISH_SPECIES.find((f) => f.id === fishId);
    if (!fish || unlockedFish.includes(fishId)) return false;

    if (gold < fish.unlockCost) {
      get().addNotice(`❌ 金幣不足！解鎖需要 $${fish.unlockCost}`, '#ff6666');
      return false;
    }

    set({
      gold: gold - fish.unlockCost,
      unlockedFish: [...unlockedFish, fishId]
    });

    get().addNotice(`🔓 成功解鎖全新海洋生物：${fish.icon} ${fish.name}！`, '#00e699');
    return true;
  },

  selectBait: (baitId: string) => {
    const bait = BAIT_ITEMS.find((b) => b.id === baitId);
    if (!bait) return;
    set({ currentBaitId: baitId });
    get().addNotice(`🪱 已切換釣餌：${bait.name}`, '#80d4ff');
  },

  upgradeRod: (rodId: string) => {
    const { gold, currentRodId } = get();
    const targetRod = ROD_UPGRADES.find((r) => r.id === rodId);
    if (!targetRod || currentRodId === rodId) return false;

    if (gold < targetRod.price) {
      get().addNotice(`❌ 金幣不足！升級需要 $${targetRod.price}`, '#ff6666');
      return false;
    }

    set({
      gold: gold - targetRod.price,
      currentRodId: rodId
    });

    get().addNotice(`⚡ 成功升級釣竿至 ${targetRod.name}！`, '#ffd700');
    return true;
  },

  upgradeAutoFisher: () => {
    const { gold, autoFisherLevel } = get();
    const cost = (autoFisherLevel + 1) * 800;

    if (gold < cost) {
      get().addNotice(`❌ 金幣不足！僱用助手需要 $${cost}`, '#ff6666');
      return false;
    }

    set({
      gold: gold - cost,
      autoFisherLevel: autoFisherLevel + 1
    });

    get().addNotice(`🤖 成功僱用自動漁夫助手 Level ${autoFisherLevel + 1}！`, '#66ffff');
    return true;
  },

  setActiveModal: (modal: GameState['activeModal']) => set({ activeModal: modal }),

  tickGameLoop: (deltaSec: number) => {
    const {
      fishingState,
      biteTimer,
      autoFisherLevel,
      unlockedFish,
      activeBuffs,
      floatingNotices,
      totalTimePlayedSec
    } = get();

    // 1. Accumulate total played time
    const nextTimePlayed = totalTimePlayedSec + deltaSec;

    // 2. Clean expired notices
    const now = Date.now();
    let nextNotices = floatingNotices;
    if (floatingNotices.length > 0) {
      nextNotices = floatingNotices.filter((n) => now - n.createdAt < 3000);
    }

    // 3. Clean expired buffs
    let nextBuffs = activeBuffs;
    if (activeBuffs.length > 0) {
      nextBuffs = activeBuffs.filter((b) => b.expiresAt > now);
    }

    set({
      totalTimePlayedSec: nextTimePlayed,
      floatingNotices: nextNotices,
      activeBuffs: nextBuffs
    });

    // 4. Waiting -> Biting countdown
    if (fishingState === 'waiting') {
      const nextTimer = biteTimer - deltaSec;
      if (nextTimer <= 0) {
        set({ fishingState: 'biting', biteTimer: 0 });
        get().addNotice('‼️ 有魚咬鉤了！快點擊「提竿搏魚」！', '#ff0055');
      } else {
        set({ biteTimer: nextTimer });
      }
    }

    // 5. Auto Fisher helper loop
    if (autoFisherLevel > 0 && Math.random() < 0.05 * autoFisherLevel * deltaSec) {
      const randomFishId = unlockedFish[Math.floor(Math.random() * unlockedFish.length)] || 'sardine';
      const fish = FISH_SPECIES.find((f) => f.id === randomFishId);
      if (fish) {
        set((state) => ({
          inventory: {
            ...state.inventory,
            [fish.id]: (state.inventory[fish.id] || 0) + 1
          }
        }));
      }
    }

    // 6. Throttled save to localStorage (every 5 seconds)
    const currentSaveTime = Date.now();
    if (currentSaveTime - lastSaveTimestamp > 5000) {
      lastSaveTimestamp = currentSaveTime;
      try {
        const stateToSave = {
          gold: get().gold,
          totalMoneyEarned: get().totalMoneyEarned,
          totalTimePlayedSec: get().totalTimePlayedSec,
          inventory: get().inventory,
          unlockedFish: get().unlockedFish,
          unlockedBaits: get().unlockedBaits,
          currentBaitId: get().currentBaitId,
          currentRodId: get().currentRodId,
          autoFisherLevel: get().autoFisherLevel
        };
        localStorage.setItem(SAVE_KEY, JSON.stringify(stateToSave));
      } catch (e) {
        console.warn('Failed to save to localStorage:', e);
      }
    }
  },

  clearSave: () => {
    localStorage.removeItem(SAVE_KEY);
    set({
      gold: 150,
      totalMoneyEarned: 0,
      totalTimePlayedSec: 0,
      inventory: { sardine: 3, clownfish: 2 },
      unlockedFish: ['sardine', 'clownfish'],
      unlockedBaits: ['bait_worm'],
      currentBaitId: 'bait_worm',
      currentRodId: 'rod_bamboo',
      autoFisherLevel: 0,
      fishingState: 'idle',
      biteTimer: 0,
      reelProgress: 0,
      targetFishId: null,
      activeBuffs: [],
      activeModal: null
    });
    get().addNotice('🔄 存檔已重置！', '#ff6666');
  }
}));
