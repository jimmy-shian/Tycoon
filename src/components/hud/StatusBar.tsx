import React from 'react';
import { useGameStore } from '../../state/gameStore';
import { getOceanLuck, getFisheryLevelInfo } from '../../config/fishingConfig';

export const StatusBar: React.FC = () => {
  const { gold, totalMoneyEarned, totalTimePlayedSec, activeBuffs } = useGameStore();

  const fisheryLevelInfo = getFisheryLevelInfo(totalMoneyEarned);
  const oceanLuckInfo = getOceanLuck(totalTimePlayedSec);

  return (
    <div className="absolute top-3 left-3 flex flex-wrap items-center gap-2 pointer-events-auto z-10 max-w-[60%]">
      <div className="hud-panel flex items-center gap-2.5 px-3 py-2">
        <span className="hud-text-base font-extrabold flex items-center gap-1.5" style={{ color: 'var(--hud-amber)' }}>
          <span className="text-base">🪙</span>
          {gold.toLocaleString()}
        </span>
        <div className="hud-divider" />
        <span className="hud-text-xs font-bold" style={{ color: 'var(--hud-text-secondary)' }}>
          Lv.{fisheryLevelInfo.level}
        </span>
        <div className="hud-divider" />
        <span className="hud-text-xs flex items-center gap-1" style={{ color: 'var(--hud-emerald)' }}>
          <span>⚓</span>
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
                className="hud-panel px-2 py-1 hud-text-xs flex items-center gap-1"
              >
                <span className="inline-flex h-1.5 w-1.5 rounded-full" style={{ background: 'var(--hud-amber)' }} />
                <span style={{ color: 'var(--hud-amber)' }}>{buff.name.slice(0, 6)}</span>
                <span style={{ color: 'var(--hud-text-muted)' }}>{timeLeft}s</span>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};