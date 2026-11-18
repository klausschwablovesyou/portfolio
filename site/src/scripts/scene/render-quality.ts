import { FrameTimeWatch } from './frame-time-watch';
import type { Viewport } from './viewport';

/**
 * Quality tiers. The drawing buffer is sized by a pixel budget as well as by a ratio cap,
 *
 *   ratio = min(devicePixelRatio, cap, sqrt(budget / (cssWidth × cssHeight))),
 *
 * so a large screen costs about what a laptop screen costs. The scene starts on the best tier
 * and steps down by itself, never up, when frames stay slow. `?fx=0|1|2` pins a tier; 0 also
 * switches the film look off (the path of a GPU without float render targets).
 */
export class RenderQuality {
  private static readonly TIERS = [
    { cap: 1.25, budget: 1.5e6, bloom: false },
    { cap: 1.25, budget: 1.9e6, bloom: true },
    { cap: 2, budget: 3.4e6, bloom: true },
  ];
  private static readonly MIN_RATIO = 0.75;
  /** phones have dense screens and weak GPUs: they never go above this ratio */
  private static readonly SMALL_CAP = 1.5;

  private readonly watch = new FrameTimeWatch();
  private readonly adaptive: boolean;
  private tier: number;

  /** pinned: the tier the URL asks for, or null; film: the picture goes through the film look */
  public constructor(pinned: number | null, film: boolean) {
    this.tier = pinned ?? (film ? RenderQuality.TIERS.length - 1 : 0);
    this.adaptive = pinned === null && film;
  }

  /** The tier that `?fx=` in a query string pins, or null. */
  public static pinnedTier(search: string): number | null {
    const fx = new URLSearchParams(search).get('fx');
    return fx !== null && /^[012]$/.test(fx) ? Number(fx) : null;
  }

  public get bloom(): boolean {
    return RenderQuality.TIERS[this.tier].bloom;
  }

  /** Device pixels per CSS pixel of the drawing buffer, on the current tier. */
  public pixelRatio(viewport: Viewport): number {
    const { TIERS, MIN_RATIO, SMALL_CAP } = RenderQuality;
    const { cap, budget } = TIERS[this.tier];
    const limit = viewport.small ? Math.min(cap, SMALL_CAP) : cap;
    const fit = Math.sqrt(budget / Math.max(1, viewport.width * viewport.height));
    return Math.max(MIN_RATIO, Math.min(window.devicePixelRatio || 1, limit, fit));
  }

  /** Counts a frame that took `ms`. True when that made the quality step down: the sizes have to be applied again. */
  public observeFrame(ms: number): boolean {
    if (!this.adaptive || this.tier === 0) return false;
    if (!this.watch.observe(ms)) return false;
    this.tier--;
    return true;
  }

  /** After a start or a pause: the next frames say nothing about the steady state. */
  public settle(): void {
    this.watch.settle();
  }
}
