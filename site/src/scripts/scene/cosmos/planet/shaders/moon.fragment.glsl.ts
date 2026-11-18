export const moonFragment = /* glsl */ `
  uniform vec3 uLight;
  uniform vec3 uSun;
  uniform vec3 uFill;
  uniform vec3 uRock;
  varying vec3 vN;
  varying vec3 vV;
  varying vec3 vFrame;
  varying vec3 vBody;
  void main() {
    vec3 n = normalize(vN);
    float ndl = dot(n, uLight);
    vec3 col = uRock * (uSun * smoothstep(-0.1, 0.35, ndl) * 0.9 + uFill * 0.2);
    gl_FragColor = vec4(col, 1.0);
    #include <colorspace_fragment>
  }
`;
