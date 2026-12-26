// Local review only. Never execute input or run Git mutations.
import { createHash } from 'node:crypto';
import { execFileSync } from 'node:child_process';
import { existsSync, lstatSync, mkdirSync, mkdtempSync, readFileSync, readdirSync, realpathSync, writeFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import sharp from 'sharp';
import { stringify } from 'yaml';

const root = dirname(dirname(fileURLToPath(import.meta.url)));
const base = join(root, 'tmp');
const git = (...args) => execFileSync('git', args, { cwd: root, encoding: 'utf8' }).trim();
function requireThat(ok, message) {
  if (!ok) throw new Error(message);
}
function directory(path) {
  requireThat(realpathSync(path) === path && lstatSync(path).isDirectory(), 'Unexpected directory or symlink');
}
function regular(path, max = 32 * 1024 * 1024) {
  const stat = lstatSync(path);
  requireThat(stat.isFile() && stat.nlink === 1 && stat.size <= max && realpathSync(path) === path, 'Unsafe input file');
  return readFileSync(path);
}
function keys(value, names) {
  requireThat(value && Object.getPrototypeOf(value) === Object.prototype &&
    Object.keys(value).sort().join('|') === names.split(' ').sort().join('|') &&
    names.split(' ').every(name => Object.hasOwn(value, name)), 'Unexpected fields');
}
// A slash between words or on its own is punctuation. A rooted path can
// start after punctuation too, including inside Chinese parentheses.
const localPath = /(?:^|[^\p{L}\p{N}_])(?:\/(?=\S)|(?:~|\.\.?)\/)|[a-z]:[\\/]|\\\\/iu;
function pair(value, length = 220) {
  keys(value, 'zh en');
  for (const text of [value.zh, value.en]) {
    requireThat(typeof text === 'string' && text.trim() && text.length <= length &&
      !/[<>\x00-\x09\x0b-\x1f\u202a-\u202e\u2066-\u2069]|(?:https?|file|data|javascript):/iu.test(text) &&
      !localPath.test(text),
    'Expected plain bilingual text without links or paths');
  }
}
const slug = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;
const json = value => Buffer.from(JSON.stringify(value, null, 2) + '\n');

export async function prepare(input, image, projects) {
  const { kind, id, date } = input;
  requireThat(typeof id === 'string' && id.length <= 64 && slug.test(id), 'Invalid id');
  const files = new Map();
  if (kind === 'photo') {
    keys(input, 'kind id alt caption rights');
    requireThat(input.rights === 'cleared' && image && image.length <= 25_000_000 &&
      image[0] === 255 && image[1] === 216 && image[2] === 255, 'Expected one cleared JPEG');
    pair(input.alt);
    pair(input.caption, 100);
    const bytes = await sharp(image, { limitInputPixels: 50000000, failOn: 'warning' })
      .rotate().resize({ width: 2400, height: 2400, fit: 'inside', withoutEnlargement: true })
      .webp({ quality: 90 }).toBuffer();
    const metadata = await sharp(bytes).metadata();
    requireThat(!metadata.exif && !metadata.xmp && !metadata.iptc, 'Unexpected media metadata');
    files.set('src/assets/photos/album/' + id + '.webp', bytes);
    files.set('src/data/album/' + id + '.json', json({ caption: input.caption, alt: input.alt }));
    return files;
  }
  requireThat(!image && typeof date === 'string' && /^\d{4}-\d\d-\d\d$/.test(date) &&
    new Date(date).toISOString().slice(0, 10) === date, 'Expected a calendar date and no attachment');
  if (kind === 'progress') {
    keys(input, 'kind id date text project');
    pair(input.text);
    requireThat(typeof input.project === 'string' && slug.test(input.project) && projects.has(input.project), 'Unknown project');
    files.set('src/data/progress/' + id + '.json', json({ date, text: input.text, href: '/projects/' + input.project + '/' }));
  } else {
    requireThat(kind === 'essay', 'Unknown entry type');
    keys(input, 'kind id date title description tags body');
    pair(input.title, 90);
    pair(input.description);
    pair(input.body, 50000);
    requireThat(Array.isArray(input.tags) && input.tags.length <= 6, 'Invalid tags');
    for (const tag of input.tags) {
      pair(tag, 32);
      requireThat(Object.values(tag).every(value => /^[\p{L}\p{N} -]+$/u.test(value)), 'Invalid tag');
    }
    const route = date.replaceAll('-', '/') + '/' + id;
    for (const locale of ['zh', 'en']) {
      const fields = lang => ({ title: input.title[lang], description: input.description[lang], tags: input.tags.map(tag => tag[lang]) });
      const data = locale === 'zh' ? { slug: route, ...fields('zh'), date, lang: 'zh', en: fields('en') } : { slug: route };
      // Only paragraph breaks survive. Encode Markdown, HTML and MDX punctuation as text.
      const body = input.body[locale].split(/\n\s*\n/).map(p =>
        p.trim().replace(/[^\p{L}\p{N}\s]/gu, ch => '&#' + ch.codePointAt(0) + ';')).join('\n\n');
      const path = 'src/content/' + (locale === 'zh' ? 'posts/' : 'essays/') + id + '.md';
      files.set(path, Buffer.from('---\n' + stringify(data) + '---\n\n' + body + '\n'));
    }
  }
  return files;
}

function hashParts(parts) {
  const h = createHash('sha256');
  for (const part of parts) h.update(String(Buffer.byteLength(part)) + ':').update(part);
  return h.digest('hex');
}
export function version(head, source, image, files, output) {
  return hashParts([head, source, image ?? '', ...[...files].flat(), output]);
}
export function approved(actual, expected, token) {
  requireThat(/^[a-f0-9]{64}$/.test(actual) && actual === expected && token === 'approve-local-' + actual,
    'Missing approval or version changed. Review again.');
}
function outputHash(path) {
  directory(path);
  const entries = readdirSync(path).sort().flatMap(name => {
    const file = join(path, name);
    return [name, lstatSync(file).isDirectory() ? outputHash(file) : hashParts([regular(file)])];
  });
  return hashParts(entries);
}

async function main([command, name, token, ...extra]) {
  process.umask(0o077);
  requireThat(process.cwd() === root && !extra.length && ['init','preview','check'].includes(command), 'Use init, preview or check');
  requireThat(git('branch','--show-current') && !['main','master','gh-pages'].includes(git('branch','--show-current')), 'Use an isolated branch');
  requireThat(!git('status','--porcelain','--untracked-files=all') && !git('ls-files','tmp'), 'Start from a clean commit');
  requireThat(git('check-ignore','tmp/review-test/probe') === 'tmp/review-test/probe', 'Review directory must be ignored');
  if (!existsSync(base)) mkdirSync(base);
  directory(base);
  if (command === 'init') {
    requireThat(!name, 'init takes no path');
    console.log(mkdtempSync(join(base, 'review-')));
    return;
  }
  requireThat(/^review-[a-zA-Z0-9]{6}$/.test(name), 'Use the review folder name only');
  const folder = join(base, name);
  directory(folder);
  const stat = lstatSync(folder);
  requireThat(!(stat.mode & 0o077) && stat.uid === process.getuid(), 'Expected a private directory');
  const stage = join(folder, 'site');
  const marker = join(folder, 'version');
  const source = regular(join(folder, 'entry.json'), 400000);
  const photo = join(folder, 'photo.jpg');
  const image = readdirSync(folder).includes('photo.jpg') ? regular(photo) : undefined;
  const allowed = ['entry.json','photo.jpg', ...(command === 'check' ? ['site','version'] : [])];
  requireThat(readdirSync(folder).every(file => allowed.includes(file)), 'Unexpected file or reused review folder');
  const head = git('rev-parse', 'HEAD');
  const tracked = git('ls-files','-z').split('\0').filter(Boolean);
  const projects = new Set(tracked.filter(path => /^src\/content\/projects\/[^/]+\.md$/.test(path)).map(path => path.split('/').pop().slice(0, -3)));
  const files = await prepare(JSON.parse(source.toString()), image, projects);
  for (const path of files.keys()) {
    requireThat(!tracked.includes(path) && !existsSync(join(root, path)), 'Entry already exists');
  }
  if (command === 'preview') {
    requireThat(!token, 'Preview takes no approval');
    mkdirSync(stage);
    const put = (path, bytes) => {
      mkdirSync(dirname(join(stage, path)), { recursive: true });
      writeFileSync(join(stage, path), bytes, { flag: 'wx' });
    };
    const noteDates = {};
    for (const path of tracked) {
      if (!/^(src\/|scripts\/|tests\/fixtures\/|public\/|docs\/CNAME$|[^/]+\.(ts|json)$)/.test(path) ||
          /\/(drafts?|private|pending)\//i.test(path)) continue;
      put(path, regular(join(root, path)));
      // Match prepare-notes' last modification rule at the exact reviewed commit.
      // No repository handles or source paths supplied by the entry cross into the build.
      if (path.startsWith('src/content/notes/') && path.endsWith('.md')) {
        noteDates[path] = git('--literal-pathspecs', 'log', '--follow', '--diff-filter=M', '-1', '--format=%cI', head, '--', path) || null;
      }
    }
    for (const [path, bytes] of files) put(path, bytes);
    execFileSync('npm', ['run','verify'], { cwd: stage, stdio: 'inherit',
      env: { ...process.env, npm_config_offline: 'true', ASTRO_TELEMETRY_DISABLED: '1',
        ALLENGE_PREVIEW_NOTE_DATES: JSON.stringify(noteDates) } });
  }
  directory(stage);
  for (const [path, bytes] of files) requireThat(regular(join(stage, path)).equals(bytes), 'Staged content changed');
  const digest = version(head, source, image, files, outputHash(join(stage, 'dist')));
  if (command === 'preview') writeFileSync(marker, digest, { flag: 'wx' });
  else approved(digest, regular(marker).toString(), token);
  console.log({ head, digest, stage, additions: [...files.keys()] });
  console.log(command === 'check' ? 'Local version matches. Nothing copied or published.' : 'Review the additions and local dist before approval.');
}
if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  main(process.argv.slice(2)).catch(error => {
    console.error(error instanceof SyntaxError ? 'Invalid entry JSON' : error.message);
    process.exitCode = 1;
  });
}
