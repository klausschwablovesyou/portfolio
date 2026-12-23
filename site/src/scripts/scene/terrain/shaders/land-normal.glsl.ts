/* The surface normal of the baked land: two of its parts are stored, the third follows from them. */
export const landNormal = /* glsl */ `
  vec3 landNormal(vec4 baked) {
    vec2 across = baked.gb;
    #ifdef BAKE_8BIT
      across = across * 2.0 - 1.0;
    #endif
    return vec3(across.x, sqrt(max(1.0 - dot(across, across), 0.0)), across.y);
  }
`;
