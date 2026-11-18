export const bloomDownFragment = /* glsl */ `
  uniform sampler2D tColor;
  uniform vec2 uHalfTexel;
  varying vec2 vUv;
  void main() {
    vec3 c = texture2D(tColor, vUv).rgb * 4.0;
    c += texture2D(tColor, vUv - uHalfTexel).rgb;
    c += texture2D(tColor, vUv + uHalfTexel).rgb;
    c += texture2D(tColor, vUv + vec2(uHalfTexel.x, -uHalfTexel.y)).rgb;
    c += texture2D(tColor, vUv - vec2(uHalfTexel.x, -uHalfTexel.y)).rgb;
    gl_FragColor = vec4(c / 8.0, 1.0);
  }
`;
