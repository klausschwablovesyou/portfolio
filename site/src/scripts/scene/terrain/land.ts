/**
 * The measures of the landscape, in world units unless said otherwise.
 *
 * The baked stretch of land reaches from -halfWidth to halfWidth across (wide enough for the
 * far rows on a 21:9 screen), and from the nearest row at the start of the travel to the
 * farthest at its end. How finely it is baked and drawn: see LAND_RESOLUTION.
 */
export const LAND = {
  /** distance of the first row from the camera */
  near: 6,
  far: 88,
  /** vertical field of view of the camera, in degrees */
  fov: 45,
  /** the camera never stands further back than this from its place at the end of the page */
  travel: 46,
  halfWidth: 136,
  /** heights are stored against this, so they also fit a buffer of 8 bits */
  maxHeight: 24,
} as const;
