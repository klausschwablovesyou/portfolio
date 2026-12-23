import { FullscreenMaterial } from '../fullscreen/fullscreen-material';
import type { LandUniforms } from './land-uniforms';
import { landCoverFragment } from './shaders/land-cover.fragment.glsl';

/** Computes what lies on the baked land: light from the sky, layers of rock, snow and scree. */
export class LandCoverMaterial extends FullscreenMaterial {
  /** eightBit: the shape is in a buffer of 8 bits, its normal is stored shifted */
  public constructor(land: LandUniforms, amp: number, eightBit: boolean) {
    super(landCoverFragment, { tBake: land.tBake, uRect: land.uRect, uAmp: { value: amp } });
    if (eightBit) this.defines = { BAKE_8BIT: '' };
  }

  /** the height of the mountains */
  public set amp(value: number) {
    this.uniforms.uAmp.value = value;
  }
}
