import { Color, DoubleSide, ShaderMaterial, type IUniform } from 'three';
import type { PlanetLight } from './planet-light';
import { ringFragment } from './shaders/ring.fragment.glsl';
import { ringVertex } from './shaders/ring.vertex.glsl';

/** The dust of the rings: bright where it is dense and lit, with the planet's shadow across the far arc. */
export class RingMaterial extends ShaderMaterial {
  /** rings: the dust profile and the extent of the rings (see PlanetRings) */
  public constructor(light: PlanetLight, rings: Record<string, IUniform>) {
    super({
      vertexShader: ringVertex,
      fragmentShader: ringFragment,
      transparent: true,
      depthWrite: false,
      side: DoubleSide,
      uniforms: {
        ...light.uniforms,
        ...rings,
        uSand: { value: new Color('#E2CFA8') },
        uCool: { value: new Color('#A9C4CC') },
      },
    });
  }
}
