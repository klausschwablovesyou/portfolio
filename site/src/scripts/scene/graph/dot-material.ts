import { ShaderMaterial } from 'three';
import { INK } from '../ink';
import type { GraphUniforms } from './graph-uniforms';
import { dotFragment } from './shaders/dot.fragment.glsl';
import { dotVertex } from './shaders/dot.vertex.glsl';

/** Commit dots: a ring of the line's colour around the colour of the page, or a filled dot. */
export class DotMaterial extends ShaderMaterial {
  public constructor({ uReveal, uTime, uFade, uPx, uScale }: GraphUniforms) {
    super({
      vertexShader: dotVertex,
      fragmentShader: dotFragment,
      transparent: true,
      depthTest: false,
      depthWrite: false,
      uniforms: { uReveal, uTime, uFade, uPx, uScale, uInk: { value: INK } },
    });
  }
}
