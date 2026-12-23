import { SHURIKEN } from '../shuriken-shape';
import { grinding } from './grinding.glsl';

export const steelFragment = /* glsl */ `
  uniform sampler2D tDetail;
  uniform vec3 uSunDir;
  uniform vec3 uSun;
  uniform vec3 uZenith;
  uniform vec3 uSoft;
  uniform vec3 uCool;
  uniform vec3 uWarm;
  uniform vec3 uGroundTone;
  uniform vec3 uPlanet;
  varying vec3 vN;
  varying vec3 vV;
  varying vec3 vObject;
  varying vec3 vAcross;
  varying vec3 vOut;
  varying vec3 vCrown;
  varying float vPart;
  varying float vBevel;
  ${grinding}

  // What the steel mirrors. blur: how unsharp the picture in it is, 0.02 for the polished edge.
  vec3 surroundings(vec3 dir, float blur) {
    // the sky is darkest overhead; the horizon is a thin band that ends hard at black ground
    float towards = pow(max(dot(normalize(dir.xz + 1e-4), normalize(uSunDir.xz)), 0.0), 2.0);
    float sky = smoothstep(-blur, blur, dir.y);
    float band = exp(-max(dir.y, 0.0) / (0.075 + blur * 0.5));
    vec3 col = mix(uGroundTone, uZenith + mix(uCool, uWarm * 1.5, towards) * band, sky);
    // the pale light behind the viewer, above the viewer: a window,
    // not a haze, and beside what the resting plate mirrors, so only a part of the plate catches it
    float window = dot(dir, normalize(vec3(0.02, 0.3, 0.95)));
    col += uSoft * smoothstep(0.945 - blur, 0.955 + blur * 0.5, window) * 1.5;
    // the planet, up on the right behind the star, and the low sun
    col += uPlanet * smoothstep(0.985 - blur, 0.99 + blur * 0.5, dot(dir, normalize(vec3(0.42, 0.4, -0.8)))) * 0.8;
    float sun = max(dot(dir, normalize(uSunDir)), 0.0);
    return col + uSun * (pow(sun, 3.0 / (blur * blur + 0.006)) * 3.0 + pow(sun, 12.0) * 0.35);
  }

  // how far a point of the plate is from the nearest cutting edge
  float fromEdge(vec2 p) {
    const float SECTOR = ${(Math.PI / SHURIKEN.points).toFixed(6)};
    float angle = abs(mod(atan(p.y, p.x) + SECTOR, 2.0 * SECTOR) - SECTOR);
    vec2 folded = length(p) * vec2(cos(angle), sin(angle));
    vec2 tip = vec2(${SHURIKEN.outer.toFixed(3)}, 0.0);
    vec2 along = normalize(${SHURIKEN.notch.toFixed(3)} * vec2(cos(SECTOR), sin(SECTOR)) - tip);
    return dot(folded - tip, vec2(along.y, -along.x)) * -1.0;
  }

  void main() {
    vec3 n = normalize(vN);
    if (!gl_FrontFacing) n = -n;
    vec3 v = normalize(vV);
    float ground = step(0.5, vPart) * step(vPart, 1.5);
    float bore = step(1.5, vPart);
    float centre = length(vObject.xy);

    // the traces of use: patches that are a little duller, and a few hairline scratches
    float worn = texture2D(tDetail, vObject.xy * 0.31 + 0.2).b;
    float scratch = smoothstep(0.72, 0.9, texture2D(tDetail, mat2(0.8, 0.6, -0.6, 0.8) * vObject.xy * vec2(0.16, 1.1)).a);

    vec3 col;
    if (ground > 0.5) {
      // Hollow ground: a wheel leaves the bevel curved, flat at the cutting edge and steep at
      // its shoulder, so one bevel mirrors a whole strip of the surroundings
      n = normalize(n + normalize(vOut) * (vBevel - 0.45) * 0.95);
      n = normalize(n + normalize(vAcross) * (worn - 0.5) * 0.06);
      vec3 f0 = vec3(0.7, 0.715, 0.73);
      vec3 fresnel = f0 + (1.0 - f0) * pow(1.0 - max(dot(n, v), 0.0), 5.0);
      col = surroundings(reflect(-v, n), 0.05 + 0.08 * worn) * fresnel;
      col *= 1.0 - 0.25 * scratch;
    } else {
      // The plate is brushed in straight lines: across them the picture in it is smeared wide,
      // along them it stays short. So the light lies over the plate as a streak that turns with it.
      vec2 marks = vec2(dot(vObject.xy, ALONG), dot(vObject.xy, ACROSS));
      float brushed = texture2D(tDetail, marks * vec2(0.02, 1.3)).b + texture2D(tDetail, marks * vec2(0.045, 3.7) + 0.37).b - 1.0;
      // no plate is perfectly flat: the faintest crown lets the light travel across it
      n = normalize(n + vCrown * 0.27 * (1.0 - bore));
      vec3 across = normalize(vAcross);
      vec3 sum = vec3(0.0);
      for (int i = 0; i < 5; i++) {
        float tilt = (float(i) - 2.0) * 0.085 + brushed * 0.6;
        sum += surroundings(reflect(-v, normalize(n + across * tilt)), 0.06 + 0.08 * worn);
      }
      // blued steel, worn back to the bare metal along the shoulder of the bevel and round the hole
      float edge = fromEdge(vObject.xy) - ${SHURIKEN.bevel.toFixed(4)};
      float rim = centre - ${SHURIKEN.hole.toFixed(4)};
      float bare = max(exp(-max(edge, 0.0) * mix(60.0, 24.0, worn)), exp(-max(rim, 0.0) * 46.0));
      vec3 f0 = mix(vec3(0.15, 0.195, 0.27), vec3(0.46, 0.46, 0.46), bare * 0.8);
      f0 *= 0.75 + 0.45 * worn + 1.1 * brushed;
      f0 += vec3(0.1) * scratch * (0.4 + bare);
      vec3 fresnel = f0 + (1.0 - f0) * pow(1.0 - max(dot(n, v), 0.0), 5.0);
      col = sum / 5.0 * fresnel;
      // the steel itself in the light of the sky, so a plate that mirrors the dark is not a hole
      col += f0 * uCool * 0.045;
      // the plate darkens towards the hole, and the bore inside it is a dull, dark ring
      col *= 1.0 - 0.45 * exp(-max(rim, 0.0) * 42.0);
      col *= 1.0 - 0.72 * bore;
    }

    // Two fine lines, about a pixel wide: the cutting edge, and softer the shoulder where the
    // bevel meets the flat. They are rounded, so they catch any light that is off to their side.
    float px = max(fwidth(vBevel), 1e-4);
    float catching = 0.16 + 1.1 * pow(max(dot(normalize(vOut), normalize(vec3(-0.5, 0.8, 0.3))), 0.0), 2.0)
      + 0.8 * pow(max(dot(normalize(vOut), normalize(vec3(0.95, 0.1, -0.2))), 0.0), 3.0);
    float cutting = 1.0 - smoothstep(0.4 * px, 1.7 * px, vBevel);
    float shoulder = 1.0 - smoothstep(0.3 * px, 1.6 * px, 1.0 - vBevel);
    col += ground * uSoft * catching * (cutting * 0.6 + shoulder * 0.28);

    gl_FragColor = vec4(col, 1.0);
    #include <colorspace_fragment>
  }
`;
