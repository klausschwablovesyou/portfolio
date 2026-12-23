export const hullVertex = /* glsl */ `
  attribute float aPart;
  attribute float aOpen;
  varying vec3 vN;
  varying vec3 vV;
  varying vec2 vUv;
  varying vec2 vPanel;
  varying float vPart;
  varying float vOpen;
  void main() {
    vec4 mv = modelViewMatrix * vec4(position, 1.0);
    vN = normalMatrix * normal;
    vV = -mv.xyz;
    vUv = uv;
    vPanel = position.xy;
    vPart = aPart;
    vOpen = aOpen;
    gl_Position = projectionMatrix * mv;
  }
`;
