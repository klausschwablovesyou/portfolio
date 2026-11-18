import { ShaderMaterial } from 'three';
import type { GraphUniforms } from './graph-uniforms';
import { lineFragment } from './shaders/line.fragment.glsl';
import { lineVertex } from './shaders/line.vertex.glsl';

/** Thin lines of a constant width in pixels, that draw themselves in and carry packets of light. */
export class LineMaterial extends ShaderMaterial {
  public constructor({ uReveal, uTime, uFade, uUnitsPerPx, uStretch }: GraphUniforms) {
    super({
      vertexShader: lineVertex,
      fragmentShader: lineFragment,
      transparent: true,
      uniforms: { uReveal, uTime, uFade, uUnitsPerPx, uStretch },
    });
  }
}
