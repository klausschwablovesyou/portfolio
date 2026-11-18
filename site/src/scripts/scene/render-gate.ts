/** Render gating: the scene is worth drawing only while a dark (transparent) section is on screen and the tab is visible. */
export class RenderGate {
  private readonly visibleDark = new Set<Element>();

  /** onChange: called whenever a dark section comes on or goes off screen */
  public constructor(private readonly onChange: () => void) {}

  public watch(): void {
    const io = new IntersectionObserver(
      (entries) => {
        for (const e of entries) {
          if (e.isIntersecting) this.visibleDark.add(e.target);
          else this.visibleDark.delete(e.target);
        }
        this.onChange();
      },
      { rootMargin: '80px 0px' },
    );
    document.querySelectorAll('.dark').forEach((el) => io.observe(el));
  }

  public get open(): boolean {
    return !document.hidden && this.visibleDark.size > 0;
  }
}
