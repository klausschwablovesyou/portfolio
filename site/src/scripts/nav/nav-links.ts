/** The links of the navigation bar; the one of the section being read is highlighted. */
export class NavLinks {
  public static readonly SELECTOR = '[data-nav-link]';

  public constructor(private readonly links: readonly HTMLAnchorElement[]) {}

  /** id: the section being read; sections without a link highlight none */
  public highlight(id: string): void {
    for (const link of this.links) {
      const on = link.dataset.navLink === id;
      link.classList.toggle('is-active', on);
      if (on) link.setAttribute('aria-current', 'location');
      else link.removeAttribute('aria-current');
    }
  }
}
