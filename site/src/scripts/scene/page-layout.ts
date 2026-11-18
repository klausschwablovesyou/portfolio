import type { Box } from './anchor/box';
import type { Viewport } from './viewport';

/**
 * What the scene knows about the page around it: what the background has to keep out of the
 * way of (the fields of cosmos/layout.ts), and how far the page scrolls. Measured when the
 * layout can have changed, never per frame.
 */
export class PageLayout {
  /** a gap between the buttons and the graph has to be wider than this to hold the satellite, in pixels */
  private static readonly SPOT_MIN_GAP = 160;

  /** the free strip to the left of the page column, as a part of the view width */
  public margin = 0;
  /** where the band of numbers under the first screen begins, as a view height: the planet rests on it */
  public band = -0.68;
  /** the gap between the buttons of the first screen and the graph: the satellite's place */
  public spot: [number, number] | null = null;
  /** the scroll range of the page, in pixels */
  public maxScroll = 1;

  private readonly root = document.documentElement;
  private readonly column = document.querySelector('.wrap');
  private readonly bandSection = document.querySelector('#numbers');
  private readonly lastButton = document.querySelector('.hero-cta > :last-child');

  public constructor(private readonly viewport: Viewport) {}

  /** graphBox: where the graph is in the document, or null when the page has none */
  public measure(graphBox: Box | null): void {
    const { width, height } = this.viewport;
    this.margin = this.column ? Math.max(0, this.column.getBoundingClientRect().left) / width : 0;
    const scrolled = window.scrollY;
    if (this.bandSection) this.band = 1 - (2 * (this.bandSection.getBoundingClientRect().top + scrolled)) / height;
    this.spot = null;
    if (this.lastButton && graphBox) {
      const b = this.lastButton.getBoundingClientRect();
      const gap = graphBox.left - b.right;
      if (gap > PageLayout.SPOT_MIN_GAP) {
        this.spot = [((b.right + gap / 2) / width) * 2 - 1, 1 - (2 * (b.top + scrolled + b.height / 2)) / height];
      }
    }
    this.maxScroll = Math.max(1, this.root.scrollHeight - height);
  }
}
