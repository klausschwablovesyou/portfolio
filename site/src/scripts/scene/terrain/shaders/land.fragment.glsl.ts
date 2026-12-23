import { LAND } from '../land';
import { horizon } from './horizon.glsl';
import { landNormal } from './land-normal.glsl';

/*
 * The land, lit per pixel from what is baked: the low warm sun on the slopes that face it, a
 * cool fill from as much of the sky as the point can see, most of it from the front left, so
 * the slopes in shadow keep their shape, a rim of light where a slope turns away from the
 * camera towards the sun. Near the camera the shared noise gives rock and scree
 * their grain. Then the air: haze that thickens with distance until the far rows are the
 * colour of the horizon, and mist that lies in the valleys, so the ridges stand in layers.
 */
export const landFragment = /* glsl */ `
  uniform sampler2D tBake;
  uniform sampler2D tCover;
  uniform sampler2D tDetail;
  uniform vec3 uRock;
  uniform vec3 uScree;
  uniform vec3 uSnow;
  uniform vec3 uSun;
  uniform vec3 uSkyFill;
  uniform vec3 uFillDir;
  uniform float uNear;
  uniform float uFar;
  ${horizon}
  ${landNormal}
  varying vec2 vBake;
  varying vec2 vGround;
  varying float vDist;
  varying float vU;
  varying vec3 vWorld;

  // How much mist there is between two points. It thins evenly with height, so the sum along
  // the way has a closed form: the density at the start, times the mean of an exponential.
  float mistBetween(vec3 from, vec3 to) {
    const float density = 0.085;
    const float thinning = 0.62;
    float drop = thinning * (to.y - from.y);
    float mean = abs(drop) < 0.01 ? 1.0 : (1.0 - exp(-drop)) / drop;
    return density * exp(-thinning * from.y) * mean * distance(from, to);
  }

  void main() {
    vec4 baked = texture2D(tBake, vBake);
    vec4 cover = texture2D(tCover, vBake);
    vec3 n = landNormal(baked);
    float shadow = baked.a;
    float open = cover.r;
    float scree = cover.a;
    vec3 toEye = cameraPosition - vWorld;
    vec3 view = normalize(toEye);
    vec3 l = normalize(uSunDir);

    // The grain of the ground at two scales. Seen this flat, a round spot becomes a streak: drawn
    // out along the view it looks like a stone again. The height is added for the steep slopes.
    vec2 ground = vec2(vGround.x, vGround.y * 0.38 + vWorld.y * 0.9);
    vec4 coarse = texture2D(tDetail, ground * 0.3);
    vec4 fine = texture2D(tDetail, ground.yx * 1.7 + 0.3);
    float near = 1.0 - smoothstep(8.0, 40.0, vDist);
    vec2 tilt = (coarse.rg - 0.5) * 1.1 + (fine.gr - 0.5) * 0.9;
    n = normalize(n + vec3(-tilt.x, 0.0, tilt.y) * near * mix(1.0, 0.6, scree));

    // beds of rock on the steep flanks, scree below them, snow on what is high and gentle
    vec3 rock = uRock * (0.6 + 0.8 * cover.g) * (0.6 + 0.8 * mix(0.5, coarse.a, near));
    vec3 loose = uScree * (0.4 + 1.2 * mix(0.5, coarse.b * 0.5 + fine.a * 0.5, near));
    vec3 albedo = mix(rock, loose, scree);
    float snow = smoothstep(0.3, 0.7, cover.b + (coarse.b - 0.5) * 0.5);
    albedo = mix(albedo, uSnow, snow);

    float ndl = dot(n, l);
    // light wraps a little past the edge before the shadow takes over
    float direct = max((ndl + 0.12) / 1.12, 0.0) * shadow;
    float fill = open * (0.1 + 0.25 * n.y + 2.2 * max(dot(n, uFillDir), 0.0));
    vec3 col = albedo * (uSun * direct * 2.6 + uSkyFill * fill);

    // crests against the sun: slopes that turn away from the camera catch it along their edge
    float fres = pow(1.0 - max(dot(n, view), 0.0), 4.0);
    float into = pow(max(dot(-view, l), 0.0), 2.0);
    col += uSun * fres * into * shadow * open * 1.1;

    // aerial perspective: every ridge further away is nearer to the colour of the horizon
    vec3 hazeCol = horizonColor(-toEye);
    float haze = 1.0 - exp(-max(vDist - uNear, 0.0) * 0.0125);
    col = mix(col, hazeCol, haze);
    // the mist is lit by the glow behind it, so it is a little brighter than the haze
    float mist = 1.0 - exp(-mistBetween(cameraPosition, vWorld));
    col = mix(col, hazeCol * 1.25, mist * 0.85);
    // the far rows and the outer columns are the horizon itself
    float far = smoothstep(uFar * 0.6, uFar * 0.98, vDist);
    float side = smoothstep(0.86, 1.0, abs(vU));
    col = mix(col, hazeCol, max(far, side));

    gl_FragColor = vec4(col, 1.0);
    #include <colorspace_fragment>
  }
`;
