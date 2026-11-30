import { CubicBezierCurve3, CurvePath, LineCurve3, Vector3 } from 'three';

/**
 * One unbroken stretch of a branch: it forks off the trunk at x0 and either merges back at x1
 * or, when open, runs on to its head at x1. A stack with gaps is drawn as several runs on the
 * same lane.
 */
export class BranchRun {
  /** the length of the curve that leaves the trunk, and of the one that returns to it */
  public readonly bend: number;

  public constructor(
    public readonly x0: number,
    public readonly x1: number,
    public readonly isOpen: boolean,
    private readonly lane: { lane: number; y: number; z: number },
  ) {
    this.bend = Math.min(0.42 + Math.abs(lane.lane) * 0.2, (x1 - x0) * 0.3);
  }

  public path(): CurvePath<Vector3> {
    const { isOpen, x0, x1, bend } = this;
    const { y, z } = this.lane;
    const path = new CurvePath<Vector3>();
    path.add(
      new CubicBezierCurve3(
        new Vector3(x0, 0, 0),
        new Vector3(x0 + bend * 0.62, 0, 0),
        new Vector3(x0 + bend * 0.38, y, z),
        new Vector3(x0 + bend, y, z),
      ),
    );
    if (isOpen) {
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
