export const hullVertex = /* glsl */ `
  attribute float aPart;
  varying vec3 vN;
  varying vec3 vV;
  varying vec2 vUv;
  varying float vPart;
  void main() {
    vec4 mv = modelViewMatrix * vec4(position, 1.0);
    vN = normalMatrix * normal;
    vV = -mv.xyz;
    vUv = uv;
    vPart = aPart;
    gl_Position = projectionMatrix * mv;
  }
`;
