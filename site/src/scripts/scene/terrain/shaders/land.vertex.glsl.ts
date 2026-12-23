import { LAND } from '../land';

export const landVertex = /* glsl */ `
  uniform sampler2D tBake;
  uniform vec4 uRect;
  uniform float uSpread;
  uniform float uNear;
  uniform float uFar;
  uniform float uShift;
  uniform float uTravel;
  varying vec2 vBake;
  varying vec2 vGround;
  varying float vDist;
  varying float vU;
  varying vec3 vWorld;
  void main() {
    float u = position.x;
    // rows and columns are fixed to world points: the grid jumps forward by whole rows (uShift
    // is the camera's way into the current row), so every vertex keeps sampling the same spot of
    // the land and nothing morphs while scrolling
    float dist = uNear + (uFar - uNear) * position.z - uShift;
    float x = u * (uFar * uSpread + 3.0);
    vGround = vec2(x, dist + uTravel);
    vBake = (vGround - uRect.xy) / uRect.zw;
    float y = texture2D(tBake, vBake).r * ${LAND.maxHeight}.0;
    vDist = dist;
    vU = u;
    vWorld = vec3(x, y, -dist);
    gl_Position = projectionMatrix * modelViewMatrix * vec4(vWorld, 1.0);
  }
`;
