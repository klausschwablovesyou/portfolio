import {
  HalfFloatType,
  LinearFilter,
  LinearMipmapLinearFilter,
  UnsignedByteType,
  WebGLRenderTarget,
  type Texture,
  type TextureDataType,
} from 'three';
import type { Bake } from '../baking/bake';
import { BakeSequence } from '../baking/bake-sequence';
import { StripBake } from '../baking/strip-bake';
import { LandBakeMaterial } from './land-bake-material';
import { LandCoverMaterial } from './land-cover-material';
import type { LandResolution } from './land-resolution';
import type { LandUniforms } from './land-uniforms';

/**
 * The land is fixed in the world and so is the sun, so everything costly is computed once, for
 * the stretch of land the camera can ever see: first its shape (height, surface normal and a
 * soft shadow), then, read off that shape, what lies on it (light from the sky, layers of rock,
 * snow and scree). Per frame the mesh is only displaced and lit from the two textures.
 */
export class LandBake {
  /** the ground is seen at a flat angle: without this it blurs sideways too */
  private static readonly ANISOTROPY = 4;

  public readonly bake: Bake;

  private readonly shapeMaterial: LandBakeMaterial;
  private readonly coverMaterial: LandCoverMaterial;
  private readonly shape: WebGLRenderTarget;
  private readonly cover: WebGLRenderTarget;
  private readonly strips: readonly StripBake[];

  /**
   * Hands its textures to the uniforms; they are empty until the bake is done.
   * amp: the height of the mountains; eightBit: the GPU has no float buffers to bake into
   */
  public constructor(land: LandUniforms, resolution: LandResolution, amp: number, eightBit: boolean) {
    this.shape = LandBake.target(resolution, eightBit ? UnsignedByteType : HalfFloatType);
    this.cover = LandBake.target(resolution, UnsignedByteType);
    land.tBake.value = this.shape.texture;
    land.tCover.value = this.cover.texture;
    this.shapeMaterial = new LandBakeMaterial(land, amp, eightBit);
    this.coverMaterial = new LandCoverMaterial(land, amp, eightBit);
    this.strips = [
      new StripBake(this.shapeMaterial, this.shape, resolution.strips),
      new StripBake(this.coverMaterial, this.cover, resolution.strips / 2),
    ];
    this.bake = new BakeSequence(this.strips);
  }

  /** The height of the mountains. The land has to be baked again when it changes. */
  public set amp(value: number) {
    this.shapeMaterial.amp = value;
    this.coverMaterial.amp = value;
    this.bake.restart();
  }

  public dispose(): void {
    for (const strip of this.strips) strip.dispose();
    this.shapeMaterial.dispose();
    this.coverMaterial.dispose();
    this.shape.dispose();
    this.cover.dispose();
  }

  private static target({ bake }: LandResolution, type: TextureDataType): WebGLRenderTarget {
    return new WebGLRenderTarget(bake[0], bake[1], {
      type,
      minFilter: LinearMipmapLinearFilter,
      magFilter: LinearFilter,
      generateMipmaps: true,
      anisotropy: LandBake.ANISOTROPY,
      depthBuffer: false,
    });
  }
}
