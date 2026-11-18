import { ShaderMaterial, type Texture, type Vector2 } from 'three';
import type { CosmosUniforms } from '../cosmos-uniforms';
import { skyFragment } from './shaders/sky.fragment.glsl';
import { skyVertex } from './shaders/sky.vertex.glsl';

/** On screen: the enlarged gas, plus the faintest stars as specks of dust at full resolution. */
export class SkyMaterial extends ShaderMaterial {
  /** on an 8-bit canvas, the strength of the noise that breaks up the steps of slow gradients */
  private static readonly DITHER = 1.5 / 255;

  /** look: where the camera points; perDepth: how much of the camera's travel the sky follows */
  public constructor(cosmos: CosmosUniforms, look: Vector2, perDepth: { value: number }) {
    super({
      vertexShader: skyVertex,
      fragmentShader: skyFragment,
      depthTest: false,
      depthWrite: false,
      uniforms: {
        tGas: { value: null },
        uTime: cosmos.uTime,
        uTravel: cosmos.uTravel,
        uLook: { value: look },
        uPerDepth: perDepth,
        uViewPx: { value: 900 },
        uRatio: { value: 1 },
        uDither: { value: 0 },
      },
    });
  }

  public set gas(texture: Texture | null) {
    this.uniforms.tGas.value = texture;
  }

  /** viewHeight: in CSS pixels; pixelRatio: device pixels per CSS pixel */
  public setView(viewHeight: number, pixelRatio: number): void {
    this.uniforms.uViewPx.value = viewHeight;
    this.uniforms.uRatio.value = pixelRatio;
  }

  /** on: the picture goes straight to the 8-bit canvas */
  public set dithered(on: boolean) {
    this.uniforms.uDither.value = on ? SkyMaterial.DITHER : 0;
  }

  /** The gas buffer has 8 bits: its colours are stored as square roots. */
  public readSquareRoots(): void {
    this.defines = { GAS_SQRT: '' };
    this.needsUpdate = true;
  }
}
