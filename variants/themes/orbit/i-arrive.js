/* how this world comes in: an eclipse. The dark moon crosses the last world on a straight line and stops on the φ; the day goes,
   and its corona stands round it for as long as things pass over its unlit side; then it goes on, and what it uncovers inside
   the instrument's circle is the next world. The last one has meanwhile been divided into circles round the φ, like the paper
   discs of a volvelle: they are cut along the way of the moon, turn against one another, and are gone. */
const PASS = { a: 0.62, on: 0.15, off: 0.35, out: 0.70 }, PASSING = ['moon', 'eye2', 'snow', 'ammonite', 'splash', 'urchin', 'globe'];
const shadeOn = (on) => { const e = document.documentElement; if (on) e.dataset.p = 'shade'; else delete e.dataset.p; };
/* the doors come out while it is dark, as the planets do, one after another and in the order in which a line drawn through
   seven points meets them (the order of the days). The marks in the corners wait for the light. k null: all is over */
const shining = [], comeOut = (S, k) => {
  const say = (i, e, name, v) => { if (!e || shining[i] === v) return; shining[i] = v; if (v < 0) e.style.removeProperty(name); else e.style.setProperty(name, v); }, over = k === null;
  ['aph-controls', 'aph-passage', 'v-hands'].forEach((id, i) => say(i, document.getElementById(id), '--o-lit', over ? -1 : +U.clamp((k - 0.37) / 0.03).toFixed(2)));
  S.doors.forEach((o, i) => say(i + 3, o.a, '--come', over ? -1 : +U.clamp((k - 0.168 - (i * 5 % 7) * 0.0245) / 0.026).toFixed(2)));
};

/* all of it is worked out for every point of the page at once. RING says of each disc: where it begins and ends, how far it has turned and
   whether it still lies (0), turns (1) or is gone (2); the middle of what is left of it and half of that as angles, and the same for what is
   engraved on it; its ticks, their kind, its signs and where the first of those is kept. WHICH says which disc is how far from the middle */
const LINED = `/* light lines where the last world is dark, and dark ones where it is light */
uniform sampler2D OLD;uniform float DIM;flat out vec3 ink;void inked(){ink=dot(textureLod(OLD,vec2(.5),20.).rgb,vec3(.3,.56,.14))*(1.-DIM)<.40?vec3(.949,.929,.855):vec3(.067,.075,.078);}`;
const RULED = `#define TAU 6.2831853
float cov(float d){return clamp(d*Z.z+.5,0.,1.);}
float pen(float d,float w){return clamp(max(1.,w*Z.z)*.5-abs(d)*Z.z+.5,0.,1.);}
vec2 turned(vec2 v,float a){float c=cos(a),s=sin(a);return vec2(c*v.x+s*v.y,c*v.y-s*v.x);}
float page(vec2 q){vec2 s=min(q,Z.xy/Z.z-q);return step(0.,min(s.x,s.y));}`;
const VEILED = [`#version 300 es
layout(location=0) in vec2 p;${LINED}
void main(){inked();gl_Position=vec4(p,0.,1.);}`, `#version 300 es
precision highp float;precision highp int;
flat in vec3 ink;out vec4 O;uniform highp sampler2D RING;uniform sampler2D OLD,WHICH,SIGNS,BODY,CROWN;
/* C the φ's circle (middle, radius) and how far the last disc reaches; Z the page in pixels, and pixels to one of its own; M the moon's middle, is it there (2: with a picture on it), the first light; W the way of the moon as it is ruled in: from, to, before the φ and behind it;
   E how much of the circle on the φ is drawn, are its ticks there, how much of the corona is, does the last world still lie inside of the circle; LO which copy of a picture is read, and rows of signs */
uniform vec4 C,M,W,E;uniform vec3 Z;uniform vec2 LO;uniform float DIM;
${RULED}
const vec2 U=vec2(.813878,.581035);
float wrap(float a){return mod(a+TAU*.5,TAU)-TAU*.5;}
int disc(float r){int i=int(texelFetch(WHICH,ivec2(min(r/C.w,.9995)*1024.,0),0).r*255.+.5);vec4 a=texelFetch(RING,ivec2(i,0),0);return r<a.x?max(i-1,0):r>=a.y?i+1:i;}
vec4 over(vec4 c,vec3 k,float a){return vec4(k*a,a)+c*(1.-a);}
void main(){
  vec2 p=vec2(gl_FragCoord.x,Z.y-gl_FragCoord.y)/Z.z,v=p-C.xy;float r=length(v),g=atan(v.y,v.x);vec4 c=vec4(0.);bool out1=r>=C.z;int i=out1?disc(r):-1;vec4 a=vec4(0.),b=a,k=a;if(out1){a=texelFetch(RING,ivec2(i,0),0);b=texelFetch(RING,ivec2(i,1),0);k=texelFetch(RING,ivec2(i,2),0);}
  /* what still lies there as it lay, and the discs that turn */
  bool turns=out1&&a.w==1.;vec2 q=turns?C.xy+turned(v,a.z):p;float in1=page(q),f=out1?(turns?cov((b.y-abs(wrap(g-a.z-b.x)))*r)*cov(r-a.x)*in1:a.w<.5?1.:0.):E.w;if(f>0.)c=vec4(textureLod(OLD,q*Z.z/Z.xy,0.).rgb,1.)*f;
  /* the smaller lie on the larger, and each throws a thin shadow */
  vec2 s=v-vec2(2.5,4.);float rs=length(s);if(rs>=C.z){int j=disc(rs);vec4 d=texelFetch(RING,ivec2(j,0),0),e=texelFetch(RING,ivec2(j,1),0);if(d.w==1.){float h=.30*cov((e.y-abs(wrap(atan(s.y,s.x)-d.z-e.x)))*rs)*page(C.xy+turned(s,d.z));vec4 z=vec4(.031,.039,.071,1.)*h;c=j<i?z+c*(1.-h):c+z*(1.-c.a);}}
  c.rgb=mix(c.rgb,vec3(.027,.043,.110)*c.a,DIM);
  /* its corona, for a moment: it lies on the last world and never on the next */
  if(E.z>.01){vec2 w=v*118./C.z/vec2(1080.,800.)+.5;float h=E.z*.92*cov(r-C.z)*step(0.,min(min(w.x,w.y),min(1.-w.x,1.-w.y)));if(h>0.){vec4 z=vec4(vec3(textureLod(CROWN,w,LO.x).r),1.)*h;c=z+c-z*c;}}
  /* what is engraved on the discs: it is drawn outwards while it is dark, and turns with them. Nothing is engraved where the sheet ends */
  if(b.w>0.){
    float y=g-a.z,e=(b.w-abs(wrap(y-b.z)))*r,on=cov(e),l=pen(r-a.y+.5,1.05)*on,o=0.,at=a.y-4.,st=TAU/k.x,j=floor(y/st+.5),j2=mod(j,12.),z=j2<.5?11.:abs(j2-6.)<.5?7.:3.6;if(turns)l=max(l,max(pen(r-a.x-.5,1.05)*on,pen(e,1.05)));
    if(k.y!=2.||mod(j,3.)<.5)o=pen((y-j*st)*r,.8)*cov(r-at+z)*cov(at-r)*step(abs(wrap(j*st-b.z)),b.w);if(k.y!=2.)o=max(o,pen(r-at,.8)*on);
    if(k.z>0.){float sg=TAU/k.z,m=floor(y/sg+.5);if(abs(wrap(m*sg-b.z))<b.w-.03){float h=m*sg+a.z;vec2 u=vec2(cos(h),sin(h)),t=vec2(dot(v,vec2(-u.y,u.x)),a.y-26.-dot(v,u));if(max(abs(t.x),abs(t.y))<10.5){float id=k.w+mod(m,k.z);t=(vec2(mod(id,64.),floor(id/64.))+.5+t/22.)/vec2(64.,LO.y);o=max(o,textureLod(SIGNS,vec2(t.x,1.-t.y),0.).r);}}}
    c=over(c,ink,(1.-(1.-l)*(1.-.85*o))*(turns?in1:1.));}
  /* the way of the moon, ruled in before it comes; and the circle on the φ */
  {float x=dot(v,U),l=x<0.?min(-x-W.x,W.y+x):min(x-W.z,W.w-x);if(W.y>0.)c=over(c,ink,.8*pen(dot(v,vec2(-U.y,U.x)),.9)*cov(l));}
  {float t=mod(g+TAU*.25,TAU),on=step(t,TAU*E.x),o=pen(r-C.z-1.,1.5)*on;if(E.y>.5){float j=floor(t/TAU*240.+.5),l=mod(j,20.)<.5?.075:mod(j,4.)<.5?.034:.018;o=max(o,pen(r-C.z*1.05-1.,.9)*on);if(j<240.*E.x)o=max(o,pen((t-j*TAU/240.)*r,.9)*cov(r-C.z)*cov(C.z*(1.+l)-r));}c=over(c,ink,o);}
  /* the moon itself, and what passes over it, as the light that the earth throws back would show it. A body, not a hole: it is a little lighter towards its edge */
  if(M.z>0.){vec2 m=(p-M.xy)/C.z;float l=length(m)*C.z;vec3 k=vec3(.071,.094,.188);if(M.z>1.5){float e=clamp((l/C.z*.5-.2)/.3,0.,1.);k=textureLod(BODY,.5+m*.484375,LO.x).r*vec3(.224,.275,.420)*(e<.8?mix(vec3(.435,.455,.502),vec3(.663,.682,.733),e/.8):mix(vec3(.663,.682,.733),vec3(1.),(e-.8)/.2));}
    c=over(c,k,cov(C.z+.5-l));c=over(c,vec3(.039,.051,.094),pen(l-C.z,1.4));}
  /* the first of the light: one point on its edge */
  if(M.w>.01){vec2 d=(p-M.xy)/C.z+U;float t=length(d)/.55;vec4 k=t<.10?mix(vec4(1.,.980,.894,1.),vec4(1.,.925,.690,.9),t*10.):t<.34?mix(vec4(1.,.925,.690,.9),vec4(.941,.698,.243,.34),(t-.10)/.24):vec4(.941,.698,.243,.34*max(0.,(1.-t)/.66));k.a*=M.w;c+=vec4(k.rgb*k.a,k.a);
    vec2 e=abs(vec2(dot(d,U),dot(d,vec2(-U.y,U.x))));float l=max(cov((1.-e.x/.95-e.y/.012)*.012*C.z),cov((1.-e.y/.62-e.x/.012)*.012*C.z))*.85*M.w;c+=vec4(1.,.965,.839,1.)*l;}
  O=min(c,1.);}`];
/* the rim of a disc and its ticks are one stroke: from the last tick a straight line leads to where the rim begins, through whatever lies between, and only under the moon. One narrow
   strip for each, from RING's last line: both ends, seen from the middle */
const CHORDS = [`#version 300 es
${LINED}
uniform highp sampler2D RING;uniform vec4 C;uniform vec3 Z;out vec2 v;flat out vec4 q;flat out vec2 a;
void main(){inked();q=texelFetch(RING,ivec2(gl_InstanceID,3),0);a=texelFetch(RING,ivec2(gl_InstanceID,0),0).zw;vec2 d=q.zw-q.xy,n=normalize(d+vec2(1e-6,0.))*2.;v=((gl_VertexID&1)==0?q.xy-n:q.zw+n)+vec2(-n.y,n.x)*((gl_VertexID&2)==0?-1.:1.);if(q==vec4(0.))v=vec2(-1e5);vec2 p=(C.xy+v)*Z.z/Z.xy*2.-1.;gl_Position=vec4(p.x,-p.y,0.,1.);}`, `#version 300 es
precision highp float;flat in vec3 ink;in vec2 v;flat in vec4 q;flat in vec2 a;out vec4 O;uniform vec4 C,M;uniform vec3 Z;
${RULED}
void main(){vec2 d=q.zw-q.xy,w=v-q.xy;float l=max(length(d),1e-3),x=dot(w,d)/l,o=.85*pen((w.y*d.x-w.x*d.y)/l,.8)*cov(min(x,l-x))*(a.y==1.?page(C.xy+turned(v,a.x)):1.);if(M.z>0.)o*=1.-cov(C.z+.7-length(C.xy+v-M.xy));O=vec4(ink*o,o);}`];
/* where nothing should move, the last world only pales */
const PALING = `#version 300 es
precision highp float;out vec4 O;uniform sampler2D OLD;uniform vec3 Z;uniform float K;void main(){O=vec4(texelFetch(OLD,ivec2(gl_FragCoord.x,Z.y-gl_FragCoord.y),0).rgb,1.)*(1.-K);}`;

function* Coming(G) {
  const gl = G.gl, still = V.calm, prog = still ? G.prog(V.VS, PALING) : G.prog(...VEILED), chords = still ? null : G.prog(...CHORDS), none = gl.createVertexArray(), GREY = { internal: gl.R8, format: gl.RED, mip: true }, NEAR = { nearest: true, internal: gl.RGBA32F, type: gl.FLOAT };
  if (still) return { draw(a) { const u = prog.use().u; comeOut(a.S, a.k); G.bind(u.OLD, 0, a.old); gl.uniform3f(u.Z, a.W, a.H, a.dpr); gl.uniform1f(u.K, U.smooth(0, 1, a.k)); G.full(); }, end(a) { comeOut(a.S, null); } };
  const grey = function* (url) { try { const im = yield U.bitmap(url); const t = G.tex(0, 0, Object.assign({ src: im }, GREY)); if (im.close) im.close(); yield 0; return t; } catch (_) { return null; } };
  const pen = Pen(G), bodies = [], crown = yield* grey(GROUND.corona), data = new Float32Array(12 * 4 * 4), table = G.tex(12, 4, Object.assign({ data }, NEAR)), which = G.tex(1024, 1, { internal: gl.R8, format: gl.RED, nearest: true }); for (const n of PASSING) { const t = yield* grey(ROUND[n][0]); if (t) bodies.push(t); }
  let Q = null; const P = PASS, u0 = Math.cos(P.a), u1 = Math.sin(P.a);
  return {
    /* the circles that the last world is divided into, none as wide as the next, and what is written on them */
    *start(a) {
      const { S, w, h } = a, home = S.u < 0.5, q = ring(S), cb = S.seal, cx = home ? q.cx : cb.x + cb.s / 2, cy = home ? q.cy : cb.y + cb.s / 2, R = home ? q.R : Math.max(cb.s * 0.6, Math.min(w, h) * 0.12);
      gl.bindTexture(gl.TEXTURE_2D, a.old); gl.generateMipmap(gl.TEXTURE_2D); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR); yield;
      const far = Math.hypot(Math.max(cx, w - cx), Math.max(cy, h - cy)) + 6, r = A.rng(23), n = Math.round(U.clamp((far - R) / 58, 7, 12)), ws = Array.from({ length: n }, (_, i) => 0.5 + r() + i * 0.05), sum = ws.reduce((x, v) => x + v, 0); let at = R, signs = 0;
      const rings = ws.map((v, i) => { const r0 = at; at += v / sum * (far - R); const o = { r0, r1: i === n - 1 ? far : at, dir: i % 2 ? -1 : 1, turn: 0.55 + r() * 0.75, kind: Math.floor(r() * 4), ticks: Math.round(TAU * at / (6 + r() * 5) / 12) * 12, signs: 0, first: signs }; if (o.r1 - r0 > 34 && o.kind !== 1) signs += o.signs = 12 * Math.max(1, Math.round(o.r1 / 330)); return o; });
      const list = []; for (const [i, o] of rings.entries()) { if (!o.signs) continue; const l = { runs: [], count: 0, x: 0, y: 0, z: 1, g: 0 }; pen.take(l, (L) => L.pen(1.05, 1, (x) => { for (let j = 0; j < o.signs; j++) { const m = o.first + j; sign(x, j * (360 / o.signs) + (i + 1) * 1000, (m % 64 + 0.5) * 22, (Math.floor(m / 64) + 0.5) * 22, 13, '', 0); } })); list.push(l); yield; }
      const rows = Math.max(1, Math.ceil(signs / 64)), k = Math.min(1.5 * a.dpr, 2.9), W = Math.round(64 * 22 * k), H = Math.round(rows * 22 * k), tex = G.tex(W, H, { internal: gl.R8, format: gl.RED }), f = G.fbo(tex); pen.dye(0, WHITE); pen.lay(list, list.length, W, H, k, NONE, ONES, f); list.forEach(pen.drop); gl.deleteFramebuffer(f);
      const map = new Uint8Array(1024); for (let i = 0, j = 0; i < 1024; i++) { while (j < n - 1 && (i + 0.5) / 1024 * far >= rings[j].r1) j++; map[i] = j; } gl.bindTexture(gl.TEXTURE_2D, which); gl.pixelStorei(gl.UNPACK_ALIGNMENT, 1); gl.texSubImage2D(gl.TEXTURE_2D, 0, 0, 0, 1024, 1, gl.RED, gl.UNSIGNED_BYTE, map);
      if (Q) gl.deleteTexture(Q.tex); Q = { home, cx, cy, R, far, rings, tex, rows };
    },
    draw(a) {
      const { k, S } = a, { cx, cy, R, far, rings } = Q, long = far + R * 1.1, u = prog.use().u, open = k >= P.on;
      /* the way of the moon: quick, slower and slower, almost still, and away */
      const go = k < P.on ? -long * Math.pow(1 - k / P.on, 1.9) : k < P.off ? (k - P.on) / (P.off - P.on) * 0.02 * R : 0.02 * R + long * Math.pow(U.clamp((k - P.off) / (P.out - P.off)), 1.75), dim = 0.66 * U.smooth(0.03, P.on, k) * (1 - U.smooth(P.off + 0.02, P.off + 0.17, k)), engraved = U.clamp((k - 0.05) / (P.off - 0.03)) * (rings.length + 1.5);
      comeOut(S, k); shadeOn(Q.home && Math.abs(go) < R * 0.75);
      rings.forEach((r, i) => {
        const from = P.off + (P.out - P.off) * Math.pow(U.clamp((r.r0 - R * 0.55) / long), 1 / 1.75), t = U.clamp((k - from) / Math.min(0.40, 0.985 - from)), e = t * t * (3 - 2 * t), cut = TAU * Math.pow(e, 1.25), b0 = P.a + cut * (r.dir > 0 ? 0.62 : 0.38), b1 = P.a + TAU - cut * (r.dir > 0 ? 0.38 : 0.62), on = t > 0, lines = t >= 1 ? 0 : U.clamp(engraved - i * 0.9), z = on ? (b1 - b0) / 2 : Math.PI * lines;
        const say = (row, x, y, v, w) => { const q = (row * 12 + i) * 4; data[q] = x; data[q + 1] = y; data[q + 2] = v; data[q + 3] = w; }; say(0, r.r0, r.r1, r.dir * r.turn * e, t >= 1 ? 2 : on ? 1 : 0); say(1, (b0 + b1) / 2, (b1 - b0) / 2, on ? (b0 + b1) / 2 : P.a + z, lines > 0 ? z : -1); say(2, r.ticks, r.kind, r.signs, r.first);
        /* (the last tick that is there, and how long it is) */
        const T = r.dir * r.turn * e, step = TAU / r.ticks, c0 = on ? b0 + T : P.a, j = Math.floor((on ? b1 : P.a + TAU * lines) / step), at = r.r1 - 4, g = j * step + T, v = at - (j % 12 === 0 ? 11 : j % 6 === 0 ? 7 : 3.6); if (lines > 0 && r.kind !== 2 && j * step + T >= c0) say(3, Math.cos(g) * v, Math.sin(g) * v, Math.cos(c0) * at, Math.sin(c0) * at); else say(3, 0, 0, 0, 0);
      });
      /* a new thing passes over it five times while it stands still */
      const n = bodies.length, body = n ? bodies[open && k < P.off && n > 1 ? 1 + Math.floor((k - P.on) / (P.off - P.on) * 5) % (n - 1) : 0] : null, ruled = U.clamp(k / 0.06), way = k < P.off + 0.04;
      gl.activeTexture(gl.TEXTURE1); gl.bindTexture(gl.TEXTURE_2D, table); gl.texSubImage2D(gl.TEXTURE_2D, 0, 0, 0, 12, 4, gl.RGBA, gl.FLOAT, data); [['OLD', a.old], ['RING', table], ['WHICH', which], ['SIGNS', Q.tex], ['BODY', body], ['CROWN', crown]].forEach(([name, t], i) => { if (t) G.bind(u[name], i, t); });
      const common = (u, light) => { gl.uniform4f(u.C, cx, cy, R, far); gl.uniform3f(u.Z, a.W, a.H, a.dpr); gl.uniform1f(u.DIM, dim); gl.uniform4f(u.M, cx + u0 * go, cy + u1 * go, k < P.out ? (body ? 2 : 1) : 0, light); }; common(u, U.smooth(P.off - 0.03, P.off + 0.015, k) * (1 - U.smooth(P.off + 0.05, P.off + 0.13, k)));
      gl.uniform4f(u.W, R * 1.06 + (long - R) * (1 - ruled), way ? long : 0, R * 1.06, R * 1.06 + (long - R) * U.clamp(k / 0.12)); gl.uniform4f(u.E, U.clamp(k / 0.10), k < P.off + 0.12 ? 1 : 0, crown ? U.smooth(P.on - 0.03, P.on + 0.02, k) * (1 - U.smooth(P.off, P.off + 0.07, k)) : 0, open ? 0 : 1); gl.uniform2f(u.LO, Math.max(0, Math.log2(310 / (R * a.dpr))), Q.rows); G.full();
      const c = chords.use().u; common(c, 0); gl.uniform1i(c.OLD, 0); gl.uniform1i(c.RING, 1); gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA); gl.bindVertexArray(none); gl.drawArraysInstanced(gl.TRIANGLE_STRIP, 0, 4, rings.length); gl.bindVertexArray(null); gl.disable(gl.BLEND);
    },
    end(a) { shadeOn(false); comeOut(a.S, null); if (Q) gl.deleteTexture(Q.tex); Q = null; },
  };
}
