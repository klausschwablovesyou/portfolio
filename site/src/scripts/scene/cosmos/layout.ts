/** What the background has to know about the page to keep out of its way. */
export type Layout = {
  /** the free strip to the left of the page column, as a part of the view width */
  margin: number;
  /**
   * Where the band of numbers that closes the first screen begins while the page is at the top,
   * as a view height (1 = top edge, -1 = bottom edge; below -1 it starts under the fold)
   */
  band: number;
  /** the free spot beside the buttons of the first screen, x and y in the view, or null */
  spot: [number, number] | null;
  /** the scroll range of the page, in pixels */
  maxScroll: number;
};
