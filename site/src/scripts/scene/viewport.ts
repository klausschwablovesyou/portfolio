/** The size of the canvas in CSS pixels. */
export class Viewport {
  public width = 0;
  public height = 0;
  /** a phone-sized window, as it was when the scene started */
  public readonly small = matchMedia('(max-width: 640px)').matches;

  public constructor(private readonly canvas: HTMLCanvasElement) {
    this.measure();
  }

  public get aspect(): number {
    return this.width / this.height;
  }

  public measure(): void {
    this.width = this.canvas.clientWidth || window.innerWidth;
    this.height = this.canvas.clientHeight || window.innerHeight;
  }
}
