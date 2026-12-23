import type { WebGLRenderer } from 'three';
import type { Bake } from './bake';

/** Carries out a bake one step per animation frame, whether or not the scene itself is being drawn. */
export class BakeRunner {
  private rafId = 0;

  public constructor(
    private readonly renderer: WebGLRenderer,
    private readonly bake: Bake,
  ) {}

  /** Starts, or goes on with, the bake. onDone: called when it is finished, unless it was stopped. */
  public run(onDone?: () => void): void {
    this.stop();
    const step = () => {
      this.rafId = 0;
      if (this.bake.step(this.renderer)) onDone?.();
      else this.rafId = requestAnimationFrame(step);
    };
    this.rafId = requestAnimationFrame(step);
  }

  public stop(): void {
    if (this.rafId) cancelAnimationFrame(this.rafId);
    this.rafId = 0;
  }
}
