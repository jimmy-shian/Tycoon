import React from 'react';
import { useGameStore } from '../../state/gameStore';

interface ControlHintProps {
  label?: string;
  keys?: string[];
  icon?: string;
}

export const ControlHint: React.FC<ControlHintProps> = ({ label, keys, icon }) => {
  const { fishingState } = useGameStore();

  if (fishingState !== 'idle') return null;

  if (label && keys) {
    return (
      <div className="hud-panel flex items-center gap-2 px-3 py-2 pointer-events-auto">
        <span className="hud-text-sm" style={{ color: 'var(--hud-text-secondary)' }}>
          {icon && <span className="mr-1">{icon}</span>}
          {label}
        </span>
        <div className="hud-divider" />
        <div className="flex items-center gap-1">
          {keys.map((key, i) => (
            <React.Fragment key={i}>
              <kbd className="hud-hotkey">{key}</kbd>
              {i < keys.length - 1 && <span style={{ color: 'var(--hud-text-muted)' }}>+</span>}
            </React.Fragment>
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="absolute bottom-3 left-3 pointer-events-none z-10 flex flex-wrap items-center gap-2">
      <div className="hud-panel px-3 py-1.5 hud-text-xs flex items-center gap-2" style={{ fontFamily: 'var(--font-mono)' }}>
        <span className="flex items-center gap-1">
          <kbd className="hud-hotkey">WASD</kbd> 開船
        </span>
        <span style={{ color: 'var(--hud-text-muted)' }}>·</span>
        <span className="flex items-center gap-1">
          <kbd className="hud-hotkey">空白</kbd> 釣魚
        </span>
        <span style={{ color: 'var(--hud-text-muted)' }}>·</span>
        <span className="flex items-center gap-1">
          <kbd className="hud-hotkey">1-4</kbd> 選單
        </span>
      </div>
    </div>
  );
};