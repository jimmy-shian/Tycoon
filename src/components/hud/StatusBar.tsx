import React from 'react';
import { useGameStore } from '../../state/gameStore';
import { ROD_UPGRADES, BAIT_ITEMS, getOceanLuck, getFisheryLevelInfo } from '../../config/fishingConfig';

export const StatusBar: React.FC = () => {
  const { gold, totalMoneyEarned, totalTimePlayedSec, activeBuffs } = useGameStore();

  const fisheryLevelInfo = getFisheryLevelInfo(totalMoneyEarned);
  const oceanLuckInfo = getOceanLuck(totalTimePlayedSec);

  return (
    <div className="absolute top-3 left-3 flex flex-wrap items-center gap-2 pointer-events-auto z-10 max-w-[60%]">
      <div className="hud-panel flex items-center gap-3 px-3 py-2">
        <span className="hud-text-base font-extrabold" style={{ color: 'var(--hud-amber)' }}>
          {gold.toLocaleString()} 金
        </span>
        <span className="hud-text-xs" style={{ color: 'var(--hud-text-secondary)' }}>
          Lv.{fisheryLevelInfo.level}
        </span>
        <span className="hud-text-xs" style={{ color: 'var(--hud-emerald)' }}>
          運氣 {oceanLuckInfo.luck}
        </span>
      </div>

      {activeBuffs.length > 0 && (
        <div className="flex items-center gap-1.5">
          {activeBuffs.map((buff) => {
            const timeLeft = Math.max(0, Math.ceil((buff.expiresAt - Date.now()) / 1000));
            return (
              <div
                key={buff.id}
                className="hud-panel px-2 py-1 hud-text-xs"
                style={{ color: 'var(--hud-amber)' }}
              >
                {buff.name.slice(0, 6)} {timeLeft}s
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};
