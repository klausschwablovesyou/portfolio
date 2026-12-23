/** How finely the land is drawn and baked. */
export type LandResolution = {
  /** samples along a row of the grid */
  readonly cols: number;
  /** rows of the grid, from the camera to the horizon */
  readonly rows: number;
  /** width and height of the baked textures, in texels */
  readonly bake: readonly [number, number];
  /** pieces a texture is baked in: each a few milliseconds of work, so the frames stay smooth */
  readonly strips: number;
};

/**
 * On a large screen a crest is made of steps of some ten pixels, and a baked texel is an eighth
 * of a unit. The large grid stays under 65,536 vertices, so its index fits in 16 bits.
 */
export const LAND_RESOLUTION: Record<'small' | 'large', LandResolution> = {
  small: { cols: 200, rows: 64, bake: [1024, 512], strips: 32 },
  large: { cols: 420, rows: 150, bake: [2048, 1024], strips: 64 },
};
