import { BufferGeometry, Float32BufferAttribute } from 'three';
import { SHURIKEN } from './shuriken-shape';

type P2 = [number, number];
type P3 = [number, number, number];

/**
 * A four-point throwing star (a hira shuriken), built like the real thing: a flat plate with a
 * hole in the middle, ground down to a sharp edge all the way round. Radius 1 around the origin.
 * The attribute aPart says what each face is, so the shader can finish each differently; aBevel
 * runs from 0 at the cutting edge to 1 where the ground bevel meets the flat, and stays 1 from there.
 */
export class ShurikenGeometry extends BufferGeometry {
  /** segments per blade edge on the hole, so the hole has twice as many as the star has points, times this */
  private static readonly HOLE_STEPS = 6;

  /* what a face is */
  private static readonly FLAT = 0;
  private static readonly GROUND = 1;
  private static readonly BORE = 2;

  private readonly positions: number[] = [];
  private readonly parts: number[] = [];
  private readonly bevels: number[] = [];

  public constructor() {
    super();
    const { HOLE_STEPS, FLAT, GROUND, BORE } = ShurikenGeometry;
    const { points, outer, notch, half, bevel, hole: holeRadius } = SHURIKEN;
    const corners = points * 2;
    const step = Math.PI / points;
    const at = (angle: number, r: number): P2 => [Math.cos(angle) * r, Math.sin(angle) * r];

    // the cutting edge, in the middle of the plate: tips and notches in turn
    const edge: P2[] = Array.from({ length: corners }, (_, i) => at(i * step, i % 2 ? notch : outer));
    // The flat is the same star moved in by the bevel width. Every edge is the same distance
    // from the centre, so moving them all in by the same amount is a plain scale.
    const [ax, ay] = edge[0];
    const [bx, by] = edge[1];
    const reach = Math.abs(ax * by - ay * bx) / Math.hypot(bx - ax, by - ay);
    const inset = (reach - bevel) / reach;
    const flat: P2[] = edge.map(([x, y]) => [x * inset, y * inset]);
    const hole = (i: number): P2 => at((i * step) / HOLE_STEPS, holeRadius);
    const up = ([x, y]: P2, z: number): P3 => [x, y, z];

    for (let i = 0; i < corners; i++) {
      const j = (i + 1) % corners;
      const e0 = up(edge[i], 0);
      const e1 = up(edge[j], 0);
      const f0 = up(flat[i], half);
      const f1 = up(flat[j], half);

      // the ground bevel, from the cutting edge up to the flat
      this.both(e0, e1, f1, GROUND, [0, 0, 1]);
      this.both(e0, f1, f0, GROUND, [0, 1, 1]);

      // the flat, from the bevel in to the hole
      const mid = HOLE_STEPS / 2;
      for (let s = 0; s < HOLE_STEPS; s++) {
        const h0 = up(hole(i * HOLE_STEPS + s), half);
        const h1 = up(hole(i * HOLE_STEPS + s + 1), half);
        this.both(s < mid ? f0 : f1, h1, h0, FLAT);
        // the bore of the hole, facing the axis
        const b0: P3 = [h0[0], h0[1], -half];
        const b1: P3 = [h1[0], h1[1], -half];
        this.one(h0, h1, b1, BORE);
        this.one(h0, b1, b0, BORE);
      }
      this.both(f0, f1, up(hole(i * HOLE_STEPS + mid), half), FLAT);
    }

    this.setAttribute('position', new Float32BufferAttribute(this.positions, 3));
    this.setAttribute('aPart', new Float32BufferAttribute(this.parts, 1));
    this.setAttribute('aBevel', new Float32BufferAttribute(this.bevels, 1));
    this.computeVertexNormals(); // non-indexed, so every face keeps its own flat normal
  }

  /** one triangle, counter-clockwise seen from the front, and its mirror image on the back; bevel: aBevel at a, b and c */
  private both(a: P3, b: P3, c: P3, kind: number, bevel: P3 = [1, 1, 1]): void {
    this.positions.push(...a, ...b, ...c);
    this.positions.push(a[0], a[1], -a[2], c[0], c[1], -c[2], b[0], b[1], -b[2]);
    for (let i = 0; i < 6; i++) this.parts.push(kind);
    this.bevels.push(bevel[0], bevel[1], bevel[2], bevel[0], bevel[2], bevel[1]);
  }

  private one(a: P3, b: P3, c: P3, kind: number): void {
    this.positions.push(...a, ...b, ...c);
    for (let i = 0; i < 3; i++) this.parts.push(kind);
    this.bevels.push(1, 1, 1);
  }
}
