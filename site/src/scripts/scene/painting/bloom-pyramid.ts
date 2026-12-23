import { Vector2, type Texture, type WebGLRenderTarget, type WebGLRenderer } from 'three';
import { FullscreenMaterial } from '../fullscreen/fullscreen-material';
import type { FullscreenPass } from '../fullscreen/fullscreen-pass';
import { LightTarget } from './light-target';
import { bloomDownFragment } from './shaders/bloom-down.fragment.glsl';
import { bloomPrefilterFragment } from './shaders/bloom-prefilter.fragment.glsl';
import { bloomUpFragment } from './shaders/bloom-up.fragment.glsl';

/**
 * Bloom: the few bright things of a picture are blurred down and up a small pyramid. The
 * pyramid starts at a quarter of the resolution, which is all a soft glow needs.
 */
export class BloomPyramid {
  private static readonly LEVELS = 4;

  private readonly down: LightTarget[];
  private readonly up: LightTarget[];
  private readonly prefilter: FullscreenMaterial;
  private readonly downMaterial = new FullscreenMaterial(bloomDownFragment, {
    tColor: { value: null },
    uHalfTexel: { value: new Vector2() },
  });
  private readonly upMaterial = new FullscreenMaterial(bloomUpFragment, {
    tColor: { value: null },
    tBase: { value: null },
    uHalfTexel: { value: new Vector2() },
  });

  /** source: the picture the light is taken from; packed: how the light is stored (see LightTarget) */
  public constructor(
    private readonly pass: FullscreenPass,
    source: Texture,
    packed: boolean,
  ) {
    this.down = Array.from({ length: BloomPyramid.LEVELS }, () => new LightTarget({ packed }));
    this.up = Array.from({ length: BloomPyramid.LEVELS - 1 }, () => new LightTarget({ packed }));
    this.prefilter = new FullscreenMaterial(bloomPrefilterFragment, {
      tColor: { value: source },
      uTexel: { value: new Vector2() },
      uThreshold: { value: 0.4 },
      uKnee: { value: 0.24 },
    });
  }

  /** The blurred light of the last `render`. */
  public get texture(): Texture {
    return this.up[0].texture;
  }

  /** The largest level: if the GPU accepts this buffer, it accepts them all. */
  public get firstLevel(): WebGLRenderTarget {
    return this.down[0];
  }

  /** width, height: the size of the picture in pixels */
  public setSize(width: number, height: number): void {
    // the pyramid: a quarter, an eighth, …
    let w = Math.max(2, Math.round(width / 2));
    let h = Math.max(2, Math.round(height / 2));
    for (let i = 0; i < BloomPyramid.LEVELS; i++) {
      w = Math.max(2, Math.round(w / 2));
      h = Math.max(2, Math.round(h / 2));
      this.down[i].setSize(w, h);
      if (i < BloomPyramid.LEVELS - 1) this.up[i].setSize(w, h);
    }
  }

  /** picture: the target whose texture the pyramid was made for */
  public render(renderer: WebGLRenderer, picture: WebGLRenderTarget): void {
    const { down, up, pass } = this;
    const levels = BloomPyramid.LEVELS;
    // down …
    this.prefilter.uniforms.uTexel.value.set(1 / picture.width, 1 / picture.height);
    pass.draw(renderer, this.prefilter, down[0]);
    for (let i = 1; i < levels; i++) {
      this.downMaterial.uniforms.tColor.value = down[i - 1].texture;
      this.downMaterial.uniforms.uHalfTexel.value.set(0.5 / down[i - 1].width, 0.5 / down[i - 1].height);
      pass.draw(renderer, this.downMaterial, down[i]);
    }
    // … and up again, adding each level on the way
    for (let i = levels - 2; i >= 0; i--) {
      const from = i === levels - 2 ? down[levels - 1] : up[i + 1];
      this.upMaterial.uniforms.tColor.value = from.texture;
      this.upMaterial.uniforms.tBase.value = down[i].texture;
      this.upMaterial.uniforms.uHalfTexel.value.set(0.5 / from.width, 0.5 / from.height);
      pass.draw(renderer, this.upMaterial, up[i]);
    }
  }

  public dispose(): void {
    for (const target of [...this.down, ...this.up]) target.dispose();
    for (const material of [this.prefilter, this.downMaterial, this.upMaterial]) material.dispose();
  }
}
