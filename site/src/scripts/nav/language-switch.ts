/** The language switch: it remembers the choice in a cookie and keeps the current section. */
export class LanguageSwitch {
  public static readonly SELECTOR = '[data-lang-switch]';
  /** the cookie the backend reads to pick the language of "/" (LocaleCookie there) */
  private static readonly COOKIE = 'lang';
  private static readonly COOKIE_SECONDS = 31536000;

  public constructor(private readonly links: readonly HTMLAnchorElement[]) {}

  public start(): void {
    for (const link of this.links) {
      link.addEventListener('click', () => {
        const lang = link.dataset.langSwitch;
        if (lang) {
          document.cookie = `${LanguageSwitch.COOKIE}=${lang}; path=/; max-age=${LanguageSwitch.COOKIE_SECONDS}; samesite=lax`;
        }
      });
    }
  }

  /** Points the links at the same section of the other language. */
  public keepSection(id: string): void {
    for (const link of this.links) {
      const base = link.getAttribute('href')?.split('#')[0] ?? '/';
      link.setAttribute('href', id && id !== 'top' ? `${base}#${id}` : base);
    }
  }
}
