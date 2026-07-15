import { useEffect, useRef, useState } from "react";
import { useGameStore } from "../../state/gameStore";
import type { ToastMessage } from "../../types/game";
import { PixelIcon } from "./PixelIcon";
import { ICONS, type IconKey } from "../../assets/icons";

const TOAST_LIFETIME_MS = 2600;
const TOAST_LEAVE_MS = 150;
const STAGGER_BASE_MS = 40;
const STAGGER_CAP = 4;

const TONE_ICON: Record<ToastMessage["tone"], IconKey> = {
  success: "toastSuccess",
  warn: "toastWarn",
  error: "toastError",
  info: "toastInfo",
};

function ToastItem({
  toast,
  index,
  onDismiss,
}: {
  toast: ToastMessage;
  index: number;
  onDismiss: (id: string) => void;
}) {
  const [leaving, setLeaving] = useState(false);
  const lifetimeRef = useRef<number | null>(null);
  const leaveRef = useRef<number | null>(null);
  const staggerMs = Math.min(index, STAGGER_CAP) * STAGGER_BASE_MS;

  useEffect(() => {
    lifetimeRef.current = window.setTimeout(
      () => {
        setLeaving(true);
      },
      TOAST_LIFETIME_MS - TOAST_LEAVE_MS + staggerMs,
    );

    return () => {
      if (lifetimeRef.current !== null) {
        window.clearTimeout(lifetimeRef.current);
      }
      if (leaveRef.current !== null) {
        window.clearTimeout(leaveRef.current);
      }
    };
  }, [staggerMs]);

  const triggerDismiss = () => {
    if (leaving) return;
    if (lifetimeRef.current !== null) {
      window.clearTimeout(lifetimeRef.current);
      lifetimeRef.current = null;
    }
    setLeaving(true);
  };

  const handleAnimationEnd = () => {
    if (!leaving) return;
    onDismiss(toast.id);
  };

  return (
    <button
      type="button"
      className={`toast toast--${toast.tone}${leaving ? " is-leaving" : ""}`}
      style={{
        animationDelay: leaving ? undefined : `${staggerMs}ms`,
        animationFillMode: leaving ? "forwards" : "backwards",
      }}
      onAnimationEnd={handleAnimationEnd}
      onClick={triggerDismiss}
    >
      <span className="toast__icon" aria-hidden="true">
        <PixelIcon def={ICONS[TONE_ICON[toast.tone]]} size={16} />
      </span>
      <span className="toast__text">{toast.text}</span>
    </button>
  );
}

export function ToastStack() {
  const toasts = useGameStore((s) => s.toasts);
  const dismiss = useGameStore((s) => s.dismissToast);

  if (toasts.length === 0) return null;

  return (
    <div className="toast-stack" aria-live="polite" aria-atomic="false">
      {toasts.map((toast, i) => (
        <ToastItem
          key={toast.id}
          toast={toast}
          index={i}
          onDismiss={dismiss}
        />
      ))}
    </div>
  );
}
