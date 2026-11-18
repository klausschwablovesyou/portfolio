/** The x axis of the graph is time: maps a year to graph units. */
export class TimeScale {
  /** the whole time axis, in graph units */
  public static readonly LENGTH = 10;

  public constructor(
    private readonly start: number,
    private readonly end: number,
  ) {}

  /** The x of a year: -LENGTH/2 at the start of the timeline, LENGTH/2 at its end. */
  public x(year: number): number {
    return ((year - this.start) / (this.end - this.start) - 0.5) * TimeScale.LENGTH;
  }
}
