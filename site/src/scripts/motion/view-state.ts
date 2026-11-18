/** What a scroll frame knows about the window. Read at the start of a frame, never inside one. */
export type ViewState = {
  height: number;
  scrollY: number;
  /** the visitor asked for reduced motion */
  still: boolean;
  /** the window is at least as wide as the desktop breakpoint */
  desktop: boolean;
};
