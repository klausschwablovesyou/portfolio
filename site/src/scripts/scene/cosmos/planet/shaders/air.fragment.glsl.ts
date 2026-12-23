import { emit } from '../../shaders/emit.glsl';

export const airFragment = /* glsl */ `
  uniform vec3 uLight;
  uniform vec3 uAir;
  varying vec2 vAt;
  ${emit}
  void main() {
    float d = length(vAt);
    // the air thins out quickly with height, and even more quickly in front of the globe, where
    // one looks down through less of it; it shines where the sun stands over the limb
    float thin = d > 1.0 ? exp(-(d - 1.0) / 0.026) * (1.0 - smoothstep(1.1, 1.2, d)) : exp(-(1.0 - d) / 0.012);
    float sunlit = smoothstep(-0.55, 0.9, dot(vAt / d, normalize(uLight.xy)));
    gl_FragColor = vec4(emit(uAir * thin * sunlit * 0.3), 1.0);
    #include <colorspace_fragment>
  }
`;
