import type { Texture, WebGLRenderer } from 'three';
import { Anchor } from './anchor/anchor';
import type { Bake } from './baking/bake';
import { Cosmos } from './cosmos/cosmos';
import type { FrameState } from './frame-state';
import { floatBuffersSupported } from './gpu-support';
import { smooth } from './math';
import type { PageLayout } from './page-layout';
import type { Layer } from './painting/layer';
import { Terrain } from './terrain/terrain';
import type { Viewport } from './viewport';

/**
 * The backdrop, with cameras of its own: the cosmos (scrolling moves the star field past it),
 * and over it, behind the contact section, the mountain landscape, whose sky is only a glow at
 * the horizon, so the stars stay visible above it.
 */
export class Backdrop implements Layer {
  /** world units the landscape camera flies per pixel scrolled */
  private static readonly SCROLL_TO_WORLD = 0.02;
  /** rows of the land grid, on a phone and elsewhere */
  private static readonly LAND_ROWS = { small: 64, large: 96 };

  private readonly cosmos: Cosmos;
  private readonly landSection = Anchor.find('#contact');
  private readonly terrain: Terrain | null;
  /** the contact section, and with it the landscape, is on screen */
  private landOn = false;

  /**
   * detail: the shared noise (see DetailNoise);
   * direct: the picture goes straight to the canvas instead of through the film look.
   */
  public constructor(
    private readonly renderer: WebGLRenderer,
    private readonly viewport: Viewport,
    private readonly page: PageLayout,
    detail: Texture,
    direct: boolean,
  ) {
    const { small, large } = Backdrop.LAND_ROWS;
    const eightBit = !floatBuffersSupported(renderer);
    this.cosmos = new Cosmos({ small: viewport.small, direct, eightBit, detail });
    this.terrain = this.landSection ? new Terrain(viewport.small ? small : large, viewport.aspect, eightBit) : null;
  }

  /** Reads the DOM geometry: when the layout can have changed, never per frame. */
  public measure(): void {
    this.landSection?.measure();
  }

  /** The canvas has another size or pixel ratio, or the page another layout. */
  public resize(pixelRatio: number): void {
    const { aspect, height } = this.viewport;
    // sizes that the cosmos gives in pixels depend on the pixel ratio of the tier
    this.cosmos.resize(aspect, height, pixelRatio, this.page);
    this.terrain?.resize(aspect);
  }

  public update(frame: FrameState): void {
    const { cosmos, terrain, landSection, viewport } = this;
    const { height } = viewport;
    const { maxScroll } = this.page;
    cosmos.update(frame, frame.scrollEase / height, Math.min(1, frame.scrollEase / maxScroll));
    // done before the canvas was shown; again only when the window or the page changed its shape
    cosmos.bake.finish(this.renderer);

    this.landOn = false;
    if (!terrain || !landSection) return;
    const top = landSection.box.top - frame.scrollY;
    if (top < height && top + landSection.box.height > 0) {
      this.landOn = true;
      // normally done long ago, a strip at a time; whoever jumps to the end of the page gets it at once
      terrain.bake.finish(this.renderer);
      // counted back from the end of the page, so every page length sees the same land
      const travel = (frame.scrollEase - maxScroll) * Backdrop.SCROLL_TO_WORLD;
      terrain.update(frame, travel, this.riseAmount(frame.scrollEase));
    }
  }

  public draw(renderer: WebGLRenderer): void {
    renderer.render(this.cosmos.scene, this.cosmos.camera);
    if (!this.terrain || !this.landOn) return;
    renderer.clearDepth();
    renderer.render(this.terrain.scene, this.terrain.camera);
  }

  /** What has to be baked before the first picture. */
  public get openingBake(): Bake {
    return this.cosmos.bake;
  }

  /** What the landscape needs baked, or null when the page has none. */
  public get landBake(): Bake | null {
    return this.terrain?.bake ?? null;
  }

  /** Compiles the shaders ahead, without blocking where the browser can do that. */
  public compile(): Promise<unknown>[] {
    const { renderer, cosmos, terrain } = this;
    const jobs = [renderer.compileAsync(cosmos.scene, cosmos.camera)];
    if (terrain) jobs.push(renderer.compileAsync(terrain.scene, terrain.camera));
    return jobs;
  }

  /** The landscape camera: high while the contact section comes in, low at the very end of the page. */
  private riseAmount(scrollY: number): number {
    const { height } = this.viewport;
    return 1 - smooth((scrollY - (this.page.maxScroll - height * 1.5)) / (height * 1.1));
  }
}
