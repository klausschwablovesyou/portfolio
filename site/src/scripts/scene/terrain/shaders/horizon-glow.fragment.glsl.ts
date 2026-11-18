import { horizon } from './horizon.glsl';

export const horizonGlowFragment = /* glsl */ `
  uniform vec3 uSun;
  uniform vec3 uTeal;
  ${horizon}
  varying vec3 vWorld;
  void main() {
    vec3 dir = normalize(vWorld - cameraPosition);
    float up = max(dir.y, 0.0); // sine of the height above the horizon
    float s = sunward(dir);
    vec3 col = mix(horizonColor(dir), uTeal, smoothstep(0.0, 0.16, up));
    // the glow reaches higher towards the sun
    float alpha = exp(-up * mix(13.0, 6.5, s));

    // the sun itself, when it is inside the view: a small clean disc in a soft halo
    float c = max(dot(dir, normalize(uSunDir)), 0.0);
    float halo = pow(c, 90.0) * 0.5 + pow(c, 900.0) * 0.7;
    float disc = smoothstep(0.99972, 0.99986, c);
    col += uSun * (halo + disc * 3.0);
    alpha = max(alpha, clamp(halo * 1.5 + disc, 0.0, 1.0));

    gl_FragColor = vec4(col, alpha);
    #include <colorspace_fragment>
  }
`;
