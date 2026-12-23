import { Group, Mesh, type Texture } from 'three';
import type { Emblem } from '../emblem';
import type { FrameState } from '../frame-state';
import { ShurikenGeometry } from './shuriken-geometry';
import { SteelMaterial } from './steel-material';

/**
 * The contact emblem: a four-point throwing star, a nod to the "Ninja" in the LinkedIn
 * headline. Fast pointer movement spins it up; it eases back by itself.
 */
export class Shuriken implements Emblem {
  /** the star against the size its anchor gives the group: an accent, not the main thing */
  private static readonly SIZE = 0.74;
  /** turns per second at rest */
  private static readonly RESTING_SPEED = 0.32;

  public readonly group = new Group();

  private readonly tilt = new Group();
  private readonly spinner = new Group();
  private readonly geometry = new ShurikenGeometry();
  private readonly material: SteelMaterial;
  /** starts a little off the upright cross, so it reads as a star in flight when motion is off */
  private angle = 0.32;
  /** turns per second above the resting speed; pointer movement adds to it, friction takes it away */
  private extra = 0;

  /** detail: the shared noise (see DetailNoise) */
  public constructor(detail: Texture) {
    this.material = new SteelMaterial(detail);
    this.tilt.scale.setScalar(Shuriken.SIZE);
    this.tilt.add(this.spinner);
    this.group.add(this.tilt);
    this.spinner.add(new Mesh(this.geometry, this.material));
  }

  public update({ dt, time, pointer, boost }: FrameState): void {
    // the pointer's boost is a push, not a speed: the star gathers speed and coasts down
    this.extra += (boost * 7 - this.extra) * Math.min(1, dt * (boost * 7 > this.extra ? 5 : 0.9));
    this.angle += dt * (Shuriken.RESTING_SPEED + this.extra);
    this.spinner.rotation.z = -this.angle;
    // Nearly face-on: a flat star tilted far over loses its outline. It leans back and to
    // the left, so its flats mirror the night sky with the edge of the pale light in it, and not the ground.
    this.tilt.rotation.x = -0.36 + Math.sin(time * 0.4) * 0.06 + pointer.y * 0.14;
    this.tilt.rotation.y = -0.34 + Math.sin(time * 0.27) * 0.07 + pointer.x * 0.26;
  }

  public dispose(): void {
    this.geometry.dispose();
    this.material.dispose();
  }
}
