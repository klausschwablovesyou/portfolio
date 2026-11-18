/**
 * The reading progress bar, for browsers without scroll-driven animations in CSS (where they
 * exist, sections.css does it). From scrollY, with the scroll range measured only when the
 * page changes size, never while scrolling.
 */
export class ReadingProgress {
  /** the scroll range of the page, in pixels */
  private max = 1;
  private queued = false;

  public constructor(private readonly bar: HTMLElement) {}

  /** True when the browser moves the bar by itself. */
  public static drivenByCss(): boolean {
    return CSS.supports('animation-timeline: scroll()');
  }

  public start(): void {
    window.addEventListener('scroll', this.queue, { passive: true });
    window.addEventListener('resize', this.measure);
    if ('ResizeObserver' in window) new ResizeObserver(this.measure).observe(document.body);
    this.measure();
  }

  private readonly update = (): void => {
    this.queued = false;
    this.bar.style.setProperty('--progress', Math.min(1, Math.max(0, window.scrollY / this.max)).toFixed(4));
  };

  private readonly measure = (): void => {
    this.max = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
    this.update();
  };

  private readonly queue = (): void => {
    if (this.queued) return;
    this.queued = true;
    requestAnimationFrame(this.update);
  };
}
