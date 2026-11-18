import { BufferGeometry, Float32BufferAttribute, LineSegments, Vector3 } from 'three';
import { AxisMaterial } from './axis-material';
import { LANE_PLAN } from './lane-plan';
import { TimeScale } from './time-scale';

/** The time axis of the graph: a fine baseline, a tick and a faint guide line at every marked year. */
export class TimeAxis {
  private static readonly LINE_ALPHA = 0.34;
  private static readonly GUIDE_ALPHA = 0.09;

  public readonly lines: LineSegments;
  /** the y the guide lines reach up to: a little above the highest lane */
  public readonly top: number;
  /** the y of the baseline: under the lowest lane */
  public readonly baseline: number;
  /** where the labels of the years hang, in the graph's own space, in the order of the years */
  public readonly labelPoints: Vector3[];

  private readonly geometry = new BufferGeometry();
  private readonly material = new AxisMaterial();

  public constructor(years: readonly number[], scale: TimeScale) {
    const { LINE_ALPHA, GUIDE_ALPHA } = TimeAxis;
    const lanes = LANE_PLAN.lanes.map((l) => l.lane);
    this.top = Math.max(...lanes) * LANE_PLAN.spacing + 0.5;
    this.baseline = Math.min(...lanes) * LANE_PLAN.spacing - 0.95;
    const { top, baseline } = this;

    const position: number[] = [-TimeScale.LENGTH / 2, baseline, 0, TimeScale.LENGTH / 2, baseline, 0];
    const alpha: number[] = [LINE_ALPHA, LINE_ALPHA];
    for (const year of years) {
      const x = scale.x(year);
      position.push(x, baseline, 0, x, baseline - 0.16, 0, x, baseline, 0, x, top, 0);
      alpha.push(LINE_ALPHA, LINE_ALPHA, GUIDE_ALPHA, GUIDE_ALPHA);
    }
    this.geometry.setAttribute('position', new Float32BufferAttribute(position, 3));
    this.geometry.setAttribute('aAlpha', new Float32BufferAttribute(alpha, 1));
    this.lines = new LineSegments(this.geometry, this.material);
    this.lines.renderOrder = 0;

    this.labelPoints = years.map((year) => new Vector3(scale.x(year), baseline - 0.34, 0));
  }

  /** 1 → 0 as the graph scrolls away */
  public set fade(value: number) {
    this.material.fade = value;
  }

  public dispose(): void {
    this.geometry.dispose();
    this.material.dispose();
  }
}
