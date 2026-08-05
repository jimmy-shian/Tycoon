import { useEffect } from 'react';
import { useGameStore } from '../state/gameStore';

/**
 * Keyboard shortcuts for 3D Ocean Fishery:
 * - Space / Enter: Cast rod or reel in line
 * - Escape: Close open modals or cancel waiting state
 * - 1/S: Shop modal
 * - 2/K: Kitchen modal
 * - 3/M: Market modal
 * - 4/E: Encyclopedia modal
 */
export function useKeyboard() {
  const {
    fishingState,
    activeModal,
    castRod,
    reelIn,
    cancelFishing,
    setActiveModal
  } = useGameStore.getState();

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      // Ignore when typing in input fields
      if (['INPUT', 'TEXTAREA', 'SELECT'].includes((e.target as HTMLElement).tagName)) {
        return;
      }

      const store = useGameStore.getState();

      if (e.code === 'Space' || e.code === 'Enter') {
        e.preventDefault();
        if (store.fishingState === 'idle') {
          store.castRod();
        } else if (store.fishingState === 'biting' || store.fishingState === 'reeling') {
          store.reelIn();
        }
      } else if (e.code === 'Escape') {
        if (store.activeModal) {
          store.setActiveModal(null);
        } else if (store.fishingState === 'waiting') {
          store.cancelFishing();
        }
      } else if (e.key === '1' || e.key === 's' || e.key === 'S') {
        store.setActiveModal(store.activeModal === 'shop' ? null : 'shop');
      } else if (e.key === '2' || e.key === 'k' || e.key === 'K') {
        store.setActiveModal(store.activeModal === 'kitchen' ? null : 'kitchen');
      } else if (e.key === '3' || e.key === 'm' || e.key === 'M') {
        store.setActiveModal(store.activeModal === 'market' ? null : 'market');
      } else if (e.key === '4' || e.key === 'e' || e.key === 'E') {
        store.setActiveModal(store.activeModal === 'encyclopedia' ? null : 'encyclopedia');
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);
}
