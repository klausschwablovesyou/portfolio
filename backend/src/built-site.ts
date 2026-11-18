import { join } from '@std/path';

/** The built Astro site on disk (site/dist). */
export class BuiltSite {
  private static readonly NOT_FOUND_FALLBACK = '<h1>404 Not Found</h1>';

  public constructor(public readonly root: string) {}

  public async isBuilt(): Promise<boolean> {
    try {
      await Deno.stat(join(this.root, 'index.html'));
      return true;
    } catch {
      return false;
    }
  }

  /** The page sent with status 404: dist/404.html, or a bare heading when the site has none. */
  public notFoundPage(): Promise<string> {
    return Deno.readTextFile(join(this.root, '404.html')).catch(() => BuiltSite.NOT_FOUND_FALLBACK);
  }

  /** The text of every HTML page of the site. */
  public async *htmlPages(): AsyncGenerator<string> {
    for await (const file of this.files(this.root, '.html')) yield await Deno.readTextFile(file);
  }

  /** Recursively yields files under `dir` whose name ends with `ext`. */
  private async *files(dir: string, ext: string): AsyncGenerator<string> {
    for await (const entry of Deno.readDir(dir)) {
      const path = join(dir, entry.name);
      if (entry.isDirectory) yield* this.files(path, ext);
      else if (entry.isFile && entry.name.endsWith(ext)) yield path;
    }
  }
}
