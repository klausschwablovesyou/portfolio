import type { Point } from './point';

/** What one frame hands to everything that is drawn in it. */
export type FrameState = {
  /** seconds the scene has been running; stands still with reduced motion */
  time: number;
  /** seconds since the frame before */
  dt: number;
  scrollY: number;
  /** the scroll position the cameras follow: scrollY with a little inertia */
  scrollEase: number;
  /** reduced motion: the scene holds still */
  still: boolean;
  /** the pointer, smoothed; the middle of the view with reduced motion */
  pointer: Point;
  /** how much the pointer has moved lately */
  boost: number;
  /** 0 → 1 while the opening shot settles */
  intro: number;
};
