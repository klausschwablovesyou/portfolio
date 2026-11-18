import { HalfFloatType, LinearFilter, UnsignedByteType, WebGLRenderTarget, type Texture, type WebGLRenderer } from 'three';
import { floatBuffersSupported } from '../gpu-support';
import { FullscreenPass } from '../fullscreen/fullscreen-pass';
import { LAND } from './land';
import { LandBakeMaterial } from './land-bake-material';
import type { LandUniforms } from './land-uniforms';

/**
 * The land is fixed in the world and so is the sun, so everything costly is computed once:
 * the height, the surface normal and a soft shadow of the stretch of land the camera can ever
 * see are rendered into one texture. Per frame the mesh is only displaced and lit from it.
 */
export class LandBake {
  private readonly pass = new FullscreenPass();
  private readonly material: LandBakeMaterial;
  /** made on the first bake, when the renderer can say which kind of buffer it supports */
  private target: WebGLRenderTarget | null = null;
  private eightBit = false;

  public constructor(land: LandUniforms, amp: number) {
    this.material = new LandBakeMaterial(land, amp);
  }

  /** The baked land; null until the first `render`. */
  public get texture(): Texture | null {
    return this.target?.texture ?? null;
  }

  /** True when the bake had to go into a buffer of 8 bits: whoever reads it has to know. */
  public get isEightBit(): boolean {
    return this.eightBit;
  }

  /** amp: the height of the mountains */
  public render(renderer: WebGLRenderer, amp: number): void {
    const target = this.target ?? this.createTarget(renderer);
    this.material.amp = amp;
    const previous = renderer.getRenderTarget();
    this.pass.draw(renderer, this.material, target);
    renderer.setRenderTarget(previous);
  }

  public dispose(): void {
    this.pass.dispose();
    this.material.dispose();
    this.target?.dispose();
  }

  private createTarget(renderer: WebGLRenderer): WebGLRenderTarget {
    const float = floatBuffersSupported(renderer);
    this.target = new WebGLRenderTarget(LAND.bake[0], LAND.bake[1], {
      type: float ? HalfFloatType : UnsignedByteType,
      minFilter: LinearFilter,
      magFilter: LinearFilter,
      depthBuffer: false,
    });
    if (!float) {
      this.eightBit = true;
      this.material.storeIn8Bits();
    }
    return this.target;
  }
}
