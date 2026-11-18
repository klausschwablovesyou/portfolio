import { Mesh, Vector2, type WebGLRenderer } from 'three';
import { FullscreenTriangle } from '../../fullscreen/fullscreen-triangle';
import type { CosmosUniforms } from '../cosmos-uniforms';
import { COSMOS_VIEW } from '../cosmos-view';
import { GasBuffer } from './gas-buffer';
import { GasMaterial } from './gas-material';
import { SkyMaterial } from './sky-material';

/**
 * The far sky: thin gas, and the faintest stars as specks of dust. It is so far away that it
 * barely moves with the camera, and it stays close to the page colour: text sits right on top
 * of it.
 *
 * It is drawn in two steps. The gas goes into a small buffer (`prerender`, see GasBuffer). The
 * star dust has to be crisp, so it is added per pixel in the full-screen pass that also shows
 * the buffer.
 */
export class Sky {
  /** depth the sky moves at; a star field depth for comparison is 14–170 */
  private static readonly DEPTH = 320;

  public readonly mesh: Mesh;

  private readonly geometry = new FullscreenTriangle();
  private readonly lookAt = new Vector2();
  private readonly gasMaterial: GasMaterial;
  private readonly material: SkyMaterial;
  private readonly gas: GasBuffer;

  /** direct: the picture goes straight to the canvas instead of through the film look */
  public constructor(cosmos: CosmosUniforms, direct: boolean) {
    const perDepth = { value: 1 / (2 * COSMOS_VIEW.halfHeight * Sky.DEPTH) };
    this.gasMaterial = new GasMaterial(cosmos, this.lookAt, perDepth);
    this.material = new SkyMaterial(cosmos, this.lookAt, perDepth);
    this.material.dithered = direct;
    this.gas = new GasBuffer(this.gasMaterial);

    this.mesh = new Mesh(this.geometry, this.material);
    this.mesh.frustumCulled = false;
    this.mesh.renderOrder = -1;
  }

  /** Every frame, before the scene is drawn: updates the gas buffer. */
  public prerender(renderer: WebGLRenderer): void {
    const first = !this.gas.texture;
    this.gas.render(renderer);
    if (first) {
      if (this.gas.isEightBit) this.material.readSquareRoots();
      this.material.gas = this.gas.texture;
    }
  }

  /** yaw and pitch of the camera: the sky turns with it */
  public look(yaw: number, pitch: number): void {
    // turning left shows sky further left; looking up shows sky further up
    this.lookAt.set(-yaw / (2 * COSMOS_VIEW.halfHeight), pitch / (2 * COSMOS_VIEW.halfHeight));
  }

  public resize(aspect: number, viewHeight: number, pixelRatio: number): void {
    this.gas.resize(aspect);
    this.material.setView(viewHeight, pixelRatio);
  }

  public dispose(): void {
    this.geometry.dispose();
    this.gasMaterial.dispose();
    this.material.dispose();
    this.gas.dispose();
  }
}
