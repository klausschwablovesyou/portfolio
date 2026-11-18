import { Group, LineCurve3, Mesh, Points, Vector3, type BufferGeometry, type ShaderMaterial } from 'three';
import type { Timeline } from '../../../i18n';
import type { FrameState } from '../frame-state';
import { smooth } from '../math';
import { Branch } from './branch';
import { DotBatch } from './dot-batch';
import { DotMaterial } from './dot-material';
import type { GraphLabel } from './graph-label';
import { GRAPH_MARKS } from './graph-marks';
import { GRAPH_PALETTE } from './graph-palette';
import { GraphUniforms } from './graph-uniforms';
import { HaloMaterial } from './halo-material';
import { LineBatch } from './line-batch';
import { LineMaterial } from './line-material';
import { TimeAxis } from './time-axis';
import { TimeScale } from './time-scale';

/**
 * The stack graph: the career drawn the way git draws history. One trunk runs from 2003 to
 * today; every stack is a branch (see Branch). The x axis is time, so every length is that
 * stack's real span. The dots on the trunk are the starts of the roles.
 *
 * It is a diagram made of light: thin lines of a constant width in pixels, commit dots with a
 * dark centre, a small light at each open head. It stands still unless the pointer moves or the
 * page scrolls: its labels are HTML elements placed from it, so every movement costs style work.
 *
 * Built in unit space (10 units = the whole time axis) and scaled to its DOM anchor. All the
 * lines are one mesh, all the dots one set of points: five draw calls in total.
 */
export class StackGraph {
  /** how long the graph takes to draw itself in */
  private static readonly REVEAL_SECONDS = 2.6;
  /** a label fades in over this many graph units of the draw-in */
  private static readonly LABEL_FADE = 0.6;

  /** positioned and scaled by the anchor */
  public readonly group = new Group();
  /** fitted size in unit space, for scaling to the anchor */
  public readonly size: { width: number; height: number };

  /** turns and recedes inside `group` */
  private readonly inner = new Group();
  private readonly uniforms = new GraphUniforms();
  private readonly axis: TimeAxis;
  private readonly branches: Branch[];
  private readonly geometries: BufferGeometry[];
  private readonly materials: ShaderMaterial[];
  private readonly stackOut: GraphLabel[];
  private readonly yearOut: GraphLabel[];
  /** the draw-in runs from this x to that one */
  private readonly revealFrom: number;
  private readonly revealTo: number;
  private startedAt = -1;

  /** timeline: src/content/shared/timeline.md, read from the canvas (data-graph in Base.astro) */
  public constructor(timeline: Timeline) {
    const { axisYears, roleStarts, stacks } = timeline;
    const { trunk, blueprint } = GRAPH_PALETTE;
    const { width, dot } = GRAPH_MARKS;
    const scale = new TimeScale(timeline.start, timeline.end);
    const xStart = scale.x(stacks.reduce((min, s) => Math.min(min, s.from), Infinity));
    const xNow = scale.x(stacks.reduce((max, s) => Math.max(max, s.to), -Infinity));

    const lines = new LineBatch();
    const dots = new DotBatch();
    const halos = new DotBatch();

    // trunk: the career itself
    lines.add(new LineCurve3(new Vector3(xStart, 0, 0), new Vector3(xNow, 0, 0)), 8, trunk, width.trunk, true);

    this.branches = stacks.map((stack, i) => new Branch(stack, i, scale, xNow));
    for (const branch of this.branches) branch.drawInto(lines, dots, halos);

    // role starts on the trunk (after the forks, so they are drawn over them), and today's end of it
    for (const year of roleStarts) dots.add(scale.x(year), 0, 0, dot.role, trunk);
    dots.add(xNow, 0, 0, dot.head * 0.9, trunk, true);
    halos.add(xNow, 0, 0, dot.halo, blueprint, true, 0.6);

    const lineMesh = new Mesh(lines.toGeometry(), new LineMaterial(this.uniforms));
    lineMesh.frustumCulled = false; // the shader moves the vertices off the built radius
    lineMesh.renderOrder = 1;

    const dotPoints = new Points(dots.toGeometry(), new DotMaterial(this.uniforms));
    dotPoints.frustumCulled = false;
    dotPoints.renderOrder = 3;

    const haloPoints = new Points(halos.toGeometry(), new HaloMaterial(this.uniforms));
    haloPoints.frustumCulled = false;
    haloPoints.renderOrder = 2;

    this.axis = new TimeAxis(axisYears, scale);
    const { top, baseline } = this.axis;

    this.geometries = [lineMesh.geometry, dotPoints.geometry, haloPoints.geometry];
    this.materials = [lineMesh.material, dotPoints.material, haloPoints.material];

    this.inner.add(this.axis.lines, lineMesh, haloPoints, dotPoints);
    this.group.add(this.inner);
    // centre the drawing on the anchor
    this.inner.position.y = -(top + baseline - 0.3) / 2;
    this.size = { width: TimeScale.LENGTH * 1.06, height: top - baseline + 0.9 };

    this.stackOut = this.branches.map(() => ({ point: new Vector3(), opacity: 0 }));
    this.yearOut = this.axis.labelPoints.map(() => ({ point: new Vector3(), opacity: 0 }));
    this.revealFrom = xStart - 0.3;
    this.revealTo = xNow + 0.8;
  }

  /**
   * explode: 0 while the graph is in place, 1 once it has scrolled away;
   * stretch: how much taller than wide the anchor scales the graph (narrow screens);
   * unitPx: CSS pixels per graph unit on screen, so widths can be given in pixels.
   */
  public update(frame: FrameState, explode: number, stretch: number, unitPx: number): void {
    const { uniforms, inner } = this;
    const { time, pointer } = frame;
    uniforms.uTime.value = time;
    uniforms.uReveal.value = frame.still ? this.revealTo : this.revealAt(time);

    // The pose: turned just enough to show the depth of the lanes. Only the pointer and the
    // scroll position move it, so it stands still when they do.
    const e = smooth(explode);
    inner.rotation.x = 0.1 + pointer.y * 0.05 + e * 0.22;
    inner.rotation.y = -0.26 + pointer.x * 0.1 - e * 0.3;
    inner.rotation.z = 0.02;
    // scrolling away: the lanes open a little in depth and the drawing fades
    inner.scale.set(1, 1, 1 + e * 1.1);
    uniforms.uFade.value = 1 - e * 0.9;
    this.axis.fade = (1 - e) * (1 - e);

    // widths and sizes are given in pixels; a small graph gets finer marks, within limits
    const k = Math.min(1.12, Math.max(0.72, unitPx / GRAPH_MARKS.referenceUnitPx));
    uniforms.uUnitsPerPx.value = k / Math.max(1, unitPx);
    uniforms.uStretch.value = stretch;
    uniforms.uScale.value = k;
  }

  /** pixelRatio: device pixels per CSS pixel of the drawing buffer */
  public resize(pixelRatio: number): void {
    this.uniforms.uPx.value = pixelRatio;
  }

  /** Label points, in the order of the stacks of the timeline; the same objects every time. */
  public stackLabels(): GraphLabel[] {
    this.branches.forEach((branch, i) => this.hang(this.stackOut[i], branch.labelPoint, branch.labelX));
    return this.stackOut;
  }

  /** Label points of the year ticks, in the order of the years of the axis; the same objects every time. */
  public yearLabels(): GraphLabel[] {
    this.axis.labelPoints.forEach((point, i) => this.hang(this.yearOut[i], point, point.x));
    return this.yearOut;
  }

  public dispose(): void {
    this.axis.dispose();
    for (const geometry of this.geometries) geometry.dispose();
    for (const material of this.materials) material.dispose();
  }

  /** The x the draw-in has reached: it starts at the first frame that is not still, and eases in and out. */
  private revealAt(time: number): number {
    if (this.startedAt < 0) this.startedAt = time;
    const p = Math.min(1, (time - this.startedAt) / StackGraph.REVEAL_SECONDS);
    const eased = p < 0.5 ? 2 * p * p : 1 - Math.pow(-2 * p + 2, 2) / 2;
    return this.revealFrom + (this.revealTo - this.revealFrom) * eased;
  }

  /** Puts a label on its point in the world, visible once the draw-in has reached `x`. */
  private hang(label: GraphLabel, point: Vector3, x: number): void {
    this.inner.localToWorld(label.point.copy(point));
    label.opacity = smooth((this.uniforms.uReveal.value - x) / StackGraph.LABEL_FADE);
  }
}
