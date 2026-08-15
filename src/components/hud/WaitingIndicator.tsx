import React from 'react';
import { useGameStore } from '../../state/gameStore';

export const WaitingIndicator: React.FC = () => {
  const { fishingState } = useGameStore();

  if (fishingState !== 'waiting') return null;

  return (
    <div className="absolute top-1/2 left-3 -translate-y-1/2 pointer-events-none z-10">
      <div className="hud-panel px-3 py-2 hud-text-xs flex items-center gap-2" style={{ fontFamily: 'var(--font-mono)' }}>
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="w-4 h-4 animate-spin" style={{ color: 'var(--hud-amber)' }}>
          <circle cx="12" cy="12" r="10" opacity="0.25" />
          <path d="M12 2a10 10 0 0 1 10 10" />
        </svg>
        <span style={{ color: 'var(--hud-text-secondary)' }}>等待魚訊中 (按 Esc 取消)</span>
      </div>
    </div>
  );
};