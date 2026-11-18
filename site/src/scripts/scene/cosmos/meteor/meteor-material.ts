import { AdditiveBlending, Color, ShaderMaterial } from 'three';
import type { CosmosUniforms } from '../cosmos-uniforms';
import { meteorFragment } from './shaders/meteor.fragment.glsl';
import { meteorVertex } from './shaders/meteor.vertex.glsl';

/** A thin, tapering streak of light with a small hot head; its tail cools as it fades. */
export class MeteorMaterial extends ShaderMaterial {
  public constructor(cosmos: CosmosUniforms) {
    super({
      vertexShader: meteorVertex,
      fragmentShader: meteorFragment,
      transparent: true,
      depthWrite: false,
      blending: AdditiveBlending,
      uniforms: {
        uColor: { value: new Color('#EAF4F5') },
        uCool: { value: new Color('#7FB6C8') },
        uLife: { value: 0 },
        uGain: cosmos.uGain,
      },
    });
  }

  /** 0–1: how bright the streak is at this moment of its flight */
  public set life(value: number) {
    this.uniforms.uLife.value = value;
  }
}
