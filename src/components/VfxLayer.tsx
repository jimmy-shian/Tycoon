/**
 * Canvas 2D overlay that renders the VFX particle system.
 *
 * Mounting:
 *  This component is mounted inside `.scene` (the GameScene container). It
 *  positions itself absolutely to cover the parent and listens for resize to
 *  keep the canvas backing store in sync with the CSS pixels (× devicePixelRatio).
 *
 * Data flow:
 *  - A single `VfxSystem` instance is created once via `useRef` and lives for
 *    the component's lifetime.
 *  - The component subscribes to the shared {@link VfxBus} (from useVfx).
 *    Each incoming event is pushed into the system via `system.emit(...)`.
 *  - A rAF loop calls `system.update(dt)` then redraws the entire canvas.
 *  - Pixel-art rendering: `imageSmoothingEnabled = false` + per-pixel snapping
 *    on squares (see {@link renderParticle}).
 *
 * Performance:
 *  - Backing store cleared each frame with `clearRect`.
 *  - Particles drawn directly (no shadowBlur / gradient per particle) so we
 *    stay well under the 200-particle budget at 60 FPS.
 *  - The canvas is CSS-sized to the parent but the backing store is scaled by
 *    `devicePixelRatio` for crisp rendering.
 *
 * @module VfxLayer
 */

import { useEffect, useRef } from "react";
import { BALANCE } from "../config/balance";
import { useVfx } from "../hooks/useVfx";
import { renderParticle, VfxSystem } from "../engine/vfx";
import type { VfxEvent } from "../types/vfx";

const MAX_DT_MS = 64;

export function VfxLayer(): JSX.Element {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const systemRef = useRef<VfxSystem | null>(null);
  const sizeRef = useRef<{ w: number; h: number; dpr: number }>({
    w: 1,
    h: 1,
    dpr: 1,
  });
  const vfx = useVfx();

  // 1. Allocate the system once.
  if (systemRef.current === null) {
    systemRef.current = new VfxSystem({
      maxParticles: BALANCE.vfx.maxParticles,
    });
  }

  // 2. Subscribe to the bus → translate events ⇒ system.emit (queue).
  useEffect(() => {
    const sys = systemRef.current;
    if (!sys) return;

    const onEvent = (ev: VfxEvent): void => {
      sys.emit(ev.type, ev.x, ev.y, {
        mode: ev.mode,
        duration: ev.duration,
      });
    };

    const unsub = vfx.subscribe(onEvent);
    return unsub;
  }, [vfx]);

  // 3. Set up canvas, rAF render loop, and resize observer.
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d", { alpha: true });
    if (!ctx) return;

    const resize = (): void => {
      const parent = canvas.parentElement;
      if (!parent) return;
      const rect = parent.getBoundingClientRect();
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const w = Math.max(1, Math.floor(rect.width));
      const h = Math.max(1, Math.floor(rect.height));
      canvas.width = w * dpr;
      canvas.height = h * dpr;
      canvas.style.width = `${w}px`;
      canvas.style.height = `${h}px`;
      sizeRef.current = { w, h, dpr };
    };
    resize();

    // Observe parent size → re-init backing store.
    let ro: ResizeObserver | null = null;
    if (typeof ResizeObserver !== "undefined") {
      ro = new ResizeObserver(() => resize());
      const parent = canvas.parentElement;
      if (parent) ro.observe(parent);
    } else {
      window.addEventListener("resize", resize);
    }

    // Render loop via requestAnimationFrame for smooth 60 FPS (even though the
    // store ticks at 250 ms, VFX must update every frame).
    let raf = 0;
    let last = performance.now();
    const pixelScale = BALANCE.vfx.pixelScale;
    const reducedMotionQuery = window.matchMedia(
      "(prefers-reduced-motion: reduce)",
    );

    const frame = (): void => {
      const now = performance.now();
      let dt = now - last;
      last = now;
      if (dt > MAX_DT_MS) dt = MAX_DT_MS; // tab switch guard

      const sys = systemRef.current;
      const { w, h, dpr } = sizeRef.current;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, w, h);

      // Respect prefers-reduced-motion: skip simulation + draw so screen stays
      // still. The bus still drains events but they don't progress visually.
      if (sys && !reducedMotionQuery.matches) {
        sys.update(dt / 1000);
        ctx.imageSmoothingEnabled = false;

        const particles = sys.particles;
        const len = particles.length;
        for (let i = 0; i < len; i++) {
          const p = particles[i];
          renderParticle(ctx, p, w, h, pixelScale);
        }
      }

      raf = window.requestAnimationFrame(frame);
    };
    raf = window.requestAnimationFrame(frame);

    return () => {
      if (raf) window.cancelAnimationFrame(raf);
      if (ro) ro.disconnect();
      else window.removeEventListener("resize", resize);
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      className="vfx-layer"
      aria-hidden="true"
    />
  );
}
