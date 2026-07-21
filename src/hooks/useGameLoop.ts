import { useEffect } from 'react';
import { useGameStore } from '../state/gameStore';
import { BALANCE } from '../config/balance';

/**
 * Custom hook to start and maintain the game loop.
 * Triggers the store tick action every 250ms.
 */
export function useGameLoop() {
  const tick = useGameStore((state) => state.tick);

  useEffect(() => {
    const interval = setInterval(() => {
      tick();
    }, BALANCE.tickMs);

    return () => {
      clearInterval(interval);
    };
  }, [tick]);
}
