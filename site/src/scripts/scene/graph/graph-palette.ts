import { Color } from 'three';

/** The colours of the graph. They are light, not paint: values above 1 are what the bloom picks up. */
export const GRAPH_PALETTE = {
  /** the stacks still in use */
  amber: new Color('#F2B33D').multiplyScalar(1.45),
  /** the stacks of earlier years */
  earlier: new Color('#6A97A2').multiplyScalar(0.9),
  trunk: new Color('#DCE8E6'),
  blueprint: new Color('#A9CDD5'),
} as const;
