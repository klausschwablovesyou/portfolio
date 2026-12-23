import { Mesh, Vector2 } from 'three';
import type { Bake } from '../../baking/bake';
import { FullscreenTriangle } from '../../fullscreen/fullscreen-triangle';
import type { CosmosUniforms } from '../cosmos-uniforms';
import { COSMOS_VIEW } from '../cosmos-view';
import { GasBuffer } from './gas-buffer';
import { SkyMaterial } from './sky-material';

/**
 * The far sky: thin gas, and the faintest stars as specks of dust. It is so far away that it
 * barely moves with the camera, and it stays close to the page colour: text sits right on top
 * of it.
 *
 * The gas is baked once (see GasBuffer). The star dust has to be crisp, so it is added per pixel
 * in the full-screen pass that also shows the gas.
 */
export class Sky {
  /** depth the sky moves at; a star field depth for comparison is 14–170 */
  private static readonly DEPTH = 320;

  public readonly mesh: Mesh;

  private readonly geometry = new FullscreenTriangle();
  private readonly lookAt = new Vector2();
  private readonly material: SkyMaterial;
  private readonly gas: GasBuffer;

  /**
   * direct: the picture goes straight to the canvas instead of through the film look;
   * eightBit: the GPU has no float buffers to bake into.
   */
  public constructor(cosmos: CosmosUniforms, direct: boolean, eightBit: boolean) {
    const perDepth = { value: 1 / (2 * COSMOS_VIEW.halfHeight * Sky.DEPTH) };
    this.gas = new GasBuffer(eightBit);
    this.material = new SkyMaterial(cosmos, this.gas, eightBit, this.lookAt, perDepth);
    this.material.dithered = direct;

    this.mesh = new Mesh(this.geometry, this.material);
    this.mesh.frustumCulled = false;
    this.mesh.renderOrder = -1;
  }

  public get bake(): Bake {
    return this.gas.bake;
  }

  /** yaw and pitch of the camera: the sky turns with it */
  public look(yaw: number, pitch: number): void {
    // turning left shows sky further left; looking up shows sky further up
    this.lookAt.set(-yaw / (2 * COSMOS_VIEW.halfHeight), pitch / (2 * COSMOS_VIEW.halfHeight));
  }

  /** travel: how far down the camera goes from the top of the page to its end, in world units */
  public resize(aspect: number, viewHeight: number, pixelRatio: number, travel: number): void {
    this.gas.resize(aspect, travel / (2 * COSMOS_VIEW.halfHeight * Sky.DEPTH));
    this.material.setView(aspect, viewHeight, pixelRatio);
  }

  public dispose(): void {
    this.geometry.dispose();
    this.material.dispose();
    this.gas.dispose();
  }
}
