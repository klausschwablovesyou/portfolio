import { GRAPH_MARKS } from './graph-marks';
import { TimeScale } from './time-scale';

/** What the materials of the graph share: one write per frame reaches lines, dots and lights. */
export class GraphUniforms {
  /** the x up to which the graph has drawn itself in */
  public readonly uReveal = { value: -TimeScale.LENGTH };
  public readonly uTime = { value: 0 };
  /** 1 → 0 as the graph scrolls away */
  public readonly uFade = { value: 1 };
  /** graph units per CSS pixel, so widths can be given in pixels */
  public readonly uUnitsPerPx = { value: 1 / GRAPH_MARKS.referenceUnitPx };
  /** how much taller than wide the anchor scales the graph */
  public readonly uStretch = { value: 1 };
  /** device pixels per CSS pixel of the drawing buffer */
  public readonly uPx = { value: 1 };
  /** the size of the marks against their size on a desktop hero */
  public readonly uScale = { value: 1 };
}
