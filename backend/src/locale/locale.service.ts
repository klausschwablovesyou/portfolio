import { Injectable } from '@danet/core';
import { AcceptLanguage } from './accept-language.ts';
import { DEFAULT_LOCALE, type Locale } from './locale.ts';
import { LocaleCookie } from './locale-cookie.ts';

/**
 * Picks the language for "/": the `lang` cookie first (set by the site's language switch),
 * then the Accept-Language header, then English.
 */
@Injectable()
export class LocaleService {
  public constructor(
    private readonly cookie: LocaleCookie,
    private readonly acceptLanguage: AcceptLanguage,
  ) {}

  public negotiate(cookieHeader: string | null | undefined, acceptLanguage: string | null | undefined): Locale {
    return this.cookie.read(cookieHeader) ?? this.acceptLanguage.preferred(acceptLanguage) ?? DEFAULT_LOCALE;
  }
}
