export const steelFragment = /* glsl */ `
  uniform vec3 uSunDir;
  uniform vec3 uSun;
  uniform vec3 uSky;
  uniform vec3 uSoft;
  uniform vec3 uCool;
  uniform vec3 uWarm;
  uniform vec3 uGroundTone;
  varying vec3 vN;
  varying vec3 vV;
  varying vec3 vObject;
  varying vec3 vAcross;
  varying vec3 vWorldOut;
  varying float vPart;

  float hash1(float x) {
    return fract(sin(x * 127.1) * 43758.5453);
  }

  // What the steel mirrors: a dark sky above, a glowing horizon (warm towards the sun), dark
  // ground below, the sun itself, and the pale light of the sky behind the viewer, high on the
  // left. Smooth on purpose: it is seen in a brushed surface.
  // polished: 0 for the brushed plate (a narrow sheen that travels across it), 1 for the
  // ground edge (many small faces at every angle: they take light from everywhere)
  vec3 surroundings(vec3 dir, float polished) {
    float towards = pow(max(dot(normalize(dir.xz + 1e-4), normalize(uSunDir.xz)), 0.0), 2.0);
    vec3 glow = mix(uCool, uWarm, towards);
    float band = exp(-dir.y * dir.y * mix(4.0, 2.2, polished));
    vec3 col = mix(dir.y > 0.0 ? uSky : uGroundTone, glow, band);
    float soft = max(dot(dir, normalize(vec3(-0.45, 0.55, 0.7))), 0.0);
    col += uSoft * pow(soft, mix(7.0, 1.6, polished)) * mix(1.15, 0.75, polished);
    float sun = max(dot(dir, normalize(uSunDir)), 0.0);
    return col + uSun * (pow(sun, mix(18.0, 90.0, polished)) * mix(0.9, 2.6, polished));
  }

  void main() {
    vec3 n = normalize(vN);
    if (!gl_FrontFacing) n = -n;
    vec3 v = normalize(vV);

    float ground = step(0.5, vPart) * step(vPart, 1.5);
    float bore = step(1.5, vPart);

    // the flats are brushed outwards along the blades: fine streaks tilt the mirror a little
    float lane = atan(vObject.y, vObject.x) * 46.0 + length(vObject.xy) * 3.0;
    float streak = mix(hash1(floor(lane)), hash1(floor(lane) + 1.0), smoothstep(0.0, 1.0, fract(lane))) - 0.5;
    float plate = (1.0 - ground) * (1.0 - bore);
    n = normalize(n + normalize(vAcross) * streak * 0.16 * plate);
    // no plate is perfectly flat: the faintest crown lets the sheen travel across it
    n = normalize(n + (viewMatrix * vec4(vWorldOut, 0.0)).xyz * 0.26 * plate);

    vec3 mirrored = reflect(-v, n);
    float facing = max(dot(n, v), 0.0);
    // steel: a dark blued flat, a bright ground bevel, a dull bore
    vec3 tint = mix(vec3(0.2, 0.235, 0.275), vec3(0.82, 0.84, 0.86), ground);
    tint = mix(tint, vec3(0.12, 0.14, 0.16), bore);
    vec3 f0 = tint;
    vec3 fresnel = f0 + (1.0 - f0) * pow(1.0 - facing, 5.0);
    vec3 col = surroundings(mirrored, ground) * fresnel;
    // a little of the sky's light on the steel itself, so a face that mirrors the dark is not a hole;
    // the ground edge is polished and takes more of it
    col += tint * (uSky * 0.7 + uSoft * 0.12 * ground);

    gl_FragColor = vec4(col, 1.0);
    #include <colorspace_fragment>
  }
`;
