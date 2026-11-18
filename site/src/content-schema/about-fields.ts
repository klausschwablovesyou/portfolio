import { z } from 'astro/zod';
import { kicker, text } from './common-fields';

/** about.md; body: the paragraph */
export const aboutFields = {
  ...kicker,
  portraitAlt: text,
  quote: text,
  quoteSource: text,
  leadershipTitle: text,
  leadership: z.array(text),
  languagesTitle: text,
  languages: z.array(z.object({ name: text, level: text })),
};
