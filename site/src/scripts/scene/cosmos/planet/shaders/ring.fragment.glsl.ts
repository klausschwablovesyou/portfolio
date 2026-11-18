export const ringFragment = /* glsl */ `
  uniform vec3 uLight;
  uniform vec3 uLightFrame;
  uniform vec3 uSun;
  uniform vec3 uSand;
  uniform vec3 uCool;
  uniform sampler2D tRing;
  uniform vec2 uRing;
  varying vec3 vFrame;
  varying vec3 vV;
  varying vec3 vUp;
  void main() {
    float r = length(vFrame.xz);
    float k = (r - uRing.x) / (uRing.y - uRing.x);
    float density = texture2D(tRing, vec2(k, 0.5)).r;
    if (density < 0.004) discard;

    // the planet's shadow: how close does the ray towards the sun pass the centre of the globe?
    float along = dot(vFrame, uLightFrame);
    float miss = sqrt(max(dot(vFrame, vFrame) - along * along, 0.0));
    float shadow = along < 0.0 ? mix(0.1, 1.0, smoothstep(0.88, 1.08, miss)) : 1.0;

    vec3 v = normalize(vV);
    vec3 up = normalize(vUp);
    float sunHeight = dot(up, uLight); // how steeply the light meets the ring plane, signed
    vec3 tint = mix(uSand, uCool, smoothstep(0.55, 1.0, k) * 0.5);
    vec3 col;
    if (sunHeight * dot(up, v) > 0.0) {
      // the lit face is the one we see: the dust shines where it is dense
      col = tint * uSun * density * (0.3 + 0.9 * abs(sunHeight));
    } else {
      // the unlit face: only what comes through the thin parts
      col = tint * uSun * density * exp(-density * 1.5) * 0.9;
    }
    col *= shadow;

    gl_FragColor = vec4(col, density * 0.82);
    #include <colorspace_fragment>
  }
`;
