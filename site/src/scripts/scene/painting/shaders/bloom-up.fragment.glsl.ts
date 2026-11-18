export const bloomUpFragment = /* glsl */ `
  uniform sampler2D tColor;
  uniform sampler2D tBase;
  uniform vec2 uHalfTexel;
  varying vec2 vUv;
  void main() {
    vec2 h = uHalfTexel;
    vec3 c = texture2D(tColor, vUv + vec2(-h.x * 2.0, 0.0)).rgb;
    c += texture2D(tColor, vUv + vec2(-h.x, h.y)).rgb * 2.0;
    c += texture2D(tColor, vUv + vec2(0.0, h.y * 2.0)).rgb;
    c += texture2D(tColor, vUv + vec2(h.x, h.y)).rgb * 2.0;
    c += texture2D(tColor, vUv + vec2(h.x * 2.0, 0.0)).rgb;
    c += texture2D(tColor, vUv + vec2(h.x, -h.y)).rgb * 2.0;
    c += texture2D(tColor, vUv + vec2(0.0, -h.y * 2.0)).rgb;
    c += texture2D(tColor, vUv + vec2(-h.x, -h.y)).rgb * 2.0;
    gl_FragColor = vec4(c / 12.0 + texture2D(tBase, vUv).rgb, 1.0);
  }
`;
