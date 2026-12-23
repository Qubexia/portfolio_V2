export default function startBotInk() {
/* The assistant's body: a speech bubble made of the same ink as the page, with a spark of bare paper in it.
   It breathes, looks towards the pointer, breaks into drops while it thinks, and ripples while it writes. */
window.BOTINK = (cv, fail) => {
  const gl = cv.getContext('webgl2', { alpha: true, premultipliedAlpha: true, antialias: false }); if (!gl) return null;
  const V = '#version 300 es\nin vec2 a;out vec2 p;void main(){p=a*1.32;gl_Position=vec4(a,0,1);}';
  const F = `#version 300 es
precision highp float;in vec2 p;out vec4 o;
uniform float t,think,talk,hot,spin,dir,px,still;uniform vec2 look;uniform vec3 ink,seal,paper;
float h1(vec2 q){return fract(sin(dot(q,vec2(127.1,311.7)))*43758.5453);}
float ns(vec2 q){vec2 i=floor(q),f=fract(q);f=f*f*(3.-2.*f);return mix(mix(h1(i),h1(i+vec2(1,0)),f.x),mix(h1(i+vec2(0,1)),h1(i+vec2(1,1)),f.x),f.y);}
float sm(float a,float b,float k){float h=max(k-abs(a-b),0.)/k;return min(a,b)-h*h*k*.25;}
float drop(vec2 q,vec2 a,vec2 b,float r1,float r2){vec2 d=b-a;float h=clamp(dot(q-a,d)/dot(d,d),0.,1.);return length(q-a-d*h)-mix(r1,r2,h);}
/* the outline: one round drop with a tail; thinking pulls it apart into three */
float body(vec2 q){float a=atan(q.y,q.x),calm=1.-think;
 float w=(.020*sin(a*2.+t*.7)+.016*sin(a*3.-t*.9+1.)+.008*sin(a*5.+t*1.3))*(1.+hot*.7);
 float k=.02+think*.24,R=think*.47,r=mix(.80,.335,think),d=9.;
 for(int i=0;i<3;i++){float g=t*2.5+float(i)*2.0944;vec2 c=vec2(cos(g),sin(g)*.94)*R*(1.+.10*sin(t*3.1+float(i)*2.));d=sm(d,length(q-c)-r*(1.+.10*think*sin(t*4.+float(i)*2.1)),k);}
 d-=w;
 d=sm(d,drop(q,vec2(-.40*dir,-.46),vec2(mix(-.40,-.90,calm)*dir,mix(-.46,-.90,calm)),.27*calm+.02,.035),.20);
 float g=t*.55+1.;vec2 s=vec2(cos(g)*.93,sin(g)*.90);d=sm(d,length(q-s)-.055*calm,.13);
 return d;}
float star(vec2 q,float R){q=abs(q)/R;float s=sqrt(q.x+1e-4)+sqrt(q.y+1e-4);return (s-1.)*R*.42;}
void main(){
 vec2 q=p;float e=.012;
 float a0=atan(q.y,q.x),rr=length(q);
 /* bristles: noise that runs along the turn of the brush */
 vec2 ca=vec2(cos(a0),sin(a0));float hair=ns(vec2(rr*30.+2.2*ca.y,ca.x*1.3+t*.05+4.))*.6+ns(vec2(rr*62.+3.*ca.x,ca.y*1.9-t*.04+9.))*.4-.5;
 float tl=(1.-smoothstep(.02,.34,drop(q,vec2(-.52*dir,-.58),vec2(-.90*dir,-.90),.10,.03)))*(1.-think);
 float dryA=smoothstep(.1,1.,dot(ca,normalize(vec2(.75*dir,-.66))))*(1.-think)*(1.-tl);
 float d=body(q)+hair*.075*dryA*smoothstep(-.20,.02,body(q));
 vec2 g=vec2(body(q+vec2(e,0))-body(q-vec2(e,0)),body(q+vec2(0,e))-body(q-vec2(0,e)))/(2.*e);
 float W=mix(mix(.52,.32,think),.075,tl),x=clamp(-d/W,0.,1.),slope=(1.-x)/max(.16,sqrt(1.-(1.-x)*(1.-x)));
 vec2 T=vec2(-q.y,q.x)/max(rr,.05);
 vec3 N=normalize(vec3(g*slope*.80,1.));N=normalize(N+vec3(q/max(rr,.05)*hair*.62*(1.-tl)*(.35+.65*x),0.)*(1.-think*.55));
 /* the rings that run out from the spark while it writes, or when it is touched */
 float ring=sin(rr*17.-t*8.)*exp(-rr*1.3)*talk;N=normalize(N+vec3(q/max(rr,.05)*ring*.30,0.));
 vec3 Vw=vec3(0,0,1),R=reflect(-Vw,N);vec3 L=normalize(vec3(-.52+look.x*.35,.66+look.y*.3,.62));
 float nv=max(N.z,0.),Fz=.035+.72*pow(1.-nv,4.);
 vec3 room=mix(vec3(.42,.37,.31),vec3(1.,.975,.93),smoothstep(-.7,.75,R.y));
 float df=.5+.5*dot(N,L);vec3 c=ink*(.34+.86*df*df)*1.1;
 float key=smoothstep(.62,.99,dot(R,L)),fill=smoothstep(.70,1.,dot(R,normalize(vec3(.85,.05,.5))));
 c+=room*Fz*.72+vec3(1.,.97,.92)*key*key*.46+vec3(1.,.95,.9)*fill*.11;
 c+=seal*1.15*pow(max(dot(N,normalize(vec3(.62,-.74,.18))),0.),2.)*.40;
 /* the spark, cut out of the ink so the paper shows, turning like a coin now and then */
 float sc=(1.-think)*(1.+hot*.12+.03*sin(t*1.7)+talk*.07*sin(t*9.));vec2 z=q-vec2(-.05*dir,.0)-look*.07;float cs=cos(spin);
 vec2 zs=vec2(z.x/max(.06,abs(cs)),z.y);float s1=star(zs,.50*max(sc,.001));
 vec2 z2=q-vec2(.33*dir,.35)-look*.10;float s2=star(z2,.20*max(sc,.001)*(1.+.12*sin(t*2.3+2.)));
 float aa=px*1.1;float m1=smoothstep(aa,-aa,s1+hair*.006)*step(.01,sc),m2=smoothstep(aa,-aa,s2)*step(.01,sc);
 float lip=smoothstep(.05,.0,abs(s1))*(1.-m1)*.0;
 float shade=smoothstep(-.10,.03,s1+(-.02)*z.y+.012);vec3 pc=paper*(1.-.10*shade*step(.0,z.y+.02));
 c+=lip;c=mix(c,pc,m1);c=mix(c,seal*1.02,m2);
 float al=smoothstep(aa,-aa,d);
 float ds=body(q-vec2(-.02,.0)-vec2(.03,-.12));float sh=(1.-smoothstep(-.18,.26,ds))*.26*(1.-think*.4);
 float A=al+(1.-al)*sh;o=vec4(c*al+vec3(.20,.13,.07)*(1.-al)*sh,A);
}`;
  const mk = (k, s) => { const h = gl.createShader(k); gl.shaderSource(h, s); gl.compileShader(h); return h };
  const U = {}; let P, ok = false, by = 0, lost = false;
  const build = () => { ok = false; by = performance.now() + 1500; P = gl.createProgram(); gl.attachShader(P, mk(gl.VERTEX_SHADER, V)); gl.attachShader(P, mk(gl.FRAGMENT_SHADER, F)); gl.bindAttribLocation(P, 0, 'a'); gl.linkProgram(P);
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW); gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0) }; build();
  cv.addEventListener('webglcontextlost', e => { e.preventDefault(); lost = true }); cv.addEventListener('webglcontextrestored', () => { build(); lost = false });
  /* prepared in the background, like the big stroke. Without motion the whole drawing happens at once, so there it is waited for. A phone that never says it is done is asked anyway after a moment */
  const par = !matchMedia('(prefers-reduced-motion:reduce)').matches && gl.getExtension('KHR_parallel_shader_compile');
  const ready = () => { if (lost) return false; if (ok) return true; if (par && performance.now() < by && !gl.getProgramParameter(P, par.COMPLETION_STATUS_KHR)) return false; if (!gl.getProgramParameter(P, gl.LINK_STATUS)) { console.error(gl.getProgramInfoLog(P)); fail(); return false } gl.useProgram(P); for (const n of ['t', 'think', 'talk', 'hot', 'spin', 'dir', 'px', 'look', 'ink', 'seal', 'paper']) U[n] = gl.getUniformLocation(P, n); return ok = true };
  const hex = (v, d) => { v = v.trim(); return /^#[0-9a-f]{6}$/i.test(v) ? [1, 3, 5].map(i => parseInt(v.slice(i, i + 2), 16) / 255) : d };
  const S = { think: 0, talk: 0, hot: 0, lx: 0, ly: 0, spin: 0 }, G = { think: 0, talk: 0, hot: 0, lx: 0, ly: 0 }; let size = 0, col = null, dir = 1, spinAt = 3.5, clock = 0;
  const colours = () => { const c = getComputedStyle(document.documentElement); col = { ink: hex(c.getPropertyValue('--ink'), [.1, .094, .086]).map(v => v * .52), seal: hex(c.getPropertyValue('--seal'), [.776, .227, .133]), paper: hex(c.getPropertyValue('--paper'), [.957, .941, .906]) }; dir = document.documentElement.dir === 'rtl' ? -1 : 1 };
  return { want: G, colours, spin() { spinAt = clock }, size(px) { const n = Math.round(px * Math.min(2.5, Math.max(1.5, devicePixelRatio || 1))); if (n !== size) { size = n; cv.width = cv.height = n } },
    draw(dt) { if (!ready()) return; if (!col) colours(); clock += dt; const k = (r) => 1 - Math.exp(-dt * r); for (const n of ['think', 'talk', 'hot']) S[n] += (G[n] - S[n]) * k(n === 'think' ? 5.5 : 7); S.lx += (G.lx - S.lx) * k(5); S.ly += (G.ly - S.ly) * k(5);
      const u = (clock - spinAt) / 1.15; if (u > 1) { spinAt = clock + 5 + Math.random() * 4; S.spin = 0 } else if (u > 0) S.spin = Math.PI * u * u * (3 - 2 * u);
      gl.viewport(0, 0, size, size); gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT); gl.uniform1f(U.t, clock); gl.uniform1f(U.think, S.think); gl.uniform1f(U.talk, S.talk); gl.uniform1f(U.hot, S.hot); gl.uniform1f(U.spin, S.spin); gl.uniform1f(U.dir, dir); gl.uniform1f(U.px, 2.64 / size); gl.uniform2f(U.look, S.lx, S.ly); gl.uniform3fv(U.ink, col.ink); gl.uniform3fv(U.seal, col.seal); gl.uniform3fv(U.paper, col.paper); gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4) } }
};
}
