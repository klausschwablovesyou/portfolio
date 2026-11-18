/* The light at an open head: a soft additive disc. */
export const haloFragment = /* glsl */ `
  uniform float uFade;
  varying vec3 vColor;
  varying float vSize;
  varying float vBeat;
  void main() {
    if (vSize < 0.5) discard;
    vec2 c = (gl_PointCoord - 0.5) * 2.0 * (vSize + 2.0) / vSize;
    float light = exp(-dot(c, c) * 5.5) * 0.42 * vBeat;
    gl_FragColor = vec4(vColor * light * uFade, 1.0);
    #include <colorspace_fragment>
  }
`;
