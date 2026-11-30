import { z } from 'astro/zod';
import { text, year, yearSpan } from './common-fields';

/** shared/timeline.md: the career in years, drawn as the chart and as the 3D stack graph. */
export const timelineFields = {
  start: year,
  end: year,
  axisYears: z.array(year),
  roleStarts: z.array(year),
  levelSpans: z.array(z.object({ ...yearSpan, current: z.boolean() }).strict()),
  stacks: z.array(
    z
      .object({
        name: text,
        ...yearSpan,
        years: text,
        current: z.boolean(),
        labelSide: z.enum(['before', 'after', 'inside']),
        segments: z.array(z.object({ name: text, ...yearSpan, years: text }).strict()).optional(),
        /** years inside the span when the stack was not used: a break in its bar and its branch */
        gaps: z.array(z.object(yearSpan).strict()).optional(),
      })
      .strict(),
  ),
};
