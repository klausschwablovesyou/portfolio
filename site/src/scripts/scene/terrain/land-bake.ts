import { HalfFloatType, LinearFilter, UnsignedByteType, WebGLRenderTarget, type Texture } from 'three';
import type { Bake } from '../baking/bake';
import { StripBake } from '../baking/strip-bake';
import { LAND } from './land';
import { LandBakeMaterial } from './land-bake-material';
import type { LandUniforms } from './land-uniforms';

/**
 * The land is fixed in the world and so is the sun, so everything costly is computed once:
 * the height, the surface normal and a soft shadow of the stretch of land the camera can ever
 * see are rendered into one texture. Per frame the mesh is only displaced and lit from it.
 */
export class LandBake {
  /** each a few milliseconds of work, so the frames they are done in stay smooth */
  private static readonly STRIPS = 32;

  private readonly material: LandBakeMaterial;
  private readonly target: WebGLRenderTarget;
  private readonly strips: StripBake;

  /** amp: the height of the mountains; eightBit: the GPU has no float buffers to bake into */
  public constructor(land: LandUniforms, amp: number, eightBit: boolean) {
    this.material = new LandBakeMaterial(land, amp, eightBit);
    this.target = new WebGLRenderTarget(LAND.bake[0], LAND.bake[1], {
      type: eightBit ? UnsignedByteType : HalfFloatType,
      minFilter: LinearFilter,
      magFilter: LinearFilter,
      depthBuffer: false,
    });
    this.strips = new StripBake(this.material, this.target, LandBake.STRIPS);
  }

  public get bake(): Bake {
    return this.strips;
  }

  /** The baked land; empty until the bake is done. */
  public get texture(): Texture {
    return this.target.texture;
  }

  /** The height of the mountains. The land has to be baked again when it changes. */
  public set amp(value: number) {
    this.material.amp = value;
    this.strips.restart();
  }

  public dispose(): void {
    this.strips.dispose();
    this.material.dispose();
    this.target.dispose();
  }
}
