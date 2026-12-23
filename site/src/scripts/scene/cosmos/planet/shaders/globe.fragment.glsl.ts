export const globeFragment = /* glsl */ `
  uniform vec3 uLight; // towards the sun, view space
  uniform vec3 uLightFrame; // the same, in the frame of the rings
  uniform vec3 uSun;
  uniform vec3 uFill;
  uniform vec3 uDeep;
  uniform vec3 uPale;
  uniform vec3 uRust;
  uniform vec3 uSand;
  uniform vec3 uStorm;
  uniform vec3 uAir;
  uniform sampler2D tSurface;
  uniform sampler2D tRing;
  uniform vec2 uRing;
  uniform float uSpin; // how far the globe has turned, in turns
  uniform float uDrift; // the way through one cycle of the winds, 0..1
  varying vec3 vN;
  varying vec3 vV;
  varying vec3 vFrame;

  const float PI = 3.14159265;

  // how much light the rings let through on the way from the sun to this point; the further away
  // they are, the softer their shadow
  float throughRings(vec3 at) {
    if (uLightFrame.y * at.y >= 0.0) return 1.0;
    float t = -at.y / uLightFrame.y;
    float k = (length((at + uLightFrame * t).xz) - uRing.x) / (uRing.y - uRing.x);
    float spread = 0.012 + 0.035 * t;
    float dust = 0.0;
    for (int i = -1; i <= 1; i++) {
      float at1 = k + float(i) * spread;
      dust += texture2D(tRing, vec2(at1, 0.5)).r * step(0.0, at1) * step(at1, 1.0);
    }
    return 1.0 - 0.26 * dust;
  }

  void main() {
    vec3 n = normalize(vN);
    vec3 v = normalize(vV);
    vec3 at = normalize(vFrame);
    float ndl = dot(n, uLight);
    float mu = max(dot(n, v), 0.0);

    // Longitude jumps from 1 to 0 somewhere, and there the choice of the mipmap would draw a
    // line: of two ways to count it, take the one that does not jump here
    float lon = atan(at.z, at.x) / (2.0 * PI) + uSpin;
    float a = fract(lon);
    float b = fract(lon + 0.5) - 0.5;
    vec2 uv = vec2(fwidth(a) <= fwidth(b) + 1e-4 ? a : b, asin(clamp(at.y, -1.0, 1.0)) / PI + 0.5);

    // Neighbouring belts drift in opposite directions. Two copies of the map, half a cycle
    // apart, are faded into each other, each only while it is little sheared, so nothing winds up.
    float wind = sin((at.y - 0.389) * 19.0) * (1.0 - at.y * at.y) * 0.011;
    float fade = abs(uDrift * 2.0 - 1.0);
    vec4 map = mix(
      texture2D(tSurface, uv + vec2((uDrift - 0.5) * wind, 0.0)),
      texture2D(tSurface, uv + vec2((fract(uDrift + 0.5) - 0.5) * wind, 0.0)),
      fade
    );

    // Relief: the clouds a step nearer to the sun are higher or lower than here. It only shows
    // where the light comes in low.
    vec3 east = vec3(-at.z, 0.0, at.x);
    float round1 = max(length(east), 0.05);
    vec2 sunward = vec2(dot(uLightFrame, east / round1) / (2.0 * PI * round1), (uLightFrame.y - ndl * at.y) / (PI * round1));
    float rise = map.b - texture2D(tSurface, uv + sunward * 0.012).b;
    float low = smoothstep(-0.15, 0.1, ndl) * (1.0 - smoothstep(0.2, 0.85, ndl));
    float lift = rise * (0.08 + 0.42 * low);

    vec3 albedo = mix(mix(uDeep, uPale, map.r), mix(uRust, uSand, map.r), map.g);
    albedo = mix(albedo, uStorm * (0.5 + 0.8 * map.r), map.a * 0.72);

    // day: a soft terminator, darker towards the limb, where the light has more air to cross
    float day = smoothstep(-0.12, 0.3, ndl + lift);
    float light = day * (0.16 + 0.84 * pow(max(ndl + lift, 0.0), 0.75)) * (0.42 + 0.58 * pow(mu, 0.55));
    // along the terminator the sun stands low, and its light is red
    float dusk = smoothstep(-0.12, 0.02, ndl) * (1.0 - smoothstep(0.04, 0.34, ndl));
    vec3 col = albedo * uSun * light * throughRings(at) * mix(vec3(1.0), vec3(1.35, 0.82, 0.55), dusk * 0.75);

    // night: almost the sky, with a trace of the belts in the sky's own light, and of the light
    // of the rings on the half that looks at their lit side
    float ringshine = smoothstep(0.0, 0.5, at.y * sign(uLightFrame.y)) * (1.0 - day);
    col += albedo * (uFill * 0.045 * (0.4 + 0.6 * mu) + uSand * 0.05 * ringshine);

    // air: a thin bright line along the lit limb, and a hair of it all the way round
    float limb = pow(1.0 - mu, 3.2);
    float reach = smoothstep(-0.5, 0.45, ndl);
    col += uAir * limb * (0.02 + 0.42 * reach * reach);

    // the silhouette is smoothed here, by fading the last pixel of the limb: the multisampling
    // of the picture is too coarse for an edge this dark against rings this bright
    gl_FragColor = vec4(col, clamp(mu / max(fwidth(mu) * 1.5, 1e-4), 0.0, 1.0));
    #include <colorspace_fragment>
  }
`;
