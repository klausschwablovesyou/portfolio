import type { ScrollDriven } from './scroll-driven';
import type { ViewState } from './view-state';

/**
 * Drives everything that moves with the scroll position. Where things are is measured when the
 * layout changes, never while scrolling, so a scroll frame is arithmetic and a few style
 * writes: it reads nothing from the page.
 */
export class ScrollMotion {
  private readonly reduceMq = matchMedia('(prefers-reduced-motion: reduce)');
  private readonly desktopMq = matchMedia('(min-width: 1024px)');
  private readonly view: ViewState = {
    height: window.innerHeight,
    scrollY: window.scrollY,
    still: this.reduceMq.matches,
    desktop: this.desktopMq.matches,
  };
  private queued = false;

  public constructor(private readonly items: readonly ScrollDriven[]) {}

  public start(): void {
    if (!this.items.length) return;
    this.measure();
    this.apply();
    window.addEventListener('scroll', this.onScroll, { passive: true });
    window.addEventListener('resize', this.relayout);
    // fonts and images arrive after the first measure and move everything below them
    if ('ResizeObserver' in window) new ResizeObserver(this.relayout).observe(document.body);
    this.reduceMq.addEventListener('change', this.onMedia);
    this.desktopMq.addEventListener('change', this.onMedia);
  }

  /** reads layout: only when the layout can have changed */
  private measure(): void {
    this.view.height = window.innerHeight;
    this.view.scrollY = window.scrollY;
    for (const item of this.items) item.measure(this.view.scrollY);
  }

  // Runs once per frame while scrolling, after the 3D scene has written its styles for that
  // frame. It reads nothing from the page: even window.scrollY would make the browser work
  // out those styles on the spot, a second time in the same frame.
  private readonly apply = (): void => {
    this.queued = false;
    for (const item of this.items) item.apply(this.view);
  };

  private queue(): void {
    if (this.queued) return;
    this.queued = true;
    requestAnimationFrame(this.apply);
  }

  // the scroll position is read here, at the start of the frame, where it costs nothing
  private readonly onScroll = (): void => {
    this.view.scrollY = window.scrollY;
    this.queue();
  };

  private readonly relayout = (): void => {
    this.measure();
    this.queue();
  };

  private readonly onMedia = (): void => {
    this.view.still = this.reduceMq.matches;
    this.view.desktop = this.desktopMq.matches;
    this.queue();
  };
}
