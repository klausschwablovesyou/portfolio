import type { WebGLRenderer } from 'three';

/**
 * Something costly that is computed once, on the GPU, and only looked up afterwards. It is done
 * a piece at a time, so that it never holds up a frame.
 */
export interface Bake {
  /** Compiles the shaders ahead, without blocking where the browser can do that. */
  compile(renderer: WebGLRenderer): Promise<unknown>;
  /** Computes the next piece, if there is one left. True when everything is done. */
  step(renderer: WebGLRenderer): boolean;
  /** Computes everything that is left at once: for the moment when the result is needed and not there yet. */
  finish(renderer: WebGLRenderer): void;
  /** Throws the result away: the next steps compute all of it again. */
  restart(): void;
}
