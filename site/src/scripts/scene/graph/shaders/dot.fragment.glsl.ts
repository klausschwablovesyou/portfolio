export const dotFragment = /* glsl */ `
  uniform vec3 uInk;
  uniform float uFade;
  varying vec3 vColor;
  varying float vFilled;
  varying float vSize;
  void main() {
    if (vSize < 0.5) discard;
    float d = length(gl_PointCoord - 0.5) * (vSize + 2.0); // px from the centre
    float radius = vSize * 0.5;
    float alpha = clamp(radius - d + 0.5, 0.0, 1.0);
    // a commit dot: a ring of the line's colour around the colour of the page
    float core = clamp(radius * 0.48 - d + 0.5, 0.0, 1.0) * (1.0 - vFilled);
    gl_FragColor = vec4(mix(vColor, uInk, core), alpha * uFade);
    #include <colorspace_fragment>
  }
`;
