import { STAR_DEPTH } from '../star-depth';

export const starVertex = /* glsl */ `
  attribute vec4 aStar; // size in px, light, twinkle phase, twinkle rate
  attribute vec4 aTint; // colour; 1 for a bright star, 2 for one with spikes
  uniform vec2 uTravel;
  uniform vec2 uSpan;
  uniform float uTime;
  uniform float uPx;
  varying vec3 vColor;
  varying float vBright;
  varying float vHalf;
  varying vec2 vTurn;
  void main() {
    float depth = position.z;
    vec2 period = uSpan * depth;
    vec2 xy = (fract(position.xy - uTravel / period) - 0.5) * period;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(xy, -depth, 1.0);

    float near = 1.0 - smoothstep(${STAR_DEPTH.near}.0, ${STAR_DEPTH.far}.0, depth);
    float px = aStar.x * mix(1.0, 1.6, near * near) * uPx;
    // a star under two pixels would flicker as it moves: keep it that wide and dim it instead
    float shown = max(px, 2.0);
    gl_PointSize = shown;

    float twinkle = 1.0 + mix(0.16, 0.05, min(aTint.w, 1.0)) * sin(uTime * aStar.w + aStar.z);
    float light = aStar.y * twinkle * (px * px) / (shown * shown) * mix(0.55, 1.0, near);
    vColor = aTint.rgb * light;
    vBright = aTint.w;
    vHalf = shown * 0.5 / uPx;
    // the spikes of each star are turned by its own small angle
    float turn = 0.2 + 0.5 * fract(aStar.z);
    vTurn = vec2(cos(turn), sin(turn));
  }
`;
