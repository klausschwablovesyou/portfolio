/** Small seeded generator (mulberry32): what is made from it is the same on every visit. */
export class SeededRandom {
  private state: number;

  public constructor(seed: number) {
    this.state = seed;
  }

  /** The next number, evenly spread over 0 ≤ n < 1. */
  public next(): number {
    this.state = (this.state + 0x6d2b79f5) | 0;
    let t = Math.imul(this.state ^ (this.state >>> 15), 1 | this.state);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  }

  /** A normally distributed number, made of the next two (Box–Muller). */
  public gauss(): number {
    const radius = Math.sqrt(-2 * Math.log(1 - this.next()));
    return radius * Math.cos(2 * Math.PI * this.next());
  }
}
