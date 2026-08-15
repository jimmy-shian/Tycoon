import { useEffect, useRef } from 'react';
import { useGameStore } from '../state/gameStore';
import { sceneRegistry } from '../state/sceneRegistry';

export function useKeyboard() {
  const keys = useRef<Record<string, boolean>>({});

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (['INPUT', 'TEXTAREA', 'SELECT'].includes((e.target as HTMLElement).tagName)) return;

      keys.current[e.code] = true;
      keys.current[e.key.toLowerCase()] = true;

      const store = useGameStore.getState();

      if (e.code === 'Space' || e.code === 'Enter') {
        e.preventDefault();
        if (store.activeModal) return;
        if (store.fishingState === 'idle') {
          const scene = sceneRegistry.current;
          if (scene) {
            const cursor = scene.getRodCursorPos();
            store.castRod(cursor.x, cursor.z);
          } else {
            store.castRod();
          }
        } else if (store.fishingState === 'biting' || store.fishingState === 'reeling') {
          store.reelIn();
        }
      } else if (e.code === 'Escape') {
        if (store.activeModal) {
          store.setActiveModal(null);
        } else if (store.fishingState === 'waiting') {
          store.cancelFishing();
        }
      } else if (e.code === 'Digit1' || e.code === 'F1') {
        e.preventDefault();
        store.setActiveModal(store.activeModal === 'shop' ? null : 'shop');
      } else if (e.code === 'Digit2' || e.code === 'F2') {
        e.preventDefault();
        store.setActiveModal(store.activeModal === 'kitchen' ? null : 'kitchen');
      } else if (e.code === 'Digit3' || e.code === 'F3') {
        e.preventDefault();
        store.setActiveModal(store.activeModal === 'market' ? null : 'market');
      } else if (e.code === 'Digit4' || e.code === 'F4') {
        e.preventDefault();
        store.setActiveModal(store.activeModal === 'encyclopedia' ? null : 'encyclopedia');
      }
    };

    const handleKeyUp = (e: KeyboardEvent) => {
      keys.current[e.code] = false;
      keys.current[e.key.toLowerCase()] = false;
    };

    window.addEventListener('keydown', handleKeyDown);
    window.addEventListener('keyup', handleKeyUp);
    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      window.removeEventListener('keyup', handleKeyUp);
    };
  }, []);

  useEffect(() => {
    let animId: number;

    const tick = () => {
      const scene = sceneRegistry.current;
      if (scene) {
        const store = useGameStore.getState();
        if (store.activeModal) {
          scene.setBoatMoveInput(0, 0);
        } else {
          const k = keys.current;
          const isKey = (code: string) => k[code] === true;

          let boatX = 0, boatZ = 0;
          // 直覺方向：W 前進（船頭朝 +Z），S 後退，A 左轉，D 右轉
          if (isKey('KeyW') || isKey('ArrowUp')) boatZ += 1;
          if (isKey('KeyS') || isKey('ArrowDown')) boatZ -= 1;
          if (isKey('KeyA') || isKey('ArrowLeft')) boatX -= 1;
          if (isKey('KeyD') || isKey('ArrowRight')) boatX += 1;

          if (boatX !== 0 && boatZ !== 0) {
            const norm = Math.sqrt(boatX * boatX + boatZ * boatZ);
            boatX /= norm;
            boatZ /= norm;
          }

          scene.setBoatMoveInput(boatX, boatZ);

          if (isKey('ShiftLeft') || isKey('ShiftRight')) {
            let curX = 0, curZ = 0;
            if (isKey('ArrowUp')) curZ += 1;
            if (isKey('ArrowDown')) curZ -= 1;
            if (isKey('ArrowLeft')) curX -= 1;
            if (isKey('ArrowRight')) curX += 1;
            if (curX !== 0 || curZ !== 0) {
              scene.moveRodCursor(curX * 0.25, curZ * 0.25);
            }
          }
        }
      }
      animId = requestAnimationFrame(tick);
    };

    animId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(animId);
  }, []);
}
