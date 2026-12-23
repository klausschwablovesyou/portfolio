import { FullscreenMaterial } from '../fullscreen/fullscreen-material';
import { SCENE_LIGHT } from '../scene-light';
import type { LandUniforms } from './land-uniforms';
import { landBakeFragment } from './shaders/land-bake.fragment.glsl';

/** Computes the land: height, surface normal and a soft shadow for every texel of the bake. */
export class LandBakeMaterial extends FullscreenMaterial {
  /** eightBit: for a buffer of 8 bits, the normal, which can be negative, is stored shifted */
  public constructor(land: LandUniforms, amp: number, eightBit: boolean) {
    super(landBakeFragment, { uRect: land.uRect, uSunDir: { value: SCENE_LIGHT.sun }, uAmp: { value: amp } });
    if (eightBit) this.defines = { BAKE_8BIT: '' };
  }

  /** the height of the mountains */
  public set amp(value: number) {
    this.uniforms.uAmp.value = value;
  }
}
