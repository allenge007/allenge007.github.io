import type { View } from './shapes';

export const clamp = (value: number) => Math.max(0, Math.min(value, 1));
export function range(value: number, start: number, end: number) {
  const t = clamp((value - start) / (end - start));
  return t * t * (3 - 2 * t);
}

// Keep the transition outside the reading part of a scene. A detail scroll
// only changes which chapter is current. Motion between charts is time-based.
export function scenePosition(y: number, anchors: number[], detail: boolean) {
  if (anchors.length < 2) return 0;
  let i = 0;
  while (i < anchors.length - 2 && anchors[i + 1] < y) i++;
  const section = clamp((y - anchors[i]) / (anchors[i + 1] - anchors[i] || 1));
  return detail ? i + Math.round(section) : i + range(section, 0.09, 0.9);
}

export function captionOpacity(distance: number, evening: boolean, exit: number) {
  if (evening) return 1 - Math.max(range(distance, 0.02, 0.17), range(exit, 0.04, 0.23));
  return 1 - range(distance, 0.07, 0.425);
}

// The upper quarter of the panorama is mostly sky. Leave the tip of Canton
// Tower in motion through the final stretch of the scroll.
export const cityScatter = (progress: number) => Math.pow(1 - clamp(progress), 2 / 3);

export function cityPin(available: number, header: number, title?: { top: number; bottom: number }) {
  const pin = Math.min(header + 18, available - 10);
  if (!title) return pin;
  // Let the title scroll past the masthead on short displays. On larger
  // screens, keep it fully visible while the skyline comes together.
  const below = header + 16 - title.top;
  const above = header - 20 - title.bottom;
  return below <= available + 8 ? Math.max(below, pin) : Math.min(above, pin);
}

// With a clear title, even a reader who stops mid-scroll should see a
// recognisable drawing. The title and the print have separate easing curves.
export function particleMix(a: View, b: View, mix: number) {
  const desk = (v: View) => v === 'fold' || v === 'network' || v === 'notebook';
  if (desk(b)) return clamp((mix - (desk(a) ? 0.09 : 0)) / (desk(a) ? 0.81 : 0.9));
  if (b === 'dusk') return clamp((mix - 0.09) / 0.91);
  return mix;
}
