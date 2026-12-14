import { createHash } from 'node:crypto';
import { copyFile, mkdir, readFile, readdir, stat, unlink } from 'node:fs/promises';
import { dirname, join } from 'node:path';

const root = process.cwd();
const sourceCname = join(root, 'docs', 'CNAME');
const outputCname = join(root, 'dist', 'CNAME');
const expectedDomain = 'www.allenge.me';

const cname = (await readFile(sourceCname, 'utf8')).trim();
if (cname !== expectedDomain) {
  throw new Error(`docs/CNAME must remain ${expectedDomain}; received ${JSON.stringify(cname)}.`);
}

await mkdir(join(root, 'dist'), { recursive: true });
await copyFile(sourceCname, outputCname);

let compatibilityBytes = 0;
async function copyCompatibilityFile(sourceRelative, destinationRelative) {
  const source = join(root, sourceRelative);
  const destination = join(root, 'dist', destinationRelative);
  await mkdir(dirname(destination), { recursive: true });
  await copyFile(source, destination);
  compatibilityBytes += (await stat(source)).size;
}

const legacyMedia = JSON.parse(await readFile(join(root, 'tests', 'fixtures', 'legacy-media.json'), 'utf8'));
const requiredCompatibilityFiles = [];
for (const { source, sha256, paths } of legacyMedia.files) {
  const sourceBytes = await readFile(join(root, source));
  const actualHash = createHash('sha256').update(sourceBytes).digest('hex');
  if (actualHash !== sha256) {
    throw new Error(`Legacy media source changed: ${source} (expected ${sha256}, received ${actualHash}).`);
  }
  for (const destination of paths) {
    await copyCompatibilityFile(source, destination);
    requiredCompatibilityFiles.push(destination);
  }
}

const astroAssets = join(root, 'dist', '_assets');
for (const name of await readdir(astroAssets)) {
  if (/\.(?:jpe?g|png)$/i.test(name)) await unlink(join(astroAssets, name));
}

for (const required of [
  'dist/index.html',
  'dist/en/index.html',
  'dist/notes/index.html',
  'dist/notes/search/index.html',
  ...requiredCompatibilityFiles.map((path) => `dist/${path}`),
]) {
  await stat(join(root, required));
}

console.log(`Combined output prepared with CNAME ${expectedDomain}; legacy compatibility files add ${(compatibilityBytes / (1024 * 1024)).toFixed(1)} MiB across ${requiredCompatibilityFiles.length} paths.`);
