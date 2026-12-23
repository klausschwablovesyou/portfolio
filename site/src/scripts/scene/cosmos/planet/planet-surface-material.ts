import { Vector3 } from 'three';
import { FullscreenMaterial } from '../../fullscreen/fullscreen-material';
import { PLANET_BELTS } from './planet-belts';
import { planetSurfaceFragment } from './shaders/planet-surface.fragment.glsl';

/** Computes the clouds of the gas giant, longitude by latitude (see PlanetSurfaceBake). */
export class PlanetSurfaceMaterial extends FullscreenMaterial {
  public constructor() {
    super(planetSurfaceFragment, { uBelts: { value: PLANET_BELTS.map((belt) => new Vector3(...belt)) } });
  }
}
