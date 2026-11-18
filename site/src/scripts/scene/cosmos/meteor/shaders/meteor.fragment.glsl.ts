import { emit } from '../../shaders/emit.glsl';

export const meteorFragment = /* glsl */ `
  uniform vec3 uColor;
  uniform vec3 uCool;
  uniform float uLife;
  varying vec2 vUv;
  ${emit}
  void main() {
    // u runs from the end of the tail (0) to the head (1); the streak narrows towards the tail
    float across = abs(vUv.y - 0.5) * 2.0 / mix(0.3, 1.0, vUv.x);
    float tail = pow(vUv.x, 2.6);
    float head = smoothstep(0.94, 1.0, vUv.x);
    float light = (tail * 0.5 + head * 1.2) * exp(-across * across * 4.0) * uLife;
    gl_FragColor = vec4(emit(mix(uCool, uColor, vUv.x * vUv.x) * light), 1.0);
    #include <colorspace_fragment>
  }
`;
