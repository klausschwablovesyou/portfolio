import { Color, ShaderMaterial, type Texture } from 'three';
import { SCENE_LIGHT } from '../scene-light';
import { steelFragment } from './shaders/steel.fragment.glsl';
import { steelVertex } from './shaders/steel.vertex.glsl';

/**
 * Steel is recognised by contrast: it has no lights of its own to answer to, it mirrors the dusk
 * around it, dark right beside bright (a night sky, a thin horizon with black ground under it, a
 * pale light behind the viewer, the low sun). The bevels are ground hollow, so each shows a whole
 * strip of those surroundings, and the plate is blued and brushed in straight lines.
 */
export class SteelMaterial extends ShaderMaterial {
  /** detail: the shared noise (see DetailNoise) */
  public constructor(detail: Texture) {
    super({
      vertexShader: steelVertex,
      fragmentShader: steelFragment,
      uniforms: {
        tDetail: { value: detail },
        uSunDir: { value: SCENE_LIGHT.sun },
        uSun: { value: SCENE_LIGHT.sunColor },
        uZenith: { value: new Color('#0B1B26') },
        uSoft: { value: new Color('#B4CBD8') },
        uCool: { value: new Color('#5E9CB4') },
        uWarm: { value: new Color('#E0A06A') },
        uGroundTone: { value: new Color('#04080B') },
        uPlanet: { value: new Color('#D9C7A0') },
      },
    });
  }
}
