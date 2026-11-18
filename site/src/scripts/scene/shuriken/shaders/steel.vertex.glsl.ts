export const steelVertex = /* glsl */ `
  attribute float aPart;
  varying vec3 vN;
  varying vec3 vV;
  varying vec3 vObject;
  varying vec3 vAcross;
  varying vec3 vWorldOut;
  varying float vPart;
  void main() {
    // outwards from the middle of the star, in the world: which way a crowned plate leans
    vWorldOut = (modelMatrix * vec4(position.xy, 0.0, 0.0)).xyz / max(length((modelMatrix * vec4(1.0, 0.0, 0.0, 0.0)).xyz), 1e-4);
    vec4 mv = modelViewMatrix * vec4(position, 1.0);
    vN = normalMatrix * normal;
    vV = -mv.xyz;
    vObject = position;
    // across the blade, in view space: the direction the brushing tilts the surface in
    vAcross = normalMatrix * normalize(vec3(-position.y, position.x, 0.0) + 1e-4);
    vPart = aPart;
    gl_Position = projectionMatrix * mv;
  }
`;
