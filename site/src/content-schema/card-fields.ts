import { z } from 'astro/zod';
import { text } from './common-fields';

/** work/NN-<slug>.md, one product; body: one sentence about the product */
export const cardFields = {
  name: text,
  company: text,
  role: text,
  /** printed span, e.g. "2021–26" */
  years: text,
  /** product or company website, opened in a new tab */
  url: z.url().optional(),
  tags: z.array(text),
};
