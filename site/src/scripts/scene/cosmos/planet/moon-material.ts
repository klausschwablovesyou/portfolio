import { Color, ShaderMaterial } from 'three';
import type { PlanetLight } from './planet-light';
import { globeVertex } from './shaders/globe.vertex.glsl';
import { moonFragment } from './shaders/moon.fragment.glsl';

/** Plain rock in the planet's light. */
export class MoonMaterial extends ShaderMaterial {
  public constructor(light: PlanetLight) {
    super({
      vertexShader: globeVertex,
      fragmentShader: moonFragment,
      transparent: true,
      uniforms: { ...light.uniforms, uSpin: { value: 0 }, uRock: { value: new Color('#8FA3A8') } },
    });
  }
}
