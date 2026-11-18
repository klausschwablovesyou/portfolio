/**
 * Light that is added to the picture (stars, lines, glass). In the float pipeline of the film look it
 * goes in as it is. Straight to the canvas it would be added to sRGB values instead of linear
 * ones, which makes faint light far too strong; there uGain bends it back to about the same look.
 */
export const emit = /* glsl */ `
  uniform vec2 uGain;
  vec3 emit(vec3 c) {
    return uGain.x * pow(c, vec3(uGain.y));
  }
`;
