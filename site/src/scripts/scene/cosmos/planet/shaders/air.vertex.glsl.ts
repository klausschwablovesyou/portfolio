import { place } from './place.glsl';

export const airVertex = /* glsl */ `
  varying vec2 vAt; // from the centre of the planet, in planet radii
  ${place}
  void main() {
    vAt = position.xy;
    gl_Position = place(projectionMatrix * modelViewMatrix * vec4(position, 1.0));
  }
`;
