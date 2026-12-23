/** The measures of the throwing star, against its radius. */
export const SHURIKEN = {
  points: 4,
  outer: 1,
  /** radius of the notch between two points: this wide, the blades read as steel, not as a sparkle */
  notch: 0.37,
  /** half the thickness of the plate */
  half: 0.042,
  /** width of the ground edge, measured across it */
  bevel: 0.075,
  /** radius of the hole in the middle */
  hole: 0.13,
} as const;
