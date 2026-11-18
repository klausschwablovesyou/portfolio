/**
 * Which section the reader is in: the topmost one that crosses the reading line. Every section
 * with an id counts, so the language switch can keep any of them.
 */
export class ActiveSection {
  private readonly visible = new Set<HTMLElement>();
  private activeId = '';

  /** onChange: called with the id of the new section, or '' when the reader is in none */
  public constructor(
    private readonly sections: readonly HTMLElement[],
    private readonly onChange: (id: string) => void,
  ) {}

  public start(): void {
    if (!this.sections.length) return;
    const io = new IntersectionObserver(
      (entries) => {
        for (const e of entries) {
          if (e.isIntersecting) this.visible.add(e.target as HTMLElement);
          else this.visible.delete(e.target as HTMLElement);
        }
        // The topmost section crossing the reading line wins.
        const current = this.sections.find((s) => this.visible.has(s));
        this.activate(current ? current.id : '');
      },
      { rootMargin: '-45% 0px -54% 0px' },
    );
    for (const section of this.sections) io.observe(section);
  }

  private activate(id: string): void {
    if (id === this.activeId) return;
    this.activeId = id;
    this.onChange(id);
  }
}
