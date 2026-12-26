import { photoFocus } from '../campus';
import { program } from './gl';
import { cityPin, cityScatter, clamp } from './timing';

// The photo and endpaper stay perfectly still. A moving boundary transfers
// their colour to a field of grains with independent trajectories in space.
const common = `
uniform bool particles;
uniform bool city;
uniform float scatter;
uniform sampler2D paper;
uniform vec2 crop;
uniform vec2 center;
const vec2 pad=vec2(1.16,1.42);
float localTime(vec2 uv) {
  float edge=city ? .63*uv.y+.28*(1.-uv.x) : .86*(1.-uv.y);
  float ripple=.046*sin(uv.x*15.+uv.y*7.) + .031*cos(uv.y*24.-uv.x*31.);
  return 1.60*scatter - .09 - edge - ripple;
}
vec4 material(vec2 uv) {
  vec3 rgb=texture(paper,(uv-center)*crop+center).rgb;
  if(!city) return vec4(rgb,1.);
  // Reconstruct transparent inks. The same CSS blend applies to every frame
  // including the final one, without a colour-space change at rest.
  float weight=1.-min(min(rgb.r,rgb.g),rgb.b);
  vec3 ink=clamp((rgb-(1.-weight))/max(.01,weight),0.,1.);
  return vec4(ink,weight);
}
`;

const vertex = `#version 300 es
precision highp float;
${common}
uniform vec2 cells;
uniform float dotSize;
out vec2 uv;
out vec4 grain;
float hash(float n) {
  vec3 v=fract(vec3(n)*vec3(.1031,.1030,.0973));
  v+=dot(v,v.yzx+33.33);
  return fract((v.x+v.y)*v.z);
}
void main() {
  vec2 xy;
  if(!particles) {
    uv=vec2(float((gl_VertexID << 1) & 2),float(gl_VertexID & 2));
    xy=uv-.5;
    grain=vec4(0.);
    gl_PointSize=1.;
  } else {
    float id=float(gl_VertexID);
    float r=hash(id+3.4), s=hash(id+14.9), t=hash(id+37.);
    uv=(vec2(mod(id,cells.x),floor(id/cells.x))+vec2(.13+.74*r,.13+.74*s))/cells;
    float time=localTime(uv) + (t-.5)*.095;
    float travel=smoothstep(.02,.54,time);
    float spread=.25+.85*t;
    vec3 velocity=vec3((s-.5)*.31,-.40-.32*r,(t-.5)*.68);
    // A little lateral drag, gravity and perspective as grains lift off the page.
    vec3 xyz=vec3(uv-.5,0.)+velocity*travel*spread;
    xyz.y+=.35*travel*travel;
    xyz.x+=sin(6.*uv.y+13.*uv.x+travel*3.)*.057*travel;
    xy=xyz.xy/(1.-xyz.z*.8);
    grain=material(uv);
    grain.a*=smoothstep(-.085,.055,time)*(1.-smoothstep(.17,.54,time));
    gl_PointSize=max(1.,dotSize*(.63+.67*t)*(1.-.52*travel));
  }
  gl_Position=vec4(2.*xy/pad*vec2(1.,-1.),0.,1.);
}`;
const fragment = `#version 300 es
precision highp float;
${common}
in vec2 uv;
in vec4 grain;
out vec4 colour;
void main() {
  if(particles) {
    float edge=1.-smoothstep(.32,.5,distance(gl_PointCoord,vec2(.5)));
    colour=vec4(grain.rgb,grain.a*edge);
  } else {
    if(any(lessThan(uv,vec2(0.))) || any(greaterThan(uv,vec2(1.)))) discard;
    colour=material(uv);
    colour.a*=1.-smoothstep(-.04,.10,localTime(uv));
  }
}`;

function makePrint(canvas: HTMLCanvasElement, image: HTMLImageElement, city: boolean) {
  const gl = canvas.getContext('webgl2', {
    alpha: true,
    depth: false,
    antialias: false,
    powerPreference: 'low-power',
  });
  if (!gl) return null;
  const shaders = program(gl, vertex, fragment);
  if (!shaders) return null;
  gl.useProgram(shaders);
  gl.enable(gl.BLEND);
  gl.blendFuncSeparate(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA, gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
  const loc = (name: string) => gl.getUniformLocation(shaders, name);
  const u = {
    cells: loc('cells'),
    scatter: loc('scatter'),
    crop: loc('crop'),
    dotSize: loc('dotSize'),
    particles: loc('particles'),
  };
  gl.uniform1i(loc('city'), Number(city));
  gl.uniform1i(loc('paper'), 0);
  const texture = gl.createTexture();
  gl.bindTexture(gl.TEXTURE_2D, texture);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
  gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, image);
  const draw = (amount: number, w: number, h: number) => {
    const ratio = Math.min(devicePixelRatio || 1, 2, 2480 / Math.max(w, h));
    const width = Math.ceil(w * ratio * 1.16),
      height = Math.ceil(h * ratio * 1.42);
    if (canvas.width !== width || canvas.height !== height || !canvas.dataset.sized) {
      canvas.dataset.sized = 'true';
      canvas.width = width;
      canvas.height = height;
      gl.viewport(0, 0, width, height);
      const aspect = image.naturalWidth / image.naturalHeight;
      const cropScale = Math.max(w / aspect, h);
      gl.uniform2fv(loc('center'), city ? [0.5, 0.47] : photoFocus(image));
      gl.uniform2f(u.crop, w / (aspect * cropScale), h / cropScale);
    }
    gl.clear(gl.COLOR_BUFFER_BIT);
    const spacing = Math.max(2.65, Math.sqrt((w * h) / (city ? 28500 : 34500)));
    const cols = Math.ceil(w / spacing),
      rows = Math.ceil(h / spacing);
    gl.uniform2f(u.cells, cols, rows);
    gl.uniform1f(u.dotSize, spacing * ratio * 1.21);
    gl.uniform1f(u.scatter, amount);
    gl.uniform1i(u.particles, 0);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
    if (amount > 0) {
      gl.uniform1i(u.particles, 1);
      gl.drawArrays(gl.POINTS, 0, cols * rows);
    }
  };
  return {
    draw,
    dispose() {
      gl.deleteTexture(texture);
      gl.deleteProgram(shaders);
    },
  };
}

export function mountPrint(host: HTMLElement) {
  const image = host.querySelector('img')!;
  const city = host.dataset.scatter === 'city';
  const outro = host.closest<HTMLElement>('[data-outro]');
  const sheet = outro?.querySelector<HTMLElement>('.outro-sheet');
  const heading = sheet?.querySelector<HTMLElement>('.section-heading');
  const story = host.closest<HTMLElement>('[data-story]');
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const canvas = document.createElement('canvas');
  canvas.setAttribute('aria-hidden', 'true');
  let print: ReturnType<typeof makePrint> = null;
  let visible = false,
    unavailable = false;
  let raf = 0,
    last = 0;
  let amount = -1;
  let boundary = 0,
    distance = 1,
    w = 0,
    h = 0;
  let dirty = true;

  function request() {
    if (visible && !raf && !document.hidden && !unavailable && !reduced.matches)
      raf = requestAnimationFrame(update);
  }
  function reset() {
    host.removeAttribute('data-printing');
    outro?.removeAttribute('data-animated');
    print?.dispose();
    print = null;
    canvas.remove();
    delete canvas.dataset.sized;
    dirty = true;
    amount = -1;
  }
  function measure() {
    const rect = host.getBoundingClientRect();
    w = rect.width;
    h = rect.height;
    if (city && outro && sheet) {
      // Keep the notes and riverbank together as the city forms. The parent
      // provides runway so the final strokes arrive before the footer.
      const size = sheet.getBoundingClientRect();
      const available = innerHeight - size.height;
      const header = parseFloat(getComputedStyle(outro).getPropertyValue('--header-height'));
      const label = heading?.getBoundingClientRect();
      const pin = cityPin(
        available,
        header,
        label && {
          top: label.top - size.top,
          bottom: label.bottom - size.top,
        },
      );
      outro.style.setProperty('--pin', pin + 'px');
      const box = outro.getBoundingClientRect();
      boundary = scrollY + box.top + (rect.top - size.top) - innerHeight + 0.08 * h;
      const end = scrollY + box.bottom - size.height - pin;
      distance = Math.max(1, end - boundary);
    } else if (story) {
      const frame = story.querySelector<HTMLElement>('[data-frame]')!;
      const bounds = frame.getBoundingClientRect();
      const exit = bounds.height * parseFloat(getComputedStyle(story).getPropertyValue('--exit-span'));
      boundary =
        scrollY +
        story.getBoundingClientRect().bottom -
        bounds.height -
        parseFloat(getComputedStyle(frame).top) -
        exit * 0.94;
      // The leading edge clears the bottom first. Retain a narrow band of
      // grains until the directory reaches the masthead, even on tall phones.
      distance = 1.1 * exit;
    }
    dirty = false;
  }
  function update(now: number) {
    raf = 0;
    if (!visible || reduced.matches || document.hidden || !image.naturalWidth) return;
    if (!city && !story?.hasAttribute('data-enhanced')) {
      reset();
      return;
    }
    if (dirty) measure();
    if (!w || !h) return;
    const t = (scrollY - boundary) / distance;
    const goal = city ? cityScatter(t) : clamp(t);
    const dt = Math.min(45, now - last);
    last = now;
    const delta = goal - amount;
    amount = amount < 0 || Math.abs(delta) < 0.0005 ? goal : amount + delta * (1 - Math.exp(-dt / 72));
    if (amount === 0 && !city) {
      host.removeAttribute('data-printing');
      canvas.hidden = true;
      return;
    }
    if (!print) {
      print = makePrint(canvas, image, city);
      if (!print) {
        unavailable = true;
        reset();
        return;
      }
      host.append(canvas);
      if (outro) {
        outro.setAttribute('data-animated', '');
        measure();
        amount = cityScatter((scrollY - boundary) / distance);
        request();
      }
    }
    canvas.hidden = false;
    print.draw(amount, w, h);
    host.setAttribute('data-printing', '');
    if (goal !== amount) request();
  }
  function resize() {
    dirty = true;
    request();
  }
  const observer = new ResizeObserver(resize);
  observer.observe(host);
  observer.observe(document.body);
  if (story) observer.observe(story);
  new IntersectionObserver(
    ([entry]) => {
      visible = entry.isIntersecting;
      if (visible) resize();
    },
    { rootMargin: city ? '540px' : '0px' },
  ).observe(outro ?? story!);
  window.addEventListener('scroll', request, { passive: true });
  window.addEventListener('allenge:themechange', request);
  window.addEventListener('pageshow', resize);
  document.addEventListener('visibilitychange', request);
  image.addEventListener('load', () => {
    reset();
    request();
  });
  reduced.addEventListener('change', () => {
    reset();
    request();
  });
  canvas.addEventListener('webglcontextlost', (e) => {
    e.preventDefault();
    unavailable = true;
    reset();
  });
  canvas.addEventListener('webglcontextrestored', () => {
    unavailable = false;
    request();
  });
}
