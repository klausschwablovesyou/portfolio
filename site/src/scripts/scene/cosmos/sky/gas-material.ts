import { Color, Vector2, type Vector4 } from 'three';
import { FullscreenMaterial } from '../../fullscreen/fullscreen-material';
import { INK } from '../../ink';
import { gasFragment } from './shaders/gas.fragment.glsl';

/**
 * The plane of a galaxy seen from inside: a broad band of light from stars too far to tell apart,
 * dust in front of it, thin gas around it. Baked: rgb = colour, a = how dense the star dust is there.
 */
export class GasMaterial extends FullscreenMaterial {
  /** rect: the stretch of the sky to bake (see GasBuffer); eightBit: store the colours as square roots, which 8 bits hold far better */
  public constructor(rect: { value: Vector4 }, eightBit: boolean) {
    const band = new Vector2(0.42, 0.91).normalize();
    super(gasFragment, {
      uRect: rect,
      // the page colour: the patches of it behind the text and the nav melt into the sky
      uVoid: { value: INK },
      // the light that is added to it; much more and the muted text on it drops under AA contrast
      uGas: { value: new Color('#1A3144') },
      uWarm: { value: new Color('#382E26') },
      uBand: { value: band },
      uBandAt: { value: band.dot(new Vector2(0.1, -0.08)) },
    });
    if (eightBit) this.defines = { GAS_SQRT: '' };
  }
}
