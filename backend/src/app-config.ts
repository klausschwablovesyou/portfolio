import { isAbsolute, join, normalize } from '@std/path';

/** What the server takes from its environment. */
export class AppConfig {
  private static readonly DEFAULT_PORT = 3000;
  private static readonly DEFAULT_SITE_DIST = '../site/dist';

  public constructor(
    public readonly port: number,
    /** Absolute path of the built Astro site. Danet's static server needs an absolute path. */
    public readonly siteDist: string,
  ) {}

  /** PORT and SITE_DIST; a relative SITE_DIST is taken from the backend folder. */
  public static fromEnv(env: Pick<Deno.Env, 'get'> = Deno.env): AppConfig {
    const port = Number(env.get('PORT') ?? AppConfig.DEFAULT_PORT);
    return new AppConfig(port, AppConfig.absolute(env.get('SITE_DIST') ?? AppConfig.DEFAULT_SITE_DIST));
  }

  private static absolute(dir: string): string {
    const backend = join(import.meta.dirname ?? '.', '..');
    return normalize(isAbsolute(dir) ? dir : join(backend, dir));
  }
}
