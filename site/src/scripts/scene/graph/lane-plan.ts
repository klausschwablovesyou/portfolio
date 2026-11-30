/**
 * Where every branch of the graph runs: its lane (rows above or below the trunk) and depth,
 * in the order of the stacks in the timeline.
 */
export const LANE_PLAN: {
  /** the distance between two lanes, in graph units */
  spacing: number;
  lanes: { lane: number; z: number; labelLead?: number }[];
} = {
  spacing: 0.82,
  lanes: [
    { lane: 3, z: -0.55 }, // Java Spring
    { lane: 2, z: 0.5 }, // Angular
    // Ionic · Flutter: the outermost lane above, so its two runs (2020–21 and from 2025) cross
    // no other branch on their way out; its first merge meets Java Spring forking off in 2021
    { lane: 4, z: 0.3 },
    // React shares a lane with PHP (PHP ends in 2017, React starts in 2018); below the trunk,
    // so its merge in 2020 does not cross Angular forking off at the same point
    { lane: -1, z: -0.5 }, // React
    { lane: 1, z: -0.2 }, // TypeScript
    // .NET · C# shares a lane with Flash (they never overlap); its label starts a little later,
    // so the two labels keep apart on a phone
    { lane: -2, z: 0.6, labelLead: 1.45 },
    { lane: -1, z: -0.5 }, // PHP · Symfony
    { lane: -2, z: 0.6 }, // Flash · ActionScript
    { lane: -3, z: 0.15 }, // SQL: under everything, from 2003 to today
  ],
};
