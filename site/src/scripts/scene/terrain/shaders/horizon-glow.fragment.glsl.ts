import { horizon } from './horizon.glsl';

export const horizonGlowFragment = /* glsl */ `
  uniform sampler2D tDetail;
  uniform vec3 uSun;
  uniform vec3 uHigh; // the glow where it is about to end
  uniform float uReachAway;
  uniform float uReachSunward;
  uniform float uTime;
  ${horizon}
  varying vec3 vWorld;

  // thin clouds in long streaks, low over the horizon. r = how much of the sky they cover,
  // g = how much of that is their underside, which the sun below them lights
  vec2 clouds(vec3 dir, float up) {
    // across: about one tile of noise for the width of the view; up: flat, a tile is a hand high
    vec2 at = vec2(atan(dir.x, -dir.z) * 0.62, up * 5.5);
    float drift = uTime * 0.00035;
    vec4 broad = texture2D(tDetail, at + vec2(0.17 + drift, 0.06));
    vec4 fine = texture2D(tDetail, at * vec2(2.3, 3.1) + vec2(0.4 + drift * 1.7, broad.b * 0.35));
    float body = broad.b * 0.72 + fine.b * 0.36;
    float band = smoothstep(0.012, 0.05, up) * smoothstep(0.2, 0.1, up);
    float cover = smoothstep(0.56, 0.8, body) * band;
    // where the cloud grows denser upwards, one looks at its lower edge
    return vec2(cover, clamp(broad.g * 1.9 - 0.55 + (fine.g - 0.5) * 0.5, 0.0, 1.0));
  }

  void main() {
    vec3 dir = normalize(vWorld - cameraPosition);
    float up = max(dir.y, 0.0); // sine of the height above the horizon
    float s = sunward(dir);
    vec3 glow = horizonColor(dir);
    vec3 col = mix(glow, uHigh, smoothstep(0.0, 0.16, up));
    // the glow reaches higher towards the sun
    float alpha = exp(-up * mix(uReachAway, uReachSunward, s));

    // the sun itself, when it is inside the view: a small clean disc in a soft halo
    float c = max(dot(dir, normalize(uSunDir)), 0.0);
    float halo = pow(c, 90.0) * 0.5 + pow(c, 900.0) * 0.7;
    float disc = smoothstep(0.99972, 0.99986, c);
    col += uSun * (halo + disc * 3.0);
    alpha = max(alpha, clamp(halo * 1.5 + disc, 0.0, 1.0));

    // the light on the clouds comes further round than the glow: they stand high above the land
    vec2 cloud = clouds(dir, up);
    float reached = pow(max(dot(normalize(dir.xz), normalize(uSunDir.xz)), 0.0), 2.0);
    vec3 lit = mix(uHazeCool * 1.1, uHazeWarm * 1.15 + uSun * halo * 0.5, reached);
    vec3 cloudCol = mix(uHigh * 0.75, lit, 0.2 + 0.8 * cloud.g);
    float cover = cloud.r * 0.72;
    col = mix(col, cloudCol, cover);
    alpha = cover + alpha * (1.0 - cover);

    gl_FragColor = vec4(col, alpha);
    #include <colorspace_fragment>
  }
`;
