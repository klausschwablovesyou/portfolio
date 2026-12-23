import type { ShaderMaterial, WebGLRenderer, WebGLRenderTarget } from 'three';
import { FullscreenPass } from '../fullscreen/fullscreen-pass';
import type { Bake } from './bake';

/** Renders a full-screen material into a target in horizontal strips, one per step. */
export class StripBake implements Bake {
  private readonly pass = new FullscreenPass();
  private done = 0;

  /** The material and the target stay the caller's: it disposes of them. */
  public constructor(
    private readonly material: ShaderMaterial,
    private readonly target: WebGLRenderTarget,
    private readonly strips: number,
  ) {
    target.scissorTest = true;
  }

  public compile(renderer: WebGLRenderer): Promise<unknown> {
    const previous = renderer.getRenderTarget();
    // a program depends on the target it draws into: compile it against this one
    renderer.setRenderTarget(this.target);
    const job = this.pass.compile(renderer, this.material);
    renderer.setRenderTarget(previous);
    return job;
  }

  public step(renderer: WebGLRenderer): boolean {
    if (this.done < this.strips) this.renderUpTo(renderer, this.done + 1);
    return this.done === this.strips;
  }

  public finish(renderer: WebGLRenderer): void {
    if (this.done < this.strips) this.renderUpTo(renderer, this.strips);
  }

  public restart(): void {
    this.done = 0;
  }

  public dispose(): void {
    this.pass.dispose();
  }

  private renderUpTo(renderer: WebGLRenderer, strip: number): void {
    const { target, strips } = this;
    const from = Math.round((target.height * this.done) / strips);
    const to = Math.round((target.height * strip) / strips);
    target.scissor.set(0, from, target.width, to - from);
    // the smaller levels are made once, from the whole picture
    target.texture.mipmapsAutoUpdate = strip === strips;
    const previous = renderer.getRenderTarget();
    this.pass.draw(renderer, this.material, target);
    renderer.setRenderTarget(previous);
    this.done = strip;
  }
}
