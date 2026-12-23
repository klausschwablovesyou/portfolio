import { Scene, type Texture, type WebGLRenderer } from 'three';
import type { Timeline } from '../../../i18n';
import { Anchor } from '../anchor/anchor';
import type { Box } from '../anchor/box';
import type { FrameState } from '../frame-state';
import { StackGraph } from '../graph/stack-graph';
import type { Layer } from '../painting/layer';
import { Shuriken } from '../shuriken/shuriken';
import type { Viewport } from '../viewport';
import { AnchoredEmblem } from './anchored-emblem';
import { AnchoredGraph } from './anchored-graph';
import { GraphLabels } from './graph-labels';
import { OverlayCamera } from './overlay-camera';

/**
 * The anchored objects (stack graph, contact emblem). Each follows an empty HTML element
 * (data-anchor), so the 3D layout follows the responsive HTML layout. There are no lights: the
 * graph is drawn in light of its own, the emblem mirrors its surroundings.
 */
export class Overlay implements Layer {
  private readonly scene = new Scene();
  private readonly camera: OverlayCamera;
  private readonly graph: AnchoredGraph;
  private readonly emblem: AnchoredEmblem;

  /** timeline: the career, drawn by the graph; detail: the shared noise (see DetailNoise) */
  public constructor(
    private readonly viewport: Viewport,
    timeline: Timeline,
    detail: Texture,
  ) {
    this.camera = new OverlayCamera(viewport.aspect);
    this.graph = new AnchoredGraph(new StackGraph(timeline), Anchor.find('[data-anchor="tower"]'), new GraphLabels());
    this.emblem = new AnchoredEmblem(new Shuriken(detail), Anchor.find('[data-anchor="shuriken"]'));
    this.scene.add(this.graph.object, this.emblem.object);
  }

  /** Where the graph is in the document, or null when the page has none. */
  public get graphBox(): Box | null {
    return this.graph.box;
  }

  /** Reads the DOM geometry: when the layout can have changed, never per frame. */
  public measure(): void {
    this.graph.measure();
    this.emblem.measure();
  }

  /** The canvas has another size or pixel ratio. */
  public resize(pixelRatio: number): void {
    this.camera.setAspect(this.viewport.aspect);
    this.graph.resize(pixelRatio);
  }

  /** The labels may have moved or changed size: every style is written again at the next frame. */
  public forgetLabels(): void {
    this.graph.forgetLabels();
  }

  public update(frame: FrameState): void {
    this.camera.driftWith(frame.pointer);
    this.graph.update(frame, this.camera, this.viewport);
    this.emblem.update(frame, this.camera, this.viewport);
  }

  public draw(renderer: WebGLRenderer): void {
    renderer.render(this.scene, this.camera);
  }

  /** After the frame is drawn: the HTML labels follow the graph. */
  public placeLabels(frame: FrameState): void {
    this.graph.placeLabels(frame, this.camera, this.viewport);
  }

  /** Compiles the shaders ahead, without blocking where the browser can do that. */
  public compile(renderer: WebGLRenderer): Promise<unknown> {
    return renderer.compileAsync(this.scene, this.camera);
  }
}
