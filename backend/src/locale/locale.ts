/* The languages of the site, as the backend knows them. */

/** Languages the site is built in. Keep in sync with site/src/i18n/locale.ts. */
export const SUPPORTED_LOCALES = ['en', 'hu'] as const;

export type Locale = (typeof SUPPORTED_LOCALES)[number];

export const DEFAULT_LOCALE: Locale = 'en';

export function isLocale(value: string): value is Locale {
  return (SUPPORTED_LOCALES as readonly string[]).includes(value);
}
