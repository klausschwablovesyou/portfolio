/** One flight of a shooting star, in units of half the view height. */
export class MeteorFlight {
  private constructor(
    /** where it starts */
    public readonly x: number,
    public readonly y: number,
    /** the direction it flies in, of length 1 */
    public readonly dx: number,
    public readonly dy: number,
    public readonly speed: number,
    /** the length the tail grows to */
    public readonly length: number,
    public readonly seconds: number,
  ) {}

  /** A new flight: it starts in the upper part of the view and falls at a shallow angle, to the left or the right. */
  public static random(aspect: number): MeteorFlight {
    const side = Math.random() < 0.5 ? -1 : 1;
    const angle = 0.22 + Math.random() * 0.4;
    const x = (Math.random() * 1.5 - 0.75) * aspect;
    const y = 0.15 + Math.random() * 0.75;
    const speed = 1.5 + Math.random() * 0.9;
    const length = 0.3 + Math.random() * 0.25;
    const seconds = 0.55 + Math.random() * 0.35;
    return new MeteorFlight(x, y, Math.cos(angle) * side, -Math.sin(angle), speed, length, seconds);
  }

  /** The angle of the flight in the view. */
  public get heading(): number {
    return Math.atan2(this.dy, this.dx);
  }
}
