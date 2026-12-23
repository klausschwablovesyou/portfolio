import { AdditiveBlending, Color, ShaderMaterial, type IUniform } from 'three';
import type { PlanetLight } from './planet-light';
import { airFragment } from './shaders/air.fragment.glsl';
import { airVertex } from './shaders/air.vertex.glsl';

/** Sunlight scattered in the air above the limb of the planet. */
export class AirMaterial extends ShaderMaterial {
  /** place: where the planet is drawn (see shaders/place.glsl.ts); gain: see ../shaders/emit.glsl.ts */
  public constructor(light: PlanetLight, place: Record<string, IUniform>, gain: IUniform) {
    super({
      vertexShader: airVertex,
      fragmentShader: airFragment,
      transparent: true,
      // the globe fades out over its last pixel: a depth test would leave a dark line there
      depthTest: false,
      depthWrite: false,
      blending: AdditiveBlending,
      uniforms: { uLight: light.uniforms.uLight, ...place, uGain: gain, uAir: { value: new Color('#8CC4D6') } },
    });
  }
}
