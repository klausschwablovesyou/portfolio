import type { Color, WebGLRenderer } from 'three';
import type { FramePainter } from './frame-painter';
import type { Layer } from './layer';

/** Draws the layers straight to the canvas: the path of a GPU without float render targets. */
export class DirectPainter implements FramePainter {
  public readonly film = false;

  public constructor(
    private readonly renderer: WebGLRenderer,
    private readonly clearColor: Color,
  ) {}

  public setSize(): void {
    // the canvas is sized by the renderer
  }

  public paint(backdrop: Layer, overlay: Layer): void {
    const { renderer } = this;
    renderer.setRenderTarget(null);
    renderer.setClearColor(this.clearColor, 1);
    renderer.clear();
    backdrop.draw(renderer);
    renderer.clearDepth();
    overlay.draw(renderer);
  }

  public withTarget(fn: () => void): void {
    fn();
  }

  public dispose(): void {
    // owns nothing
  }
}
