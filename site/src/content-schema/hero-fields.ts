import { z } from 'astro/zod';
import { text } from './common-fields';

/** hero.md; body: the pitch */
export const heroFields = {
  status: text,
  /** two lines; the second is set in amber */
  nameLines: z.tuple([text, text]),
  role: text,
  tagline: text,
  ctaPrimary: text,
  ctaSecondary: text,
  towerCaption: text,
};
