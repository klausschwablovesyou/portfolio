import type { ScrollDriven } from './scroll-driven';
import type { ViewState } from './view-state';

/**
 * Parallax: an element that drifts against the page as it scrolls.
 *
 * data-speed="0.1": the element moves by a tenth of its distance from the middle of the
 * viewport (positive: it lags behind the page, negative: it runs ahead).
 * data-speed-desktop: the same, from 1024 px only.
 * data-speed-limit="24": the drift never exceeds that many pixels either way.
 */
export class Drifter implements ScrollDriven {
  public static readonly SELECTOR = '[data-speed], [data-speed-desktop]';

  /** the middle of the element in the document, without its own drift */
  private centre = 0;
  private half = 0;
  /** the drift as last written */
  private offset = 0;

  private constructor(
    private readonly el: HTMLElement,
    private readonly speed: number,
    private readonly desktopOnly: boolean,
    private readonly limit: number,
  ) {}

  /** The drifter of an element, or null when its speed is zero or not a number. */
  public static from(el: HTMLElement): Drifter | null {
    const desktopOnly = el.dataset.speed === undefined;
    const speed = Number(desktopOnly ? el.dataset.speedDesktop : el.dataset.speed) || 0;
    if (speed === 0) return null;
    const limit = Number(el.dataset.speedLimit) || Infinity;
    return new Drifter(el, speed, desktopOnly, limit);
  }

  public measure(scrollY: number): void {
    const rect = this.el.getBoundingClientRect();
    this.half = rect.height / 2;
    this.centre = rect.top + scrollY - this.offset + this.half;
  }

  public apply(view: ViewState): void {
    let offset = 0;
    if (!view.still && (!this.desktopOnly || view.desktop)) {
      const fromMiddle = this.centre - view.scrollY - view.height / 2;
      // far outside the viewport nothing is seen: leave the style as it is
      if (Math.abs(fromMiddle) > view.height * 1.5 + this.half) return;
      offset = Math.max(-this.limit, Math.min(this.limit, Math.round(fromMiddle * this.speed * 10) / 10));
    }
    if (offset === this.offset) return;
    this.offset = offset;
    if (offset === 0) this.el.style.removeProperty('--py');
    else this.el.style.setProperty('--py', `${offset}px`);
  }
}
