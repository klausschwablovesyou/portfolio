import { simplexNoise } from '../../shaders/simplex-noise.glsl';
import { LAND } from '../land';

/*
 * The bake. A texel is a ground point p = (x across, w along the way of the camera).
 * Out: r = height / MAX_HEIGHT, g and b = the x and z of the surface normal (y follows from
 * them), a = how much of the sun reaches the point.
 */
export const landBakeFragment = /* glsl */ `
  uniform vec4 uRect; // x and w of the first texel, width and depth of the stretch
  uniform vec3 uSunDir;
  uniform float uAmp;
  varying vec2 vUv;
  ${simplexNoise}

  // the large shape before scaling, 0..~1.3; detailed: with finer ridges on it
  float shapeAt(vec2 p, bool detailed) {
    float hills = snoise(p * 0.024) * 0.5 + 0.5;
    // a slow domain warp, so the crests wander and bend instead of running in even bands
    float w = snoise(p * 0.011 + 5.0);
    vec2 q = p + vec2(w * 11.0, -w * 7.0);
    float ridge = 1.0 - abs(snoise(q * 0.036 + 11.0));
    ridge *= ridge;
    // big crests where the hills are high, faint ones in the lowlands: uneven heights along the skyline
    ridge *= mix(0.25, 1.0, smoothstep(0.2, 0.8, hills));
    float h = hills * 0.55 + ridge * 0.72;
    if (detailed) {
      // finer ridges on the shoulders of the large ones, then a little roughness
      float r2 = 1.0 - abs(snoise(q * 0.09 + 71.0));
      h += (r2 * r2 - 0.5) * 0.12 * ridge;
      float r3 = 1.0 - abs(snoise(q * 0.21 + 37.0));
      h += (r3 * r3 - 0.5) * 0.045 * (0.3 + ridge);
      float r4 = 1.0 - abs(snoise(q * 0.47 + 19.0));
      h += (r4 * r4 - 0.5) * 0.02 * (0.2 + ridge);
      h += snoise(p * 0.45 + 3.0) * 0.012;
    }
    return h;
  }
  // a low valley along the centre line, mountains at the sides
  float heightAt(vec2 p, bool detailed) {
    return shapeAt(p, detailed) * uAmp * mix(0.12, 1.0, smoothstep(2.0, 40.0, abs(p.x)));
  }

  vec2 random2(vec2 cell) {
    vec3 q = fract(vec3(cell.xyx) * vec3(0.1031, 0.1030, 0.0973));
    q += dot(q, q.yzx + 33.33);
    return fract((q.xx + q.yz) * q.zy);
  }
  // Gullies that run down a slope: stripes along it, set anew around the middle of every cell
  // and blended, so they fork and join. side: points across the slope, its length is how many
  // stripes there are to a cell; none where the ground is level. x = height, -1..1, yz = its slope
  vec3 stripes(vec2 p, vec2 side) {
    vec2 cell = floor(p);
    vec2 f = p - cell;
    vec3 sum = vec3(0.0);
    float weight = 0.0;
    for (int j = -1; j <= 2; j++) {
      for (int i = -1; i <= 2; i++) {
        vec2 o = vec2(float(i), float(j));
        vec2 d = f - o - random2(cell + o) * 0.5;
        float w = exp(-3.0 * dot(d, d));
        float phase = dot(d, side) * 6.2831853;
        sum += w * vec3(cos(phase), -sin(phase) * 6.2831853 * side);
        weight += w;
      }
    }
    return sum / weight;
  }
  // what water has carried away: nothing where it is level, more the steeper it is
  float carved(vec2 p) {
    // measured from side to side over some distance: on a crest the two sides cancel, so the
    // gullies begin below it and do not cut it into teeth
    const float e = 1.7;
    vec2 slope = vec2(
      heightAt(p + vec2(e, 0.0), false) - heightAt(p - vec2(e, 0.0), false),
      heightAt(p + vec2(0.0, e), false) - heightAt(p - vec2(0.0, e), false)
    ) / (2.0 * e);
    float lost = 0.0;
    // uneven, or every crest gets the same teeth
    float depth = 0.36 * smoothstep(-0.7, 0.9, snoise(p * 0.07 + 23.0)) + 0.08;
    float scale = 1.0 / 5.5;
    for (int i = 0; i < 4; i++) {
      vec3 s = stripes(p * scale, vec2(slope.y, -slope.x) * 0.9);
      lost += depth * (1.0 - s.x);
      // the smaller gullies run down the sides of the larger ones
      slope += depth * scale * s.yz * 0.7;
      depth *= 0.48;
      scale *= 2.0;
    }
    return lost;
  }
  float groundAt(vec2 p) {
    return max(heightAt(p, true) - carved(p), 0.0);
  }

  void main() {
    vec2 p = uRect.xy + vUv * uRect.zw;
    const float e = 0.14;
    float h = groundAt(p);
    float hx = groundAt(p + vec2(e, 0.0));
    float hw = groundAt(p + vec2(0.0, e));
    // w grows away from the camera, world z shrinks: that axis is flipped
    vec3 n = normalize(vec3(-(hx - h), e, hw - h));

    // a soft shadow: march from the point towards the sun through the large shape. It starts on
    // that shape too: what is carved out of it lies below, and would be in its shadow everywhere
    vec3 step3 = vec3(uSunDir.x, uSunDir.y, -uSunDir.z); // in (x, height, w)
    vec3 at = vec3(p.x, max(h, heightAt(p, false)) + 0.06, p.y);
    float lit = 1.0;
    float t = 0.4;
    for (int i = 0; i < 44; i++) {
      vec3 q = at + step3 * t;
      float d = q.y - heightAt(q.xz, false);
      lit = min(lit, 9.0 * d / t);
      if (lit < 0.0 || q.y > uAmp * 1.35) break;
      t += clamp(t * 0.2, 0.35, 5.0);
    }
    gl_FragColor = vec4(h / ${LAND.maxHeight}.0, n.x, n.z, smoothstep(0.0, 1.0, lit));
    #ifdef BAKE_8BIT
      gl_FragColor.gb = gl_FragColor.gb * 0.5 + 0.5;
    #endif
  }
`;
