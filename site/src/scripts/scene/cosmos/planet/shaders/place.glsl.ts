/*
 * The planet is drawn in the middle of the view and moved to its place as a finished picture:
 * only on the axis of the camera is a sphere projected to a circle. Near the edge of the view,
 * where the planet is, it would be stretched into an egg.
 */
export const place = /* glsl */ `
  uniform vec2 uShift; // where the planet is in the view, -1 to 1 across and up
  vec4 place(vec4 clip) {
    return vec4(clip.xy + uShift * clip.w, clip.zw);
  }
`;
