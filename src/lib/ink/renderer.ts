import { sample, views, budgets, type View } from './shapes';
import { pointsPerLane, tracks } from './plates';
import { photoFocus } from '../campus';
import { program } from './gl';

export type Bounds = [left: number, top: number, width: number, height: number];
export interface Scene {
  a: View;
  b: View;
  mix: number;
  time: number;
  start: Bounds;
  end: Bounds;
  width: number;
  height: number;
  mouse: [number, number];
  dark: boolean;
}

const vertex = `#version 300 es
precision highp float;
in vec4 p0;
in vec4 p1;
uniform vec4 rect0;
uniform vec4 rect1;
uniform vec2 viewport;
uniform vec2 mouse;
uniform float tween;
uniform float seconds;
uniform float density;
uniform float ratio;
uniform int fromScene;
uniform int toScene;
uniform bool night;
uniform sampler2D sunset;
uniform bool photoReady;
uniform vec2 anchor;
uniform float aspect;
out vec3 ink;
out float alpha;

const int COVER=${views.indexOf('cover')}, DESK=${views.indexOf('fold')}, HUB=${views.indexOf('network')};
const int BOOK=${views.indexOf('notebook')}, PHOTO=${views.indexOf('dusk')};
const int ROWS=${tracks.length}, SAMPLES=${pointsPerLane};
const float PI = 3.14159265;

float hash(float n) {
  vec3 p = fract(vec3(n) * vec3(.1031, .1030, .0973));
  p += dot(p, p.yzx + 33.33);
  return fract((p.x + p.y) * p.z);
}

mat2 turn(float a) {
  float s=sin(a), c=cos(a);
  return mat2(c,s,-s,c);
}

// The same seven populations survive the zoom. Colour follows the track,
// with a few brighter grains standing in for individual changes.
bool isPlate(int scene) { return scene == DESK || scene == HUB || scene == BOOK; }
vec3 pigment(int scene, int row, float depth, float seed, int pen) {
  vec3 blue = night ? vec3(.53,.67,.98) : vec3(.17,.34,.72);
  vec3 deep = night ? vec3(.80,.86,.97) : vec3(.11,.19,.29);
  vec3 teal = night ? vec3(.37,.82,.72) : vec3(.06,.48,.40);
  vec3 gold = night ? vec3(1.,.76,.42) : vec3(.74,.42,.14);
  vec3 sky = night ? vec3(.57,.77,.93) : vec3(.32,.51,.7);
  if (isPlate(scene)) {
    if (pen == 0) return deep;
    if (pen == 1) return night ? vec3(.62,.71,.82) : vec3(.37,.46,.56);
    return pen == 2 ? blue : (pen == 3 ? teal : gold);
  }
  vec3 base = blue;
  if (scene == COVER) {
    if (row == 1 || row == 3) base = mix(teal,sky,seed);
    if (row == 0) base = mix(deep,blue,seed);
    if (row == 4) base = mix(deep,blue,seed);
    if (row == 6) base = sky;
    if (row == 5) base = mix(blue,sky,seed);
    if (seed > .988) base = gold;
  } else if (scene != PHOTO) {
    base = mix(blue,teal,step(.85,seed) * .64);
  }
  return mix(base, night ? vec3(1.) : sky, .12 * (depth + 1.));
}

vec2 project(vec4 point, vec4 rect, int scene) {
  vec2 uv = point.xy / vec2(800.,600.);
  if (scene == COVER) {
    vec2 axis = uv - .5;
    float opening = 1. - smoothstep(0., 1.5, seconds);
    uv = .5 + turn(opening * .105) * axis * (1. + .25 * opening);
    float breathe = sin(seconds * .63 + uv.x * 8. + point.z * 2.);
    float drift = cos(seconds * .46 + uv.y * 7. - uv.x * 4.);
    uv += vec2(.012 * drift, .027 * breathe);
  } else if (isPlate(scene)) {
    // Perspective from the reading position. The book stays on its desk
    // while the constellation turns independently above the page.
    vec2 look = mouse.x < 0. ? vec2(0.) : clamp(mouse/viewport-.5,vec2(-.5),vec2(.5));
    if (scene == HUB && point.y < 355.) {
      vec3 xyz = vec3(point.xy-vec2(400.,196.), point.z*144.);
      xyz.xz = turn(.20 * sin(seconds * .28) + .48 * look.x) * xyz.xz;
      xyz.yz = turn(.08 * sin(seconds * .33) - .26 * look.y) * xyz.yz;
      uv = (vec2(400.,196.) + xyz.xy * 1500. / (1500. - xyz.z)) / vec2(800.,600.);
    }
    uv += look * point.z * .024;
  }
  return rect.xy + uv * rect.zw;
}

// Pull back from the signature, pass through seven strands seen edge on,
// then lay them flat under the hours. Every view is reversible on a scroll up.
vec2 unfurl(vec2 a, vec2 b, float row, float u, float taper, float depth) {
  vec2 pivot = viewport * vec2(.5,.49);
  float pull = smoothstep(.0,.44,tween);
  float delay = clamp(taper, -1., 1.);
  float open = smoothstep(.08 + .07 * delay,.43 + .06 * delay,tween);
  float level = smoothstep(.57 - .05 * delay,.94 + .06 * delay,tween);
  float phase = (u - .5) * 7.9 - 3.7 * (tween - .5);
  float z = sin(phase + .24 * row);
  float span = min(viewport.y * .24, viewport.x * .35);
  float wave = .68 * sin(phase + .21 * row) + .17 * cos(2. * phase - .13 * row);
  vec2 ribbon = vec2((u - .5) * viewport.x * 1.19,
                     span * (wave + row * .27 + .078 * taper));
  ribbon *= 1. / (1. - z * .12);
  vec2 coil = turn(pull * (.42 + .27 * depth)) * (a - pivot) * (1. - .78 * pull);
  return mix(pivot + mix(coil, ribbon, open), b, level);
}

// Each pair of strands describes one orbit of the journal's mark. The
// seventh circles the centre. Keep perspective continuous through the turn.
vec2 orbits(int row, float u, float taper) {
  float phase = u * 2. * PI + .56 * float(row) + 3. * tween;
  float radius = min(viewport.x * .42, viewport.y * .415);
  float tilt = float(row / 2) * PI / 3. - .17453 + (tween - .5) * 1.2;
  float opening = row == 6 ? 1. : (.37 + .08 * float(row % 2));
  float depth = sin(phase) * sqrt(1. - opening * opening);
  float size = row == 6 ? .235 : 1. - .05 * float(row % 2);
  vec2 orbit = turn(tilt) * vec2(cos(phase), sin(phase) * opening);
  orbit *= radius * (size + .045 * taper) / (1. - depth * .15);
  return viewport * .5 + orbit;
}

void main() {
  int row = gl_VertexID % ROWS;
  float id = float(gl_VertexID) + 1.;
  float h = hash(id), f = hash(id + 193.1);
  float k = smoothstep(.22 * h, .78 + .22 * h, tween);
  bool opening = fromScene == COVER && isPlate(toScene);
  bool between = isPlate(fromScene) && isPlate(toScene);
  bool trace = gl_VertexID < ROWS * SAMPLES;
  float u = trace ? float(gl_VertexID / ROWS) / float(SAMPLES - 1) : hash(id + 57.7);
  float taper = trace ? 0. : (2.*h - 1.) * (.24 + 2.5 * f*f*f);
  float crisp = smoothstep(.25,.46,tween) * (1. - smoothstep(.57,.8,tween));
  if (toScene == PHOTO) k = smoothstep(.055 + h * .17, .58 + h * .17, tween);
  float flight = 4. * k * (1. - k);
  vec2 a = project(p0,rect0,fromScene);
  vec2 b = project(p1,rect1,toScene);
  vec2 p = mix(a,b,k);
  float depth = mix(p0.z,p1.z,k);
  if (opening) {
    p = unfurl(a,b,float(row)-3.,u,taper,depth);
  } else if (between) {
    float arc = smoothstep(.07+.16*h,.44+.05*h,tween)*(1.-smoothstep(.56-.04*h,.81+.15*h,tween));
    p = mix(p,orbits(row,u,taper),arc);
  } else if (toScene == PHOTO) {
    p.y -= flight * (f+.05) * viewport.y * .21;
    p.x += flight * sin(h * 12. + p1.y * .008) * viewport.x * .09;
  } else {
    vec2 delta = b - a;
    p += flight * ((f - .5) * .59 * vec2(-delta.y, delta.x) + (h - .5) * vec2(55., -86.));
  }
  vec2 d = p - mouse;
  float reach = exp(-dot(d,d) * .000060);
  float freedom = fromScene == COVER ? (1.-k) * (1.-crisp) : .065;
  p += d * (reach * (.26 + .16 * h)) * freedom;
  float size = density * (.97 + 1.63 * f*f + .24 * depth + .8 * reach + .57 * flight);
  float light = .78 + .21 * depth;
  if (fromScene == COVER)
    light += .13 + .15 * sin(seconds * 1.34 + p.x * .014 + depth);
  float plate = mix(isPlate(fromScene) ? 1. : 0.,isPlate(toScene) ? 1. : 0.,k);
  float bead = clamp(mix(rect0.z,rect1.z,k)/800.,.53,1.32);
  size = mix(size,bead*(2.64 + f*1.12 + .38*depth),plate*(1.-flight));
  float amount = mix(fract(p0.w),fract(p1.w),k);
  alpha = mix(amount * mix(light,1.,plate), .43 * (.46 + .54*h), flight);
  ink = mix(pigment(fromScene,row,p0.z,f,int(p0.w)),pigment(toScene,row,p1.z,f,int(p1.w)),k);
  if (opening || between) {
    bool signal = trace && gl_VertexID / ROWS == (12 + 47 * row) % (SAMPLES - 24) + 12;
    int tone = signal ? 4 : ((row == 1 || row == 3) ? 3 : (row == 6 ? 0 : 2));
    float clarity = .38 * flight + .62 * crisp;
    ink = mix(ink,pigment(DESK,row,depth,f,tone),clarity);
    float scale = clamp(viewport.x / 1250.,.66,1.32);
    float dotSize = signal ? 10. : (trace ? 3.9 : 1.65 + 1.05 * f);
    size = mix(size,dotSize * scale,clarity);
    alpha = mix(alpha,trace ? .96 : (.17 + .35 * f),clarity);
  }
  if (toScene == PHOTO) {
    float develop = smoothstep(.14,.84,k);
    vec2 scaled = vec2(aspect,1.) * max(rect1.z/aspect,rect1.w);
    vec2 uv = (p1.xy / vec2(800.,600.) - anchor) * rect1.zw/scaled + anchor;
    if (photoReady) ink = mix(ink,texture(sunset,uv).rgb,develop);
    size += develop * (1.4 + 3.5 * f) * clamp(viewport.x / 1100.,.56,1.6);
    alpha = mix(alpha, .55 + .41 * f, develop) * (1. - smoothstep(.62,.94,tween));
  }
  gl_Position = vec4(p / viewport * vec2(2.,-2.) + vec2(-1.,1.),0.,1.);
  gl_PointSize = max(1.,ratio*size);
}`;
const fragment = `#version 300 es
precision mediump float;
in vec3 ink;
in float alpha;
out vec4 color;
void main() {
  float edge = 1. - smoothstep(.26,.5,distance(gl_PointCoord,vec2(.5)));
  color = vec4(ink,edge*alpha);
}`;

export function createRenderer(canvas: HTMLCanvasElement, mobile: boolean) {
  const gl = canvas.getContext('webgl2', {
    alpha: true,
    antialias: false,
    depth: false,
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
    rect0: loc('rect0'),
    rect1: loc('rect1'),
    from: loc('fromScene'),
    to: loc('toScene'),
    viewport: loc('viewport'),
    mouse: loc('mouse'),
    tween: loc('tween'),
    seconds: loc('seconds'),
    ratio: loc('ratio'),
    density: loc('density'),
    night: loc('night'),
    photoReady: loc('photoReady'),
  };
  const p0 = gl.getAttribLocation(shaders, 'p0');
  const p1 = gl.getAttribLocation(shaders, 'p1');
  const count = mobile ? budgets.mobile : budgets.desktop;
  const buffers = new Map<View, WebGLBuffer>();

  // Keep the sampler complete before the lazy, local campus photo loads.
  const texture = gl.createTexture();
  gl.bindTexture(gl.TEXTURE_2D, texture);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
  gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, 1, 1, 0, gl.RGBA, gl.UNSIGNED_BYTE, null);
  gl.uniform1i(loc('sunset'), 0);
  gl.uniform1f(loc('aspect'), .75);
  function setPhoto(image: HTMLImageElement) {
    if (!image.naturalWidth || !gl) return;
    gl.bindTexture(gl.TEXTURE_2D, texture);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, image);
    gl.uniform2f(loc('anchor'), ...photoFocus(image));
    gl.uniform1f(loc('aspect'), image.naturalWidth / image.naturalHeight);
    gl.uniform1i(u.photoReady, 1);
  }

  function prepare(view: View) {
    if (buffers.has(view) || !gl) return;
    const buffer = gl.createBuffer();
    if (!buffer) return;
    gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
    gl.bufferData(gl.ARRAY_BUFFER, sample(view, count), gl.STATIC_DRAW);
    buffers.set(view, buffer);
  }
  function bind(view: View, location: number) {
    prepare(view);
    const buffer = buffers.get(view);
    if (!gl || !buffer) return false;
    gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
    gl.vertexAttribPointer(location, 4, gl.FLOAT, false, 0, 0);
    gl.enableVertexAttribArray(location);
    return true;
  }
  const draw = ({ a, b, mix, time, width, height, start, end, mouse, dark }: Scene) => {
    const ratio = Math.min(window.devicePixelRatio || 1, 2, 2440 / Math.max(width, height));
    const w = Math.round(ratio * width),
      h = Math.round(ratio * height);
    if (!w || !h) return false;
    if (canvas.width !== w || canvas.height !== h) {
      canvas.width = w;
      canvas.height = h;
      gl.viewport(0, 0, w, h);
    }
    gl.clear(gl.COLOR_BUFFER_BIT);
    if (b === 'dusk' && mix === 1) return true;
    if (!bind(a, p0) || !bind(b, p1)) return false;
    gl.uniform2f(u.viewport, width, height);
    gl.uniform2f(u.mouse, ...mouse);
    gl.uniform1f(u.tween, mix);
    gl.uniform1f(u.seconds, time);
    gl.uniform1f(u.ratio, ratio);
    const factor = (view: View, size: number) =>
      view === 'cover' ? Math.min(1.58, 0.9 + width / 2480) : Math.min(1.05, 0.49 + size / 1780);
    gl.uniform1f(u.density, factor(a, start[2]) * (1 - mix) + factor(b, end[2]) * mix);
    gl.uniform4fv(u.rect0, start);
    gl.uniform4fv(u.rect1, end);
    gl.uniform1i(u.from, views.indexOf(a));
    gl.uniform1i(u.to, views.indexOf(b));
    gl.uniform1i(u.night, Number(dark));
    gl.drawArrays(gl.POINTS, 0, count);
    return true;
  };
  return {
    draw,
    prepare,
    setPhoto,
    dispose: () => {
      buffers.forEach((buffer) => gl.deleteBuffer(buffer));
      gl.deleteTexture(texture);
      gl.deleteProgram(shaders);
    },
  };
}
