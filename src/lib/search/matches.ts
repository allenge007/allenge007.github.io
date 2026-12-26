import type { SearchEntry, SearchKind } from './catalog';

export type Scope = 'all' | Exclude<SearchKind, 'page'>;
export type Match = SearchEntry & { excerpt?: string };

export interface Fragment {
  url: string;
  excerpt: string;
  content?: string;
  sub_results?: { title: string; url: string; excerpt: string }[];
}

export function normalize(value: string) {
  return value
    .normalize('NFKC')
    .toLowerCase()
    .replaceAll('傅立叶', '傅里叶')
    .replace(/[\s_\-./·]+/g, '');
}

export function suggestions(catalog: SearchEntry[], scope: Scope) {
  const of = (kind: SearchKind) => catalog.filter((item) => item.kind === kind && !item.teaser);
  if (scope === 'note') {
    const subjects = of('note').filter((entry) => /^\/(en\/)?notes\/(math|cs)\/[^/]+\/$/.test(entry.url));
    return subjects.length ? subjects : of('note').slice(0, 4);
  }
  if (scope !== 'all') return of(scope).slice(0, 5);
  const notes = of('note');
  const pick = notes.find((item) => item.url.endsWith('/FFT/')) ?? notes[0];
  return [...of('project').slice(0, 2), ...of('post').slice(0, 1), ...(pick ? [pick] : [])];
}

export function localMatches(catalog: SearchEntry[], scope: Scope, query: string) {
  const term = normalize(query);
  const words = query.trim().split(/\s+/).map(normalize).filter(Boolean);
  if (!term) return [];
  return catalog
    .flatMap((entry) => {
      if (scope !== 'all' && scope !== entry.kind) return [];
      const title = normalize(entry.title);
      const tags = normalize(entry.keywords ?? '');
      if (title === term) return [{ rank: 0, entry }];
      if (title.startsWith(term)) return [{ rank: 1, entry }];
      if (title.includes(term)) return [{ rank: 2, entry }];
      if (tags.startsWith(term)) return [{ rank: 3, entry }];
      if (words.every((word) => title.includes(word) || tags.includes(word))) return [{ rank: 4, entry }];
      return [];
    })
    .sort((a, b) => a.rank - b.rank)
    .map((match) => match.entry);
}

// Only destinations in the public catalog are navigable. Match the English
// twin of a project by path, and show each document once even across indexes.
const key = (url: string) => url.split(/[?#]/, 1)[0].replace(/^\/en\//, '/');
const text = (value: string) => normalize(value.replace(/<\/?mark>/g, ''));

function cleanExcerpt(value: string, title: string) {
  const clean = value
    .replace(/^[↗→\s.,，。、：:]+/u, '')
    .replace(/\s+#[^#]*?(?:#.*)?$/u, '')
    .trim();
  const plain = clean.replace(/<\/?mark>/g, '');
  if (/傅\s+里\s+叶\s+傅立叶|update\s+on\s+\d{4}|\\[a-zA-Z]+|\$\$|日ZH\./i.test(plain)) return;
  if (text(clean) === normalize(title)) return;
  return clean;
}

export function withFragments(
  catalog: SearchEntry[],
  quick: SearchEntry[],
  fragments: Fragment[],
  scope: Scope,
  query: string,
): Match[] {
  const entries = new Map(catalog.map((entry) => [key(entry.url), entry]));
  const matches = new Map<string, Match>(quick.map((entry) => [key(entry.url), entry]));
  const term = normalize(query);
  // Pagefind may return a document for a short prefix of an unknown identifier.
  const phrase = /^(?:[\p{Script=Han}]{2,}|[a-z\d_-]{3,})$/iu.test(query.trim());
  const used = new Set<string>();
  // A merged index may return both translations. Prefer the fragment from
  // the exact page we will open, while retaining the original search order.
  const local = new Set(catalog.map((entry) => entry.url));
  const preferred = fragments.filter((frag) => local.has(frag.url.split('#')[0]));
  const remaining = fragments.filter((frag) => !local.has(frag.url.split('#')[0]));
  for (const fragment of [...preferred, ...remaining]) {
    const path = key(fragment.url);
    const entry = entries.get(path);
    if (!entry || used.has(path) || (scope !== 'all' && scope !== entry.kind)) continue;
    // Directory pages repeat all their child titles. Keep them available
    // through their own name and keywords without duplicating every hit.
    if (entry.kind === 'page' && path !== '/about/') continue;
    const parts = (fragment.sub_results ?? []).filter(
      (part) => key(part.url) === path && part.url.includes('#') && part.excerpt.includes('<mark>'),
    );
    const exact = parts.filter((part) => text(part.excerpt).includes(term));
    const section =
      exact.find(
        (part) => cleanExcerpt(part.excerpt, entry.title) && !normalize(part.title).includes(term),
      ) ??
      exact[0] ??
      (phrase ? undefined : parts[0]);
    // A two-character Chinese word may be segmented into two independent
    // search terms. Keep the literal phrase and curated aliases.
    if (phrase && !section && !text(fragment.excerpt).includes(term)) {
      if (normalize(fragment.content ?? '').includes(term) && !matches.has(path))
        matches.set(path, entry);
      continue;
    }
    const heading =
      section &&
      entry.kind !== 'page' &&
      !normalize(entry.title).includes(term) &&
      (entry.kind === 'note' || fragment.url.split('#')[0] === entry.url)
        ? section
        : null;
    const hash = heading ? heading.url.slice(heading.url.indexOf('#')) : '';
    // Use a matching paragraph rather than showing the title and the search
    // indexer's alternative spellings as part of the preview.
    const excerpt =
      entry.summary && normalize(entry.title).includes(term)
        ? undefined
        : cleanExcerpt(section?.excerpt ?? fragment.excerpt, entry.title);
    matches.set(path, { ...entry, url: entry.url + hash, excerpt });
    used.add(path);
  }
  return [...matches.values()];
}
