import { LAND } from '../land';
import { horizon } from './horizon.glsl';

/*
 * The land, lit per pixel from the baked normal and shadow: the low warm sun on the slopes
 * that face it, a cool fill from the sky on all the others, a rim of light where a slope turns
 * away from the camera towards the sun, and haze that thickens with distance until the far
 * rows are the colour of the horizon.
 */
export const landFragment = /* glsl */ `
  uniform sampler2D tBake;
  uniform vec3 uRock;
  uniform vec3 uPale;
  uniform vec3 uSun;
  uniform vec3 uSkyFill;
  uniform float uNear;
  uniform float uFar;
  ${horizon}
  varying vec2 vBake;
  varying float vDist;
  varying float vU;
  varying vec3 vWorld;
  void main() {
    vec4 bake = texture2D(tBake, vBake);
    #ifdef BAKE_8BIT
      bake.gb = bake.gb * 2.0 - 1.0;
    #endif
    vec3 n = vec3(bake.g, sqrt(max(1.0 - bake.g * bake.g - bake.b * bake.b, 0.0)), bake.b);
    float shadow = bake.a;
    vec3 toEye = cameraPosition - vWorld;
    vec3 view = normalize(toEye);
    vec3 l = normalize(uSunDir);

    // rock, paler where it is high and not steep
    float high = smoothstep(0.42, 0.8, bake.r * ${LAND.maxHeight}.0 / 16.0) * smoothstep(0.55, 0.2, 1.0 - n.y);
    vec3 albedo = mix(uRock, uPale, high * 0.7);

    float ndl = dot(n, l);
    // light wraps a little past the edge before the shadow takes over
    float direct = max((ndl + 0.12) / 1.12, 0.0) * shadow;
    vec3 col = albedo * (uSun * direct * 2.6 + uSkyFill * (0.3 + 0.7 * n.y));

    // crests against the sun: slopes that turn away from the camera catch it along their edge
    float fres = pow(1.0 - max(dot(n, view), 0.0), 4.0);
    float into = pow(max(dot(-view, l), 0.0), 2.0);
    col += uSun * fres * into * shadow * 1.1;

    // aerial perspective: every ridge further away is nearer to the colour of the horizon
    vec3 hazeCol = horizonColor(-toEye);
    float haze = 1.0 - exp(-max(vDist - uNear, 0.0) * 0.019);
    col = mix(col, hazeCol, haze);
    // the far rows and the outer columns are the horizon itself
    float far = smoothstep(uFar * 0.6, uFar * 0.98, vDist);
    float side = smoothstep(0.86, 1.0, abs(vU));
    col = mix(col, hazeCol, max(far, side));

    gl_FragColor = vec4(col, 1.0);
    #include <colorspace_fragment>
  }
`;
