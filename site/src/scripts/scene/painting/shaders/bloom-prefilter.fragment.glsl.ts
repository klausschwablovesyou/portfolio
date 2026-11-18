/*
 * Bloom: soft threshold, then a dual-filter pyramid (Marius Bjørge's "dual Kawase").
 * The first step goes from the full picture to a quarter of it: four bilinear taps, each
 * between four pixels, read every pixel of a 4×4 block once, so small stars do not flicker.
 */
export const bloomPrefilterFragment = /* glsl */ `
  uniform sampler2D tColor;
  uniform vec2 uTexel;
  uniform float uThreshold;
  uniform float uKnee;
  varying vec2 vUv;
  void main() {
    vec3 c = texture2D(tColor, vUv + uTexel).rgb + texture2D(tColor, vUv - uTexel).rgb
      + texture2D(tColor, vUv + vec2(uTexel.x, -uTexel.y)).rgb
      + texture2D(tColor, vUv - vec2(uTexel.x, -uTexel.y)).rgb;
    c *= 0.25;
    float l = max(c.r, max(c.g, c.b));
    float soft = clamp(l - uThreshold + uKnee, 0.0, 2.0 * uKnee);
    soft = soft * soft / (4.0 * uKnee + 1e-4);
    float keep = max(soft, l - uThreshold) / max(l, 1e-4);
    gl_FragColor = vec4(min(c * keep, vec3(6.0)), 1.0);
  }
`;
