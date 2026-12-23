/**
 * The belts and zones of the gas giant from north to south, uneven like the real thing: the sine
 * of the latitude where each begins, its tone (0 dark belt, 1 pale zone) and its warmth
 * (0 blue-grey, 1 sand).
 */
export const PLANET_BELTS: readonly (readonly [from: number, tone: number, warmth: number])[] = [
  [1, 0.34, 0.05],
  [0.84, 0.56, 0.2],
  [0.69, 0.26, 0.22],
  [0.56, 0.72, 0.5],
  [0.43, 0.2, 0.72],
  [0.2, 0.92, 0.55],
  [-0.03, 0.72, 0.8],
  [-0.13, 0.22, 0.62],
  [-0.3, 0.8, 0.45],
  [-0.5, 0.36, 0.3],
  [-0.72, 0.5, 0.08],
];
