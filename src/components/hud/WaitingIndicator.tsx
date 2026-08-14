import React from 'react';
import { useGameStore } from '../../state/gameStore';

export const WaitingIndicator: React.FC = () => {
  const { fishingState } = useGameStore();

  if (fishingState !== 'waiting') return null;

  return (
    <div className="absolute top-1/2 left-3 -translate-y-1/2 pointer-events-none z-10">
      <div className="hud-panel px-2.5 py-1.5 hud-text-xs" style={{ fontFamily: 'var(--font-mono)', opacity: 0.6 }}>
        等待魚訊 (Esc 取消)
      </div>
    </div>
  );
};
