/** How long a response may be kept, by what it is. */
export class CachePolicy {
  private static readonly IMMUTABLE = 'public, max-age=31536000, immutable';
  private static readonly HTML = 'no-cache';
  private static readonly OTHER = 'public, max-age=86400';
  private static readonly ERROR = 'no-store';

  /** The cache-control value for a response with this status, request path and content type. */
  public for(status: number, path: string, contentType: string): string {
    if (status >= 400) return CachePolicy.ERROR;
    // Astro puts a content hash in the names of these files
    if (path.startsWith('/_astro/')) return CachePolicy.IMMUTABLE;
    if (contentType.includes('text/html')) return CachePolicy.HTML;
    return CachePolicy.OTHER;
  }
}
