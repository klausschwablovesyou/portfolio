import { WebGLRenderer } from 'three';
import { Backdrop } from './backdrop';
import type { Bake } from './baking/bake';
import { BakeRunner } from './baking/bake-runner';
import { BakeSequence } from './baking/bake-sequence';
import { DetailNoise } from './detail/detail-noise';
import type { FrameState } from './frame-state';
import { floatTargetsAvailable } from './gpu-support';
import { INK } from './ink';
import { Overlay } from './overlay/overlay';
import { PageLayout } from './page-layout';
import { DirectPainter } from './painting/direct-painter';
import { FilmPainter } from './painting/film-painter';
import type { FramePainter } from './painting/frame-painter';
import { RenderGate } from './render-gate';
import { RenderQuality } from './render-quality';
import { SmoothedPointer } from './smoothed-pointer';
import { Viewport } from './viewport';

/**
 * One fixed full-window canvas and one renderer, drawing two layers:
 *
 *  1. the backdrop (Backdrop): the cosmos, and behind the contact section the landscape;
 *  2. the anchored objects (Overlay): the stack graph and the contact emblem, each following
 *     an empty HTML element.
 *
 * The frame then goes through the film look (FilmPainter: bloom, grain), or straight to the
 * canvas where the GPU cannot do that (DirectPainter).
 *
 * Rendering runs only while a dark (transparent) section is on screen and the tab is visible;
 * with prefers-reduced-motion the scene holds still and redraws only on scroll and resize.
 *
 * What is costly and never changes is baked into textures: the parts the first picture needs
 * before the canvas is shown, the land a little later, always a strip per animation frame.
 *
 * Nothing is read from the DOM per frame: the rectangles of the anchors and the sizes of the
 * labels are measured when the layout can have changed, and positions follow from scrollY.
 */
export class SceneStage {
  /** a frame never counts as longer than this, in seconds: after a stall the scene does not jump */
  private static readonly MAX_STEP = 0.05;
  /** the opening shot settles over this many seconds */
  private static readonly INTRO_SECONDS = 3.6;
  /** the first frame waits this long for the shaders at most: it compiles whatever is still missing */
  private static readonly COMPILE_WAIT_MS = 1200;
  /** the land is baked this long after the start: well after the opening shot, and long before anyone reaches the end of the page */
  private static readonly BAKE_LAND_AFTER_MS = 3000;

  private readonly root = document.documentElement;
  private readonly reduceMq = matchMedia('(prefers-reduced-motion: reduce)');
  private readonly viewport: Viewport;
  private readonly page: PageLayout;
  private readonly backdrop: Backdrop;
  private readonly overlay: Overlay;
  private readonly pointer: SmoothedPointer;
  private readonly gate: RenderGate;
  private readonly detail = new DetailNoise();
  /** what has to be baked before the canvas is shown */
  private readonly openingBake: Bake;
  private readonly openingRunner: BakeRunner;
  /** null when the page has no landscape */
  private readonly landRunner: BakeRunner | null;

  private rafId = 0;
  private last = performance.now();
  private first = true;
  private started = false;
  /** the opening is over: the land may be baked */
  private landDue = false;
  private readonly frameState: FrameState = {
    time: 0,
    dt: 0,
    scrollY: 0,
    // the camera follows the scroll position with a little inertia
    scrollEase: window.scrollY,
    still: false,
    pointer: { x: 0, y: 0 },
    boost: 0,
    intro: 0,
  };

  private constructor(
    private readonly canvas: HTMLCanvasElement,
    private readonly renderer: WebGLRenderer,
    private readonly painter: FramePainter,
    private readonly quality: RenderQuality,
  ) {
    this.viewport = new Viewport(canvas);
    this.page = new PageLayout(this.viewport);
    this.backdrop = new Backdrop(renderer, this.viewport, this.page, this.detail.texture, !painter.film);
    this.overlay = new Overlay(this.viewport, JSON.parse(canvas.dataset.graph ?? ''), this.detail.texture);
    this.pointer = new SmoothedPointer(this.viewport);
    this.gate = new RenderGate(this.wake);
    this.openingBake = new BakeSequence([this.detail.bake, this.backdrop.openingBake]);
    this.openingRunner = new BakeRunner(renderer, this.openingBake);
    const { landBake } = this.backdrop;
    this.landRunner = landBake && new BakeRunner(renderer, landBake);
  }

  /** Starts the scene on a canvas. Does nothing, with a warning, where no WebGL renderer can be made. */
  public static mount(canvas: HTMLCanvasElement): void {
    const pinned = RenderQuality.pinnedTier(location.search);
    // Straight to the canvas: when asked for, or without float targets. Only then does the canvas
    // need antialiasing of its own; with the film look the picture is antialiased in the
    // composition target, and a multisampled canvas would be resolved every frame for nothing.
    const direct = pinned === 0 || !floatTargetsAvailable();

    let renderer: WebGLRenderer;
    try {
      renderer = new WebGLRenderer({ canvas, antialias: direct, alpha: false, powerPreference: 'high-performance' });
    } catch (err) {
      console.warn('WebGL renderer unavailable:', err);
      return;
    }
    renderer.autoClear = false;

    const painter = (direct ? null : FilmPainter.tryCreate(renderer, INK)) ?? new DirectPainter(renderer, INK);
    new SceneStage(canvas, renderer, painter, new RenderQuality(pinned, painter.film)).start();
  }

  private start(): void {
    this.measure();
    this.applyQuality();
    this.pointer.listen();
    this.gate.watch();
    this.listen();

    // The shaders are compiled ahead and without blocking where the browser can do that, so the
    // first frame does not hold up the page while the opening text is still moving in.
    let jobs: Promise<unknown>[] = [];
    try {
      this.painter.withTarget(() => {
        jobs = [...this.backdrop.compile(), this.overlay.compile(this.renderer)];
      });
      jobs.push(this.openingBake.compile(this.renderer));
    } catch {
      jobs = [];
    }
    const wait = new Promise((resolve) => setTimeout(resolve, SceneStage.COMPILE_WAIT_MS));
    const open = () => this.openingRunner.run(this.run);
    Promise.race([Promise.all(jobs), wait]).then(open, open);
  }

  /** The first picture can be drawn: shows the canvas, now or again after a lost context. */
  private readonly run = (): void => {
    this.started = true;
    this.last = performance.now();
    this.frame(this.last);
    setTimeout(this.bakeLand, SceneStage.BAKE_LAND_AFTER_MS);
  };

  private readonly bakeLand = (): void => {
    this.landDue = true;
    const { landRunner } = this;
    this.backdrop.landBake?.compile(this.renderer).then(() => landRunner?.run());
  };

  private listen(): void {
    const { canvas, reduceMq } = this;
    // reduced motion: redraw on scroll and resize only
    window.addEventListener('scroll', () => reduceMq.matches && this.wake(), { passive: true });
    window.addEventListener('resize', () => {
      this.viewport.measure();
      this.relayout();
    });
    // the document grows or shrinks when fonts and images arrive: the anchors move with it
    const page = document.querySelector('.page');
    if (page && 'ResizeObserver' in window) new ResizeObserver(() => this.started && this.relayout()).observe(page);
    document.fonts?.ready.then(() => this.started && this.relayout());

    document.addEventListener('visibilitychange', this.wake);
    reduceMq.addEventListener('change', this.wake);

    canvas.addEventListener('webglcontextlost', (e) => {
      e.preventDefault();
      if (this.rafId) cancelAnimationFrame(this.rafId);
      this.rafId = 0;
      this.started = false;
      this.openingRunner.stop();
      this.landRunner?.stop();
      this.root.classList.remove('has-3d');
    });
    // a new context starts empty: everything that was baked has to be made again
    canvas.addEventListener('webglcontextrestored', () => {
      this.first = true;
      this.overlay.forgetLabels();
      this.openingBake.restart();
      this.backdrop.landBake?.restart();
      this.openingRunner.run(this.run);
    });
  }

  /** Reads the DOM geometry: when the layout can have changed, never per frame. */
  private measure(): void {
    this.overlay.measure();
    this.backdrop.measure();
    this.page.measure(this.overlay.graphBox);
  }

  /** Sizes the drawing buffer for the current quality tier, and tells everything that depends on it. */
  private applyQuality(): void {
    const { renderer, viewport, canvas } = this;
    renderer.setPixelRatio(this.quality.pixelRatio(viewport));
    renderer.setSize(viewport.width, viewport.height, false);
    const pixelRatio = renderer.getPixelRatio();
    this.painter.setSize(canvas.width, canvas.height, pixelRatio);
    this.backdrop.resize(pixelRatio);
    this.overlay.resize(pixelRatio);
  }

  private relayout(): void {
    this.measure();
    this.applyQuality();
    this.overlay.forgetLabels();
    // another shape of the window can mean another land
    if (this.landDue) this.landRunner?.run();
    this.wake();
  }

  private get shouldRun(): boolean {
    return this.started && this.gate.open;
  }

  private readonly wake = (): void => {
    if (this.rafId || !this.shouldRun) return;
    this.last = performance.now();
    this.quality.settle();
    this.rafId = requestAnimationFrame(this.frame);
  };

  private readonly frame = (now: number): void => {
    this.rafId = 0;
    const still = this.reduceMq.matches;
    const state = this.frameState;
    if (!still && !this.first && this.quality.observeFrame(now - this.last)) this.applyQuality();
    this.advance(state, now, still);

    this.backdrop.update(state);
    this.overlay.update(state);
    this.painter.paint(this.backdrop, this.overlay, { time: still ? 0 : state.time, bloom: this.quality.bloom });
    this.overlay.placeLabels(state);

    if (this.first) {
      this.first = false;
      this.root.classList.add('has-3d');
      // the labels only take their floating size once has-3d is set: measure them, and draw
      // one more frame with the measured labels, also when motion is reduced
      this.measure();
      this.rafId = requestAnimationFrame(this.frame);
      return;
    }
    if (!still && this.shouldRun) this.rafId = requestAnimationFrame(this.frame);
  };

  /** Moves the clock, the pointer and the eased scroll position on to this frame. */
  private advance(state: FrameState, now: number, still: boolean): void {
    const dt = still ? 0 : Math.min(SceneStage.MAX_STEP, (now - this.last) / 1000);
    this.last = now;
    state.still = still;
    state.dt = dt;
    state.time += dt;
    state.scrollY = window.scrollY;

    this.pointer.advance(dt, still);
    state.pointer = this.pointer.position;
    state.boost = this.pointer.boost;

    state.scrollEase = still ? state.scrollY : state.scrollEase + (state.scrollY - state.scrollEase) * Math.min(1, dt * 6);
    // opening shot: 0 → 1 over a few seconds, easing out
    const introT = still ? 1 : Math.min(1, state.time / SceneStage.INTRO_SECONDS);
    state.intro = 1 - Math.pow(1 - introT, 3);
  }
}
