import type { Locale } from './locale';
import type { SiteContent } from './site-content';
import { SiteContentLoader } from './site-content-loader';

/** The content of every language, each read once however many pages ask for it. */
export class ContentCatalog {
  private readonly loaded = new Map<Locale, Promise<SiteContent>>();

  public constructor(private readonly loader: SiteContentLoader = new SiteContentLoader()) {}

  public of(locale: Locale): Promise<SiteContent> {
    let content = this.loaded.get(locale);
    if (!content) {
      content = this.loader.load(locale);
      this.loaded.set(locale, content);
    }
    return content;
  }
}
