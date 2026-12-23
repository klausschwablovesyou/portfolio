import { Mesh, RingGeometry, type IUniform } from 'three';
import type { PlanetLight } from './planet-light';
import { RingMaterial } from './ring-material';
import { RingProfileTexture } from './ring-profile-texture';

/** The rings: a real disc with bands and gaps, flat in the plane of the planet's equator. */
export class PlanetRings {
  /** inner and outer radius of the rings, in planet radii */
  private static readonly EXTENT = [1.28, 2.24];

  public readonly mesh: Mesh;
  /** what the globe has to know to carry the shadow of the rings */
  public readonly uniforms: { tRing: { value: RingProfileTexture }; uRing: { value: number[] } };

  private readonly profile = new RingProfileTexture();
  private readonly disc = new RingGeometry(PlanetRings.EXTENT[0], PlanetRings.EXTENT[1], 160, 1);
  private readonly material: RingMaterial;

  /** place: where the planet is drawn (see shaders/place.glsl.ts) */
  public constructor(light: PlanetLight, place: Record<string, IUniform>) {
    this.uniforms = { tRing: { value: this.profile }, uRing: { value: PlanetRings.EXTENT } };
    this.disc.rotateX(-Math.PI / 2);
    this.material = new RingMaterial(light, this.uniforms, place);
    this.mesh = new Mesh(this.disc, this.material);
    this.mesh.renderOrder = 1;
  }

  public dispose(): void {
    this.disc.dispose();
    this.profile.dispose();
    this.material.dispose();
  }
}
