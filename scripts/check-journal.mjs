import assert from 'node:assert/strict';
import { readFile, readdir, access } from 'node:fs/promises';
import { join } from 'node:path';
import { parse as parseYaml } from 'yaml';
import { siteConfig } from '../site.config.ts';
import { orderProjects } from '../src/data/studies.ts';
import { hoursSinceUpdate, studioEvents, windows } from '../src/data/studio.ts';
import { drawPlate, pointsPerLane, tracks } from '../src/lib/ink/plates.ts';
import { budgets, sample, views } from '../src/lib/ink/shapes.ts';
import {
  captionOpacity,
  cityPin,
  cityScatter,
  particleMix,
  scenePosition,
} from '../src/lib/ink/timing.ts';

const read = (...parts) => readFile(join(...parts), 'utf8');
const plates = ['fold', 'network', 'notebook'];
const sizes = [budgets.mobile, budgets.desktop];

for (const scene of views) {
  const first = sample(scene, sizes[0]);
  const full = sample(scene, sizes[1]);
  assert.deepEqual(
    first,
    full.subarray(0, first.length),
    scene + ' must keep its point order when resizing',
  );
  assert.equal(full.length, 4 * sizes[1]);
  assert.ok(full.every(Number.isFinite), scene + ' has invalid coordinates');
  if (plates.includes(scene)) {
    const geometry = drawPlate(scene);
    assert.ok(
      geometry.length > 1000 && geometry.length <= sizes[0],
      scene + ' does not fit mobile point budget',
    );
    const outOfBounds = geometry.some(
      ([x, y, z, p]) => x < 0 || x > 800 || y < 0 || y > 600 || Math.abs(z) > 1.1 || p < 0 || p >= 5,
    );
    assert.ok(!outOfBounds, scene + ' marks escape the drawing surface');
    const still = await read('dist', 'ink', scene + '.svg');
    assert.equal(
      (still.match(/M\d/g) || []).length,
      geometry.length,
      scene + ' fallback does not match real geometry',
    );
  }
}

// Each of the seven opening paths has a destination on the monitor.
const desk = drawPlate('fold');
assert.equal(tracks.length, 7);
assert.equal(hoursSinceUpdate.length, tracks.length);
assert.deepEqual(
  windows.map((hours) => studioEvents.filter(({ age }) => age <= hours).length),
  [1, 2, 3],
);
for (const { age, group } of studioEvents) {
  assert.ok(hoursSinceUpdate[Number(group) - 1] <= age, 'Case event is newer than the timeline');
}
for (let column = 0; column < pointsPerLane; column++) {
  const offset = column * tracks.length;
  tracks.forEach((active, row) => {
    const [x, y, , ink] = desk[offset + row];
    assert.equal(Math.floor(ink), active ? 3 : 2);
    if (row) assert.ok(y > desk[offset + row - 1][1], 'Overlapping task lines');
    if (column) assert.ok(x > desk[offset + row - tracks.length][0], 'Broken task timeline');
  });
}

// Read the author's choices independently of Astro. Missing fields during a
// content schema change must not silently drop or double up a selected work.
const directory = join('src', 'content', 'projects');
const entries = [];
for (const name of await readdir(directory, { recursive: true })) {
  if (!/\.mdx?$/.test(name)) continue;
  const front = (await read(directory, name)).match(/^---\r?\n([\s\S]*?)\r?\n---(?:\r?\n|$)/);
  assert.ok(front, 'Missing project metadata in ' + name);
  const data = { order: 100, illustration: 'notebook', featured: false, ...parseYaml(front[1]) };
  entries.push({ data });
}
const selected = orderProjects(entries.filter(({ data }) => data.featured));
const featured = siteConfig.sectionFlags.projects ? selected : [];
const expected = ['cover', ...featured.map(({ data }) => data.illustration), 'dusk'];
assert.equal(
  new Set(entries.map(({ data }) => data.slug)).size,
  entries.length,
  'Duplicate project slug',
);

for (const locale of ['', 'en']) {
  const home = await read('dist', locale, 'index.html');
  const regions = [...home.matchAll(/<section\b([^>]*class="scene [^>]+)>([\s\S]*?)<\/section>/g)];
  const sections = regions.map(([, attributes, content], i) => {
    const view = attributes.match(/data-view="([^"]+)"/)?.[1];
    assert.ok(views.includes(view), 'Every section, including new work, must have a view');
    assert.equal((content.match(/data-copy[\s>]/g) || []).length, 1, view + ' needs one caption');
    assert.equal((content.match(/data-drawing[\s>]/g) || []).length, 1, view + ' needs one drawing');
    if (plates.includes(view)) {
      assert.ok(content.includes('src="/ink/' + view + '.svg"'), 'No fallback for ' + view);
      const slug = attributes.match(/\bid="([^"]+)"/)?.[1];
      assert.equal(slug, featured[i - 1]?.data.slug, 'Unexpected project at home position ' + i);
      assert.ok(
        slug && content.includes('href="/' + (locale ? locale + '/' : '') + 'projects/' + slug + '/"'),
        'Missing article link for ' + view,
      );
    }
    return view;
  });
  assert.deepEqual(sections, expected, 'Expected exactly one screen per selected project');
  const index = await read('dist', locale, 'projects', 'index.html');
  const cards = [...index.matchAll(/<a class="highlight" href="(?:\/en)?\/projects\/([^/]+)\/"/g)];
  assert.deepEqual(
    cards.map(([, slug]) => slug),
    selected.map(({ data }) => data.slug),
  );
  for (const {
    data: { slug, caseStudy },
  } of entries) {
    if (!caseStudy) continue;
    const detail = await read('dist', locale, 'projects', slug, 'index.html');
    assert.ok(
      detail.includes('id="case"') && detail.includes('data-example'),
      'Missing in-page case for ' + slug,
    );
    assert.ok(detail.includes('type="radio"'), 'Expected a native control for ' + slug);
    if (caseStudy === 'studio') {
      for (const { alias } of studioEvents) {
        assert.ok(
          detail.split(alias).length >= 4,
          'Missing alias from diagram, description or example: ' + alias,
        );
      }
    }
  }
  assert.match(
    home,
    /data-scatter="evening"[\s\S]*class="journal-body"[\s\S]*data-outro[\s\S]*data-scatter="city"/,
  );
}

// Arbitrary anchors also represent inserting another featured project. No
// two overlapping sections should ever show copy at the same scroll offset.
for (const anchors of [
  [0, 884],
  [0, 1003, 2079],
  [0, 1120, 2240, 3360],
  [0, 1034, 2230, 3288, 4422, 5460],
]) {
  let previous = -1;
  for (let y = -50; y <= anchors.at(-1) + 50; y++) {
    const p = scenePosition(y, anchors, false);
    assert.ok(Number.isFinite(p) && p >= previous && p <= anchors.length - 1);
    const count = anchors.filter(
      (_, i) => captionOpacity(Math.abs(p - i), i === anchors.length - 1, 0) > 0,
    ).length;
    assert.ok(count <= 1, 'Overlapping copy at ' + y);
    assert.ok(Number.isInteger(scenePosition(y, anchors, true)), 'Detail chart failed to settle');
    previous = p;
  }
  anchors.forEach((y, i) => assert.equal(scenePosition(y, anchors, false), i));
}
for (const a of ['cover', ...plates])
  for (const b of [...plates, 'dusk']) {
    assert.equal(particleMix(a, b, 0), 0);
    assert.equal(particleMix(a, b, 1), 1);
  }
assert.equal(captionOpacity(0, true, 0.28), 0, 'Photo caption must retire before its background');
assert.equal(cityScatter(0), 1);
assert.equal(cityScatter(1), 0);
assert.ok(cityScatter(0.9) > 0.2, 'The tip of the tower settles too early');
for (const header of [66, 72, 80]) {
  for (let space = -460; space <= 600; space++) {
    const title = { top: 65, bottom: 108 };
    const y = cityPin(space, header, title);
    assert.ok(y <= space + 8, 'Riverbank is below the viewport');
    assert.ok(y + title.bottom < header || y + title.top > header, 'Pinned title cut off');
  }
}
const css = await read('src', 'components', 'InkStory.astro');
const span = Number(css.match(/--exit-span:\s*([\d.]+)/)?.[1]);
const overlap = Number(css.match(/margin-bottom:\s*calc\(var\(--screen\) \* -([\d.]+)\)/)?.[1]);
// Positions relative to the bottom of the header, in reading viewport heights.
// Full photo first, room for text by mid-dissolve, no extra screen at the end.
const directoryTop = (exit) => 1 + span * (1 - exit) - overlap;
assert.ok(directoryTop(0) >= 1.1, 'The journal covers the photo before it begins to dissolve');
assert.ok(directoryTop(0.5) < 0.65, 'Directory is late entering the dissolving photo');
assert.ok(directoryTop(1) >= 0 && directoryTop(1) <= 0.06, 'Excess whitespace after the sunset');
assert.doesNotMatch(css, /\.story-home\[data-enhanced\]\s*\+/, 'A script can separate story and journal');
assert.doesNotMatch(
  css,
  /\[data-copy\]:focus-within\s*\{\s*opacity: 1/,
  'Focused caption can leak onto the next screen',
);
for (const file of ['static-reading.html', 'static-report.html', 'frame-check.html']) {
  await assert.rejects(access(join('dist', file)), { code: 'ENOENT' }, 'QA page in public output');
}
console.log(
  'Verified native drawings, static fallbacks, bilingual project scenes, reading order, and photo exit overlap.',
);
