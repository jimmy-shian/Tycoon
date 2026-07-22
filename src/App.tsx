import React, { useEffect } from 'react';
import { useGameStore } from './state/gameStore';
import { useGameLoop } from './hooks/useGameLoop';
import { useKeyboard } from './hooks/useKeyboard';
import { GameCanvas } from './components/GameCanvas';
import { UpgradesPanel } from './components/UpgradesPanel';

export default function App() {
  // Boot up custom real-time game loop & keyboard listener
  useGameLoop();
  useKeyboard();

  return (
    <div className="w-full h-full h-screen bg-[#111c15] text-[#e0e7e1] flex flex-col items-center justify-center p-0 sm:p-4 selection:bg-[#7bd88f] selection:text-black font-sans overflow-hidden">
      {/* Main Game Visual Canvas Box - Responsive Portrait & Landscape */}
      <div className="w-full h-full sm:max-w-[800px] sm:h-[88vh] sm:max-h-[620px] my-auto flex flex-col justify-center overflow-hidden">
        <GameCanvas />
      </div>

      {/* Overlay Shop and Upgrades Modal */}
      <UpgradesPanel />
    </div>
  );
}

