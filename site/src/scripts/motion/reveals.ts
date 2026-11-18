/**
 * Reveals: content comes in once, when it first enters the viewport, and then stays. One
 * IntersectionObserver does it; the chart's bars grow from the same class (see `.chart` in
 * sections.css).
 */
export class Reveals {
  public static readonly SELECTOR = '[data-reveal]';
  private static readonly SHOWN = 'is-in';

  public constructor(private readonly targets: Iterable<HTMLElement>) {}

  public start(): void {
    if (!('IntersectionObserver' in window)) {
      for (const el of this.targets) el.classList.add(Reveals.SHOWN);
      return;
    }
    const io = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          // what already lies above the viewport (a reload half-way down, a jump to a section)
          // is shown at once: nothing should fade in while scrolling back up
          const above = entry.boundingClientRect.bottom <= 0;
          if (!entry.isIntersecting && !above) continue;
          entry.target.classList.add(Reveals.SHOWN);
          io.unobserve(entry.target);
        }
      },
      { rootMargin: '0px 0px -6% 0px' },
    );
    for (const el of this.targets) io.observe(el);
  }
}
