import { AdditiveBlending, Color, ShaderMaterial } from 'three';
import type { CosmosUniforms } from '../cosmos-uniforms';
import { beaconFragment } from './shaders/beacon.fragment.glsl';
import { beaconVertex } from './shaders/beacon.vertex.glsl';

/** The beacon at the end of the mast: a small amber light. */
export class BeaconMaterial extends ShaderMaterial {
  public constructor(cosmos: CosmosUniforms) {
    super({
      vertexShader: beaconVertex,
      fragmentShader: beaconFragment,
      transparent: true,
      depthWrite: false,
      blending: AdditiveBlending,
      uniforms: {
        uColor: { value: new Color('#F2B33D') },
        uFlash: { value: 1 },
        uPx: cosmos.uPx,
        uGain: cosmos.uGain,
      },
    });
  }

  /** how bright the beacon is at this moment */
  public set flash(value: number) {
    this.uniforms.uFlash.value = value;
  }
}
