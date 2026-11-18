import { DoubleSide, ShaderMaterial } from 'three';
import { SCENE_LIGHT } from '../../scene-light';
import type { CosmosUniforms } from '../cosmos-uniforms';
import { hullFragment } from './shaders/hull.fragment.glsl';
import { hullVertex } from './shaders/hull.vertex.glsl';

/**
 * What the satellite is made of: foil, solar cells, frame and white paint, told apart by aPart.
 * Lit like everything else: a warm edge from the sun behind it, a faint cool fill from the
 * front, and a glint when a wing mirrors the sun.
 */
export class HullMaterial extends ShaderMaterial {
  /** fade: 0–1, scales all the light of the body */
  public constructor(cosmos: CosmosUniforms, fade: { value: number }) {
    super({
      vertexShader: hullVertex,
      fragmentShader: hullFragment,
      side: DoubleSide,
      // opaque, but sorted with the see-through things, so it is drawn after the stars and
      // covers the ones behind it
      transparent: true,
      uniforms: {
        uLight: cosmos.uLight,
        uSun: { value: SCENE_LIGHT.sunColor },
        uFill: { value: SCENE_LIGHT.fillColor },
        uFade: fade,
      },
    });
  }
}
