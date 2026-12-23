import { ShaderMaterial, type Vector2 } from 'three';
import type { CosmosUniforms } from '../cosmos-uniforms';
import type { GasBuffer } from './gas-buffer';
import { skyFragment } from './shaders/sky.fragment.glsl';
import { skyVertex } from './shaders/sky.vertex.glsl';

/** On screen: the enlarged gas, plus the faintest stars as specks of dust at full resolution. */
export class SkyMaterial extends ShaderMaterial {
  /** on an 8-bit canvas, the strength of the noise that breaks up the steps of slow gradients */
  private static readonly DITHER = 1.5 / 255;

  /** look: where the camera points; perDepth: how much of the camera's travel the sky follows */
  public constructor(cosmos: CosmosUniforms, gas: GasBuffer, eightBit: boolean, look: Vector2, perDepth: { value: number }) {
    super({
      vertexShader: skyVertex,
      fragmentShader: skyFragment,
      defines: eightBit ? { GAS_SQRT: '' } : {},
      depthTest: false,
      depthWrite: false,
      uniforms: {
        tGas: { value: gas.texture },
        uRect: gas.rect,
        uTime: cosmos.uTime,
        uTravel: cosmos.uTravel,
        uLook: { value: look },
        uPerDepth: perDepth,
        uAspect: { value: 1 },
        uViewPx: { value: 900 },
        uRatio: { value: 1 },
        uDither: { value: 0 },
      },
    });
  }

  /** viewHeight: in CSS pixels; pixelRatio: device pixels per CSS pixel */
  public setView(aspect: number, viewHeight: number, pixelRatio: number): void {
    this.uniforms.uAspect.value = aspect;
    this.uniforms.uViewPx.value = viewHeight;
    this.uniforms.uRatio.value = pixelRatio;
  }

  /** on: the picture goes straight to the 8-bit canvas */
  public set dithered(on: boolean) {
    this.uniforms.uDither.value = on ? SkyMaterial.DITHER : 0;
  }
}
