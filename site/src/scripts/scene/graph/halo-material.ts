import { AdditiveBlending, ShaderMaterial } from 'three';
import type { GraphUniforms } from './graph-uniforms';
import { dotVertex } from './shaders/dot.vertex.glsl';
import { haloFragment } from './shaders/halo.fragment.glsl';

/** The light at an open head: a soft additive disc. */
export class HaloMaterial extends ShaderMaterial {
  public constructor({ uReveal, uTime, uFade, uPx, uScale }: GraphUniforms) {
    super({
      vertexShader: dotVertex,
      fragmentShader: haloFragment,
      transparent: true,
      depthTest: false,
      depthWrite: false,
      blending: AdditiveBlending,
      uniforms: { uReveal, uTime, uFade, uPx, uScale },
    });
  }
}
