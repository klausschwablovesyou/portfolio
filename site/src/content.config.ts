/**
 * The site content, one folder per language: src/content/<locale>/, and src/content/shared/
 * for what is the same in every language (the career timeline, the contact details).
 *
 * Every section is a Markdown file. The short, separate strings (headings, labels, dates)
 * are frontmatter properties; the running text is the Markdown body. A list of things with
 * their own properties (roles, products) is a folder with one file per item, in the order
 * of the number the file name starts with.
 *
 * The fields of every file are in src/content-schema/, one file per kind of content, and are
 * checked here; src/i18n/ checks that every language has every file, so nothing ships
 * untranslated.
 */
import { aboutFields } from './content-schema/about-fields';
import { cardFields } from './content-schema/card-fields';
import { kicker } from './content-schema/common-fields';
import { contactDetailsFields } from './content-schema/contact-details-fields';
import { contactFields } from './content-schema/contact-fields';
import { earlierFields } from './content-schema/earlier-fields';
import { heroFields } from './content-schema/hero-fields';
import { jobFields } from './content-schema/job-fields';
import { MarkdownCollections } from './content-schema/markdown-collections';
import { notFoundFields } from './content-schema/not-found-fields';
import { siteFields } from './content-schema/site-fields';
import { stacksFields } from './content-schema/stacks-fields';
import { statsFields } from './content-schema/stats-fields';
import { timelineFields } from './content-schema/timeline-fields';
import { workFields } from './content-schema/work-fields';

const markdown = new MarkdownCollections('./src/content');

export const collections = {
  site: markdown.section('site', siteFields),
  hero: markdown.section('hero', heroFields),
  stats: markdown.section('stats', statsFields),
  about: markdown.section('about', aboutFields),
  stacks: markdown.section('stacks', stacksFields),
  experience: markdown.section('experience', kicker),
  jobs: markdown.items('experience', jobFields),
  work: markdown.section('work', workFields),
  cards: markdown.items('work', cardFields),
  /** body: one "## group title" heading per group, each followed by one paragraph; bold marks the core items */
  skills: markdown.section('skills', kicker),
  earlier: markdown.section('earlier', earlierFields),
  contact: markdown.section('contact', contactFields),
  notFound: markdown.section('not-found', notFoundFields),

  timeline: markdown.shared('timeline', timelineFields),
  contactDetails: markdown.shared('contact-details', contactDetailsFields),
};
