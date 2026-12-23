import { HalfFloatType, LinearFilter, UnsignedByteType, Vector4, WebGLRenderTarget, type Texture } from 'three';
import type { Bake } from '../../baking/bake';
import { StripBake } from '../../baking/strip-bake';
import { GasMaterial } from './gas-material';

/**
 * The gas is smooth, dim and as good as still, so it is computed once: all of the sky that the
 * page can ever show, a few hundred pixels to the height of the view, and only enlarged on
 * screen. That takes the noise, the costly part, out of the frame.
 *
 * Places on the sky are given in view heights, (0, 0) in the middle of the first screen.
 */
export class GasBuffer {
  /** pixels per view height */
  private static readonly RESOLUTION = 400;
  private static readonly STRIPS = 12;
  /** how far the float, the lean and the opening shot of the camera reach past the view: to each side, below, above */
  private static readonly MARGIN = { side: 0.06, below: 0.05, above: 0.07 };
  /** the sky is baked again only when the page shows this much more or less of it */
  private static readonly TOLERANCE = 0.02;

  /** the baked stretch of the sky: x and y of its lower left corner, width, height */
  public readonly rect = { value: new Vector4(0, 0, 0, 0) };

  private readonly material: GasMaterial;
  private readonly target: WebGLRenderTarget;
  private readonly strips: StripBake;

  /** eightBit: the GPU has no float buffers: the colours are stored as square roots, and whoever reads them has to know */
  public constructor(eightBit: boolean) {
    this.material = new GasMaterial(this.rect, eightBit);
    this.target = new WebGLRenderTarget(4, 4, {
      type: eightBit ? UnsignedByteType : HalfFloatType,
      minFilter: LinearFilter,
      magFilter: LinearFilter,
      depthBuffer: false,
    });
    this.strips = new StripBake(this.material, this.target, GasBuffer.STRIPS);
  }

  public get bake(): Bake {
    return this.strips;
  }

  /** The gas; empty until the bake is done. */
  public get texture(): Texture {
    return this.target.texture;
  }

  /** aspect: of the view; depth: how far down the sky moves from the top of the page to its end, in view heights */
  public resize(aspect: number, depth: number): void {
    const { MARGIN, RESOLUTION, TOLERANCE } = GasBuffer;
    const rect = this.rect.value;
    const width = aspect + 2 * MARGIN.side;
    const height = 1 + depth + MARGIN.below + MARGIN.above;
    if (Math.abs(width - rect.z) <= rect.z * TOLERANCE && Math.abs(height - rect.w) <= rect.w * TOLERANCE) return;
    rect.set(-width / 2, -0.5 - depth - MARGIN.below, width, height);
    this.target.setSize(Math.round(width * RESOLUTION), Math.round(height * RESOLUTION));
    this.strips.restart();
  }

  public dispose(): void {
    this.strips.dispose();
    this.material.dispose();
    this.target.dispose();
  }
}
