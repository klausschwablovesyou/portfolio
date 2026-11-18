/* The languages of the site. */

/**
 * Supported languages. Adding one: copy src/content/en/ to src/content/<code>/ and translate
 * it, add the code here, and add it to SUPPORTED_LOCALES in backend/src/locale/locale.ts.
 */
export const locales = ['en', 'hu'] as const;

export type Locale = (typeof locales)[number];

/** The language the others are checked against, and the one a visitor gets when theirs is not there. */
export const defaultLocale: Locale = 'en';

/** Path of a language's page, e.g. "/hu/". */
export function localePath(locale: Locale, hash = ''): string {
  return `/${locale}/${hash}`;
}
