import React, { useEffect, useRef } from 'react';
import { OceanThreeScene } from '../engine/threeScene';
import { useGameStore } from '../state/gameStore';

export const ThreeCanvas: React.FC = () => {
  const containerRef = useRef<HTMLDivElement>(null);
  const sceneRef = useRef<OceanThreeScene | null>(null);
  const { fishingState } = useGameStore();

  useEffect(() => {
    if (!containerRef.current) return;

    const scene = new OceanThreeScene(containerRef.current);
    sceneRef.current = scene;

    return () => {
      scene.destroy();
      sceneRef.current = null;
    };
  }, []);

  useEffect(() => {
    if (sceneRef.current) {
      sceneRef.current.setFishingState(fishingState);
    }
  }, [fishingState]);

  return (
    <div className="relative w-full h-full overflow-hidden bg-[#0e2338]">
      <div ref={containerRef} className="w-full h-full cursor-pointer" />
    </div>
  );
};
