import type { Group } from 'three';
import type { FrameState } from './frame-state';

/**
 * The object drawn beside the contact details. To swap the throwing star for a neutral shape,
 * give the overlay any other object with this interface.
 */
export interface Emblem {
  /** built with a radius of about 1 around the origin; placed and scaled by its anchor */
  readonly group: Group;
  update(frame: FrameState): void;
  dispose(): void;
}
