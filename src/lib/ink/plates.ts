// Coordinates are in a shared 800 × 600 drawing space. Each mark is an
// independent point in space. No image, text texture or silhouette sampling.
export const palette = ['#2b3c54', '#72869b', '#345fbd', '#15806c', '#ba712b'] as const;
export type Point = [x: number, y: number, z: number, ink: number];
export type Position = [x: number, y: number, z: number];
export type Plate = 'fold' | 'network' | 'notebook';
type Curve = (t: number) => Position;
type Surface = (u: number, v: number) => Position;

const [graphite, steel, blue, green, ochre] = [0, 1, 2, 3, 4] as const;
const { PI, sin, cos, sqrt } = Math;
const tau = 2 * PI;
export const tracks = [false, true, false, true, false, false, false] as const;
export const pointsPerLane = 125;
export function trend(i: number, t: number) {
  return i === 1
    ? 1 / (1 + Math.exp((0.29 - t) * 21))
    : i === 3
      ? 0.8 / (1 + Math.exp((0.66 - t) * 24))
      : 0;
}

class Pen {
  marks: Point[] = [];
  private seed = 28674;
  random() {
    this.seed = (Math.imul(this.seed, 1664525) + 1013904223) >>> 0;
    return this.seed / 4294967296;
  }
  dot([x, y, z]: Position, color = 0, opacity = 0.85, scatter = 0.55) {
    const noise = () => (this.random() - 0.5) * scatter;
    // Encode palette index and fractional opacity in the fourth attribute.
    this.marks.push([x + noise(), y + noise(), z, color + Math.min(0.99, opacity)]);
  }
  stroke(length: number, at: Curve, color = 0, opacity = 0.85, step = 3.6, scatter = 0.55) {
    const n = Math.ceil(length / step);
    for (let i = 0; i <= n; i++) this.dot(at(i / n), color, opacity, scatter);
  }
  fill(width: number, height: number, at: Surface, color: number, opacity: number, spacing = 6) {
    for (let y = 0; y < height; y += spacing) {
      for (let x = (Math.round(y / spacing) % 2) * spacing * 0.5; x < width; x += spacing) {
        this.dot(at(x / width, y / height), color, opacity, spacing * 0.3);
      }
    }
  }
  spot([x, y, z]: Position, r: number, color: number, alpha = 0.97) {
    const n = Math.ceil(r * r * 0.46);
    for (let i = 0; i < n; i++) {
      const a = 2.39996 * i;
      this.dot([x + r * sqrt(i / n) * cos(a), y + r * sqrt(i / n) * sin(a), z], color, alpha, 0.35);
    }
  }
  ellipse(
    x: number,
    y: number,
    rx: number,
    ry: number,
    z: number,
    color: number,
    opacity: number,
    step = 4,
  ) {
    this.stroke(
      PI * (rx + ry),
      (t) => [x + rx * cos(t * tau), y + ry * sin(t * tau), z],
      color,
      opacity,
      step,
    );
  }
  rect(
    x: number,
    y: number,
    w: number,
    h: number,
    r: number,
    plane: Surface,
    color: number,
    opacity = 0.92,
    step = 3.6,
  ) {
    for (const sign of [0, 1]) {
      this.stroke(w - 2 * r, (t) => plane(x + r + (w - 2 * r) * t, y + h * sign), color, opacity, step);
      this.stroke(h - 2 * r, (t) => plane(x + w * sign, y + r + (h - 2 * r) * t), color, opacity, step);
    }
    if (r > 0)
      for (let i = 0; i < 4; i++) {
        this.stroke(
          0.5 * r * PI,
          (t) => {
            const a = 0.5 * PI * (i + t);
            return plane(
              x + (i === 0 || i === 3 ? w - r : r) + r * cos(a),
              y + (i < 2 ? h - r : r) + r * sin(a),
            );
          },
          color,
          opacity,
          step,
        );
      }
  }
}

function workstation(pen: Pen) {
  // A slightly yawed monitor and its desk share one oblique projection.
  const glass: Surface = (u, v) => [122 + u, 136 - 0.153 * u + v, -0.4 + 0.0008 * u];
  const desk: Surface = (u, v) => [178 + u + 0.82 * v, 510 - 0.153 * u + 0.48 * v, 0.48 + 0.0027 * v];
  const stand: Surface = (u, v) => [305 + u, 391 - 0.153 * u + v, -0.59];
  const base: Surface = (u, v) => [250 + u + 0.84 * v, 443 - 0.153 * u + 0.48 * v, -0.22];

  pen.ellipse(413, 475, 310, 65, -0.9, steel, 0.23, 6);
  for (let i = 0; i < 570; i++) {
    const x = pen.random() - 0.5,
      y = pen.random() - 0.5;
    if (x * x + y * y < 0.24) pen.dot([387 + 610 * x, 462 - x * 85 + 100 * y, -0.91], steel, 0.24);
  }
  pen.fill(114, 69, (u, v) => stand(114 * u, 10 + 69 * v), steel, 0.55, 4.8);
  pen.rect(0, 10, 114, 69, 2, stand, graphite);
  pen.rect(0, 0, 183, 64, 8, base, graphite, 0.94, 3);
  pen.rect(0, 8, 183, 64, 8, base, steel, 0.7, 3);
  pen.fill(175, 50, (u, v) => base(5 + 175 * u, 6 + 50 * v), steel, 0.36, 6.5);

  // Show the narrow side and the bezel, leaving light through the face.
  pen.rect(0, 0, 496, 303, 15, glass, graphite, 0.98, 3);
  pen.rect(8, 8, 480, 286, 10, glass, steel, 0.84, 3.9);
  pen.stroke(279, (t) => glass(509, 20 + t * 279), graphite, 0.9, 3);
  pen.stroke(476, (t) => glass(23 + t * 476, 310), graphite, 0.9, 3);
  pen.stroke(23, (t) => glass(488 + 19 * t, 1 + 17 * t), graphite);
  pen.stroke(21, (t) => glass(491 + 16 * t, 306 - 8 * t), graphite);
  pen.fill(11, 266, (u, v) => glass(497 + 10 * u, 22 + 266 * v), steel, 0.62, 4.6);
  for (let i = 0; i < 3; i++) pen.spot(glass(28 + 15 * i, 26), 3.6, i === 2 ? blue : steel);
  pen.stroke(475, (t) => glass(10 + t * 475, 43), steel, 0.63, 4.6);
  pen.stroke(96, (t) => glass(377 + 96 * t, 26), steel, 0.61, 5);

  // Emit the rows interleaved, preserving row identity through the flight.
  const lane = (i: number, t: number): Position => glass(74 + 366 * t, 71 + 33 * i - 10 * trend(i, t));
  const firstLane = pen.marks.length;
  for (let k = 0; k < pointsPerLane; k++)
    for (let i = 0; i < tracks.length; i++) {
      const t = k / (pointsPerLane - 1);
      pen.dot(lane(i, t), tracks[i] ? green : blue, tracks[i] ? 0.96 : 0.73, 0.65);
    }
  // Vertex n × 7 + i always lands on the i-th trace, even when a new
  // detail is added to the surrounding desk.
  pen.marks.unshift(...pen.marks.splice(firstLane));
  for (let i = 0; i < 7; i++) {
    const ink = tracks[i] ? green : steel;
    pen.stroke(24, (t) => glass(27 + t * 24, 71 + 33 * i), ink, 0.77, 3);
    pen.spot(lane(i, 1), tracks[i] ? 6 : 3.3, tracks[i] ? green : blue);
    if (tracks[i]) {
      const [x, y, z] = lane(i, 1);
      pen.ellipse(x, y, 11, 11, z, green, 0.64, 3.8);
      for (let j = 0; j < 105; j++) {
        const t = pen.random();
        const [X, Y, Z] = lane(i, t);
        pen.dot([X, Y + 2 + pen.random() * trend(i, t) * 9, Z], green, 0.48);
      }
    }
    // A spread of incoming trails identifies the seven tracks from the opening.
    pen.stroke(
      164,
      (t) => {
        const [x, y, z] = lane(i, 0);
        const s = 1 - t;
        return [x - 156 * s, y + (3 - i) * s * 15 + 24 * sin(t * PI), z + s * 0.5];
      },
      tracks[i] ? green : blue,
      0.34,
      5.1,
      1.4,
    );
  }
  pen.rect(0, 0, 340, 112, 10, desk, graphite, 0.93, 3.2);
  pen.rect(0, 10, 340, 112, 10, desk, steel, 0.78, 4);
  for (let r = 0; r < 4; r++)
    for (let c = 0; c < 13; c++) {
      if (r === 3 && c > 2 && c < 10) continue;
      const space = r === 3 && c === 2;
      pen.rect(10 + 25 * c, 11 + 24 * r, space ? 193 : 18, 15, 1.5, desk, steel, 0.85, 4);
    }
  pen.stroke(130, (t) => desk(441 + 23 * cos(t * tau), 48 + 47 * sin(t * tau)), graphite, 0.9, 3);
  pen.stroke(49, (t) => desk(441, 4 + t * 47), steel, 0.78, 3.7);
  pen.fill(32, 51, (u, v) => desk(425 + 32 * u, 33 + 51 * v), steel, 0.33, 5);

  // A small paper record floats away from the display.
  const slip: Surface = (u, v) => [570 + u + v * 0.11, 243 + u * 0.17 + v, 0.88];
  pen.rect(0, 0, 136, 121, 6, slip, blue, 0.96, 3);
  pen.stroke(50, (t) => slip(16 + t * 50, 20), ochre, 0.97, 2.9);
  for (let i = 0; i < 4; i++) {
    const len = [96, 85, 98, 60][i];
    pen.stroke(len, (t) => slip(16 + t * len, 44 + 16 * i), steel, 0.83, 3.8);
  }
  // Remove occluded points. This also keeps the note readable in the SVG.
  pen.marks = pen.marks.filter(([x, y, z]) => {
    const u = (x - 570 - 0.11 * (y - 243)) / 0.9813,
      v = y - 243 - u * 0.17;
    return z > 0.84 || u < -2 || u > 138 || v < -2 || v > 123;
  });
}

// An open reference book. Pages have camber, thickness and fore-edge curl.
// The upper hemisphere is a second, independently rotating coordinate frame.
function library(pen: Pen) {
  for (const side of [-1, 1]) {
    const page: Surface = (u, v) => [
      400 + side * u * (238 + v * 65),
      409 + 142 * v - 65 * sin(PI * u * 0.84) + 15 * v * u,
      0.08 + v * 0.75,
    ];
    pen.stroke(252, (t) => page(t, 0), graphite, 0.96, 3);
    pen.stroke(310, (t) => page(t, 1), graphite, 0.96, 3);
    pen.stroke(158, (t) => page(1, t), graphite, 0.94, 3);
    for (let leaf = 1; leaf <= 5; leaf++) {
      pen.stroke(
        309,
        (t) => {
          const [x, y, z] = page(t, 1);
          return [x + side * leaf * 2 * t, y + leaf * (4.4 + sin(PI * t)), z];
        },
        leaf === 5 ? graphite : steel,
        0.8,
        3.8,
      );
      pen.stroke(
        163,
        (t) => {
          const [x, y, z] = page(1, t);
          return [x + side * 2 * leaf, y + 4.4 * leaf, z];
        },
        steel,
        0.76,
        3.5,
      );
    }
    for (let i = 0; i < 8; i++) {
      const width = i === 0 ? 0.37 : i === 7 ? 0.59 : 0.66 + pen.random() * 0.1;
      pen.stroke(
        240 * width,
        (t) => page(0.12 + t * width, 0.15 + i * 0.1),
        i === 0 ? (side < 0 ? blue : green) : steel,
        i === 0 ? 0.94 : 0.57,
        i === 0 ? 3 : 4.9,
        0.85,
      );
    }
    pen.fill(26, 144, (u, v) => page(0.08 * u, v), steel, 0.44, 4.5);
    pen.stroke(
      236,
      (t) => {
        const [x, y, z] = page(0.7 * t, 0.055);
        return [x, y - 55 * sin(t * PI), z];
      },
      steel,
      0.55,
      4.2,
    );
  }
  pen.stroke(166, (t) => [400, 409 + t * 165, 0.5], graphite, 0.93, 3);
  pen.fill(13, 59, (u, v) => [344 + 16 * u - 11 * v, 520 + 64 * v - 9 * u, 0.89], ochre, 0.93, 3.3);
  const center: Position = [400, 196, -0.1];
  const radius = 135;
  const globe = (lon: number, lat: number, r = radius): Position => {
    const x = r * cos(lon) * cos(lat),
      y = r * sin(lat),
      z = sin(lon) * cos(lat);
    return [400 + x * 0.947 - y * 0.321, 196 + y * 0.947 + x * 0.321, z * 0.82];
  };
  for (let k = 1; k < 8; k++) {
    const lat = (k / 8 - 0.5) * PI;
    pen.stroke(tau * radius * cos(lat), (t) => globe(t * tau, lat), steel, 0.57, 5.35);
  }
  for (let k = 0; k < 14; k++)
    pen.stroke(PI * radius, (t) => globe((k * tau) / 14, (t - 0.5) * PI), steel, 0.49, 5);
  pen.ellipse(center[0], center[1], radius, radius, 0, blue, 0.93, 3.8);
  for (let i = 0; i < 1450; i++) {
    const z = 2 * pen.random() - 1;
    const o = globe(pen.random() * tau, Math.asin(z), radius * (1 + pen.random() * 0.08));
    pen.dot(o, steel, 0.23 + (o[2] + 0.82) * 0.14);
  }
  // Three orbits, with memory traces and a handful of highlighted nodes.
  const orbit = (axis: number, t: number): Position => {
    const a = [0.22, -0.52, -1.14][axis];
    const x = [238, 203, 177][axis] * cos(t * tau),
      y = [54, 70, 47][axis] * sin(t * tau);
    return [400 + x * cos(a) - y * sin(a), 196 + y * cos(a) + x * sin(a), 0.95 * sin(t * tau)];
  };
  for (let i = 0; i < 3; i++) {
    const color = [blue, green, blue][i];
    pen.stroke(1070, (t) => orbit(i, t), color, 0.92, 3.4);
    for (let node = 0; node < 4; node++) {
      const t = 0.052 * i + 0.25 * node + 0.032;
      const [x, y, z] = orbit(i, t);
      const accent = node === 1 && i < 2;
      pen.spot([x, y, z], accent ? 9 : 4.5, accent ? ochre : color);
      if (accent) pen.ellipse(x, y, 15, 15, z, ochre, 0.85, 3.5);
    }
  }
  // Lines rise out of the book and disperse into the globe.
  for (let i = -2; i <= 2; i++)
    pen.stroke(
      211,
      (t) => {
        const y = 408 - 194 * t;
        return [400 + i * (23 + 38 * t) * sin(t * PI) - 36 * sin(t * tau), y, 0.38];
      },
      i === 0 ? ochre : green,
      0.78,
      4,
    );
}

// Default for any additional featured project, without project-specific art.
function notebook(pen: Pen) {
  const page: Surface = (x, y) => [175 + x + 0.19 * y, 118 + y - 0.18 * x, y / 460];
  for (let k = 4; k >= 0; k--) {
    const plane: Surface = (x, y) => page(x - k * 4, y + k * 7);
    pen.rect(0, 0, 389, 409, 14, plane, k ? steel : graphite, k ? 0.74 : 0.98, 3.5);
  }
  pen.stroke(401, (t) => page(50, 401 * t), steel, 0.78, 4);
  for (let i = 0; i < 12; i++) {
    const [x, y, z] = page(22, 24 + 32 * i);
    pen.ellipse(x - 12, y, 23, 8, z, blue, 0.88, 3);
    pen.spot([x + 10, y, z], 3.8, graphite);
  }
  pen.fill(218, 21, (u, v) => page(88 + 218 * u, 60 + 21 * v), blue, 0.95, 4.8);
  for (let i = 0; i < 5; i++)
    pen.stroke(232, (t) => page(88 + t * (231 - (i % 3) * 18), 120 + i * 21), steel, 0.82, 4.5);
  pen.stroke(300, (t) => page(89 + t * 228, 303 + 26 * Math.sin(9 * t) - 28 * t), green, 0.98, 2.6);
  pen.stroke(239, (t) => page(85 + t * 239, 352), steel, 0.7, 3);
  for (const t of [0.12, 0.53, 0.8])
    pen.spot(page(89 + t * 228, 303 + 26 * Math.sin(9 * t) - 28 * t), 6.3, ochre);
}

export function drawPlate(view: Plate) {
  const pen = new Pen();
  if (view === 'fold') workstation(pen);
  else if (view === 'network') library(pen);
  else notebook(pen);
  return pen.marks;
}

export function samplePlate(view: Plate, count: number) {
  const marks = drawPlate(view);
  const data = new Float32Array(count * 4);
  // Points not needed for the line drawing become transparent at rest. They
  // keep their positions around the same objects for the next transition.
  for (let i = 0; i < count; i++) {
    const [x, y, z, ink] = marks[i % marks.length];
    const id = i * 4;
    data[id] = x;
    data[id + 1] = y;
    data[id + 2] = z;
    data[id + 3] = i < marks.length ? ink : 0;
  }
  return data;
}

export function plateSVG(view: Plate) {
  const groups = new Map<number, string[]>();
  for (const [x, y, , ink] of drawPlate(view)) {
    const index = Math.floor(ink);
    const key = index * 10 + Math.round((ink - index) * 5);
    if (!groups.has(key)) groups.set(key, []);
    groups.get(key)!.push('M' + x.toFixed(1) + ' ' + y.toFixed(1) + 'h.04');
  }
  return [...groups]
    .map(([key, points]) => {
      const color = palette[Math.floor(key / 10)];
      return (
        '<path fill="none" stroke="' +
        color +
        '" opacity="' +
        (key % 10) / 5 +
        '" stroke-width="3.15" stroke-linecap="round" d="' +
        points.join('') +
        '"/>'
      );
    })
    .join('');
}
