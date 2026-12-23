export const moonFragment = /* glsl */ `
  uniform vec3 uLight;
  uniform vec3 uSun;
  uniform vec3 uFill;
  uniform vec3 uRock;
  uniform sampler2D tDetail;
  varying vec3 vN;
  varying vec3 vV;
  varying vec3 vFrame;
  void main() {
    // a moon is a dozen pixels wide: the level of the noise that fits it is chosen here, which
    // also keeps the seam of the longitude out of the picture
    vec3 at = normalize(vFrame);
    vec4 detail = textureLod(tDetail, vec2(atan(at.z, at.x) * 0.3183, at.y * 0.5), 4.0);
    vec3 n = normalize(vN);
    float mu = max(dot(n, normalize(vV)), 0.0);
    // craters and hills tilt the ground, dark plains lie between them
    float ndl = dot(normalize(n + vec3((detail.rg - 0.5) * 0.6, 0.0)), uLight);
    vec3 rock = uRock * mix(0.6, 1.1, smoothstep(0.36, 0.6, detail.b));
    vec3 col = rock * (uSun * smoothstep(-0.02, 0.5, ndl) * 1.15 + uFill * 0.05);
    gl_FragColor = vec4(col, clamp(mu / max(fwidth(mu) * 1.5, 1e-4), 0.0, 1.0));
    #include <colorspace_fragment>
  }
`;
