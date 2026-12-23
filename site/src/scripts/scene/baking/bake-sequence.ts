import type { WebGLRenderer } from 'three';
import type { Bake } from './bake';

/** Several bakes in a fixed order, so a later one can read what an earlier one has made. */
export class BakeSequence implements Bake {
  public constructor(private readonly bakes: readonly Bake[]) {}

  public compile(renderer: WebGLRenderer): Promise<unknown> {
    return Promise.all(this.bakes.map((bake) => bake.compile(renderer)));
  }

  /** One piece of the first bake that is not done yet. */
  public step(renderer: WebGLRenderer): boolean {
    for (const bake of this.bakes) {
      if (!bake.step(renderer)) return false;
    }
    return true;
  }

  public finish(renderer: WebGLRenderer): void {
    for (const bake of this.bakes) bake.finish(renderer);
  }

  public restart(): void {
    for (const bake of this.bakes) bake.restart();
  }
}
