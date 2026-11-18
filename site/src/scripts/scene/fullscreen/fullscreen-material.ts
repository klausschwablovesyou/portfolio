import { ShaderMaterial, type IUniform } from 'three';
import { fullscreenVertex } from '../shaders/fullscreen.vertex.glsl';

/** A material for a pass that computes every pixel of its target from textures and numbers. */
export class FullscreenMaterial extends ShaderMaterial {
  public constructor(fragmentShader: string, uniforms: Record<string, IUniform>) {
    super({ vertexShader: fullscreenVertex, fragmentShader, uniforms, depthTest: false, depthWrite: false });
  }
}
