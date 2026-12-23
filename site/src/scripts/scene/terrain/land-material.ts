import { Color, DoubleSide, ShaderMaterial, Vector3, type Texture } from 'three';
import { SCENE_LIGHT } from '../scene-light';
import type { Dusk } from './dusk';
import type { LandUniforms } from './land-uniforms';
import { landFragment } from './shaders/land.fragment.glsl';
import { landVertex } from './shaders/land.vertex.glsl';

/** The mountains: displaced and lit per pixel from the baked land. */
export class LandMaterial extends ShaderMaterial {
  /**
   * detail: the shared noise (see DetailNoise);
   * eightBit: the bake is in a buffer of 8 bits, its normal is stored shifted
   */
  public constructor(land: LandUniforms, dusk: Dusk, detail: Texture, eightBit: boolean) {
    super({
      defines: eightBit ? { BAKE_8BIT: '' } : {},
      vertexShader: landVertex,
      fragmentShader: landFragment,
      uniforms: {
        ...land,
        ...dusk.landUniforms,
        tDetail: { value: detail },
        uSunDir: { value: SCENE_LIGHT.sun },
        uRock: { value: new Color('#3A4A58') },
        uScree: { value: new Color('#4C5B66') },
        uSnow: { value: new Color('#C3D2DC') },
        // the light of the sky, not a surface colour: what the slopes in shadow are seen by
        uSkyFill: { value: new Color('#6B93B4').multiplyScalar(0.55) },
        uFillDir: { value: new Vector3(-0.62, 0.5, 0.6).normalize() },
      },
      side: DoubleSide,
    });
  }
}
