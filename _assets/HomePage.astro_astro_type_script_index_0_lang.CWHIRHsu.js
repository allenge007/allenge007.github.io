import{c as e,i as t,n,r}from"./timing.B6xgiLo7.js";var i=`
uniform bool particles;
uniform bool city;
uniform float scatter;
uniform sampler2D paper;
uniform vec2 crop;
const vec2 pad=vec2(1.16,1.42);
float localTime(vec2 uv) {
  float edge=city ? .63*uv.y+.28*(1.-uv.x) : .86*(1.-uv.y);
  float ripple=.046*sin(uv.x*15.+uv.y*7.) + .031*cos(uv.y*24.-uv.x*31.);
  return 1.60*scatter - .09 - edge - ripple;
}
vec4 material(vec2 uv) {
  vec2 center=vec2(.5,.47);
  vec3 rgb=texture(paper,(uv-center)*crop+center).rgb;
  if(!city) return vec4(rgb,1.);
  // Reconstruct transparent inks. The same CSS blend applies to every frame
  // including the final one, without a colour-space change at rest.
  float weight=1.-min(min(rgb.r,rgb.g),rgb.b);
  vec3 ink=clamp((rgb-(1.-weight))/max(.01,weight),0.,1.);
  return vec4(ink,weight);
}
`,a=`#version 300 es
precision highp float;
${i}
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
}`,o=`#version 300 es
precision highp float;
${i}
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
}`;function s(t,n,r){let i=t.getContext(`webgl2`,{alpha:!0,depth:!1,antialias:!1,powerPreference:`low-power`});if(!i)return null;let s=e(i,a,o);if(!s)return null;i.useProgram(s),i.enable(i.BLEND),i.blendFuncSeparate(i.SRC_ALPHA,i.ONE_MINUS_SRC_ALPHA,i.ONE,i.ONE_MINUS_SRC_ALPHA);let c=e=>i.getUniformLocation(s,e),l={cells:c(`cells`),scatter:c(`scatter`),crop:c(`crop`),dotSize:c(`dotSize`),particles:c(`particles`)};i.uniform1i(c(`city`),Number(r)),i.uniform1i(c(`paper`),0);let u=i.createTexture();return i.bindTexture(i.TEXTURE_2D,u),i.texParameteri(i.TEXTURE_2D,i.TEXTURE_MIN_FILTER,i.LINEAR),i.texParameteri(i.TEXTURE_2D,i.TEXTURE_WRAP_S,i.CLAMP_TO_EDGE),i.texParameteri(i.TEXTURE_2D,i.TEXTURE_WRAP_T,i.CLAMP_TO_EDGE),i.texImage2D(i.TEXTURE_2D,0,i.RGBA,i.RGBA,i.UNSIGNED_BYTE,n),{draw:(e,a,o)=>{let s=Math.min(devicePixelRatio||1,2,2480/Math.max(a,o)),c=Math.ceil(a*s*1.16),u=Math.ceil(o*s*1.42);if(t.width!==c||t.height!==u){t.width=c,t.height=u,i.viewport(0,0,c,u);let e=n.naturalWidth/n.naturalHeight,r=Math.max(a/e,o);i.uniform2f(l.crop,a/(e*r),o/r)}i.clear(i.COLOR_BUFFER_BIT);let d=Math.max(2.65,Math.sqrt(a*o/(r?28500:34500))),f=Math.ceil(a/d),p=Math.ceil(o/d);i.uniform2f(l.cells,f,p),i.uniform1f(l.dotSize,d*s*1.21),i.uniform1f(l.scatter,e),i.uniform1i(l.particles,0),i.drawArrays(i.TRIANGLES,0,3),e>0&&(i.uniform1i(l.particles,1),i.drawArrays(i.POINTS,0,f*p))},dispose(){i.deleteTexture(u),i.deleteProgram(s)}}}function c(e){let i=e.querySelector(`img`),a=e.dataset.scatter===`city`,o=e.closest(`[data-outro]`),c=o?.querySelector(`.outro-sheet`),l=c?.querySelector(`.section-heading`),u=e.closest(`[data-story]`),d=matchMedia(`(prefers-reduced-motion: reduce)`),f=document.createElement(`canvas`);f.setAttribute(`aria-hidden`,`true`);let p=null,m=!1,h=!1,g=0,_=0,v=-1,y=0,b=1,x=0,S=0,C=!0;function w(){m&&!g&&!document.hidden&&!h&&!d.matches&&(g=requestAnimationFrame(D))}function T(){e.removeAttribute(`data-printing`),o?.removeAttribute(`data-animated`),p?.dispose(),p=null,f.remove(),C=!0,v=-1}function E(){let t=e.getBoundingClientRect();if(x=t.width,S=t.height,a&&o&&c){let e=c.getBoundingClientRect(),r=innerHeight-e.height,i=parseFloat(getComputedStyle(o).getPropertyValue(`--header-height`)),a=l?.getBoundingClientRect(),s=n(r,i,a&&{top:a.top-e.top,bottom:a.bottom-e.top});o.style.setProperty(`--pin`,s+`px`);let u=o.getBoundingClientRect();y=scrollY+u.top+(t.top-e.top)-innerHeight+.08*S;let d=scrollY+u.bottom-e.height-s;b=Math.max(1,d-y)}else if(u){let e=u.querySelector(`[data-frame]`),t=e.getBoundingClientRect(),n=t.height*parseFloat(getComputedStyle(u).getPropertyValue(`--exit-span`));y=scrollY+u.getBoundingClientRect().bottom-t.height-parseFloat(getComputedStyle(e).top)-n*.94,b=1.1*n}C=!1}function D(n){if(g=0,!m||d.matches||document.hidden||!i.naturalWidth)return;if(!a&&!u?.hasAttribute(`data-enhanced`)){T();return}if(C&&E(),!x||!S)return;let c=(scrollY-y)/b,l=a?r(c):t(c),D=Math.min(45,n-_);_=n;let O=l-v;if(v=v<0||Math.abs(O)<5e-4?l:v+O*(1-Math.exp(-D/72)),v===0&&!a){e.removeAttribute(`data-printing`),f.hidden=!0;return}if(!p){if(p=s(f,i,a),!p){h=!0,T();return}e.append(f),o&&(o.setAttribute(`data-animated`,``),E(),v=r((scrollY-y)/b),w())}f.hidden=!1,p.draw(v,x,S),e.setAttribute(`data-printing`,``),l!==v&&w()}function O(){C=!0,w()}let k=new ResizeObserver(O);k.observe(e),k.observe(document.body),u&&k.observe(u),new IntersectionObserver(([e])=>{m=e.isIntersecting,m&&O()},{rootMargin:a?`540px`:`0px`}).observe(o??u),window.addEventListener(`scroll`,w,{passive:!0}),window.addEventListener(`allenge:themechange`,w),window.addEventListener(`pageshow`,O),document.addEventListener(`visibilitychange`,w),i.addEventListener(`load`,()=>{T(),w()}),d.addEventListener(`change`,()=>{T(),w()}),f.addEventListener(`webglcontextlost`,e=>{e.preventDefault(),h=!0,T()}),f.addEventListener(`webglcontextrestored`,()=>{h=!1,w()})}document.querySelectorAll(`[data-scatter]`).forEach(c);