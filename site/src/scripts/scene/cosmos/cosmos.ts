import { Group, PerspectiveCamera, Scene, type Object3D, type Texture } from 'three';
import type { Bake } from '../baking/bake';
import { BakeSequence } from '../baking/bake-sequence';
import type { FrameState } from '../frame-state';
import { wrap } from '../math';
import { CosmosUniforms } from './cosmos-uniforms';
import { COSMOS_VIEW } from './cosmos-view';
import type { Layout } from './layout';
import { Meteor } from './meteor/meteor';
import { Planet } from './planet/planet';
import { Satellite } from './satellite/satellite';
import { Sky } from './sky/sky';
import { Stars } from './stars/stars';

/** depth that scrolls at the speed of the page; everything is further away than this */
const REF = 9;
/** how far above its resting place the camera starts, in world units */
const INTRO_DROP = 9;
/** the satellite comes round again after this many view heights of its own movement */
const LAP = 1.3;

/**
 * Where things are, in the view: x and y from -1 to 1 (left to right, bottom to top), beyond
 * that outside. `size` is the radius against half the view height.
 *
 * The planet keeps to the right edge, its limb just inside the view. On the first screen it
 * rests on the band of numbers that closes that screen, sunk into it a little so its rings stay
 * clear of the year labels of the graph (wherever the layout puts that band:
 * on a low screen it starts under the fold, and so does most of the planet); by the end of
 * the page it has climbed into the upper right, above the landscape. Its height follows
 * the reading progress and not the scroll distance, so it ends in the same place on a page of
 * any length.
 */
const PLANET = { depth: 190, size: 0.18, inset: 0.055, from: -0.5, to: 0.62, above: 0.02 };

/*
 * The satellite is nearer, so it rises faster as the page scrolls, leaves at the top and comes
 * in again from below. Where the page column leaves a margin that holds it with room to spare
 * (a wide screen), it floats in the middle of that margin. Otherwise it starts beside the
 * buttons under the copy of the first screen, the one spot of the left half that is free; the
 * page says where that is (`Layout.spot`), and `at` is only the fallback.
 */
const SATELLITE = { depth: 64, size: 0.16, at: [-0.17, -0.5], margin: { y: -0.5, room: 1.5 } };

/*
 * An upright screen has no free side: the text runs the whole width. There the planet starts
 * below the view and comes up later, cut by the right edge, and the satellite is fainter and
 * keeps to the gap between the buttons and the graph, which is lower on a phone, where the copy
 * takes more of the height.
 */
const UPRIGHT = { below: 1.06, to: 0.2, x: 0.9, aspect: 0.9, satellite: [-0.66, -0.3], phone: [-0.66, -0.5], fade: 0.7 };

type CosmosOptions = {
  /** a phone-sized window */
  small: boolean;
  /** the picture goes straight to the canvas instead of through the film look */
  direct: boolean;
  /** the GPU has no float buffers to bake into */
  eightBit: boolean;
  /** the shared noise (see DetailNoise) */
  detail: Texture;
};

/**
 * The background: deep space behind the dark sections. From far to near:
 *
 *  - the sky: thin gas and star dust, almost fixed;
 *  - the stars: points at every depth, endless in all directions;
 *  - the planet: the one landmark, far away, with rings and two moons;
 *  - the satellite: nearer, on the other side of the view, turning slowly;
 *  - a shooting star now and then.
 *
 * The camera never leaves the origin: the field moves past it. Where the camera "is" in the
 * field is one 2D vector, the travel. Scrolling moves it down, so everything rises, slower the
 * further away it is: a body at depth REF would keep up with the page, one at twice that depth
 * moves half as fast. On top of that the camera floats in a slow, bounded figure, so there is
 * always some movement between the layers, but nothing ever drifts away from where it was put.
 *
 * It has to stay a background: everything is thin, dim and close to the page colour, and the
 * brightest things are small.
 */
export class Cosmos {
  public readonly scene = new Scene();
  public readonly camera = new PerspectiveCamera(COSMOS_VIEW.fov, 1, 1, 600);
  /** what has to be baked before the scene is drawn */
  public readonly bake: Bake;

  private readonly uniforms = new CosmosUniforms();
  private readonly sky: Sky;
  private readonly stars = new Stars(this.uniforms);
  private readonly planet: Planet;
  private readonly satellite: Satellite;
  private readonly meteor = new Meteor(this.uniforms);

  private aspect = 1;
  /** in CSS pixels */
  private viewHeight = 900;
  /** bodies are drawn smaller on a narrow screen, where they would fill the width */
  private fit = 1;
  /** and the camera floats less far sideways there, in step with the width */
  private reach = 1;
  /** where the satellite is while the page is at the top, as `SATELLITE.at` */
  private home = SATELLITE.at;
  /** where the planet is while the page is at the top */
  private planetFrom = PLANET.from;

  private readonly small: boolean;

  public constructor({ small, direct, eightBit, detail }: CosmosOptions) {
    this.small = small;
    this.camera.rotation.order = 'YXZ';
    // see shaders/emit.glsl.ts: light added straight to an sRGB canvas is bent back to about the same look
    this.uniforms.uGain.value.set(direct ? 0.68 : 1, direct ? 1.2 : 1);
    this.sky = new Sky(this.uniforms, direct, eightBit);
    this.planet = new Planet({ small, detail, gain: this.uniforms.uGain });
    this.satellite = new Satellite(this.uniforms, detail);
    this.bake = new BakeSequence([this.sky.bake, this.planet.bake]);

    // far to near; the planet is drawn after the stars, so its dark disc covers them
    const parts: Object3D[] = [this.stars.points, this.planet.group, this.satellite.group, this.meteor.mesh];
    const layers = parts.map((part, i) => {
      const layer = new Group();
      layer.add(part);
      this.setDrawOrder(layer, i + 1);
      return layer;
    });
    this.scene.add(this.sky.mesh, ...layers);
  }

  /**
   * screens: the scroll position in view heights;
   * progress: the scroll position as a part of the whole page, 0 at the top, 1 at the end.
   */
  public update(frame: FrameState, screens: number, progress: number): void {
    const { time, pointer } = frame;
    this.uniforms.uTime.value = time;

    // the slow float of the camera, and the pointer leaning it a little. It is kept short:
    // a near body moves about a hundred pixels either way, which the columns above allow for
    const floatX = (Math.sin(time * 0.083) * 2.2 + Math.sin(time * 0.19 + 1.3) * 0.9) * this.reach;
    const floatY = Math.sin(time * 0.097 + 0.5) * 1.1 + Math.sin(time * 0.23) * 0.5;
    // opening shot: the camera comes down from above and eases to rest, so the sky rises into place
    const drop = (1 - frame.intro) * (1 - frame.intro) * INTRO_DROP;
    const tx = floatX + pointer.x * 0.9;
    const drift = floatY + pointer.y * 0.5 + drop;
    const ty = drift - Cosmos.scrollTravel(screens);
    this.uniforms.uTravel.value.set(tx, ty);

    // a hand-held camera never points perfectly still
    const pitch = pointer.y * 0.012 + Math.sin(time * 0.31) * 0.003 + Math.sin(time * 0.73 + 1.3) * 0.0015;
    const yaw = -pointer.x * 0.02 + Math.sin(time * 0.27 + 0.6) * 0.004 + Math.sin(time * 0.61) * 0.002;
    this.camera.rotation.set(pitch, yaw, Math.sin(time * 0.19) * 0.004);
    this.sky.look(yaw, pitch);

    const upright = this.aspect < UPRIGHT.aspect;
    this.placePlanet(time, upright, progress, tx, drift);
    this.placeSatellite(time, upright, tx, ty);
    this.meteor.update(time, this.aspect, this.viewHeight);
  }

  /** viewHeight: in CSS pixels; layout: what the page says about itself */
  public resize(aspect: number, viewHeight: number, pixelRatio: number, layout: Layout): void {
    const { margin, band, spot, maxScroll } = layout;
    this.aspect = aspect;
    this.viewHeight = viewHeight;
    this.fit = Math.min(1, Math.max(0.62, aspect / 1.1));
    this.reach = Math.min(1, aspect / 1.2);
    // the width of the satellite against the width of the view
    const span = (SATELLITE.size * this.fit) / aspect;
    if (aspect < UPRIGHT.aspect) this.home = this.small ? UPRIGHT.phone : UPRIGHT.satellite;
    else this.home = margin >= span * SATELLITE.margin.room ? [margin - 1, SATELLITE.margin.y] : (spot ?? SATELLITE.at);
    this.planetFrom = Math.min(-0.3, Math.max(-1.2, band + PLANET.size * this.fit + PLANET.above));
    this.camera.aspect = aspect;
    this.camera.updateProjectionMatrix();
    // sizes given in pixels grow a little with the view, so a large screen is not all specks
    this.uniforms.uPx.value = pixelRatio * Math.min(1.4, Math.max(0.85, viewHeight / 900));
    this.sky.resize(aspect, viewHeight, pixelRatio, Cosmos.scrollTravel(maxScroll / viewHeight));
    this.stars.resize(aspect);
  }

  public dispose(): void {
    this.sky.dispose();
    this.stars.dispose();
    this.planet.dispose();
    this.satellite.dispose();
    this.meteor.dispose();
  }

  /** How far down the camera is after so many view heights scrolled, in world units. */
  private static scrollTravel(screens: number): number {
    return screens * 2 * COSMOS_VIEW.halfHeight * REF;
  }

  /** tx, drift: how far the camera has moved sideways and up, without the scroll */
  private placePlanet(time: number, upright: boolean, progress: number, tx: number, drift: number): void {
    const { planet, aspect } = this;
    const halfH = COSMOS_VIEW.halfHeight * PLANET.depth;
    const radius = PLANET.size * this.fit;
    const x = upright ? UPRIGHT.x : 1 - radius / aspect - PLANET.inset;
    const from = upright ? -UPRIGHT.below : this.planetFrom;
    const y = from + ((upright ? UPRIGHT.to : PLANET.to) - from) * progress;
    // drawn on the axis of the camera, where a sphere is round, and moved to its place from there
    planet.group.position.set(0, 0, -PLANET.depth);
    planet.group.scale.setScalar(radius * halfH);
    const { shift } = planet;
    shift.set(x - tx / (halfH * aspect), y - drift / halfH);
    // three cannot know where it ends up, so whether it is in the view is decided here
    const reach = radius * Planet.REACH;
    planet.group.visible = Math.abs(shift.x) < 1 + reach / aspect && Math.abs(shift.y) < 1 + reach;
    planet.update(time);
  }

  /** tx, ty: the travel of the camera */
  private placeSatellite(time: number, upright: boolean, tx: number, ty: number): void {
    const { satellite, home } = this;
    const halfH = COSMOS_VIEW.halfHeight * SATELLITE.depth;
    satellite.group.position.set(
      home[0] * halfH * this.aspect - tx,
      wrap(home[1] * halfH - ty, 2 * halfH * LAP),
      -SATELLITE.depth,
    );
    satellite.group.scale.setScalar(SATELLITE.size * halfH * this.fit);
    satellite.fade = upright ? UPRIGHT.fade : 1;
    satellite.update(time);
  }

  /**
   * Draw order of a part of the background. three sorts by the order of the nearest group first,
   * and every group starts that again, so all the groups of the part get the same number.
   */
  private setDrawOrder(root: Object3D, order: number): void {
    root.traverse((o) => {
      if ((o as { isGroup?: boolean }).isGroup) o.renderOrder = order;
    });
  }
}
