import { CubicBezierCurve3, CurvePath, LineCurve3, Vector3 } from 'three';
import type { Timeline } from '../../../i18n';
import type { DotBatch } from './dot-batch';
import { GRAPH_MARKS } from './graph-marks';
import { GRAPH_PALETTE } from './graph-palette';
import { LANE_PLAN } from './lane-plan';
import type { LineBatch } from './line-batch';
import type { TimeScale } from './time-scale';

/**
 * One stack, drawn the way git draws a branch: it forks off the trunk at the year it was first
 * used and either merges back when it was last used, or is still open and runs to today
 * (amber, with a light at its head). Its length is the stack's real span.
 */
export class Branch {
  /** segments of the tube along the branch */
  private static readonly SEGMENTS = 120;
  /** how far along the bend the label of a merged branch starts, unless its lane says otherwise */
  private static readonly LABEL_LEAD = 0.8;

  /** the label hangs on this point, in the graph's own space */
  public readonly labelPoint: Vector3;
  /** the label appears when the draw-in of the graph reaches this x */
  public readonly labelX: number;

  private readonly open: boolean;
  private readonly y: number;
  private readonly z: number;
  private readonly x0: number;
  private readonly x1: number;
  /** the length of the curve that leaves the trunk, and of the one that returns to it */
  private readonly bend: number;

  /** index: the place of the stack in the timeline, which is also its place in the lane plan */
  public constructor(
    private readonly stack: Timeline['stacks'][number],
    private readonly index: number,
    private readonly scale: TimeScale,
    xNow: number,
  ) {
    const { lane, z, labelLead = Branch.LABEL_LEAD } = LANE_PLAN.lanes[index];
    this.open = stack.current;
    this.y = lane * LANE_PLAN.spacing;
    this.z = z;
    this.x0 = scale.x(stack.from);
    this.x1 = this.open ? xNow : scale.x(stack.to);
    this.bend = Math.min(0.42 + Math.abs(lane) * 0.2, (this.x1 - this.x0) * 0.3);

    // open branches: the label sits right after the head, like a git ref;
    // merged branches: it starts where the line straightens, below it
    this.labelPoint = this.open
      ? new Vector3(this.x1 + 0.3, this.y, this.z)
      : new Vector3(this.x0 + this.bend * labelLead, this.y - 0.3, this.z);
    this.labelX = this.open ? this.x1 - 0.4 : this.x0 + this.bend;
  }

  /** Adds the line of the branch, its commit dots and, at an open head, its light. */
  public drawInto(lines: LineBatch, dots: DotBatch, halos: DotBatch): void {
    const { open, x0, x1, y, z } = this;
    const { width, dot } = GRAPH_MARKS;
    const color = open ? GRAPH_PALETTE.amber : GRAPH_PALETTE.earlier;
    lines.add(this.path(), Branch.SEGMENTS, color, open ? width.open : width.earlier, open);

    // fork point on the trunk, and either the merge point or the open head
    dots.add(x0, 0, 0, dot.fork, color);
    if (open) {
      dots.add(x1, y, z, dot.head, color, true);
      halos.add(x1, y, z, dot.halo, GRAPH_PALETTE.amber, true, this.index * 1.7);
    } else {
      dots.add(x1, 0, 0, dot.fork, color);
    }
    // era boundaries inside the span, as commits on the branch
    this.stack.segments?.slice(1).forEach((segment) => dots.add(this.scale.x(segment.from), y, z, dot.era, color));
  }

  private path(): CurvePath<Vector3> {
    const { open, x0, x1, y, z, bend } = this;
    const path = new CurvePath<Vector3>();
    path.add(
      new CubicBezierCurve3(
        new Vector3(x0, 0, 0),
        new Vector3(x0 + bend * 0.62, 0, 0),
        new Vector3(x0 + bend * 0.38, y, z),
        new Vector3(x0 + bend, y, z),
      ),
    );
    if (open) {
      path.add(new LineCurve3(new Vector3(x0 + bend, y, z), new Vector3(x1, y, z)));
    } else {
      path.add(new LineCurve3(new Vector3(x0 + bend, y, z), new Vector3(x1 - bend, y, z)));
      path.add(
        new CubicBezierCurve3(
          new Vector3(x1 - bend, y, z),
          new Vector3(x1 - bend * 0.38, y, z),
          new Vector3(x1 - bend * 0.62, 0, 0),
          new Vector3(x1, 0, 0),
        ),
      );
    }
    return path;
  }
}
