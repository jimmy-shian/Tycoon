import { useEffect, useRef, useState } from "react";
import type { KeyboardControls } from "../hooks/useKeyboard";
import { useGameLoop } from "../hooks/useGameLoop";
import { useGameStore } from "../state/gameStore";
import { STATIONS } from "../config/stations";
import type { StationId } from "../types/game";
import { StationMarker } from "./StationMarker";
import type { Direction } from "../types/sprite";
import { PlayerSprite } from "./PlayerSprite";
import { VfxLayer } from "./VfxLayer";

const MOVE_SPEED = 0.0025;
const PROXIMITY_THRESHOLD = 0.08;
const BOUND_MIN = 0.03;
const BOUND_MAX = 0.97;
const LOOP_INTERVAL_MS = 16;

export interface GameSceneProps {
  controls: KeyboardControls;
  onNearbyStationChange: (stationId: StationId | null) => void;
}

interface Vec2 {
  x: number;
  y: number;
}

type Facing = Direction;

const MOUSE_DEAD_ZONE = 0.01;

function clamp(value: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, value));
}

function nearestStation(pos: Vec2): StationId | null {
  let nearest: StationId | null = null;
  let nearestDist = PROXIMITY_THRESHOLD;

  for (const station of STATIONS) {
    const dx = station.scene.x - pos.x;
    const dy = station.scene.y - pos.y;
    const dist = Math.hypot(dx, dy);
    if (dist <= nearestDist) {
      nearestDist = dist;
      nearest = station.id;
    }
  }

  return nearest;
}

export function GameScene({
  controls,
  onNearbyStationChange,
}: GameSceneProps): JSX.Element {
  const sceneRef = useRef<HTMLDivElement | null>(null);
  const positionRef = useRef<Vec2>({ x: 0.5, y: 0.5 });
  const nearbyStationRef = useRef<StationId | null>(null);
  const facingRef = useRef<Facing | null>(null);
  const movingRef = useRef(false);
  const pointerRef = useRef<{ pos: Vec2 | null; pressed: boolean }>({
    pos: null,
    pressed: false,
  });
  const [pos, setPos] = useState<Vec2>(positionRef.current);
  const [facing, setFacing] = useState<Facing | null>(null);
  const [isMoving, setIsMoving] = useState(false);
  const [nearby, setNearby] = useState<StationId | null>(null);
  const [mousePos, setMousePos] = useState<Vec2 | null>(null);
  const [mouseActive, setMouseActive] = useState(false);
  const sawmillBusy = useGameStore((s) => s.sawmillBusy);
  const crateUnlocked = useGameStore((s) => s.crateUnlocked);

  const updatePointer = (clientX: number, clientY: number): Vec2 | null => {
    const el = sceneRef.current;
    if (!el) return null;
    const rect = el.getBoundingClientRect();
    if (rect.width === 0 || rect.height === 0) return null;
    return {
      x: clamp((clientX - rect.left) / rect.width, 0, 1),
      y: clamp((clientY - rect.top) / rect.height, 0, 1),
    };
  };

  useEffect(() => {
    const el = sceneRef.current;
    if (!el) return;

    const onPointerDown = (e: PointerEvent) => {
      const p = updatePointer(e.clientX, e.clientY);
      if (p) {
        pointerRef.current = { pos: p, pressed: true };
        setMouseActive(true);
        setMousePos(p);
      }
    };

    const onPointerMove = (e: PointerEvent) => {
      if (!pointerRef.current.pressed) return;
      const p = updatePointer(e.clientX, e.clientY);
      if (p) {
        pointerRef.current.pos = p;
        setMousePos(p);
      }
    };

    const onPointerUp = () => {
      pointerRef.current.pressed = false;
      setMouseActive(false);
      setMousePos(null);
    };

    el.addEventListener("pointerdown", onPointerDown);
    window.addEventListener("pointermove", onPointerMove);
    window.addEventListener("pointerup", onPointerUp);
    return () => {
      el.removeEventListener("pointerdown", onPointerDown);
      window.removeEventListener("pointermove", onPointerMove);
      window.removeEventListener("pointerup", onPointerUp);
    };
  }, []);

  useGameLoop(() => {
    let dx = 0;
    let dy = 0;
    if (controls.left) dx -= 1;
    if (controls.right) dx += 1;
    if (controls.up) dy -= 1;
    if (controls.down) dy += 1;

    const { pos: mousePos, pressed } = pointerRef.current;
    if (pressed && mousePos) {
      const current = positionRef.current;
      const mdx = mousePos.x - current.x;
      const mdy = mousePos.y - current.y;
      if (Math.hypot(mdx, mdy) > MOUSE_DEAD_ZONE) {
        dx += mdx;
        dy += mdy;
      }
    }

    let nextFacing = facingRef.current;
    if (dx !== 0 || dy !== 0) {
      if (Math.abs(dx) >= Math.abs(dy)) {
        nextFacing = dx < 0 ? "left" : "right";
      } else {
        nextFacing = dy < 0 ? "up" : "down";
      }
    }

    const current = positionRef.current;
    let nextX = current.x;
    let nextY = current.y;
    let changed = false;

    if (dx !== 0 || dy !== 0) {
      const len = Math.hypot(dx, dy) || 1;
      nextX = clamp(current.x + (dx / len) * MOVE_SPEED, BOUND_MIN, BOUND_MAX);
      nextY = clamp(current.y + (dy / len) * MOVE_SPEED, BOUND_MIN, BOUND_MAX);
      if (nextX !== current.x || nextY !== current.y) changed = true;
    }

    if (changed) {
      positionRef.current = { x: nextX, y: nextY };
      setPos({ x: nextX, y: nextY });
    }

    const isMoving = (dx !== 0 || dy !== 0) && changed;
    if (isMoving !== movingRef.current) {
      movingRef.current = isMoving;
      setIsMoving(isMoving);
    }

    if (nextFacing !== facingRef.current) {
      facingRef.current = nextFacing;
      setFacing(nextFacing);
    }

    const nearest = nearestStation(positionRef.current);
    if (nearest !== nearbyStationRef.current) {
      nearbyStationRef.current = nearest;
      setNearby(nearest);
      onNearbyStationChange(nearest);
    }
  }, LOOP_INTERVAL_MS);

  return (
    <div
      className={`scene${mouseActive ? " scene--mouse" : ""}`}
      ref={sceneRef}
    >
      {mouseActive && mousePos && (
        <div
          className="mouse-target"
          style={{
            left: `${mousePos.x * 100}%`,
            top: `${mousePos.y * 100}%`,
          }}
          aria-hidden="true"
        >
          <span className="mouse-target__ring" />
        </div>
      )}

      {STATIONS.map((station) => {
        const isNearby = nearby === station.id;
        const isActive =
          (station.id === "sawmill" && sawmillBusy) ||
          (station.id === "woodArea" && sawmillBusy) ||
          (station.id === "sellStation" && sawmillBusy);
        const isLocked = station.id === "areaUnlock" && !crateUnlocked;

        return (
          <StationMarker
            key={station.id}
            station={station}
            nearby={isNearby}
            active={isActive}
            locked={isLocked}
          />
        );
      })}

      <VfxLayer />

      <div
        className="player"
        style={{
          left: `${pos.x * 100}%`,
          top: `${pos.y * 100}%`,
        }}
      >
        <PlayerSprite
          facing={facing}
          isMoving={isMoving}
          isInteracting={false}
        />
      </div>
    </div>
  );
}
