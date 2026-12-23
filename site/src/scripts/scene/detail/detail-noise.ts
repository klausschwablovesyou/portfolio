import { LinearFilter, LinearMipmapLinearFilter, RepeatWrapping, WebGLRenderTarget, type Texture } from 'three';
import type { Bake } from '../baking/bake';
import { StripBake } from '../baking/strip-bake';
import { FullscreenMaterial } from '../fullscreen/fullscreen-material';
import { detailNoiseFragment } from './shaders/detail-noise.fragment.glsl';

/**
 * One tile of noise that everything with a surface shares: rock, foil, steel, moons and clouds
 * take their fine structure from it, for one lookup each. It repeats without a seam.
 *
 * r, g = the slope of the noise in x and y, as 0.5 + 0.5 * slope; b = the noise itself, 0…1;
 * a = a second, independent noise with sharp ridges, 0…1.
 */
export class DetailNoise {
  private static readonly SIZE = 256;
  private static readonly STRIPS = 2;
  /** the ground of the landscape is seen at a flat angle: without this it blurs to nothing there */
  private static readonly ANISOTROPY = 4;

  private readonly material = new FullscreenMaterial(detailNoiseFragment, {});
  private readonly target = new WebGLRenderTarget(DetailNoise.SIZE, DetailNoise.SIZE, {
    wrapS: RepeatWrapping,
    wrapT: RepeatWrapping,
    minFilter: LinearMipmapLinearFilter,
    magFilter: LinearFilter,
    generateMipmaps: true,
    anisotropy: DetailNoise.ANISOTROPY,
    depthBuffer: false,
  });
  private readonly strips = new StripBake(this.material, this.target, DetailNoise.STRIPS);

  public get bake(): Bake {
    return this.strips;
  }

  /** The tile; empty until the bake is done. */
  public get texture(): Texture {
    return this.target.texture;
  }

  public dispose(): void {
    this.strips.dispose();
    this.material.dispose();
    this.target.dispose();
  }
}
