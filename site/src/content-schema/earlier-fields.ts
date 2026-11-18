import { z } from 'astro/zod';
import { kicker, text } from './common-fields';

/** earlier.md */
export const earlierFields = {
  ...kicker,
  rows: z.array(z.object({ years: text, name: text, what: text })),
};
