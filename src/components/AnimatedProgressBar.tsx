import { useEffect, useRef, useState } from "react";

export interface AnimatedProgressBarProps {
  value: number;
  max?: number;
  label?: string;
  tone?: "accent" | "wood" | "money" | "info";
}

function prefersReducedMotion(): boolean {
  if (typeof window === "undefined") return false;
  return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

export function AnimatedProgressBar({
  value,
  max = 1,
  label,
  tone = "accent",
}: AnimatedProgressBarProps) {
  const targetRatio = max > 0 ? Math.max(0, Math.min(1, value / max)) : 0;
  const reducedMotion = prefersReducedMotion();
  const [displayPct, setDisplayPct] = useState(reducedMotion ? targetRatio * 100 : 0);
  const [isComplete, setIsComplete] = useState(false);
  const rafRef = useRef<number | null>(null);
  const startTimeRef = useRef(0);
  const startPctRef = useRef(0);
  const prevTargetRef = useRef(targetRatio * 100);
  const completeTimerRef = useRef<number | null>(null);

  useEffect(() => {
    if (completeTimerRef.current !== null) {
      window.clearTimeout(completeTimerRef.current);
      completeTimerRef.current = null;
    }

    const targetPct = targetRatio * 100;

    if (reducedMotion) {
      setDisplayPct(targetPct);
      setIsComplete(targetPct >= 100);
      prevTargetRef.current = targetPct;
      return;
    }

    const from = prevTargetRef.current;
    if (from === targetPct) return;

    startPctRef.current = from;
    startTimeRef.current = performance.now();
    const duration = 260;
    const wasComplete = isComplete;
    setIsComplete(false);

    const step = (now: number) => {
      const elapsed = now - startTimeRef.current;
      const t = Math.min(elapsed / duration, 1);
      const eased = 1 - Math.pow(1 - t, 3);
      const current = from + (targetPct - from) * eased;
      setDisplayPct(current);
      if (t < 1) {
        rafRef.current = window.requestAnimationFrame(step);
      } else {
        setDisplayPct(targetPct);
        prevTargetRef.current = targetPct;
        rafRef.current = null;
        if (targetPct >= 100 && !wasComplete) {
          setIsComplete(true);
          completeTimerRef.current = window.setTimeout(() => {
            setIsComplete(false);
            completeTimerRef.current = null;
          }, 600);
        }
      }
    };

    rafRef.current = window.requestAnimationFrame(step);

    return () => {
      if (rafRef.current !== null) {
        window.cancelAnimationFrame(rafRef.current);
        rafRef.current = null;
      }
    };
  }, [targetRatio, reducedMotion]);

  useEffect(() => {
    return () => {
      if (rafRef.current !== null) window.cancelAnimationFrame(rafRef.current);
      if (completeTimerRef.current !== null) window.clearTimeout(completeTimerRef.current);
    };
  }, []);

  const fillClass = `progress__fill progress__fill--${tone}${isComplete ? " progress__fill--complete" : ""}`;

  return (
    <div
      className="progress"
      role="progressbar"
      aria-valuemin={0}
      aria-valuemax={Math.round(max)}
      aria-valuenow={Math.round(value)}
      aria-label={label}
    >
      <div
        className={fillClass}
        style={{ width: `${displayPct}%` }}
      />
    </div>
  );
}
