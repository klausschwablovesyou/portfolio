import { z } from 'astro/zod';
import { kicker, text } from './common-fields';

/** contact.md; body: the line under the heading */
export const contactFields = {
  ...kicker,
  phoneNote: text,
  location: text,
  timezoneNote: text,
  cv: text,
  cvNote: text,
  labels: z.object({ phone: text, email: text, linkedin: text, location: text }),
};
