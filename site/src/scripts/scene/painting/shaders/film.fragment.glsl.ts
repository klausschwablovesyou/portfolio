export const filmFragment = /* glsl */ `
  uniform sampler2D tColor;
  uniform sampler2D tBloom;
  uniform vec2 uResolution;
  uniform float uBloom;
  uniform float uVignette;
  uniform float uGrain;
  uniform float uTime;
  varying vec2 vUv;
  float hash(vec2 p) {
    vec3 q = fract(vec3(p.xyx) * 0.1031);
    q += dot(q, q.yzx + 33.33);
    return fract((q.x + q.y) * q.z);
  }
  // values up to the knee pass unchanged, so the page colours stay what they are;
  // above it the highlights roll off instead of clipping
  vec3 rollOff(vec3 c) {
    const float knee = 0.62;
    vec3 over = max(c - knee, 0.0) / (1.0 - knee);
    return min(c, vec3(knee)) + (1.0 - knee) * (1.0 - exp(-over));
  }
  void main() {
    vec3 col = texture2D(tColor, vUv).rgb;
    col += texture2D(tBloom, vUv).rgb * uBloom;

    vec2 v = (vUv - 0.5) * vec2(mix(1.0, uResolution.x / uResolution.y, 0.25), 1.0);
    col *= 1.0 - uVignette * smoothstep(0.38, 1.0, length(v));

    gl_FragColor = vec4(rollOff(col), 1.0);
    #include <colorspace_fragment>
    // grain goes on after the conversion, so it is as strong in the shadows as in the lights
    float g = hash(gl_FragCoord.xy + fract(uTime * 7.31) * 311.0) - 0.5;
    gl_FragColor.rgb += g * uGrain;
  }
`;
