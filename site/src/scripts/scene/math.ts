/* Small numeric helpers of the scene. */

/** Smoothstep of a value clamped to 0…1: eases in and out. */
export function smooth(value: number): number {
  const k = Math.min(1, Math.max(0, value));
  return k * k * (3 - 2 * k);
}

/** The value a part `k` (0…1) of the way from `a` to `b`. */
export function mix(a: number, b: number, k: number): number {
  return a + (b - a) * k;
}

/** Wraps v into -period/2 … period/2. */
export function wrap(v: number, period: number): number {
  return v - Math.floor(v / period + 0.5) * period;
}
