import { getCollection, type CollectionEntry } from 'astro:content';
import { notesConfig, type NoteNavItem } from '../../notes.config';
import { siteConfig, type Locale } from '../../site.config';
import { noteGuide } from './note-guide';
import { localPost } from './posts';
import { orderProjects } from './studies';
import type { SearchEntry } from '../lib/search/catalog';

type NoteEntry = CollectionEntry<'notes'>;

const projectAliases: Record<string, string[]> = {
  'ai-infra': [
    'Codex', 'Antigravity', 'Horon',
    'Memory Hub',
    '情境记忆',
    'Hefu',
    '知识库',
    'Compute Hub',
    '算力调度',
    '显存',
    '排队',
  ],
  mathsolver: ['Lean', '证明', '数学题', '数学', 'proof', 'formalization', 'math'],
  'protein-studio': ['科研工作台', 'research workspace', '时间轴', '蛋白质'],
  'deepseek-cli': ['DeepSeek', 'CLI', '命令行', 'R1', 'reasoning', 'SSE'],
  foodflow: ['recommendation', '推荐', 'Top-K', 'dispatch', '仿真'],
  'geosketch-cot': ['geometry', '几何', 'multimodal reasoning', '多模态推理', 'scratchpad'],
  idagent: ['research agent', '科研智能体', 'idea dataset retrieval', 'RAG', 'Faiss'],
  'yatcc-se': ['cloud IDE', 'Kubernetes', 'code-server', '课程云开发'],
};

const noteCourseTerms: Record<string, string[]> = {
  '/notes/math/signals_and_systems/': ['signals and systems', 'signal processing', '信号处理'],
  '/notes/math/optimization_theory/': ['optimization', 'convex optimization', '最优化'],
  '/notes/cs/os/': ['computer science', 'operating systems', 'OS', '计算机科学'],
  '/notes/cs/ai/': ['computer science', 'artificial intelligence', 'AI', '计算机科学'],
};
const hiddenNoteRoutes = new Set<string>(notesConfig.hiddenRoutes);

function route(path: string) {
  const segments = path.split('/').filter(Boolean);
  return segments.length ? `/${segments.join('/')}/` : '/';
}

function keywords(values: Array<string | undefined>) {
  const unique = new Set(
    values.map((value) => value?.trim()).filter((value): value is string => Boolean(value)),
  );
  return [...unique].join(' ');
}

interface OrderedNote {
  item: NoteNavItem;
  ancestors: string[];
}

function flattenNotes(items: readonly NoteNavItem[], ancestors: string[] = []): OrderedNote[] {
  return items.flatMap((item) => {
    const current = [...ancestors, item.title];
    return [{ item, ancestors }, ...flattenNotes(item.children ?? [], current)];
  });
}

function sitePage(
  titleKey: string,
  locale: Locale,
  kind: SearchEntry['kind'],
  terms: string[] = [],
): SearchEntry | undefined {
  const item = siteConfig.navigation.find((candidate) => candidate.label.zh === titleKey);
  if (!item) return undefined;
  return {
    url: route(item.href[locale]),
    title: item.label[locale],
    kind,
    keywords: keywords(terms),
  };
}

function orderedVisibleNotes(entries: NoteEntry[]) {
  const byRoute = new Map(entries.map((entry) => [route(entry.data.route), entry]));
  const output: Array<{ entry: NoteEntry; item: NoteNavItem; ancestors: string[] }> = [];

  for (const { item, ancestors } of flattenNotes(notesConfig.navigation)) {
    const url = route(item.href);
    const entry = byRoute.get(url);
    if (!entry || entry.data.draft || entry.data.noindex || hiddenNoteRoutes.has(url)) continue;
    output.push({ entry, item, ancestors });
  }

  const visible = new Set(output.map(({ item }) => route(item.href)));
  for (const entry of entries) {
    const href = route(entry.data.route);
    if (
      visible.has(href) ||
      href === '/notes/' ||
      entry.data.draft ||
      entry.data.noindex ||
      hiddenNoteRoutes.has(href)
    )
      continue;
    output.push({ entry, item: { title: entry.data.title, href }, ancestors: [] });
  }
  return output;
}

const cache = new Map<Locale, Promise<SearchEntry[]>>();
export function searchIndex(locale: Locale) {
  if (import.meta.env.DEV) return buildIndex(locale);
  if (!cache.has(locale)) cache.set(locale, buildIndex(locale));
  return cache.get(locale)!;
}

async function buildIndex(locale: Locale): Promise<SearchEntry[]> {
  const [projects, posts, notes] = await Promise.all([
    getCollection('projects'),
    getCollection('posts'),
    getCollection('notes'),
  ]);
  const prefix = locale === 'en' ? '/en' : '';
  const entries: SearchEntry[] = [];

  for (const project of orderProjects(projects)) {
    const data = project.data;
    entries.push({
      url: route(`${prefix}/projects/${data.slug}`),
      title: data.title[locale],
      summary: data.summary[locale],
      kind: 'project',
      keywords: keywords([...(projectAliases[data.slug] ?? []), data.focus?.[locale], ...data.stack]),
    });
  }

  const visiblePosts = posts
    .filter((post) => !post.data.draft)
    .sort(
      (a, b) => b.data.date.valueOf() - a.data.date.valueOf() || a.data.slug.localeCompare(b.data.slug),
    );
  for (const post of visiblePosts) {
    entries.push({
      url: route(`${prefix}/blog/${post.data.slug}`),
      title: localPost(post, locale).title,
      summary: localPost(post, locale).description,
      teaser: post.data.teaser,
      kind: 'post',
      keywords: keywords([post.data.title, post.data.en.title, ...post.data.tags, ...post.data.en.tags, post.data.description, post.data.en.description]),
    });
  }

  for (const { entry, item, ancestors } of orderedVisibleNotes(notes)) {
    const url = route(entry.data.route);
    const courseTerms = Object.entries(noteCourseTerms)
      .filter(([base]) => url.startsWith(base))
      .flatMap(([, terms]) => terms);
    const isFft = /\/FFT\/$/i.test(url);
    const guide = noteGuide(url);
    const hierarchy = [...ancestors, item.title, guide.title, guide.en, guide.zh];
    entries.push({
      url: prefix + url,
      title: locale === 'en' ? guide.title : item.title,
      kind: 'note',
      summary: guide[locale] + (locale === 'en' ? ' (In Chinese)' : ''),
      keywords: keywords([
        isFft ? 'FFT Fast Fourier Transform Fourier 傅里叶 傅立叶' : undefined,
        ...hierarchy,
        ...courseTerms,
        entry.data.subject,
      ]),
    });
  }

  const pages = [
    sitePage('关于', locale, 'page', ['about', 'profile']),
    sitePage('项目', locale, 'page', ['projects', 'portfolio']),
    sitePage('写作', locale, 'page', ['blog', 'essays', 'articles']),
    sitePage('笔记', locale, 'page', ['notes', 'course notes', '课程笔记']),
  ].filter((entry): entry is SearchEntry => Boolean(entry));
  entries.push(...pages);

  const unique = new Set<string>();
  return entries.filter((entry) => {
    const url = route(entry.url);
    if (unique.has(url)) return false;
    unique.add(url);
    entry.url = url;
    return true;
  });
}
