import { BufferGeometry, Float32BufferAttribute, Group, Mesh, Points, type Texture } from 'three';
import type { CosmosUniforms } from '../cosmos-uniforms';
import { BeaconMaterial } from './beacon-material';
import { HullMaterial } from './hull-material';
import { SatelliteGeometry } from './satellite-geometry';

/**
 * A satellite with a beacon that flashes now and then. It turns slowly around its own axis.
 * The cosmos places and scales it. The body is one mesh and the beacon one point: two draw calls.
 */
export class Satellite {
  /** seconds for one turn around its axis, and between two flashes of the beacon */
  private static readonly TURN = 140;
  private static readonly FLASH = 3.4;

  public readonly group = new Group();

  /**
   * Attitude: tipped towards the camera and rolled, so the turn is seen from above at an angle
   * and neither the wings nor the dish are ever edge-on for long.
   */
  private readonly attitude = new Group();
  private readonly spin = new Group();
  private readonly brightness = { value: 1 };
  private readonly geometry = new SatelliteGeometry();
  private readonly material: HullMaterial;
  private readonly beaconGeometry = new BufferGeometry();
  private readonly beaconMaterial: BeaconMaterial;

  /** detail: the shared noise (see DetailNoise) */
  public constructor(cosmos: CosmosUniforms, detail: Texture) {
    this.attitude.add(this.spin);
    this.group.add(this.attitude);

    this.material = new HullMaterial(cosmos, detail, this.brightness);
    const body = new Mesh(this.geometry, this.material);
    body.renderOrder = 0;

    this.beaconGeometry.setAttribute('position', new Float32BufferAttribute([0, SatelliteGeometry.MAST_END, 0], 3));
    this.beaconMaterial = new BeaconMaterial(cosmos);
    const beacon = new Points(this.beaconGeometry, this.beaconMaterial);
    beacon.renderOrder = 1;

    this.spin.add(body, beacon);
  }

  /** 0–1, scales all the light of the body */
  public set fade(value: number) {
    this.brightness.value = value;
  }

  public update(time: number): void {
    this.spin.rotation.y = 0.6 + (time * Math.PI * 2) / Satellite.TURN;
    // it is not held perfectly still either
    this.attitude.rotation.set(0.62 + Math.sin(time * 0.13) * 0.07, 0, -0.38 + Math.sin(time * 0.09 + 1) * 0.05);
    // a short flash, and a little light in between
    const beat = Math.max(0, Math.sin((time * Math.PI * 2) / Satellite.FLASH));
    this.beaconMaterial.flash = this.brightness.value * (0.2 + 1.5 * beat ** 10);
  }

  public dispose(): void {
    this.geometry.dispose();
    this.material.dispose();
    this.beaconGeometry.dispose();
    this.beaconMaterial.dispose();
  }
}
