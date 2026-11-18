import { HalfFloatType, LinearFilter, WebGLRenderTarget } from 'three';

/** A render target that holds linear light in half floats, so dark gradients do not band. */
export class HalfFloatTarget extends WebGLRenderTarget {
  /** samples: per pixel, 0 for none; depth: with a depth buffer */
  public constructor(samples = 0, depth = false) {
    super(4, 4, {
      type: HalfFloatType,
      minFilter: LinearFilter,
      magFilter: LinearFilter,
      depthBuffer: depth,
      samples,
    });
  }
}
