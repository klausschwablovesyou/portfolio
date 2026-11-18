/**
 * The site content, one folder per language: src/content/<locale>/, and src/content/shared/
 * for what is the same in every language (the career timeline, the contact details).
 *
 * Every section is a Markdown file. The short, separate strings (headings, labels, dates)
 * are frontmatter properties; the running text is the Markdown body. A list of things with
 * their own properties (roles, products) is a folder with one file per item, in the order
 * of the number the file name starts with.
 *
 * The schemas below check the frontmatter of every file; src/i18n/index.ts checks that
 * every language has every file, so nothing ships untranslated.
 */
import { defineCollection } from 'astro:content';
import { glob } from 'astro/loaders';
import { z } from 'astro/zod';

const text = z.string().min(1);

/** One file per language: src/content/<locale>/<name>.md, with the id "<locale>". */
function section<T extends z.ZodRawShape>(name: string, shape: T) {
  return defineCollection({
    loader: glob({
      base: './src/content',
      pattern: `*/${name}.md`,
      generateId: ({ entry }) => entry.split('/')[0],
    }),
    schema: z.object(shape).strict(),
  });
}

/** One language-independent file: src/content/shared/<name>.md, with the id "shared". */
function shared<T extends z.ZodRawShape>(name: string, shape: T) {
  return defineCollection({
    loader: glob({ base: './src/content/shared', pattern: `${name}.md`, generateId: () => 'shared' }),
    schema: z.object(shape).strict(),
  });
}

/** One file per item: src/content/<locale>/<folder>/NN-<slug>.md, with the id "<locale>/NN-<slug>". */
function items<T extends z.ZodRawShape>(folder: string, shape: T) {
  return defineCollection({
    loader: glob({
      base: './src/content',
      pattern: `*/${folder}/*.md`,
      generateId: ({ entry }) => entry.replace(/\.md$/, '').replace(`/${folder}/`, '/'),
    }),
    schema: z.object(shape).strict(),
  });
}

const kicker = { kicker: text, heading: text };

const year = z.number().min(1990).max(2100);
const span = { from: year, to: year };

export const collections = {
  site: section('site', {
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
  }),
  /** body: the pitch */
  hero: section('hero', {
    status: text,
    /** two lines; the second is set in amber */
    nameLines: z.tuple([text, text]),
    role: text,
    tagline: text,
    ctaPrimary: text,
    ctaSecondary: text,
    towerCaption: text,
  }),
  stats: section('stats', {
    heading: text,
    /** the headline numbers; a line break in a label marks its preferred break */
    items: z.array(z.object({ value: z.number(), label: text })),
  }),
  /** body: the paragraph */
  about: section('about', {
    ...kicker,
    portraitAlt: text,
    quote: text,
    quoteSource: text,
    leadershipTitle: text,
    leadership: z.array(text),
    languagesTitle: text,
    languages: z.array(z.object({ name: text, level: text })),
  }),
  /** body: the intro */
  stacks: section('stacks', {
    ...kicker,
    legendCurrent: text,
    legendEarlier: text,
    levelsTitle: text,
    /** Junior, Developer, Senior · Lead, Architect */
    levels: z.tuple([text, text, text, text]),
    figureLabel: text,
  }),
  experience: section('experience', kicker),
  /** body: a bullet list, or a single paragraph */
  jobs: items('experience', {
    title: text,
    org: text,
    orgNote: text,
    /** e.g. "Oct 2021 – Jul 2026" */
    when: text,
    /** e.g. "4 yrs 10 mos" */
    length: text,
    current: z.boolean().optional(),
  }),
  /** body: the intro */
  work: section('work', {
    ...kicker,
    /** screen-reader hint after a card's link: the site opens in a new tab */
    newTab: text,
  }),
  /** body: one sentence about the product */
  cards: items('work', {
    name: text,
    company: text,
    role: text,
    /** printed span, e.g. "2021–26" */
    years: text,
    /** product or company website, opened in a new tab */
    url: z.url().optional(),
    tags: z.array(text),
  }),
  /** body: one "## group title" heading per group, each followed by one paragraph; bold marks the core items */
  skills: section('skills', kicker),
  earlier: section('earlier', {
    ...kicker,
    rows: z.array(z.object({ years: text, name: text, what: text })),
  }),
  /** body: the line under the heading */
  contact: section('contact', {
    ...kicker,
    phoneNote: text,
    location: text,
    timezoneNote: text,
    cv: text,
    cvNote: text,
    labels: z.object({ phone: text, email: text, linkedin: text, location: text }),
  }),
  /** body: the text */
  notFound: section('not-found', {
    title: text,
    back: text,
  }),

  timeline: shared('timeline', {
    start: year,
    end: year,
    axisYears: z.array(year),
    roleStarts: z.array(year),
    levelSpans: z.array(z.object({ ...span, current: z.boolean() }).strict()),
    stacks: z.array(
      z
        .object({
          name: text,
          ...span,
          years: text,
          current: z.boolean(),
          labelSide: z.enum(['before', 'after', 'inside']),
          segments: z.array(z.object({ name: text, ...span, years: text }).strict()).optional(),
        })
        .strict(),
    ),
  }),
  contactDetails: shared('contact-details', {
    phone: z.object({ display: text, href: text }).nullable(),
    email: z.email(),
    linkedin: z.object({ display: text, href: z.url() }),
    cvHref: text,
  }),
};
