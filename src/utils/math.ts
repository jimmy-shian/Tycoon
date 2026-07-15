export function clamp(value: number, min: number, max: number): number {
  if (Number.isNaN(value)) return min;
  return Math.max(min, Math.min(max, value));
}

export function lerp(a: number, b: number, t: number): number {
  return a + (b - a) * t;
}

export function moveToward(current: number, target: number, maxStep: number): number {
  if (current < target) {
    return Math.min(current + maxStep, target);
  }
  if (current > target) {
    return Math.max(current - maxStep, target);
  }
  return target;
}

let idCounter = 0;
export function createId(prefix = "id"): string {
  idCounter += 1;
  return `${prefix}-${Date.now().toString(36)}-${idCounter.toString(36)}`;
}
