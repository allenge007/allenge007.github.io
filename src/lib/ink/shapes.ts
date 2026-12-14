import { samplePlate, type Plate } from './plates.ts';
import { hoursSinceUpdate } from '../../data/studio.ts';

// Sketches share an 800 × 600 coordinate system. The cover is stretched to
// the page. Subsequent plates are fitted without distorting their geometry.
export const views = [
  'cover',
  'fold',
  'network',
  'notebook',
  'dusk',
  'timeline',
  'group',
  'review',
  'recall',
  'reading',
  'compute',
] as const;
export type View = (typeof views)[number];
export const budgets = { mobile: 10150, desktop: 15820 };
type Dot = [x: number, y: number, depth: number, opacity: number];
type Sampler = (u: number, v: number, r: number, index: number) => Dot;
const { sin, cos, PI, sqrt, floor } = Math;
const turn = 2 * PI;

// A continuous folded sheet. Its denser edges leave a quiet area for the title.
const cover: Sampler = (u, v, r, i) => {
  const t = u * turn;
  // Seven ribbons already exist in the opening. Each has a permanent row ID.
  const a = ((i % 7) - 3 + (v - 0.5) * (0.46 + 0.35 * r)) / 3.18;
  const twist = 3 * t + 0.68 + a * 0.8;
  const radius = 356 + 25 * sin(4 * t + 0.6) + a * (68 + 46 * cos(twist));
  const x = 400 + cos(t) * radius + 14 * sin(3 * t);
  const y =
    290 +
    216 * sin(t) -
    42 * cos(t) +
    28 * sin(4 * t + 1.4) +
    a * (49 + 36 * sin(twist)) +
    18 * sin(twist + a * 2.4);
  return [x, y, 0.65 * cos(twist) + 0.35 * a, 0.32 + 0.63 * cos(t) ** 2];
};

const dusk: Sampler = (u, v, r) => [800 * u, 600 * v, r * 2 - 1, 0.94];

export const lanes = hoursSinceUpdate.map((hours) => 96 + 608 * (1 - hours / 24));
const timeline: Sampler = (u, v, r, i) => {
  const k = i % lanes.length;
  const node = lanes[k];
  const x = r < 0.3 ? node + cos(u * turn) * v * 11 : 96 + u * 608;
  const wave = sin(x / 30 + k * 4) * 3;
  const amplitude = 4 + 19 * Math.exp(-((x - node) ** 2) / 4000);
  const y = 115 + k * 60 + (r < 0.3 ? sin(u * turn) * v * 11 : (v - 0.5) * amplitude + wave);
  return [x, y, 0.45, r < 0.3 ? 0.84 : x < node ? 0.48 : 0.09];
};

const group: Sampler = (u, v, r, i) => {
  const row = (i % 3) - 1;
  const t = (1 - cos(u * PI)) / 2;
  const a = 215 * row * (1 - t);
  const x = 114 + 518 * u;
  const y = 300 + 0.8 * a + (v - 0.5) * (20 + 60 * sin(PI * u) ** 2) + 17 * sin(2 * PI * u) * (1 - u);
  const size = r < 0.24 ? 39 : 28;
  if (r < 0.41)
    return [
      (r < 0.24 ? 632 : 114) + size * cos(turn * u) * sqrt(v),
      300 + (r < 0.24 ? 0 : row * 172) + size * sin(turn * u) * sqrt(v),
      0.52,
      0.77,
    ];
  return [x, y, 0.05, 0.4];
};

const review: Sampler = (u, v, r, i) => {
  const copy = i % 2;
  const line = floor(v * 12);
  const width = 228 - ((line * 29) % 85);
  const x = 103 + copy * 336 + u * width;
  const y = 166 + line * 23 + r * 4;
  return [x, y, 0.4, [3, 4, 8].includes(line) ? 0.86 : 0.16];
};

const recall: Sampler = (u, v, r, i) => {
  const a = u * turn;
  const radius =
    i % 3 ? sqrt(52 ** 2 + v * (77 ** 2 - 52 ** 2)) : 104 + floor(r * 5) * 34 + (v - 0.5) * 6;
  return [400 + radius * cos(a), 292 + radius * sin(a), cos(a) * 0.6, i % 3 ? 0.53 : 0.42];
};

const reading: Sampler = (u, v, r, i) => {
  const page = i % 4;
  const a = 334 * u;
  const b = 256 * v;
  const offset = (3 - page) * 51;
  return [
    353 + a - 0.9 * b,
    77 + 0.41 * a + 0.47 * b + offset,
    page / 4,
    page === 3 && r < 0.85 && v > 0.18 && v < 0.83 && u > 0.12 && u < 0.84 && (v * 19) % 1 < 0.29
      ? 0.76
      : 0.11,
  ];
};
const compute: Sampler = (u, v, r, i) => {
  const row = floor((i % 12) / 4),
    col = i % 4;
  const x = 322 + (col - row) * 92;
  const y = 97 + (col + row) * 47;
  const side = r < 0.5;
  return [
    x + (u - v) * 71,
    y + (u + v) * 36 + (side ? 0 : 80 * r),
    0.3,
    col === 3 && row === 1 ? 0.86 : side ? 0.23 : 0.11,
  ];
};

const samplers: Record<Exclude<View, Plate>, Sampler> = {
  cover,
  dusk,
  timeline,
  group,
  review,
  recall,
  reading,
  compute,
};

export function sample(view: View, count: number) {
  if (view === 'fold' || view === 'network' || view === 'notebook') return samplePlate(view, count);
  let seed = 0x196091;
  const random = () => (seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 4294967296;
  const data = new Float32Array(count * 4);
  const shape = samplers[view];
  const ribbon = view === 'cover';
  for (let i = 0; i < count; i++) {
    const u = random();
    const v = random();
    const r = random();
    // Concentrate some grains into fine contour lines, leaving a diffuse fringe.
    const line = ribbon && i % 4 < 2;
    const [x, y, z, alpha] = shape(u, line ? Math.round(v * 34) / 34 : v, r, i);
    const grain =
      line || view === 'dusk' ? 0 : view === 'cover' ? 3 + 90 * random() ** 6 : 1 + 44 * random() ** 8;
    data[4 * i] = x + (random() - 0.5) * grain;
    data[4 * i + 1] = y + (random() - 0.5) * grain;
    data[4 * i + 2] = z;
    data[4 * i + 3] = alpha * (line ? 1.04 : 0.83);
  }
  return data;
}

export function coverSVG() {
  const dots = sample('cover', 14602);
  return ['#445994', '#398679', '#345fbd', '#407e82', '#355176', '#586da0', '#648bb0']
    .map((color, row) => {
      const pen = [];
      for (let i = row * 4; i < dots.length; i += 28)
        pen.push('M' + Math.round(dots[i]) + ' ' + Math.round(dots[i + 1]) + 'h.1');
      return (
        '<path fill="none" stroke="' +
        color +
        '" opacity=".84" stroke-width="1.3" stroke-linecap="round" d="' +
        pen.join('') +
        '"/>'
      );
    })
    .join('');
}
