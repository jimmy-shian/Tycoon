import React from 'react';
import { StationConfig } from '../config/stations';
import { Lock } from 'lucide-react';

interface StationLabelProps {
  station: StationConfig;
  activeLabel: string;
  isLocked: boolean;
  lockCost?: number;
}

export function StationLabel({ station, activeLabel, isLocked, lockCost = 500 }: StationLabelProps) {
  return (
    <div className="absolute -top-16 left-1/2 -translate-x-1/2 z-40 bg-zinc-950/95 text-zinc-100 text-xl px-4 py-2 rounded-xl border-2 border-emerald-800 shadow-[0_8px_20px_rgba(0,0,0,0.7)] font-sans font-black text-center whitespace-nowrap animate-bounce">
      {isLocked ? (
        <span className="flex items-center gap-1.5 text-amber-400 font-bold">
          <Lock className="w-5 h-5 text-red-500" /> 解鎖{station.name.split(' ')[0]} (${lockCost})
        </span>
      ) : (
        <span>{activeLabel}</span>
      )}
    </div>
  );
}
