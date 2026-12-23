import { Mesh, PerspectiveCamera, PlaneGeometry, Scene, type Texture } from 'three';
import type { Bake } from '../baking/bake';
import type { FrameState } from '../frame-state';
import { mix } from '../math';
import { Dusk } from './dusk';
import { HorizonGlowMaterial } from './horizon-glow-material';
import { LAND } from './land';
import { LandBake } from './land-bake';
import { LandGridGeometry } from './land-grid-geometry';
import { LandMaterial } from './land-material';
import { LAND_RESOLUTION } from './land-resolution';
import { LandUniforms } from './land-uniforms';

type TerrainOptions = {
  /** a phone: a coarser grid and bake */
  small: boolean;
  /** width / height of the picture */
  aspect: number;
  /** the GPU has no float buffers to bake into */
  eightBit: boolean;
  /** the shared noise (see DetailNoise) */
  detail: Texture;
};

/**
 * The landscape behind the contact section: where the journey through space ends. Mountain
 * ridges at dusk, backlit by the low sun on the right: thin warm light along the crests, the
 * near slopes in blue shadow, mist in the valleys, each further ridge paler in the haze, a
 * glowing horizon with a few thin clouds. It is drawn over the cosmos, and its sky is only that
 * glow, so the stars and the planet stay visible above the mountains.
 *
 * Scrolling flies the camera forward over the land. The travel is counted back from the end of
 * the page (0 there), so the same stretch is seen whatever the length of the page. The grid
 * stays in front of the camera by jumping ahead whole rows at a time, so its vertices always
 * sit on the same ground points. The scene has its own camera: scrolling raises and tilts it,
 * which the anchored objects of the main scene must not follow.
 */
export class Terrain {
  /** the height of the mountains on a wide screen */
  private static readonly AMP = 15;
  /** a bake is made again when the height of the mountains has changed by more than this */
  private static readonly AMP_TOLERANCE = 0.01;

  public readonly scene = new Scene();
  public readonly camera: PerspectiveCamera;

  private readonly uniforms = new LandUniforms();
  private readonly dusk = new Dusk();
  private readonly landBake: LandBake;
  private readonly landGeometry: LandGridGeometry;
  private readonly landMaterial: LandMaterial;
  private readonly skyGeometry = new PlaneGeometry(1000, 320);
  private readonly skyMaterial: HorizonGlowMaterial;
  /** the distance between two rows of the grid */
  private readonly rowStep: number;
  /** the height of the mountains the bake is made for */
  private bakedAmp = Terrain.AMP;

  public constructor({ small, aspect, eightBit, detail }: TerrainOptions) {
    const resolution = small ? LAND_RESOLUTION.small : LAND_RESOLUTION.large;
    this.camera = new PerspectiveCamera(LAND.fov, aspect, 0.5, 400);
    this.camera.rotation.order = 'YXZ';
    this.rowStep = (LAND.far - LAND.near) / (resolution.rows - 1);

    this.landBake = new LandBake(this.uniforms, resolution, Terrain.AMP, eightBit);
    this.landMaterial = new LandMaterial(this.uniforms, this.dusk, detail, eightBit);
    this.landGeometry = new LandGridGeometry(resolution.cols, resolution.rows);
    const land = new Mesh(this.landGeometry, this.landMaterial);
    land.frustumCulled = false;
    land.renderOrder = 1;

    this.skyMaterial = new HorizonGlowMaterial(this.dusk, detail);
    const sky = new Mesh(this.skyGeometry, this.skyMaterial);
    sky.position.set(0, 40, -(LAND.far + 40));
    sky.renderOrder = 0;
    sky.frustumCulled = false;

    this.scene.add(sky, land);
    this.resize(aspect);
  }

  /** The land itself: has to be finished before the scene is drawn. */
  public get bake(): Bake {
    return this.landBake.bake;
  }

  /**
   * travel: how far the camera is from where it stands at the end of the page, in world units
   * (0 at the end, negative before it).
   * rise: 0 = low camera with the horizon in the lower third, 1 = high camera looking down.
   * The evening grows later as the camera comes down.
   */
  public update(frame: FrameState, travel: number, rise: number): void {
    const { time, pointer } = frame;
    const at = Math.min(0, Math.max(-LAND.travel, travel));
    this.uniforms.uTravel.value = at;
    this.uniforms.uShift.value = at - Math.floor(at / this.rowStep) * this.rowStep;
    this.dusk.setHour(1 - rise);
    this.skyMaterial.time = time;
    // a hand-held camera never stands perfectly still
    const swayPitch = Math.sin(time * 0.31) * 0.004 + Math.sin(time * 0.73 + 1.3) * 0.002;
    const swayYaw = Math.sin(time * 0.27 + 0.6) * 0.006 + Math.sin(time * 0.61) * 0.0025;
    this.camera.position.set(pointer.x * 0.9, mix(3.4, 8.5, rise) + pointer.y * 0.25, 0);
    // low: looking slightly up, horizon in the lower third; high: looking down over the land
    this.camera.rotation.set(
      mix(0.19, -0.17, rise) + pointer.y * 0.012 + swayPitch,
      -pointer.x * 0.035 + swayYaw,
      Math.sin(time * 0.19) * 0.004,
    );
  }

  public resize(aspect: number): void {
    this.camera.aspect = aspect;
    this.camera.updateProjectionMatrix();
    const halfFov = (LAND.fov * Math.PI) / 360;
    // wide enough for the far rows to pass both screen edges, with room for the pointer yaw
    this.uniforms.uSpread.value = Math.min((LAND.halfWidth - 3) / LAND.far, Math.tan(halfFov) * aspect * 1.35 + 0.12);
    // a portrait screen sees a narrow strip of land: lower mountains keep the valley open
    const amp = Terrain.AMP * Math.min(1, Math.max(0.6, 0.42 + aspect * 0.4));
    if (Math.abs(this.bakedAmp - amp) <= Terrain.AMP_TOLERANCE) return;
    this.landBake.amp = amp;
    this.bakedAmp = amp;
  }

  public dispose(): void {
    this.landGeometry.dispose();
    this.skyGeometry.dispose();
    this.landMaterial.dispose();
    this.skyMaterial.dispose();
    this.landBake.dispose();
  }
}
