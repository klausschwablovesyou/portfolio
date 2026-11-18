import { Injectable } from '@danet/core';
import { isLocale, type Locale } from './locale.ts';

/** The `lang` cookie, set by the site's language switch. */
@Injectable()
export class LocaleCookie {
  public static readonly NAME = 'lang';

  /** The language the cookie names, or null when there is no such cookie or its value is unknown. */
  public read(cookieHeader: string | null | undefined): Locale | null {
    if (!cookieHeader) return null;
    for (const part of cookieHeader.split(';')) {
      const eq = part.indexOf('=');
      if (eq < 0) continue;
      if (part.slice(0, eq).trim() !== LocaleCookie.NAME) continue;
      const value = part.slice(eq + 1).trim().toLowerCase();
      return isLocale(value) ? value : null;
    }
    return null;
  }
}
