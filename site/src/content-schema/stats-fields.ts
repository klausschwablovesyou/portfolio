import { z } from 'astro/zod';
import { text } from './common-fields';

/** stats.md */
export const statsFields = {
  heading: text,
  /** the headline numbers; a line break in a label marks its preferred break */
  items: z.array(z.object({ value: z.number(), label: text })),
};
