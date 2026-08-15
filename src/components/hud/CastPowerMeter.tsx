import React, { useEffect, useState } from 'react';
import { useGameStore } from '../../state/gameStore';
import { FISH_SPECIES } from '../../config/fishingConfig';

export const CastPowerMeter: React.FC = () => {
  const { fishingState, targetFishId } = useGameStore();
  const [power, setPower] = useState(0);
  const [rising, setRising] = useState(true);

  useEffect(() => {
    if (fishingState !== 'casting') {
      setPower(0);
      return;
    }

    const interval = setInterval(() => {
      setPower((prev) => {
        if (rising) {
          const next = prev + 2.5;
          if (next >= 100) {
            setRising(false);
            return 100;
          }
          return next;
        } else {
          const next = prev - 2.5;
          if (next <= 0) {
            setRising(true);
            return 0;
          }
          return next;
        }
      });
    }, 40);

    return () => clearInterval(interval);
  }, [fishingState, rising]);

  if (fishingState !== 'casting') return null;

  const fish = targetFishId ? FISH_SPECIES.find((f) => f.id === targetFishId) : null;

  return (
    <div className="absolute bottom-6 left-1/2 -translate-x-1/2 pointer-events-none z-20">
      <div className="flex flex-col items-center gap-2 w-72">
        {/* 魚種預告 */}
        {fish && (
          <div className="hud-panel px-3 py-1.5 flex items-center gap-2">
            <span className="text-lg">{fish.icon}</span>
            <span className="hud-text-sm font-bold" style={{ color: fish.color }}>
              {fish.name}
            </span>
            <span className="hud-badge hud-badge-amber hud-text-xs">
              {fish.rarity}
            </span>
          </div>
        )}

        <div className="hud-label-clear hud-text-sm flex items-center gap-2" style={{ color: 'var(--hud-amber)' }}>
          ⏳ 蓄力拋竿中...
        </div>

        {/* 力道條 */}
        <div className="hud-progress-track w-full h-3.5 relative">
          <div
            className="hud-progress-fill absolute inset-y-0 left-0"
            style={{
              width: `${Math.min(100, power)}%`,
              background: power > 80
                ? 'linear-gradient(90deg, var(--hud-copper), var(--hud-danger))'
                : 'linear-gradient(90deg, var(--hud-amber) 0%, var(--hud-copper) 50%, var(--hud-amber) 100%)'
            }}
          />
        </div>

        {/* 浮標距離預覽 */}
        <div className="hud-text-xs hud-text-secondary">
          預計投擲距離：<span className="font-bold" style={{ color: 'var(--hud-amber)' }}>
            {Math.round((power / 100) * 80 + 20)}m
          </span>
        </div>
      </div>
    </div>
  );
};