export type CampusMode = 'daily' | 'fixed';

export function campusIndex(mode: CampusMode, count: number, fixed: number, now = Date.now()) {
  // China Standard Time (UTC+8), independent of browser locale, no in-page timer.
  const day = Math.floor((now + 8 * 3600000) / 86400000);
  if (count < 1) return -1;
  return mode === 'daily' ? day % count : fixed >= 0 && fixed < count ? fixed : 0;
}

interface Slide {
  key: string;
  src: string;
  srcset: string;
  alt: string;
  focus: string;
  mobile: string;
}

export function campusPhoto(root: HTMLElement) {
  const image = root.querySelector<HTMLImageElement>('[data-campus]');
  if (!image) return;
  const slides: Slide[] = JSON.parse(image.dataset.slides!);
  const button = root.querySelector<HTMLButtonElement>('[data-change-photo]')!;
  const label = root.querySelector<HTMLElement>('[data-photo-label]')!;
  const failed = new Set<number>();
  const fixed = slides.findIndex(slide => slide.key === image.dataset.fixed);
  let index = campusIndex(image.dataset.mode as CampusMode, slides.length, fixed);
  const key = 'allenge-campus-' + campusIndex('daily', 100000, 0);
  try {
    const selected = slides.findIndex(slide => slide.key === sessionStorage.getItem(key));
    if (selected >= 0) index = selected;
  } catch { /* Storage is optional. */ }
  function show(next: number) {
    if (!image) return;
    index = next;
    const slide = slides[next];
    image.dataset.current = slide.key;
    image.style.setProperty('--focus', slide.focus);
    image.style.setProperty('--portrait', slide.mobile);
    image.alt = label.textContent = slide.alt;
    image.srcset = slide.srcset;
    image.src = slide.src;
  }
  image.addEventListener('error', () => {
    failed.add(index);
    const fallback = slides.findIndex((_, i) => !failed.has(i));
    button.hidden = slides.length - failed.size < 2;
    if (fallback >= 0) show(fallback);
    else {
      image.style.visibility = 'hidden';
      image.parentElement!.style.background = 'linear-gradient(160deg,#52404a,#83452c 38%,#202638 76%)';
    }
  });
  button.hidden = slides.length < 2;
  button.addEventListener('click', () => {
    let next = (index + 1) % slides.length;
    while (failed.has(next) && next !== index) next = (next + 1) % slides.length;
    show(next);
    try { sessionStorage.setItem(key, slides[index].key); } catch { /* No persistence. */ }
  });
  show(index);
}

export function photoFocus(image: HTMLImageElement): [number, number] {
  const [x, y] = getComputedStyle(image).objectPosition.split(' ').map(parseFloat);
  return [x / 100, y / 100];
}
