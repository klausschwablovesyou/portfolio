import { Vector2 } from 'three';
import { SCENE_LIGHT } from '../scene-light';

/**
 * Uniforms that every part of the background reads. The objects are shared, not copied, so one
 * write per frame reaches all the materials.
 */
export class CosmosUniforms {
  public readonly uTime = { value: 0 };
  /** where the camera is in the field, in world units; the field moves past, the camera stays */
  public readonly uTravel = { value: new Vector2() };
  /** device pixels per CSS pixel, times the size of the view against a 900 px tall one */
  public readonly uPx = { value: 1 };
  /** towards the sun, in view space (see ../scene-light.ts): low, to the right and behind, so everything is backlit */
  public readonly uLight = { value: SCENE_LIGHT.sun.clone() };
  /** x = gain, y = exponent of `emit` (see shaders/emit.glsl.ts) */
  public readonly uGain = { value: new Vector2(1, 1) };
}
