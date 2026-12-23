import { simplexNoise } from '../../shaders/simplex-noise.glsl';
import { LAND } from '../land';
import { landNormal } from './land-normal.glsl';

/*
 * What lies on the land, read off its baked shape. A texel is the same ground point as there.
 * Out: r = how open the point is to the sky (dark valleys and gullies, light crests), g = the
 * tone of the rock layer it is in, b = snow, a = scree: loose stones, where it is not steep.
 */
export const landCoverFragment = /* glsl */ `
  uniform sampler2D tBake;
  uniform vec4 uRect; // x and w of the first texel, width and depth of the stretch
  uniform float uAmp;
  varying vec2 vUv;
  ${simplexNoise}
  ${landNormal}

  float heightAt(vec2 uv) {
    return texture2D(tBake, uv).r * ${LAND.maxHeight}.0;
  }

  // how much of the sky the land around leaves free: the horizon is looked for in eight directions
  float openness(vec2 uv, float h) {
    float open = 0.0;
    for (int k = 0; k < 8; k++) {
      float angle = (float(k) + 0.5) * 0.7853982;
      vec2 way = vec2(cos(angle), sin(angle));
      float steepest = 0.0;
      float reach = 0.35;
      for (int i = 0; i < 6; i++) {
        steepest = max(steepest, (heightAt(uv + way * reach / uRect.zw) - h) / reach);
        reach *= 2.1;
      }
      open += 1.0 - steepest / sqrt(1.0 + steepest * steepest);
    }
    return open / 8.0;
  }

  // the rock was laid down in beds of uneven thickness, and lies a little tilted and bent
  float layerTone(vec2 p, float h) {
    float level = h + p.x * 0.07 + snoise(p * 0.03) * 1.1;
    float thick = snoise(vec2(level * 0.55, 3.0));
    float thin = snoise(vec2(level * 1.9, 17.0));
    return clamp(0.5 + thick * 0.3 + thin * 0.3, 0.0, 1.0);
  }

  void main() {
    vec2 p = uRect.xy + vUv * uRect.zw;
    vec4 baked = texture2D(tBake, vUv);
    float h = heightAt(vUv);
    vec3 n = landNormal(baked);
    float broken = snoise(p * 0.16) * 0.6 + snoise(p * 0.55 + 9.0) * 0.4;

    // snow keeps to the heights, and slides off where it is steep
    float snow = smoothstep(0.3, 0.52, h / uAmp + broken * 0.09) * smoothstep(0.46, 0.72, n.y + broken * 0.06);
    float scree = smoothstep(0.7, 0.92, n.y + broken * 0.06);
    gl_FragColor = vec4(openness(vUv, h), layerTone(p, h), snow, scree);
  }
`;
