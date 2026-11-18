/*
 * The sky of the landscape is only its horizon: a glow that is opaque at and under the horizon,
 * warm towards the sun, and thins out upwards into the night, where the cosmos shows through.
 */
export const horizonGlowVertex = /* glsl */ `
  varying vec3 vWorld;
  void main() {
    vec4 w = modelMatrix * vec4(position, 1.0);
    vWorld = w.xyz;
    gl_Position = projectionMatrix * viewMatrix * w;
  }
`;
