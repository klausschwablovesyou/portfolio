/* What the sky is at the horizon: cool haze, warm where one looks towards the sun. */
export const horizon = /* glsl */ `
  uniform vec3 uHazeCool;
  uniform vec3 uHazeWarm;
  uniform vec3 uSunDir;
  // dir: where one looks, any length; 0 away from the sun … 1 straight towards its bearing
  float sunward(vec3 dir) {
    float along = dot(normalize(dir.xz), normalize(uSunDir.xz));
    return pow(max(along, 0.0), 6.0);
  }
  vec3 horizonColor(vec3 dir) {
    return mix(uHazeCool, uHazeWarm, sunward(dir));
  }
`;
