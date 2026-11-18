/**
 * The measures of the landscape, in world units unless said otherwise.
 *
 * The baked stretch of land reaches from -halfWidth to halfWidth across (wide enough for the
 * far rows on a 21:9 screen), and from the nearest row at the start of the travel to the
 * farthest at its end. 1024 × 512 texels are about a quarter of a unit each; the finest detail
 * of the land is some ten times that.
 */
export const LAND = {
  /** samples along a row of the grid */
  cols: 200,
  /** distance of the first row from the camera */
  near: 6,
  far: 88,
  /** vertical field of view of the camera, in degrees */
  fov: 45,
  /** the camera never stands further back than this from its place at the end of the page */
  travel: 46,
  halfWidth: 136,
  /** width and height of the baked texture, in texels */
  bake: [1024, 512],
  /** heights are stored against this, so they also fit a buffer of 8 bits */
  maxHeight: 24,
} as const;
