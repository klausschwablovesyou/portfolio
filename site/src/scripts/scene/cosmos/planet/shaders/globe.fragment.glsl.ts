import { valueNoise } from './value-noise.glsl';

export const globeFragment = /* glsl */ `
  uniform vec3 uLight; // towards the sun, view space
  uniform vec3 uLightFrame; // the same, in the frame of the rings
  uniform vec3 uSun;
  uniform vec3 uFill;
  uniform vec3 uDeep;
  uniform vec3 uPale;
  uniform vec3 uWarm;
  uniform vec3 uAir;
  uniform sampler2D tRing;
  uniform vec2 uRing;
  varying vec3 vN;
  varying vec3 vV;
  varying vec3 vFrame;
  varying vec3 vBody;
  ${valueNoise}
  void main() {
    vec3 n = normalize(vN);
    vec3 v = normalize(vV);

    // bands along the latitudes, bent by a little turbulence
    float turb = (noise3(vBody * 3.1) - 0.5) * 0.16 + (noise3(vBody * 8.0 + 4.0) - 0.5) * 0.05;
    float lat = vBody.y + turb;
    float wide = 0.5 + 0.5 * sin(lat * 15.0 + sin(lat * 6.0) * 1.4);
    float fine = 0.5 + 0.5 * sin(lat * 46.0 + 1.3);
    float tone = mix(wide, fine, 0.22);
    vec3 albedo = mix(uDeep, uPale, tone);
    albedo = mix(albedo, uWarm, smoothstep(0.6, 0.95, wide) * (1.0 - abs(vBody.y)) * 0.3);

    float ndl = dot(n, uLight);
    float mu = max(dot(n, v), 0.0);
    // a soft terminator, and the day side a little darker towards its own limb
    float day = smoothstep(-0.14, 0.34, ndl);
    vec3 col = albedo * uSun * day * (0.25 + 0.75 * pow(max(ndl, 0.0), 0.7));

    // the rings' shadow: from this point towards the sun, does the ray cross the ring plane?
    if (uLightFrame.y * vFrame.y < 0.0) {
      float t = -vFrame.y / uLightFrame.y;
      float r = length((vFrame + uLightFrame * t).xz);
      float k = (r - uRing.x) / (uRing.y - uRing.x);
      if (k > 0.0 && k < 1.0) col *= 1.0 - 0.7 * texture2D(tRing, vec2(k, 0.5)).r;
    }

    // night side: almost the sky, with a trace of the bands in the sky's own light
    col += albedo * uFill * 0.05 * (0.4 + 0.6 * mu);

    // air: a thin bright line along the lit limb, reaching a little past the terminator,
    // and a hair of it all the way round
    float limb = pow(1.0 - mu, 2.6);
    float reach = smoothstep(-0.6, 0.25, ndl);
    col += uAir * limb * (0.03 + 0.4 * reach * reach);

    // the silhouette is smoothed here, by fading the last pixel of the limb: the multisampling
    // of the picture is too coarse for an edge this dark against rings this bright
    gl_FragColor = vec4(col, clamp(mu / max(fwidth(mu) * 1.5, 1e-4), 0.0, 1.0));
    #include <colorspace_fragment>
  }
`;
