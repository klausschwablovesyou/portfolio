import { Color, ShaderMaterial, Vector2 } from 'three';
import { INK } from '../../ink';
import type { CosmosUniforms } from '../cosmos-uniforms';
import { gasFragment } from './shaders/gas.fragment.glsl';
import { skyVertex } from './shaders/sky.vertex.glsl';

/**
 * Thin gas with filaments and darker lanes, gathered in a broad band like the plane of a
 * galaxy. Drawn into a small buffer: rgb = colour, a = how dense the star dust is there.
 */
export class GasMaterial extends ShaderMaterial {
  /** look: where the camera points; perDepth: how much of the camera's travel the sky follows */
  public constructor(cosmos: CosmosUniforms, look: Vector2, perDepth: { value: number }) {
    const band = new Vector2(0.42, 0.91).normalize();
    super({
      vertexShader: skyVertex,
      fragmentShader: gasFragment,
      depthTest: false,
      depthWrite: false,
      uniforms: {
        uTime: cosmos.uTime,
        uTravel: cosmos.uTravel,
        // the page colour: the patches of it behind the text and the nav melt into the sky
        uVoid: { value: INK },
        // brightest the gas gets; any lighter and the muted text on it drops under AA contrast
        uGas: { value: new Color('#152C3D') },
        uWarm: { value: new Color('#2C261C') },
        uLook: { value: look },
        uBand: { value: band },
        uBandAt: { value: band.dot(new Vector2(0.1, -0.08)) },
        uPerDepth: perDepth,
        uAspect: { value: 1 },
      },
    });
  }

  public set aspect(value: number) {
    this.uniforms.uAspect.value = value;
  }

  /** For a buffer of 8 bits, which holds dark colours far better as square roots. */
  public storeSquareRoots(): void {
    this.defines = { GAS_SQRT: '' };
    this.needsUpdate = true;
  }
}
