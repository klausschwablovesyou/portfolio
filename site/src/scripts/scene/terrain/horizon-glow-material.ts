import { ShaderMaterial, type Texture } from 'three';
import { SCENE_LIGHT } from '../scene-light';
import type { Dusk } from './dusk';
import { horizonGlowFragment } from './shaders/horizon-glow.fragment.glsl';
import { horizonGlowVertex } from './shaders/horizon-glow.vertex.glsl';

/**
 * The sky of the landscape is only its horizon: a glow that is opaque at and under the horizon,
 * warm towards the sun, and thins out upwards into the night, where the cosmos shows through.
 * A few thin clouds lie low in it, lit from below.
 */
export class HorizonGlowMaterial extends ShaderMaterial {
  /** detail: the shared noise (see DetailNoise) */
  public constructor(dusk: Dusk, detail: Texture) {
    super({
      vertexShader: horizonGlowVertex,
      fragmentShader: horizonGlowFragment,
      // see-through things are drawn after the land, whatever their order: the depth test is
      // what keeps the glow behind the mountains
      transparent: true,
      depthWrite: false,
      uniforms: {
        ...dusk.skyUniforms,
        tDetail: { value: detail },
        uSunDir: { value: SCENE_LIGHT.sun },
        uTime: { value: 0 },
      },
    });
  }

  public set time(seconds: number) {
    this.uniforms.uTime.value = seconds;
  }
}
