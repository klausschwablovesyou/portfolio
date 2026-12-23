import { simplexNoise } from '../../../shaders/simplex-noise.glsl';

/*
 * The gas, baked once. rgb = colour (linear; square-rooted when the buffer has only 8 bits),
 * a = how dense the star dust is at this place.
 */
export const gasFragment = /* glsl */ `
  uniform vec4 uRect; // the stretch of the sky that is baked, in view heights
  uniform vec3 uVoid;
  uniform vec3 uGas;
  uniform vec3 uWarm;
  uniform vec2 uBand;
  uniform float uBandAt;
  varying vec2 vUv;
  ${simplexNoise}

  // gain: how much of the strength each finer octave keeps; high = rough, like cloud and dust
  float fbm(vec2 p, int octaves, float gain) {
    float sum = 0.0;
    float amp = 1.0 - gain;
    for (int i = 0; i < 7; i++) {
      if (i >= octaves) break;
      sum += amp * snoise(p);
      // turned at every octave, so the lattice never lines up with itself
      p = mat2(1.62, 1.22, -1.22, 1.62) * p + vec2(13.7, 7.1);
      amp *= gain;
    }
    return sum;
  }
  // thin branching threads: the creases of a noise, finer ones growing out of the coarser
  float threads(vec2 p) {
    float sum = 0.0;
    float amp = 0.5;
    float keep = 1.0;
    for (int i = 0; i < 6; i++) {
      float crease = 1.0 - abs(snoise(p));
      crease *= crease * keep;
      sum += amp * crease;
      keep = clamp(crease * 1.8, 0.0, 1.0);
      p = mat2(1.66, 1.18, -1.18, 1.66) * p + vec2(5.3, 11.9);
      amp *= 0.62;
    }
    return sum;
  }

  void main() {
    vec2 p = uRect.xy + vUv * uRect.zw;

    // the space everything is read from is bent, and the bending is bent itself, both a little:
    // much more, and dust turns into marble
    vec2 warp = vec2(fbm(p * 0.9, 4, 0.5), fbm(p * 0.9 + vec2(4.7, 2.3), 4, 0.5));
    vec2 curl = vec2(fbm(p * 2.6 + warp + 21.0, 4, 0.5), fbm(p * 2.6 + warp + 57.0, 4, 0.5));
    vec2 q = p + warp * 0.16 + curl * 0.05;

    // Along and across the plane of the galaxy: a broad band that meanders a little. The dust
    // lies in it like smoke in a draught, so it is drawn out along the plane.
    vec2 plane = vec2(-uBand.y, uBand.x);
    float across = dot(p + warp * 0.12, uBand) - uBandAt;
    vec2 drawn = vec2(dot(q, plane) * 0.62, dot(q, uBand) * 1.25);
    float band = exp(-across * across * 5.0);
    float core = exp(-across * across * 24.0);

    // the light of stars too far to tell apart, in clouds, with a grain
    float clouds = fbm(drawn * 2.1 + 9.0, 7, 0.56) * 0.5 + 0.5;
    float grain = snoise(p * 97.0) * 0.5 + snoise(p * 61.0 + 7.0) * 0.5;
    float glow = (band * 0.3 + core * 0.75) * smoothstep(0.12, 0.95, clouds) * (1.0 + 0.3 * grain * band);
    // and wisps of glowing gas around it
    float gas = smoothstep(0.42, 1.0, fbm(q * 1.5 + 31.0, 7, 0.55) * 0.5 + 0.5) * (0.12 + 0.5 * band);

    // The dust in front: how much light it takes. Rough clouds with threads branching off them,
    // densest along a rift beside the middle; its edge is hard towards the middle and frayed outside
    float rift = across + 0.045 + curl.y * 0.05;
    float near = exp(-rift * rift * (rift > 0.0 ? 120.0 : 34.0));
    float smoke = fbm(drawn * 3.1 + curl * 0.12 + 40.0, 7, 0.6) * 0.5 + 0.5;
    float depth = smoothstep(0.3, 0.85, smoke) * near * 2.6;
    depth += smoothstep(0.55, 1.15, threads(drawn * 2.3 + 3.0)) * (0.25 * band + 0.9 * near);

    // dust reddens the light it lets through
    vec3 through = exp(-depth * vec3(0.8, 1.0, 1.2));
    float warmth = smoothstep(0.35, 0.8, fbm(q * 0.7 + 71.0, 3, 0.5) * 0.5 + 0.5 + core * 0.15);
    vec3 col = uVoid * (1.0 - 0.3 * clamp(depth * band, 0.0, 1.0));
    col += mix(uGas, uWarm, warmth * 0.8) * glow * through;
    col += uGas * gas * 0.55 * mix(vec3(1.0), through, 0.7);

    #ifdef GAS_SQRT
      col = sqrt(col);
    #endif
    gl_FragColor = vec4(col, band * mix(1.0, through.g, 0.75));
  }
`;
