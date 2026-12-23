import { DataTexture, LinearFilter, LinearMipmapLinearFilter, RGFormat, UnsignedByteType } from 'three';
import { SeededRandom } from '../../seeded-random';

/**
 * The rings from the inner edge (0) to the outer one (1): r = how much ice there is, g = how
 * clean it is, from ash to cream.
 */
export class RingProfileTexture extends DataTexture {
  private static readonly WIDTH = 512;
  private static readonly SEED = 19990121;

  public constructor() {
    super(RingProfileTexture.profile(), RingProfileTexture.WIDTH, 1, RGFormat, UnsignedByteType);
    this.magFilter = LinearFilter;
    // ringlets thinner than a pixel would flicker as the planet moves
    this.minFilter = LinearMipmapLinearFilter;
    this.generateMipmaps = true;
    this.needsUpdate = true;
  }

  private static profile(): Uint8Array {
    const N = RingProfileTexture.WIDTH;
    const random = new SeededRandom(RingProfileTexture.SEED);
    // smooth random curves from a few octaves of value noise
    const lattice = Array.from({ length: 512 }, () => random.next());
    const curve = (x: number) => {
      const i = Math.floor(x);
      const f = x - i;
      const s = f * f * (3 - 2 * f);
      return lattice[i & 511] * (1 - s) + lattice[(i + 1) & 511] * s;
    };
    const step = (a: number, b: number, x: number) => {
      const k = Math.min(1, Math.max(0, (x - a) / (b - a)));
      return k * k * (3 - 2 * k);
    };
    const data = new Uint8Array(N * 2);
    for (let i = 0; i < N; i++) {
      const k = i / (N - 1);
      // broad bands, finer ringlets on them
      let d = 0.5 + 0.5 * curve(k * 7 + 3);
      d *= 0.6 + 0.4 * curve(k * 31 + 40);
      d *= 0.82 + 0.18 * curve(k * 110 + 90);
      // a faint inner ring, the bright main rings, one clear division, a shallow dip further out
      // (nothing narrower: a gap thinner than a pixel on screen breaks up into dashes)
      d *= 0.3 + 0.7 * step(0.16, 0.24, k);
      d *= 1 - 0.94 * step(0.585, 0.6, k) * (1 - step(0.645, 0.66, k));
      d *= 1 - 0.45 * step(0.8, 0.825, k) * (1 - step(0.86, 0.885, k));
      d *= 0.75 + 0.25 * (1 - step(0.66, 1, k));
      // soft edges
      d *= step(0, 0.035, k) * (1 - step(0.955, 1, k));
      data[i * 2] = Math.round(Math.min(1, d) * 255);
      // cream in the dense middle, a little darker inside, grey further out
      const clean = (0.45 + 0.55 * step(0.1, 0.34, k)) * (1 - 0.6 * step(0.62, 0.95, k)) - 0.22 * curve(k * 23 + 200);
      data[i * 2 + 1] = Math.round(Math.min(1, Math.max(0, clean)) * 255);
    }
    return data;
  }
}
