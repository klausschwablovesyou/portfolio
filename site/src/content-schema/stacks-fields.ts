import { z } from 'astro/zod';
import { kicker, text } from './common-fields';

/** stacks.md; body: the intro */
export const stacksFields = {
  ...kicker,
  legendCurrent: text,
  legendEarlier: text,
  levelsTitle: text,
  /** Junior, Developer, Senior · Lead, Architect */
  levels: z.tuple([text, text, text, text]),
  figureLabel: text,
};
