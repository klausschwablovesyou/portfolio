import { emit } from '../../shaders/emit.glsl';

export const beaconFragment = /* glsl */ `
  uniform vec3 uColor;
  uniform float uFlash;
  ${emit}
  void main() {
    vec2 c = gl_PointCoord * 2.0 - 1.0;
    gl_FragColor = vec4(emit(uColor * uFlash * exp(-dot(c, c) * 4.0)), 1.0);
    #include <colorspace_fragment>
  }
`;
