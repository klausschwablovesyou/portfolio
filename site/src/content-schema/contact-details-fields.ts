import { z } from 'astro/zod';
import { text } from './common-fields';

/** shared/contact-details.md */
export const contactDetailsFields = {
  phone: z.object({ display: text, href: text }).nullable(),
  email: z.email(),
  linkedin: z.object({ display: text, href: z.url() }),
  cvHref: text,
};
