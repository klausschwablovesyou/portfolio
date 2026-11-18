import { Mesh, PlaneGeometry } from 'three';
import type { CosmosUniforms } from '../cosmos-uniforms';
import { COSMOS_VIEW } from '../cosmos-view';
import { MeteorFlight } from './meteor-flight';
import { MeteorMaterial } from './meteor-material';

/**
 * A shooting star, now and then: a streak that crosses part of the upper sky in well under a
 * second and is gone. One at a time, several seconds apart, so it stays a small surprise at the
 * edge of the eye and never a show.
 *
 * It lives on a plane at a fixed depth in front of the camera and takes no part in the travel
 * of the field. With reduced motion the clock stands still, so none ever starts.
 */
export class Meteor {
  private static readonly DEPTH = 60;
  /** seconds before the first one */
  private static readonly FIRST_AFTER = 4.5;
  /** seconds between two: at least, and at most that much more */
  private static readonly PAUSE = [7, 9];
  /** half the height of the view at the depth of the meteor */
  private static readonly HALF_HEIGHT = COSMOS_VIEW.halfHeight * Meteor.DEPTH;

  public readonly mesh: Mesh;

  private readonly geometry = new PlaneGeometry(1, 1);
  private readonly material: MeteorMaterial;
  /** the time the next one starts at */
  private next = Meteor.FIRST_AFTER;
  /** the time the flight in progress started at */
  private born = -1;
  /** the flight in progress, if any */
  private flight: MeteorFlight | null = null;

  public constructor(cosmos: CosmosUniforms) {
    // the head sits on the origin and the tail runs back along -x, so the mesh is placed by its head
    this.geometry.translate(-0.5, 0, 0);
    this.material = new MeteorMaterial(cosmos);
    this.mesh = new Mesh(this.geometry, this.material);
    this.mesh.position.z = -Meteor.DEPTH;
    this.mesh.visible = false;
  }

  /** viewHeight: in CSS pixels */
  public update(time: number, aspect: number, viewHeight: number): void {
    const { mesh } = this;
    const halfH = Meteor.HALF_HEIGHT;
    if (!this.flight) {
      if (time < this.next) return;
      this.born = time;
      this.flight = MeteorFlight.random(aspect);
      mesh.rotation.z = this.flight.heading;
      mesh.visible = true;
    }
    const flight = this.flight;

    const age = (time - this.born) / flight.seconds;
    if (age >= 1) {
      this.flight = null;
      this.next = time + Meteor.PAUSE[0] + Math.random() * Meteor.PAUSE[1];
      mesh.visible = false;
      return;
    }
    const run = age * flight.seconds * flight.speed;
    mesh.position.x = (flight.x + flight.dx * run) * halfH;
    mesh.position.y = (flight.y + flight.dy * run) * halfH;
    // the tail grows out behind the head, and the streak is about two pixels wide on any screen
    const length = Math.min(run, flight.length) * halfH;
    mesh.scale.set(Math.max(length, 0.001), (2 / viewHeight) * 2 * halfH, 1);
    this.material.life = Math.min(1, age * 8) * (1 - age * age);
  }

  public dispose(): void {
    this.geometry.dispose();
    this.material.dispose();
  }
}
