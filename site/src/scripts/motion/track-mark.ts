/** A mark along a track (data-track-mark): it gets the class is-reached when the reading line has passed its middle. */
export class TrackMark {
  public static readonly SELECTOR = '[data-track-mark]';

  /** the middle of the mark, from the top of the root */
  private at = 0;
  private reached = false;

  public constructor(private readonly el: HTMLElement) {}

  /** root: the positioned ancestor the track is measured in */
  public measure(root: HTMLElement): void {
    this.at = this.topWithin(root) + this.el.offsetHeight / 2;
  }

  /** line: the reading line, from the top of the root */
  public apply(line: number): void {
    const reached = line >= this.at;
    if (reached === this.reached) return;
    this.reached = reached;
    this.el.classList.toggle('is-reached', reached);
  }

  /** the top of the mark inside a positioned ancestor, whatever is transformed in between */
  private topWithin(root: HTMLElement): number {
    let top = 0;
    for (let node: HTMLElement | null = this.el; node && node !== root; node = node.offsetParent as HTMLElement | null) {
      top += node.offsetTop;
    }
    return top;
  }
}
