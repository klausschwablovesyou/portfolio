import type { ScrollDriven } from './scroll-driven';
import { TrackMark } from './track-mark';
import type { ViewState } from './view-state';

/**
 * data-track: a line that fills. Its child with data-track-fill gets --fill, from 0 to 1: how
 * far the reading line (a little below the middle of the viewport) has come down the track.
 * The marks along it (data-track-mark) light up as the fill reaches them. Track and marks are
 * looked up and measured inside the parent of the track, which must be positioned
 * (position: relative). That parent gets the class has-track, so the styles can show a full
 * line and lit marks until the script runs.
 *
 * A track follows the scroll position also with reduced motion: it is a reading aid that moves
 * only as far as the reader scrolls, not an animation.
 */
export class Track implements ScrollDriven {
  public static readonly SELECTOR = '[data-track]';
  /** the reading line, as a part of the viewport height from the top */
  private static readonly READING_LINE = 0.55;

  /** the top of the root in the document */
  private rootTop = 0;
  /** the track inside the root */
  private top = 0;
  private height = 1;
  /** the fill as last written */
  private value = -1;

  private constructor(
    private readonly el: HTMLElement,
    private readonly fill: HTMLElement,
    private readonly root: HTMLElement,
    private readonly marks: TrackMark[],
  ) {
    root.classList.add('has-track');
  }

  /** The track of an element, or null when it has no fill or no parent. */
  public static from(el: HTMLElement): Track | null {
    const fill = el.querySelector<HTMLElement>('[data-track-fill]');
    const root = el.parentElement;
    if (!fill || !root) return null;
    const marks = Array.from(root.querySelectorAll<HTMLElement>(TrackMark.SELECTOR), (mark) => new TrackMark(mark));
    return new Track(el, fill, root, marks);
  }

  public measure(scrollY: number): void {
    this.rootTop = this.root.getBoundingClientRect().top + scrollY;
    this.top = this.el.offsetTop;
    this.height = Math.max(1, this.el.offsetHeight);
    for (const mark of this.marks) mark.measure(this.root);
  }

  public apply(view: ViewState): void {
    const line = view.scrollY + view.height * Track.READING_LINE - this.rootTop;
    const value = Math.round(Math.max(0, Math.min(1, (line - this.top) / this.height)) * 10000) / 10000;
    if (value !== this.value) {
      this.value = value;
      this.fill.style.setProperty('--fill', String(value));
    }
    for (const mark of this.marks) mark.apply(line);
  }
}
