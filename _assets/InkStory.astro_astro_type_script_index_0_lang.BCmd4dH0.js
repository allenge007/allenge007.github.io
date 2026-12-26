import{a as e,c as t,i as n,l as r,o as i,s as a,t as o,u as s}from"./timing.B87Zki2H.js";var[c,l,u,d,f]=[0,1,2,3,4],{PI:p,sin:m,cos:h,sqrt:g}=Math,_=2*p,v=[!1,!0,!1,!0,!1,!1,!1];function y(e,t){return e===1?1/(1+Math.exp((.29-t)*21)):e===3?.8/(1+Math.exp((.66-t)*24)):0}var b=class{marks=[];seed=28674;random(){return this.seed=Math.imul(this.seed,1664525)+1013904223>>>0,this.seed/4294967296}dot([e,t,n],r=0,i=.85,a=.55){let o=()=>(this.random()-.5)*a;this.marks.push([e+o(),t+o(),n,r+Math.min(.99,i)])}stroke(e,t,n=0,r=.85,i=3.6,a=.55){let o=Math.ceil(e/i);for(let e=0;e<=o;e++)this.dot(t(e/o),n,r,a)}fill(e,t,n,r,i,a=6){for(let o=0;o<t;o+=a)for(let s=Math.round(o/a)%2*a*.5;s<e;s+=a)this.dot(n(s/e,o/t),r,i,a*.3)}spot([e,t,n],r,i,a=.97){let o=Math.ceil(r*r*.46);for(let s=0;s<o;s++){let c=2.39996*s;this.dot([e+r*g(s/o)*h(c),t+r*g(s/o)*m(c),n],i,a,.35)}}ellipse(e,t,n,r,i,a,o,s=4){this.stroke(p*(n+r),a=>[e+n*h(a*_),t+r*m(a*_),i],a,o,s)}rect(e,t,n,r,i,a,o,s=.92,c=3.6){for(let l of[0,1])this.stroke(n-2*i,o=>a(e+i+(n-2*i)*o,t+r*l),o,s,c),this.stroke(r-2*i,o=>a(e+n*l,t+i+(r-2*i)*o),o,s,c);if(i>0)for(let l=0;l<4;l++)this.stroke(.5*i*p,o=>{let s=.5*p*(l+o);return a(e+(l===0||l===3?n-i:i)+i*h(s),t+(l<2?r-i:i)+i*m(s))},o,s,c)}};function x(e){let t=(e,t)=>[122+e,136-.153*e+t,-.4+8e-4*e],n=(e,t)=>[178+e+.82*t,510-.153*e+.48*t,.48+.0027*t],r=(e,t)=>[305+e,391-.153*e+t,-.59],i=(e,t)=>[250+e+.84*t,443-.153*e+.48*t,-.22];e.ellipse(413,475,310,65,-.9,l,.23,6);for(let t=0;t<570;t++){let t=e.random()-.5,n=e.random()-.5;t*t+n*n<.24&&e.dot([387+610*t,462-t*85+100*n,-.91],l,.24)}e.fill(114,69,(e,t)=>r(114*e,10+69*t),l,.55,4.8),e.rect(0,10,114,69,2,r,c),e.rect(0,0,183,64,8,i,c,.94,3),e.rect(0,8,183,64,8,i,l,.7,3),e.fill(175,50,(e,t)=>i(5+175*e,6+50*t),l,.36,6.5),e.rect(0,0,496,303,15,t,c,.98,3),e.rect(8,8,480,286,10,t,l,.84,3.9),e.stroke(279,e=>t(509,20+e*279),c,.9,3),e.stroke(476,e=>t(23+e*476,310),c,.9,3),e.stroke(23,e=>t(488+19*e,1+17*e),c),e.stroke(21,e=>t(491+16*e,306-8*e),c),e.fill(11,266,(e,n)=>t(497+10*e,22+266*n),l,.62,4.6);for(let n=0;n<3;n++)e.spot(t(28+15*n,26),3.6,n===2?u:l);e.stroke(475,e=>t(10+e*475,43),l,.63,4.6),e.stroke(96,e=>t(377+96*e,26),l,.61,5);let a=(e,n)=>t(74+366*n,71+33*e-10*y(e,n)),o=e.marks.length;for(let t=0;t<125;t++)for(let n=0;n<v.length;n++){let r=t/124;e.dot(a(n,r),v[n]?d:u,v[n]?.96:.73,.65)}e.marks.unshift(...e.marks.splice(o));for(let n=0;n<7;n++){let r=v[n]?d:l;if(e.stroke(24,e=>t(27+e*24,71+33*n),r,.77,3),e.spot(a(n,1),v[n]?6:3.3,v[n]?d:u),v[n]){let[t,r,i]=a(n,1);e.ellipse(t,r,11,11,i,d,.64,3.8);for(let t=0;t<105;t++){let t=e.random(),[r,i,o]=a(n,t);e.dot([r,i+2+e.random()*y(n,t)*9,o],d,.48)}}e.stroke(164,e=>{let[t,r,i]=a(n,0),o=1-e;return[t-156*o,r+(3-n)*o*15+24*m(e*p),i+o*.5]},v[n]?d:u,.34,5.1,1.4)}e.rect(0,0,340,112,10,n,c,.93,3.2),e.rect(0,10,340,112,10,n,l,.78,4);for(let t=0;t<4;t++)for(let r=0;r<13;r++){if(t===3&&r>2&&r<10)continue;let i=t===3&&r===2;e.rect(10+25*r,11+24*t,i?193:18,15,1.5,n,l,.85,4)}e.stroke(130,e=>n(441+23*h(e*_),48+47*m(e*_)),c,.9,3),e.stroke(49,e=>n(441,4+e*47),l,.78,3.7),e.fill(32,51,(e,t)=>n(425+32*e,33+51*t),l,.33,5);let s=(e,t)=>[570+e+t*.11,243+e*.17+t,.88];e.rect(0,0,136,121,6,s,u,.96,3),e.stroke(50,e=>s(16+e*50,20),f,.97,2.9);for(let t=0;t<4;t++){let n=[96,85,98,60][t];e.stroke(n,e=>s(16+e*n,44+16*t),l,.83,3.8)}e.marks=e.marks.filter(([e,t,n])=>{let r=(e-570-.11*(t-243))/.9813,i=t-243-r*.17;return n>.84||r<-2||r>138||i<-2||i>123})}function S(e){for(let t of[-1,1]){let n=(e,n)=>[400+t*e*(238+n*65),409+142*n-65*m(p*e*.84)+15*n*e,.08+n*.75];e.stroke(252,e=>n(e,0),c,.96,3),e.stroke(310,e=>n(e,1),c,.96,3),e.stroke(158,e=>n(1,e),c,.94,3);for(let r=1;r<=5;r++)e.stroke(309,e=>{let[i,a,o]=n(e,1);return[i+t*r*2*e,a+r*(4.4+m(p*e)),o]},r===5?c:l,.8,3.8),e.stroke(163,e=>{let[i,a,o]=n(1,e);return[i+t*2*r,a+4.4*r,o]},l,.76,3.5);for(let r=0;r<8;r++){let i=r===0?.37:r===7?.59:.66+e.random()*.1;e.stroke(240*i,e=>n(.12+e*i,.15+r*.1),r===0?t<0?u:d:l,r===0?.94:.57,r===0?3:4.9,.85)}e.fill(26,144,(e,t)=>n(.08*e,t),l,.44,4.5),e.stroke(236,e=>{let[t,r,i]=n(.7*e,.055);return[t,r-55*m(e*p),i]},l,.55,4.2)}e.stroke(166,e=>[400,409+e*165,.5],c,.93,3),e.fill(13,59,(e,t)=>[344+16*e-11*t,520+64*t-9*e,.89],f,.93,3.3);let t=[400,196,-.1],n=(e,t,n=135)=>{let r=n*h(e)*h(t),i=n*m(t),a=m(e)*h(t);return[400+r*.947-i*.321,196+i*.947+r*.321,a*.82]};for(let t=1;t<8;t++){let r=(t/8-.5)*p;e.stroke(_*135*h(r),e=>n(e*_,r),l,.57,5.35)}for(let t=0;t<14;t++)e.stroke(p*135,e=>n(t*_/14,(e-.5)*p),l,.49,5);e.ellipse(t[0],t[1],135,135,0,u,.93,3.8);for(let t=0;t<1450;t++){let t=2*e.random()-1,r=n(e.random()*_,Math.asin(t),135*(1+e.random()*.08));e.dot(r,l,.23+(r[2]+.82)*.14)}let r=(e,t)=>{let n=[.22,-.52,-1.14][e],r=[238,203,177][e]*h(t*_),i=[54,70,47][e]*m(t*_);return[400+r*h(n)-i*m(n),196+i*h(n)+r*m(n),.95*m(t*_)]};for(let t=0;t<3;t++){let n=[u,d,u][t];e.stroke(1070,e=>r(t,e),n,.92,3.4);for(let i=0;i<4;i++){let a=.052*t+.25*i+.032,[o,s,c]=r(t,a),l=i===1&&t<2;e.spot([o,s,c],l?9:4.5,l?f:n),l&&e.ellipse(o,s,15,15,c,f,.85,3.5)}}for(let t=-2;t<=2;t++)e.stroke(211,e=>{let n=408-194*e;return[400+t*(23+38*e)*m(e*p)-36*m(e*_),n,.38]},t===0?f:d,.78,4)}function C(e){let t=(e,t)=>[175+e+.19*t,118+t-.18*e,t/460];for(let n=4;n>=0;n--)e.rect(0,0,389,409,14,(e,r)=>t(e-n*4,r+n*7),n?l:c,n?.74:.98,3.5);e.stroke(401,e=>t(50,401*e),l,.78,4);for(let n=0;n<12;n++){let[r,i,a]=t(22,24+32*n);e.ellipse(r-12,i,23,8,a,u,.88,3),e.spot([r+10,i,a],3.8,c)}e.fill(218,21,(e,n)=>t(88+218*e,60+21*n),u,.95,4.8);for(let n=0;n<5;n++)e.stroke(232,e=>t(88+e*(231-n%3*18),120+n*21),l,.82,4.5);e.stroke(300,e=>t(89+e*228,303+26*Math.sin(9*e)-28*e),d,.98,2.6),e.stroke(239,e=>t(85+e*239,352),l,.7,3);for(let n of[.12,.53,.8])e.spot(t(89+n*228,303+26*Math.sin(9*n)-28*n),6.3,f)}function w(e){let t=new b;return e===`fold`?x(t):e===`network`?S(t):C(t),t.marks}function T(e,t){let n=w(e),r=new Float32Array(t*4);for(let e=0;e<t;e++){let[t,i,a,o]=n[e%n.length],s=e*4;r[s]=t,r[s+1]=i,r[s+2]=a,r[s+3]=e<n.length?o:0}return r}var E=[8,3,4,17,18,5,13];E[3],E[1];var D=[`cover`,`fold`,`network`,`notebook`,`dusk`,`timeline`,`group`,`review`,`recall`,`reading`,`compute`],O={mobile:10150,desktop:15820},{sin:k,cos:A,PI:j,sqrt:M,floor:N}=Math,P=2*j,F=(e,t,n,r)=>{let i=e*P,a=(r%7-3+(t-.5)*(.46+.35*n))/3.18,o=3*i+.68+a*.8,s=356+25*k(4*i+.6)+a*(68+46*A(o));return[400+A(i)*s+14*k(3*i),290+216*k(i)-42*A(i)+28*k(4*i+1.4)+a*(49+36*k(o))+18*k(o+a*2.4),.65*A(o)+.35*a,.32+.63*A(i)**2]},I=(e,t,n)=>[800*e,600*t,n*2-1,.94],L=E.map(e=>96+608*(1-e/24)),R={cover:F,dusk:I,timeline:(e,t,n,r)=>{let i=r%L.length,a=L[i],o=n<.3?a+A(e*P)*t*11:96+e*608,s=k(o/30+i*4)*3,c=4+19*Math.exp(-((o-a)**2)/4e3);return[o,115+i*60+(n<.3?k(e*P)*t*11:(t-.5)*c+s),.45,n<.3?.84:o<a?.48:.09]},group:(e,t,n,r)=>{let i=r%3-1,a=(1-A(e*j))/2,o=215*i*(1-a),s=114+518*e,c=300+.8*o+(t-.5)*(20+60*k(j*e)**2)+17*k(2*j*e)*(1-e),l=n<.24?39:28;return n<.41?[(n<.24?632:114)+l*A(P*e)*M(t),300+(n<.24?0:i*172)+l*k(P*e)*M(t),.52,.77]:[s,c,.05,.4]},review:(e,t,n,r)=>{let i=r%2,a=N(t*12),o=228-a*29%85;return[103+i*336+e*o,166+a*23+n*4,.4,[3,4,8].includes(a)?.86:.16]},recall:(e,t,n,r)=>{let i=e*P,a=r%3?M(52**2+t*(77**2-52**2)):104+N(n*5)*34+(t-.5)*6;return[400+a*A(i),292+a*k(i),A(i)*.6,r%3?.53:.42]},reading:(e,t,n,r)=>{let i=r%4,a=334*e,o=256*t,s=(3-i)*51;return[353+a-.9*o,77+.41*a+.47*o+s,i/4,i===3&&n<.85&&t>.18&&t<.83&&e>.12&&e<.84&&t*19%1<.29?.76:.11]},compute:(e,t,n,r)=>{let i=N(r%12/4),a=r%4,o=322+(a-i)*92,s=97+(a+i)*47,c=n<.5;return[o+(e-t)*71,s+(e+t)*36+(c?0:80*n),.3,a===3&&i===1?.86:c?.23:.11]}};function z(e,t){if(e===`fold`||e===`network`||e===`notebook`)return T(e,t);let n=1663121,r=()=>(n=Math.imul(n,1664525)+1013904223>>>0)/4294967296,i=new Float32Array(t*4),a=R[e],o=e===`cover`;for(let n=0;n<t;n++){let t=r(),s=r(),c=r(),l=o&&n%4<2,[u,d,f,p]=a(t,l?Math.round(s*34)/34:s,c,n),m=l||e===`dusk`?0:e===`cover`?3+90*r()**6:1+44*r()**8;i[4*n]=u+(r()-.5)*m,i[4*n+1]=d+(r()-.5)*m,i[4*n+2]=f,i[4*n+3]=p*(l?1.04:.83)}return i}var B=`#version 300 es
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

const int COVER=${D.indexOf(`cover`)}, DESK=${D.indexOf(`fold`)}, HUB=${D.indexOf(`network`)};
const int BOOK=${D.indexOf(`notebook`)}, PHOTO=${D.indexOf(`dusk`)};
const int ROWS=${v.length}, SAMPLES=125;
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
}`,V=`#version 300 es
precision mediump float;
in vec3 ink;
in float alpha;
out vec4 color;
void main() {
  float edge = 1. - smoothstep(.26,.5,distance(gl_PointCoord,vec2(.5)));
  color = vec4(ink,edge*alpha);
}`;function H(e,n){let r=e.getContext(`webgl2`,{alpha:!0,antialias:!1,depth:!1,powerPreference:`low-power`});if(!r)return null;let i=t(r,B,V);if(!i)return null;r.useProgram(i),r.enable(r.BLEND),r.blendFuncSeparate(r.SRC_ALPHA,r.ONE_MINUS_SRC_ALPHA,r.ONE,r.ONE_MINUS_SRC_ALPHA);let a=e=>r.getUniformLocation(i,e),o={rect0:a(`rect0`),rect1:a(`rect1`),from:a(`fromScene`),to:a(`toScene`),viewport:a(`viewport`),mouse:a(`mouse`),tween:a(`tween`),seconds:a(`seconds`),ratio:a(`ratio`),density:a(`density`),night:a(`night`),photoReady:a(`photoReady`)},c=r.getAttribLocation(i,`p0`),l=r.getAttribLocation(i,`p1`),u=n?O.mobile:O.desktop,d=new Map,f=r.createTexture();r.bindTexture(r.TEXTURE_2D,f),r.texParameteri(r.TEXTURE_2D,r.TEXTURE_MIN_FILTER,r.LINEAR),r.texParameteri(r.TEXTURE_2D,r.TEXTURE_WRAP_S,r.CLAMP_TO_EDGE),r.texParameteri(r.TEXTURE_2D,r.TEXTURE_WRAP_T,r.CLAMP_TO_EDGE),r.texImage2D(r.TEXTURE_2D,0,r.RGBA,1,1,0,r.RGBA,r.UNSIGNED_BYTE,null),r.uniform1i(a(`sunset`),0),r.uniform1f(a(`aspect`),.75);function p(e){!e.naturalWidth||!r||(r.bindTexture(r.TEXTURE_2D,f),r.texImage2D(r.TEXTURE_2D,0,r.RGBA,r.RGBA,r.UNSIGNED_BYTE,e),r.uniform2f(a(`anchor`),...s(e)),r.uniform1f(a(`aspect`),e.naturalWidth/e.naturalHeight),r.uniform1i(o.photoReady,1))}function m(e){if(d.has(e)||!r)return;let t=r.createBuffer();t&&(r.bindBuffer(r.ARRAY_BUFFER,t),r.bufferData(r.ARRAY_BUFFER,z(e,u),r.STATIC_DRAW),d.set(e,t))}function h(e,t){m(e);let n=d.get(e);return!r||!n?!1:(r.bindBuffer(r.ARRAY_BUFFER,n),r.vertexAttribPointer(t,4,r.FLOAT,!1,0,0),r.enableVertexAttribArray(t),!0)}return{draw:({a:t,b:n,mix:i,time:a,width:s,height:d,start:f,end:p,mouse:m,dark:g})=>{let _=Math.min(window.devicePixelRatio||1,2,2440/Math.max(s,d)),v=Math.round(_*s),y=Math.round(_*d);if(!v||!y)return!1;if((e.width!==v||e.height!==y)&&(e.width=v,e.height=y,r.viewport(0,0,v,y)),r.clear(r.COLOR_BUFFER_BIT),n===`dusk`&&i===1)return!0;if(!h(t,c)||!h(n,l))return!1;r.uniform2f(o.viewport,s,d),r.uniform2f(o.mouse,...m),r.uniform1f(o.tween,i),r.uniform1f(o.seconds,a),r.uniform1f(o.ratio,_);let b=(e,t)=>e===`cover`?Math.min(1.58,.9+s/2480):Math.min(1.05,.49+t/1780);return r.uniform1f(o.density,b(t,f[2])*(1-i)+b(n,p[2])*i),r.uniform4fv(o.rect0,f),r.uniform4fv(o.rect1,p),r.uniform1i(o.from,D.indexOf(t)),r.uniform1i(o.to,D.indexOf(n)),r.uniform1i(o.night,Number(g)),r.drawArrays(r.POINTS,0,u),!0},prepare:m,setPhoto:p,dispose:()=>{d.forEach(e=>r.deleteBuffer(e)),r.deleteTexture(f),r.deleteProgram(i)}}}function U(e){let t=e?.querySelector(`.header-inner`),n,r=0;return i=>{if(!(!e||!t||r===i)){if(r=i,e.toggleAttribute(`data-sky`,i>0),i===0||i===1){n?.remove();return}n||(n=document.createElement(`div`),n.className=`header-paper`,n.inert=!0,n.setAttribute(`aria-hidden`,`true`),n.append(t.cloneNode(!0)),n.querySelector(`.mobile-menu nav`)?.remove(),n.querySelector(`[data-theme-toggle]`)?.removeAttribute(`data-theme-toggle`),n.querySelectorAll(`[href]`).forEach(e=>e.removeAttribute(`href`))),n.isConnected||e.append(n),n.style.setProperty(`--edge`,(104*(1-i)-2).toFixed(2)+`%`)}}}function W(t){let r=t.querySelector(`[data-frame]`),s=t.querySelector(`[data-art]`),c=r.querySelector(`canvas`),l=Array.from(t.querySelectorAll(`.scene`)),u=l.map(e=>e.dataset.view),d=l.map(e=>e.querySelector(`[data-drawing]`)),f=l.map(e=>e.querySelector(`[data-copy]`));if(u.some((e,t)=>!D.includes(e)||!d[t]||!f[t]))return;let p=t.querySelector(`[data-campus]`),m=t.classList.contains(`story-detail`),h=U(m?null:document.querySelector(`.site-header`)),g=matchMedia(`(prefers-reduced-motion: reduce)`),_=matchMedia(`(max-width: 760px)`),v=matchMedia(`(max-height: 540px), (max-width: 760px) and (max-height: 609px)`),y=matchMedia(`print`),b=null,x=0,S=0,C=0,w=0,T=!0,E=0,O=0,k=-1,A=-1,j=1,M=!0,N=[],P=[],F=0,I=0,L=0,R=0,z=[-1e3,-1e3],B=[...z];function V(){let e=r.getBoundingClientRect();F=e.width,I=e.height,L=parseFloat(getComputedStyle(r).top),P=d.map((t,n)=>{if(u[n]===`cover`)return[0,0,F,I];let r=t.getBoundingClientRect();return[r.left-e.left,r.top-e.top,r.width,r.height]});let n=window.scrollY,i=t.getBoundingClientRect(),o=L+I*.5+(m&&_.matches?.5*P[0][3]:0);if(N=l.map(e=>{let t=e.getBoundingClientRect();return n+t.top+t.height*.5-o}),N[0]=n+i.top-parseFloat(getComputedStyle(t).getPropertyValue(`--header-height`)),N[N.length-1]=n+i.bottom-I-L,u.at(-1)===`dusk`&&(j=I*parseFloat(getComputedStyle(t).getPropertyValue(`--exit-span`)),N[N.length-1]-=j),m)for(let e=N.length-2;e>0;e--)N[e]=Math.min(N[e],N[e+1]-140);O=a(n,N,m),k=-1,M=!1}function W(e){let t=Math.round(O);for(let n=0;n<d.length;n++){let r=d[n],a=u[n],s=Math.abs(O-n),c=1-i(s,.045,.55);r.toggleAttribute(`data-active`,n===t),l[n].toggleAttribute(`data-current`,n===t);let p=a===`dusk`,g=1-i(s,.03,.38);if(r.style.opacity=String(p?g:c),r.style.setProperty(`--draw`,String(c)),m)continue;let _=f[n],v=o(s,p,e);p&&(h(i(g,.8,.98)*(1-i(e,.48,.635))),r.style.setProperty(`--canopy`,String(1-i(e,.565,.74))),r.style.setProperty(`--shade`,String(1-i(e,.27,.67)))),_.style.opacity=String(v),_.style.pointerEvents=v<.08?`none`:``}}function G(){b&&T&&!document.hidden&&!x&&(x=requestAnimationFrame(q))}function K(){R=performance.now()+6500,G()}function q(r){if(x=0,!T||!b||document.hidden)return;M&&V();let i=Math.max(0,Math.min(48,r-C));C=r,w+=i/1e3;let o=window.scrollY,s=a(o,N,m),c=s-O;O=Math.abs(c)>1.4||Math.abs(c)<2e-4?s:O+c*(1-Math.exp(-i/(m?102:69)));let l=Math.min(Math.floor(O),u.length-2),d=O-l,f=u[l],p=u[l+1];if(B[0]+=(z[0]-B[0])*(1-Math.exp(-i/125)),B[1]+=(z[1]-B[1])*(1-Math.exp(-i/125)),!b.draw({a:f,b:p,mix:e(f,p,d),time:w,width:F,height:I,start:P[l],end:P[l+1],mouse:B,dark:document.documentElement.dataset.theme===`dark`})){J();return}let h=m?0:n((o-N[N.length-1])/j);(k!==O||A!==h)&&(W(h),k=O,A=h),t.hasAttribute(`data-rendered`)||t.setAttribute(`data-rendered`,``);let g=Math.abs(c)<2e-4&&Math.abs(z[0]-B[0])+Math.abs(z[1]-B[1])<.1,_=r<R&&[`cover`,`network`].includes(u[Math.round(O)]);(!g||_)&&G()}function J(){cancelAnimationFrame(x),S&&window.cancelIdleCallback(S),x=S=0,b?.dispose(),b=null,h(0),k=-1,t.hasAttribute(`data-enhanced`)&&(t.removeAttribute(`data-enhanced`),t.removeAttribute(`data-rendered`),l.forEach((e,t)=>{e.append(d[t]),e.removeAttribute(`data-current`),d[t].removeAttribute(`style`),d[t].removeAttribute(`data-active`),f[t].removeAttribute(`style`)}))}function Y(e){e>=u.length||!window.requestIdleCallback||(S=window.requestIdleCallback(()=>{b&&(b.prepare(u[e]),Y(e+1))}))}function X(){p&&p.naturalWidth&&(b?.setPhoto(p),G())}function Z(){return m||f.every(e=>e.offsetHeight<=r.offsetHeight+1)?!0:(J(),E=t.offsetHeight,!1)}function Q(){J(),E=0,!(g.matches||v.matches||y.matches||u.length<2)&&(b=H(c,_.matches),b&&(d.forEach(e=>(e.hasAttribute(`data-wide`)?r:s).append(e)),t.setAttribute(`data-enhanced`,``),Z()&&(M=!0,X(),K(),Y(0))))}let $=new ResizeObserver(()=>{if(E){t.offsetHeight!==E&&requestAnimationFrame(()=>{E&&Q()});return}!b||!Z()||(M=!0,G())});[t,r,s,...l,...f].forEach(e=>$.observe(e)),window.addEventListener(`resize`,()=>{E&&Q()}),new IntersectionObserver(([e])=>{T=e.isIntersecting,T?(M=!0,K()):h(0)}).observe(t),p?.addEventListener(`load`,X),document.addEventListener(`visibilitychange`,K),window.addEventListener(`pageshow`,()=>{M=!0,K()}),window.addEventListener(`scroll`,K,{passive:!0}),t.addEventListener(`focusin`,e=>{if(m||!b||!(e.target instanceof HTMLElement)||!e.target.matches(`:focus-visible`))return;let t=e.target.closest(`.scene`);t&&(!t.hasAttribute(`data-current`)||e.target.closest(`[data-copy]`)?.style.pointerEvents===`none`)&&(t.scrollIntoView({block:`start`,behavior:`instant`}),M=!0,K())}),window.addEventListener(`allenge:themechange`,G),t.addEventListener(`pointermove`,e=>{e.pointerType===`mouse`&&(z[0]=e.clientX,z[1]=e.clientY-L,B[0]===-1e3&&(B[0]=z[0],B[1]=z[1]),K())}),t.addEventListener(`pointerleave`,()=>{B[0]=B[1]=z[0]=z[1]=-1e3,G()}),c.addEventListener(`webglcontextlost`,e=>{e.preventDefault(),J()}),c.addEventListener(`webglcontextrestored`,Q);for(let e of[g,v,_,y])e.addEventListener(`change`,Q);Q()}document.querySelectorAll(`[data-story]`).forEach(e=>{if(e.classList.contains(`story-home`)&&!e.querySelector(`#protein-studio`)){let e=()=>{[`#protein-studio`,`#name-protein-studio`].includes(location.hash)&&location.replace((document.documentElement.lang===`en`?`/en`:``)+`/projects/protein-studio/`)};window.addEventListener(`hashchange`,e),e()}r(e),W(e)});