import { simplexNoise } from '../../../shaders/simplex-noise.glsl';

/*
 * The gas, into the small buffer. rgb = colour (linear; square-rooted when the buffer has only
 * 8 bits), a = how dense the star dust is at this place.
 */
export const gasFragment = /* glsl */ `
  uniform vec3 uVoid;
  uniform vec3 uGas;
  uniform vec3 uWarm;
  uniform vec2 uTravel;
  uniform vec2 uLook;
  uniform vec2 uBand;
  uniform float uBandAt;
  uniform float uPerDepth;
  uniform float uAspect;
  uniform float uTime;
  varying vec2 vUv;
  ${simplexNoise}

  float fbm(vec2 p) {
    float sum = 0.0;
    float amp = 0.5;
    for (int i = 0; i < 5; i++) {
      sum += amp * snoise(p);
      p = p * 2.03 + vec2(13.7, 7.1);
      amp *= 0.5;
    }
    return sum;
  }

  void main() {
    // sky position in view heights; the travel of the camera moves it a little, a turn moves it all
    vec2 p = (vUv - 0.5) * vec2(uAspect, 1.0) + uTravel * uPerDepth + uLook;
    float t = uTime * 0.008;

    // two slow fields bend the space the gas is read from, so it streams instead of billowing
    vec2 warp = vec2(fbm(p * 0.8 + vec2(0.0, t)), fbm(p * 0.8 + vec2(4.7, 2.3 - t)));
    vec2 q = p + warp * 0.55;

    // the gas gathers in a broad band across the sky, which meanders a little itself
    float across = dot(p + warp * 0.2, uBand) - uBandAt;
    float band = exp(-across * across * 3.6);

    float body = fbm(q * 1.1 + 9.0) * 0.5 + 0.5;
    float cloud = smoothstep(0.36, 0.86, body);
    // filaments: the ridges of two finer fields, where there is cloud at all
    float ridge = 1.0 - abs(snoise(q * 2.4 + 3.0));
    float fine = 1.0 - abs(snoise(q * 5.3 + warp * 2.0 + 17.0));
    float strand = ridge * ridge * ridge * (0.6 + 0.4 * fine * fine);
    float density = clamp(cloud * (0.3 + 0.9 * strand) * (0.14 + 0.86 * band), 0.0, 1.0);

    // lanes of dark dust in the band, a touch darker than the page
    float lane = smoothstep(0.52, 0.2, body) * band * (0.55 + 0.45 * fine);

    vec3 col = uVoid * (1.0 - 0.32 * lane);
    col = mix(col, uGas, density);
    float warm = smoothstep(0.5, 0.9, fbm(q * 0.55 + 31.0) * 0.5 + 0.5);
    col = mix(col, uWarm, warm * density * 0.5);

    #ifdef GAS_SQRT
      col = sqrt(col);
    #endif
    gl_FragColor = vec4(col, band * (1.0 - 0.6 * lane));
  }
`;
