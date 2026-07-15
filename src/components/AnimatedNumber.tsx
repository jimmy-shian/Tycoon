import { useEffect, useMemo, useRef, useState } from "react";
import { useCountUp } from "../hooks/useCountUp";

export interface AnimatedNumberProps {
  value: number;
  format?: (value: number) => string;
  className?: string;
  durationMs?: number;
  prefix?: string;
}

type FlashState = "idle" | "up" | "down";

export function AnimatedNumber({
  value,
  format,
  className,
  durationMs,
  prefix,
}: AnimatedNumberProps) {
  const { displayValue } = useCountUp(value, { durationMs });
  const [flash, setFlash] = useState<FlashState>("idle");
  const prevRef = useRef(value);
  const flashKeyRef = useRef(0);
  const [flashKey, setFlashKey] = useState(0);
  const timerRef = useRef<number | null>(null);

  useEffect(() => {
    const prev = prevRef.current;
    if (value > prev) {
      setFlash("up");
    } else if (value < prev) {
      setFlash("down");
    } else {
      setFlash("idle");
    }
    prevRef.current = value;

    if (value !== prev) {
      flashKeyRef.current += 1;
      setFlashKey(flashKeyRef.current);
    }

    if (timerRef.current !== null) {
      window.clearTimeout(timerRef.current);
    }
    timerRef.current = window.setTimeout(() => {
      setFlash("idle");
      timerRef.current = null;
    }, 300);

    return () => {
      if (timerRef.current !== null) {
        window.clearTimeout(timerRef.current);
        timerRef.current = null;
      }
    };
  }, [value]);

  const classes = useMemo(() => {
    const base = className ?? "";
    const dir =
      flash === "up" ? " animated-number--up" : flash === "down" ? " animated-number--down" : "";
    return `${base} animated-number${dir}`.trim();
  }, [className, flash]);

  const text = useMemo(() => {
    const rounded = Math.round(displayValue);
    const formatted = format ? format(rounded) : rounded.toLocaleString("en-US");
    return prefix ? `${prefix}${formatted}` : formatted;
  }, [displayValue, format, prefix]);

  return (
    <span
      key={flashKey}
      className={classes}
      aria-label={text}
    >
      {text}
    </span>
  );
}
