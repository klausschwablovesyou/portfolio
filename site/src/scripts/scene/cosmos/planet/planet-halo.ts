import { Mesh, RingGeometry, type IUniform } from 'three';
import { AirMaterial } from './air-material';
import type { PlanetLight } from './planet-light';

/** The halo of air round the globe: a flat ring that faces the camera, laid over the limb. */
export class PlanetHalo {
  /** inner and outer radius in planet radii */
  private static readonly EXTENT = [0.95, 1.2];

  public readonly mesh: Mesh;

  private readonly geometry = new RingGeometry(PlanetHalo.EXTENT[0], PlanetHalo.EXTENT[1], 96, 1);
  private readonly material: AirMaterial;

  /** place: where the planet is drawn; gain: see AirMaterial */
  public constructor(light: PlanetLight, place: Record<string, IUniform>, gain: IUniform) {
    this.material = new AirMaterial(light, place, gain);
    this.mesh = new Mesh(this.geometry, this.material);
    // after the globe (0) and before the rings (1), whose near arc passes in front of it
    this.mesh.renderOrder = 0.5;
  }

  public dispose(): void {
    this.geometry.dispose();
    this.material.dispose();
  }
}
