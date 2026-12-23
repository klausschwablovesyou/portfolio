// @ts-check

/** What only a reader of the source needs: comments to the end of the line, and indentation. */
const FOR_READERS = /[ \t]*\/\/[^\n`]*|^[ \t]+/gm;

/**
 * Shaders are text to the bundler: their comments and indentation would be sent to every
 * visitor. This takes them out of the *.glsl.ts files, on the way into the bundle only. Line
 * breaks stay, because a preprocessor line (#ifdef) has to be a line of its own.
 *
 * @returns {import('vite').Plugin}
 */
export function shaderTextPlugin() {
  return {
    name: 'shader-text',
    apply: 'build',
    enforce: 'pre',
    transform(code, id) {
      if (!/\.glsl\.ts$/.test(id)) return null;
      return { code: code.replace(FOR_READERS, ''), map: null };
    },
  };
}
