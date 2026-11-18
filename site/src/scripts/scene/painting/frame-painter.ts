import type { FrameLook } from './frame-look';
import type { Layer } from './layer';

/** Puts the two layers of a frame on the canvas. */
export interface FramePainter {
  /** true when the frame goes through the film look, false when it is drawn straight to the canvas */
  readonly film: boolean;
  /** width and height: the drawing buffer in pixels; pixelRatio: device pixels per CSS pixel */
  setSize(width: number, height: number, pixelRatio: number): void;
  /** backdrop: the cosmos and the landscape; overlay: the objects that follow HTML elements, drawn over it */
  paint(backdrop: Layer, overlay: Layer, look: FrameLook): void;
  /**
   * Runs `fn` with the target bound that the layers are drawn into. A program depends on the
   * colour space of the target it draws into, so shaders compiled ahead have to be compiled
   * against this one.
   */
  withTarget(fn: () => void): void;
  dispose(): void;
}
