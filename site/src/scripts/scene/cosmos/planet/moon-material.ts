import { Color, ShaderMaterial, type IUniform, type Texture } from 'three';
import type { PlanetLight } from './planet-light';
import { globeVertex } from './shaders/globe.vertex.glsl';
import { moonFragment } from './shaders/moon.fragment.glsl';

/** Rock with dark plains, in the planet's light. */
export class MoonMaterial extends ShaderMaterial {
  /** detail: the shared noise (see DetailNoise); place: where the planet is drawn (see shaders/place.glsl.ts) */
  public constructor(light: PlanetLight, detail: Texture, place: Record<string, IUniform>) {
    super({
      vertexShader: globeVertex,
      fragmentShader: moonFragment,
      transparent: true,
      uniforms: { ...light.uniforms, ...place, tDetail: { value: detail }, uRock: { value: new Color('#A8B0AE') } },
    });
  }
}
