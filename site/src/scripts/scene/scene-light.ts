import { Color, Vector3 } from 'three';

/**
 * The light of the scene. There is one sun, but two directions towards it, both in view space
 * (the cameras look down -z, x is to the right, y is up):
 *
 *  - `sun`, for the landscape and the steel star in front of it: low, to the right, behind the
 *    scene, so the mountains are backlit and the picture stays dark behind the text;
 *  - `nearSun`, for the bodies in space: from the same side, but from the front. Seen from
 *    behind, a ringed planet hides the near arc of its rings in its own shadow and reads as a
 *    ball in front of a hoop, and gold foil turns olive in the blue light of the sky. It comes
 *    from far enough to the side that a good part of every body stays dark.
 */
export const SCENE_LIGHT = {
  sun: new Vector3(0.61, 0.14, -0.78).normalize(),
  nearSun: new Vector3(0.75, 0.32, 0.58).normalize(),
  sunColor: new Color('#FFE3B5'),
  /** sky light from the front-left; always used at low strength */
  fillColor: new Color('#6FA7C4'),
} as const;
