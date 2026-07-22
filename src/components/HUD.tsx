import React from 'react';
import { useGameStore } from '../state/gameStore';
import { getBackpackCapacity } from '../engine/economy';
import { formatCurrency } from '../utils/format';
import { ITEMS } from '../config/items';
import { Tooltip } from './Tooltip';

export function HUD() {
  const { player, money, activeModal, setActiveModal, stats } = useGameStore();

  const capacity = getBackpackCapacity(player.backpackLevel);

  // Dynamic Item List derived from unified external ITEMS configuration
  const carriedItems = Object.values(ITEMS).map((item) => ({
    ...item,
    amount: player.backpack[item.id] || 0,
  }));

  const totalCarried = carriedItems.reduce((sum, item) => sum + item.amount, 0);

  // Dynamic Rank based on progression
  const totalEarned = stats.totalMoneyEarned;
  let rankNum = 1;
  let rankName = 'NOVICE';
  if (totalEarned >= 100000) {
    rankNum = 10;
    rankName = 'TYCOON';
  } else if (totalEarned >= 50000) {
    rankNum = 8;
    rankName = 'DIRECTOR';
  } else if (totalEarned >= 20000) {
    rankNum = 6;
    rankName = 'SUPERVISOR';
  } else if (totalEarned >= 8000) {
    rankNum = 4;
    rankName = 'FOREMAN';
  } else if (totalEarned >= 3000) {
    rankNum = 3;
    rankName = 'OPERATOR';
  } else if (totalEarned >= 1000) {
    rankNum = 2;
    rankName = 'APPRENTICE';
  }

  return (
    <div className="hud-container w-full bg-zinc-950/80 backdrop-blur border border-white/10 rounded-full px-3 py-1.5 sm:px-5 sm:py-2 flex items-center justify-between gap-2 shadow-2xl text-[#e0e7e1] font-sans">
      {/* LEFT: RANK & MONEY */}
      <div className="flex items-center gap-2 sm:gap-3.5 shrink-0">
        {/* Compact Level */}
        <div className="flex items-center gap-1 bg-black/45 px-2 py-0.5 sm:py-1 rounded-full border border-white/5 text-[10px] sm:text-xs font-black text-[#7bd88f] tracking-wide whitespace-nowrap">
          ⭐ Lv.{rankNum} <span className="hidden xs:inline opacity-60 font-normal text-[8px] uppercase">{rankName}</span>
        </div>

        {/* Divider */}
        <div className="h-4 w-px bg-white/10"></div>

        {/* Compact Money Display */}
        <div className="flex items-center gap-1 font-mono font-black text-xs sm:text-sm text-[#7bd88f] whitespace-nowrap">
          <span className="text-[10px] sm:text-xs text-amber-500">💰</span>
          {formatCurrency(money)}
        </div>
      </div>

      {/* MID: COMPACT DYNAMIC UNIFIED BACKPACK BAR */}
      <div className="flex items-center gap-1 sm:gap-1.5 overflow-x-auto text-[9px] sm:text-[10px] font-sans font-bold bg-black/30 rounded-full py-0.5 sm:py-1 px-2.5 border border-white/5">
        <span className="shrink-0 text-[#7bd88f]">🎒</span>
        <div className="flex items-center gap-1.5 whitespace-nowrap">
          {carriedItems.map((item) => (
            <Tooltip key={item.id} text={`${item.name}: ${item.amount}`}>
              <span
                className={item.amount > 0 ? item.textColorClass : 'text-zinc-500 opacity-50'}
              >
                {item.emoji}{item.amount}
              </span>
            </Tooltip>
          ))}
        </div>
        <span className="text-zinc-500 shrink-0">|</span>
        <Tooltip text="單項物品最大拾取上限">
          <span className="font-mono font-black shrink-0 text-[#7bd88f] text-[10px] cursor-help">
            單項上限:{capacity}
          </span>
        </Tooltip>
      </div>

      {/* RIGHT: INTERACTIVE BUTTONS */}
      <div className="flex items-center gap-1 sm:gap-1.5 shrink-0">
        {/* Outfit Customization Button */}
        <button
          onClick={() => setActiveModal(activeModal === 'outfit' || activeModal === 'dressingRoom' ? 'none' : 'outfit')}
          className={`w-6.5 h-6.5 sm:w-8 sm:h-8 rounded-full flex items-center justify-center text-[10px] sm:text-xs transition-all border shadow active:scale-95 cursor-pointer
            ${activeModal === 'outfit' || activeModal === 'dressingRoom'
              ? 'bg-pink-500 text-white border-pink-400 shadow-[0_0_10px_rgba(244,114,182,0.5)] font-bold'
              : 'bg-black/30 border-white/5 text-pink-300 hover:bg-pink-500/20'
            }`}
          title="外觀與更衣室"
        >
          👕
        </button>

        {/* Stats Button */}
        <button
          onClick={() => setActiveModal(activeModal === 'stats' ? 'none' : 'stats')}
          className={`w-6.5 h-6.5 sm:w-8 sm:h-8 rounded-full flex items-center justify-center text-[10px] sm:text-xs transition-all border shadow active:scale-95 cursor-pointer
            ${activeModal === 'stats'
              ? 'bg-[#7bd88f] text-black border-[#7bd88f] shadow-[0_0_10px_rgba(123,216,143,0.3)] font-bold'
              : 'bg-black/30 border-white/5 text-[#7bd88f] hover:bg-[#7bd88f]/10'
            }`}
          title="統計"
        >
          🏆
        </button>

        {/* Guidebook Button */}
        <button
          onClick={() => setActiveModal(activeModal === 'instructions' ? 'none' : 'instructions')}
          className={`w-6.5 h-6.5 sm:w-8 sm:h-8 rounded-full flex items-center justify-center text-[10px] sm:text-xs transition-all border shadow active:scale-95 cursor-pointer
            ${activeModal === 'instructions'
              ? 'bg-[#7bd88f] text-black border-[#7bd88f] shadow-[0_0_10px_rgba(123,216,143,0.3)] font-bold'
              : 'bg-black/30 border-white/5 text-[#7bd88f] hover:bg-[#7bd88f]/10'
            }`}
          title="指南"
        >
          ❓
        </button>

        {/* Upgrades Gear Button */}
        <button
          onClick={() => setActiveModal(activeModal === 'upgrades' ? 'none' : 'upgrades')}
          className={`w-7 h-7 sm:w-9 sm:h-9 rounded-full flex items-center justify-center text-xs sm:text-sm transition-all font-bold shadow-md active:scale-95 cursor-pointer
            ${activeModal === 'upgrades'
              ? 'bg-white text-black border-2 border-[#7bd88f]'
              : 'bg-[#7bd88f] text-black border border-[#7bd88f] hover:scale-[1.03]'
            }`}
          title="工坊"
        >
          ⚙️
        </button>
      </div>
    </div>
  );
}
