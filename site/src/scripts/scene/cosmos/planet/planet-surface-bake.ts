import { ClampToEdgeWrapping, LinearFilter, LinearMipmapLinearFilter, RepeatWrapping, WebGLRenderTarget, type Texture } from 'three';
import type { Bake } from '../../baking/bake';
import { StripBake } from '../../baking/strip-bake';
import { PlanetSurfaceMaterial } from './planet-surface-material';

/**
 * The clouds of the gas giant as a map, longitude by latitude, computed once: belts torn into
 * eddies and filaments, one great storm and a chain of small white ones.
 *
 * r = tone (dark belt … pale zone), g = warmth (blue-grey … sand), b = height of the clouds,
 * a = the great storm.
 */
export class PlanetSurfaceBake {
  /** width of the map in texels, on a phone and elsewhere: about a texel to a pixel round the equator */
  private static readonly WIDTH = { small: 512, large: 1024 };
  private static readonly STRIPS = 8;
  private static readonly ANISOTROPY = 4;

  private readonly material = new PlanetSurfaceMaterial();
  private readonly target: WebGLRenderTarget;
  private readonly strips: StripBake;

  /** small: a phone-sized window */
  public constructor(small: boolean) {
    const width = small ? PlanetSurfaceBake.WIDTH.small : PlanetSurfaceBake.WIDTH.large;
    this.target = new WebGLRenderTarget(width, width / 2, {
      wrapS: RepeatWrapping,
      wrapT: ClampToEdgeWrapping,
      minFilter: LinearMipmapLinearFilter,
      magFilter: LinearFilter,
      generateMipmaps: true,
      anisotropy: PlanetSurfaceBake.ANISOTROPY,
      depthBuffer: false,
    });
    this.strips = new StripBake(this.material, this.target, PlanetSurfaceBake.STRIPS);
  }

  public get bake(): Bake {
    return this.strips;
  }

  /** The map; empty until the bake is done. */
  public get texture(): Texture {
    return this.target.texture;
  }

  public dispose(): void {
    this.strips.dispose();
    this.material.dispose();
    this.target.dispose();
  }
}
