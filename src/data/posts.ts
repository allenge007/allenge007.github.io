import { getCollection, getEntry, render, type CollectionEntry } from 'astro:content';
import type { Locale } from '../../site.config';

type Post = CollectionEntry<'posts'>;
export function localPost(post: Post, locale: Locale) {
  const data = post.data;
  return locale === 'en' ? { ...data, ...data.en } : data;
}

export const blogPath = (locale: Locale) => locale === 'en' ? '/en/blog/' : '/blog/';

export async function postPaths() {
  const posts = (await getCollection('posts', ({ data }) => !data.draft))
    .sort((a, b) => b.data.date.valueOf() - a.data.date.valueOf() || a.data.slug.localeCompare(b.data.slug));
  return posts.map((post, i) => ({
    params: { slug: post.data.slug },
    props: { post, previous: posts[i - 1], next: posts[i + 1] },
  }));
}

export async function translatedPost(post: Post, locale: Locale) {
  const english = await getEntry('essays', post.data.slug);
  if (!english) throw new Error('Missing English essay for ' + post.data.slug);
  const original = await render(post);
  const translation = await render(english);
  const [current, other] = locale === 'zh' ? [original, translation] : [translation, original];
  const anchors = current.headings.map(({ slug }, i) => [slug, other.headings[i]?.slug]);
  return { Content: current.Content, anchors };
}
