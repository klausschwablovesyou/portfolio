import { defineCollection } from 'astro:content';
import { glob } from 'astro/loaders';
import { z } from 'astro/zod';

/**
 * Makes the content collections out of the Markdown files of one folder: a subfolder per
 * language, and `shared/` for what is the same in every language. The frontmatter of every
 * file must match the given fields exactly.
 */
export class MarkdownCollections {
  /** base: the content folder, from the root of the site */
  public constructor(private readonly base: string) {}

  /** One file per language: <base>/<locale>/<name>.md, with the id "<locale>". */
  public section<T extends z.ZodRawShape>(name: string, fields: T) {
    return defineCollection({
      loader: glob({
        base: this.base,
        pattern: `*/${name}.md`,
        generateId: ({ entry }) => entry.split('/')[0],
      }),
      schema: z.object(fields).strict(),
    });
  }

  /** One language-independent file: <base>/shared/<name>.md, with the id "shared". */
  public shared<T extends z.ZodRawShape>(name: string, fields: T) {
    return defineCollection({
      loader: glob({ base: `${this.base}/shared`, pattern: `${name}.md`, generateId: () => 'shared' }),
      schema: z.object(fields).strict(),
    });
  }

  /** One file per item: <base>/<locale>/<folder>/NN-<slug>.md, with the id "<locale>/NN-<slug>". */
  public items<T extends z.ZodRawShape>(folder: string, fields: T) {
    return defineCollection({
      loader: glob({
        base: this.base,
        pattern: `*/${folder}/*.md`,
        generateId: ({ entry }) => entry.replace(/\.md$/, '').replace(`/${folder}/`, '/'),
      }),
      schema: z.object(fields).strict(),
    });
  }
}
