import React, { useEffect, useRef } from 'react';
import { OceanThreeScene } from '../engine/threeScene';
import { useGameStore } from '../state/gameStore';
import { sceneRegistry } from '../state/sceneRegistry';

export const ThreeCanvas: React.FC = () => {
  const containerRef = useRef<HTMLDivElement>(null);
  const sceneRef = useRef<OceanThreeScene | null>(null);
  const { fishingState } = useGameStore();

  useEffect(() => {
    if (!containerRef.current) return;

    const scene = new OceanThreeScene(containerRef.current);
    sceneRef.current = scene;
    sceneRegistry.current = scene;

    return () => {
      scene.destroy();
      sceneRef.current = null;
      sceneRegistry.current = null;
    };
  }, []);

  useEffect(() => {
    if (sceneRef.current) {
      sceneRef.current.setFishingState(fishingState);
    }
  }, [fishingState]);

  // Handle click-to-fish on canvas
  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;

    const handleClick = () => {
      const store = useGameStore.getState();
      if (store.activeModal) return;

      const scene = sceneRef.current;
      if (!scene) return;

      if (store.fishingState === 'idle') {
        const cursor = scene.getRodCursorPos();
        store.castRod(cursor.x, cursor.z);
      } else if (store.fishingState === 'biting' || store.fishingState === 'reeling') {
        store.reelIn();
      }
    };

    el.addEventListener('click', handleClick);
    return () => el.removeEventListener('click', handleClick);
  }, []);

  return (
    <div className="relative w-full h-full overflow-hidden bg-[#0e2338]">
      <div ref={containerRef} className="w-full h-full cursor-pointer" />
    </div>
  );
};
