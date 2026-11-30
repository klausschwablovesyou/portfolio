import type { Timeline } from '../i18n';

type Stack = Timeline['stacks'][number];

/**
 * The inline style that cuts the gaps of a stack out of a bar drawn across `frame` (the
 * stack's own span for the chart bar, the whole axis for the small chart in the hero). A mask
 * rather than a painted gap, because the dark sections are transparent over the 3D scene.
 * Empty for a stack without gaps.
 */
export function gapMask(stack: Stack, frame: { from: number; to: number }): string {
  if (!stack.gaps?.length) return '';
  const at = (year: number): string => `${((year - frame.from) / (frame.to - frame.from)) * 100}%`;
  const stops = stack.gaps.flatMap((gap) => [
    `#000 ${at(gap.from)}`,
    `transparent ${at(gap.from)}`,
    `transparent ${at(gap.to)}`,
    `#000 ${at(gap.to)}`,
  ]);
  return `mask-image:linear-gradient(to right,${stops.join(',')})`;
}
