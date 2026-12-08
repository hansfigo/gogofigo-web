import { getCollection, type CollectionEntry } from 'astro:content';

export type Post = CollectionEntry<'blog'>;

/** Newest first. Drafts only in dev. */
export const getPosts = async (): Promise<Post[]> =>
  (await getCollection('blog', (p) => import.meta.env.DEV || !p.data.draft)).sort(
    (a, b) => b.data.date.getTime() - a.data.date.getTime(),
  );

export const postUrl = (post: Post) => `/blog/${post.id}`;

/** 2026-12-08 */
export const postDate = (d: Date) => d.toISOString().slice(0, 10);
