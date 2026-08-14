import React from 'react';
import { useGameStore } from '../../state/gameStore';

export const ControlHint: React.FC = () => {
  const { fishingState } = useGameStore();

  if (fishingState !== 'idle') return null;

  return (
    <div className="absolute bottom-3 left-3 pointer-events-none z-10">
      <div className="hud-panel px-3 py-1.5 hud-text-xs" style={{ fontFamily: 'var(--font-mono)', opacity: 0.7 }}>
        WASD 開船 · 滑鼠瞄準 · 空白釣魚 · 1-4 開選單
      </div>
    </div>
  );
};
