import { Color, type ColorRepresentation } from 'three';
import { mix } from '../math';
import { SCENE_LIGHT } from '../scene-light';

/** A colour of the evening: when the landscape comes into view, and at the end of the page. */
type Evening = { readonly early: Color; readonly late: Color; readonly now: { value: Color } };

/**
 * The evening over the landscape. It grows later while the contact section scrolls in: the
 * glow at the horizon sinks from amber to a deep red, and the stars come up above it. Only the
 * colours change. The sun stays where it is, because its shadows are baked into the land.
 */
export class Dusk {
  /** how fast the glow thins out upwards, away from the sun and towards it: early, then late */
  private static readonly REACH = { away: [11, 17], sunward: [5.6, 8.2] } as const;

  // The haze the land fades into is darker than the glow of the sky behind it, so every ridge,
  // the last one included, stands against the horizon as a silhouette.
  private readonly landCool = Dusk.evening('#1A3645', '#142B3B');
  private readonly landWarm = Dusk.evening('#584643', '#4A343A');
  private readonly skyCool = Dusk.evening('#24505F', '#1A3D4F');
  private readonly skyWarm = Dusk.evening('#CB8E5D', '#B05B3A');
  private readonly high = Dusk.evening('#1B4354', '#153245');
  private readonly sun = Dusk.evening(SCENE_LIGHT.sunColor, '#FFC48C');
  private readonly reachAway = { value: 0 };
  private readonly reachSunward = { value: 0 };

  /** what the mountains are lit and veiled by */
  public readonly landUniforms = {
    uHazeCool: this.landCool.now,
    uHazeWarm: this.landWarm.now,
    uSun: this.sun.now,
  };
  /** what the sky behind them is made of */
  public readonly skyUniforms = {
    uHazeCool: this.skyCool.now,
    uHazeWarm: this.skyWarm.now,
    uHigh: this.high.now,
    uSun: this.sun.now,
    uReachAway: this.reachAway,
    uReachSunward: this.reachSunward,
  };

  public constructor() {
    this.setHour(1);
  }

  /** hour: 0 = the landscape has just come into view, 1 = the end of the page. */
  public setHour(hour: number): void {
    const { REACH } = Dusk;
    for (const { early, late, now } of [this.landCool, this.landWarm, this.skyCool, this.skyWarm, this.high, this.sun]) {
      now.value.lerpColors(early, late, hour);
    }
    this.reachAway.value = mix(REACH.away[0], REACH.away[1], hour);
    this.reachSunward.value = mix(REACH.sunward[0], REACH.sunward[1], hour);
  }

  private static evening(early: ColorRepresentation, late: ColorRepresentation): Evening {
    return { early: new Color(early), late: new Color(late), now: { value: new Color(early) } };
  }
}
