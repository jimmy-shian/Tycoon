import React, { useEffect } from 'react';
import { useGameStore } from './state/gameStore';
import { useGameLoop } from './hooks/useGameLoop';
import { useKeyboard } from './hooks/useKeyboard';
import { GameCanvas } from './components/GameCanvas';
import { UpgradesPanel } from './components/UpgradesPanel';

export default function App() {
  // Boot up our custom real-time engines
  useGameLoop();
  useKeyboard();

  const { stats, setActiveModal } = useGameStore();

  // On first loading, automatically show instructions if they haven't harvested any wood yet
  useEffect(() => {
    if (stats.totalWoodHarvested === 0 && stats.totalMoneyEarned === 0) {
      setActiveModal('instructions');
    }
  }, [stats.totalWoodHarvested, stats.totalMoneyEarned, setActiveModal]);

  return (
    <div className="min-h-screen bg-transparent text-[#e0e7e1] flex flex-col items-center justify-between py-4 px-2 selection:bg-[#7bd88f] selection:text-black font-sans">
      {/* Main Game Visual Canvas */}
      <div className="w-full max-w-[800px] my-auto">
        <GameCanvas />
      </div>

      {/* Overlay Shop and Upgrades Modal */}
      <UpgradesPanel />

      {/* Footer / Control Instructions */}
      <footer className="w-full max-w-[800px] shrink-0 bg-[#0f1411]/90 border-2 border-[#32453a] p-4 rounded-2xl text-center text-xs sm:text-sm text-slate-300 space-y-2 shadow-2xl mt-4">
        <div className="flex flex-wrap justify-center gap-x-5 gap-y-2">
          <span className="flex items-center gap-1.5">
            <kbd className="px-1.5 py-0.5 bg-[#1f2a24] border border-[#32453a] rounded text-[10px] sm:text-xs font-mono text-[#7bd88f] font-black">W</kbd>
            <kbd className="px-1.5 py-0.5 bg-[#1f2a24] border border-[#32453a] rounded text-[10px] sm:text-xs font-mono text-[#7bd88f] font-black">A</kbd>
            <kbd className="px-1.5 py-0.5 bg-[#1f2a24] border border-[#32453a] rounded text-[10px] sm:text-xs font-mono text-[#7bd88f] font-black">S</kbd>
            <kbd className="px-1.5 py-0.5 bg-[#1f2a24] border border-[#32453a] rounded text-[10px] sm:text-xs font-mono text-[#7bd88f] font-black">D</kbd>
            <span className="text-slate-300 font-medium text-[11px] sm:text-xs">/ 方向鍵移動</span>
          </span>
          <span className="flex items-center gap-1.5">
            <kbd className="px-1.5 py-0.5 bg-[#1f2a24] border border-[#32453a] rounded text-[10px] sm:text-xs font-mono text-[#7bd88f] font-black">E</kbd>
            <kbd className="px-3 py-0.5 bg-[#1f2a24] border border-[#32453a] rounded text-[10px] sm:text-xs font-mono text-[#7bd88f] font-black">Space</kbd>
            <kbd className="px-2 py-0.5 bg-[#1f2a24] border border-[#32453a] rounded text-[10px] sm:text-xs font-mono text-[#7bd88f] font-black">Enter</kbd>
            <span className="text-slate-300 font-medium text-[11px] sm:text-xs">互動</span>
          </span>
          <span className="text-[#7bd88f] font-bold text-[11px] sm:text-xs">🖱️ 觸控或滑鼠可直接點擊站點 / 拖曳虛擬搖桿移動</span>
        </div>
        <p className="text-[10px] sm:text-xs text-slate-500 font-sans">
          © 2026 Timber Tycoon 版權所有 · 體驗最佳離線全自動休閒經營
        </p>
      </footer>
    </div>
  );
}
