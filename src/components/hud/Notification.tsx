import React from 'react';
import { useGameStore } from '../../state/gameStore';

export const Notification: React.FC = () => {
  const { floatingNotices } = useGameStore();

  return (
    <div className="absolute bottom-16 left-3 flex flex-col gap-1 pointer-events-none z-10 max-w-xs">
      {floatingNotices.map((notice) => (
        <div
          key={notice.id}
          className="hud-panel px-2.5 py-1.5 hud-text-sm font-semibold animate-fade-in"
          style={{ color: notice.color }}
        >
          {notice.text}
        </div>
      ))}
    </div>
  );
};
