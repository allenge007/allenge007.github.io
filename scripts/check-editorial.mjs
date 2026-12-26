import assert from 'node:assert/strict';
import { readFile, readdir } from 'node:fs/promises';
import sharp from 'sharp';
import { approved, prepare, version } from './editorial.mjs';
import { campusIndex } from '../src/lib/campus.ts';

const text = { zh: '测试', en: 'Test' };
const essay = { id: 'test-entry', kind: 'essay', date: '2026-01-01', body: text, title: text, description: text, tags: [text] };
const progress = { id: 'test', kind: 'progress', date: essay.date, project: 'ai-infra', text };
const projects = new Set(['ai-infra']);
const photo = { id: 'test', kind: 'photo', caption: text, alt: text, rights: 'cleared' };
const image = await sharp({ create: { width: 8, height: 8, channels: 3, background: 'red' } })
  .withExif({ IFD3: { GPSLatitudeRef: 'N', GPSLatitude: '1/1 2/1 3/1' } }).jpeg().toBuffer();
assert.ok((await sharp(image).metadata()).exif);
const converted = await prepare(photo, image);
const bytes = converted.get('src/assets/photos/album/test.webp');
assert.ok(bytes && !(await sharp(bytes).metadata()).exif);
const files = await prepare(essay);
assert.equal(files.size, 2);
assert.equal((await prepare(progress, undefined, projects)).size, 1);
await prepare({ ...essay, body: { zh: '2025 / 2026 学年', en: 'Input/output and A / B' } });
for (const path of ['(/Users/example/note)', '（/tmp/photo）', '(~/draft)', '../note',
  'C:\\Users\\example\\note', 'D:/notes/test', '\\\\server\\share', 'https://example.org/']) {
  await assert.rejects(prepare({ ...essay, body: { ...text, zh: path } }));
}
for (const invalid of [
  { ...essay, id: '../test' }, { ...essay, date: '2026-02-30' }, { ...essay, draft: true },
  { ...essay, body: { ...text, en: '<script>alert(1)</script>' } },
  { ...essay, body: { ...text, zh: '![图](file:///tmp/photo)' } },
  { ...essay, tags: [{ ...text, en: '../test' }] }, { ...progress, project: 'unknown' },
  { ...progress, project: '//example.org' }, { ...progress, href: 'https://example.org/' },
]) await assert.rejects(prepare(invalid, undefined, projects));
await assert.rejects(prepare({ ...photo, rights: 'unknown' }, image));
await assert.rejects(prepare(photo, Buffer.from('<svg/>')));
const digest = version('head', 'source', null, files, 'output');
const ticket = 'approve-local-' + digest;
approved(digest, digest, ticket);
assert.throws(() => approved(digest, digest));
for (const changed of [
  version('new', 'source', null, files, 'output'),
  version('head', 'changed', null, files, 'output'),
  version('head', 'source', image, files, 'output'),
  version('head', 'source', null, converted, 'output'),
  version('head', 'source', null, files, 'changed'),
]) assert.throws(() => approved(changed, digest, ticket));

const noon = Date.parse('2026-12-12T04:00:00Z');
const before = Date.parse('2026-12-12T15:59:59Z');
assert.equal(campusIndex('daily', 3, 1, noon), campusIndex('daily', 3, 1, before));
assert.notEqual(campusIndex('daily', 3, 1, before), campusIndex('daily', 3, 1, before + 1000));
assert.equal(campusIndex('fixed', 3, 1, before), 1);
assert.equal(campusIndex('fixed', 3, 4, before), 0);

for (const file of await readdir('dist/_assets')) {
  if (!/\.(webp|avif)$/i.test(file)) continue;
  const meta = await sharp('dist/_assets/' + file).metadata();
  assert.ok(!meta.exif && !meta.xmp && !meta.iptc, 'Metadata in ' + file);
}
const catalog = JSON.parse(await readFile('dist/search/catalog.json', 'utf8'));
for (const { url, kind } of catalog.en) {
  if (kind !== 'note') continue;
  const page = await readFile('dist' + url + 'index.html', 'utf8');
  assert.equal(page.match(/<h1\b/g)?.length, 1, url);
  if (page.includes('class="notes-comments"')) assert.match(page, /class="notes-comments" aria-label="Comments"/);
}
for (const prefix of ['', 'en/']) {
  const home = await readFile('dist/' + prefix + 'index.html', 'utf8');
  assert.doesNotMatch(home, /waimai\/|test-entry|unfinished coursework/);
  for (const name of await readdir('src/content/reports')) {
    const slug = name.replace(/\.md$/, '');
    const headings = async locale => (await readFile('dist/' + locale + 'projects/' + slug + '/index.html','utf8')).match(/<h2 id=/g)?.length;
    assert.ok(await headings(prefix));
    assert.equal(await headings(prefix), await headings(''));
  }
}
console.log('Verified local approval binding, data and photo boundaries, campus dates and paired reports.');
