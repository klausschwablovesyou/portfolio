import { Mesh, OrthographicCamera, Scene, type ShaderMaterial, type WebGLRenderTarget, type WebGLRenderer } from 'three';
import { FullscreenTriangle } from './fullscreen-triangle';

/** Draws one material over the whole of a target. */
export class FullscreenPass {
  private readonly geometry = new FullscreenTriangle();
  private readonly quad = new Mesh<FullscreenTriangle, ShaderMaterial>(this.geometry);
  private readonly scene = new Scene();
  private readonly camera = new OrthographicCamera(-1, 1, 1, -1, 0, 1);

  public constructor() {
    this.quad.frustumCulled = false;
    this.scene.add(this.quad);
  }

  /** target: null for the canvas. The target stays bound afterwards. */
  public draw(renderer: WebGLRenderer, material: ShaderMaterial, target: WebGLRenderTarget | null): void {
    this.quad.material = material;
    renderer.setRenderTarget(target);
    renderer.render(this.scene, this.camera);
  }

  /** Compiles a material ahead, for the target that is bound, without blocking where the browser can do that. */
  public compile(renderer: WebGLRenderer, material: ShaderMaterial): Promise<unknown> {
    this.quad.material = material;
    return renderer.compileAsync(this.scene, this.camera);
  }

  public dispose(): void {
    this.geometry.dispose();
  }
}
