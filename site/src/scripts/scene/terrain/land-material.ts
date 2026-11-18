import { Color, DoubleSide, ShaderMaterial } from 'three';
import { SCENE_LIGHT } from '../scene-light';
import type { LandUniforms } from './land-uniforms';
import { landFragment } from './shaders/land.fragment.glsl';
import { landVertex } from './shaders/land.vertex.glsl';

/** The mountains: displaced and lit per pixel from the baked land. */
export class LandMaterial extends ShaderMaterial {
  public constructor(land: LandUniforms) {
    super({
      vertexShader: landVertex,
      fragmentShader: landFragment,
      uniforms: {
        ...land,
        // The haze the land fades into is darker than the glow of the sky behind it, so every
        // ridge, the last one included, stands against the horizon as a silhouette.
        uHazeCool: { value: new Color('#16303F') },
        uHazeWarm: { value: new Color('#4D3F42') },
        uSunDir: { value: SCENE_LIGHT.sun },
        uRock: { value: new Color('#33485A') },
        uPale: { value: new Color('#7E98A8') },
        uSun: { value: SCENE_LIGHT.sunColor },
        // the light of the sky, not a surface colour: what the slopes in shadow are seen by
        uSkyFill: { value: new Color('#6B93B4').multiplyScalar(0.55) },
      },
      side: DoubleSide,
    });
  }

  /** The bake is in a buffer of 8 bits: its normal is stored shifted. */
  public readFrom8Bits(): void {
    this.defines = { BAKE_8BIT: '' };
    this.needsUpdate = true;
  }
}
