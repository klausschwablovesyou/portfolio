import { Color, ShaderMaterial, type IUniform, type Texture } from 'three';
import type { PlanetLight } from './planet-light';
import { globeFragment } from './shaders/globe.fragment.glsl';
import { globeVertex } from './shaders/globe.vertex.glsl';

/**
 * The cloudy globe of a gas giant: its baked clouds in the light of the sun, with a soft
 * terminator, a thin atmosphere along the limb, and the shadow of the rings across it.
 */
export class GlobeMaterial extends ShaderMaterial {
  /** seconds for one turn around the axis, and for one cycle of the winds */
  private static readonly TURN = 180;
  private static readonly WINDS = 46;

  /**
   * surface: the baked clouds (see PlanetSurfaceBake); rings: the dust profile and the extent of
   * the rings (see PlanetRings); place: where the planet is drawn (see shaders/place.glsl.ts).
   */
  public constructor(light: PlanetLight, surface: Texture, rings: Record<string, IUniform>, place: Record<string, IUniform>) {
    super({
      vertexShader: globeVertex,
      fragmentShader: globeFragment,
      // opaque, but sorted with the see-through things, so it is drawn after the stars and
      // covers them, and before its own rings, which it hides where they pass behind it
      transparent: true,
      uniforms: {
        ...light.uniforms,
        ...rings,
        ...place,
        tSurface: { value: surface },
        uSpin: { value: 0 },
        uDrift: { value: 0 },
        uDeep: { value: new Color('#24485A') },
        uPale: { value: new Color('#A9C6CB') },
        uRust: { value: new Color('#5A4638') },
        uSand: { value: new Color('#D9C7A0') },
        uStorm: { value: new Color('#B4866A') },
        uAir: { value: new Color('#9FDCE8') },
      },
    });
  }

  /** The globe turns, and its winds blow. time: in seconds. */
  public set time(value: number) {
    this.uniforms.uSpin.value = value / GlobeMaterial.TURN;
    this.uniforms.uDrift.value = (value / GlobeMaterial.WINDS) % 1;
  }
}
