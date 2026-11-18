import { getCollection, getEntry, type CollectionEntry, type CollectionKey } from 'astro:content';

/**
 * Reads the content of one language from the Markdown files in src/content/ (see
 * content.config.ts) into one object for the templates. Frontmatter properties are plain text;
 * the Markdown bodies are rendered to HTML and are used with set:html.
 *
 * Supported languages. Adding one: copy src/content/en/ to src/content/<code>/ and translate
 * it, add the code here, and add it to SUPPORTED_LOCALES in backend/src/config.ts.
 */
export const locales = ['en', 'hu'] as const;
export type Locale = (typeof locales)[number];
export const defaultLocale: Locale = 'en';

export type SiteContent = Awaited<ReturnType<typeof load>>;
/** The career timeline (src/content/shared/timeline.md), also handed to the 3D stack graph. */
export type Timeline = SiteContent['timeline'];

export function isLocale(value: string | undefined): value is Locale {
  return !!value && (locales as readonly string[]).includes(value);
}

/** Path of a language's page, e.g. "/hu/". */
export function localePath(locale: Locale, hash = ''): string {
  return `/${locale}/${hash}`;
}

const cache = new Map<Locale, ReturnType<typeof load>>();

/** The content of one language. */
export function getContent(locale: Locale): ReturnType<typeof load> {
  let content = cache.get(locale);
  if (!content) {
    content = load(locale);
    cache.set(locale, content);
  }
  return content;
}

type Items = 'jobs' | 'cards';
type Shared = 'timeline' | 'contactDetails';
type WithHtml<C extends CollectionKey> = CollectionEntry<C>['data'] & { html: string };
const withHtml = <C extends CollectionKey>(e: CollectionEntry<C>) =>
  ({ ...e.data, html: e.rendered?.html ?? '' }) as WithHtml<C>;

/** a language-independent file: src/content/shared/<name>.md */
async function shared<C extends Shared>(collection: C): Promise<CollectionEntry<C>['data']> {
  const entry = (await getEntry(collection, 'shared')) as CollectionEntry<C> | undefined;
  if (!entry) throw new Error(`src/content/shared/: the ${collection} file is missing`);
  return entry.data;
}

async function load(locale: Locale) {
  /** a section: the file src/content/<locale>/<name>.md */
  async function one<C extends Exclude<CollectionKey, Items | Shared>>(collection: C): Promise<WithHtml<C>> {
    const entry = (await getEntry(collection, locale)) as CollectionEntry<C> | undefined;
    if (!entry) throw new Error(`src/content/${locale}/: the ${collection} file is missing`);
    return withHtml(entry);
  }
  /** a folder of items, in the order of their file names; every language has the same files */
  async function many<C extends Items>(collection: C): Promise<WithHtml<C>[]> {
    const all = (await getCollection(collection)) as CollectionEntry<C>[];
    const of = (l: Locale) => all.filter((e) => e.id.startsWith(`${l}/`)).sort((a, b) => a.id.localeCompare(b.id));
    const names = (l: Locale) => of(l).map((e) => e.id.slice(l.length + 1)).join(', ');
    if (names(locale) !== names(defaultLocale)) {
      throw new Error(`src/content/${locale}/ ${collection}: [${names(locale)}] differs from ${defaultLocale}: [${names(defaultLocale)}]`);
    }
    const entries = of(locale);
    if (!entries.length) throw new Error(`src/content/${locale}/: the ${collection} folder is empty`);
    return entries.map((e) => withHtml(e));
  }

  const [site, hero, stats, about, stacks, experience, jobs, work, cards, skills, earlier, contact, notFound] =
    await Promise.all([
      one('site'),
      one('hero'),
      one('stats'),
      one('about'),
      one('stacks'),
      one('experience'),
      many('jobs'),
      one('work'),
      many('cards'),
      one('skills'),
      one('earlier'),
      one('contact'),
      one('notFound'),
    ]);
  const [timeline, contactDetails, allCards] = await Promise.all([
    shared('timeline'),
    shared('contactDetails'),
    getCollection('cards'),
  ]);
  const defaultCards = allCards
    .filter((e) => e.id.startsWith(`${defaultLocale}/`))
    .sort((a, b) => a.id.localeCompare(b.id))
    .map((e) => e.data);

  // years, link and tags of a product are the same in every language
  cards.forEach((card, i) => {
    const d = defaultCards[i];
    const same = (c: typeof d) => JSON.stringify([c.years, c.url, c.tags]);
    if (same(card) !== same(d)) {
      throw new Error(`src/content/${locale}/work/: "${card.name}" has other years, url or tags than in ${defaultLocale}/`);
    }
  });

  const { html: _site, ...siteProps } = site;
  const { html: pitch, ...heroProps } = hero;
  const { html: _stats, ...statsProps } = stats;
  const { html: paragraph, ...aboutProps } = about;
  const { html: stacksIntro, ...stacksProps } = stacks;
  const { html: _experience, ...experienceProps } = experience;
  const { html: workIntro, ...workProps } = work;
  const { html: skillsBody, ...skillsProps } = skills;
  const { html: _earlier, ...earlierProps } = earlier;
  const { html: line, ...contactProps } = contact;
  const { html: notFoundText, ...notFoundProps } = notFound;

  return {
    locale,
    ...siteProps,
    timeline,
    contactDetails,
    hero: { ...heroProps, pitch: inline(pitch) },
    stats: statsProps,
    about: { ...aboutProps, paragraph: inline(paragraph) },
    stacks: { ...stacksProps, intro: inline(stacksIntro) },
    experience: {
      ...experienceProps,
      /** points: a bulleted body; desc: a single-paragraph body */
      jobs: jobs.map(({ html, ...job }) => {
        const points = listItems(html);
        return points.length ? { ...job, points, desc: undefined } : { ...job, points: undefined, desc: inline(html) };
      }),
    },
    work: {
      ...workProps,
      intro: inline(workIntro),
      cards: cards.map(({ html, ...card }) => ({ ...card, sentence: inline(html) })),
    },
    skills: { ...skillsProps, groups: headedParagraphs(skillsBody) },
    earlier: earlierProps,
    contact: { ...contactProps, line: inline(line) },
    notFound: { ...notFoundProps, text: inline(notFoundText) },
  };
}

/** The inside of a body that is a single paragraph. */
function inline(html: string): string {
  const m = html.trim().match(/^<p>([\s\S]*)<\/p>$/);
  if (!m || m[1].includes('<p>')) throw new Error(`Expected a single paragraph, got: ${html}`);
  return m[1];
}

/** The items of a body that is a bullet list; empty if it is not one. */
function listItems(html: string): string[] {
  if (!html.trim().startsWith('<ul>')) return [];
  return [...html.matchAll(/<li>([\s\S]*?)<\/li>/g)].map((m) => m[1].trim());
}

/** "## Title" + paragraph pairs, as { title, items } (both HTML). */
function headedParagraphs(html: string): { title: string; items: string }[] {
  return [...html.matchAll(/<h2[^>]*>([\s\S]*?)<\/h2>\s*<p>([\s\S]*?)<\/p>/g)].map((m) => ({
    title: m[1].trim(),
    items: m[2].trim(),
  }));
}
