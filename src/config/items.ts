import { Backpack } from '../types/game';

export interface ItemConfig {
  id: keyof Backpack;
  name: string;
  emoji: string;
  sellPrice: number;
  textColorClass: string;
  bgColorClass: string;
  borderColorClass: string;
  showWhenZero: boolean;
  dropLocation: { x: number; y: number };
  depositLocation?: { x: number; y: number };
}

export const ITEMS: Record<keyof Backpack, ItemConfig> = {
  wood: {
    id: 'wood',
    name: '木頭',
    emoji: '🪵',
    sellPrice: 0,
    textColorClass: 'text-[#e0b878]',
    bgColorClass: 'bg-amber-950/40',
    borderColorClass: 'border-amber-800/30',
    showWhenZero: true,
    dropLocation: { x: 440, y: 850 }, // Sawmill Input
    depositLocation: { x: 440, y: 850 }, // Sawmill Input
  },
  planks: {
    id: 'planks',
    name: '木板',
    emoji: '🧱',
    sellPrice: 6,
    textColorClass: 'text-orange-300',
    bgColorClass: 'bg-amber-900/30',
    borderColorClass: 'border-orange-800/30',
    showWhenZero: true,
    dropLocation: { x: 560, y: 850 }, // Sawmill Output
    depositLocation: { x: 890, y: 850 }, // Crate Machine Input (or Sell Station if not unlocked)
  },
  crates: {
    id: 'crates',
    name: '木箱',
    emoji: '📦',
    sellPrice: 18,
    textColorClass: 'text-amber-500',
    bgColorClass: 'bg-orange-950/40',
    borderColorClass: 'border-amber-700/40',
    showWhenZero: true,
    dropLocation: { x: 1010, y: 850 }, // Crate Output
    depositLocation: { x: 1350, y: 600 }, // Sell Station
  },
  water: {
    id: 'water',
    name: '水分',
    emoji: '💧',
    sellPrice: 0,
    textColorClass: 'text-sky-300',
    bgColorClass: 'bg-sky-950/40',
    borderColorClass: 'border-sky-800/30',
    showWhenZero: true,
    dropLocation: { x: 350, y: 250 }, // Water Well
    depositLocation: { x: 900, y: 220 }, // Cow Pasture Input
  },
  milk: {
    id: 'milk',
    name: '牛奶',
    emoji: '🥛',
    sellPrice: 30,
    textColorClass: 'text-zinc-300',
    bgColorClass: 'bg-zinc-900/40',
    borderColorClass: 'border-zinc-700/40',
    showWhenZero: true,
    dropLocation: { x: 1000, y: 220 }, // Cow Pasture Output
    depositLocation: { x: 1350, y: 600 }, // Sell Station
  },
  meat: {
    id: 'meat',
    name: '鹿肉',
    emoji: '🥩',
    sellPrice: 45,
    textColorClass: 'text-rose-300',
    bgColorClass: 'bg-rose-950/40',
    borderColorClass: 'border-rose-800/30',
    showWhenZero: true,
    dropLocation: { x: 1350, y: 600 }, // Market
    depositLocation: { x: 1350, y: 600 }, // Market
  },
  apple: {
    id: 'apple',
    name: '蘋果',
    emoji: '🍎',
    sellPrice: 0, // Raw material (cannot sell directly)
    textColorClass: 'text-red-400',
    bgColorClass: 'bg-red-950/40',
    borderColorClass: 'border-red-800/30',
    showWhenZero: true,
    dropLocation: { x: 100, y: 550 }, // Jam Factory Input
    depositLocation: { x: 100, y: 550 }, // Jam Factory Input
  },
  honey: {
    id: 'honey',
    name: '蜂蜜',
    emoji: '🍯',
    sellPrice: 0, // Raw material (cannot sell directly)
    textColorClass: 'text-amber-300',
    bgColorClass: 'bg-yellow-950/40',
    borderColorClass: 'border-yellow-800/30',
    showWhenZero: true,
    dropLocation: { x: 130, y: 550 }, // Jam Factory Input
    depositLocation: { x: 130, y: 550 }, // Jam Factory Input
  },
  jam: {
    id: 'jam',
    name: '蘋果果醬',
    emoji: '🫙',
    sellPrice: 60,
    textColorClass: 'text-rose-400',
    bgColorClass: 'bg-rose-900/40',
    borderColorClass: 'border-rose-700/30',
    showWhenZero: true,
    dropLocation: { x: 180, y: 550 }, // Jam Factory Output
    depositLocation: { x: 1350, y: 600 }, // Sell Station
  },
  honeyJam: {
    id: 'honeyJam',
    name: '蜂蜜蘋果醬',
    emoji: '🏺',
    sellPrice: 300,
    textColorClass: 'text-yellow-300',
    bgColorClass: 'bg-amber-950/50',
    borderColorClass: 'border-amber-500/40',
    showWhenZero: true,
    dropLocation: { x: 200, y: 550 }, // Jam Factory Output
    depositLocation: { x: 1350, y: 600 }, // Sell Station
  },
};
