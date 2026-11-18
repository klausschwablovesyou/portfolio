import { BufferGeometry, Float32BufferAttribute, TubeGeometry, type Color, type Curve, type Vector3 } from 'three';

/**
 * Collects the lines of the graph into one geometry, so they are one draw call. Every line is
 * a tube of radius 1: `position - normal` is its centre line, and the shader gives it its
 * width in pixels, whatever the scale of the graph.
 */
export class LineBatch {
  private readonly position: number[] = [];
  private readonly normal: number[] = [];
  private readonly color: number[] = [];
  private readonly info: number[] = [];
  private readonly index: number[] = [];

  /** width: in CSS pixels; pulse: the line carries packets of light */
  public add(path: Curve<Vector3>, segments: number, color: Color, width: number, pulse: boolean): void {
    const tube = new TubeGeometry(path, segments, 1, 6, false);
    const base = this.position.length / 3;
    const p = tube.getAttribute('position');
    const n = tube.getAttribute('normal');
    for (let i = 0; i < p.count; i++) {
      this.position.push(p.getX(i), p.getY(i), p.getZ(i));
      this.normal.push(n.getX(i), n.getY(i), n.getZ(i));
      this.color.push(color.r, color.g, color.b);
      this.info.push(width, pulse ? 1 : 0);
    }
    const index = tube.getIndex()!;
    for (let i = 0; i < index.count; i++) this.index.push(base + index.getX(i));
    tube.dispose();
  }

  public toGeometry(): BufferGeometry {
    const geometry = new BufferGeometry();
    geometry.setAttribute('position', new Float32BufferAttribute(this.position, 3));
    geometry.setAttribute('normal', new Float32BufferAttribute(this.normal, 3));
    geometry.setAttribute('aColor', new Float32BufferAttribute(this.color, 3));
    geometry.setAttribute('aLine', new Float32BufferAttribute(this.info, 2));
    geometry.setIndex(this.index);
    return geometry;
  }
}
