import { BufferGeometry, Float32BufferAttribute, type Color } from 'three';

/**
 * Collects round marks (commit dots, head lights) into one set of points, so they are one draw
 * call. They are sprites of a size in pixels, so they stay round however the graph is scaled.
 */
export class DotBatch {
  private readonly position: number[] = [];
  private readonly color: number[] = [];
  private readonly info: number[] = [];

  /**
   * size: in CSS pixels; filled: no dark centre; phase: of its slow beat. The mark appears
   * when the draw-in of the graph reaches its x.
   */
  public add(x: number, y: number, z: number, size: number, color: Color, filled = false, phase = 0): void {
    this.position.push(x, y, z);
    this.color.push(color.r, color.g, color.b);
    this.info.push(size, filled ? 1 : 0, x, phase);
  }

  public toGeometry(): BufferGeometry {
    const geometry = new BufferGeometry();
    geometry.setAttribute('position', new Float32BufferAttribute(this.position, 3));
    geometry.setAttribute('aColor', new Float32BufferAttribute(this.color, 3));
    geometry.setAttribute('aDot', new Float32BufferAttribute(this.info, 4));
    return geometry;
  }
}
