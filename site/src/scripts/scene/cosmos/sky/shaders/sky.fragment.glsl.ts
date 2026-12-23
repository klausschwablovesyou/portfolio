/* On screen: the baked gas, enlarged, plus the star dust at full resolution. */
export const skyFragment = /* glsl */ `
  uniform sampler2D tGas;
  uniform vec4 uRect; // the baked stretch of the sky, in view heights
  uniform float uAspect;
  uniform vec2 uTravel;
  uniform vec2 uLook;
  uniform float uPerDepth;
  uniform float uViewPx;
  uniform float uRatio;
  uniform float uTime;
  uniform float uDither;
  varying vec2 vUv;

  vec3 hash3(vec2 p) {
    vec3 q = fract(vec3(p.xyx) * vec3(0.1031, 0.1030, 0.0973));
    q += dot(q, q.yxz + 33.33);
    return fract((q.xxy + q.yzz) * q.zyx);
  }

  // One faint star per cell of a grid, in some of the cells. A star keeps clear of the edges
  // of its cell, so no neighbour has to be looked at.
  vec3 dust(vec2 px, float cell, float amount) {
    vec2 g = floor(px / cell);
    vec3 h = hash3(g);
    if (h.z > amount) return vec3(0.0);
    float d = length(px - (g + 0.2 + 0.6 * h.xy) * cell);
    float rank = h.z / amount; // 0 … 1, even among the stars that exist
    float radius = 0.7 + 0.5 * fract(h.x * 7.3);
    // most of them barely show, a few stand out
    float light = 0.03 + 0.45 * pow(rank, 7.0);
    light *= 0.86 + 0.14 * sin(uTime * (0.5 + 1.6 * h.y) + h.x * 40.0);
    // the same population as the nearer stars: most blue-white, some warm
    vec3 tint = mix(vec3(0.74, 0.88, 1.0), vec3(1.0, 0.84, 0.62), smoothstep(0.84, 1.0, h.y));
    return tint * light * smoothstep(radius, radius * 0.25, d);
  }

  void main() {
    // where this pixel is on the sky: the travel of the camera moves it a little, a turn moves it all
    vec2 moved = uTravel * uPerDepth + uLook;
    vec2 at = (vUv - 0.5) * vec2(uAspect, 1.0) + moved;
    vec4 gas = texture2D(tGas, (at - uRect.xy) / uRect.zw);
    #ifdef GAS_SQRT
      gas.rgb *= gas.rgb;
    #endif
    vec3 col = gas.rgb;

    // star dust, in CSS pixels so it is as fine on every screen; denser in the band
    vec2 px = gl_FragCoord.xy / uRatio + moved * uViewPx;
    col += dust(px, 11.0, 0.025 + 0.2 * gas.a);

    gl_FragColor = vec4(col, 1.0);
    #include <colorspace_fragment>
    // 8-bit output only: break up the steps of the slow gradients
    gl_FragColor.rgb += (hash3(gl_FragCoord.xy).x - 0.5) * uDither;
  }
`;
