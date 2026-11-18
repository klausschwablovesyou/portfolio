import { Group, Mesh, SphereGeometry } from 'three';
import { GlobeMaterial } from './globe-material';
import { Moon } from './moon';
import { MoonMaterial } from './moon-material';
import { PlanetLight } from './planet-light';
import { PlanetRings } from './planet-rings';

/**
 * The one landmark of the sky: a gas giant with rings, far away. The near arc of the rings
 * passes in front of the globe, the far arc behind it; the planet's shadow falls across the far
 * arc and the rings' shadow across the globe. Two small moons run round it.
 *
 * Built with radius 1 around the origin; the cosmos places and scales it. It is small on
 * screen (about 80 px in radius), so every pixel of it can afford a careful shader.
 */
export class Planet {
  /** how far the ring plane is tipped towards a camera level with the planet, and its roll */
  private static readonly TIP = 0.232;
  private static readonly ROLL = 0.3;
  /** radians the globe turns per second */
  private static readonly SPIN = 0.035;

  public readonly group = new Group();

  /**
   * The planet's own frame: y is its axis, the rings and orbits lie in the x–z plane. Rolled,
   * so the rings climb to the right, away from the page column, and tipped towards the camera
   * just enough that the near arc crosses the lower part of the globe (see update).
   */
  private readonly frame = new Group();
  private readonly light = new PlanetLight();
  private readonly rings = new PlanetRings(this.light);
  private readonly sphere = new SphereGeometry(1, 64, 40);
  private readonly globeMaterial = new GlobeMaterial(this.light, this.rings.uniforms);
  private readonly moonMaterial = new MoonMaterial(this.light);
  private readonly moons = [
    new Moon(this.sphere, this.moonMaterial, { radius: 2.75, tilt: 0.07, period: 80, phase: 2.2, size: 0.05 }),
    new Moon(this.sphere, this.moonMaterial, { radius: 3.4, tilt: -0.05, period: 150, phase: 5.4, size: 0.038 }),
  ];

  public constructor() {
    this.frame.rotation.set(Planet.TIP, 0, Planet.ROLL);
    this.group.add(this.frame);

    const globe = new Mesh(this.sphere, this.globeMaterial);
    globe.renderOrder = 0;
    this.frame.add(globe, this.rings.mesh);
    for (const moon of this.moons) this.frame.add(moon.orbit);
  }

  public update(time: number): void {
    const { group, frame } = this;
    this.globeMaterial.spin = time * Planet.SPIN;
    for (const moon of this.moons) moon.update(time);
    // The planet climbs through the view as the page scrolls, so the camera sees it first
    // from above and at the end from below. Tipping the frame by that same angle keeps the
    // rings open by the same amount all the way, instead of closing to a line.
    frame.rotation.x = Planet.TIP + Math.atan2(group.position.y, -group.position.z);
    this.light.turnInto(frame);
  }

  public dispose(): void {
    this.sphere.dispose();
    this.rings.dispose();
    this.globeMaterial.dispose();
    this.moonMaterial.dispose();
  }
}
