import { Color, DoubleSide, ShaderMaterial, type IUniform } from 'three';
import type { PlanetLight } from './planet-light';
import { ringFragment } from './shaders/ring.fragment.glsl';
import { ringVertex } from './shaders/ring.vertex.glsl';

/** The ice of the rings: bright where it is lit, solid where it is dense, with the planet's shadow across the far arc. */
export class RingMaterial extends ShaderMaterial {
  /** rings: the profile and the extent of the rings (see PlanetRings); place: where the planet is drawn (see shaders/place.glsl.ts) */
  public constructor(light: PlanetLight, rings: Record<string, IUniform>, place: Record<string, IUniform>) {
    super({
      vertexShader: ringVertex,
      fragmentShader: ringFragment,
      transparent: true,
      depthWrite: false,
      side: DoubleSide,
      uniforms: {
        ...light.uniforms,
        ...rings,
        ...place,
        uCream: { value: new Color('#F6EDDC') },
        uAsh: { value: new Color('#7E8A90') },
      },
    });
  }
}
