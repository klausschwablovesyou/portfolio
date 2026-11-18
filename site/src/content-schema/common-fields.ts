/* The fields that several kinds of content share. */
import { z } from 'astro/zod';

/** A string that is not empty. */
export const text = z.string().min(1);

export const year = z.number().min(1990).max(2100);

/** The fields of something that lasted from one year to another. */
export const yearSpan = { from: year, to: year };

/** The fields every section starts with: the small line above the heading, and the heading. */
export const kicker = { kicker: text, heading: text };
