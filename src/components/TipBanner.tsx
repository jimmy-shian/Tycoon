import React, { useState, useEffect, useRef } from 'react';
import { useGameStore } from '../state/gameStore';
import { getContextualTip } from '../config/tips';
import { Info, X } from 'lucide-react';

export function TipBanner() {
  const state = useGameStore();
  const tip = getContextualTip(state);
  const [showTip, setShowTip] = useState(true);
  const lastTipRef = useRef(tip);

  useEffect(() => {
    if (tip !== lastTipRef.current) {
      setShowTip(true);
      lastTipRef.current = tip;
    }
  }, [tip]);

  if (!showTip) return null;

  return (
    <div className="absolute bottom-3 left-1/2 -translate-x-1/2 max-w-xl w-[calc(100%-1.5rem)] z-40 pointer-events-auto bg-zinc-950/95 border border-emerald-500/40 rounded-xl px-4 py-2.5 flex items-center gap-3 shadow-2xl max-h-[30%] overflow-y-auto backdrop-blur-md">
      <Info className="w-4 h-4 text-[#7bd88f] shrink-0 mt-0.5" />
      <div className="flex-grow text-[10px] sm:text-xs text-slate-100 font-bold leading-relaxed pr-6 text-left">
        {tip}
      </div>
      <button
        onClick={(e) => {
          e.stopPropagation();
          setShowTip(false);
        }}
        className="absolute top-2 right-2 text-slate-400 hover:text-white transition-colors p-1 cursor-pointer"
        title="關閉提示"
      >
        <X className="w-3.5 h-3.5" />
      </button>
    </div>
  );
}
