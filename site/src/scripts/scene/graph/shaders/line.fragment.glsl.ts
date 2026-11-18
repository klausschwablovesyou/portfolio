export const lineFragment = /* glsl */ `
  uniform float uReveal;
  uniform float uTime;
  uniform float uFade;
  varying float vX;
  varying vec3 vColor;
  varying float vPulse;
  void main() {
    if (vX > uReveal) discard;
    // a packet of light now and then, running towards today
    float packet = vPulse * pow(max(0.0, sin((vX - uTime * 0.7) * 1.6)), 30.0);
    // the head of the line while it draws itself in
    float tip = smoothstep(uReveal - 0.5, uReveal, vX);
    gl_FragColor = vec4(vColor * (1.0 + packet * 0.8 + tip * 1.4), uFade);
    #include <colorspace_fragment>
  }
`;
