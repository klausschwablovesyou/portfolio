import { DanetApplication } from '@danet/core';
import { compress } from '@hono/hono/compress';
import { AppModule } from './app.module.ts';
import type { BuiltSite } from './built-site.ts';
import { ContentSecurityPolicy } from './http/content-security-policy.ts';
import { InlineScriptHasher } from './http/inline-script-hasher.ts';
import { ResponseHeaders } from './http/response-headers.ts';

/**
 * Serves the built Astro site (site/dist):
 *   GET /            → 302 to /en/ or /hu/ (LocaleController)
 *   GET /api/health  → JSON (HealthController)
 *   everything else  → static file, or dist/404.html with status 404
 */
export class SiteServer {
  public constructor(
    private readonly site: BuiltSite,
    private readonly scripts: InlineScriptHasher = new InlineScriptHasher(),
  ) {}

  /** The application, ready to listen. The site is read once, here: restart after a rebuild. */
  public async create(): Promise<DanetApplication> {
    const csp = new ContentSecurityPolicy(await this.scripts.hashesOf(this.site.htmlPages()));
    const notFoundPage = await this.site.notFoundPage();

    const app = new DanetApplication();
    // Middleware registered before init wraps every route, controllers and static files alike.
    app.use(new ResponseHeaders(csp).middleware());
    // Compresses text responses only (Hono checks the content type); matters for the three.js chunk.
    app.use(compress());

    await app.init(AppModule);

    // After init, so the controllers above take precedence over files.
    app.useStaticAssets(this.site.root);
    app.router.notFound((c) => c.html(notFoundPage, 404));

    return app;
  }
}
