import { place } from './place.glsl';

export const ringVertex = /* glsl */ `
  varying vec3 vFrame;
  varying vec3 vV;
  varying vec3 vUp;
  ${place}
  void main() {
    vFrame = position;
    vec4 mv = modelViewMatrix * vec4(position, 1.0);
    vV = -mv.xyz;
    // the normal of the ring plane, in view space
    vUp = normalMatrix * vec3(0.0, 1.0, 0.0);
    gl_Position = place(projectionMatrix * mv);
  }
`;
