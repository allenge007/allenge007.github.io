import { readdirSync } from 'node:fs';
import { join, relative, sep } from 'node:path';

export const legacyBlogRedirects = [
  { slug: '2025/05/23/my-first-blog', target: '/blog/2025/05/23/myfirst/' },
  { slug: '2025/06/11/六月十一日', target: '/blog/2025/06/11/weather/' },
  { slug: '2025/06/12/大学城外卖品鉴', target: '/blog/2025/06/12/waimai/' },
  { slug: '2026/01/15/期末周生存报告', target: '/blog/2026/01/15/2026.1.15/' },
  { slug: 'archive/2025', target: '/blog/' },
  { slug: 'archive/2026', target: '/blog/' },
  { slug: 'category/品鉴', target: '/blog/tags/品鉴/' },
  { slug: 'category/随笔', target: '/blog/tags/随笔/' },
  { slug: 'tags', target: '/blog/' },
] as const;

export const legacyBlogPostRedirects = [
  { slug: 'posts/2026.1.15', target: '/blog/2026/01/15/2026.1.15/' },
  { slug: 'posts/myfirst', target: '/blog/2025/05/23/myfirst/' },
  { slug: 'posts/waimai', target: '/blog/2025/06/12/waimai/' },
  { slug: 'posts/weather', target: '/blog/2025/06/11/weather/' },
] as const;

export function isLegacyPathname(pathname: string) {
  let decoded = pathname;
  try { decoded = decodeURIComponent(pathname); } catch {}
  const normalized = decoded.endsWith('/') ? decoded : `${decoded}/`;
  return normalized === '/My_Blog/'
    || normalized.startsWith('/My_Blog/')
    || normalized === '/cs/'
    || normalized.startsWith('/cs/')
    || normalized === '/math/'
    || normalized.startsWith('/math/')
    || normalized === '/about/about_me/'
    || normalized === '/project/'
    || normalized === '/project/DeepseekCLI/'
    || normalized === '/project/deepseekcli/'
    || legacyBlogRedirects.some(({ slug }) => normalized === `/blog/${slug}/`)
    || legacyBlogPostRedirects.some(({ slug }) => normalized === `/blog/${slug}/`);
}

function walkMarkdown(directory: string): string[] {
  return readdirSync(directory, { withFileTypes: true }).flatMap((entry) => {
    const absolute = join(directory, entry.name);
    if (entry.isDirectory()) return walkMarkdown(absolute);
    if (!entry.isFile() || !entry.name.endsWith('.md') || entry.name.endsWith('.hidden.md')) return [];
    return [absolute];
  });
}

export function legacyNotePaths(section: 'math' | 'cs') {
  const root = join(process.cwd(), 'src', 'content', 'notes', section);
  return walkMarkdown(root).map((file) => {
    const markdownPath = relative(root, file).split(sep).join('/').replace(/\.md$/, '');
    const slug = markdownPath === 'index'
      ? undefined
      : markdownPath.endsWith('/index')
        ? markdownPath.slice(0, -'/index'.length)
        : markdownPath;
    const suffix = slug ? `${slug}/` : '';
    return {
      params: { slug },
      props: { target: `/notes/${section}/${suffix}` },
    };
  });
}
