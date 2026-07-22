import { useEffect, useRef } from 'react';
import { useGameStore } from '../state/gameStore';
import { getDistance } from '../utils/math';

/**
 * Hook to handle real-time WASD & Arrow Key inputs.
 * Uses requestAnimationFrame for continuous, ultra-smooth movement.
 */
export function useKeyboard() {
  const movePlayer = useGameStore((state) => state.movePlayer);
  const setPlayerMoving = useGameStore((state) => state.setPlayerMoving);
  const setActiveModal = useGameStore((state) => state.setActiveModal);
  
  // Track held-down keys
  const keysPressed = useRef<Record<string, boolean>>({});
  const animationFrameId = useRef<number | null>(null);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      // Prevent scrolling for game controls
      if (['Space', 'ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight'].includes(e.code)) {
        e.preventDefault();
      }

      keysPressed.current[e.key.toLowerCase()] = true;
      keysPressed.current[e.code.toLowerCase()] = true; // also capture code for safety

      // Check interaction keys
      if (['e', 'space', 'enter'].includes(e.key.toLowerCase()) || e.code === 'Space' || e.code === 'Enter') {
        const state = useGameStore.getState();
        const player = state.player;

        // Check proximity to Upgrades: (1300, 200)
        const distToUpgrades = getDistance(player.x, player.y, 1300, 200);
        if (distToUpgrades < 65) {
          setActiveModal(state.activeModal === 'upgrades' ? 'none' : 'upgrades');
          return;
        }

        // Check proximity to Recruitment: (750, 480)
        const distToRecruit = getDistance(player.x, player.y, 750, 480);
        if (distToRecruit < 65) {
          setActiveModal(state.activeModal === 'recruitment' ? 'none' : 'recruitment');
          return;
        }

        // Check proximity to Dressing Room: (150, 200)
        const distToDressing = getDistance(player.x, player.y, 150, 200);
        if (distToDressing < 65) {
          setActiveModal(state.activeModal === 'outfit' || state.activeModal === 'dressingRoom' ? 'none' : 'outfit');
          return;
        }
      }
    };

    const handleKeyUp = (e: KeyboardEvent) => {
      keysPressed.current[e.key.toLowerCase()] = false;
      keysPressed.current[e.code.toLowerCase()] = false;
    };

    window.addEventListener('keydown', handleKeyDown);
    window.addEventListener('keyup', handleKeyUp);

    // Continuous tick for player movement
    const tickMovement = () => {
      let dx = 0;
      let dy = 0;
      const speed = 6; // movement units per frame (smooth)

      if (keysPressed.current['w'] || keysPressed.current['arrowup']) {
        dy = -speed;
      }
      if (keysPressed.current['s'] || keysPressed.current['arrowdown']) {
        dy = speed;
      }
      if (keysPressed.current['a'] || keysPressed.current['arrowleft']) {
        dx = -speed;
      }
      if (keysPressed.current['d'] || keysPressed.current['arrowright']) {
        dx = speed;
      }

      const state = useGameStore.getState();
      const joystickVector = state.player.joystickVector;

      if (joystickVector) {
        dx = joystickVector.x * speed;
        dy = joystickVector.y * speed;
      }

      // Diagonal speed correction (keyboard only)
      if (dx !== 0 && dy !== 0 && !joystickVector) {
        dx *= 0.7071;
        dy *= 0.7071;
      }

      if (dx !== 0 || dy !== 0) {
        movePlayer(dx, dy);
      } else {
        setPlayerMoving(false);
      }

      animationFrameId.current = requestAnimationFrame(tickMovement);
    };

    animationFrameId.current = requestAnimationFrame(tickMovement);

    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      window.removeEventListener('keyup', handleKeyUp);
      if (animationFrameId.current) {
        cancelAnimationFrame(animationFrameId.current);
      }
    };
  }, [movePlayer, setPlayerMoving, setActiveModal]);
}
