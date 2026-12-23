/*
 * The shared tile of noise (see ../detail-noise.ts). It tiles because the lattice wraps: the
 * cells are counted modulo the period, and the period doubles with every octave.
 */
export const detailNoiseFragment = /* glsl */ `
  varying vec2 vUv;

  // a random direction for every corner of the lattice
  vec2 corner(vec2 cell, float period, float seed) {
    vec3 q = fract(vec3(mod(cell, period).xyx + seed) * vec3(0.1031, 0.1030, 0.0973));
    q += dot(q, q.yzx + 33.33);
    float angle = fract((q.x + q.y) * q.z) * 6.2831853;
    return vec2(cos(angle), sin(angle));
  }
  // gradient noise that repeats after 'period' cells, about -0.7 to 0.7
  float periodic(vec2 p, float period, float seed) {
    vec2 i = floor(p);
    vec2 f = p - i;
    vec2 s = f * f * f * (f * (f * 6.0 - 15.0) + 10.0);
    float a = dot(corner(i, period, seed), f);
    float b = dot(corner(i + vec2(1.0, 0.0), period, seed), f - vec2(1.0, 0.0));
    float c = dot(corner(i + vec2(0.0, 1.0), period, seed), f - vec2(0.0, 1.0));
    float d = dot(corner(i + vec2(1.0, 1.0), period, seed), f - vec2(1.0, 1.0));
    return mix(mix(a, b, s.x), mix(c, d, s.x), s.y);
  }
  float soft(vec2 uv) {
    float sum = 0.0;
    float amp = 0.5;
    float period = 4.0;
    for (int i = 0; i < 5; i++) {
      sum += amp * periodic(uv * period, period, float(i) * 17.0);
      amp *= 0.5;
      period *= 2.0;
    }
    return sum;
  }
  float ridged(vec2 uv) {
    float sum = 0.0;
    float amp = 0.5;
    float period = 4.0;
    for (int i = 0; i < 4; i++) {
      float ridge = 1.0 - min(abs(periodic(uv * period, period, 101.0 + float(i) * 23.0)) * 2.2, 1.0);
      sum += amp * ridge * ridge;
      amp *= 0.5;
      period *= 2.0;
    }
    return sum / 0.9375;
  }

  void main() {
    const float e = 1.0 / 256.0;
    float n = soft(vUv);
    vec2 slope = vec2(soft(vUv + vec2(e, 0.0)) - n, soft(vUv + vec2(0.0, e)) - n) / e;
    // the steepest slopes of the noise are about 9 per tile: that fills the range of the channel
    gl_FragColor = vec4(0.5 + 0.5 * clamp(slope / 9.0, -1.0, 1.0), clamp(0.5 + n * 1.1, 0.0, 1.0), ridged(vUv));
  }
`;
