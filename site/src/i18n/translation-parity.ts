import type { ContentFile } from './content-file';
import type { Locale } from './locale';

/** Checks one language against the reference language, so nothing ships untranslated or out of step. */
export class TranslationParity {
  public constructor(
    private readonly locale: Locale,
    private readonly reference: Locale,
  ) {}

  /** Every language has the same item files in a folder. */
  public assertSameFiles(collection: string, files: ContentFile<unknown>[], referenceFiles: ContentFile<unknown>[]): void {
    const names = (list: ContentFile<unknown>[]) => list.map((f) => f.name).join(', ');
    if (names(files) !== names(referenceFiles)) {
      throw new Error(
        `src/content/${this.locale}/ ${collection}: [${names(files)}] differs from ${this.reference}: [${names(referenceFiles)}]`,
      );
    }
  }

  /**
   * Years and tags of a product are the same in every language, and so is whether it has a link.
   * The link itself may differ: a product can have its own site per language (Kérdezem.hu / Veys).
   */
  public assertSameFacts<Card extends { name: string; years: string; url?: string; tags: string[] }>(
    cards: Card[],
    referenceCards: Card[],
  ): void {
    const facts = (c: Card) => JSON.stringify([c.years, c.url !== undefined, c.tags]);
    cards.forEach((card, i) => {
      if (facts(card) !== facts(referenceCards[i])) {
        throw new Error(
          `src/content/${this.locale}/work/: "${card.name}" has other years or tags than in, or a link only on one side of, ${this.reference}/`,
        );
      }
    });
  }
}
