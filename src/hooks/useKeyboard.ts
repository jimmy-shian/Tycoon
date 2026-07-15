import { useEffect, useState } from "react";

export interface KeyboardControls {
  up: boolean;
  down: boolean;
  left: boolean;
  right: boolean;
  interact: boolean;
}

const KEY_MAP: Record<string, keyof KeyboardControls> = {
  arrowup: "up",
  w: "up",
  arrowdown: "down",
  s: "down",
  arrowleft: "left",
  a: "left",
  arrowright: "right",
  d: "right",
  e: "interact",
  " ": "interact",
  enter: "interact",
};

export function useKeyboardControls(): KeyboardControls {
  const [controls, setControls] = useState<KeyboardControls>({
    up: false,
    down: false,
    left: false,
    right: false,
    interact: false,
  });

  useEffect(() => {
    const setKey = (code: string, value: boolean) => {
      const key = KEY_MAP[code.toLowerCase()];
      if (!key) return;
      setControls((prev) =>
        prev[key] === value ? prev : { ...prev, [key]: value },
      );
    };

    const onDown = (e: KeyboardEvent) => {
      if (e.repeat) return;
      if (KEY_MAP[e.key.toLowerCase()]) e.preventDefault();
      setKey(e.key, true);
    };
    const onUp = (e: KeyboardEvent) => setKey(e.key, false);

    window.addEventListener("keydown", onDown);
    window.addEventListener("keyup", onUp);
    return () => {
      window.removeEventListener("keydown", onDown);
      window.removeEventListener("keyup", onUp);
    };
  }, []);

  return controls;
}
