/** What changes in the look of the picture from frame to frame. */
export type FrameLook = {
  /** moves the grain; 0 holds it still */
  time: number;
  /** false on the lowest tier: the bloom pyramid is skipped */
  bloom: boolean;
};
