import { Vector2, type Color, type WebGLRenderer } from 'three';
import { floatBuffersSupported, packedFloatBuffersSupported } from '../gpu-support';
import { FullscreenMaterial } from '../fullscreen/fullscreen-material';
import { FullscreenPass } from '../fullscreen/fullscreen-pass';
import { BloomPyramid } from './bloom-pyramid';
import type { FrameLook } from './frame-look';
import type { FramePainter } from './frame-painter';
import type { Layer } from './layer';
import { LightTarget } from './light-target';
import { filmFragment } from './shaders/film.fragment.glsl';

/**
 * The film look, kept quiet. Instead of drawing straight to the screen, a frame goes through:
 *
 *  1. the backdrop → float target (multisampled);
 *  2. the anchored objects are drawn on top;
 *  3. bloom: the few bright things are blurred and added back (BloomPyramid);
 *  4. final pass: a slight vignette, highlight roll-off, conversion to sRGB and a little grain
 *     against banding.
 *
 * Everything is linear light in float targets (LightTarget) until the last pass, so the dark
 * gradients do not band.
 */
export class FilmPainter implements FramePainter {
  /** how much of the blurred light is added back */
  private static readonly BLOOM = 0.22;
  /** samples per pixel of the picture, unless the buffer is dense */
  private static readonly SAMPLES = 4;
  /** from this pixel ratio on, the buffer counts as dense */
  private static readonly DENSE_RATIO = 1.4;

  public readonly film = true;

  private readonly picture: LightTarget;
  private readonly resolution = new Vector2(4, 4);
  private readonly pass = new FullscreenPass();
  private readonly bloom: BloomPyramid;
  private readonly final: FullscreenMaterial;

  /** packed: how the light is stored (see LightTarget) */
  private constructor(
    private readonly renderer: WebGLRenderer,
    private readonly clearColor: Color,
    packed: boolean,
  ) {
    this.picture = new LightTarget({ packed, samples: FilmPainter.SAMPLES, depth: true });
    this.bloom = new BloomPyramid(this.pass, this.picture.texture, packed);
    this.final = new FullscreenMaterial(filmFragment, {
      tColor: { value: this.picture.texture },
      tBloom: { value: this.bloom.texture },
      uResolution: { value: this.resolution },
      uBloom: { value: FilmPainter.BLOOM },
      uVignette: { value: 0.26 },
      uGrain: { value: 0.011 },
      uTime: { value: 0 },
    });
  }

  /** The painter, or null when the GPU does not give it the render targets it needs. */
  public static tryCreate(renderer: WebGLRenderer, clearColor: Color): FilmPainter | null {
    // float colour targets are needed; without them the caller draws straight to the screen
    if (!floatBuffersSupported(renderer)) return null;
    // packed where the GPU can: half the memory, so every sample of the picture costs less
    for (const packed of packedFloatBuffersSupported(renderer) ? [true, false] : [false]) {
      const painter = new FilmPainter(renderer, clearColor, packed);
      // a GPU that refuses the targets after all gets the plain picture, not a black one
      painter.resize(16, 16, FilmPainter.SAMPLES);
      if (painter.targetsComplete()) return painter;
      painter.dispose();
    }
    return null;
  }

  public setSize(width: number, height: number, pixelRatio: number): void {
    // Multisampling a float target is the most expensive single thing in a frame, and on a dense
    // buffer two samples per pixel smooth the edges as well as four do on a coarse one
    this.resize(width, height, pixelRatio >= FilmPainter.DENSE_RATIO ? 2 : FilmPainter.SAMPLES);
  }

  public paint(backdrop: Layer, overlay: Layer, look: FrameLook): void {
    const { renderer, picture, final } = this;
    final.uniforms.uTime.value = look.time;
    final.uniforms.uBloom.value = look.bloom ? FilmPainter.BLOOM : 0;

    renderer.setRenderTarget(picture);
    renderer.setClearColor(this.clearColor, 1); // set per target: it is converted to the target's colour space
    renderer.clear();
    backdrop.draw(renderer);
    renderer.clearDepth();
    overlay.draw(renderer);

    if (look.bloom) this.bloom.render(renderer, picture);
    this.pass.draw(renderer, final, null);
  }

  public withTarget(fn: () => void): void {
    this.renderer.setRenderTarget(this.picture);
    fn();
    this.renderer.setRenderTarget(null);
  }

  public dispose(): void {
    this.picture.dispose();
    this.bloom.dispose();
    this.final.dispose();
    this.pass.dispose();
  }

  private resize(width: number, height: number, samples: number): void {
    const { picture } = this;
    this.resolution.set(width, height);
    if (picture.samples !== samples) {
      picture.samples = samples;
      picture.dispose(); // made again, with the new sample count, when it is next used
    }
    picture.setSize(width, height);
    this.bloom.setSize(width, height);
  }

  /** True when the GPU accepts the render targets. Call after a resize. */
  private targetsComplete(): boolean {
    const { renderer } = this;
    const gl = renderer.getContext();
    let complete = true;
    for (const target of [this.picture, this.bloom.firstLevel]) {
      renderer.setRenderTarget(target);
      complete &&= gl.checkFramebufferStatus(gl.FRAMEBUFFER) === gl.FRAMEBUFFER_COMPLETE;
    }
    renderer.setRenderTarget(null);
    return complete;
  }
}
