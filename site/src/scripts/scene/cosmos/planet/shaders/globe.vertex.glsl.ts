import { place } from './place.glsl';

export const globeVertex = /* glsl */ `
  varying vec3 vN;
  varying vec3 vV;
  varying vec3 vFrame; // on the unit sphere, in the frame the rings lie in
  ${place}
  void main() {
    vec4 mv = modelViewMatrix * vec4(position, 1.0);
    vN = normalMatrix * normal;
    vV = -mv.xyz;
    vFrame = position;
    gl_Position = place(projectionMatrix * mv);
  }
`;
