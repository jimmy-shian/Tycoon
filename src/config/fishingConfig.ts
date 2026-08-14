export interface FishSpecies {
  id: string;
  name: string;
  icon: string;
  rarity: 'common' | 'uncommon' | 'rare' | 'epic' | 'legendary' | 'mythic';
  basePrice: number;
  unlockLevel: number;
  unlockCost: number;
  minWeight: number; // in kg
  maxWeight: number;
  color: string;
  description: string;
}

export interface BaitItem {
  id: string;
  name: string;
  icon: string;
  price: number;
  biteSpeedMultiplier: number;
  rareChanceBonus: number;
  description: string;
}

export interface RodUpgrade {
  id: string;
  name: string;
  icon: string;
  price: number;
  level: number;
  reelSpeedMultiplier: number;
  doubleCatchChance: number;
  description: string;
}

export interface CookingRecipe {
  id: string;
  name: string;
  icon: string;
  ingredients: { [fishId: string]: number };
  sellPrice: number;
  cookTimeSec: number;
  buffDescription: string;
  buffType: 'reelSpeed' | 'rareChance' | 'goldMultiplier';
  buffValue: number;
  buffDurationSec: number;
  description: string;
}

// -------------------------------------------------------------
// DYNAMIC SCALING CONFIG (TIME & MONEY SCALING WITH CAPS)
// -------------------------------------------------------------
export const DYNAMIC_SCALING = {
  // 1. Time-based scaling: Ocean Luck / Time Played
  timeSecPerLuckPoint: 30, // +1 Luck point per 30s played
  maxOceanLuck: 100, // UPPER CAP: 100 Luck
  maxTimeBiteSpeedBonus: 0.30, // UPPER CAP: +30% Bite speed from time
  maxTimeRareChanceBonus: 0.20, // UPPER CAP: +20% Rare chance from time

  // 2. Money-based scaling: Fishery Level / Total Gold Earned
  goldPerFisheryLevel: 1000, // +1 Level per $1000 earned
  maxFisheryLevel: 50, // UPPER CAP: Level 50
  maxMoneySellPriceBonus: 1.00, // UPPER CAP: +100% Sell price multiplier (+2.0x) from money
  maxMoneyReelPowerBonus: 0.50, // UPPER CAP: +50% Reeling power from money
};

/**
 * Calculates current Ocean Luck score based on total time played (capped at maxOceanLuck).
 */
export function getOceanLuck(totalTimePlayedSec: number): { luck: number; maxLuck: number; biteSpeedBonus: number; rareChanceBonus: number } {
  const rawLuck = Math.floor(totalTimePlayedSec / DYNAMIC_SCALING.timeSecPerLuckPoint);
  const luck = Math.min(DYNAMIC_SCALING.maxOceanLuck, rawLuck);
  const ratio = luck / DYNAMIC_SCALING.maxOceanLuck;
  
  return {
    luck,
    maxLuck: DYNAMIC_SCALING.maxOceanLuck,
    biteSpeedBonus: ratio * DYNAMIC_SCALING.maxTimeBiteSpeedBonus,
    rareChanceBonus: ratio * DYNAMIC_SCALING.maxTimeRareChanceBonus,
  };
}

/**
 * Calculates current Fishery Level & Bonuses based on total gold earned (capped at maxFisheryLevel).
 */
export function getFisheryLevelInfo(totalMoneyEarned: number): { level: number; maxLevel: number; sellPriceBonus: number; reelPowerBonus: number } {
  const rawLevel = 1 + Math.floor(totalMoneyEarned / DYNAMIC_SCALING.goldPerFisheryLevel);
  const level = Math.min(DYNAMIC_SCALING.maxFisheryLevel, rawLevel);
  const progressRatio = (level - 1) / (DYNAMIC_SCALING.maxFisheryLevel - 1);

  return {
    level,
    maxLevel: DYNAMIC_SCALING.maxFisheryLevel,
    sellPriceBonus: progressRatio * DYNAMIC_SCALING.maxMoneySellPriceBonus,
    reelPowerBonus: progressRatio * DYNAMIC_SCALING.maxMoneyReelPowerBonus,
  };
}

export const FISH_SPECIES: FishSpecies[] = [
  {
    id: 'sardine',
    name: '丁香魚 (Sardine)',
    icon: '🐟',
    rarity: 'common',
    basePrice: 20,
    unlockLevel: 1,
    unlockCost: 0,
    minWeight: 0.2,
    maxWeight: 0.5,
    color: '#80d4ff',
    description: '群居在淺海的精緻小魚，常見且口感細緻。'
  },
  {
    id: 'clownfish',
    name: '小丑魚 (Clownfish)',
    icon: '🐠',
    rarity: 'common',
    basePrice: 45,
    unlockLevel: 1,
    unlockCost: 0,
    minWeight: 0.3,
    maxWeight: 0.8,
    color: '#ff944d',
    description: '色彩鮮豔活潑的海葵好夥伴。'
  },
  {
    id: 'salmon',
    name: '挪威鮭魚 (Salmon)',
    icon: '🐟',
    rarity: 'uncommon',
    basePrice: 110,
    unlockLevel: 2,
    unlockCost: 150,
    minWeight: 2.5,
    maxWeight: 6.0,
    color: '#ff6666',
    description: '油脂豐富且富有回游力量的頂級魚類。'
  },
  {
    id: 'tuna',
    name: '藍鰭鮪魚 (Bluefin Tuna)',
    icon: '🐟',
    rarity: 'rare',
    basePrice: 320,
    unlockLevel: 3,
    unlockCost: 600,
    minWeight: 15.0,
    maxWeight: 45.0,
    color: '#4d79ff',
    description: '深海中的巨無霸獵手，肉質鮮美無比。'
  },
  {
    id: 'swordfish',
    name: '深海旗魚 (Swordfish)',
    icon: '🗡️',
    rarity: 'rare',
    basePrice: 650,
    unlockLevel: 4,
    unlockCost: 1800,
    minWeight: 25.0,
    maxWeight: 75.0,
    color: '#9933ff',
    description: '擁有如長劍般吻部的迅捷海洋猛獸。'
  },
  {
    id: 'lobster',
    name: '帝王龍蝦 (King Lobster)',
    icon: '🦞',
    rarity: 'epic',
    basePrice: 1400,
    unlockLevel: 5,
    unlockCost: 4500,
    minWeight: 1.5,
    maxWeight: 4.5,
    color: '#ff3333',
    description: '底棲岩礁的頂級美味，擁有厚重雙螯。'
  },
  {
    id: 'squid',
    name: '巨型發光魷魚 (Giant Squid)',
    icon: '🦑',
    rarity: 'epic',
    basePrice: 2800,
    unlockLevel: 6,
    unlockCost: 10000,
    minWeight: 12.0,
    maxWeight: 38.0,
    color: '#00e699',
    description: '潛伏於海底幾千公尺的神秘螢光生物。'
  },
  {
    id: 'golden_dragon',
    name: '金龍魚 (Golden Dragon)',
    icon: '✨',
    rarity: 'legendary',
    basePrice: 6500,
    unlockLevel: 7,
    unlockCost: 25000,
    minWeight: 8.0,
    maxWeight: 22.0,
    color: '#ffd700',
    description: '全身散發神聖金光的古老傳奇魚種。'
  },
  {
    id: 'kraken',
    name: '遠古海怪克拉肯 (Kraken)',
    icon: '🐙',
    rarity: 'mythic',
    basePrice: 18000,
    unlockLevel: 8,
    unlockCost: 80000,
    minWeight: 120.0,
    maxWeight: 450.0,
    color: '#ff0055',
    description: '支配無盡汪洋的傳說級深海巨獸！'
  }
];

export const BAIT_ITEMS: BaitItem[] = [
  {
    id: 'bait_worm',
    name: '普通海蚯蚓',
    icon: '🪱',
    price: 0,
    biteSpeedMultiplier: 1.0,
    rareChanceBonus: 0,
    description: '最基礎的天然釣餌，無限量供應。'
  },
  {
    id: 'bait_shrimp',
    name: '鮮活海小蝦',
    icon: '🦐',
    price: 80,
    biteSpeedMultiplier: 1.3,
    rareChanceBonus: 0.1,
    description: '吸引中型魚類，提高30%咬鉤速度與10%稀有度。'
  },
  {
    id: 'bait_glowing',
    name: '夜光擬餌',
    icon: '💡',
    price: 400,
    biteSpeedMultiplier: 1.6,
    rareChanceBonus: 0.25,
    description: '散發螢光的特製假餌，深海稀有魚種的最愛。'
  },
  {
    id: 'bait_golden',
    name: '黃金特級誘餌',
    icon: '🌟',
    price: 1800,
    biteSpeedMultiplier: 2.2,
    rareChanceBonus: 0.5,
    description: '帶有特製香味與金箔，極大幅度吸引傳奇與史詩魚類。'
  },
  {
    id: 'bait_kraken',
    name: '海怪秘傳香料餌',
    icon: '🔮',
    price: 8000,
    biteSpeedMultiplier: 3.5,
    rareChanceBonus: 1.0,
    description: '喚醒遠古海怪的神祕魔藥釣餌！'
  }
];

export const ROD_UPGRADES: RodUpgrade[] = [
  {
    id: 'rod_bamboo',
    name: '初學者木竹釣竿',
    icon: '🎣',
    price: 0,
    level: 1,
    reelSpeedMultiplier: 1.0,
    doubleCatchChance: 0,
    description: '經典簡樸的手作木竿。'
  },
  {
    id: 'rod_carbon',
    name: '高彈力碳纖維竿',
    icon: '⚡',
    price: 300,
    level: 2,
    reelSpeedMultiplier: 1.4,
    doubleCatchChance: 0.1,
    description: '輕盈強韌，提高40%收線速度與10%雙魚連釣率。'
  },
  {
    id: 'rod_titanium',
    name: '深海鈦合金重型竿',
    icon: '🛡️',
    price: 2000,
    level: 3,
    reelSpeedMultiplier: 2.0,
    doubleCatchChance: 0.25,
    description: '鈦金金屬打造，能輕鬆拉起近百公斤的巨型魚類。'
  },
  {
    id: 'rod_neptune',
    name: '海神三叉戟極光竿',
    icon: '🔱',
    price: 12000,
    level: 4,
    reelSpeedMultiplier: 3.2,
    doubleCatchChance: 0.5,
    description: '蘊含海洋神力的傳說釣竿，擁有50%雙倍搏魚機率！'
  }
];

export const COOKING_RECIPES: CookingRecipe[] = [
  {
    id: 'recipe_sardine',
    name: '香煎丁香魚',
    icon: '🍳',
    ingredients: { sardine: 2 },
    sellPrice: 90,
    cookTimeSec: 3,
    buffDescription: '收線速度 +30% (持續60秒)',
    buffType: 'reelSpeed',
    buffValue: 0.3,
    buffDurationSec: 60,
    description: '外酥內嫩的香煎丁香魚，散發誘人香氣。'
  },
  {
    id: 'recipe_salmon',
    name: '日式照燒鮭魚排',
    icon: '🍱',
    ingredients: { salmon: 1, clownfish: 1 },
    sellPrice: 320,
    cookTimeSec: 5,
    buffDescription: '稀有魚出現率 +40% (持續90秒)',
    buffType: 'rareChance',
    buffValue: 0.4,
    buffDurationSec: 90,
    description: '淋上特製照燒醬汁的高級鮭魚料理。'
  },
  {
    id: 'recipe_tuna_sashimi',
    name: '頂級鮪魚生魚片拼盤',
    icon: '🍣',
    ingredients: { tuna: 1, sardine: 2 },
    sellPrice: 850,
    cookTimeSec: 8,
    buffDescription: '販賣收益 +50% (持續120秒)',
    buffType: 'goldMultiplier',
    buffValue: 0.5,
    buffDurationSec: 120,
    description: '刀工極致的藍鰭鮪魚鮮甜刺身。'
  },
  {
    id: 'recipe_butter_lobster',
    name: '法式奶油蒜香龍蝦排',
    icon: '🦞',
    ingredients: { lobster: 1, swordfish: 1 },
    sellPrice: 4200,
    cookTimeSec: 12,
    buffDescription: '販賣收益 +100% (持續180秒)',
    buffType: 'goldMultiplier',
    buffValue: 1.0,
    buffDurationSec: 180,
    description: '濃郁奶油襯托出龍蝦鮮甜肉質，宮廷級美味！'
  },
  {
    id: 'recipe_kraken_soup',
    name: '遠古海怪特級海鮮濃湯',
    icon: '🍲',
    ingredients: { kraken: 1, squid: 1, golden_dragon: 1 },
    sellPrice: 65000,
    cookTimeSec: 20,
    buffDescription: '極致狂熱：收線、稀有率與收益全部翻倍！(持續300秒)',
    buffType: 'goldMultiplier',
    buffValue: 2.0,
    buffDurationSec: 300,
    description: '集結三大深海至寶燉煮而成的神話級美饌！'
  }
];
