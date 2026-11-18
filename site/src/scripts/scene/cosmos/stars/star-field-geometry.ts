import { BufferGeometry, Color, Float32BufferAttribute } from 'three';
import { SeededRandom } from '../../seeded-random';
import { STAR_DEPTH } from './star-depth';

/**
 * The stars, in random order, so any first part of them is an even sample. A star is stored as
 * a place in a box (x and y from 0 to 1) and a depth; the vertex shader wraps it around the
 * camera. Most stars are small and dim, a few are bright with a soft halo, a handful carry thin
 * diffraction spikes, and about a third sit in loose clusters, because evenly scattered stars
 * look like noise.
 */
export class StarFieldGeometry extends BufferGeometry {
  public static readonly COUNT = 1800;
  /** the sky is the same on every visit */
  private static readonly SEED = 20031126;
  /** stars with diffraction spikes */
  private static readonly HEROES = 5;
  private static readonly CLUSTERS = 7;
  private static readonly TINTS = ['#DDEFF2', '#DDEFF2', '#DDEFF2', '#9FD8E2', '#9FD8E2', '#B9CEFF', '#FFD79A'].map(
    (hex) => new Color(hex),
  );

  public constructor() {
    super();
    const { COUNT, HEROES, CLUSTERS, TINTS } = StarFieldGeometry;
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
      position.set([x - Math.floor(x), y - Math.floor(y), depth], i * 3);

      // the first few stars are the ones with spikes: they are drawn at every aspect ratio
      const hero = i < HEROES;
      const bright = hero || rand() < 0.014;
      const size = hero ? 30 + rand() * 12 : bright ? 13 + rand() * 9 : 2.2 + 3.2 * rand() ** 3;
      const light = hero ? 1.0 + rand() * 0.5 : bright ? 0.7 + rand() * 0.5 : 0.09 + 0.75 * rand() ** 2.6;
      // size in px, light, twinkle phase, twinkle rate
      star.set([size, light, rand() * Math.PI * 2, 0.5 + rand() * 1.9], i * 4);

      // colour; 1 for a bright star, 2 for one with spikes
      const c = TINTS[Math.floor(rand() * TINTS.length)];
      tint.set([c.r, c.g, c.b, hero ? 2 : bright ? 1 : 0], i * 4);
    }

    this.setAttribute('position', new Float32BufferAttribute(position, 3));
    this.setAttribute('aStar', new Float32BufferAttribute(star, 4));
    this.setAttribute('aTint', new Float32BufferAttribute(tint, 4));
  }
}
