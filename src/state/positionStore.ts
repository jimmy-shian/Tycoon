import { Player, Worker, Deer } from '../types/game';

/**
 * Mutable singleton store for high-frequency entity positions.
 * This bypasses React/Zustand entirely — GameCanvas reads from here
 * inside requestAnimationFrame and updates DOM via CSS transform,
 * avoiding React re-renders for movement (the main freeze cause).
 *
 * State that changes infrequently (money, levels, inventory, modal)
 * stays in Zustand and triggers React re-render only when needed.
 */
class PositionStore {
  player: { x: number; y: number; facing: Player['facing']; isMoving: boolean } = {
    x: 450,
    y: 480,
    facing: 'down',
    isMoving: false,
  };
  workers: { id: string; x: number; y: number; facing: Worker['facing']; isMoving: boolean }[] = [];
  deers: { id: number; x: number; y: number; facing: Deer['facing'] }[] = [];

  setPlayer(x: number, y: number, facing: Player['facing'], isMoving: boolean) {
    this.player.x = x;
    this.player.y = y;
    this.player.facing = facing;
    this.player.isMoving = isMoving;
  }

  syncWorkers(workers: Worker[]) {
    // Resize array if count changed; otherwise mutate in place
    if (this.workers.length !== workers.length) {
      this.workers = workers.map(w => ({
        id: w.id,
        x: w.x,
        y: w.y,
        facing: w.facing,
        isMoving: w.isMoving,
      }));
    } else {
      for (let i = 0; i < workers.length; i++) {
        this.workers[i].id = workers[i].id;
        this.workers[i].x = workers[i].x;
        this.workers[i].y = workers[i].y;
        this.workers[i].facing = workers[i].facing;
        this.workers[i].isMoving = workers[i].isMoving;
      }
    }
  }

  syncDeers(deers: Deer[]) {
    if (this.deers.length !== deers.length) {
      this.deers = deers.map(d => ({
        id: d.id,
        x: d.x,
        y: d.y,
        facing: d.facing,
      }));
    } else {
      for (let i = 0; i < deers.length; i++) {
        this.deers[i].id = deers[i].id;
        this.deers[i].x = deers[i].x;
        this.deers[i].y = deers[i].y;
        this.deers[i].facing = deers[i].facing;
      }
    }
  }

  loadFromState(player: { x: number; y: number; facing: Player['facing']; isMoving: boolean }) {
    this.player.x = player.x;
    this.player.y = player.y;
    this.player.facing = player.facing;
    this.player.isMoving = player.isMoving;
  }
}

export const positionStore = new PositionStore();
