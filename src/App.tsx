import React from 'react';
import { useGameStore } from './state/gameStore';
import { useGameLoop } from './hooks/useGameLoop';
import { ThreeCanvas } from './components/ThreeCanvas';
import { FishingHUD } from './components/FishingHUD';
import { OceanShopModal } from './components/OceanShopModal';
import { KitchenModal } from './components/KitchenModal';
import { MarketModal } from './components/MarketModal';
import { EncyclopediaModal } from './components/EncyclopediaModal';

export default function App() {
  // Start high-precision 60 FPS game loop
  useGameLoop();

  const { activeModal } = useGameStore();

  return (
    <div className="relative w-screen h-screen overflow-hidden bg-[#0e2338] font-sans select-none">
      {/* 3D Fixed Camera Three.js Ocean Canvas */}
      <ThreeCanvas />

      {/* Modern Glassmorphism Game HUD Overlay */}
      <FishingHUD />

      {/* Conditional Modals */}
      {activeModal === 'shop' && <OceanShopModal />}
      {activeModal === 'kitchen' && <KitchenModal />}
      {activeModal === 'market' && <MarketModal />}
      {activeModal === 'encyclopedia' && <EncyclopediaModal />}
    </div>
  );
}
