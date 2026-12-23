import { BufferGeometry, Float32BufferAttribute } from 'three';
import { SeededRandom } from '../../seeded-random';
import { starColour } from './star-colour';
import { STAR_DEPTH } from './star-depth';

/**
 * The stars, in random order, so any first part of them is an even sample. A star is stored as
 * a place in a box (x and y from 0 to 1) and a depth; the vertex shader wraps it around the
 * camera. Their brightness follows a power law, as in the real sky: very many are faint, very
 * few are bright. The bright ones have a faint halo, two carry thin diffraction spikes, and about
 * a third of all sit in loose clusters, because evenly scattered stars look like noise.
 */
export class StarFieldGeometry extends BufferGeometry {
  public static readonly COUNT = 1800;
  /** the sky is the same on every visit */
  private static readonly SEED = 20031126;
  /**
   * The stars with diffraction spikes: x and y in the wrap box, depth. On a wide screen they start
   * above the graph and at the right edge, clear of the copy; far away, so they hardly move.
   */
  private static readonly HEROES = [
    [0.585, 0.8, 120],
    [0.85, 0.47, 140],
  ];
  private static readonly CLUSTERS = 7;
  /** The brightness: FAINTEST for the last star, growing towards the first by this power, up to BRIGHTEST. */
  private static readonly LIGHT = { faintest: 0.13, power: 0.6, brightest: 1.9 };
  /** from this brightness on a star has a halo */
  private static readonly HALO_FROM = 1.3;
  /** the coolest and the hottest star, in kelvin */
  private static readonly KELVIN = [3000, 12000];

  public constructor() {
    super();
    const { COUNT, HEROES, CLUSTERS, LIGHT, HALO_FROM, KELVIN } = StarFieldGeometry;
    const { near, far } = STAR_DEPTH;
    const random = new SeededRandom(StarFieldGeometry.SEED);
    const rand = () => random.next();
    // more stars far than near, as in a real volume, but not as steeply: the near ones carry the depth
    const depthAt = (u: number) => Math.pow(near ** 2.2 + u * (far ** 2.2 - near ** 2.2), 1 / 2.2);

    const clusters = Array.from({ length: CLUSTERS }, () => ({
      x: rand(),
      y: rand(),
      depth: depthAt(rand()),
      spread: 0.03 + rand() * 0.05,
    }));

    const position = new Float32Array(COUNT * 3);
    const star = new Float32Array(COUNT * 4);
    const tint = new Float32Array(COUNT * 4);
    for (let i = 0; i < COUNT; i++) {
      let x = rand();
      let y = rand();
      let depth = depthAt(rand());
      if (rand() < 0.3) {
        const c = clusters[Math.floor(rand() * clusters.length)];
        x = c.x + random.gauss() * c.spread;
        y = c.y + random.gauss() * c.spread;
        depth = Math.min(far, Math.max(near, c.depth * (1 + random.gauss() * 0.07)));
      }
      // the first stars are the ones with spikes: they are drawn at every aspect ratio
      const hero = i < HEROES.length;
      if (hero) [x, y, depth] = HEROES[i];
      position.set([x - Math.floor(x), y - Math.floor(y), depth], i * 3);

      const light = hero ? LIGHT.brightest : Math.min(LIGHT.brightest, LIGHT.faintest * Math.pow(1 - rand(), -LIGHT.power));
      const bright = light > HALO_FROM;
      // a star is a point: only the halo of the bright ones takes room
      const size = hero ? 38 : bright ? 11 + 6 * light : 2.3 + 1.5 * light;
      // size in px, light, twinkle phase, twinkle rate
      star.set([size, light, rand() * Math.PI * 2, 0.5 + rand() * 1.9], i * 4);

      // colour; 1 for a bright star, 2 for one with spikes. Hot stars are fewer than cool ones,
      // but seen from further away, so white and blue lead in the end
      const c = starColour(KELVIN[0] + (KELVIN[1] - KELVIN[0]) * Math.pow(rand(), 0.8));
      tint.set([c.r, c.g, c.b, hero ? 2 : bright ? 1 : 0], i * 4);
    }

    this.setAttribute('position', new Float32BufferAttribute(position, 3));
    this.setAttribute('aStar', new Float32BufferAttribute(star, 4));
    this.setAttribute('aTint', new Float32BufferAttribute(tint, 4));
  }
}
