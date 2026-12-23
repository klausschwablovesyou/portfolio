import {
  BoxGeometry,
  BufferGeometry,
  CylinderGeometry,
  Euler,
  LatheGeometry,
  Matrix4,
  Quaternion,
  SphereGeometry,
  Vector2,
  Vector3,
} from 'three';
import { ModelBuilder } from './model-builder';

/**
 * A satellite as a small solid model: a body wrapped in foil with a few instruments on it, two
 * wings of three solar panels each, a dish on a short neck that looks off to one side, and a mast.
 *
 * Its own frame: y is the axis through the dish and the mast, the wings reach out along x.
 * Built with a radius of 1 (the tips of the wings) around the origin, all of it one mesh.
 */
export class SatelliteGeometry extends BufferGeometry {
  /** half the size of the body: x, y, z */
  private static readonly BUS = [0.17, 0.23, 0.17];
  /** a wing: from where to where along x, half its width, how far it is pitched round the boom, its panels and the gap between two */
  private static readonly WING = { from: 0.36, to: 1, half: 0.2, pitch: 0.5, panels: 3, gap: 0.022 };
  /** the width of the silver frame round the cells of a panel */
  private static readonly PANEL_FRAME = 0.012;
  /** the dish: radius of the rim, how deep it is, how thick, and how far above the body it starts */
  private static readonly DISH = { radius: 0.3, deep: 0.11, thick: 0.014, neck: 0.075 };
  private static readonly MAST = 0.44;

  /* what a part is made of; the shader tells them apart */
  private static readonly GOLD = 0;
  private static readonly CELLS = 1;
  private static readonly FRAME = 2;
  private static readonly WHITE = 3;
  private static readonly SILVER = 4;

  /** the end of the mast, where the beacon sits: y in the satellite's own frame */
  public static readonly MAST_END = -SatelliteGeometry.BUS[1] - SatelliteGeometry.MAST;

  public constructor() {
    super();
    const model = new ModelBuilder((point, kind) => this.openness(point, kind));
    this.addBody(model);
    this.addInstruments(model);
    this.addWings(model);
    this.addDish(model);
    this.addMast(model);
    model.fill(this);
  }

  /** The foil is darker in the shade of the dish and round the roots of the booms, the booms where they leave the body. */
  private openness({ x, y, z }: Vector3, kind: number): number {
    const { BUS, GOLD, SILVER, FRAME } = SatelliteGeometry;
    const near = (distance: number, reach: number) => Math.exp(-((distance / reach) ** 2));
    if (kind === FRAME) return Math.abs(x) < 0.3 && Math.abs(y) < 0.05 ? 1 - 0.6 * near(Math.abs(x) - BUS[0], 0.06) : 1;
    if (kind !== GOLD && kind !== SILVER) return 1;
    const underDish = 0.6 * near(BUS[1] - y, 0.1) * near(Math.hypot(x, z), 0.26);
    const atBoom = 0.55 * near(BUS[0] - Math.abs(x), 0.03) * near(Math.hypot(y, z), 0.09);
    return 1 - Math.max(underDish, atBoom);
  }

  /** gold foil all round, and a silver radiator on top; in small pieces, for the shade that is stored per corner */
  private addBody(model: ModelBuilder): void {
    const { BUS, GOLD, SILVER } = SatelliteGeometry;
    model.add(new BoxGeometry(BUS[0] * 2, BUS[1] * 2, BUS[2] * 2, 6, 6, 6), GOLD, new Vector3(0, 0, 0));
    model.add(new BoxGeometry(BUS[0] * 1.8, 0.012, BUS[2] * 1.8, 6, 1, 6), SILVER, new Vector3(0, BUS[1] + 0.004, 0));
  }

  /** boxes of electronics on the front, a star tracker that looks out past the corner, two short antennas below */
  private addInstruments(model: ModelBuilder): void {
    const { BUS, FRAME, WHITE, SILVER } = SatelliteGeometry;
    const front = BUS[2];
    model.add(new BoxGeometry(0.13, 0.085, 0.045), SILVER, new Vector3(-0.06, -0.1, front + 0.02));
    model.add(new BoxGeometry(0.06, 0.06, 0.03), FRAME, new Vector3(0.085, -0.13, front + 0.014));
    model.add(new CylinderGeometry(0.036, 0.026, 0.09, 10), WHITE, new Vector3(0.09, 0.1, front + 0.04), new Euler(1.15, 0, -0.35));
    model.add(new BoxGeometry(0.03, 0.12, 0.09), FRAME, new Vector3(-BUS[0] - 0.012, 0.12, 0.04));
    for (const side of [-1, 1]) {
      model.add(
        new CylinderGeometry(0.004, 0.007, 0.17, 5),
        FRAME,
        new Vector3(side * 0.16, -BUS[1] - 0.06, front - 0.02),
        new Euler(-0.35, 0, side * 0.45),
      );
    }
  }

  /** a boom and three panels on each side; both wings are pitched the same way, as panels that follow the sun would be */
  private addWings(model: ModelBuilder): void {
    const { BUS, WING, PANEL_FRAME, FRAME, CELLS } = SatelliteGeometry;
    const { from, to, half, panels, gap } = WING;
    const pitch = new Euler(WING.pitch, 0, 0);
    const length = (to - from - gap * (panels - 1)) / panels;
    for (const side of [-1, 1]) {
      const boom = from - BUS[0];
      model.add(new BoxGeometry(boom, 0.024, 0.024, 4, 1, 1), FRAME, new Vector3(side * (BUS[0] + boom / 2), 0, 0));
      for (let i = 0; i < panels; i++) {
        const start = from + i * (length + gap);
        const middle = new Vector3(side * (start + length / 2), 0, 0);
        model.add(new BoxGeometry(length, 0.013, half * 2), FRAME, middle, pitch);
        // the cells stand a hair proud of the frame, on both faces
        model.add(new BoxGeometry(length - 2 * PANEL_FRAME, 0.017, (half - PANEL_FRAME) * 2), CELLS, middle, pitch);
        if (i) this.addHinges(model, side * (start - gap / 2), pitch);
      }
    }
  }

  /** two hinges across the gap between two panels; x: the middle of the gap */
  private addHinges(model: ModelBuilder, x: number, pitch: Euler): void {
    const { WING, FRAME } = SatelliteGeometry;
    for (const end of [-0.6, 0.6]) {
      model.add(new BoxGeometry(WING.gap * 1.6, 0.026, 0.035), FRAME, new Vector3(x, 0, end * WING.half).applyEuler(pitch), pitch);
    }
  }

  /**
   * A shallow paraboloid with a thick rim on a short neck, the feed held at its focus by three
   * struts. It leans away from the axis, as if it looked at something.
   */
  private addDish(model: ModelBuilder): void {
    const { BUS, DISH, FRAME, WHITE } = SatelliteGeometry;
    const { radius, deep, thick, neck } = DISH;
    const v = (x: number, y: number, z: number) => new Vector3(x, y, z);
    const k = deep / (radius * radius);
    const lean = new Matrix4().compose(
      v(0, BUS[1] + neck, 0),
      new Quaternion().setFromEuler(new Euler(0.2, 0, -0.42)),
      v(1, 1, 1),
    );
    // the inside from the middle out to the rim, and the back from the rim in again
    const inside = Array.from({ length: 9 }, (_, i) => {
      const r = (radius * i) / 8;
      return new Vector2(r, k * r * r);
    });
    const back = inside.map(({ x, y }) => new Vector2(x, y - thick)).reverse();
    model.add(new LatheGeometry([...inside, ...back], 36), WHITE, v(0, 0, 0), new Euler(), lean);
    const focus = 1 / (4 * k);
    model.add(new CylinderGeometry(0.018, 0.03, 0.05, 8), FRAME, v(0, focus, 0), new Euler(), lean);
    const up = v(0, 1, 0);
    for (let i = 0; i < 3; i++) {
      const a = (i / 3) * Math.PI * 2 + 0.5;
      const from = v(Math.cos(a) * radius, deep, Math.sin(a) * radius);
      const along = v(0, focus, 0).sub(from);
      const length = along.length();
      const turn = new Euler().setFromQuaternion(new Quaternion().setFromUnitVectors(up, along.normalize()));
      model.add(new CylinderGeometry(0.007, 0.007, length, 5), FRAME, from.addScaledVector(along, length / 2), turn, lean);
    }
    // the neck ends in a joint below the back of the dish: reaching up to it, its edge would
    // poke through the dish, which leans
    const joint = neck - thick - 0.026;
    model.add(new CylinderGeometry(0.022, 0.026, joint, 8), FRAME, v(0, BUS[1] + joint / 2, 0));
    model.add(new SphereGeometry(0.027, 8, 6), FRAME, v(0, BUS[1] + joint, 0));
  }

  /** down from the body, with two short cross pieces */
  private addMast(model: ModelBuilder): void {
    const { BUS, MAST, FRAME } = SatelliteGeometry;
    model.add(new CylinderGeometry(0.012, 0.012, MAST, 6), FRAME, new Vector3(0, -BUS[1] - MAST / 2, 0));
    model.add(new BoxGeometry(0.18, 0.012, 0.012), FRAME, new Vector3(0, -BUS[1] - 0.2, 0));
    model.add(new BoxGeometry(0.012, 0.012, 0.12), FRAME, new Vector3(0, -BUS[1] - 0.3, 0));
  }
}
