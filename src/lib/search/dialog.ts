import type { SearchEntry } from './catalog';
import {
  localMatches,
  suggestions,
  withFragments,
  type Fragment,
  type Match,
  type Scope,
} from './matches';

type Pagefind = {
  init(): Promise<void>;
  mergeIndex(
    path: string,
    options: { language: string; baseUrl: string; indexWeight: number },
  ): Promise<void>;
  search(
    text: string,
    options: { filters?: { kind: string } },
  ): Promise<{ results: { data(): Promise<Fragment> }[] }>;
};

async function loadTextIndex(english: boolean) {
  const path = '/pagefind/pagefind.js';
  const index: Pagefind = await import(/* @vite-ignore */ path);
  await index.init();
  // The essays and courses have a single original language, including on
  // the English side of the site.
  if (english) {
    await index.mergeIndex(new URL('/pagefind/', location.href).href, {
      language: 'zh-cn',
      baseUrl: '/',
      indexWeight: 0.8,
    });
  }
  return index;
}

export function mountSearch(dialog: HTMLDialogElement) {
  const lang = dialog.dataset.locale === 'en' ? 'en' : 'zh';
  const zh = lang === 'zh';
  const labels = zh
    ? { page: '页面', note: '笔记', project: '项目', post: '写作' }
    : { page: 'Page', note: 'Notes', project: 'Project', post: 'Writing' };
  const input = dialog.querySelector('input')!;
  const reset = dialog.querySelector<HTMLButtonElement>('.find-clear')!;
  const dismiss = dialog.querySelector<HTMLButtonElement>('.find-dismiss')!;
  const status = dialog.querySelector<HTMLElement>('.find-status')!;
  const message = dialog.querySelector<HTMLElement>('.find-message')!;
  const box = dialog.querySelector<HTMLElement>('.find-scroll')!;
  const options = dialog.querySelector<HTMLElement>('#find-options')!;
  const more = dialog.querySelector<HTMLButtonElement>('.find-more')!;
  const template = dialog.querySelector('template')!;
  const scopes = [...dialog.querySelectorAll<HTMLButtonElement>('[data-scope]')];
  const start: SearchEntry[] = JSON.parse(dialog.dataset.initial!);
  let catalog = start;
  let listReady: Promise<boolean> | undefined;
  let textReady: Promise<Pagefind | null> | undefined;
  let scope: Scope = 'all';
  let selected = 0;
  let version = 0;
  let limit = 8;
  let timer: number;
  let loadMore: (() => Promise<void>) | undefined;
  let current: Match[] = [];
  let composing = false;
  let opener: HTMLElement | null;

  function warm() {
    listReady ??= fetch('/search/catalog.json')
      .then(async (response) => {
        if (!response.ok) throw Error('catalog');
        const entries = (await response.json())[lang] as SearchEntry[];
        if (
          !Array.isArray(entries) ||
          entries.some((e) => !/^\/(?!\/)/.test(e.url) || e.url.includes('\\'))
        )
          return false;
        catalog = entries;
        return true;
      })
      .catch(() => false);
    if (import.meta.env.PROD) textReady ??= loadTextIndex(!zh).catch(() => null);
  }

  function select(index: number, reveal = true) {
    const rows = options.children;
    rows[selected]?.setAttribute('aria-selected', 'false');
    if (!rows.length) {
      input.removeAttribute('aria-activedescendant');
      selected = 0;
      return;
    }
    selected = (index + rows.length) % rows.length;
    const row = rows[selected] as HTMLAnchorElement;
    row.setAttribute('aria-selected', 'true');
    input.setAttribute('aria-activedescendant', row.id);
    if (reveal) {
      const rect = row.getBoundingClientRect();
      const view = box.getBoundingClientRect();
      if (rect.bottom > view.bottom) box.scrollTop += rect.bottom - view.bottom + 6;
      else if (rect.top < view.top) box.scrollTop += rect.top - view.top - 6;
    }
  }

  function paint(results: Match[], feedback: string, hint = '') {
    const active = current[selected]?.url.split('#')[0];
    current = results;
    const fragment = document.createDocumentFragment();
    results.slice(0, limit).forEach((item, i) => {
      const link = template.content.firstElementChild!.cloneNode(true) as HTMLAnchorElement;
      link.href = item.url;
      link.dataset.kind = item.kind;
      link.id = 'find-result-' + i;
      link.setAttribute('aria-selected', 'false');
      link.querySelector('.find-kind')!.textContent = labels[item.kind];
      link.querySelector('.find-title')!.textContent = item.title;
      const snippet = link.querySelector<HTMLElement>('.find-excerpt')!;
      if (item.excerpt) {
        // Pagefind encodes excerpts. Preserve its highlights but no other tags.
        snippet.innerHTML = item.excerpt.replace(/<(?!\/?mark>)/gi, '&lt;');
        snippet.hidden = !snippet.textContent?.trim() || snippet.textContent?.trim() === item.title;
      } else if (item.summary && input.value.trim()) {
        snippet.textContent = item.summary;
        snippet.hidden = false;
      }
      fragment.append(link);
    });
    options.replaceChildren(fragment);
    more.hidden = results.length <= limit && !loadMore;
    message.hidden = !hint;
    message.textContent = hint;
    status.textContent = feedback;
    const previous = results.findIndex((row) => row.url.split('#')[0] === active);
    select(previous < 0 ? 0 : previous);
  }

  const count = (n: number) =>
    n + (loadMore ? '+' : '') + (zh ? ' 项' : n === 1 ? ' result' : ' results');
  function search() {
    const request = ++version;
    const value = input.value.trim();
    const pending = zh ? '搜索中…' : 'Searching…';
    const empty = zh ? '没有找到匹配内容，试试其他关键词。' : 'No matches. Try another keyword.';
    const valid = () => request === version && dialog.open;
    clearTimeout(timer);
    loadMore = undefined;
    more.disabled = false;
    limit = 8;
    reset.hidden = !input.value;
    current = [];
    box.scrollTop = 0;
    for (const button of scopes)
      button.setAttribute('aria-pressed', String(button.dataset.scope === scope));
    if (!value) {
      const show = () => paint(suggestions(catalog, scope), zh ? '快速访问' : 'Quick links');
      show();
      if (catalog === start)
        void listReady?.then(() => {
          if (valid()) show();
        });
      return;
    }
    // Immediately remove obsolete targets while the text query settles.
    const preview = localMatches(catalog, scope, value);
    paint(preview, pending, preview.length ? '' : pending);
    timer = window.setTimeout(
      async () => {
        const ready = await listReady;
        if (!valid()) return;
        const quick = localMatches(catalog, scope, value);
        if (quick.length && !preview.length) paint(quick, pending);
        const index = await textReady;
        if (!valid()) return;
        if (index && ready) {
          try {
            const kind = scope === 'note' ? 'notes' : scope;
            const response = await index.search(value, kind === 'all' ? {} : { filters: { kind } });
            if (!valid()) return;
            const fetched: Fragment[] = [];
            let next = 0;
            const batch = async () => {
              let results: Match[];
              do {
                const slice = response.results.slice(next, next + 10);
                next += slice.length;
                const block = await Promise.allSettled(slice.map((row) => row.data()));
                if (!valid()) return;
                for (const entry of block) if (entry.status === 'fulfilled') fetched.push(entry.value);
                results = withFragments(catalog, quick, fetched, scope, value);
              } while (results.length <= limit && next < response.results.length);
              loadMore = next < response.results.length ? batch : undefined;
              paint(results, count(results.length), results.length ? '' : empty);
            };
            await batch();
            return;
          } catch {
            if (!valid()) return;
          }
        }
        const notice = ready
          ? zh
            ? '仅标题与关键词'
            : 'Titles only'
          : zh
            ? '索引加载失败'
            : 'Search unavailable';
        paint(
          quick,
          notice,
          quick.length ? '' : ready ? empty : zh ? '暂时无法搜索，请重试。' : 'Please try again.',
        );
      },
      value.length > 1 ? 135 : 280,
    );
  }

  function viewport() {
    if (!dialog.open || !window.visualViewport) return;
    dialog.style.setProperty('--visible-height', window.visualViewport.height + 'px');
    dialog.style.setProperty('--visible-top', window.visualViewport.offsetTop + 'px');
  }

  function open(notes: boolean, trigger?: HTMLElement) {
    if (dialog.open || document.querySelector('dialog[open]')) return;
    opener = trigger ?? (document.activeElement instanceof HTMLElement ? document.activeElement : null);
    scope = notes ? 'note' : 'all';
    input.value = '';
    warm();
    dialog.showModal();
    viewport();
    input.focus({ preventScroll: true });
    search();
  }

  const triggers = 'a[href="/search/"], a[href="/en/search/"], a[href="/notes/search/"], a[href="/en/notes/search/"]';
  for (const link of document.querySelectorAll<HTMLAnchorElement>(triggers)) {
    link.setAttribute('aria-haspopup', 'dialog');
    link.setAttribute('aria-controls', dialog.id);
    if (link.classList.contains('search-link')) link.title = zh ? '搜索  /' : 'Search  /';
    link.setAttribute('aria-keyshortcuts', 'Meta+K Control+K /');
    link.addEventListener('click', (event) => {
      if (
        event.defaultPrevented ||
        event.button ||
        event.metaKey ||
        event.ctrlKey ||
        event.shiftKey ||
        event.altKey
      )
        return;
      event.preventDefault();
      open(link.pathname.endsWith('/notes/search/'), link);
    });
  }
  for (const button of scopes)
    button.addEventListener('click', () => {
      scope = button.dataset.scope as Scope;
      input.focus({ preventScroll: true });
      search();
    });
  reset.addEventListener('click', () => {
    input.value = '';
    input.focus({ preventScroll: true });
    search();
  });
  input.addEventListener('compositionstart', () => {
    composing = true;
    version++;
  });
  input.addEventListener('compositionend', () => {
    composing = false;
    search();
  });
  input.addEventListener('input', () => {
    if (!composing) search();
  });
  more.addEventListener('click', async () => {
    const action = version;
    more.disabled = true;
    const previous = limit;
    limit += 8;
    if (loadMore) await loadMore();
    else paint(current, count(current.length));
    if (version !== action || !dialog.open) return;
    more.disabled = false;
    select(Math.min(previous, current.length - 1));
    input.focus({ preventScroll: true });
  });
  options.addEventListener('pointermove', (event) => {
    if (event.pointerType !== 'mouse') return;
    const row = (event.target as Element).closest('[role="option"]');
    if (row) select(Array.from(options.children).indexOf(row), false);
  });
  options.addEventListener('click', (event) => {
    const link = (event.target as Element).closest('a');
    if (!link || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    dialog.close();
    // Keep the native hash and Back button. Only a search selection should
    // skip the long scroll, not ordinary links in the table of contents.
    if (link.hash && link.pathname === location.pathname && link.search === location.search) {
      const root = document.documentElement;
      root.style.scrollBehavior = 'auto';
      requestAnimationFrame(() => root.style.removeProperty('scroll-behavior'));
    }
  });
  input.addEventListener('keydown', (event) => {
    if (event.isComposing || composing || event.keyCode === 229) return;
    if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
      event.preventDefault();
      if (event.key === 'ArrowDown' && selected === options.children.length - 1 && !more.hidden)
        more.click();
      else select(selected + (event.key === 'ArrowDown' ? 1 : -1));
    }
    if (event.key === 'Enter') {
      event.preventDefault();
      (options.children[selected] as HTMLAnchorElement | undefined)?.click();
    }
  });
  document.addEventListener('keydown', (event) => {
    if (event.defaultPrevented || event.isComposing || event.repeat || event.altKey || event.shiftKey)
      return;
    const mod = event.ctrlKey || event.metaKey;
    const shortcut = mod && event.key.toLowerCase() === 'k';
    const slash = !mod && event.key === '/';
    if (!shortcut && !slash) return;
    if (dialog.open) {
      if (shortcut) {
        event.preventDefault();
        input.select();
      }
      return;
    }
    if (
      document.querySelector('dialog[open]') ||
      (event.target instanceof HTMLElement &&
        (event.target.isContentEditable ||
          event.target.closest('input, textarea, select, [role=textbox]')))
    )
      return;
    event.preventDefault();
    open(location.pathname.includes('/notes/'));
  });
  dismiss.addEventListener('click', () => dialog.close());
  dialog.addEventListener('click', (event) => {
    if (event.target === dialog) dialog.close();
  });
  dialog.addEventListener('keydown', (event) => {
    if (event.key === 'Escape' && !event.isComposing && !composing) {
      event.stopPropagation();
      event.preventDefault();
      dialog.close();
    }
  });
  dialog.addEventListener('close', () => {
    if (dialog.open) return;
    version++;
    composing = false;
    clearTimeout(timer);
    loadMore = undefined;
    current = [];
    opener?.focus({ preventScroll: true });
    void listReady?.then((ok) => {
      if (!ok) listReady = undefined;
    });
    void textReady?.then((index) => {
      if (!index) textReady = undefined;
    });
  });
  window.visualViewport?.addEventListener('resize', viewport);
  window.visualViewport?.addEventListener('scroll', viewport);
}
