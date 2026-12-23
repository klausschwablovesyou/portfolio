export const ringFragment = /* glsl */ `
  uniform vec3 uLight;
  uniform vec3 uLightFrame;
  uniform vec3 uSun;
  uniform vec3 uCream;
  uniform vec3 uAsh;
  uniform sampler2D tRing;
  uniform vec2 uRing;
  varying vec3 vFrame;
  varying vec3 vV;
  varying vec3 vUp;
  void main() {
    float k = (length(vFrame.xz) - uRing.x) / (uRing.y - uRing.x);
    vec2 profile = texture2D(tRing, vec2(k, 0.5)).rg; // how much ice there is, and how clean it is
    if (profile.r < 0.004) discard;

    vec3 v = normalize(vV);
    vec3 up = normalize(vUp);
    // the flatter one looks through the disc, the more ice is in the way: brightness is left to
    // the ice, and this alone says how much of what lies behind shows through
    float depth = 1.5 * profile.r * profile.r + 0.05 * profile.r;
    float alpha = 1.0 - exp(-depth / max(abs(dot(up, v)), 0.15));

    // the planet's shadow: how close does the ray towards the sun pass the centre of the globe?
    float along = dot(vFrame, uLightFrame);
    float miss = sqrt(max(dot(vFrame, vFrame) - along * along, 0.0));
    float lit = along < 0.0 ? smoothstep(0.93, 1.07, miss) : 1.0;
    // light that has grazed the planet's air is red
    vec3 grazed = mix(vec3(1.0, 0.62, 0.38), vec3(1.0), lit);

    float sunHeight = dot(up, uLight); // how steeply the light meets the ring plane, signed
    vec3 ice = mix(uAsh, uCream, profile.g);
    // the lit face shines; the unlit one only lets light through where the ice is thin
    float shine = sunHeight * dot(up, v) > 0.0 ? 0.42 + 0.95 * abs(sunHeight) : 0.5 * exp(-depth * 1.5);
    // dense ice also scatters more of it back, so the ringlets stand out from each other
    shine *= 0.4 + 0.85 * profile.r;
    vec3 col = ice * uSun * shine * mix(vec3(0.045, 0.055, 0.065), grazed, lit);

    gl_FragColor = vec4(col, alpha);
    #include <colorspace_fragment>
  }
`;
