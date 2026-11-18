import { z } from 'astro/zod';
import { text } from './common-fields';

/** site.md: what belongs to the page as a whole. */
export const siteFields = {
  /** BCP 47 tag for <html lang> */
  htmlLang: text,
  /** Open Graph locale, e.g. en_GB */
  ogLocale: text,
  meta: z.object({ title: text, description: text }),
  a11y: z.object({
    skipLink: text,
    mainNav: text,
    languageSwitch: text,
    /** "Switch to English" style label, keyed by target locale */
    switchTo: z.object({ en: text, hu: text }),
    scrollProgress: text,
    home: text,
  }),
  /** id: the section the link points to */
  nav: z.array(z.object({ id: text, label: text })),
  footer: z.object({ builtWith: text }),
};
