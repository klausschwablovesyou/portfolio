/* What the GPU can do: asked before the scene decides how to draw. */
import type { WebGLRenderer } from 'three';

/**
 * True when the GPU can render into float targets, which the film look needs. Asked of a
 * throwaway context, because whether the canvas itself is antialiased has to be decided
 * before the real context is made.
 */
export function floatTargetsAvailable(): boolean {
  try {
    const gl = document.createElement('canvas').getContext('webgl2');
    if (!gl) return false;
    const ok = !!gl.getExtension('EXT_color_buffer_float') || !!gl.getExtension('EXT_color_buffer_half_float');
    gl.getExtension('WEBGL_lose_context')?.loseContext();
    return ok;
  } catch {
    return false;
  }
}

/** True when this renderer's context can draw into float or half-float buffers. */
export function floatBuffersSupported(renderer: WebGLRenderer): boolean {
  return renderer.extensions.has('EXT_color_buffer_float') || renderer.extensions.has('EXT_color_buffer_half_float');
}

/**
 * True when this renderer's context can draw into packed float buffers (R11F_G11F_B10F). A GPU
 * that has only EXT_color_buffer_half_float can not: it draws into half floats.
 */
export function packedFloatBuffersSupported(renderer: WebGLRenderer): boolean {
  return renderer.extensions.has('EXT_color_buffer_float');
}
