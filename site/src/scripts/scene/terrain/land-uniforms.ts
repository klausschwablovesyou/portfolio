import { Vector4, type Texture } from 'three';
import { LAND } from './land';

/** What the bake and the land mesh both read: where the baked stretch lies, and where the grid is on it. */
export class LandUniforms {
  /** the baked land: height, normal and shadow (see shaders/land-bake.fragment.glsl.ts) */
  public readonly tBake = { value: null as Texture | null };
  /** what lies on the baked land (see shaders/land-cover.fragment.glsl.ts) */
  public readonly tCover = { value: null as Texture | null };
  /** x and depth of the first texel of the bake, then its width and depth */
  public readonly uRect = {
    value: new Vector4(
      -LAND.halfWidth,
      LAND.near - LAND.travel - 2,
      LAND.halfWidth * 2,
      LAND.far + 2 - (LAND.near - LAND.travel - 2),
    ),
  };
  /** how far the grid spreads sideways per unit of distance */
  public readonly uSpread = { value: 1 };
  public readonly uNear = { value: LAND.near as number };
  public readonly uFar = { value: LAND.far as number };
  /** the camera's way into the current row of the grid */
  public readonly uShift = { value: 0 };
  /** how far the camera is from where it stands at the end of the page (0 there, negative before) */
  public readonly uTravel = { value: 0 };
}
