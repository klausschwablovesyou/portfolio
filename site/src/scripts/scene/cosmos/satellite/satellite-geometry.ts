import { BoxGeometry, BufferGeometry, CylinderGeometry, Euler, LatheGeometry, Matrix4, Quaternion, Vector2, Vector3 } from 'three';
import { ModelBuilder } from './model-builder';

/**
 * A satellite as a small solid model: a body wrapped in dark foil, two solar wings with a cell
 * grid, a dish on a short neck that looks off to one side, and a mast.
 *
 * Its own frame: y is the axis through the dish and the mast, the wings reach out along x.
 * Built with a radius of 1 (the tips of the wings) around the origin, all of it one mesh.
 */
export class SatelliteGeometry extends BufferGeometry {
  /** half the size of the body: x, y, z */
  private static readonly BUS = [0.17, 0.23, 0.17];
  /** a wing: from where to where along x, half its width, and how far it is pitched round the boom */
  private static readonly WING = { from: 0.36, to: 1, half: 0.2, pitch: 0.5 };
  /** the dish: radius of the rim, how deep it is, and how far above the body it starts */
  private static readonly DISH = { radius: 0.3, deep: 0.11, neck: 0.07 };
  private static readonly MAST = 0.44;

  /* what a part is made of; the shader tells them apart */
  private static readonly FOIL = 0;
  private static readonly CELLS = 1;
  private static readonly FRAME = 2;
  private static readonly WHITE = 3;

  /** the end of the mast, where the beacon sits: y in the satellite's own frame */
  public static readonly MAST_END = -SatelliteGeometry.BUS[1] - SatelliteGeometry.MAST;

  public constructor() {
    super();
    const model = new ModelBuilder();
    this.addBody(model);
    this.addWings(model);
    this.addDish(model);
    this.addMast(model);
    model.fill(this);
  }

  private addBody(model: ModelBuilder): void {
    const { BUS, FOIL } = SatelliteGeometry;
    model.add(new BoxGeometry(BUS[0] * 2, BUS[1] * 2, BUS[2] * 2), FOIL, new Vector3(0, 0, 0));
  }

  /** a boom and a panel on each side; both panels are pitched the same way, as panels that follow the sun would be */
  private addWings(model: ModelBuilder): void {
    const { BUS, WING, FRAME, CELLS } = SatelliteGeometry;
    for (const side of [-1, 1]) {
      const boom = WING.from - BUS[0];
      model.add(new BoxGeometry(boom, 0.024, 0.024), FRAME, new Vector3(side * (BUS[0] + boom / 2), 0, 0));
      model.add(
        new BoxGeometry(WING.to - WING.from, 0.014, WING.half * 2),
        CELLS,
        new Vector3((side * (WING.from + WING.to)) / 2, 0, 0),
        new Euler(WING.pitch, 0, 0),
      );
    }
  }

  /**
   * A shallow paraboloid on a short neck, the feed held at its focus by three struts. It leans
   * away from the axis, as if it looked at something.
   */
  private addDish(model: ModelBuilder): void {
    const { BUS, DISH, FRAME, WHITE } = SatelliteGeometry;
    const { radius, deep, neck } = DISH;
    const v = (x: number, y: number, z: number) => new Vector3(x, y, z);
    const k = deep / (radius * radius);
    const lean = new Matrix4().compose(
      v(0, BUS[1] + neck, 0),
      new Quaternion().setFromEuler(new Euler(0.2, 0, -0.42)),
      v(1, 1, 1),
    );
    const curve = Array.from({ length: 9 }, (_, i) => {
      const r = (radius * i) / 8;
      return new Vector2(r, k * r * r);
    });
    model.add(new LatheGeometry(curve, 40), WHITE, v(0, 0, 0), new Euler(), lean);
    const focus = 1 / (4 * k);
    model.add(new BoxGeometry(0.04, 0.04, 0.04), FRAME, v(0, focus, 0), new Euler(), lean);
    const up = v(0, 1, 0);
    for (let i = 0; i < 3; i++) {
      const a = (i / 3) * Math.PI * 2 + 0.5;
      const from = v(Math.cos(a) * radius, deep, Math.sin(a) * radius);
      const along = v(0, focus, 0).sub(from);
      const length = along.length();
      const turn = new Euler().setFromQuaternion(new Quaternion().setFromUnitVectors(up, along.normalize()));
      model.add(new CylinderGeometry(0.007, 0.007, length, 5), FRAME, from.addScaledVector(along, length / 2), turn, lean);
    }
    model.add(new CylinderGeometry(0.022, 0.022, neck, 8), FRAME, v(0, BUS[1] + neck / 2, 0));
  }

  /** down from the body, with two short cross pieces */
  private addMast(model: ModelBuilder): void {
    const { BUS, MAST, FRAME } = SatelliteGeometry;
    model.add(new CylinderGeometry(0.012, 0.012, MAST, 6), FRAME, new Vector3(0, -BUS[1] - MAST / 2, 0));
    model.add(new BoxGeometry(0.18, 0.012, 0.012), FRAME, new Vector3(0, -BUS[1] - 0.2, 0));
    model.add(new BoxGeometry(0.012, 0.012, 0.12), FRAME, new Vector3(0, -BUS[1] - 0.3, 0));
  }
}
