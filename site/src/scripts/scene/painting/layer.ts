import type { WebGLRenderer } from 'three';

/** A part of the picture that draws itself into whatever target is bound. */
export interface Layer {
  draw(renderer: WebGLRenderer): void;
}
