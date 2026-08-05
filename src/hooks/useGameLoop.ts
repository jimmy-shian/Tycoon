import { useEffect, useRef } from 'react';
import { useGameStore } from '../state/gameStore';

/**
 * High-precision game loop hook running on requestAnimationFrame.
 * Drives countdown timers, active buffs, and auto-fisher assistance.
 */
export function useGameLoop() {
  const tickGameLoop = useGameStore((state) => state.tickGameLoop);
  const lastTimeRef = useRef<number>(performance.now());

  useEffect(() => {
    let animationFrameId: number;

    const loop = (currentTime: number) => {
      const deltaTime = (currentTime - lastTimeRef.current) / 1000;
      lastTimeRef.current = currentTime;

      // Cap max delta time to 0.1s to avoid jumps when tab out
      const cappedDeltaSec = Math.min(deltaTime, 0.1);

      try {
        tickGameLoop(cappedDeltaSec);
      } catch (e) {
        console.error('[useGameLoop] tick error:', e);
      }

      animationFrameId = requestAnimationFrame(loop);
    };

    animationFrameId = requestAnimationFrame(loop);

    return () => {
      cancelAnimationFrame(animationFrameId);
    };
  }, [tickGameLoop]);
}
