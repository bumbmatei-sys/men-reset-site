import { getCollection, type CollectionEntry } from 'astro:content';
import hiddenTeachingSlugs from '../data/hidden-teachings.json';

export type TeachingEntry = CollectionEntry<'teachings'>;

// Hidden teachings stay in source, but are not routed or listed, even in previews.
const hiddenTeachings = new Set(hiddenTeachingSlugs);

/** Draft teachings are only built for preview deploys (BLOG_PREVIEW=1), never for production. */
export const isBlogPreview = () => process.env.BLOG_PREVIEW === '1';

export async function getTeachings(): Promise<TeachingEntry[]> {
  const preview = isBlogPreview();
  const all = await getCollection('teachings', ({ data }) => !hiddenTeachings.has(data.slug) && (preview || !data.draft));
  return all.sort((a, b) => b.data.publishDate.getTime() - a.data.publishDate.getTime());
}

export const teachingPath = (entry: TeachingEntry) => `/teachings/${entry.data.slug}`;

export const formatDate = (d: Date) => d.toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric', timeZone: 'UTC' });

export type TeachingCard = {
  href: string;
  title: string;
  excerpt: string;
  category: string;
  date: Date;
  minutes: number;
  image?: { src: string; alt: string };
};

export const toCard = (e: TeachingEntry): TeachingCard => ({
  href: teachingPath(e),
  title: e.data.title,
  excerpt: e.data.description,
  category: e.data.category,
  date: e.data.updatedDate ?? e.data.publishDate,
  minutes: e.data.readingTime,
  image: e.data.cardImage,
});

