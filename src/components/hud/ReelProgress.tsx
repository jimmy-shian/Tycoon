import React, { useEffect, useState } from 'react';
import { useGameStore } from '../../state/gameStore';
import { FISH_SPECIES } from '../../config/fishingConfig';

export const ReelProgress: React.FC = () => {
  const { fishingState, reelProgress, targetFishId } = useGameStore();
  const [tension, setTension] = useState(50);

  useEffect(() => {
    if (fishingState === 'reeling') {
      const interval = setInterval(() => {
        setTension((prev) => {
          const next = Math.max(20, Math.min(95, prev + (Math.random() - 0.45) * 12));
          return next;
        });
      }, 100);
      return () => clearInterval(interval);
    } else {
      setTension(50);
    }
  }, [fishingState]);

  if (fishingState !== 'biting' && fishingState !== 'reeling') return null;

  const fish = FISH_SPECIES.find((f) => f.id === targetFishId);
  const progress = Math.min(100, reelProgress);
  const tensionColor =
    tension > 80 ? 'var(--hud-danger)' :
    tension > 60 ? 'var(--hud-amber)' :
    'var(--hud-emerald)';

  return (
    <div className="absolute bottom-6 left-1/2 -translate-x-1/2 pointer-events-none z-20">
      <div className="flex flex-col items-center gap-2 w-72">
        {/* 魚種提示 */}
        {fish && fishingState === 'reeling' && (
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

        {/* 狀態文字 */}
        <div className="hud-label-clear hud-text-sm flex items-center gap-2" style={{ color: 'var(--hud-amber)' }}>
          {fishingState === 'biting' ? (
            <>
              <span className="inline-flex h-2 w-2 rounded-full bg-red-400 animate-pulse" />
              魚咬鉤！連按空白提竿搏魚
            </>
          ) : (
            <>
              <span className="inline-flex h-2 w-2 rounded-full" style={{ background: tensionColor }} />
              搏魚中　連按空白收線
            </>
          )}
        </div>

        {/* 收線進度條 */}
        <div className="hud-progress-track w-full h-3.5">
          <div className="hud-progress-fill" style={{ width: `${progress}%` }} />
        </div>

        {/* 拉力條（搏魚時） */}
        {fishingState === 'reeling' && (
          <div className="w-full flex flex-col items-center gap-1">
            <div className="hud-text-xs" style={{ color: 'var(--hud-text-secondary)' }}>
              魚線拉力
            </div>
            <div className="hud-tension-track w-full">
              <div className="hud-tension-fill" style={{ width: `${tension}%` }} />
              <div className="hud-tension-marker" style={{ left: '80%' }} />
            </div>
            {tension > 80 && (
              <div className="hud-text-xs font-bold" style={{ color: 'var(--hud-danger)' }}>
                ⚠ 拉力過高！魚線快斷了
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
};