import { Injectable } from '@danet/core';
import { isLocale, type Locale } from './locale.ts';

/** The Accept-Language request header. */
@Injectable()
export class AcceptLanguage {
  /** Highest-q supported language; "hu-HU" matches "hu". Ties keep header order. */
  public preferred(header: string | null | undefined): Locale | null {
    if (!header) return null;
    for (const tag of this.rankedTags(header)) {
      const primary = tag.split('-')[0];
      if (isLocale(primary)) return primary;
    }
    return null;
  }

  /** The language tags of the header, the most wanted first; q=0 means "not this one". */
  private rankedTags(header: string): string[] {
    return header
      .split(',')
      .map((entry, index) => {
        const [tag, ...params] = entry.trim().split(';');
        return { tag: tag.trim().toLowerCase(), q: this.quality(params), index };
      })
      .filter((e) => e.tag && e.q > 0)
      .sort((a, b) => b.q - a.q || a.index - b.index)
      .map((e) => e.tag);
  }

  /** The q parameter of one entry: 1 when it is absent, 0 when it is not a number. */
  private quality(params: string[]): number {
    let q = 1;
    for (const p of params) {
      const [k, v] = p.trim().split('=');
      if (k === 'q') q = Number(v);
    }
    return Number.isFinite(q) ? q : 0;
  }
}
