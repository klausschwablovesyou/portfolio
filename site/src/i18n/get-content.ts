import { ContentCatalog } from './content-catalog';
import type { Locale } from './locale';
import type { SiteContent } from './site-content';

const catalog = new ContentCatalog();

/** The content of one language. */
export function getContent(locale: Locale): Promise<SiteContent> {
  return catalog.of(locale);
}
