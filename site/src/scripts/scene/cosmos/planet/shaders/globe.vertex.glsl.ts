export const globeVertex = /* glsl */ `
  uniform float uSpin;
  varying vec3 vN;
  varying vec3 vV;
  varying vec3 vFrame; // on the unit sphere, in the frame the rings lie in
  varying vec3 vBody; // the same point on the turning body
  void main() {
    vec4 mv = modelViewMatrix * vec4(position, 1.0);
    vN = normalMatrix * normal;
    vV = -mv.xyz;
    vFrame = position;
    float c = cos(uSpin);
    float s = sin(uSpin);
    vBody = vec3(c * position.x - s * position.z, position.y, s * position.x + c * position.z);
    gl_Position = projectionMatrix * mv;
  }
`;
