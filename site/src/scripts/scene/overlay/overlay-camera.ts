import { PerspectiveCamera } from 'three';
import type { Point } from '../point';

/**
 * The camera of the anchored objects. It looks straight ahead, so each object can follow an
 * HTML element and the 3D layout follows the responsive HTML layout.
 */
export class OverlayCamera extends PerspectiveCamera {
  private static readonly FOV = 35;
  private static readonly DISTANCE = 16;
  /** height of the view on the plane z = 0, in world units */
  public static readonly VIEW_HEIGHT = 2 * Math.tan((OverlayCamera.FOV * Math.PI) / 360) * OverlayCamera.DISTANCE;

  public constructor(aspect: number) {
    super(OverlayCamera.FOV, aspect, 0.1, 120);
    this.position.set(0, 0, OverlayCamera.DISTANCE);
  }

  /**
   * Slight camera drift with the pointer; anchors include the camera offset, so the anchored
   * objects stay on their elements.
   */
  public driftWith(pointer: Point): void {
    this.position.x = pointer.x * 0.3;
    this.position.y = pointer.y * 0.2;
  }

  public setAspect(aspect: number): void {
    this.aspect = aspect;
    this.updateProjectionMatrix();
  }
}
