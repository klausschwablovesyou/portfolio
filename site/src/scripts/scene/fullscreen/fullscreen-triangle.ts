import { BufferGeometry, Float32BufferAttribute } from 'three';

/** One triangle that covers the screen. */
export class FullscreenTriangle extends BufferGeometry {
  public constructor() {
    super();
    this.setAttribute('position', new Float32BufferAttribute([-1, -1, 0, 3, -1, 0, -1, 3, 0], 3));
  }
}
