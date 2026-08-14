import React from 'react';
import { useGameStore } from '../../state/gameStore';
import { ROD_UPGRADES, BAIT_ITEMS } from '../../config/fishingConfig';

export const GearDisplay: React.FC = () => {
  const { currentRodId, currentBaitId } = useGameStore();

  const currentRod = ROD_UPGRADES.find((r) => r.id === currentRodId) || ROD_UPGRADES[0];
  const currentBait = BAIT_ITEMS.find((b) => b.id === currentBaitId) || BAIT_ITEMS[0];

  return (
    <div className="absolute bottom-3 right-3 pointer-events-auto z-10">
      <div className="hud-panel flex items-center gap-3 px-3 py-1.5 hud-text-sm">
        <div className="flex flex-col items-start">
          <span className="hud-text-xs" style={{ color: 'var(--hud-text-secondary)' }}>釣竿</span>
          <span className="hud-label-clear">{currentRod.name}</span>
        </div>
        <span style={{ color: 'var(--hud-border)' }}>|</span>
        <div className="flex flex-col items-start">
          <span className="hud-text-xs" style={{ color: 'var(--hud-text-secondary)' }}>釣餌</span>
          <span className="hud-label-clear">{currentBait.name}</span>
        </div>
      </div>
    </div>
  );
};
