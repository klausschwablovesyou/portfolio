/*
 * Lines. The tubes are built with radius 1, so `position - normal` is the centre line and the
 * shader can give every line its width in pixels, whatever the scale of the graph.
 */
export const lineVertex = /* glsl */ `
  attribute vec3 aColor;
  attribute vec2 aLine; // width in px, 1 for a line that carries light packets
  uniform float uUnitsPerPx;
  uniform float uStretch;
  varying float vX;
  varying vec3 vColor;
  varying float vPulse;
  void main() {
    vec3 centre = position - normal;
    vec3 offset = normal * (aLine.x * 0.5 * uUnitsPerPx);
    offset.y /= uStretch; // the anchor may scale y more than x: keep the line as thick as it is wide
    vX = centre.x;
    vColor = aColor;
    vPulse = aLine.y;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(centre + offset, 1.0);
  }
`;
