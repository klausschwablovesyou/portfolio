import { BufferGeometry, Euler, Float32BufferAttribute, Matrix4, Quaternion, Vector3 } from 'three';

/** Collects the parts of a model into one geometry, each vertex tagged with what its part is made of (aPart). */
export class ModelBuilder {
  private static readonly ONE = new Vector3(1, 1, 1);

  private readonly position: number[] = [];
  private readonly normal: number[] = [];
  private readonly uv: number[] = [];
  private readonly part: number[] = [];
  private readonly turnQuaternion = new Quaternion();

  /**
   * Adds `geometry`, placed by `at` and turned by `turn` (Euler angles), made of `kind`;
   * `parent`: a transform the part is inside of. The geometry is used up and disposed of.
   */
  public add(geometry: BufferGeometry, kind: number, at: Vector3, turn = new Euler(), parent?: Matrix4): void {
    const matrix = new Matrix4().compose(at, this.turnQuaternion.setFromEuler(turn), ModelBuilder.ONE);
    if (parent) matrix.premultiply(parent);
    const flat = geometry.index ? geometry.toNonIndexed() : geometry;
    flat.applyMatrix4(matrix);
    const p = flat.getAttribute('position');
    const n = flat.getAttribute('normal');
    const t = flat.getAttribute('uv');
    for (let i = 0; i < p.count; i++) {
      this.position.push(p.getX(i), p.getY(i), p.getZ(i));
      this.normal.push(n.getX(i), n.getY(i), n.getZ(i));
      this.uv.push(t.getX(i), t.getY(i));
      this.part.push(kind);
    }
    if (flat !== geometry) flat.dispose();
    geometry.dispose();
  }

  /** Puts everything added so far into `geometry`. */
  public fill(geometry: BufferGeometry): void {
    geometry.setAttribute('position', new Float32BufferAttribute(this.position, 3));
    geometry.setAttribute('normal', new Float32BufferAttribute(this.normal, 3));
    geometry.setAttribute('uv', new Float32BufferAttribute(this.uv, 2));
    geometry.setAttribute('aPart', new Float32BufferAttribute(this.part, 1));
  }
}
