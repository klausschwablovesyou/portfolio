import { grinding } from './grinding.glsl';

export const steelVertex = /* glsl */ `
  attribute float aPart;
  attribute float aBevel;
  varying vec3 vN;
  varying vec3 vV;
  varying vec3 vObject;
  varying vec3 vAcross;
  varying vec3 vOut;
  varying vec3 vCrown;
  varying float vPart;
  varying float vBevel;
  ${grinding}
  void main() {
    vec4 mv = modelViewMatrix * vec4(position, 1.0);
    vN = normalMatrix * normal;
    vV = -mv.xyz;
    vObject = position;
    // directions on the plate, in view space: across the grinding marks, out over the cutting
    // edge of this face, and out from the middle of the star
    vAcross = normalize(normalMatrix * vec3(ACROSS, 0.0));
    vOut = normalize(normalMatrix * vec3(normalize(normal.xy + 1e-5), 0.0));
    vCrown = normalize(normalMatrix * vec3(1.0, 0.0, 0.0)) * position.x + normalize(normalMatrix * vec3(0.0, 1.0, 0.0)) * position.y;
    vPart = aPart;
    vBevel = aBevel;
    gl_Position = projectionMatrix * mv;
  }
`;
