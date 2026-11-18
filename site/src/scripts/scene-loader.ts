/**
 * Starts the three.js scene only when WebGL works, and only after the page is idle:
 * three.js is a separate chunk, so the text never waits for it.
 */
export class SceneLoader {
  /** the scene is loaded this long after the page at the latest, however busy it is */
  private static readonly IDLE_TIMEOUT_MS = 1200;
  /** the delay where the browser cannot say when it is idle */
  private static readonly FALLBACK_DELAY_MS = 150;

  public constructor(private readonly canvasId = 'scene') {}

  public start(): void {
    const canvas = document.getElementById(this.canvasId);
    if (!(canvas instanceof HTMLCanvasElement) || !this.webglAvailable()) return;

    const load = () => {
      import('./scene/scene-stage')
        .then(({ SceneStage }) => SceneStage.mount(canvas))
        .catch((err: unknown) => console.warn('3D scene disabled:', err));
    };

    if ('requestIdleCallback' in window) window.requestIdleCallback(load, { timeout: SceneLoader.IDLE_TIMEOUT_MS });
    else setTimeout(load, SceneLoader.FALLBACK_DELAY_MS);
  }

  /** True when the browser can make a WebGL context at all. Asked of a throwaway canvas. */
  private webglAvailable(): boolean {
    try {
      const canvas = document.createElement('canvas');
      const gl = (canvas.getContext('webgl2') ?? canvas.getContext('webgl')) as WebGLRenderingContext | null;
      if (!gl) return false;
      gl.getExtension('WEBGL_lose_context')?.loseContext();
      return true;
    } catch {
      return false;
    }
  }
}
