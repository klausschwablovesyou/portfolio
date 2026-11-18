import { Points } from 'three';
import type { CosmosUniforms } from '../cosmos-uniforms';
import { COSMOS_VIEW } from '../cosmos-view';
import { StarFieldGeometry } from './star-field-geometry';
import { StarMaterial } from './star-material';

/**
 * The stars with depth: points that the camera travels past, so the near ones cross the view
 * many times faster than the far ones. That difference is what makes the background read as
 * space instead of as a pattern.
 *
 * The field is endless. A star's box grows with its depth (a little larger than the view
 * there) and the star wraps around inside it; it re-enters outside the view.
 */
export class Stars {
  /** size of the wrap box against the view */
  private static readonly MARGIN = 1.3;
  /** stars drawn per unit of aspect ratio, so a phone is as densely starred as a wide screen */
  private static readonly PER_ASPECT = 700;
  private static readonly FEWEST = 320;

  public readonly points: Points;

  private readonly geometry = new StarFieldGeometry();
  private readonly material: StarMaterial;

  public constructor(cosmos: CosmosUniforms) {
    this.material = new StarMaterial(cosmos);
    this.points = new Points(this.geometry, this.material);
    // the stored positions are places in the wrap box, not world positions
    this.points.frustumCulled = false;
  }

  public resize(aspect: number): void {
    const { MARGIN, PER_ASPECT, FEWEST } = Stars;
    this.material.setSpan(2 * COSMOS_VIEW.halfHeight * aspect * MARGIN, 2 * COSMOS_VIEW.halfHeight * MARGIN);
    // the stars are in random order, so any first part of them is an even sample
    const count = Math.min(StarFieldGeometry.COUNT, Math.max(FEWEST, Math.round(PER_ASPECT * aspect)));
    this.geometry.setDrawRange(0, count);
  }

  public dispose(): void {
    this.geometry.dispose();
    this.material.dispose();
  }
}
