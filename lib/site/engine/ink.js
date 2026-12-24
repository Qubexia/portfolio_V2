import stills from './still';

export default function startInk({ theme = {}, order, hide = {} } = {}) {
/* One smooth ink stroke in 3D. It floats over the .spot elements of the page and slowly
   changes shape between them. Plain WebGL2, no libraries. */
{
const $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)];
const RM = matchMedia('(prefers-reduced-motion:reduce)').matches, TAU = Math.PI * 2;
const mix = (a, b, t) => a + (b - a) * t, clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), smooth = (a, b, x) => { x = clamp((x - a) / (b - a || 1)); return x * x * x * (x * (6 * x - 15) + 10) };
/* a phone shows pictures of the strokes instead of drawing them live: a full screen of 3D, all the time, took more memory and heat than many phones have */
const lite = matchMedia('(max-width:860px)').matches || (matchMedia('(pointer:coarse)').matches && Math.min(screen.width, screen.height) <= 860);
const cv = $('#ink'), gl = lite ? null : cv.getContext('webgl2', { antialias: true, alpha: true, premultipliedAlpha: true }), pics = lite && !theme.flat ? stills() : null;
document.documentElement.classList.toggle('lite', lite); document.documentElement.classList.toggle('nojs3d', !gl);
const N = 256;
/* colours chosen in the dashboard, in the measure of the shaders */
const isHex = h => /^#[0-9a-f]{6}$/i.test(h || ''), part = (h, i) => parseInt(h.slice(i, i + 2), 16) / 255, PAPER = isHex(theme.paper) ? [1, 3, 5].map(i => part(theme.paper, i).toFixed(4)).join(',') : '.957,.941,.906', lin = h => isHex(h) ? [1, 3, 5].map(i => part(h, i) ** 1.7 * 1.04 + .004) : null, THICK = +theme.th || 1;

/* ---- shapes: centre line and thickness, all drawn in the same direction ---- */
const res = P => { const L = [0]; for (let i = 1; i < P.length; i++) L[i] = L[i - 1] + Math.hypot(P[i][0] - P[i - 1][0], P[i][1] - P[i - 1][1], P[i][2] - P[i - 1][2]); const T = L[P.length - 1], o = []; let j = 1; for (let i = 0; i < N; i++) { const s = T * i / (N - 1); while (j < P.length - 1 && L[j] < s) j++; const k = (s - L[j - 1]) / ((L[j] - L[j - 1]) || 1); o.push([0, 1, 2].map(c => mix(P[j - 1][c], P[j][c], k))) } return o };
const curve = (f, w) => { if (!gl) return null; const P = res(Array.from({ length: 900 }, (_, i) => f(i / 899))); return P.flatMap((p, i) => [...p, w(i / (N - 1))]) };
const rad = d => d * Math.PI / 180, ring = (a, b, z0, z1, R = 1) => u => { const g = rad(mix(a, b, u)); return [R * Math.cos(g), R * Math.sin(g), mix(z0, z1, u)] };
const soft = (V, r) => { /* closed polygon with very round corners */ const n = V.length, o = []; const pt = (a, b, d) => { const l = Math.hypot(b[0] - a[0], b[1] - a[1]); return [mix(a[0], b[0], d / l), mix(a[1], b[1], d / l)] }; o.push([mix(V[0][0], V[1][0], .1), mix(V[0][1], V[1][1], .1)]); for (let i = 1; i < n; i++) { const p = V[i % n], a = pt(p, V[i - 1], r), b = pt(p, V[(i + 1) % n], r); for (let k = 0; k <= 40; k++) { const t = k / 40, s = 1 - t; o.push([s * s * s * a[0] + 3 * s * s * t * mix(a[0], p[0], .6) + 3 * s * t * t * mix(b[0], p[0], .6) + t * t * t * b[0], s * s * s * a[1] + 3 * s * s * t * mix(a[1], p[1], .6) + 3 * s * t * t * mix(b[1], p[1], .6) + t * t * t * b[1]]) } } o.push([mix(V[n - 1][0], V[0][0], .97), mix(V[n - 1][1], V[0][1], .97)]); const P = o.map((p, i) => [p[0], p[1], mix(-.13, .13, i / (o.length - 1))]); return u => { const x = u * (P.length - 1), i = Math.min(P.length - 2, Math.floor(x)), k = x - i; return [0, 1, 2].map(c => mix(P[i][c], P[i + 1][c], k)) } };
/* open line with round corners, and a chain of bezier pieces [x0,y0,x1,y1,x2,y2,x3,y3] */
const poly = (V, r, dz = 0) => { const o = [V[0]], pt = (a, b, d) => { const l = Math.hypot(b[0] - a[0], b[1] - a[1]), k = Math.min(.5, d / l); return [mix(a[0], b[0], k), mix(a[1], b[1], k)] }; for (let i = 1; i < V.length - 1; i++) { const p = V[i], a = pt(p, V[i - 1], r), b = pt(p, V[i + 1], r); for (let k = 0; k <= 16; k++) { const t = k / 16, s = 1 - t; o.push([s * s * a[0] + 2 * s * t * p[0] + t * t * b[0], s * s * a[1] + 2 * s * t * p[1] + t * t * b[1]]) } } o.push(V[V.length - 1]); const L = [0]; for (let i = 1; i < o.length; i++) L[i] = L[i - 1] + Math.hypot(o[i][0] - o[i - 1][0], o[i][1] - o[i - 1][1]); const T = L[L.length - 1]; return u => { const s = u * T; let i = 1; while (i < o.length - 1 && L[i] < s) i++; const k = clamp((s - L[i - 1]) / (L[i] - L[i - 1] || 1)); return [mix(o[i - 1][0], o[i][0], k), mix(o[i - 1][1], o[i][1], k), mix(-dz / 2, dz / 2, u)] } };
const bez = (B, z0, z1) => u => { const x = Math.min(B.length - 1e-6, u * B.length), b = B[Math.floor(x)], t = x % 1, s = 1 - t, f = j => s * s * s * b[j] + 3 * s * s * t * b[j + 2] + 3 * s * t * t * b[j + 4] + t * t * t * b[j + 6]; return [f(0), f(1), mix(z0, z1, u)] };
const brush = (a, b) => u => mix(a, b, u ** 1.2), even = a => () => a;
/* the opening line: one long wave that dips in front of the words once, in the space between two of them */
const over2 = g => [u => [mix(-2.5, 2.5, u), -.56 * Math.cos((u - g) * TAU * 1.36 + Math.PI * 1.5), .52 * Math.exp(-(((u - g) / .058) ** 2)) - .16], u => .92 + .2 * Math.sin(u * 7 + 1)];
const SH = {
  enso: curve(ring(236, -92, -.16, .2), brush(1.18, .42)),
  silk: curve(u => [.40 * Math.sin(u * 7.2 + .5), mix(1.12, -1.12, u), .42 * Math.cos(u * 7.2 + .5)], u => .78 + .3 * Math.sin(u * 7)),
  knot: curve(u => { const t = u * TAU + .5236; return [(Math.sin(t) + 2 * Math.sin(2 * t)) / 2.9, (Math.cos(t) - 2 * Math.cos(2 * t)) / 2.9, -Math.sin(3 * t) * .36] }, even(.8)),
  wave: curve(u => [mix(-2.7, 2.7, u), .2 * Math.sin(u * 8), .34 * Math.cos(u * 6)], u => .5 + .22 * Math.sin(u * 9)),
  /* one gesture for each project */
  sweep: curve(u => [mix(-1.22, 1.22, u), .98 * Math.sin(u * TAU * .98 + .3) + mix(.12, -.12, u), .3 * Math.cos(u * 5)], brush(1.75, 1.1)),
  spiral: curve(u => { const g = rad(mix(150, -470, u)), R = mix(.34, 1.16, u ** .85); return [R * Math.cos(g), R * Math.sin(g), mix(.24, -.24, u)] }, u => mix(.75, 1.45, Math.sin(u * Math.PI)) ),
  road: curve(u => [.78 * Math.sin(u * 5.6 + .4) + mix(.14, -.14, u), mix(1.12, -1.12, u), .3 * Math.cos(u * 5.6)], brush(1.65, 1.2)),
  arch: curve(u => { const t = u * 2 - 1, g = Math.PI * (1 - clamp((u - .26) / .48)); return u < .26 ? [-.94, mix(-1.12, .12, u / .26), .14 * t] : u > .74 ? [.94, mix(.12, -1.12, (u - .74) / .26), .14 * t] : [.94 * Math.cos(g), .12 + .94 * Math.sin(g), .14 * t] }, brush(1.6, 1.25)),
  steps: curve(u => [1.0 * Math.sin(u * TAU * 1.5 + Math.PI / 2 + .25), mix(1.06, -1.06, u), .26 * Math.cos(u * TAU * 1.5)], brush(1.5, 1.2)),
  loop: curve(u => { const g = u * TAU * 1.5 + Math.PI * .5; return [mix(-1.08, 1.08, u) - .5 * Math.cos(g) * .9, -.05 + .9 * Math.sin(g + .2) * mix(1, .8, u), .3 * Math.sin(g * .7 + 1)] }, brush(1.6, 1.15)),
  weave: curve(...over2(.5)),
  circle: curve(ring(250, -106, -.1, .12, .96), brush(1.05, .8)),
  triangle: curve(soft([[-1.02, -.8], [0, 1.04], [1.02, -.8]], .62), brush(1.02, .84)),
  square: curve(soft([[-.88, -.88], [-.88, .88], [.88, .88], [.88, -.88]], .62), brush(1.02, .84)),
  line: curve(u => [mix(-1.12, 1.12, u), -.1 + .2 * u + .05 * Math.sin(u * TAU), mix(-.28, .28, u)], brush(1.25, .55)),
  eight: curve(u => { const t = u * TAU + Math.PI * 1.5; return [1.7 * Math.cos(t), 1.25 * Math.sin(t) * Math.cos(t), .24 * Math.sin(t)] }, u => .8 + .12 * Math.cos(u * TAU * 2)),
  /* gestures for the archive projects, and the ones only used inside the project pages */
  roll: curve(u => { if (u < .56) { const v = u / .56, g = rad(mix(-330, 180, v)), R = mix(.16, .62, v); return [R * Math.cos(g) + .28, R * Math.sin(g) + .5, mix(.2, 0, v)] } const v = (u - .56) / .44; return [-.34 + .26 * Math.sin(v * 5.2) * v, mix(.5, -1.15, v), .2 * Math.sin(v * 4)] }, brush(1.15, 1.35)),
  thread: curve(u => { const g = u * TAU * 3 + 2.2; return [mix(-1.12, 1.12, u) + .3 * Math.cos(g), mix(-.1, .12, u) + .56 * Math.sin(g), .22 * Math.sin(g * .5)] }, brush(1.1, .85)),
  flower: curve(u => { const g = u * TAU * .985 + 1.4, R = .8 + .27 * Math.cos(5 * (g - 1.5708)); return [R * Math.cos(g), R * Math.sin(g), .16 * Math.sin(5 * g)] }, brush(1.05, .8)),
  orbit: curve(u => { const g = u * TAU * 1.93 + 2.4, k = smooth(.36, .64, u), a = mix(.62, -.62, k), x = 1.12 * Math.cos(g), y = .5 * Math.sin(g); return [x * Math.cos(a) - y * Math.sin(a), x * Math.sin(a) + y * Math.cos(a), .34 * Math.sin(g) * mix(1, -1, k)] }, brush(.95, .7)),
  throw: curve(u => { const a = .3, b = .76, z = mix(-.34, .34, u); if (u < a) { const v = u / a; return [mix(-1.28, .02, v), -.3 - .34 * v * (2 - v), z] } if (u < b) { const g = rad(mix(-90, 270, (u - a) / (b - a))); return [.02 + .66 * Math.cos(g), .02 + .66 * Math.sin(g), z] } const v = (u - b) / (1 - b); return [mix(.02, 1.3, v), -.64 + .5 * v * v, z] }, brush(1.35, .85)),
  climb: curve(u => [mix(-1.16, 1.16, u), -.8 + .8 * smooth(.08, .5, u) + .82 * smooth(.5, .94, u), .3 * Math.cos(u * 6)], brush(1.5, 1.35)),
  pin: curve(u => { const a = .8, b = .24; if (u < b) { const v = u / b; return [mix(-.03, -.66, v ** 1.15), mix(-1.14, .02, v), -.12] } if (u > 1 - b) { const v = (1 - u) / b; return [mix(.03, .66, v ** 1.15), mix(-1.14, .02, v), .12] } const g = rad(mix(203, -23, (u - b) / (1 - 2 * b))); return [.72 * Math.cos(g), .3 + .72 * Math.sin(g), mix(-.12, .12, u)] }, brush(1.15, 1)),
  ledger: curve(u => { const n = 3, v = u * n, i = Math.min(n - 1, Math.floor(v)), f = v - i, x = i % 2 ? 1 : -1; return [x * Math.cos(Math.PI * smooth(.0, 1, f)) * -1 * -1 * 1.0, .86 - 1.72 * (i + smooth(.55, 1, f) * .5 + smooth(0, .45, f) * .5) / n, .14 * Math.sin(u * 9)] }, brush(1.15, 1)),
  pulse: curve(u => { const x = u * 2 - 1, G = (c, w) => Math.exp(-(((x - c) / w) ** 2)); return [1.3 * x, .98 * G(-.12, .15) - .86 * G(.17, .14) + .24 * G(-.55, .14) + .3 * G(.55, .16) - .05, .16 * Math.sin(x * 3)] }, brush(1.05, .75)),
  tangle: curve(u => { const t = u * TAU + .4; return [.98 * Math.sin(3 * t + .6) * (.82 + .18 * Math.cos(2 * t)), .96 * Math.sin(4 * t + 1.1) * (.86 - .14 * Math.sin(t)), .5 * Math.cos(5 * t)] }, even(.62)),
  ease: curve(u => [.42 * Math.sin(u * 5.4 - .9), mix(1.12, -1.12, u), .34 * Math.cos(u * 4.4)], brush(1.25, 1)),
  rule: curve(u => [mix(-1.12, 1.12, u), .035 * Math.sin(u * TAU * 1.1 + .5), mix(-.06, .06, u)], brush(.42, .2)),
  /* the same three, drawn from the right for Arabic */
  lineR: curve(u => [mix(1.12, -1.12, u), -.1 + .2 * u + .05 * Math.sin(u * TAU), mix(-.28, .28, u)], brush(1.25, .55)),
  ruleR: curve(u => [mix(1.12, -1.12, u), .035 * Math.sin(u * TAU * 1.1 + .5), mix(-.06, .06, u)], brush(.42, .2)),
  riverR: curve(u => [mix(6, -6, u), .17 * Math.sin(u * 15 + .6) + .07 * Math.sin(u * 27), .3 * Math.cos(u * 13)], u => .52 + .13 * Math.sin(u * 19)),
  river: curve(u => [mix(-6, 6, u), .17 * Math.sin(u * 15 + .6) + .07 * Math.sin(u * 27), .3 * Math.cos(u * 13)], u => .52 + .13 * Math.sin(u * 19)),
  /* the company mark, traced from the logo: the ring, the stem and the two bowls of the B, the C. Each is one stroke */
  mring: curve(ring(241, -72, -.1, .06), u => mix(1.02, .4, u ** 1.25) + .16 * Math.sin(Math.min(1, u * 3.2) * Math.PI)),
  mstem: curve(u => [-.40 + .015 * Math.sin(u * 5), mix(.5, -.47, u), .08], u => .56 + .05 * Math.sin(u * 9)),
  mbowl: curve(bez([[-.40, .5, -.28, .6, -.02, .62, .05, .38], [.05, .38, .1, .18, -.12, .06, -.33, .04], [-.33, .04, -.1, .06, .1, .0, .13, -.17], [.13, -.17, .16, -.4, -.1, -.5, -.41, -.46]], .12, .1), u => .38 + .1 * Math.sin(u * TAU * 2 - .9)),
  mcee: curve(bez([[.52, .3, .4, .4, .13, .34, .07, .04], [.07, .04, .02, -.22, .26, -.36, .54, -.2]], .2, .24), u => mix(.5, .16, u ** 1.4) + .06 * Math.sin(u * Math.PI)),
  /* one-line drawings, one for every service: a browser window, a phone, a dashboard, a pointer, a chain, a cloud */
  web: curve(poly([[-1.02, .36], [1.04, .36], [1.04, .78], [-1.04, .78], [-1.04, -.78], [1.04, -.78], [1.04, .3]], .17, .1), even(.6)),
  phone: curve(poly([[-.17, 1.02], [-.56, 1.02], [-.56, -1.02], [.56, -1.02], [.56, 1.02], [.2, 1.02], [.2, .84], [-.17, .84]], .2, .1), even(.6)),
  dash: curve(poly([[1.0, .12], [-.42, .12], [-.42, .8], [-1.06, .8], [-1.06, -.8], [1.06, -.8], [1.06, .8], [-.36, .8], [-.36, -.76]], .15, .16), even(.56)),
  bulb: curve(poly([[-.3, -.36], ...Array.from({ length: 25 }, (_, i) => { const a = rad(240 - i * 12.5); return [.7 * Math.cos(a), .34 + .7 * Math.sin(a)] }), [.32, -.46], [-.32, -.46], [-.32, -.74], [.32, -.74], [.26, -1.0], [-.1, -1.0]], .09, .12), even(.6)),
  shop: curve(poly([[-1.1, .14], [-.84, .9], [.84, .9], [1.1, .14], ...Array.from({ length: 36 }, (_, i) => { const s = Math.floor(i / 9), a = (i % 9 + 1) / 9 * Math.PI; return [1.1 - .55 * s - .275 * (1 - Math.cos(a)), .14 - .27 * Math.sin(a)] }), [-.86, -.02], [-.86, -.9], [.86, -.9], [.86, -.24]], .09, .14), even(.56)),
  cursor: curve(poly([[-.56, .1], [-.56, 1.0], [.72, -.18], [.13, -.22], [.44, -.86], [.12, -1.0], [-.16, -.36], [-.56, -.72], [-.56, .02]], .1, .1), even(.6)),
  chain: curve(u => { const f = u < .5, t = f ? u * 2 : u * 2 - 1, g = f ? mix(.5, TAU + .18, t) : mix(Math.PI + .35, Math.PI * 3 + .02, t), sq = v => Math.sign(v) * Math.abs(v) ** .8; const a = [-.5 + .68 * sq(Math.cos(g)), .46 * sq(Math.sin(g)), .17 * Math.sin(g)], b = [.5 + .68 * sq(Math.cos(g)), .46 * sq(Math.sin(g)), -.17 * Math.sin(g)], k = smooth(.485, .515, u), g2 = Math.PI + .35, e = TAU + .18, p = [-.5 + .68 * sq(Math.cos(e)), .46 * sq(Math.sin(e)), .17 * Math.sin(e)]; return f ? a : b }, u => .5 * Math.min(1, Math.abs(u - .5) / .03 + .02)),
  cloud: curve(bez([[-.1, -.56, -.4, -.56, -.6, -.56, -.74, -.56], [-.74, -.56, -1.2, -.56, -1.22, .04, -.76, .08], [-.76, .08, -.78, .62, -.06, .86, .22, .36], [.22, .36, .5, .62, .92, .36, .78, .0], [.78, .0, 1.24, -.02, 1.2, -.56, .76, -.56], [.76, -.56, .5, -.56, .3, -.56, .06, -.56]], -.06, .08), even(.62)),
  whole: curve(ring(236, -126, -.1, .1), brush(1.05, .95))
};
const ID = Object.keys(SH);

/* ---- GPU side ---- */
let P = {}, ready = () => true, tCurve, tNoise, tLeaf, mesh, vQuad, FB = [], W = 1, H = 1, dpr = 1, q = 1, lost = false;
/* everything that lives on the graphics chip. A phone may take it all away, for instance while the page is in the background, so it can be made again */
function build() { P = {}; FB = [];
  const HD = '#version 300 es\nprecision highp float;\n';
  /* the browser prepares the programs in the background. Asking about them before they are done would freeze the page while it opens. Some phones never say they are done, so after a moment it asks anyway */
  const prog = (v, f) => { const p = gl.createProgram(); for (const [t, s] of [[gl.VERTEX_SHADER, v], [gl.FRAGMENT_SHADER, f]]) { const h = gl.createShader(t); gl.shaderSource(h, HD + s); gl.compileShader(h); gl.attachShader(p, h) } gl.bindAttribLocation(p, 0, 'aP'); gl.bindAttribLocation(p, 1, 'aH'); gl.linkProgram(p); return { p, u: {} } };
  const par = gl.getExtension('KHR_parallel_shader_compile'), by = performance.now() + 1500; ready = () => { const L = Object.values(P); if (par && performance.now() < by && !L.every(x => gl.getProgramParameter(x.p, par.COMPLETION_STATUS_KHR))) return false; for (const { p, u } of L) { if (!gl.getProgramParameter(p, gl.LINK_STATUS)) console.error(gl.getProgramInfoLog(p), ...gl.getAttachedShaders(p).map(h => gl.getShaderInfoLog(h))); for (let i = 0, n = gl.getProgramParameter(p, gl.ACTIVE_UNIFORMS); i < n; i++) { const k = gl.getActiveUniform(p, i).name; u[k] = gl.getUniformLocation(p, k) } } ready = () => true; return true };
  const FULL = 'in vec2 aP;out vec2 uv;void main(){uv=aP*.5+.5;gl_Position=vec4(aP,0,1);}';
  P.body = prog(`in vec2 aP;in vec4 aH;uniform sampler2D uC;uniform mat4 uM,uVP;uniform vec3 uS;uniform float uT,uRev,uShadow,uGloss,uTh;out vec3 vN,vW;out vec2 vU;
vec4 at(float r,float u){float x=clamp(u,0.,1.)*${N - 1}.;float i=floor(x);ivec2 a=ivec2(int(i),int(r));return mix(texelFetch(uC,a,0),texelFetch(uC,ivec2(min(int(i)+1,${N - 1}),a.y),0),x-i);}
float ez(float t){t=clamp(t,0.,1.);return t*t*t*(t*(6.*t-15.)+10.);}
vec4 C(float u){float k=ez(uS.z*1.45-u*.45);vec4 c=mix(at(uS.x,u),at(uS.y,u),k);float m=sin(k*3.14159);
 c.z+=m*.42*sin(u*6.5+1.);c.xy*=1.-m*.06;
 c.xyz+=vec3(sin(u*5.+uT*.42),sin(u*6.3-uT*.36+2.),sin(u*4.2+uT*.5+4.))*vec3(.022,.022,.05);c.w*=uTh;return c;}
void main(){float u=mix(aH.z,aH.w,aP.x),dry=uRev>=1.?1.:sqrt(clamp((uRev-u)/.05,0.,1.));u=min(u,max(uRev,.001));float a=aP.y*6.2831853,e=.006;vec4 c=C(u);vec3 p0=C(u-e).xyz,p1=C(u+e).xyz;vec3 T=normalize(p1-p0);vec3 S=normalize(cross(T,vec3(0,0,1))+vec3(1e-5));vec3 B=cross(S,T);
 float tip=aP.x;float cl=.045*max(1.,c.w*c.w*.75);float cap=sqrt(clamp(tip/cl,0.,1.)*(2.-clamp(tip/cl,0.,1.)))*sqrt(clamp((1.-tip)/.16,0.,1.)*(2.-clamp((1.-tip)/.16,0.,1.)));
 float rw=.135*c.w,rd=.088*c.w;vec3 o=c.xyz;float hair=step(.5,aH.x);
 float sw=u*2.6+aH.y*6.283+uT*.12;float ds=1.07+aH.x*.03+.5*smoothstep(.55,1.,u)*fract(aH.y*7.3);
 if(hair>.5){o+=(S*cos(sw)*rw+B*sin(sw)*rd)*ds;rw=rd=.009+.012*fract(aH.y*13.7);}
 float g=(.035*sin(a*5.+u*4.)+.02*sin(a*11.-u*7.))*(1.-hair)*mix(.4,1.,uGloss);
 vec3 r=(S*cos(a)*rw+B*sin(a)*rd)*dry;vec3 n=normalize(S*cos(a)*rd+B*sin(a)*rw);float dg=(.175*cos(a*5.+u*4.)+.22*cos(a*11.-u*7.))*(1.-hair);n=normalize(n-normalize(-S*sin(a)*rw+B*cos(a)*rd)*dg*.5*uGloss);if(hair>.5)n=normalize(mix(n,normalize(S*cos(sw)+B*sin(sw)),.72));
 vec3 p=o+r*cap*(1.+g);vec4 w=uM*vec4(p,1);if(uShadow>.5){w.xy+=vec2(.09,-.17);}
 vN=mat3(uM)*n;vW=w.xyz;vU=vec2(u,aP.y);gl_Position=uVP*w;}`,
  `in vec3 vN,vW;in vec2 vU;out vec4 o;uniform sampler2D uN;uniform vec3 uCol,uRim;uniform float uGloss,uShadow,uFill,uFront,uD;
void main(){if(uShadow>.5){o=vec4(1);return;}vec3 N=normalize(vN),V=normalize(-vW);if(dot(N,V)<0.)N=-N;
 float s=texture(uN,vec2(vU.y*1.4,vU.x*.09)).r*.6+texture(uN,vec2(vU.y*3.4,vU.x*.2)).r*.4-.5;N=normalize(N+vec3(s,s*.4,0.)*.16);
 float ik=uFill>=1.?1.:smoothstep(-.012,.012,uFill*1.06-.03-vU.x+(texture(uN,vec2(vU.y*.22,.37)).r*.6+texture(uN,vec2(vU.y*.7,.71)).r*.4-.5)*.085);vec3 cl=mix(vec3(.845,.795,.705),uCol,ik),rm=mix(vec3(.7,.55,.4),uRim,ik);float gs=mix(.3,uGloss,ik);
 vec3 R=reflect(-V,N);float nv=max(dot(N,V),0.);float F=.035+.72*pow(1.-nv,4.);
 vec3 room=mix(vec3(.42,.37,.31),vec3(1.,.975,.93),smoothstep(-.7,.75,R.y));
 float key=smoothstep(.62,.99,dot(R,normalize(vec3(-.55,.62,.62)))),fill=smoothstep(.72,1.,dot(R,normalize(vec3(.85,.1,.5))));
 float df=.5+.5*dot(N,normalize(vec3(-.45,.75,.55)));vec3 c=cl*mix(1.,.34+.86*df*df,mix(.34,1.,gs));
 c+=room*F*mix(.12,1.,gs)+vec3(1.,.97,.92)*key*key*(.10+.34*gs)+vec3(1.,.95,.9)*fill*.10*gs;
 c+=rm*pow(max(dot(N,normalize(vec3(.6,-.75,.15))),0.),2.)*.34*gs;float al=uFront>0.?uFront*smoothstep(-.01,.012,vW.z+uD-.08):1.;if(al<=.003)discard;o=vec4(c*al,al);}`);
  P.blur = prog(FULL, `in vec2 uv;out vec4 o;uniform sampler2D uI;uniform vec2 uD;void main(){float c=texture(uI,uv).r*.18;for(int i=1;i<5;i++){float f=float(i);float w=.165-.03*f;c+=(texture(uI,uv+uD*f*1.6).r+texture(uI,uv-uD*f*1.6).r)*w;}o=vec4(c/.9);}`);
  P.back = prog(FULL, `in vec2 uv;out vec4 o;uniform sampler2D uSh,uL,uN;uniform vec2 uR;uniform float uT,uY,uLeaf,uK;
float leaf(vec2 p,float z,float l){float a=sin(uT*.23+z)*.05;p=mat2(cos(a),sin(a),-sin(a),cos(a))*p;p+=vec2(sin(uT*.31+z*2.),cos(uT*.27+z))*.012;return textureLod(uL,p*z+z*.37,l).r;}
void main(){vec2 p=(uv-vec2(.5,1.))*vec2(uR.x/uR.y,1.);p.y-=uY*.16;vec3 c=vec3(${PAPER});
 float lf=leaf(p*.55,1.,2.6)*.6+leaf(p*.42+.3,1.35,3.6)*.55;float day=1.-.5*smoothstep(.2,1.3,length(uv-vec2(.12,1.)));
 c+=vec3(.022,.020,.016)*(day-.5)*1.4;c*=1.-lf*uLeaf*vec3(.085,.095,.115);
 float s=texture(uSh,uv).r;c*=1.-s*uK*vec3(.30,.33,.37);
 float g=texture(uN,gl_FragCoord.xy/256.).g-.5;c+=g*.012;o=vec4(c,1);}`);
  const f32 = new Float32Array(ID.flatMap(k => SH[k])); tCurve = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, tCurve); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA32F, N, ID.length, 0, gl.RGBA, gl.FLOAT, f32); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.NEAREST); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.NEAREST);
  let sd = 3; const rnd = () => (sd = sd * 16807 % 2147483647) / 2147483647;
  const tex = (src, w, h) => { const t = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, t); if (h) gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA8, w, h, 0, gl.RGBA, gl.UNSIGNED_BYTE, src); else gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA8, gl.RGBA, gl.UNSIGNED_BYTE, src); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.REPEAT); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.REPEAT); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR); gl.generateMipmap(gl.TEXTURE_2D); return t };
  const nz = new Uint8Array(262144); for (let i = 0; i < nz.length; i++) nz[i] = rnd() * 255; tNoise = tex(nz, 256, 256);
  /* bamboo leaves, painted once and only ever seen as a soft shadow */
  const lc = document.createElement('canvas'); lc.width = lc.height = 1024; const g = lc.getContext('2d'); g.fillStyle = '#000'; g.fillRect(0, 0, 1024, 1024); g.fillStyle = g.strokeStyle = '#fff';
  const lf = (x, y, a, l, w) => { for (const ox of [-1024, 0, 1024]) for (const oy of [-1024, 0, 1024]) { g.save(); g.translate(x + ox, y + oy); g.rotate(a); g.beginPath(); g.moveTo(0, 0); g.quadraticCurveTo(l * .35, -w, l, 0); g.quadraticCurveTo(l * .35, w * .8, 0, 0); g.fill(); g.restore() } };
  for (let b = 0; b < 7; b++) { let x = rnd() * 1024, y = rnd() * 1024, a = .5 + rnd() * .9; for (let i = 0; i < 9; i++) { const x2 = x + Math.cos(a) * 62, y2 = y + Math.sin(a) * 62; g.lineWidth = 5; g.beginPath(); g.moveTo(x, y); g.lineTo(x2, y2); g.stroke(); x = x2; y = y2; a += (rnd() - .4) * .16; if (i > 1) for (let k = 0; k < 3; k++) lf(x, y, a + (rnd() - .5) * 1.7, 90 + rnd() * 110, 11 + rnd() * 10) } } tLeaf = tex(lc);
  /* a smooth tube for the body, a light one for the 22 fine hairs around it */
  const mk = (t, d) => { const b = gl.createBuffer(); gl.bindBuffer(t, b); gl.bufferData(t, d, gl.STATIC_DRAW) };
  const tube = (SU, SV, hd) => { const vd = [], id = []; for (let i = 0; i <= SU; i++) for (let j = 0; j <= SV; j++) vd.push(i / SU, j / SV); for (let i = 0; i < SU; i++) for (let j = 0; j < SV; j++) { const a = i * (SV + 1) + j; id.push(a, a + 1, a + SV + 1, a + 1, a + SV + 2, a + SV + 1) }
    const v = gl.createVertexArray(); gl.bindVertexArray(v); mk(gl.ARRAY_BUFFER, new Float32Array(vd)); gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0); mk(gl.ARRAY_BUFFER, new Float32Array(hd)); gl.enableVertexAttribArray(1); gl.vertexAttribPointer(1, 4, gl.FLOAT, false, 0, 0); gl.vertexAttribDivisor(1, 1); mk(gl.ELEMENT_ARRAY_BUFFER, new Uint32Array(id)); return [v, id.length] };
  /* how finely the stroke is cut. What limits a phone is the number of triangles, not the number of pixels: there the light one looks the same. The shadow is always blurred, so it needs very little and no hairs */
  const hd = []; for (let i = 0; i < 22; i++) hd.push(1 + rnd() * 6, rnd(), rnd() * .12, .9 + rnd() * .1);
  const CUT = { full: [[360, 110], [300, 8]], light: [[180, 56], [130, 3]], shadow: [[96, 14]] }, made = {}; mesh = k => made[k] ??= CUT[k].map(([a, b], i) => tube(a, b, i ? hd : [0, 0, 0, 1]));
  vQuad = gl.createVertexArray(); gl.bindVertexArray(vQuad); mk(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1])); gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
}
if (gl) {
  build();
  cv.addEventListener('webglcontextlost', e => { e.preventDefault(); lost = true; cv.style.visibility = 'hidden' });
  cv.addEventListener('webglcontextrestored', () => { build(); lost = false; cv.style.visibility = ''; layout() });
}
function targets() { FB.forEach(f => { gl.deleteFramebuffer(f.f); gl.deleteTexture(f.t) }); FB = [6, 6].map(k => { const w = Math.max(8, W / k | 0), h = Math.max(8, H / k | 0), t = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, t); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA8, w, h, 0, gl.RGBA, gl.UNSIGNED_BYTE, null); for (const [a, b] of [[gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]]) gl.texParameteri(gl.TEXTURE_2D, a, b); const f = gl.createFramebuffer(); gl.bindFramebuffer(gl.FRAMEBUFFER, f); gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, t, 0); return { f, t, w, h } }) }

/* ---- the pages: home, projects, one project, one service ---- */
const cases = $$('.case'), devs = $$('.dev'), dabs = $$('#dabs button'); let seated = null;
const seat = s => { if (seated === s) return; seated = s; devs.forEach((d, i) => s ? cases[i].firstElementChild.append(d) : $('#stage').insertBefore(d, $('#dabs'))) };
const INK = lin(theme.ink) || [.052, .046, .042], RED = lin(theme.seal) || [.70, .165, .085], RIM = [.78, .23, .13], PALE = { c: INK, rim: RIM, g: .3, fill: 0 };
const BY = Object.fromEntries(window.CASES.map(c => [c.s, c])), SV = Object.fromEntries(window.SERVICES.map(c => [c.s, c]));
const hex = h => [1, 3, 5].map(i => (parseInt(h.slice(i, i + 2), 16) / 255) ** 1.12), look = c => { const x = hex(c.c); return { c: x, rim: x.map(v => Math.min(1, v * 1.5 + .12)), g: .6, leaf: .55, rx: -.16, ry: -.3 } };
const size = c => ({ eight: .6, loop: .76, thread: .8 })[c.sh] || .84;
const rtl = () => document.documentElement.dir === 'rtl', off = e => { let y = 0; while (e) { y += e.offsetTop; e = e.offsetParent } return y };
const mid = k => off(k.el) + k.el.offsetHeight / 2 - H / 2, val = (k, n) => typeof k[n] === 'function' ? k[n]() : k[n];
let keys = [], view = { k: 'home' }, small = false, tr = 1, trLift = 0, trDur = 1.5, snap = null, cur = null, ex = null, weak = 0, drawn = 0;
const K = (sel, sh, o = {}) => { const el = o.el || (typeof sel === 'string' ? $(sel) : sel), k = { sh: ID.indexOf(sh), c: INK, rim: RIM, g: 1, k: .82, ry: 0, rx: 0, rz: 0, dy: 0, live: 1, fill: 1, leaf: .7, ...o, el }; k.auto = o.a == null && o.b == null; if (o.a == null) k.a = mid(k) - H * .16; if (o.b == null) k.b = mid(k) + H * .16; keys.push(k); return k };
/* the canvas is made again only when its size really changed. On phones it is as tall as the screen without the address bar, so the bar can come and go */
function surface() { dpr = clamp(devicePixelRatio || 1, 1.6, 2) * q; const w = W * dpr | 0, h = H * dpr | 0; if (!gl || lost || (FB.length && cv.width === w && cv.height === h)) return; cv.width = w; cv.height = h; targets(); drawn = 0 }
function layout() { small = matchMedia('(max-width:860px)').matches; W = innerWidth; H = small && cv.offsetHeight || innerHeight; stood = ''; surface(); keys = []; ({ home: homeKeys, proj: projKeys, case: () => caseKeys(K, small), serv: servKeys })[view.k]();
  /* the dashboard can move and hide sections: the stroke visits only what is there, from top to bottom */
  if (view.k === 'home' && (order?.sec || Object.keys(hide).length)) { const T = new Map(keys.map(k => [k, k.el?.isConnected ? k.el.getBoundingClientRect().top : 0])); keys = keys.filter(k => !k.el || k.el.getClientRects().length).sort((a, b) => (a.b === 1e9) - (b.b === 1e9) || T.get(a) - T.get(b)) }
  /* where text would be in the way the brush is lifted: the stroke runs out, and is written again at its next place */
  for (let i = 1; i < keys.length; i++) { const A = keys[i - 1], B = keys[i]; if (small && A.el !== B.el) B.lift = 1; if (!B.lift) continue; const gap = H * .34; if (B.auto || B.b === 1e9) B.a = mid(B) - H * .52; if (A.auto || A.top) A.b = mid(A) + H * .46; if (B.a - A.b < gap) { const c = (A.b + B.a) / 2, fa = A.auto || A.top, fb = B.auto || B.b === 1e9; if (fa && fb) { A.b = c - gap / 2; B.a = c + gap / 2 } else if (fa) A.b = B.a - gap; else B.a = A.b + gap } }
  still() }
/* on phones: hands the places over to the pictures. The underlines are drawn by the page itself */
function still() { if (!pics) return; pics.set(keys.filter(k => k.el?.isConnected && (k.sx || 1) === 1 && pics.has(ID[k.sh])).map(k => ({ el: k.el, n: ID[k.sh], a: k.a, k: k.k, dy: k.dy, c: k.c, rim: k.rim, g: k.g, fill: k.fill === 0 ? 0 : 1, rz: small ? val(k, 'rz') : 0 })), W, H); pics.pick(scrollY) }
function method() { const p = $('#process'), pt = off(p), pl = (p.offsetHeight - H) / 4; ['circle', 'triangle', 'square', rtl() ? 'lineR' : 'line'].forEach((n, i) => K('#a5', n, { a: pt + pl * (i + (i ? .3 : -.1)), b: i === 3 ? pt + pl * 4 : pt + pl * (i + .8), rx: -.1, ry: [-.14, .12, -.12, .3][i], k: [.95, 1.02, .94, .92][i], dy: [0, 0, 0, small ? -.3 : -.34][i], live: .4, fill: () => flow, lift: i ? 0 : 1 })) }
function homeKeys() { K('#h1', 'mring', { a: -1e9, b: H * .1, top: 1, rx: -.1, ry: -.3, leaf: 1, k: small ? .84 : .9, mark: 1, live: .9 });
  K('#hw', 'eight', { lift: 1, k: .6, rx: -.28, ry: .2 });
  door = K(doors[open1].querySelector('.spot'), doors[open1].dataset.sh, { lift: 1, rx: -.1, ry: -.32, live: .8, g: .9, k: .86 });
  method(); bars(); K('#hq', 'knot', { lift: 1, rx: -.2, ry: .3, k: .84 });
  ask = K('#a7', 'whole', { b: 1e9, c: RED, g: .8, leaf: 1, k: .92, lift: 1 }); ask.auto = false; { const f = $('.ask'), t = off(f); ask.a = t - H * .55 } dressAsk() }
/* the request: the red stroke underlines the blank being filled, and closes into a ring when the sentence is whole */
let ask = null, askEl = null;
function dressAsk() { if (!ask) return; const e = askEl, z = .13; Object.assign(ask, e ? { el: e, sh: ID.indexOf(rtl() ? 'ruleR' : 'rule'), size: z, sx: Math.max(30, e.offsetWidth) / 2 / (H / 2) / z / 1.13, th: 1.25, live: .12, rx: 0, ry: 0 } : { el: $('#a7'), sh: ID.indexOf('whole'), size: 0, sx: 1, th: 1, live: .5, rx: -.14, ry: -.24 }) }
function projKeys() { seat(small);
  cases.forEach((e, i) => { const c = BY[e.dataset.s], o = { ...look(c), ry: i % 2 ? .3 : -.3 }; if (small) K(e.firstElementChild, c.sh, { ...o, k: .84 }); else { const m = off(e) + e.offsetHeight / 2 - H / 2, h = e.offsetHeight * .22; K('#a4', c.sh, { ...o, a: i ? m - h : -1e9, b: m + h, k: i % 5 ? .84 : .79 }) } });
  const pale = { ...PALE, rx: -.2, ry: -.3, leaf: .8 };
  if (small) $$('.gy').forEach((e, i) => K(e, 'enso', { ...pale, k: .92, rz: i * Math.PI / 2 }));
  else { const e = $('#arch'), t = off(e); K('#a4b', 'enso', { ...pale, a: t - H * .2, b: t + e.offsetHeight - H * 1.02, k: .92, rz: () => dial }) }
  K('#a8', 'whole', { b: 1e9, c: RED, g: .8, rx: -.14, ry: -.24, leaf: 1, k: .84, lift: 1, live: .6 }) }
function servKeys() { const c = SV[view.c.s]; K('#s1', c.sh, { rx: -.1, ry: -.36, g: .9, a: -1e9, b: H * .12, top: 1, k: size(c) * 1.02 }); K('#s2', 'whole', { b: 1e9, c: RED, g: .8, rx: -.14, ry: -.24, leaf: 1, k: .84, lift: 1, live: .6 }) }
function caseKeys(K, small) { const { root, c } = view, L = look(c), q = s => root.querySelector(s), chs = [...root.querySelectorAll('.ch')], pics = [...root.querySelectorAll('.fan figure')], stage = q('.ex'); stage.classList.toggle('flow', small);
  ex = { stage, small, chs, pics, fan: q('.fan'), dabs: [...root.querySelectorAll('.stg .dabs button')], at: ex && ex.stage === stage ? ex.at : '', x: 0, y: 0 };
  const bare = !pics.length, big = size(c) * (bare && c.sh === 'eight' ? 1.32 : 1); K('#k1', c.sh, { ...L, a: -1e9, b: H * .14, top: 1, k: big * (bare ? 1 : small ? .96 : 1.02), rx: -.16, ry: -.3 });
  /* the gesture turns a little for every part of the story; projects without pictures show a new gesture each time */
  const S = ['spiral', 'arch', 'loop', 'sweep', 'road', 'silk'].filter(x => x !== c.sh), pose = i => ({ rx: [-.1, -.34, .12, -.26, .06][i % 5], ry: [.34, -.42, .5, -.24, .3][i % 5] });
  if (small) chs.forEach((e, i) => { const o = e.querySelector('.slt'); if (!o) return; const st = e.dataset.st; K(null, i === 0 ? 'tangle' : i === 1 || !bare ? c.sh : S[i % 4], { ...(i ? L : { g: .9 }), el: o, k: i ? big * .96 : .86, ...pose(i) }) });
  else chs.forEach((e, i) => { const m = off(e) + e.offsetHeight / 2 - H / 2, h = e.offsetHeight * .2; K('#k2', i === 0 ? 'tangle' : bare && i > 1 && i < 6 ? S[i % S.length] : c.sh, { ...(i ? L : { g: .9, live: 1.2 }), a: m - h, b: m + h, k: i ? big * (bare ? .86 : .92) : pics.length ? .7 : .84, ...pose(i) }) });
  const nb = [...root.querySelectorAll('.nb2')], end = K(null, 'whole', { el: nb[1].querySelector('.spot'), b: 1e9 }), last = keys[keys.length - 1];
  ex.side = (i, quiet) => { const p = BY[nb[i].dataset.s]; if (nb[i].classList.contains('at')) return; if (!quiet && cur && keys[keys.length - 1] === last && sY >= last.a) INK_leave(); Object.assign(last, look(p), { sh: ID.indexOf(p.sh), el: nb[i].querySelector('.spot'), k: size(p) * .98, rx: -.16, ry: i ? -.3 : .3 }); nb.forEach((e, j) => e.classList.toggle('at', j === i)) };
  nb.forEach(e => e.classList.remove('at')); ex.side(1, true); if (!small) nb.forEach((e, i) => { e.onpointerenter = e.onfocus = () => ex.side(i) });
  ex.dabs.forEach((b, i) => { b.onclick = () => { const e = chs[i]; scrollTo({ top: off(e) + e.offsetHeight / 2 - H / 2, behavior: RM ? 'auto' : 'smooth' }) } }); if (ex.at) poses(ex.at) }
/* where every picture stands for each part of the story. x runs from the reading side, so Arabic is a true mirror */
function poses(at) { ex.at = at; ex.stage.dataset.at = at; const n = ex.pics.length, d = rtl() ? -1 : 1, put = (e, x, y, z, a, r, s, o) => { for (const [k, v] of [['--x', (x * d).toFixed(1) + 'px'], ['--y', y.toFixed(1) + 'px'], ['--z', z.toFixed(1) + 'px'], ['--a', (a * d).toFixed(2) + 'deg'], ['--r', (r * d).toFixed(2) + 'deg'], ['--s', s.toFixed(3)], ['--o', o]]) e.style.setProperty(k, v); e.style.zIndex = 500 + Math.round(z / 4) };
  const w = ex.pics.map(e => e.offsetWidth), h = ex.pics.map(e => e.offsetHeight), fx = -W * .19, first = ex.pics.findIndex(e => e.dataset.f === at);
  const cur = i => ex.pics.forEach((e, k) => e.classList.toggle('cur', k === i)), hide = (e, i, y, s = .8) => put(e, fx, y, -60, 0, 0, s, 0), fit = (i, hh, ww) => Math.min(1.1, H * hh / h[i], W * ww / w[i]);
  /* one straight row: the main screen in the middle and larger, the others level with it. Whatever does not fit waits for its own part */
  if (at === 'open') { cur(-1); const S = ex.small, th = H * (S ? .37 : .5), gap = W * (S ? .05 : .02), sc = ex.pics.map((e, i) => Math.min(th / h[i], W * (S ? .8 : i ? .238 : .42) / w[i])), y = -H * (S ? .185 : .135); let sum = w[0] * sc[0]; const row = [0];
    for (let i = 1; i < n; i++) { const a = w[i] * sc[i] + gap; if (!S && sum + a > W * .97) continue; sum += a; i % 2 ? row.push(i) : row.unshift(i) }
    let x = 0; const X = row.map(i => { const c = x + w[i] * sc[i] / 2; x += w[i] * sc[i] + gap; return c }), c0 = S ? X[row.indexOf(0)] : (x - gap) / 2; ex.pics.forEach((e, i) => { const k = row.indexOf(i); k < 0 ? put(e, 0, y, -200, 0, 0, sc[i] * .8, 0) : put(e, X[k] - c0, y, 0, 0, 0, sc[i], 1) }); return }
  /* the problem is told by the tangle alone */
  if (at === 'mess') { cur(-1); ex.pics.forEach((e, i) => hide(e, i, H * .16)); return }
  /* the finished product: a wide screen with its detail, or two phones side by side */
  if (at === 'tidy' || at === 'rest') { const two = !(w[0] > h[0]) && n > 1 && h[1] > w[1]; cur(two ? -1 : 0); ex.pics.forEach((e, i) => { if (two && i < 2) { const s = fit(0, i ? .6 : .68, .23), o = w[0] * s * .5 + W * .011; put(e, fx + (i ? 1 : -1) * o, i ? H * .04 : -H * .02, 0, 0, 0, s, 1) } else if (!i) put(e, fx, -H * .02, 0, 0, 0, fit(0, .72, .49), 1); else hide(e, i, H * .14) }); return }
  /* everything on one grid: phones in one row, wide screens in another */
  if (at === 'wall') { cur(-1); const id = ex.pics.map((e, i) => i), tl = id.filter(i => h[i] > w[i]), wd = id.filter(i => h[i] <= w[i]), cut = a => a.length > 3 || (a.length > 2 && a === wd && !tl.length) ? [a.slice(0, Math.ceil(a.length / 2)), a.slice(Math.ceil(a.length / 2))] : [a], rows = (tl.length && wd.length ? [tl, wd] : cut(tl.length ? tl : wd)).filter(a => a.length), g = W * .016, R = rows.map(a => { const t = h[a[0]] > w[a[0]], s = Math.min(H * (rows.length > 1 ? .4 : .58) / h[a[0]], (W * .53 - g * (a.length - 1)) / a.length / w[a[0]], t ? 9 : W * .265 / w[a[0]]); return { a, s, w: w[a[0]] * s, h: h[a[0]] * s } }); let y = -(R.reduce((q, r) => q + r.h, 0) + g * (R.length - 1)) / 2;
    R.forEach(r => { r.a.forEach((i, k) => put(ex.pics[i], fx + (k - (r.a.length - 1) / 2) * (r.w + g), y + r.h / 2 - H * .01, 0, 0, 0, r.s, 1)); y += r.h + g }); return }
  /* one feature, one screen. The others step out of the way, up or down, in reading order */
  cur(first); ex.pics.forEach((e, i) => { if (i === first) put(e, fx, -H * .02, 0, 0, 0, w[i] > h[i] ? fit(i, .72, .5) : fit(i, .74, .3), 1); else hide(e, i, H * (i < first ? -.14 : .14), .86) }) }
const INK_leave = () => window.INK.leave();
function casePage() { if (!ex) return; let at = 'open'; if (!ex.small) { let n = -1, best = 1e9; ex.chs.forEach((e, i) => { const r = e.getBoundingClientRect(), c = Math.abs(r.top + r.height / 2 - H / 2); if (c < best) { best = c; n = i } }); if (scrollY < H * .42) n = -1; at = n < 0 ? 'open' : ex.chs[n].dataset.st; ex.chs.forEach((e, i) => e.classList.toggle('on', i === n)); ex.dabs.forEach((e, i) => { e.classList.toggle('on', i === n); i === n ? e.setAttribute('aria-current', 'true') : e.removeAttribute('aria-current') }) }
  if (at !== ex.at || ex.fresh) { ex.fresh = 0; poses(at) }
  if (!RM && !lite) { ex.x = mix(ex.x, m.sx * 2.4, .08); ex.y = mix(ex.y, -m.sy * 1.8, .08); if (Math.abs(ex.x - (ex.px || 0)) + Math.abs(ex.y - (ex.py || 0)) > .02) { ex.fan.style.setProperty('--ry', ex.x.toFixed(2) + 'deg'); ex.fan.style.setProperty('--rx', ex.y.toFixed(2) + 'deg'); ex.px = ex.x; ex.py = ex.y } } }

window.INK = {
  ask(e) { const same = e === askEl; if (!same && view.k === 'home' && cur && keys[keys.length - 1] === ask && sY > ask.a) { snap = { ...cur }; tr = RM ? 1 : 0; trLift = 1; trDur = e ? .85 : 1.5 } askEl = e; dressAsk(); still() },
  card(e) { const i = cards.indexOf(e.closest('.card')); return i < 0 ? null : cardAt(i) },
  leave() { if (cur) { snap = { ...cur }; tr = RM ? 1 : 0; trLift = 0; trDur = 1.5 } },
  enter(k, root, c) { view = { k, root, c }; ex = null; scr = [...document.querySelectorAll('.tilt')].filter(e => e.offsetParent && !e.closest('.reel')).map(e => ({ e, x: 0, y: 4 })); layout(); if (k === 'case') { const o = ex; poses(ex.small ? 'open' : 'tidy'); o.fan.offsetWidth; o.fresh = 1 } reveal() },
  settle() { layout(); sY = scrollY; acti = -1; row = -1; page() }
};
let scr = [];

/* ---- services: the line is drawn once, when its row comes into view ---- */
{ const o = new IntersectionObserver(L => L.forEach(x => { if (x.isIntersecting) { x.target.classList.add('go'); o.unobserve(x.target) } }), { rootMargin: '0px 0px -18% 0px' }); $$('.frow,.sv').forEach(e => o.observe(e)) }

/* ---- where to start: the chosen sentence opens, and the stroke draws what it is about ---- */
const doors = $$('.door'), doorB = doors.map(e => e.querySelector('button')); let door = null, open1 = 0;
doorB.forEach((b, i) => { b.onclick = () => { if (i === open1) return; if (view.k === 'home' && cur) { snap = { ...cur }; tr = RM ? 1 : 0; trLift = 1; trDur = 1.1 } const y = b.getBoundingClientRect().top; open1 = i; doors.forEach((e, k) => { e.classList.toggle('on', k === i); doorB[k].setAttribute('aria-expanded', k === i) }); if (small) scrollBy({ top: b.getBoundingClientRect().top - y, behavior: 'instant' }); layout() } });

/* ---- delivery times: every line is as long as the project took. The live stroke rests on the one you point at ---- */
const lines = $$('.line'); let bar = null, lit = 0;
function bars() { if (!lines.length) return; bar = K(lines[lit].querySelector('.bar'), rtl() ? 'ruleR' : 'rule', { lift: 1, live: .12, g: .9, th: .9 }); if (!small) { const e = $('.lines'), t = off(e); bar.auto = false; bar.a = t - H * .62; bar.b = t + e.offsetHeight - H * .3 } light() }
function light() { if (!bar) return; const e = lines[lit].querySelector('.bar'), z = .16; Object.assign(bar, { el: e, size: z, sx: e.offsetWidth / 2 / (H / 2) / z / 1.13 }); lines.forEach((x, i) => x.classList.toggle('on', i === lit)) }
lines.forEach((e, i) => { e.onpointerenter = e.onfocus = () => { if (i === lit || small) return; if (view.k === 'home' && cur) { snap = { ...cur }; tr = RM ? 1 : 0; trLift = 1; trDur = .8 } lit = i; light() } });

/* ---- drawing ---- */
const D = 1 / Math.tan(rad(14)), m = { x: 0, y: 0, sx: 0, sy: 0 };
const place = k => { if (k.pos) return k.pos; const r = k.el.getBoundingClientRect(), z = k.size || Math.min(r.width || W, r.height || H * .8) / H * k.k; return [(r.left + r.width / 2) / W * 2 - 1, 1 - (r.top + r.height / 2) / H * 2 + k.dy * z, z] };
let sY = scrollY, rev = RM ? 1 : 0;
const bind = (u, x, l) => { gl.activeTexture(gl.TEXTURE0 + u); gl.bindTexture(gl.TEXTURE_2D, x); gl.uniform1i(l, u) };
/* one pass of the stroke */
function ink(o) { const { A, B = A, k = 0, e = 0, asp, pos, rx, ry, rz, t } = o, s = pos[2], c1 = Math.cos(rx), s1 = Math.sin(rx), c2 = Math.cos(ry), s2 = Math.sin(ry), c3 = Math.cos(rz), s3 = Math.sin(rz);
  const sx = s * (o.sx || 1), M = new Float32Array([sx * c2 * c3, sx * (s1 * s2 * c3 + c1 * s3), sx * (-c1 * s2 * c3 + s1 * s3), 0, -s * c2 * s3, s * (-s1 * s2 * s3 + c1 * c3), s * (c1 * s2 * s3 + s1 * c3), 0, s * s2, -s * s1 * c2, s * c1 * c2, 0, pos[0] * asp, pos[1] + (asp === 1 && !B.el ? 0 : Math.sin(t * .4) * .012), -D, 1]);
  const n = .5, f = 12, V = new Float32Array([D / asp, 0, 0, 0, 0, D, 0, 0, 0, 0, (f + n) / (n - f), -1, 0, 0, 2 * f * n / (n - f), 0]), mx = p => [0, 1, 2].map(j => mix(A[p][j], B[p][j], e)), u = P.body.u;
  gl.useProgram(P.body.p); bind(0, tCurve, u.uC); bind(1, tNoise, u.uN); gl.uniformMatrix4fv(u.uM, false, M); gl.uniformMatrix4fv(u.uVP, false, V); gl.uniform3f(u.uS, A.sh, B.sh, k); gl.uniform1f(u.uT, t); gl.uniform1f(u.uRev, o.rev * 1.01); gl.uniform1f(u.uShadow, o.shadow || 0); gl.uniform1f(u.uFront, o.front || 0); gl.uniform1f(u.uTh, (o.th || 1) * THICK); gl.uniform1f(u.uD, D); gl.uniform3f(u.uCol, ...mx('c')); gl.uniform3f(u.uRim, ...mx('rim')); gl.uniform1f(u.uGloss, mix(A.g, B.g, e)); gl.uniform1f(u.uFill, o.fill);
  mesh(o.shadow ? 'shadow' : small || weak ? 'light' : 'full').forEach(([v, n], i) => { gl.bindVertexArray(v); gl.drawElementsInstanced(gl.TRIANGLES, n, gl.UNSIGNED_INT, 0, i ? 22 : 1) }) }
function draw(t) { if (!gl || lost || !keys.length || !ready()) return; let i = 0; while (i < keys.length - 1 && sY > keys[i].b) i++; let A = keys[i], B = A, k = 0, lift = 0; if (sY < A.a && i) { B = A; A = keys[i - 1]; k = clamp((sY - A.b) / (B.a - A.b || 1)); lift = B.lift } if (tr < 1 && snap) { B = k > .5 ? B : A; A = snap; k = tr; lift = trLift }
  let e = smooth(0, 1, k), pen = 1; if (lift && A !== B) { pen = Math.abs(2 * k - 1); pen = pen * pen * (3 - 2 * pen); e = k = k < .5 ? 0 : 1 }
  const a = place(A), b = B === A ? a : place(B), v = n => mix(val(A, n), val(B, n), e), asp = W / H, pos = a.map((x, j) => mix(x, b[j], e)), S = e > .5 ? B : A; cur = { th: S.th, sx: S.sx, mark: 0, sh: S.sh, pos, c: [0, 1, 2].map(j => mix(A.c[j], B.c[j], e)), rim: S.rim, g: v('g'), rx: v('rx'), ry: v('ry'), rz: v('rz'), live: v('live'), leaf: v('leaf'), fill: v('fill') };
  const lv = cur.live, o = { A, B, k, e, asp, pos, t, rx: cur.rx + (Math.sin(t * .31) * .07 - m.sy * .16) * lv, ry: cur.ry + (Math.sin(t * .23) * .2 + m.sx * .26) * lv + (lift ? 0 : Math.sin(e * Math.PI) * .5), rz: Math.sin(t * .17) * .05 + cur.rz, rev: Math.min(rev, pen), fill: cur.fill, th: mix(A.th || 1, B.th || 1, e), sx: mix(A.sx || 1, B.sx || 1, e) }; const own = S.mark ? pen : 0; if (S.mark) o.rev = Math.min(clamp(rev / .5), pen);
  /* the letters belong to the ring: same place, same turn, written after it */
  const ltr = own > .01 ? [['mstem', .44, .14], ['mbowl', .55, .24], ['mcee', .77, .23]].map(([n, a, d]) => { const k = { ...S, sh: ID.indexOf(n), el: S.el }; return { ...o, A: k, B: k, k: 0, e: 0, rev: Math.min(clamp((rev - a) / d), own) } }).filter(x => x.rev > .01) : [];
  gl.disable(gl.DEPTH_TEST); gl.bindFramebuffer(gl.FRAMEBUFFER, FB[0].f); gl.viewport(0, 0, FB[0].w, FB[0].h); gl.clearColor(0, 0, 0, 1); gl.clear(gl.COLOR_BUFFER_BIT); if (o.rev > .01) ink({ ...o, shadow: 1 }); ltr.forEach(x => ink({ ...x, shadow: 1 }));
  gl.bindVertexArray(vQuad); gl.useProgram(P.blur.p); for (const r of [1, 1.7, 2.6]) for (const d of [0, 1]) { const o = FB[1 - d], z = FB[d]; gl.bindFramebuffer(gl.FRAMEBUFFER, o.f); bind(0, z.t, P.blur.u.uI); gl.uniform2f(P.blur.u.uD, d ? 0 : r / z.w, d ? r / z.h : 0); gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4) }
  gl.bindFramebuffer(gl.FRAMEBUFFER, null); gl.viewport(0, 0, cv.width, cv.height);
  gl.clear(gl.DEPTH_BUFFER_BIT); gl.bindVertexArray(vQuad); gl.useProgram(P.back.p); const u = P.back.u; bind(0, FB[0].t, u.uSh); bind(1, tLeaf, u.uL); bind(2, tNoise, u.uN); gl.uniform2f(u.uR, W, H); gl.uniform1f(u.uT, t); gl.uniform1f(u.uY, sY / H); gl.uniform1f(u.uLeaf, cur.leaf); gl.uniform1f(u.uK, mix(.45, 1, cur.g)); gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
  gl.enable(gl.DEPTH_TEST); if (o.rev > .01) ink(o); ltr.forEach(ink) }

/* ---- quiet page motion ---- */
const met = [...$('#met').children], steps = [...$('#steps').children];
const tilt = devs.map(e => ({ i: e.firstElementChild, x: 0, y: 0 })); let acti = -1, flow = 0, dial = 0, year = 0, over = -1, row = -1;
const rows = $$('.row'), dets = [...$('#det').children]; rows.forEach((e, i) => { const on = () => { over = i }, no = () => { over = -1 }; e.addEventListener('pointerenter', on); e.addEventListener('pointerleave', no); e.addEventListener('focus', on); e.addEventListener('blur', no) });
steps.forEach((b, i) => { b.onclick = () => { const p = $('#process'); scrollTo({ top: off(p) + (p.offsetHeight - H) / 4 * (i + .55), behavior: RM ? 'auto' : 'smooth' }) } });
dabs.forEach((b, i) => { b.onclick = () => { const e = cases[i]; scrollTo({ top: off(e) + e.offsetHeight / 2 - H / 2, behavior: RM ? 'auto' : 'smooth' }) } });
let stood = '';
function process() { const y = scrollY, p = $('#process'), g = (y - off(p)) / ((p.offsetHeight - H) / 4), on = clamp(Math.floor(g), 0, 3), fr = g - on, key = clamp(g, -.1, 4.1).toFixed(3); if (lite && key === stood) return; stood = key; met.forEach((e, i) => e.classList.toggle('on', i === on && (i === 0 || fr > .17) && (i === 3 || fr < .84))); steps.forEach((e, i) => { const q = clamp(g - i); e.style.setProperty('--p', q.toFixed(3)); e.style.setProperty('--v', q > .01 ? 1 : 0); e.classList.toggle('on', i === on); e.classList.toggle('done', i < on); i === on ? e.setAttribute('aria-current', 'step') : e.removeAttribute('aria-current') }); flow = clamp((sY - off(p)) / (p.offsetHeight - H) * 1.04) }
function projPage() { let n = 0, best = 1e9; const pr = cases.map((e, i) => { const r = e.getBoundingClientRect(), c = (r.top + r.height / 2 - H / 2) / r.height; if (Math.abs(c) < best) { best = Math.abs(c); n = i } return c });
  $('#reel').classList.toggle('live', !seated && best < .75);
  if (n !== acti) { acti = n; cases.forEach((e, i) => e.classList.toggle('on', i === n)); devs.forEach((e, i) => { e.classList.toggle('on', i === n || seated); e.classList.toggle('past', i < n && !seated) }); dabs.forEach((e, i) => { e.classList.toggle('on', i === n); i === n ? e.setAttribute('aria-current', 'true') : e.removeAttribute('aria-current') }) }
  let k = over; if (k < 0 && !seated) { let d = 1e9; rows.forEach((e, i) => { const q = e.getBoundingClientRect(), c = Math.abs(q.top + q.height / 2 - H * .5); if (c < d) { d = c; k = i } }) }
  if (k !== row && k >= 0) { row = k; rows.forEach((e, i) => e.classList.toggle('on', i === k)); dets.forEach((e, i) => e.classList.toggle('on', i === k)); year = +rows[k].dataset.y; $('#year').style.setProperty('--k', year) }
  dial = RM || lite ? year * Math.PI / 2 : mix(dial, year * Math.PI / 2, .045);
  if (!RM && !lite) tilt.forEach((o, i) => { if (Math.abs(pr[i]) > 1.4) return; const c = clamp(pr[i], -1, 1); o.x = mix(o.x, m.sx * 3, .09); o.y = mix(o.y, c * 3 - m.sy * 2, .09); o.i.style.setProperty('--ry', o.x.toFixed(2)); o.i.style.setProperty('--rx', o.y.toFixed(2)) }) }
/* ---- the deck of projects ---- */
const cards = $$('.card'), faces = cards.map(e => e.firstElementChild), deckBox = $('.scenes'), tabsUp = $$('.rail button'); let stick = 0, top1 = -1;
function deck() { if (!cards.length) return; const b = deckBox.getBoundingClientRect(); if (b.top > H * 1.3 || b.bottom < -H * .3) return; stick = parseFloat(getComputedStyle(cards[0]).top) || 0;
  const e = cards.map(c => clamp(1 - (c.getBoundingClientRect().top - stick) / (H - stick))); let n = 0; e.forEach((v, i) => { if (v > .72) n = i; const a = RM || lite ? 1 : 1 - (1 - v) ** 2, s = a.toFixed(3); if (faces[i].v !== s) { faces[i].v = s; faces[i].style.setProperty('--e', s) } });
  if (n !== top1) { top1 = n; tabsUp.forEach((t, i) => i === n ? t.setAttribute('aria-current', 'true') : t.removeAttribute('aria-current')); faces.forEach((f, i) => f.classList.toggle('un', i < n)) } }
/* where the page has to stand for card i to be the one on top */
const cardAt = i => { deckBox.classList.add('flat'); const y = cards[i].getBoundingClientRect().top + scrollY; deckBox.classList.remove('flat'); return y - (stick || parseFloat(getComputedStyle(cards[i]).top) || 0) };
tabsUp.forEach((t, i) => { t.onclick = () => scrollTo({ top: cardAt(i) + 2, behavior: RM ? 'auto' : 'smooth' }) });
cards.forEach((c, i) => c.addEventListener('focusin', e => { if (e.target.matches(':focus-visible') && Math.abs(cardAt(i) - scrollY) > H * .3) scrollTo({ top: cardAt(i), behavior: 'instant' }) }));
function page(dt = .016) { if (view.k === 'case') return casePage(); if (view.k === 'proj') projPage(); if (view.k === 'home') { process(); deck() }
  if (!RM && !lite) scr.forEach(o => { const r = o.e.getBoundingClientRect(), c = (r.top + r.height / 2) / H * 2 - 1; if (Math.abs(c) > 2) return; o.x = mix(o.x, clamp(c, -1, 1) * 10 + m.sx * 9 - 8, .08); o.y = mix(o.y, 5 - m.sy * 5 + c * 6, .08); o.e.style.setProperty('--ry', o.x.toFixed(2)); o.e.style.setProperty('--rx', o.y.toFixed(2)) }) }
let io = null; const seenOnce = new WeakSet();
function reveal() { if (RM) return; document.documentElement.classList.add('js'); io ??= new IntersectionObserver(L => L.forEach(x => { if (x.isIntersecting) { x.target.classList.add('seen'); io.unobserve(x.target) } }), { rootMargin: '0px 0px -7% 0px' }); document.querySelectorAll('.r,.case .txt,.grp li').forEach(e => { if (seenOnce.has(e)) return; seenOnce.add(e); e.classList.add('up'); const s = [...e.parentElement.children].filter(x => x.classList.contains('r')); e.style.setProperty('--i', Math.max(0, Math.min(5, s.indexOf(e)))); io.observe(e) }) }
addEventListener('pointermove', e => { m.x = e.clientX / W * 2 - 1; m.y = e.clientY / H * 2 - 1 }, { passive: true });
let t0 = performance.now(), last = t0, slow = 0; function step(t, dt) { sY = RM ? scrollY : mix(sY, scrollY, 1 - Math.exp(-dt * 4)); if (Math.abs(sY - scrollY) > H * 4) sY = scrollY; m.sx = mix(m.sx, m.x, .03); m.sy = mix(m.sy, m.y, .03); if (tr < 1) tr = Math.min(1, tr + dt / trDur); if (rev < 1 && !lost && ready()) rev = Math.min(1, rev + dt / 3.4); page(dt); draw(t) }
/* a slow device gets a lighter stroke first, then fewer pixels, then half the frames */
const ease = () => { slow = 0; if (!small && !weak) weak = 1; else if (q > .45) { q *= .8; surface() } else weak = 2 };
/* phones: never more than about 60 drawings a second, and 30 while nothing but the slow sway moves. It keeps them cool, and a hot phone is a slow phone */
const gap = () => weak > 1 ? 30 : !small ? 0 : tr < 1 || rev < 1 || Math.abs(sY - scrollY) > .5 || Math.abs(m.sx - m.x) > .01 ? 10.5 : 30;
function frame(now) { if (!document.hidden) { const raw = now - last; slow = Math.max(0, slow + (raw > 90 ? 6 : raw > 30 ? 1 : -.5)); if (slow > 40 && weak < 2) ease(); if (now - drawn >= gap()) { step(RM ? 4 : (now - t0) / 1000, Math.min(.05, (now - drawn) / 1000)); drawn = now } } last = now; requestAnimationFrame(frame) }
let rz; const re = () => { clearTimeout(rz); rz = setTimeout(layout, 80) }; addEventListener('resize', re); new ResizeObserver(re).observe(document.body);
/* without the live stroke there is nothing to draw while the page rests: it is only looked at when it moves */
if (lite) { let due = 0; const look = () => { due = 0; sY = scrollY; page(); pics?.pick(sY) }; addEventListener('scroll', () => { due ||= requestAnimationFrame(look) }, { passive: true }); addEventListener('resize', () => { due ||= requestAnimationFrame(look) }); due = requestAnimationFrame(look) }
else requestAnimationFrame(frame);
/* the names only run while they are on the screen */
{ const o = new IntersectionObserver(L => L.forEach(x => x.target.classList.toggle('rest', !x.isIntersecting))); $$('.names').forEach(e => o.observe(e)) }
}
}
