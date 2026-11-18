import type { ViewState } from './view-state';

/** Something on the page that moves with the scroll position. */
export interface ScrollDriven {
  /** Reads where the thing is. Asks the browser for layout: called only when the layout can have changed. */
  measure(scrollY: number): void;
  /** Writes the styles for a scroll position. Reads nothing from the page. */
  apply(view: ViewState): void;
}
