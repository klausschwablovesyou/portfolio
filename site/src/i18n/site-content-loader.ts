import { ContentSource } from './content-source';
import { defaultLocale, type Locale } from './locale';
import { TranslationParity } from './translation-parity';

/**
 * Reads the content of one language from the Markdown files in src/content/ into one object
 * for the templates. Frontmatter properties are plain text; the Markdown bodies are rendered
 * to HTML and are used with set:html.
 */
export class SiteContentLoader {
  public constructor(private readonly source: ContentSource = new ContentSource()) {}

  public async load(locale: Locale) {
    const parity = new TranslationParity(locale, defaultLocale);
    const { source } = this;

    const [site, hero, stats, about, stacks, experience, jobs, work, cards, skills, earlier, contact, notFound] =
      await Promise.all([
        source.section('site', locale),
        source.section('hero', locale),
        source.section('stats', locale),
        source.section('about', locale),
        source.section('stacks', locale),
        source.section('experience', locale),
        this.translatedItems('jobs', locale, parity),
        source.section('work', locale),
        this.translatedItems('cards', locale, parity),
        source.section('skills', locale),
        source.section('earlier', locale),
        source.section('contact', locale),
        source.section('notFound', locale),
      ]);
    const [timeline, contactDetails, referenceCards] = await Promise.all([
      source.shared('timeline'),
      source.shared('contactDetails'),
      source.items('cards', defaultLocale),
    ]);
    parity.assertSameFacts(
      cards.map((card) => card.data),
      referenceCards.map((card) => card.data),
    );

    return {
      locale,
      ...site.data,
      timeline,
      contactDetails,
      hero: { ...hero.data, pitch: hero.body.inline() },
      stats: stats.data,
      about: { ...about.data, paragraph: about.body.inline() },
      stacks: { ...stacks.data, intro: stacks.body.inline() },
      experience: {
        ...experience.data,
        /** points: a bulleted body; desc: a single-paragraph body */
        jobs: jobs.map(({ data, body }) => {
          const points = body.listItems();
          return points.length
            ? { ...data, points, desc: undefined }
            : { ...data, points: undefined, desc: body.inline() };
        }),
      },
      work: {
        ...work.data,
        intro: work.body.inline(),
        cards: cards.map(({ data, body }) => ({ ...data, sentence: body.inline() })),
      },
      skills: { ...skills.data, groups: skills.body.headedParagraphs() },
      earlier: earlier.data,
      contact: { ...contact.data, line: contact.body.inline() },
      notFound: { ...notFound.data, text: notFound.body.inline() },
    };
  }

  /** A folder of items that every language has the same files of, and at least one. */
  private async translatedItems<C extends 'jobs' | 'cards'>(collection: C, locale: Locale, parity: TranslationParity) {
    const [files, referenceFiles] = await Promise.all([
      this.source.items(collection, locale),
      this.source.items(collection, defaultLocale),
    ]);
    parity.assertSameFiles(collection, files, referenceFiles);
    if (!files.length) throw new Error(`src/content/${locale}/: the ${collection} folder is empty`);
    return files;
  }
}
