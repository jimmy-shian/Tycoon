import { useEffect, useRef } from "react";

export function useGameLoop(
  onTick: (dtMs: number) => void,
  intervalMs: number,
): void {
  const tickRef = useRef(onTick);
  tickRef.current = onTick;

  useEffect(() => {
    let timer: number | undefined;
    let last = performance.now();

    const start = () => {
      last = performance.now();
      timer = window.setInterval(() => {
        const now = performance.now();
        const dt = now - last;
        last = now;
        tickRef.current(dt);
      }, intervalMs);
    };

    const stop = () => {
      if (timer !== undefined) {
        window.clearInterval(timer);
        timer = undefined;
      }
    };

    const onVisibility = () => {
      if (document.hidden) {
        stop();
      } else {
        start();
      }
    };

    if (!document.hidden) start();
    document.addEventListener("visibilitychange", onVisibility);

    return () => {
      stop();
      document.removeEventListener("visibilitychange", onVisibility);
    };
  }, [intervalMs]);
}
