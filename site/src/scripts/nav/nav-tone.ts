/**
 * The tone of the navigation bar: ink over dark sections, paper over light ones, nothing while
 * the hero is at rest. Driven by observers: no handler reads layout while the page scrolls.
 */
export class NavTone {
  private static readonly RESIZE_DELAY_MS = 150;

  private readonly lights = Array.from(document.querySelectorAll('.light'));
  /** the light sections that the middle line of the bar crosses right now */
  private readonly under = new Set<Element>();
  private toneObserver: IntersectionObserver | undefined;
  private resizeTimer = 0;

  public constructor(private readonly nav: HTMLElement) {}

  public start(): void {
    this.watchScrolled();
    this.watchTone();
    window.addEventListener('resize', () => {
      clearTimeout(this.resizeTimer);
      this.resizeTimer = window.setTimeout(this.watchTone, NavTone.RESIZE_DELAY_MS);
    });
  }

  /** scrolled or not: a marker at the very top of the page */
  private watchScrolled(): void {
    const top = document.createElement('div');
    top.setAttribute('aria-hidden', 'true');
    top.style.cssText = 'position:absolute;top:0;left:0;width:1px;height:1px;pointer-events:none';
    document.body.prepend(top);
    new IntersectionObserver(([entry]) => this.nav.classList.toggle('is-scrolled', !entry.isIntersecting), {
      rootMargin: '24px 0px 0px 0px',
    }).observe(top);
  }

  /** paper or ink: which kind of section crosses the middle line of the bar */
  private readonly watchTone = (): void => {
    this.toneObserver?.disconnect();
    this.under.clear();
    const line = Math.round(this.nav.offsetHeight / 2);
    this.toneObserver = new IntersectionObserver(
      (entries) => {
        for (const e of entries) {
          if (e.isIntersecting) this.under.add(e.target);
          else this.under.delete(e.target);
        }
        this.nav.classList.toggle('on-light', this.under.size > 0);
      },
      { rootMargin: `-${line}px 0px -${Math.max(0, window.innerHeight - line - 1)}px 0px` },
    );
    for (const el of this.lights) this.toneObserver.observe(el);
  };
}
