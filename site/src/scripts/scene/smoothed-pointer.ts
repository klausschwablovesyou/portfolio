import type { Point } from './point';
import type { Viewport } from './viewport';

/** The pointer, smoothed, and how much it has moved lately. */
export class SmoothedPointer {
  /** with reduced motion nothing follows the pointer: it counts as resting in the middle */
  private static readonly REST: Point = { x: 0, y: 0 };

  private readonly target: Point = { x: 0, y: 0 };
  private readonly smoothed: Point = { x: 0, y: 0 };
  private pushed = 0;
  private still = false;

  public constructor(private readonly viewport: Viewport) {}

  public listen(): void {
    window.addEventListener(
      'pointermove',
      (e) => {
        const nx = (e.clientX / this.viewport.width) * 2 - 1;
        const ny = -((e.clientY / this.viewport.height) * 2 - 1);
        this.pushed = Math.min(1.2, this.pushed + Math.hypot(nx - this.target.x, ny - this.target.y) * 0.6);
        this.target.x = nx;
        this.target.y = ny;
      },
      { passive: true },
    );
  }

  /** dt: seconds since the frame before; still: reduced motion */
  public advance(dt: number, still: boolean): void {
    this.smoothed.x += (this.target.x - this.smoothed.x) * Math.min(1, dt * 3);
    this.smoothed.y += (this.target.y - this.smoothed.y) * Math.min(1, dt * 3);
    this.pushed *= still ? 0 : Math.pow(0.25, dt);
    this.still = still;
  }

  /** Where the pointer is in the view; the same object every time. */
  public get position(): Point {
    return this.still ? SmoothedPointer.REST : this.smoothed;
  }

  /** How much the pointer has moved lately: it rises with every move and dies away by itself. */
  public get boost(): number {
    return this.pushed;
  }
}
