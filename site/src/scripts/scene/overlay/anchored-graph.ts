import type { Group } from 'three';
import type { Anchor } from '../anchor/anchor';
import type { Box } from '../anchor/box';
import type { WorldRect } from '../anchor/world-rect';
import type { FrameState } from '../frame-state';
import type { StackGraph } from '../graph/stack-graph';
import type { Viewport } from '../viewport';
import type { GraphLabels } from './graph-labels';
import { OverlayCamera } from './overlay-camera';

/** The stack graph on its anchor: scaled to the element it follows, with its HTML labels placed from it. */
export class AnchoredGraph {
  /** where the anchor is on screen, as of the last update */
  private rect: WorldRect | null = null;

  /** anchor: null when the page has no place for the graph; it is then never shown */
  public constructor(
    private readonly graph: StackGraph,
    private readonly anchor: Anchor | null,
    private readonly labels: GraphLabels,
  ) {
    graph.group.visible = !!anchor;
  }

  public get object(): Group {
    return this.graph.group;
  }

  /** Where the anchor is in the document, or null when the page has none. */
  public get box(): Box | null {
    return this.anchor?.box ?? null;
  }

  public measure(): void {
    this.anchor?.measure();
    this.labels.measure();
  }

  /** pixelRatio: device pixels per CSS pixel of the drawing buffer */
  public resize(pixelRatio: number): void {
    this.graph.resize(pixelRatio);
  }

  /** The labels may have moved or changed size: every style is written again at the next frame. */
  public forgetLabels(): void {
    this.labels.forget();
  }

  public update(frame: FrameState, camera: OverlayCamera, viewport: Viewport): void {
    const { graph, anchor } = this;
    if (!anchor) return;
    const w = anchor.toWorld(frame.scrollY, camera, viewport);
    this.rect = w;
    graph.group.visible = w.near;
    if (!w.near) return;
    const room = (this.labels.headRoom / w.pxWidth) * w.width;
    const scale = Math.min((w.width - room) / graph.size.width, (w.height * 0.92) / graph.size.height);
    // a narrow anchor leaves height unused: spread the lanes into it, so the labels do not collide
    const stretch = Math.min(1.7, Math.max(1, (w.height * 0.8) / (graph.size.height * scale)));
    graph.group.scale.set(scale, scale * stretch, scale);
    graph.group.position.set(w.x - room / 2, w.y, 0);
    const unitPx = (scale * viewport.height) / OverlayCamera.VIEW_HEIGHT;
    graph.update(frame, this.explodeAmount(frame, viewport), stretch, unitPx);
  }

  /** After the frame is drawn: puts the HTML labels where the graph now is. */
  public placeLabels(frame: FrameState, camera: OverlayCamera, viewport: Viewport): void {
    if (!this.rect || !this.graph.group.visible) return;
    const fade = Math.max(0, 1 - this.explodeAmount(frame, viewport) * 2.4);
    this.labels.place(this.graph, this.rect, camera, viewport, fade);
  }

  /** 0 while the graph sits in the lower 60% of the viewport, 1 once it has scrolled away. */
  private explodeAmount(frame: FrameState, viewport: Viewport): number {
    if (!this.anchor || frame.still) return 0;
    const { box } = this.anchor;
    const centre = box.top - frame.scrollY + box.height / 2;
    return Math.min(1, Math.max(0, (viewport.height * 0.4 - centre) / (viewport.height * 0.55)));
  }
}
