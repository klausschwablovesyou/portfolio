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

  // shape before scaling: 0..~1.3; the cheap version skips the fine detail (for shadow rays)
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
      h += snoise(p * 0.45 + 3.0) * 0.012;
    }
    return h;
  }
  // a low valley along the centre line, mountains at the sides
  float heightAt(vec2 p, bool detailed) {
    return shapeAt(p, detailed) * uAmp * mix(0.12, 1.0, smoothstep(2.0, 40.0, abs(p.x)));
  }

  void main() {
    vec2 p = uRect.xy + vUv * uRect.zw;
    const float e = 0.14;
    float h = heightAt(p, true);
    float hx = heightAt(p + vec2(e, 0.0), true);
    float hw = heightAt(p + vec2(0.0, e), true);
    // w grows away from the camera, world z shrinks: that axis is flipped
    vec3 n = normalize(vec3(-(hx - h), e, hw - h));

    // a soft shadow: march from the point towards the sun through the cheap heightfield
    vec3 step3 = vec3(uSunDir.x, uSunDir.y, -uSunDir.z); // in (x, height, w)
    vec3 at = vec3(p.x, h + 0.06, p.y);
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
