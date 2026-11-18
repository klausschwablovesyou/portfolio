/** The body of a Markdown file, rendered to HTML; the templates use its parts with set:html. */
export class RenderedMarkdown {
  public constructor(private readonly html: string) {}

  /** The inside of a body that is a single paragraph. */
  public inline(): string {
    const m = this.html.trim().match(/^<p>([\s\S]*)<\/p>$/);
    if (!m || m[1].includes('<p>')) throw new Error(`Expected a single paragraph, got: ${this.html}`);
    return m[1];
  }

  /** The items of a body that is a bullet list; empty if it is not one. */
  public listItems(): string[] {
    if (!this.html.trim().startsWith('<ul>')) return [];
    return [...this.html.matchAll(/<li>([\s\S]*?)<\/li>/g)].map((m) => m[1].trim());
  }

  /** "## Title" + paragraph pairs, as { title, items } (both HTML). */
  public headedParagraphs(): { title: string; items: string }[] {
    return [...this.html.matchAll(/<h2[^>]*>([\s\S]*?)<\/h2>\s*<p>([\s\S]*?)<\/p>/g)].map((m) => ({
      title: m[1].trim(),
      items: m[2].trim(),
    }));
  }
}
