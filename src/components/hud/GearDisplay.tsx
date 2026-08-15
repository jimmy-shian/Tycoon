import React from 'react';
import { useGameStore } from '../../state/gameStore';
import { ROD_UPGRADES, BAIT_ITEMS } from '../../config/fishingConfig';

export const GearDisplay: React.FC = () => {
  const { currentRodId, currentBaitId, gold } = useGameStore();

  const rod = ROD_UPGRADES.find((r) => r.id === currentRodId) || ROD_UPGRADES[0];
  const bait = BAIT_ITEMS.find((b) => b.id === currentBaitId) || BAIT_ITEMS[0];

  return (
    <div className="absolute bottom-16 right-3 pointer-events-auto z-10">
      <div className="hud-panel flex items-center gap-3 px-4 py-2">
        <span className="text-lg">{rod.icon}</span>
        <div className="flex flex-col gap-1">
          <span className="hud-label hud-text-xs" style={{ color: 'var(--hud-amber)' }}>
            {rod.name}
          </span>
          <span className="hud-text-xs" style={{ color: 'var(--hud-text-secondary)' }}>
            {bait.name}
          </span>
        </div>
        <div className="hud-divider" />
        <span className="hud-text-xs font-bold" style={{ color: 'var(--hud-amber)' }}>
          Lv.{rod.level}
        </span>
      </div>
    </div>
  );
};