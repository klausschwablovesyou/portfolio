import { Color, ShaderMaterial } from 'three';
import { SCENE_LIGHT } from '../scene-light';
import { steelFragment } from './shaders/steel.fragment.glsl';
import { steelVertex } from './shaders/steel.vertex.glsl';

/**
 * Dark steel that has no lights of its own to answer to: it mirrors the dusk around it (a dark
 * sky, the glow of the horizon, the low sun behind it on the right), so the ground bevels flash
 * as it turns and the flats carry a soft brushed sheen.
 */
export class SteelMaterial extends ShaderMaterial {
  public constructor() {
    super({
      vertexShader: steelVertex,
      fragmentShader: steelFragment,
      uniforms: {
        uSunDir: { value: SCENE_LIGHT.sun },
        uSun: { value: SCENE_LIGHT.sunColor },
        uSky: { value: new Color('#16303F') },
        uSoft: { value: new Color('#9DB9CC') },
        uCool: { value: new Color('#2C5A6C') },
        uWarm: { value: new Color('#C98A55') },
        uGroundTone: { value: new Color('#070D12') },
      },
    });
  }
}
