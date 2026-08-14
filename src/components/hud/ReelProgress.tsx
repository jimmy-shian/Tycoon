import React from 'react';
import { useGameStore } from '../../state/gameStore';

export const ReelProgress: React.FC = () => {
  const { fishingState, reelProgress } = useGameStore();

  if (fishingState !== 'biting' && fishingState !== 'reeling') return null;

  return (
    <div className="absolute bottom-6 left-1/2 -translate-x-1/2 pointer-events-none z-10">
      <div className="flex flex-col items-center gap-1">
        <div className="hud-label-clear hud-text-sm" style={{ color: 'var(--hud-amber)' }}>
          {fishingState === 'biting' ? '魚咬鉤！連按空白收線' : '搏魚中 繼續按'}
        </div>
        <div
          className="rounded-full h-3 overflow-hidden"
          style={{
            width: '12rem',
            background: 'rgba(15, 23, 42, 0.8)',
            border: '1px solid rgba(100, 116, 139, 0.4)',
          }}
        >
          <div
            className="h-full rounded-full transition-all duration-75"
            style={{
              width: `${Math.min(100, reelProgress)}%`,
              background: 'linear-gradient(to right, var(--hud-amber), var(--hud-emerald))',
            }}
          />
        </div>
      </div>
    </div>
  );
};
