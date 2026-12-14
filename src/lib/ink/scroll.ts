import { createRenderer, type Bounds, type Scene } from './renderer';
import { views as supported, type View } from './shapes';
import { clamp, range, captionOpacity, scenePosition, particleMix } from './timing';

// Keep each foreground on its own background. A crossfade would leave grey
// navigation on grey paper for anyone who stops part way through the sunset.
function skyHeader(header: HTMLElement | null) {
  const inner = header?.querySelector<HTMLElement>('.header-inner');
  let sheet: HTMLElement | undefined;
  let previous = 0;
  return (sky: number) => {
    if (!header || !inner || previous === sky) return;
    previous = sky;
    header.toggleAttribute('data-sky', sky > 0);
    if (sky === 0 || sky === 1) {
      sheet?.remove();
      return;
    }
    if (!sheet) {
      // Only the live header is interactive. This thin, inert strip is
      // painted during the wipe and detached at both ends of the transition.
      sheet = document.createElement('div');
      sheet.className = 'header-paper';
      sheet.inert = true;
      sheet.setAttribute('aria-hidden', 'true');
      sheet.append(inner.cloneNode(true));
      sheet.querySelector('.mobile-menu nav')?.remove();
      sheet.querySelector('[data-theme-toggle]')?.removeAttribute('data-theme-toggle');
      sheet.querySelectorAll('[href]').forEach((el) => el.removeAttribute('href'));
    }
    if (!sheet.isConnected) header.append(sheet);
    sheet.style.setProperty('--edge', (104 * (1 - sky) - 2).toFixed(2) + '%');
  };
}

export function mountStory(root: HTMLElement) {
  const frame = root.querySelector<HTMLElement>('[data-frame]')!;
  const art = root.querySelector<HTMLElement>('[data-art]')!;
  const canvas = frame.querySelector('canvas')!;
  const steps = Array.from(root.querySelectorAll<HTMLElement>('.scene'));
  const views = steps.map((el) => el.dataset.view as View);
  const figures = steps.map((el) => el.querySelector<HTMLElement>('[data-drawing]')!);
  const titles = steps.map((el) => el.querySelector<HTMLElement>('[data-copy]')!);
  // Do not overlap the normal reading layout unless every section has a
  // renderable drawing and a corresponding block of copy.
  if (views.some((view, i) => !supported.includes(view) || !figures[i] || !titles[i])) return;
  const photo = root.querySelector<HTMLImageElement>('[data-campus]');
  const detail = root.classList.contains('story-detail');
  const paintHeader = skyHeader(!detail ? document.querySelector<HTMLElement>('.site-header') : null);
  const motion = matchMedia('(prefers-reduced-motion: reduce)');
  const narrow = matchMedia('(max-width: 760px)');
  const short = matchMedia('(max-height: 540px), (max-width: 760px) and (max-height: 609px)');
  const print = matchMedia('print');
  let renderer: ReturnType<typeof createRenderer> = null;
  let raf = 0;
  let idle = 0;
  let lastTime = 0;
  let clock = 0;
  let visible = true;
  let readingHeight = 0;
  let progress = 0;
  let displayed = -1;
  let displayedExit = -1;
  let exitSpan = 1;
  let dirty = true;
  let anchors: number[] = [];
  let rectangles: Bounds[] = [];
  let width = 0,
    height = 0,
    stickyTop = 0;
  let activeUntil = 0;
  const cursor: Scene['mouse'] = [-1000, -1000];
  const mouse: Scene['mouse'] = [...cursor];

  // Read layout only after a resize or a change in document visibility.
  function measure() {
    const bounds = frame.getBoundingClientRect();
    width = bounds.width;
    height = bounds.height;
    stickyTop = parseFloat(getComputedStyle(frame).top);
    rectangles = figures.map((drawing, i) => {
      if (views[i] === 'cover') return [0, 0, width, height];
      const r = drawing.getBoundingClientRect();
      return [r.left - bounds.left, r.top - bounds.top, r.width, r.height];
    });
    const y = window.scrollY;
    const intro = root.getBoundingClientRect();
    const readingCenter =
      stickyTop + height * 0.5 + (detail && narrow.matches ? 0.5 * rectangles[0][3] : 0);
    anchors = steps.map((step) => {
      const r = step.getBoundingClientRect();
      return y + r.top + r.height * 0.5 - readingCenter;
    });
    anchors[0] = y + intro.top - parseFloat(getComputedStyle(root).getPropertyValue('--header-height'));
    anchors[anchors.length - 1] = y + intro.bottom - height - stickyTop;
    if (views.at(-1) === 'dusk') {
      exitSpan = height * parseFloat(getComputedStyle(root).getPropertyValue('--exit-span'));
      anchors[anchors.length - 1] -= exitSpan;
    }
    if (detail) {
      for (let k = anchors.length - 2; k > 0; k--)
        anchors[k] = Math.min(anchors[k], anchors[k + 1] - 140);
    }
    progress = scenePosition(y, anchors, detail);
    displayed = -1;
    dirty = false;
  }

  function paintCopy(exit: number) {
    const center = Math.round(progress);
    for (let k = 0; k < figures.length; k++) {
      const drawing = figures[k];
      const view = views[k];
      const distance = Math.abs(progress - k);
      const show = 1 - range(distance, 0.045, 0.55);
      drawing.toggleAttribute('data-active', k === center);
      steps[k].toggleAttribute('data-current', k === center);
      const sunset = view === 'dusk';
      const arrival = 1 - range(distance, 0.03, 0.38);
      drawing.style.opacity = String(sunset ? arrival : show);
      drawing.style.setProperty('--draw', String(show));
      if (detail) continue;
      const copy = titles[k];
      const opacity = captionOpacity(distance, sunset, exit);
      if (sunset) {
        // White type stays on a shaded part of the photograph. The UI returns
        // to its normal contrast before the sky leaves the masthead.
        paintHeader(range(arrival, 0.8, 0.98) * (1 - range(exit, 0.48, 0.635)));
        drawing.style.setProperty('--canopy', String(1 - range(exit, 0.565, 0.74)));
        drawing.style.setProperty('--shade', String(1 - range(exit, 0.27, 0.67)));
      }
      copy.style.opacity = String(opacity);
      copy.style.pointerEvents = opacity < 0.08 ? 'none' : '';
    }
  }

  function request() {
    if (renderer && visible && !document.hidden && !raf) raf = requestAnimationFrame(update);
  }
  function wake() {
    activeUntil = performance.now() + 6500;
    request();
  }
  function update(now: number) {
    raf = 0;
    if (!visible || !renderer || document.hidden) return;
    if (dirty) measure();
    const dt = Math.max(0, Math.min(48, now - lastTime));
    lastTime = now;
    clock += dt / 1000;
    const y = window.scrollY;
    const target = scenePosition(y, anchors, detail);
    const difference = target - progress;
    progress =
      Math.abs(difference) > 1.4 || Math.abs(difference) < 0.0002
        ? target
        : progress + difference * (1 - Math.exp(-dt / (detail ? 102 : 69)));
    const i = Math.min(Math.floor(progress), views.length - 2);
    const mix = progress - i;
    const a = views[i],
      b = views[i + 1];
    mouse[0] += (cursor[0] - mouse[0]) * (1 - Math.exp(-dt / 125));
    mouse[1] += (cursor[1] - mouse[1]) * (1 - Math.exp(-dt / 125));
    if (
      !renderer.draw({
        a,
        b,
        mix: particleMix(a, b, mix),
        time: clock,
        width,
        height,
        start: rectangles[i],
        end: rectangles[i + 1],
        mouse,
        dark: document.documentElement.dataset.theme === 'dark',
      })
    ) {
      restore();
      return;
    }
    const exit = detail ? 0 : clamp((y - anchors[anchors.length - 1]) / exitSpan);
    if (displayed !== progress || displayedExit !== exit) {
      paintCopy(exit);
      displayed = progress;
      displayedExit = exit;
    }
    if (!root.hasAttribute('data-rendered')) root.setAttribute('data-rendered', '');
    const settled =
      Math.abs(difference) < 0.0002 &&
      Math.abs(cursor[0] - mouse[0]) + Math.abs(cursor[1] - mouse[1]) < 0.1;
    const alive = now < activeUntil && ['cover', 'network'].includes(views[Math.round(progress)]);
    if (!settled || alive) request();
  }

  function restore() {
    cancelAnimationFrame(raf);
    if (idle) window.cancelIdleCallback(idle);
    raf = idle = 0;
    renderer?.dispose();
    renderer = null;
    paintHeader(0);
    displayed = -1;
    if (!root.hasAttribute('data-enhanced')) return;
    root.removeAttribute('data-enhanced');
    root.removeAttribute('data-rendered');
    steps.forEach((step, i) => {
      step.append(figures[i]);
      step.removeAttribute('data-current');
      figures[i].removeAttribute('style');
      figures[i].removeAttribute('data-active');
      titles[i].removeAttribute('style');
    });
  }
  function warm(index: number) {
    if (index >= views.length || !window.requestIdleCallback) return;
    idle = window.requestIdleCallback(() => {
      if (!renderer) return;
      renderer.prepare(views[index]);
      warm(index + 1);
    });
  }
  function setPhoto() {
    if (photo && photo.naturalWidth) {
      renderer?.setPhoto(photo);
      request();
    }
  }
  function captionsFit() {
    if (detail || titles.every((title) => title.offsetHeight <= frame.offsetHeight + 1)) return true;
    // Measure after returning to normal flow. The next ResizeObserver callback
    // can now distinguish this fallback from a later change of font metrics.
    restore();
    readingHeight = root.offsetHeight;
    return false;
  }
  function init() {
    restore();
    readingHeight = 0;
    if (motion.matches || short.matches || print.matches || views.length < 2) return;
    renderer = createRenderer(canvas, narrow.matches);
    if (!renderer) return;
    figures.forEach((el) => (el.hasAttribute('data-wide') ? frame : art).append(el));
    root.setAttribute('data-enhanced', '');
    if (!captionsFit()) return;
    dirty = true;
    setPhoto();
    wake();
    warm(0);
  }
  const resize = new ResizeObserver(() => {
    if (readingHeight) {
      if (root.offsetHeight !== readingHeight)
        requestAnimationFrame(() => {
          if (readingHeight) init();
        });
      return;
    }
    if (!renderer || !captionsFit()) return;
    dirty = true;
    request();
  });
  [root, frame, art, ...steps, ...titles].forEach((el) => resize.observe(el));
  window.addEventListener('resize', () => {
    if (readingHeight) init();
  });
  new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting;
    if (visible) {
      dirty = true;
      wake();
    } else paintHeader(0);
  }).observe(root);
  photo?.addEventListener('load', setPhoto);
  document.addEventListener('visibilitychange', wake);
  window.addEventListener('pageshow', () => {
    dirty = true;
    wake();
  });
  window.addEventListener('scroll', wake, { passive: true });
  // Tabbing into the next link reveals its whole scene. Focus never forces a
  // previous caption to remain opaque over a newly visible project.
  root.addEventListener('focusin', (event) => {
    if (
      detail ||
      !renderer ||
      !(event.target instanceof HTMLElement) ||
      !event.target.matches(':focus-visible')
    )
      return;
    const step = event.target.closest<HTMLElement>('.scene');
    if (
      step &&
      (!step.hasAttribute('data-current') ||
        event.target.closest<HTMLElement>('[data-copy]')?.style.pointerEvents === 'none')
    ) {
      step.scrollIntoView({ block: 'start', behavior: 'instant' });
      dirty = true;
      wake();
    }
  });
  window.addEventListener('allenge:themechange', request);
  root.addEventListener('pointermove', (event) => {
    if (event.pointerType !== 'mouse') return;
    cursor[0] = event.clientX;
    cursor[1] = event.clientY - stickyTop;
    if (mouse[0] === -1000) {
      mouse[0] = cursor[0];
      mouse[1] = cursor[1];
    }
    wake();
  });
  root.addEventListener('pointerleave', () => {
    mouse[0] = mouse[1] = cursor[0] = cursor[1] = -1000;
    request();
  });
  canvas.addEventListener('webglcontextlost', (e) => {
    e.preventDefault();
    restore();
  });
  canvas.addEventListener('webglcontextrestored', init);
  for (const query of [motion, short, narrow, print]) query.addEventListener('change', init);
  init();
}
