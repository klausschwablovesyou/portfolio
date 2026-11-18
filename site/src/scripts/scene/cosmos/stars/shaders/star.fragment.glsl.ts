import { emit } from '../../shaders/emit.glsl';

export const starFragment = /* glsl */ `
  varying vec3 vColor;
  varying float vBright;
  varying float vHalf;
  varying vec2 vTurn;
  ${emit}
  void main() {
    vec2 c = gl_PointCoord * 2.0 - 1.0;
    float r2 = dot(c, c);
    float light;
    if (vBright > 0.5) {
      // a small hard core in a soft halo that fades out before the edge of the sprite
      vec2 q = c * vHalf; // CSS pixels from the centre
      float d2 = dot(q, q);
      float edge = 1.0 - smoothstep(0.55, 1.0, sqrt(r2));
      light = exp(-d2 * 0.8) + edge * 0.07 / (1.0 + d2 * 0.3);
      if (vBright > 1.5) {
        // thin diffraction spikes, off the axes
        vec2 t = abs(vec2(q.x * vTurn.x - q.y * vTurn.y, q.x * vTurn.y + q.y * vTurn.x));
        light += edge * exp(-min(t.x, t.y) * 2.4) * exp(-max(t.x, t.y) * 3.6 / vHalf) * 0.2;
      }
    } else {
      light = exp(-r2 * 4.5);
    }
    gl_FragColor = vec4(emit(vColor * light), 1.0);
    #include <colorspace_fragment>
  }
`;
