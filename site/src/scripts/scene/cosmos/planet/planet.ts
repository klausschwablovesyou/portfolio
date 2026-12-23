import { Group, Mesh, SphereGeometry, Vector2, type IUniform, type Texture } from 'three';
import type { Bake } from '../../baking/bake';
import { GlobeMaterial } from './globe-material';
import { Moon } from './moon';
import { MoonMaterial } from './moon-material';
import { PlanetHalo } from './planet-halo';
import { PlanetLight } from './planet-light';
import { PlanetRings } from './planet-rings';
import { PlanetSurfaceBake } from './planet-surface-bake';

type PlanetOptions = {
  /** a phone-sized window */
  small: boolean;
  /** the shared noise (see DetailNoise) */
  detail: Texture;
  /** see ../shaders/emit.glsl.ts */
  gain: IUniform;
};

/**
 * The one landmark of the sky: a gas giant with rings, far away. The near arc of the rings
 * passes in front of the globe, the far arc behind it; the planet's shadow falls across the far
 * arc and the rings' shadow across the globe. Two small moons run round it.
 *
 * Built with radius 1 around the origin; the cosmos scales it and puts it on the axis of the
 * camera, and `shift` moves the picture of it to its place (see shaders/place.glsl.ts). It is
 * small on screen (about 80 px in radius), so every pixel of it can afford a careful shader.
 */
export class Planet {
  /** how far everything that belongs to the planet reaches from its middle, in planet radii */
  public static readonly REACH = 3.5;
  /** how far the ring plane is tipped towards the camera, and its roll */
  private static readonly TIP = 0.3;
  private static readonly ROLL = 0.2;

  public readonly group = new Group();
  /** where the middle of the planet is in the view, -1 to 1 across and up */
  public readonly shift = new Vector2();

  /**
   * The planet's own frame: y is its axis, the rings and orbits lie in the x–z plane. Rolled,
   * so the rings climb to the right, away from the page column, and tipped towards the camera
   * just enough that the near arc crosses the lower part of the globe.
   */
  private readonly frame = new Group();
  private readonly place = { uShift: { value: this.shift } };
  private readonly light = new PlanetLight();
  private readonly rings = new PlanetRings(this.light, this.place);
  private readonly sphere = new SphereGeometry(1, 64, 40);
  private readonly surface: PlanetSurfaceBake;
  private readonly globeMaterial: GlobeMaterial;
  private readonly halo: PlanetHalo;
  private readonly moonMaterial: MoonMaterial;
  private readonly moons: Moon[];

  public constructor({ small, detail, gain }: PlanetOptions) {
    this.surface = new PlanetSurfaceBake(small);
    this.globeMaterial = new GlobeMaterial(this.light, this.surface.texture, this.rings.uniforms, this.place);
    this.halo = new PlanetHalo(this.light, this.place, gain);
    this.moonMaterial = new MoonMaterial(this.light, detail, this.place);
    this.moons = [
      new Moon(this.sphere, this.moonMaterial, { radius: 2.75, tilt: 0.07, period: 80, phase: 2.2, size: 0.05 }),
      new Moon(this.sphere, this.moonMaterial, { radius: 3.4, tilt: -0.05, period: 150, phase: 5.4, size: 0.038 }),
    ];

    this.frame.rotation.set(Planet.TIP, 0, Planet.ROLL);
    this.light.turnInto(this.frame);
    const globe = new Mesh(this.sphere, this.globeMaterial);
    globe.renderOrder = 0;
    this.frame.add(globe, this.rings.mesh);
    for (const moon of this.moons) this.frame.add(moon.orbit);
    this.group.add(this.frame, this.halo.mesh);
  }

  /** The clouds: have to be finished before the planet is drawn. */
  public get bake(): Bake {
    return this.surface.bake;
  }

  public update(time: number): void {
    this.globeMaterial.time = time;
    for (const moon of this.moons) moon.update(time);
  }

  public dispose(): void {
    this.sphere.dispose();
    this.surface.dispose();
    this.rings.dispose();
    this.halo.dispose();
    this.globeMaterial.dispose();
    this.moonMaterial.dispose();
  }
}
