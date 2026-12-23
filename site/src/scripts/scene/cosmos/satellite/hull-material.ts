import { DoubleSide, ShaderMaterial, type Texture } from 'three';
import { SCENE_LIGHT } from '../../scene-light';
import type { CosmosUniforms } from '../cosmos-uniforms';
import { hullFragment } from './shaders/hull.fragment.glsl';
import { hullVertex } from './shaders/hull.vertex.glsl';

/**
 * What the satellite is made of: gold and silver foil, solar cells, frame and white paint, told
 * apart by aPart. The sun comes from the front right; the foil is crumpled, so it breaks that
 * light into many small bright and dark facets, and a wing glints when it mirrors the sun.
 */
export class HullMaterial extends ShaderMaterial {
  /** detail: the shared noise (see DetailNoise); fade: 0–1, scales all the light of the body */
  public constructor(cosmos: CosmosUniforms, detail: Texture, fade: { value: number }) {
    super({
      vertexShader: hullVertex,
      fragmentShader: hullFragment,
      side: DoubleSide,
      // opaque, but sorted with the see-through things, so it is drawn after the stars and
      // covers the ones behind it
      transparent: true,
      uniforms: {
        tDetail: { value: detail },
        uLight: cosmos.uLight,
        uSun: { value: SCENE_LIGHT.sunColor },
        uFill: { value: SCENE_LIGHT.fillColor },
        uFade: fade,
      },
    });
  }
}
