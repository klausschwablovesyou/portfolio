import { HalfFloatType, LinearFilter, RGBAFormat, RGBFormat, UnsignedInt101111Type, WebGLRenderTarget } from 'three';

type LightTargetOptions = {
  /** store a pixel in 32 bits instead of 64 (see packedFloatBuffersSupported) */
  packed: boolean;
  /** per pixel, 0 for none */
  samples?: number;
  /** with a depth buffer */
  depth?: boolean;
};

/**
 * A render target that holds linear light in floats, so dark gradients do not band. Packed
 * (R11F_G11F_B10F) it holds the same light in half the memory, which is what makes a multisampled
 * picture affordable; it has no alpha and no negative numbers, so it is for light only.
 */
export class LightTarget extends WebGLRenderTarget {
  public constructor({ packed, samples = 0, depth = false }: LightTargetOptions) {
    super(4, 4, {
      ...(packed ? { type: UnsignedInt101111Type, format: RGBFormat } : { type: HalfFloatType, format: RGBAFormat }),
      minFilter: LinearFilter,
      magFilter: LinearFilter,
      depthBuffer: depth,
      samples,
    });
  }
}
