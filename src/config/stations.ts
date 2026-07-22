export interface StationConfig {
  id: string;
  name: string;
  emoji: string;
  x: number; // center x on 1500x1100 grid
  y: number; // center y on 1500x1100 grid
  width: number;
  height: number;
  colorClass: string; // Tailwind class for coloring
  actionLabel: string;
  helpText: string;
}

export interface StationConfig {
  id: string;
  name: string;
  emoji: string;
  x: number; // center x on 1500x1100 grid
  y: number; // center y on 1500x1100 grid
  width: number;
  height: number;
  colorClass: string; // Tailwind class for coloring
  actionLabel: string;
  helpText: string;
}

export const STATIONS: Record<string, StationConfig> = {
  waterWell: {
    id: 'waterWell',
    name: '抽水井 (Water Well)',
    emoji: '🚰',
    x: 350,
    y: 250,
    width: 120,
    height: 120,
    colorClass: 'border-blue-600 bg-blue-950/40 text-blue-300',
    actionLabel: '💧 汲取水分 (Pump Water)',
    helpText: '站在這裡自動打水，裝滿水桶',
  },
  cowPasture: {
    id: 'cowPasture',
    name: '牧牛場 (Cow Pasture)',
    emoji: '🐄',
    x: 950,
    y: 220,
    width: 150,
    height: 130,
    colorClass: 'border-amber-700 bg-amber-950/40 text-amber-200',
    actionLabel: '喂水與擠奶 (Feed Cow)',
    helpText: '自動投入 1 水分 💧 -> 產出 1 新鮮牛奶 🥛',
  },
  jamFactory: {
    id: 'jamFactory',
    name: '果醬工廠 (Jam Factory)',
    emoji: '🍯',
    x: 150,
    y: 550,
    width: 140,
    height: 120,
    colorClass: 'border-rose-600 bg-rose-950/40 text-rose-300',
    actionLabel: '釀造果醬 (Brew Jam)',
    helpText: '需花費 $800 解鎖。2 蘋果 🍎 -> 蘋果果醬 🫙 ($60)；1 蘋果 + 1 蜂蜜 🍯 -> 蜂蜜蘋果醬 🏺 ($300)',
  },
  sawmill: {
    id: 'sawmill',
    name: '鋸木廠 (Sawmill)',
    emoji: '🪚',
    x: 500,
    y: 850,
    width: 140,
    height: 120,
    colorClass: 'border-amber-600 bg-amber-950/40 text-amber-300',
    actionLabel: '投入木頭 (Deposit Wood)',
    helpText: '自動投入 2 木頭 → 加工 1 木板',
  },
  crateMachine: {
    id: 'crateMachine',
    name: '裝箱廠 (Crate Production)',
    emoji: '📦',
    x: 950,
    y: 850,
    width: 140,
    height: 120,
    colorClass: 'border-orange-600 bg-orange-950/40 text-orange-300',
    actionLabel: '製作木箱 (Crate Planks)',
    helpText: '需花費 $500 解鎖。自動投入 1 木板 → 加工 1 木箱',
  },
  sellStation: {
    id: 'sellStation',
    name: '販售部 (Sell Market)',
    emoji: '🏪',
    x: 1350,
    y: 600,
    width: 140,
    height: 120,
    colorClass: 'border-green-600 bg-green-950/40 text-green-300',
    actionLabel: '出售產物 (Sell Products)',
    helpText: '售出木板($6)、木箱($18)、牛奶($30)、鹿肉($45)、果醬($60)與頂級蜂蜜果醬($300)',
  },
  upgrades: {
    id: 'upgrades',
    name: '升級工坊 (Upgrades)',
    emoji: '🔧',
    x: 1300,
    y: 200,
    width: 120,
    height: 120,
    colorClass: 'border-blue-600 bg-blue-950/40 text-blue-300',
    actionLabel: '開啟升級 (Upgrades Panel)',
    helpText: '按 E 或點擊以升級背包容量與機器速度',
  },
  recruitment: {
    id: 'recruitment',
    name: '招募中心 (Recruitment)',
    emoji: '👷',
    x: 750,
    y: 480,
    width: 140,
    height: 120,
    colorClass: 'border-purple-600 bg-purple-950/40 text-purple-300',
    actionLabel: '雇用工人 (Recruit Workers)',
    helpText: '按 E 或點擊招募全地圖自動化工人',
  },
  dressingRoom: {
    id: 'dressingRoom',
    name: '更衣室 (Dressing Room)',
    emoji: '👕',
    x: 150,
    y: 200,
    width: 120,
    height: 120,
    colorClass: 'border-pink-600 bg-pink-950/40 text-pink-300',
    actionLabel: '試衣更衣 (Custom Outfit)',
    helpText: '點擊開啟角色外觀自訂面版，更換衣服與造型',
  },
};
