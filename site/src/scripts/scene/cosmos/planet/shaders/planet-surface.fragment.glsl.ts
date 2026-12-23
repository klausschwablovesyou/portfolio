import { PLANET_BELTS } from '../planet-belts';
import { valueNoise } from './value-noise.glsl';

/*
 * The map of the gas giant (see ../planet-surface-bake.ts). Everything is computed from 3D noise
 * on the unit sphere, so the map has no seam and no pinch at the poles.
 */
export const planetSurfaceFragment = /* glsl */ `
  uniform vec3 uBelts[${PLANET_BELTS.length}]; // sine of the latitude where a belt begins, tone, warmth
  varying vec2 vUv;
  ${valueNoise}

  const float PI = 3.14159265;
  // The great storm: longitude, latitude, and half its size along both. It lies north of the
  // equator, because the near arc of the rings covers the south, and starts on the side that
  // faces the camera, so a still picture shows it too.
  const vec4 STORM = vec4(1.92, 0.4, 0.3, 0.135);

  // x = tone, y = warmth, z = how close the edge of a belt is, 0..1
  vec3 beltsAt(float y) {
    vec2 belt = uBelts[0].yz;
    float edge = 0.0;
    for (int i = 1; i < ${PLANET_BELTS.length}; i++) {
      float past = uBelts[i].x - y;
      belt = mix(belt, uBelts[i].yz, smoothstep(-0.012, 0.012, past));
      edge = max(edge, exp(-past * past * 600.0));
    }
    return vec3(belt, edge);
  }
  vec3 onSphere(float lon, float lat) {
    return vec3(cos(lat) * cos(lon), sin(lat), cos(lat) * sin(lon));
  }
  // where a point is in an oval: length 1 on its rim
  vec2 inOval(vec2 at, vec4 oval) {
    float dx = mod(at.x - oval.x + PI, 2.0 * PI) - PI;
    return vec2(dx * cos(oval.y), at.y - oval.y) / oval.zw;
  }

  void main() {
    vec2 at = vec2(vUv.x * 2.0 * PI, (vUv.y - 0.5) * PI);

    // around the storm the belts part, and inside it they are wound up into a spiral
    vec2 s = inOval(at, STORM);
    float r = length(s);
    float turn = 5.5 * exp(-r * r * 1.1);
    vec2 wound = mat2(cos(turn), sin(turn), -sin(turn), cos(turn)) * s;
    wound.y *= 1.0 - 0.6 * exp(-r * r * 0.45);
    vec2 bent = STORM.xy + wound * STORM.zw / vec2(cos(STORM.y), 1.0);
    vec3 p = onSphere(r < 4.0 ? bent.x : at.x, r < 4.0 ? mix(bent.y, at.y, smoothstep(2.0, 4.0, r)) : at.y);

    // Turbulence: the point is carried along the curl of a noise field in small steps, strongly
    // where two belts rub against each other, hardly inside them and at the poles. Straight
    // edges turn into eddies and filaments that way, not into waves.
    float calm = 1.0 - 0.75 * smoothstep(0.6, 0.95, abs(p.y));
    vec3 q = p;
    for (int i = 0; i < 9; i++) {
      float edge = beltsAt(q.y).z;
      // finer north to south than along the belts: the wind draws everything out
      vec3 slope = noise3(q * vec3(4.0, 10.0, 4.0) + 3.0).yzw * vec3(0.4, 1.0, 0.4)
        + 0.6 * noise3(q * vec3(9.0, 24.0, 9.0) + 19.0).yzw * vec3(0.4, 1.0, 0.4)
        + 0.32 * noise3(q * vec3(21.0, 50.0, 21.0) + 7.0).yzw * vec3(0.42, 1.0, 0.42);
      q = normalize(q + cross(q, slope) * 0.0125 * (0.2 + edge) * calm);
    }

    vec3 belt = beltsAt(q.y);
    float tone = belt.x;
    float warmth = belt.y;

    // fine streaks, drawn out along the latitude
    float streaks = (noise3(q * vec3(5.0, 40.0, 5.0) + 31.0).x - 0.5) + 0.6 * (noise3(q * vec3(12.0, 96.0, 12.0) + 47.0).x - 0.5);
    float mottle = noise3(q * vec3(14.0, 34.0, 14.0) + 61.0).x - 0.5;
    tone += streaks * 0.34 + mottle * 0.1;
    warmth += streaks * 0.2 + (noise3(q * 3.0 + 80.0).x - 0.5) * 0.25;
    float height = 0.25 + 0.4 * tone + mottle * 0.3 + streaks * 0.25;

    // a chain of small white storms on one latitude, unevenly spaced
    for (int i = 0; i < 7; i++) {
      float n = float(i);
      vec4 oval = vec4(0.75 + n * 0.37 + 0.11 * sin(n * 5.3), 0.76 + 0.012 * sin(n * 3.1), 0.06 + 0.012 * sin(n * 2.3), 0.034);
      float d = length(inOval(at, oval));
      float spot = exp(-d * d * d * d);
      float ring = exp(-(d - 1.35) * (d - 1.35) * 14.0);
      tone = mix(tone, 0.95, spot) - ring * 0.14;
      warmth = mix(warmth, 0.3, spot);
      height += spot * 0.3;
    }

    // the great storm: a warm oval with its spiral, in a pale collar
    float body = 1.0 - smoothstep(0.82, 1.04, r);
    float collar = exp(-(r - 1.22) * (r - 1.22) * 26.0);
    tone = mix(tone, 0.5 + streaks * 0.75 + 0.22 * sin(r * 13.0 + 2.0 * atan(s.y, s.x)), body);
    tone = mix(tone, 0.98, collar * 0.75);
    warmth = mix(warmth, 0.45, collar * 0.6);
    height += body * 0.25 * (1.0 - r * 0.5) + collar * 0.12;

    gl_FragColor = clamp(vec4(tone, warmth, height, body), 0.0, 1.0);
  }
`;
