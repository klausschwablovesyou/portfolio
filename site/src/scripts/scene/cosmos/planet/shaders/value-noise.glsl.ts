export const valueNoise = /* glsl */ `
  float hash31(vec3 p) {
    p = fract(p * 0.1031);
    p += dot(p, p.zyx + 31.32);
    return fract((p.x + p.y) * p.z);
  }
  // value noise and its slope: x = the noise, 0..1; yzw = how it changes along each axis
  vec4 noise3(vec3 p) {
    vec3 i = floor(p);
    vec3 f = p - i;
    vec3 s = f * f * f * (f * (f * 6.0 - 15.0) + 10.0);
    vec3 ds = 30.0 * f * f * (f * (f - 2.0) + 1.0);
    float a = hash31(i);
    float b = hash31(i + vec3(1, 0, 0));
    float c = hash31(i + vec3(0, 1, 0));
    float d = hash31(i + vec3(1, 1, 0));
    float e = hash31(i + vec3(0, 0, 1));
    float g = hash31(i + vec3(1, 0, 1));
    float h = hash31(i + vec3(0, 1, 1));
    float k = hash31(i + vec3(1, 1, 1));
    vec4 near = vec4(a, b - a, c - a, a - b - c + d);
    vec4 far = vec4(e, g - e, h - e, e - g - h + k);
    vec4 m = mix(near, far, s.z);
    float value = m.x + m.y * s.x + m.z * s.y + m.w * s.x * s.y;
    vec4 rise = far - near;
    vec3 slope = ds * vec3(m.y + m.w * s.y, m.z + m.w * s.x, rise.x + rise.y * s.x + rise.z * s.y + rise.w * s.x * s.y);
    return vec4(value, slope);
  }
`;
