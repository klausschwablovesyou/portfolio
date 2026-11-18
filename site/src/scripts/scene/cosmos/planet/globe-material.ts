import { Color, ShaderMaterial, type IUniform } from 'three';
import type { PlanetLight } from './planet-light';
import { globeFragment } from './shaders/globe.fragment.glsl';
import { globeVertex } from './shaders/globe.vertex.glsl';

/**
 * The banded globe of a gas giant: most of it lit, with a soft terminator on the left, a thin
 * atmosphere along the limb, and the shadow of the rings across it.
 */
export class GlobeMaterial extends ShaderMaterial {
  /** rings: the dust profile and the extent of the rings (see PlanetRings) */
  public constructor(light: PlanetLight, rings: Record<string, IUniform>) {
    super({
      vertexShader: globeVertex,
      fragmentShader: globeFragment,
      // opaque, but sorted with the see-through things, so it is drawn after the stars and
      // covers them, and before its own rings, which it hides where they pass behind it
      transparent: true,
      uniforms: {
        ...light.uniforms,
        ...rings,
        uSpin: { value: 0 },
        uDeep: { value: new Color('#27485A') },
        uPale: { value: new Color('#7FA9B8') },
        uWarm: { value: new Color('#B9B49A') },
        uAir: { value: new Color('#9FDCE8') },
      },
    });
  }

  /** how far the globe has turned around its axis, in radians */
  public set spin(value: number) {
    this.uniforms.uSpin.value = value;
  }
}
