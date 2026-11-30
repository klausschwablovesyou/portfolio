import { Vector3 } from 'three';
import type { Timeline } from '../../../i18n';
import { BranchRun } from './branch-run';
import type { DotBatch } from './dot-batch';
import { GRAPH_MARKS } from './graph-marks';
import { GRAPH_PALETTE } from './graph-palette';
import { LANE_PLAN } from './lane-plan';
import type { LineBatch } from './line-batch';
import type { TimeScale } from './time-scale';

type Stack = Timeline['stacks'][number];

/**
 * One stack, drawn the way git draws a branch: it forks off the trunk at the year it was first
 * used and either merges back when it was last used, or is still open and runs to today
 * (amber, with a light at its head). Its length is the stack's real span. A gap in the use of
 * the stack merges the branch back and forks it off again on the same lane (see BranchRun).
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
  private readonly runs: BranchRun[];

  /** index: the place of the stack in the timeline, which is also its place in the lane plan */
  public constructor(
    private readonly stack: Stack,
    private readonly index: number,
    private readonly scale: TimeScale,
    xNow: number,
  ) {
    const { lane, z, labelLead = Branch.LABEL_LEAD } = LANE_PLAN.lanes[index];
    this.open = stack.current;
    this.y = lane * LANE_PLAN.spacing;
    this.z = z;
    this.runs = this.buildRuns(xNow, lane);

    // open branches: the label sits right after the head, like a git ref;
    // merged branches: it starts where the line of the first run straightens, below it
    const head = this.runs[this.runs.length - 1];
    const first = this.runs[0];
    this.labelPoint = this.open
      ? new Vector3(head.x1 + 0.3, this.y, this.z)
      : new Vector3(first.x0 + first.bend * labelLead, this.y - 0.3, this.z);
    this.labelX = this.open ? head.x1 - 0.4 : first.x0 + first.bend;
  }

  /** Adds the lines of the branch, its commit dots and, at an open head, its light. */
  public drawInto(lines: LineBatch, dots: DotBatch, halos: DotBatch): void {
    const { y, z } = this;
    const { width, dot } = GRAPH_MARKS;
    const color = this.open ? GRAPH_PALETTE.amber : GRAPH_PALETTE.earlier;
    const lineWidth = this.open ? width.open : width.earlier;

    for (const run of this.runs) {
      lines.add(run.path(), Branch.SEGMENTS, color, lineWidth, this.open);
      // fork point on the trunk, and either the merge point or the open head
      dots.add(run.x0, 0, 0, dot.fork, color);
      if (run.isOpen) {
        dots.add(run.x1, y, z, dot.head, color, true);
        halos.add(run.x1, y, z, dot.halo, GRAPH_PALETTE.amber, true, this.index * 1.7);
      } else {
        dots.add(run.x1, 0, 0, dot.fork, color);
      }
    }
    // era boundaries inside the span, as commits on the branch
    this.stack.segments?.slice(1).forEach((segment) => dots.add(this.scale.x(segment.from), y, z, dot.era, color));
  }

  /** The unbroken stretches of the stack: its span cut at its gaps; only the last one can be open. */
  private buildRuns(xNow: number, lane: number): BranchRun[] {
    const { stack, scale } = this;
    const laneAt = { lane, y: this.y, z: this.z };
    const starts = [stack.from, ...(stack.gaps ?? []).map((gap) => gap.to)];
    const ends = [...(stack.gaps ?? []).map((gap) => gap.from), stack.to];
    return starts.map((start, i) => {
      const isHead = i === starts.length - 1 && this.open;
      return new BranchRun(scale.x(start), isHead ? xNow : scale.x(ends[i]), isHead, laneAt);
    });
  }
}
