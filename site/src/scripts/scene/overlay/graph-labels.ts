import { Vector3, type Camera } from 'three';
import type { WorldRect } from '../anchor/world-rect';
import type { GraphLabel } from '../graph/graph-label';
import type { StackGraph } from '../graph/stack-graph';
import type { Viewport } from '../viewport';

/**
 * The labels of the graph: HTML elements (data-tower-label for the stacks, data-tower-year for
 * the years) placed from the 3D drawing through the custom properties --x, --y and --o. Their
 * sizes are measured when the layout can have changed; a style is only touched when it changes.
 */
export class GraphLabels {
  /** room kept between the graph and a label beside its head, in pixels */
  private static readonly HEAD_GAP = 10;

  private readonly stackLabels = Array.from(document.querySelectorAll<HTMLElement>('[data-tower-label]'));
  private readonly yearLabels = Array.from(document.querySelectorAll<HTMLElement>('[data-tower-year]'));
  private readonly labels = [...this.stackLabels, ...this.yearLabels];
  private readonly widths = new Float32Array(this.labels.length);
  /** x, y and opacity as last written to each label */
  private readonly written = new Float32Array(this.labels.length * 3).fill(NaN);
  private readonly projected = new Vector3();
  private room = 0;

  /** The labels of the open branches sit to the right of the graph: that much room is kept free, in pixels. */
  public get headRoom(): number {
    return this.room;
  }

  public measure(): void {
    this.room = 0;
    for (let i = 0; i < this.labels.length; i++) {
      this.widths[i] = this.labels[i].offsetWidth;
      if (i < this.stackLabels.length && this.labels[i].dataset.side === 'head') {
        this.room = Math.max(this.room, this.widths[i] + GraphLabels.HEAD_GAP);
      }
    }
  }

  /** Every style is written again at the next `place`. */
  public forget(): void {
    this.written.fill(NaN);
  }

  /** rect: where the anchor of the graph is on screen; fade: 0–1, scales the opacity of every label */
  public place(graph: StackGraph, rect: WorldRect, camera: Camera, viewport: Viewport, fade: number): void {
    const stacksAt = graph.stackLabels();
    for (let i = 0; i < this.stackLabels.length; i++) this.placeOne(i, stacksAt[i], rect, camera, viewport, fade);
    const yearsAt = graph.yearLabels();
    for (let i = 0; i < this.yearLabels.length; i++) {
      this.placeOne(this.stackLabels.length + i, yearsAt[i], rect, camera, viewport, fade);
    }
  }

  private placeOne(
    i: number,
    label: GraphLabel | undefined,
    rect: WorldRect,
    camera: Camera,
    viewport: Viewport,
    fade: number,
  ): void {
    if (!label) return;
    const { written } = this;
    const v = this.projected.copy(label.point).project(camera);
    let sx = (v.x * 0.5 + 0.5) * viewport.width - rect.left;
    // keep a stack label inside the anchor box, so narrow phones never scroll sideways
    if (i < this.stackLabels.length) sx = Math.max(0, Math.min(sx, rect.pxWidth - this.widths[i]));
    const sy = (-v.y * 0.5 + 0.5) * viewport.height - rect.top;
    const o = label.opacity * fade;
    const k = i * 3;
    const style = this.labels[i].style;
    // NaN (never written) fails every comparison, so the first frame always writes
    if (!(Math.abs(sx - written[k]) < 0.2 && Math.abs(sy - written[k + 1]) < 0.2)) {
      style.setProperty('--x', `${sx.toFixed(1)}px`);
      style.setProperty('--y', `${sy.toFixed(1)}px`);
      written[k] = sx;
      written[k + 1] = sy;
    }
    if (!(Math.abs(o - written[k + 2]) < 0.01)) {
      style.setProperty('--o', o.toFixed(2));
      written[k + 2] = o;
    }
  }
}
