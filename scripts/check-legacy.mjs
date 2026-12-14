import { createHash } from 'node:crypto';
import { readFile, readdir } from 'node:fs/promises';
import { join, relative, sep } from 'node:path';
import {
  isLegacyPathname,
  legacyBlogPostRedirects,
  legacyBlogRedirects,
  legacyNotePaths,
} from '../src/lib/legacy-paths.ts';

const root = process.cwd();
const dist = join(root, 'dist');
const origin = 'https://www.allenge.me';
const failures = [];

async function walk(directory) {
  const entries = await readdir(directory, { withFileTypes: true });
  const nested = await Promise.all(entries.map(async (entry) => {
    const absolute = join(directory, entry.name);
    return entry.isDirectory() ? walk(absolute) : [absolute];
  }));
  return nested.flat();
}

function outputPath(pathname) {
  let decoded = pathname;
  try { decoded = decodeURIComponent(pathname); } catch {}
  const clean = decoded.replace(/^\/+|\/+$/g, '');
  return clean ? join(dist, clean, 'index.html') : join(dist, 'index.html');
}

async function assertLegacyRedirect(pathname, target) {
  const page = outputPath(pathname);
  let html;
  try { html = await readFile(page, 'utf8'); }
  catch {
    failures.push(`Missing redirect page: ${relative(dist, page)}`);
    return;
  }
  const absoluteTarget = new URL(target, origin).href;
  if (!/<meta\s+name="robots"\s+content="noindex(?:,\s*follow)?"/i.test(html)) {
    failures.push(`Missing noindex on ${relative(dist, page)}`);
  }
  if (!html.includes(`href="${absoluteTarget}"`)) {
    failures.push(`Canonical URL mismatch on ${relative(dist, page)}; expected ${absoluteTarget}`);
  }
  if (!html.includes(`url=${target}`)) {
    failures.push(`Refresh target mismatch on ${relative(dist, page)}; expected ${target}`);
  }
  if (!html.includes(`<a href="${target}"`)) {
    failures.push(`Clickable redirect target mismatch on ${relative(dist, page)}; expected ${target}`);
  }
  if (!/location\.replace\(target\s*\+\s*location\.search\s*\+\s*location\.hash\)/.test(html)) {
    failures.push(`Query/hash preservation is missing on ${relative(dist, page)}`);
  }
  try { await readFile(outputPath(new URL(target, origin).pathname)); }
  catch { failures.push(`Redirect target does not exist: ${target}`); }
}

async function assertMediaFile({ source, sha256, paths }) {
  let sourceBytes;
  try { sourceBytes = await readFile(join(root, source)); }
  catch { failures.push(`Missing legacy media source: ${source}`); return; }
  const actualHash = createHash('sha256').update(sourceBytes).digest('hex');
  if (actualHash !== sha256) failures.push(`Legacy media source hash changed: ${source}`);
  if (source.includes('.hidden.') || paths.some((path) => path.includes('.hidden.'))) {
    failures.push(`Hidden content must not be included in legacy media: ${source}`);
  }
  for (const path of paths) {
    try {
      const outputBytes = await readFile(join(dist, path));
      if (!sourceBytes.equals(outputBytes)) failures.push(`Legacy media bytes differ: ${path}`);
    } catch {
      failures.push(`Missing legacy media path: ${path}`);
    }
  }
}

const redirectChecks = [
  ...legacyBlogRedirects.flatMap(({ slug, target }) => [
    [`/blog/${slug}/`, target],
    [`/My_Blog/blog/${slug}/`, target],
  ]),
  ...legacyBlogPostRedirects.flatMap(({ slug, target }) => [
    [`/blog/${slug}/`, target],
  ]),
  ['/My_Blog/', '/'],
  ['/My_Blog/blog/', '/blog/'],
  ['/My_Blog/about/about_me/', '/about/'],
  ['/My_Blog/admonitions/', '/notes/admonitions/'],
  ['/My_Blog/code-examples/', '/notes/code-examples/'],
  ['/My_Blog/content-tabs/', '/notes/content-tabs/'],
  ['/My_Blog/cs/ai/minmaxtree.hidden/', '/notes/cs/ai/minmaxtree.hidden/'],
  ['/My_Blog/project/', '/projects/'],
  ['/My_Blog/project/DeepseekCLI/', '/projects/deepseek-cli/'],
  ['/about/about_me/', '/about/'],
  ['/project/', '/projects/'],
  ['/project/DeepseekCLI/', '/projects/deepseek-cli/'],
  ['/project/deepseekcli/', '/projects/deepseek-cli/'],
];

for (const section of ['math', 'cs']) {
  for (const { params, props } of legacyNotePaths(section)) {
    const suffix = params.slug ? `${params.slug}/` : '';
    redirectChecks.push([`/${section}/${suffix}`, props.target]);
    redirectChecks.push([`/My_Blog/${section}/${suffix}`, props.target]);
  }
}

for (const [pathname, target] of redirectChecks) {
  if (!isLegacyPathname(pathname)) failures.push(`Legacy path is not marked for sitemap exclusion: ${pathname}`);
  await assertLegacyRedirect(pathname, target);
}

const legacyMedia = JSON.parse(await readFile(join(root, 'tests', 'fixtures', 'legacy-media.json'), 'utf8'));
await Promise.all(legacyMedia.files.map(assertMediaFile));

const xmlFiles = (await walk(dist)).filter((file) =>
  /^sitemap(?:-\d+)?\.xml$/.test(file.slice(dist.length + 1).split(sep).join('/')));
for (const sitemapFile of xmlFiles) {
  const xml = await readFile(sitemapFile, 'utf8');
  for (const [, location] of xml.matchAll(/<loc>([^<]+)<\/loc>/g)) {
    let pathname;
    try { pathname = new URL(location).pathname; } catch { continue; }
    if (isLegacyPathname(pathname)) failures.push(`Legacy URL found in ${relative(dist, sitemapFile)}: ${location}`);
  }
}
if (!xmlFiles.some((file) => /sitemap-\d+\.xml$/.test(file))) {
  failures.push('No sitemap URL set found under dist/.');
}

if (failures.length) {
  console.error(`Legacy compatibility check failed:\n- ${failures.join('\n- ')}`);
  process.exit(1);
}

console.log(`Verified ${redirectChecks.length} legacy redirects, ${legacyMedia.files.length} SHA-pinned media sources and ${legacyMedia.files.reduce((total, file) => total + file.paths.length, 0)} public media paths, noindex/canonical/query/hash behavior, real redirect targets, and sitemap exclusions.`);
