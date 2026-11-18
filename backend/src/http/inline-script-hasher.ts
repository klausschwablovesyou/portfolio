/**
 * SHA-256 hashes of every inline <script> in HTML pages, so the CSP can allow exactly those
 * scripts instead of 'unsafe-inline'.
 */
export class InlineScriptHasher {
  private static readonly INLINE_SCRIPT = /<script(?![^>]*\bsrc=)[^>]*>([\s\S]*?)<\/script>/gi;

  /** The hashes as CSP sources (`'sha256-…'`), each once, sorted. */
  public async hashesOf(pages: AsyncIterable<string>): Promise<string[]> {
    const hashes = new Set<string>();
    for await (const html of pages) {
      for (const match of html.matchAll(InlineScriptHasher.INLINE_SCRIPT)) {
        const body = match[1];
        if (!body.trim()) continue;
        hashes.add(await this.source(body));
      }
    }
    return [...hashes].sort();
  }

  private async source(script: string): Promise<string> {
    const digest = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(script));
    return `'sha256-${btoa(String.fromCharCode(...new Uint8Array(digest)))}'`;
  }
}
