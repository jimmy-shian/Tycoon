import { useEffect, useRef, useState } from "react";
import { clamp } from "../utils/math";

export interface CountUpOptions {
  durationMs?: number;
  minDurationMs?: number;
  maxDurationMs?: number;
}

export interface CountUpResult {
  displayValue: number;
  isAnimating: boolean;
}

function prefersReducedMotion(): boolean {
  if (typeof window === "undefined") return false;
  return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

function autoDuration(diff: number, min: number, max: number): number {
  const abs = Math.abs(diff);
  if (abs <= 5) return min + (max - min) * 0.3;
  if (abs <= 20) return min + (max - min) * 0.6;
  if (abs <= 100) return min + (max - min) * 0.85;
  return max;
}

function easeOutCubic(t: number): number {
  return 1 - Math.pow(1 - t, 3);
}

export function useCountUp(
  target: number,
  options: CountUpOptions = {},
): CountUpResult {
  const { durationMs, minDurationMs = 180, maxDurationMs = 700 } = options;
  const [displayValue, setDisplayValue] = useState(target);
  const [isAnimating, setIsAnimating] = useState(false);
  const startValueRef = useRef(target);
  const startTimeRef = useRef(0);
  const settledDurationRef = useRef(maxDurationMs);
  const rafRef = useRef<number | null>(null);
  const currentRef = useRef(target);
  const targetRef = useRef(target);

  useEffect(() => {
    targetRef.current = target;
    const from = currentRef.current;
    if (from === target) return;

    if (prefersReducedMotion()) {
      currentRef.current = target;
      startValueRef.current = target;
      setDisplayValue(target);
      setIsAnimating(false);
      return;
    }

    startValueRef.current = from;
    startTimeRef.current = performance.now();
    settledDurationRef.current =
      durationMs ?? autoDuration(target - from, minDurationMs, maxDurationMs);
    setIsAnimating(true);

    const step = (now: number) => {
      const elapsed = now - startTimeRef.current;
      const t = clamp(elapsed / settledDurationRef.current, 0, 1);
      const eased = easeOutCubic(t);
      const value = from + (target - from) * eased;
      currentRef.current = value;
      setDisplayValue(value);
      if (t < 1) {
        rafRef.current = window.requestAnimationFrame(step);
      } else {
        currentRef.current = target;
        setDisplayValue(target);
        setIsAnimating(false);
        rafRef.current = null;
      }
    };

    rafRef.current = window.requestAnimationFrame(step);

    return () => {
      if (rafRef.current !== null) {
        window.cancelAnimationFrame(rafRef.current);
        rafRef.current = null;
      }
    };
  }, [target, durationMs, minDurationMs, maxDurationMs]);

  useEffect(() => {
    return () => {
      if (rafRef.current !== null) {
        window.cancelAnimationFrame(rafRef.current);
      }
    };
  }, []);

  return { displayValue, isAnimating };
}
