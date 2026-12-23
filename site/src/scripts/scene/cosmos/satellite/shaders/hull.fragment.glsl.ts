export const hullFragment = /* glsl */ `
  uniform sampler2D tDetail;
  uniform vec3 uLight;
  uniform vec3 uSun;
  uniform vec3 uFill;
  uniform float uFade;
  varying vec3 vN;
  varying vec3 vV;
  varying vec2 vUv;
  varying vec2 vPanel; // where on the satellite, to tell one panel from the next
  varying float vPart;
  varying float vOpen;

  const vec3 FILL_FROM = vec3(-0.53, 0.37, 0.76); // sky light, from the front-left

  // a line of the given width (in units of the coordinate) at every whole number, anti-aliased:
  // where it is thinner than a pixel it is drawn that much fainter, not wider
  float grid(float x, float width) {
    float d = abs(fract(x - 0.5) - 0.5);
    float w = fwidth(x);
    return (1.0 - smoothstep(width * 0.5, width * 0.5 + w, d)) * min(1.0, width / w + 0.15);
  }

  // Crumpled foil: every facet leans its own way, mirrors something else, and is a mirror of the
  // colour of its metal. Lit by the sun it is a scatter of glints on a dark ground.
  vec3 foil(vec3 n, vec3 v, vec3 metal) {
    vec4 crumple = texture2D(tDetail, vUv * 0.62 + floor(vPart) * 0.3);
    vec4 finer = texture2D(tDetail, vUv * 1.5 + 0.6);
    vec2 lean = (crumple.rg - 0.5) * 2.2 + (finer.rg - 0.5) * 1.6;
    vec3 side = normalize(cross(n, vec3(0.31, 0.9, 0.3)));
    n = normalize(n + side * lean.x + cross(n, side) * lean.y);
    vec3 mirrored = reflect(-v, n);
    float sun = max(dot(mirrored, uLight), 0.0);
    float sky = max(dot(mirrored, FILL_FROM), 0.0);
    // the sky it mirrors is taken almost without its blue: blue on gold is olive
    vec3 pale = mix(vec3(dot(uFill, vec3(0.3, 0.5, 0.2))), uFill, 0.25);
    float creases = smoothstep(0.12, 0.45, crumple.a);
    return metal * (uSun * (0.4 * max(dot(n, uLight), 0.0) + 0.6 * pow(sun, 3.0) + 3.2 * pow(sun, 24.0)) + pale * (0.07 + 0.65 * sky * sky)) * (0.6 + 0.4 * creases);
  }

  void main() {
    vec3 n = normalize(vN);
    if (!gl_FrontFacing) n = -n;
    vec3 v = normalize(vV);
    float ndl = max(dot(n, uLight), 0.0);
    float fill = max(dot(n, FILL_FROM), 0.0);
    float ndh = max(dot(n, normalize(uLight + v)), 0.0);
    float graze = pow(1.0 - max(dot(n, v), 0.0), 3.0);

    vec3 col;
    if (vPart < 0.5) {
      // gold foil in four sheets, taped along the seams
      float seam = max(grid(vUv.x * 2.0, 0.035), grid(vUv.y * 2.0, 0.03));
      col = foil(n, v, vec3(0.98, 0.64, 0.24)) * (1.0 - 0.55 * seam);
    } else if (vPart < 1.5) {
      // solar cells: deep blue, no two quite the same, with fine pale lines between them
      vec2 cells = vUv * vec2(3.0, 7.0);
      vec2 cell = floor(cells) + floor(vPanel.x * 9.0) * 7.0;
      float tone = fract(sin(dot(cell, vec2(12.99, 78.23))) * 43758.5);
      float line = max(grid(cells.x, 0.07), grid(cells.y, 0.09));
      vec3 blue = mix(vec3(0.012, 0.034, 0.11), vec3(0.024, 0.062, 0.18), tone);
      vec3 albedo = mix(blue, vec3(0.3, 0.33, 0.36), line * 0.55);
      col = albedo * (uSun * ndl * 0.95 + uFill * (0.12 + 0.3 * fill));
      col += uSun * pow(ndh, mix(420.0, 260.0, tone)) * mix(1.4, 0.3, line);
      // the coating turns bluer and brighter the flatter one looks along it
      col += vec3(0.07, 0.2, 0.5) * pow(1.0 - max(dot(n, v), 0.0), 2.2) * (0.1 + 0.35 * ndl) * (0.8 + 0.4 * tone);
    } else if (vPart < 2.5) {
      col = vec3(0.32, 0.34, 0.36) * (uSun * ndl * 0.9 + uFill * (0.06 + 0.2 * fill)) + uSun * pow(ndh, 34.0) * 0.45;
    } else if (vPart < 3.5) {
      col = vec3(0.56, 0.56, 0.55) * (uSun * ndl * 0.85 + uFill * (0.05 + 0.16 * fill)) + uSun * pow(ndh, 14.0) * 0.08;
    } else {
      col = foil(n, v, vec3(0.62, 0.65, 0.68));
    }
    // a little of the sky, mirrored at a glancing angle
    col += uFill * graze * 0.05;

    gl_FragColor = vec4(col * vOpen * uFade, 1.0);
    #include <colorspace_fragment>
  }
`;
