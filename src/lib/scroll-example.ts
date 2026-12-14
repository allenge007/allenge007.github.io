/**
 * Drive one small illustration from native scroll until a reader takes over.
 * All content and the initial state are server-rendered. This never moves
 * the page or focus, and leaves form controls available without a pointer.
 */
export function followExample(element: HTMLElement, steps: number, present: (index: number) => void) {
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  if (reduced.matches || steps < 2 || !('IntersectionObserver' in window)) return;
  let raf = 0;
  let last = -1;
  const update = () => {
    raf = 0;
    if (reduced.matches) return;
    const top = element.getBoundingClientRect().top;
    const progress = (innerHeight * 0.77 - top) / (innerHeight * 0.59);
    const index = Math.min(steps - 1, Math.max(0, Math.floor(progress * steps)));
    if (index !== last) present((last = index));
  };
  const schedule = () => {
    if (!raf) raf = requestAnimationFrame(update);
  };
  const pause = () => {
    window.removeEventListener('scroll', schedule);
    window.removeEventListener('resize', schedule);
    cancelAnimationFrame(raf);
    raf = 0;
  };
  const observer = new IntersectionObserver(([entry]) => {
    if (!entry.isIntersecting) return pause();
    window.addEventListener('scroll', schedule, { passive: true });
    window.addEventListener('resize', schedule);
    schedule();
  });
  observer.observe(element);
  const stop = () => {
    observer.disconnect();
    pause();
  };
  for (const name of ['input', 'change', 'focusin', 'click']) {
    element.addEventListener(name, stop, { once: true, capture: true });
  }
}

export function followOptions(element: HTMLElement) {
  const options = [...element.querySelectorAll<HTMLInputElement>('input[type=radio]')];
  followExample(element, options.length, (index) => {
    options[index].checked = true;
  });
}
