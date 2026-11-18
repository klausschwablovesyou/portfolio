import { ShaderMaterial } from 'three';
import { GRAPH_PALETTE } from './graph-palette';
import { axisFragment } from './shaders/axis.fragment.glsl';
import { axisVertex } from './shaders/axis.vertex.glsl';

/** The fine lines of the time axis, each vertex with its own opacity. */
export class AxisMaterial extends ShaderMaterial {
  public constructor() {
    super({
      vertexShader: axisVertex,
      fragmentShader: axisFragment,
      transparent: true,
      depthWrite: false,
      uniforms: { uColor: { value: GRAPH_PALETTE.blueprint }, uFade: { value: 1 } },
    });
  }

  /** 1 → 0 as the graph scrolls away */
  public set fade(value: number) {
    this.uniforms.uFade.value = value;
  }
}
