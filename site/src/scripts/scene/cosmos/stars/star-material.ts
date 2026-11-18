import { AdditiveBlending, ShaderMaterial, Vector2 } from 'three';
import type { CosmosUniforms } from '../cosmos-uniforms';
import { starFragment } from './shaders/star.fragment.glsl';
import { starVertex } from './shaders/star.vertex.glsl';

/** Stars as points of light that wrap around the camera as it travels, each in a box the size of the view at its depth. */
export class StarMaterial extends ShaderMaterial {
  private readonly span = new Vector2();

  public constructor({ uTime, uTravel, uPx, uGain }: CosmosUniforms) {
    super({
      vertexShader: starVertex,
      fragmentShader: starFragment,
      transparent: true,
      depthWrite: false,
      blending: AdditiveBlending,
      uniforms: { uTime, uTravel, uPx, uGain, uSpan: { value: null } },
    });
    this.uniforms.uSpan.value = this.span;
  }

  /** The size of the wrap box at depth 1: width and height. */
  public setSpan(width: number, height: number): void {
    this.span.set(width, height);
  }
}
