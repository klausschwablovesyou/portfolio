import { Color, ShaderMaterial } from 'three';
import { SCENE_LIGHT } from '../scene-light';
import { horizonGlowFragment } from './shaders/horizon-glow.fragment.glsl';
import { horizonGlowVertex } from './shaders/horizon-glow.vertex.glsl';

/**
 * The sky of the landscape is only its horizon: a glow that is opaque at and under the horizon,
 * warm towards the sun, and thins out upwards into the night, where the cosmos shows through.
 */
export class HorizonGlowMaterial extends ShaderMaterial {
  public constructor() {
    super({
      vertexShader: horizonGlowVertex,
      fragmentShader: horizonGlowFragment,
      // see-through things are drawn after the land, whatever their order: the depth test is
      // what keeps the glow behind the mountains
      transparent: true,
      depthWrite: false,
      uniforms: {
        uHazeCool: { value: new Color('#1F4656') },
        uHazeWarm: { value: new Color('#C4835A') },
        uSunDir: { value: SCENE_LIGHT.sun },
        uSun: { value: SCENE_LIGHT.sunColor },
        uTeal: { value: new Color('#173B4B') },
      },
    });
  }
}
