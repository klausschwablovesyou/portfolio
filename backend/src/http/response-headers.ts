import type { MiddlewareHandler } from '@hono/hono';
import { CachePolicy } from './cache-policy.ts';
import type { ContentSecurityPolicy } from './content-security-policy.ts';
import { servedOverHttps } from './served-over-https.ts';

/** Cache and security headers for every response. */
export class ResponseHeaders {
  private static readonly HSTS = 'max-age=31536000';

  public constructor(
    private readonly csp: ContentSecurityPolicy,
    private readonly cache: CachePolicy = new CachePolicy(),
  ) {}

  public middleware(): MiddlewareHandler {
    const csp = this.csp.toString();
    return async (c, next) => {
      await next();
      const res = c.res;
      const type = res.headers.get('content-type') ?? '';

      if (!res.headers.has('cache-control')) {
        res.headers.set('cache-control', this.cache.for(res.status, c.req.path, type));
      }

      res.headers.set('x-content-type-options', 'nosniff');
      res.headers.set('referrer-policy', 'strict-origin-when-cross-origin');
      res.headers.set('x-frame-options', 'DENY');
      res.headers.set('permissions-policy', 'camera=(), microphone=(), geolocation=()');
      // Behind a TLS-terminating proxy (Coolify's Traefik or Caddy) the request arrives over plain
      // HTTP; the proxy says how the client connected. Only then is HSTS safe to send.
      if (servedOverHttps(c.req.header('x-forwarded-proto'))) {
        res.headers.set('strict-transport-security', ResponseHeaders.HSTS);
      }
      if (type.includes('text/html')) res.headers.set('content-security-policy', csp);
      if (res.headers.has('content-encoding')) res.headers.append('vary', 'Accept-Encoding');
    };
  }
}
