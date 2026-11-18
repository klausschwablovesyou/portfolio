export const hullFragment = /* glsl */ `
  uniform vec3 uLight;
  uniform vec3 uSun;
  uniform vec3 uFill;
  uniform float uFade;
  varying vec3 vN;
  varying vec3 vV;
  varying vec2 vUv;
  varying float vPart;

  // a line of the given width (in units of the coordinate) at every whole number, anti-aliased
  float grid(float x, float width) {
    float d = abs(fract(x - 0.5) - 0.5);
    float w = fwidth(x);
    return 1.0 - smoothstep(width * 0.5, width * 0.5 + w, d);
  }

  void main() {
    vec3 n = normalize(vN);
    if (!gl_FrontFacing) n = -n;
    vec3 v = normalize(vV);
    float ndl = max(dot(n, uLight), 0.0);
    // sky light from the front-left, so the side in shadow still has a form
    float fill = max(dot(n, normalize(vec3(-0.5, 0.35, 0.8))), 0.0);
    float ndh = max(dot(n, normalize(uLight + v)), 0.0);
    float graze = pow(1.0 - max(dot(n, v), 0.0), 3.0);

    vec3 albedo;
    float gloss;
    float shine;
    if (vPart < 0.5) {
      // dark gold foil in four panels, with a seam between them
      float seam = max(grid(vUv.x * 2.0, 0.05), grid(vUv.y * 2.0, 0.04));
      albedo = mix(vec3(0.21, 0.155, 0.07), vec3(0.05, 0.045, 0.04), seam);
      gloss = 26.0;
      shine = 0.5;
    } else if (vPart < 1.5) {
      // solar cells: deep blue, in a pale frame with pale lines between the cells
      float line = max(grid(vUv.x * 8.0, 0.09), grid(vUv.y * 4.0, 0.09));
      albedo = mix(vec3(0.012, 0.028, 0.075), vec3(0.3, 0.33, 0.36), line);
      gloss = mix(260.0, 30.0, line);
      shine = mix(2.2, 0.3, line);
    } else if (vPart < 2.5) {
      albedo = vec3(0.26, 0.28, 0.3);
      gloss = 30.0;
      shine = 0.35;
    } else {
      albedo = vec3(0.46, 0.48, 0.5);
      gloss = 14.0;
      shine = 0.2;
    }

    vec3 col = albedo * (uSun * ndl * 1.5 + uFill * (0.1 + 0.26 * fill));
    // the sun mirrored: on a wing this is the glint
    col += uSun * pow(ndh, gloss) * shine;
    // and a little of the sky, mirrored at a glancing angle
    col += uFill * graze * 0.09;

    gl_FragColor = vec4(col * uFade, 1.0);
    #include <colorspace_fragment>
  }
`;
