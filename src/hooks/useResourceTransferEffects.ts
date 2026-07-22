import { useEffect, useRef, useState } from 'react';
import { Backpack } from '../types/game';
import { ITEMS, ItemConfig } from '../config/items';

export interface FloatingEffect {
  id: string;
  text: string;
  x: number;
  y: number;
  colorClass: string;
}

export interface FlyingItem {
  id: string;
  type: string;
  x: number;
  y: number;
  targetX: number;
  targetY: number;
  progress: number;
}

/**
 * Unified custom hook to track backpack resource transfers for ALL items
 * (including Jam Factory apples, honey, jam, honeyJam as well as wood, planks, crates, water, milk, meat).
 * Triggers floating text indicators and flying particle animations automatically!
 */
export function useResourceTransferEffects(
  backpack: Backpack,
  playerX: number,
  playerY: number
) {
  const [effects, setEffects] = useState<FloatingEffect[]>([]);
  const [flyingItems, setFlyingItems] = useState<FlyingItem[]>([]);
  
  const lastBackpackRef = useRef<Backpack>({ ...backpack });

  useEffect(() => {
    const lastBp = lastBackpackRef.current;
    const newEffects: FloatingEffect[] = [];
    const newFlying: FlyingItem[] = [];

    (Object.keys(ITEMS) as (keyof Backpack)[]).forEach((itemId) => {
      const itemConfig = ITEMS[itemId];
      const currentAmount = backpack[itemId] || 0;
      const prevAmount = lastBp[itemId] || 0;
      const delta = currentAmount - prevAmount;

      if (delta > 0) {
        // Resource Picked Up or Collected -> Floating text over player
        newEffects.push({
          id: `${itemId}-add-${Math.random()}`,
          text: `+${delta} ${itemConfig.emoji}`,
          x: playerX,
          y: playerY - 30,
          colorClass: `${itemConfig.textColorClass} font-black text-lg drop-shadow-[0_2px_5px_rgba(0,0,0,0.85)] animate-float-text`,
        });

        // Flying particle from station drop location to player
        for (let i = 0; i < Math.min(6, delta); i++) {
          newFlying.push({
            id: `col-${itemId}-${Math.random()}`,
            type: itemId,
            x: itemConfig.dropLocation.x + (Math.random() * 20 - 10),
            y: itemConfig.dropLocation.y + (Math.random() * 20 - 10),
            targetX: playerX,
            targetY: playerY,
            progress: 0,
          });
        }
      } else if (delta < 0) {
        // Resource Deposited to Station -> Flying particle from player to station
        for (let i = 0; i < Math.min(6, Math.abs(delta)); i++) {
          newFlying.push({
            id: `dep-${itemId}-${Math.random()}`,
            type: itemId,
            x: playerX + (Math.random() * 10 - 5),
            y: playerY + (Math.random() * 10 - 5),
            targetX: itemConfig.depositLocation.x + (Math.random() * 20 - 10),
            targetY: itemConfig.depositLocation.y + (Math.random() * 20 - 10),
            progress: 0,
          });
        }
      }
    });

    if (newEffects.length > 0) {
      setEffects((prev) => [...prev, ...newEffects]);
      newEffects.forEach((ne) => {
        setTimeout(() => {
          setEffects((prev) => prev.filter((e) => e.id !== ne.id));
        }, 1400);
      });
    }

    if (newFlying.length > 0) {
      setFlyingItems((prev) => [...prev, ...newFlying]);
    }

    lastBackpackRef.current = { ...backpack };
  }, [
    backpack.wood,
    backpack.planks,
    backpack.crates,
    backpack.water,
    backpack.milk,
    backpack.meat,
    backpack.apple,
    backpack.honey,
    backpack.jam,
    backpack.honeyJam,
    playerX,
    playerY,
  ]);

// Particle animation loop
  useEffect(() => {
    let lastTime = Date.now();
    let frameId: number;

    const tick = () => {
      const now = Date.now();
      const delta = (now - lastTime) / 1000;
      lastTime = now;

      setFlyingItems((prev) =>
        prev
          .map((item) => ({
            ...item,
            progress: Math.min(1, item.progress + delta * 5), // 2x faster
          }))
          .filter((item) => item.progress < 1)
      );

      frameId = requestAnimationFrame(tick);
    };

    frameId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frameId);
  }, []);

  const addEffect = (effect: FloatingEffect) => {
    setEffects((prev) => [...prev, effect]);
    setTimeout(() => {
      setEffects((prev) => prev.filter((e) => e.id !== effect.id));
    }, 1500);
  };

  const addFlyingItems = (items: FlyingItem[]) => {
    setFlyingItems((prev) => [...prev, ...items]);
  };

  return {
    effects,
    flyingItems,
    addEffect,
    addFlyingItems,
  };
}
