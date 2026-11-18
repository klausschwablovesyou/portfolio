import type { RenderedMarkdown } from './rendered-markdown';

/** One Markdown file of the content: its frontmatter, checked, and its body. */
export type ContentFile<Data> = {
  /** the file name without its language folder and extension, e.g. "03-asystant" */
  name: string;
  data: Data;
  body: RenderedMarkdown;
};
