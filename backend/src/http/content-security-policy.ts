/** The content security policy of the HTML pages: everything from the site itself, nothing else. */
export class ContentSecurityPolicy {
  /** scriptHashes: the inline scripts that may run, as `'sha256-…'` sources (see InlineScriptHasher) */
  public constructor(private readonly scriptHashes: readonly string[]) {}

  /** The value of the content-security-policy header. */
  public toString(): string {
    return [
      "default-src 'self'",
      `script-src 'self' ${this.scriptHashes.join(' ')}`.trim(),
      // Astro components use inline style attributes for CSS custom properties.
      "style-src 'self' 'unsafe-inline'",
      "img-src 'self' data:",
      "font-src 'self'",
      "connect-src 'self'",
      "object-src 'none'",
      "base-uri 'self'",
      "form-action 'none'",
      "frame-ancestors 'none'",
    ].join('; ');
  }
}
