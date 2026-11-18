/** Line widths and dot sizes of the graph in CSS pixels, at the scale of a desktop hero. */
export const GRAPH_MARKS = {
  width: { open: 2.5, earlier: 1.8, trunk: 2 },
  dot: { role: 5.5, fork: 7.5, era: 6, head: 9.5, halo: 44 },
  /** pixels per graph unit at that scale; smaller graphs get proportionally finer marks, within limits */
  referenceUnitPx: 56,
} as const;
