import React from 'react';
import { useGameStore } from '../../state/gameStore';

export const Notification: React.FC = () => {
  const { floatingNotices } = useGameStore();

  return (
    <div className="absolute bottom-16 left-3 flex flex-col gap-1.5 pointer-events-none z-10 max-w-xs">
      {floatingNotices.map((notice) => (
        <div
          key={notice.id}
          className="hud-notice flex items-center gap-2"
        >
          <span
            className="inline-flex h-1.5 w-1.5 rounded-full flex-shrink-0"
            style={{ background: notice.color }}
          />
          <span style={{ color: notice.color }}>{notice.text}</span>
        </div>
      ))}
    </div>
  );
};