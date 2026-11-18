import { getCollection, getEntry, type CollectionEntry, type CollectionKey } from 'astro:content';
import type { ContentFile } from './content-file';
import type { Locale } from './locale';
import { RenderedMarkdown } from './rendered-markdown';

type ItemCollection = 'jobs' | 'cards';
type SharedCollection = 'timeline' | 'contactDetails';
type SectionCollection = Exclude<CollectionKey, ItemCollection | SharedCollection>;
type DataOf<C extends CollectionKey> = CollectionEntry<C>['data'];

/** Reads the Markdown files of src/content/ (see content.config.ts) by collection and language. */
export class ContentSource {
  /** a section: the file src/content/<locale>/<name>.md */
  public async section<C extends SectionCollection>(collection: C, locale: Locale): Promise<ContentFile<DataOf<C>>> {
    const entry = (await getEntry(collection, locale)) as CollectionEntry<C> | undefined;
    if (!entry) throw new Error(`src/content/${locale}/: the ${collection} file is missing`);
    return this.file(entry, collection);
  }

  /** a folder of items of one language, in the order of their file names; empty when there are none */
  public async items<C extends ItemCollection>(collection: C, locale: Locale): Promise<ContentFile<DataOf<C>>[]> {
    const all = (await getCollection(collection)) as CollectionEntry<C>[];
    const folder = `${locale}/`;
    return all
      .filter((e) => e.id.startsWith(folder))
      .sort((a, b) => a.id.localeCompare(b.id))
      .map((e) => this.file(e, e.id.slice(folder.length)));
  }

  /** a language-independent file: src/content/shared/<name>.md */
  public async shared<C extends SharedCollection>(collection: C): Promise<DataOf<C>> {
    const entry = (await getEntry(collection, 'shared')) as CollectionEntry<C> | undefined;
    if (!entry) throw new Error(`src/content/shared/: the ${collection} file is missing`);
    return entry.data;
  }

  private file<C extends CollectionKey>(entry: CollectionEntry<C>, name: string): ContentFile<DataOf<C>> {
    return { name, data: entry.data, body: new RenderedMarkdown(entry.rendered?.html ?? '') };
  }
}
