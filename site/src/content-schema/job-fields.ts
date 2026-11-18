import { z } from 'astro/zod';
import { text } from './common-fields';

/** experience/NN-<slug>.md, one role; body: a bullet list, or a single paragraph */
export const jobFields = {
  title: text,
  org: text,
  orgNote: text,
  /** e.g. "Oct 2021 – Jul 2026" */
  when: text,
  /** e.g. "4 yrs 10 mos" */
  length: text,
  current: z.boolean().optional(),
};
