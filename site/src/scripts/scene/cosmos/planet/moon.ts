import { Group, Mesh, type BufferGeometry, type Material } from 'three';

/** A small moon on its own slightly tilted orbit around the planet. */
export class Moon {
  /** the plane of the orbit: add it to the frame of the planet */
  public readonly orbit = new Group();

  private readonly arm = new Group();
  /** radians per second */
  private readonly rate: number;

  /**
   * radius: of the orbit, in planet radii; tilt: of the orbit against the equator, in radians;
   * period: seconds for one turn; phase: where it starts, in radians; size: its radius, in planet radii.
   */
  public constructor(
    sphere: BufferGeometry,
    material: Material,
    private readonly path: { radius: number; tilt: number; period: number; phase: number; size: number },
  ) {
    this.rate = (Math.PI * 2) / path.period;
    this.orbit.rotation.x = path.tilt;
    const body = new Mesh(sphere, material);
    body.scale.setScalar(path.size);
    body.position.x = path.radius;
    body.renderOrder = 1;
    this.arm.add(body);
    this.orbit.add(this.arm);
  }

  public update(time: number): void {
    this.arm.rotation.y = this.path.phase + time * this.rate;
  }
}
