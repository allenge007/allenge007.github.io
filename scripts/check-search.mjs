import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { join } from 'node:path';
import { localMatches, suggestions, withFragments } from '../src/lib/search/matches.ts';

const output = (path) => readFile(join('dist', path), 'utf8');
const catalogs = JSON.parse(await output('search/catalog.json'));
const fftPath = '/notes/math/signals_and_systems/FFT/';

for (const locale of ['zh', 'en']) {
  const entries = catalogs[locale];
  const prefix = locale === 'en' ? '/en' : '';
  const fft = prefix + fftPath;
  assert.equal(entries.filter(row => row.kind === 'note').length, 35);
  assert.ok(entries.length);
  assert.equal(entries.length, new Set(entries.map((row) => row.url)).size);
  for (const row of entries) {
    assert.match(row.url, /^\/(?!\/)[^?#\\]+\/$/);
    assert.doesNotMatch(row.url, /(?:drafts?|\.hidden|My_Blog|\.\.)/i);
    assert.ok(row.title?.trim());
    const page = await output(join(row.url, 'index.html'));
    assert.doesNotMatch(page, /<meta name="robots" content="noindex/);
    assert.equal(page.split('id="journal-search"').length, 2, 'Search dialog on ' + row.url);
    assert.ok(page.includes('role="combobox"') && page.includes('id="find-options"'));
    assert.ok(page.includes('class="search-link"'), 'Search link on ' + row.url);
    if (row.kind !== 'page') {
      const kind = row.kind === 'note' ? 'notes' : row.kind;
      assert.ok(page.includes('data-pagefind-filter="kind:' + kind + '"'), 'Filter on ' + row.url);
    }
  }
  const infra = prefix + '/projects/ai-infra/';
  const find = (query, scope = 'all') => localMatches(entries, scope, query);
  for (const query of ['Horon', 'AI Infra', 'memory hub', 'AI-Infra', '显存']) {
    assert.equal(find(query)[0]?.url, infra);
  }
  assert.equal(find('Protein Studio', 'project')[0]?.url, prefix + '/projects/protein-studio/');
  assert.equal(find('FFT', 'note')[0]?.url, fft);
  assert.ok(find('傅里叶', 'note').some((row) => row.url === fft));
  for (const query of ['期末周', 'Surviving finals week']) {
    assert.equal(find(query, 'post')[0]?.url, prefix + '/blog/2026/01/15/2026.1.15/');
  }
  assert.equal(find('takeout', 'post')[0]?.url, prefix + '/blog/2025/06/12/waimai/');
  assert.ok(!suggestions(entries, 'post').some(row => row.url.includes('/waimai/')));
  assert.deepEqual(find('Horon', 'post'), []);
  assert.deepEqual(find('   '), []);
  assert.ok(suggestions(entries, 'note').every((row) => row.kind === 'note'));
  assert.ok(suggestions(entries, 'all').some((row) => row.kind === 'project'));

  assert.deepEqual(withFragments(entries, [], [
    { url: fft, excerpt: '<mark>zzz</mark>', content: 'A short variable zzz' },
  ], 'all', 'zzzzqxsnoresult82477'), []);

  const relevant = {
    url: infra,
    excerpt: '<mark>Horon</mark>',
    sub_results: [{ title: 'Recall', url: infra + '#heading-recall', excerpt: '<mark>Horon</mark>' }],
  };
  const duplicate = { url: (prefix ? '' : '/en') + '/projects/ai-infra/', excerpt: 'Duplicate' };
  const external = { url: 'https://example.com/', excerpt: 'Not a search destination' };
  const merged = withFragments(entries, find('Horon'), [duplicate, external, relevant], 'all', 'Horon');
  assert.equal(merged[0].url, infra + '#heading-recall');
  assert.equal(merged.filter((row) => row.url.includes('ai-infra')).length, 1);
  assert.ok(merged.every((row) => row.url.startsWith('/')));
  // A deep hit in a long note must keep its precise, once-encoded heading.
  const note = '/notes/cs/os/chapter3/';
  const anchor = '8-死锁恢复';
  const section = {
    title: '8. 死锁恢复',
    url: note + '#' + encodeURIComponent(anchor),
    excerpt: '<mark>死锁恢复</mark>',
  };
  const hit = { url: note, excerpt: section.excerpt, sub_results: [section] };
  const deep = withFragments(entries, [], [hit], 'note', '死锁恢复');
  assert.equal(deep[0]?.url, prefix + section.url);
  assert.ok((await output(prefix + note + 'index.html')).includes('id="' + anchor + '"'));
  assert.ok((await output(note + 'index.html')).includes('id="' + anchor + '"'));
  assert.deepEqual(
    withFragments(
      entries,
      [],
      [{ url: fft, excerpt: '分别<mark>显</mark>示和保<mark>存</mark>' }],
      'all',
      '显存',
    ),
    [],
  );
}
for (const page of ['search/', 'notes/search/', 'en/notes/search/', 'en/search/']) {
  assert.match(await output(page + 'index.html'), /pagefind-ui\.js/);
}
console.log(
  'Verified search destinations, scope filters, aliases, bilingual ranking and fallback routes.',
);
