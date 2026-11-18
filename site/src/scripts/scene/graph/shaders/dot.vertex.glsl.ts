/* Dots: round sprites of a size in pixels, so they stay round however the graph is scaled. */
export const dotVertex = /* glsl */ `
  attribute vec3 aColor;
  attribute vec4 aDot; // size in px, 1 for a filled dot (0: dark centre), x at which it appears, phase
  uniform float uReveal;
  uniform float uPx;
  uniform float uScale;
  uniform float uTime;
  varying vec3 vColor;
  varying float vFilled;
  varying float vSize;
  varying float vBeat;
  void main() {
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
    float pop = smoothstep(0.0, 0.35, uReveal - aDot.z);
    vSize = aDot.x * uScale * uPx * pop;
    gl_PointSize = vSize + 2.0; // a pixel of room all round for the soft edge
    vColor = aColor;
    vFilled = aDot.y;
    vBeat = 0.88 + 0.12 * sin(uTime * 2.0 + aDot.w);
  }
`;
