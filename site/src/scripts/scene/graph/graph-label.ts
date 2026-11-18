import type { Vector3 } from 'three';

/** Where an HTML label of the graph belongs, and how visible it is. */
export type GraphLabel = {
  /** world-space point the label hangs on */
  point: Vector3;
  /** 0–1: follows the draw-in of the graph */
  opacity: number;
};
