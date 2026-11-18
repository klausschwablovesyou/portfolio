import {
  HalfFloatType,
  LinearFilter,
  UnsignedByteType,
  Vector2,
  WebGLRenderTarget,
  type Texture,
  type WebGLRenderer,
} from 'three';
import { floatBuffersSupported } from '../../gpu-support';
import { FullscreenPass } from '../../fullscreen/fullscreen-pass';
import type { GasMaterial } from './gas-material';

/**
 * The gas is smooth and dim, so it is computed in a small off-screen buffer (a few hundred
 * pixels tall) and only enlarged on screen; that takes the noise, the costly part, off the
 * full-resolution picture.
 */
export class GasBuffer {
  /** height of the buffer in pixels; its width follows the view, up to MAX_WIDTH */
  private static readonly HEIGHT = 288;
  private static readonly MAX_WIDTH = 768;

  private readonly pass = new FullscreenPass();
  private readonly size = new Vector2(Math.round(GasBuffer.HEIGHT * 1.6), GasBuffer.HEIGHT);
  /** made on the first render, when the renderer can say which kind of buffer it supports */
  private target: WebGLRenderTarget | null = null;
  private eightBit = false;

  public constructor(private readonly material: GasMaterial) {}

  /** The gas; null until the first `render`. */
  public get texture(): Texture | null {
    return this.target?.texture ?? null;
  }

  /** True when the gas had to go into a buffer of 8 bits: whoever reads it has to know. */
  public get isEightBit(): boolean {
    return this.eightBit;
  }

  public resize(aspect: number): void {
    const { HEIGHT, MAX_WIDTH } = GasBuffer;
    this.material.aspect = aspect;
    this.size.set(Math.min(MAX_WIDTH, Math.max(64, Math.round(HEIGHT * aspect))), HEIGHT);
  }

  public render(renderer: WebGLRenderer): void {
    const target = this.target ?? this.createTarget(renderer);
    if (target.width !== this.size.x || target.height !== this.size.y) target.setSize(this.size.x, this.size.y);
    const previous = renderer.getRenderTarget();
    this.pass.draw(renderer, this.material, target);
    renderer.setRenderTarget(previous);
  }

  public dispose(): void {
    this.pass.dispose();
    this.target?.dispose();
  }

  private createTarget(renderer: WebGLRenderer): WebGLRenderTarget {
    const float = floatBuffersSupported(renderer);
    this.target = new WebGLRenderTarget(this.size.x, this.size.y, {
      type: float ? HalfFloatType : UnsignedByteType,
      minFilter: LinearFilter,
      magFilter: LinearFilter,
      depthBuffer: false,
    });
    if (!float) {
      this.eightBit = true;
      this.material.storeSquareRoots();
    }
    return this.target;
  }
}
