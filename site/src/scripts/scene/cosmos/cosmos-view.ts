const FOV = 45;

/** The view of the background camera. */
export const COSMOS_VIEW = {
  /** vertical field of view, in degrees */
  fov: FOV,
  /** half the height of the view at depth 1; times a depth, half the height of the view there */
  halfHeight: Math.tan((FOV * Math.PI) / 360),
} as const;
