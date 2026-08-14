import { useGameStore } from './state/gameStore';
import { useGameLoop } from './hooks/useGameLoop';
import { useKeyboard } from './hooks/useKeyboard';
import { ThreeCanvas } from './components/ThreeCanvas';
import { HUDLayout } from './components/hud/HUDLayout';
import { OceanShopModal } from './components/modals/OceanShopModal';
import { KitchenModal } from './components/modals/KitchenModal';
import { MarketModal } from './components/modals/MarketModal';
import { EncyclopediaModal } from './components/modals/EncyclopediaModal';

export default function App() {
  useGameLoop();
  useKeyboard();

  const { activeModal } = useGameStore();

  return (
    <div className="relative w-screen h-screen overflow-hidden bg-[#0e2338] font-sans select-none">
      <ThreeCanvas />
      <HUDLayout />

      {activeModal === 'shop' && <OceanShopModal />}
      {activeModal === 'kitchen' && <KitchenModal />}
      {activeModal === 'market' && <MarketModal />}
      {activeModal === 'encyclopedia' && <EncyclopediaModal />}
    </div>
  );
}
