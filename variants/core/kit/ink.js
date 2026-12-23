/* ink: a pen that draws a built world. The world is real geometry (boxes, cylinders and beams, thousands of them, made
   by a grammar from a seed), drawn into a buffer that only says what is where: which piece, facing which way, how far.
   A second pass is the hand: it outlines pieces with a line that is thicker for what is near, fills what the light does
   not reach with black, hatches along the surfaces, scratches white lines back into the black, and leaves the paper
   blank where the page has words (S.zones), so the drawing stops round a text the way an unfinished panel does.

     Ink(box, cfg) -> a world
       cfg.sets    { name: (b, wide) => {...} }   builders; `home` and one for each section
       cfg.poses   (name, wide, S) => { eye, look, roll, fov, shift } (shift slides the view over the sheet, as a view camera does: [1, 1] is half of it)
       cfg.look    colours and habits of the hand
       cfg.hand    another hand: the body of the second pass (GLSL, from `void main(){`), with cfg.uniforms(gl, u, S, p, D, G)
       cfg.fit     names of sets measured on the screen they are seen on (b.at), so they are built again with its size
       cfg.meshes  shapes of the world's own, placed with b.put(name, x, y, z, w, h, d, mat, q, sd): { lathe: [[radius, height], ...], n }
                   turned from a profile that runs from the top down along the outside (a unit high, half a unit in radius),
                   or { tris: [[[x, y, z], ...3], ...] }, loose triangles
       cfg.post    a last pass over the finished drawing (GLSL, `vec3 post(vec2 p)`, with PIC, R, D, T, NIGHT), with
                   cfg.postUniforms(gl, u, S, D). The drawing may then be made finer than the screen: cfg.least, in pixels per px
       cfg.place   (S) => the name of another set than the section's own (a chamber of the descent has its own place), or nothing
       cfg.after   (S, { G, gl, D, W, H, tick, view, depth }) => anything more to draw over the finished sheet, with the same WebGL2
                   context; view is how the scene was last looked at (vp, near, far, pose), depth its depth texture
       cfg.busy    (S) => true while something else than the camera moves, so the sheet is drawn at a quicker rate
       cfg.fps, cfg.busyFps, cfg.moveFps    drawings a second at rest (9), while something moves (18), and on a journey (8)
       cfg.beam    (S, name, pose) => { at: [x, y, z], from: [x, y, z], r, a, b, k }: the light of the night. It comes from another
                   side than the sun (while the eye closes, the shadows run from the one to the other), and only through an
                   opening of radius r, and it falls on `at`. What it falls on is drawn as by day, on look.nightLight; k is
                   how much of it there is
       cfg.opening the shape of that opening (GLSL, `float opening(vec2 l,float soft)`: 1 where the light of the point l, within
                   -1..1, comes through; a and b above are BEAM.y and BEAM.z)
       cfg.bend    water, or anything else the scene is seen in (GLSL, `vec3 bend(vec2 q,float z)`: q a point of the page, z how
                   far what stands there is): .xy how far from q, in px, the drawing is looked up, .z how much of the accent
                   lies on it there. Its uniforms are set with cfg.uniforms
   Nothing here moves by itself: the camera does, in held frames, and the line trembles. While the camera is carried from one
   place to another nothing is inked: only the lines are drawn that run along the way it goes (look.plan: how much of the accent
   is in them; look.trace: how much is left of all the others; look.fade: how much the distance takes of a line), and the
   ink comes when it stands. */
function Ink(box, cfg) {
  const cv = document.createElement('canvas'); box.appendChild(cv);
  const G = V.gl(cv, { antialias: false }); if (!G) return null;
  const gl = G.gl, FLOATS = !!(gl.getExtension('EXT_color_buffer_float') || gl.getExtension('EXT_color_buffer_half_float'));
  const { MJ, clamp, lerp } = U;

  /* ---------- meshes: a unit box and a unit cylinder, with their faces' own coordinates ---------- */
  const mesh = (() => {
    const box = [], faces = [[[1, 0, 0], [0, 0, -1], [0, 1, 0], 0], [[-1, 0, 0], [0, 0, 1], [0, 1, 0], 0], [[0, 1, 0], [1, 0, 0], [0, 0, -1], 1], [[0, -1, 0], [1, 0, 0], [0, 0, 1], 1], [[0, 0, 1], [1, 0, 0], [0, 1, 0], 2], [[0, 0, -1], [-1, 0, 0], [0, 1, 0], 2]];
    faces.forEach(([n, u, v, ax]) => [[0, 0], [1, 0], [1, 1], [0, 0], [1, 1], [0, 1]].forEach(([a, b]) => {
      const p = [0, 1, 2].map((i) => n[i] * 0.5 + u[i] * (a - 0.5) + v[i] * (b - 0.5)); box.push(...p, ...n, a, b, ax);
    }));
    const tube = (N) => { const cyl = [], ring = (k) => { const a = k / N * Math.PI * 2; return [Math.cos(a), Math.sin(a)]; };
    for (let k = 0; k < N; k++) {
      const [c0, s0] = ring(k), [c1, s1] = ring(k + 1);
      const v = (c, s, y, u, w) => cyl.push(c * 0.5, y, s * 0.5, c, 0, s, u, w, 3);
      v(c1, s1, -0.5, (k + 1) / N, 0); v(c0, s0, -0.5, k / N, 0); v(c0, s0, 0.5, k / N, 1); v(c1, s1, -0.5, (k + 1) / N, 0); v(c0, s0, 0.5, k / N, 1); v(c1, s1, 0.5, (k + 1) / N, 1);
      const cap = (y, ny, A, B) => { [[0, 0], A, B].forEach(([c, s]) => cyl.push(c * 0.5, y, s * 0.5, 0, ny, 0, c * 0.5 + 0.5, s * 0.5 + 0.5, 1)); };
      cap(0.5, 1, [c1, s1], [c0, s0]); cap(-0.5, -1, [c0, s0], [c1, s1]);
    }
    return new Float32Array(cyl); };
    return { box: new Float32Array(box), cyl: tube(16), rod: tube(6) };
  })();
  const OWN = Object.keys(cfg.meshes || {});
  OWN.forEach((k) => { const m = cfg.meshes[k]; mesh[k] = m.lathe ? turned(m.lathe, m.n || 20) : facets(m.tris); });
  function turned(q, N) {
    const out = [], n = q.length - 1, nm = [], len = [0];
    for (let i = 0; i < n; i++) { const dr = q[i + 1][0] - q[i][0], dy = q[i + 1][1] - q[i][1], l = Math.hypot(dr, dy) || 1e-6; nm.push([-dy / l, dr / l]); len.push(len[i] + l); }
    /* round over a soft bend, keep a hard corner */
    const at = (i, end) => { const a = nm[i], b = nm[end ? i + 1 : i - 1]; if (!b || a[0] * b[0] + a[1] * b[1] < 0.55) return a; const x = a[0] + b[0], y = a[1] + b[1], l = Math.hypot(x, y) || 1; return [x / l, y / l]; };
    for (let i = 0; i < n; i++) { const A0 = at(i, false), A1 = at(i, true), v0 = 1 - len[i] / len[n], v1 = 1 - len[i + 1] / len[n];
      for (let k = 0; k < N; k++) { const a = k / N * Math.PI * 2, c = (k + 1) / N * Math.PI * 2, c0 = Math.cos(a), s0 = Math.sin(a), c1 = Math.cos(c), s1 = Math.sin(c);
        const v = (co, si, p, m, u, w) => out.push(co * p[0], p[1], si * p[0], co * m[0], m[1], si * m[0], u, w, 3), T = q[i], B = q[i + 1];
        v(c1, s1, B, A1, (k + 1) / N, v1); v(c0, s0, B, A1, k / N, v1); v(c0, s0, T, A0, k / N, v0); v(c1, s1, B, A1, (k + 1) / N, v1); v(c0, s0, T, A0, k / N, v0); v(c1, s1, T, A0, (k + 1) / N, v0); } }
    return new Float32Array(out);
  }
  function facets(l) {
    const out = [];
    l.forEach((t) => { const [a, b, c] = t, e = b.map((v, i) => v - a[i]), g = c.map((v, i) => v - a[i]), n = norm([e[1] * g[2] - e[2] * g[1], e[2] * g[0] - e[0] * g[2], e[0] * g[1] - e[1] * g[0]]); t.slice(0, 3).forEach((p, i) => { const f = t[3] ? t[3][i] : [p[0] + 0.5, p[1] + 0.5]; out.push(p[0], p[1], p[2], ...(t[4] ? t[4][i] : n), f[0], f[1], 2); }); });
    return new Float32Array(out);
  }

  /* ---------- a builder: pieces by their middle, size, turn and material ---------- */
  function Builder(seed) {
    const r = A.rng(seed), out = { box: [], cyl: [], rod: [] }; OWN.forEach((k) => { out[k] = []; });
    const q0 = [0, 0, 0, 1];
    const yaw = (a) => [0, Math.sin(a / 2), 0, Math.cos(a / 2)];
    /* the turn that takes y onto d */
    const onto = (d) => { const [x, y, z] = d; if (y > 0.99999) return q0; if (y < -0.99999) return [1, 0, 0, 0]; const q = [z, 0, -x, 1 + y], m = Math.hypot(...q); return q.map((v) => v / m); };
    const put = (list, p, s, mat, q, sd) => list.push(p[0], p[1], p[2], sd === undefined ? r() : sd, s[0], s[1], s[2], mat, q[0], q[1], q[2], q[3]);
    const b = {
      r, out, R: (a, c) => a + (c - a) * r(), I: (a, c) => Math.floor(a + (c - a + 1) * r()), pick: (l) => l[Math.floor(r() * l.length)], chance: (p) => r() < p, yaw, onto,
      box(x, y, z, w, h, d, mat, q, sd) { put(out.box, [x, y, z], [w, h, d], mat || 0, q || q0, sd); return b; },
      put(kind, x, y, z, w, h, d, mat, q, sd) { put(out[kind], [x, y, z], [w, h, d], mat || 0, q || q0, sd); return b; },
      cyl(x, y, z, rad, h, mat, q, sd) { put(rad < 0.3 ? out.rod : out.cyl, [x, y, z], [rad * 2, h, rad * 2], mat || 0, q || q0, sd); return b; },
      /* between two points: a round pipe, or a square beam */
      pipe(a, c, rad, mat, sd) { const d = [c[0] - a[0], c[1] - a[1], c[2] - a[2]], l = Math.hypot(...d) || 1e-6; put(rad < 0.3 ? out.rod : out.cyl, [(a[0] + c[0]) / 2, (a[1] + c[1]) / 2, (a[2] + c[2]) / 2], [rad * 2, l, rad * 2], mat || 0, onto(d.map((v) => v / l)), sd); return b; },
      beam(a, c, w, t, mat, sd) { const d = [c[0] - a[0], c[1] - a[1], c[2] - a[2]], l = Math.hypot(...d) || 1e-6; put(out.box, [(a[0] + c[0]) / 2, (a[1] + c[1]) / 2, (a[2] + c[2]) / 2], [w, l, t === undefined ? w : t], mat || 0, onto(d.map((v) => v / l)), sd); return b; },
      /* a pipe through points, its corners cut and joined */
      run(pts, rad, mat, cut) { const sd = r(); cut = cut === undefined ? rad * 2.2 : cut; let p = pts[0];
        for (let i = 1; i < pts.length; i++) { const c = pts[i], q = pts[i + 1]; if (!q) { b.pipe(p, c, rad, mat, sd); break; }
          const d1 = [0, 1, 2].map((k) => c[k] - pts[i - 1][k]), l1 = Math.hypot(...d1) || 1, d2 = [0, 1, 2].map((k) => q[k] - c[k]), l2 = Math.hypot(...d2) || 1, k1 = Math.min(cut, l1 * 0.45), k2 = Math.min(cut, l2 * 0.45);
          const e = c.map((v, k) => v - d1[k] / l1 * k1), f = c.map((v, k) => v + d2[k] / l2 * k2), m = c.map((v, k) => (v * 2 + e[k] + f[k]) / 4);
          b.pipe(p, e, rad, mat, sd); b.pipe(e, m, rad * 1.06, mat, sd); b.pipe(m, f, rad * 1.06, mat, sd); p = f; }
        return b; },
      /* a hanging line, in a few straight pieces */
      sag(a, c, drop, rad, mat, n) { n = n || 9; let p = a; for (let i = 1; i <= n; i++) { const t = i / n, q = [lerp(a[0], c[0], t), lerp(a[1], c[1], t) - drop * 4 * t * (1 - t), lerp(a[2], c[2], t)]; b.pipe(p, q, rad, mat, 0.5); p = q; } return b; },
    };
    /* one turn after another; and the place at depth d behind a point of the screen, seen from pose p */
    b.turn = (a, c) => [a[3] * c[0] + a[0] * c[3] + a[1] * c[2] - a[2] * c[1], a[3] * c[1] - a[0] * c[2] + a[1] * c[3] + a[2] * c[0], a[3] * c[2] + a[0] * c[1] - a[1] * c[0] + a[2] * c[3], a[3] * c[3] - a[0] * c[0] - a[1] * c[1] - a[2] * c[2]];
    b.at = (p, sx, sy, d, ref) => { const [w, h] = ref || [S.w, S.h], M = lookAt(p.eye, p.look, p.roll || 0), t = Math.tan((p.fov || 0.9) / 2), X = (sx - w / 2) / (h / 2) * t * d, Y = -(sy - h / 2) / (h / 2) * t * d; return [0, 1, 2].map((i) => p.eye[i] + M[i * 4] * X + M[i * 4 + 1] * Y - M[i * 4 + 2] * d); };
    /* the same ray, stopped at height y */
    b.level = (p, sx, sy, y, ref) => { const q = b.at(p, sx, sy, 1, ref), k = (y - p.eye[1]) / (q[1] - p.eye[1]); return q.map((v, i) => p.eye[i] + (v - p.eye[i]) * k); };
    return b;
  }

  /* ---------- programs ---------- */
  const VS_G = `#version 300 es
layout(location=0) in vec3 p;layout(location=1) in vec3 n;layout(location=2) in vec3 f;
layout(location=3) in vec4 a;layout(location=4) in vec4 b;layout(location=5) in vec4 q;
uniform mat4 VP;out vec3 vN;out vec4 vF;flat out vec3 vI;
vec3 rot(vec4 q,vec3 v){return v+2.*cross(q.xyz,cross(q.xyz,v)+q.w*v);}
void main(){vec3 w=rot(q,p*b.xyz)+a.xyz;vN=rot(q,n);
 vec2 s=f.z<.5?b.zy:f.z<1.5?b.xz:f.z<2.5?b.xy:vec2(b.x*3.14159,b.y);
 vF=vec4(f.xy*s,s);vI=vec3(a.w,b.w,f.z);gl_Position=VP*vec4(w,1.);}`;
  const FS_G = `#version 300 es
precision highp float;in vec3 vN;in vec4 vF;flat in vec3 vI;layout(location=0) out vec4 o0;layout(location=1) out vec4 o1;uniform float FL;
float h(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
void main(){vec3 n=normalize(vN);vec2 e=n.xy/(abs(n.x)+abs(n.y)+abs(n.z));if(n.z<0.)e=(1.-abs(e.yx))*vec2(e.x>=0.?1.:-1.,e.y>=0.?1.:-1.);
 float id=floor(h(vec2(vI.x*91.7,vI.z*3.1+vI.y))*254.)+1.;
 o0=vec4(e*.5+.5,vI.y/255.,id/255.);o1=FL>.5?vF:vec4(vF.xy/max(vF.zw,1e-3),clamp(log2(vF.zw)/12.+.5,0.,1.));}`;
  const VS_D = `#version 300 es
layout(location=0) in vec3 p;layout(location=3) in vec4 a;layout(location=4) in vec4 b;layout(location=5) in vec4 q;uniform mat4 VP;
vec3 rot(vec4 q,vec3 v){return v+2.*cross(q.xyz,cross(q.xyz,v)+q.w*v);}void main(){gl_Position=VP*vec4(rot(q,p*b.xyz)+a.xyz,1.);}`;
  const FS_D = `#version 300 es
precision mediump float;void main(){}`;
  const FS_INK = `#version 300 es
precision highp float;precision highp sampler2DShadow;
out vec4 O;
uniform sampler2D G0,G1,GZ,HM;uniform sampler2DShadow SM;
uniform mat4 IVP,SVP,NVP;uniform vec3 EYE,SUN;uniform vec2 R,NF;uniform float PX,D,T,TK,NIGHT,FL,FAR,WIN,WK,GREY,WEIGHT,SCRATCH,LEAVE,WASH,HAZE,RUN,PLAN,TRACE,FADE;
uniform vec3 PAPER,PAPER2,INKC,ACC,NPAPER,NINK,NACC;uniform vec4 Z[14];uniform float ZK[14];uniform int ZN;uniform vec4 HB;uniform vec3 LAMP;
uniform vec3 BA,BB,BC,NLIT;uniform vec4 BEAM;
float h1(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
float n1(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h1(i),h1(i+vec2(1,0)),f.x),mix(h1(i+vec2(0,1)),h1(i+vec2(1,1)),f.x),f.y);}
float fb(vec2 p){float s=0.,a=.5;for(int i=0;i<4;i++){s+=a*n1(p);p=mat2(1.6,1.2,-1.2,1.6)*p;a*=.5;}return s;}
vec3 oct(vec2 e){e=e*2.-1.;vec3 n=vec3(e,1.-abs(e.x)-abs(e.y));if(n.z<0.)n.xy=(1.-abs(n.yx))*vec2(n.x>=0.?1.:-1.,n.y>=0.?1.:-1.);return normalize(n);}
float lin(float d){return 2.*NF.x*NF.y/(NF.y+NF.x-(d*2.-1.)*(NF.y-NF.x));}
ivec2 lim(vec2 p){return ivec2(clamp(p,vec2(0.),R-1.));}
/* one set of strokes, sp pixels apart, along y, on a surface whose metre is 1/mpp pixels: the strokes keep to the
   surface and their number doubles as it nears, new ones growing between the old */
float strokes(vec2 u,float mpp,float sp,float w,float sd,float brk){
 float o=log2(1./(mpp*sp)),k=floor(o),t=o-k,s=0.;
 for(int j=0;j<2;j++){float f=exp2(k+float(j)),x=u.x*f+sd*17.,i=floor(x),r=h1(vec2(i,sd*31.+float(j)*7.));
  float y=u.y*f*.09+r*40.,bend=(n1(vec2(y*1.7,i*3.1))-.5)*.36;
  float on=smoothstep(brk,brk+.1,n1(vec2(y,i*7.7+sd*9.)));
  float ww=w*(j==0?1.:t)*(.55+.9*r)*mix(1.,.72,float(j)),aa=.62/sp*(j==0?exp2(-t):exp2(1.-t));
  s=max(s,on*(1.-smoothstep(ww-aa,ww+aa,abs(fract(x)-.5+bend)))*(j==0?1.:smoothstep(.0,.35,t)));}
 return s;}
float shade(vec3 P,vec3 n){vec4 q=SVP*vec4(P+n*.35,1.);vec3 s=q.xyz/q.w*.5+.5;if(any(lessThan(s,vec3(0.)))||any(greaterThan(s,vec3(1.))))return 1.;
 float a=0.;vec2 px=1.2/vec2(textureSize(SM,0));for(int i=0;i<4;i++){vec2 o=vec2(float(i&1)*2.-1.,float(i>>1)*2.-1.);a+=texture(SM,vec3(s.xy+o*px,s.z-.0012));}return a*.25;}
void main(){
 vec2 p=gl_FragCoord.xy,sp=vec2(p.x,R.y-p.y);
 float win=0.;
 if(WIN>.5){vec2 h=(sp-HB.xy)/HB.zw;if(any(lessThan(h,vec2(0.)))||any(greaterThan(h,vec2(1.))))discard;float m=texture(HM,h).r;float g=fb(sp/D*.045+3.)*.75+h1(floor(sp/D/1.5))*.12;win=smoothstep(.0,.05,m*WK*1.35-g*(1.02));if(m<.5||win<.5)discard;}
 /* where the page has words the drawing stops */
 float keep=1.;
 if(ZN>0){float rag=(fb(sp/D*.021)-.47)*74.+(n1(sp/D*vec2(.35,.045))-.5)*26.;
  for(int i=0;i<14;i++){if(i>=ZN)break;vec4 z=Z[i];vec2 h=abs(z.zw),q=abs(sp-z.xy)-h;float d=z.z<0.?(length((sp-z.xy)/h)-1.)*min(h.x,h.y):length(max(q,0.))+min(max(q.x,q.y),0.),s=min(1.,(h.x+h.y)/D/120.);keep=min(keep,mix(1.,smoothstep(-6.*s,58.*s,d/D+rag*s),ZK[i]));}}
 /* the hand trembles: it does not go over the whole sheet at once, but over one patch of it after the other, each in its turn */
 vec2 wq=sp/D;float te=mod(floor((TK+floor(h1(floor((wq+(vec2(n1(wq*.013),n1(wq*.013+77.))-.5)*170.)/88.)+5.)*7.))/7.),5.)*.37;
 vec2 wob=(vec2(n1(wq*.019+te*7.1),n1(wq*.019+41.+te*7.1))-.5)*2.6*D+(vec2(n1(wq*.16+te*3.),n1(wq*.16+19.+te*3.))-.5)*1.1*D;
 vec2 c=p+wob;/*bend*/
 vec4 g=texelFetch(G0,lim(c),0);float dz=texelFetch(GZ,lim(c),0).r,z=lin(dz);bool sky=dz>.99999;
 float mat=floor(g.b*255.+.5);vec3 n=oct(g.rg);
 /* the line: how many of the eight neighbours are another piece, another face, or far behind */
 float e=0.,rim=0.,lw=sky?1.:clamp(WEIGHT/pow(max(z,1.),.42),.42,2.5)*D*WEIGHT/7.;
 float nearest=z,nd=dz;
 for(int i=0;i<8;i++){float a=float(i)*.7854+.39;vec2 o=vec2(cos(a),sin(a))*max(lw,.75);ivec2 q=lim(c+o);vec4 gi=texelFetch(G0,q,0);float di0=texelFetch(GZ,q,0).r,zi=lin(di0);
  if(zi<nearest){nearest=zi;nd=di0;}if(gi.b*255.>8.5)continue;
  bool di=abs(gi.a-g.a)>.002,dn=dot(oct(gi.rg),n)<.86,dd=abs(zi-z)>.012*z+.05;
  if(di||dn||dd)e+=1.;if(zi>z*1.04+.4)rim+=1.;}
 e=smoothstep(.6,3.6,e);rim=smoothstep(.6,3.6,rim);
 /* while one is carried only what runs along its own way over the page is drawn, as when something rushes past */
 if(RUN>0.){vec4 w=IVP*vec4(c/R*2.-1.,nd*2.-1.,1.),q=NVP*vec4(w.xyz/w.w,1.);vec2 f=(q.xy/max(q.w,1e-3)*.5+.5)*R-c;f=length(f)>1e-3?normalize(f):vec2(0.,1.);vec2 s=vec2(-f.y,f.x);float al=0.,ac=0.;
  for(int i=0;i<8;i++){float k=(i&1)==0?1.:-1.,j=float(i>>1);vec2 o=i<4?s*k*max(lw,.75)*(1.+.7*j):f*k*D*(j<3.?4.:9.);ivec2 q=lim(c+o);vec4 gi=texelFetch(G0,q,0);float zi=lin(texelFetch(GZ,q,0).r);
   float d=gi.b*255.<=8.5&&(abs(gi.a-g.a)>.002||dot(oct(gi.rg),n)<.86||abs(zi-z)>.012*z+.05)?1.:0.;if(i<4)al+=d;else ac+=d;}
  e=mix(e,max(smoothstep(.4,2.2,al)*(1.-smoothstep(.5,1.5,ac)),e*TRACE),RUN);}
 float zz=sky?nearest:z;
 float mist=1.-exp(-pow(zz/FAR,HAZE));
 float line=e*(1.-smoothstep(.55,.98,mist)*.75);
 float ink=0.,white=0.,acc=0.;
 vec2 uv=p/R;
 float lit=0.,dark=0.;
 if(!sky){
  vec4 w=IVP*vec4(c/R*2.-1.,dz*2.-1.,1.);vec3 P=w.xyz/w.w;
  vec4 fa=texelFetch(G1,lim(c),0);if(FL<.5){fa.zw=exp2((fa.zw-.5)*12.);fa.xy*=fa.zw;}
  float mpp=z*PX/max(.18,abs(dot(n,normalize(EYE-P))));
  mpp=min(mpp,z*PX*3.);
  float nl=dot(n,SUN),sh=nl>0.?shade(P,n):0.;lit=max(0.,nl)*sh;
  /* what is close in front keeps the light off: six looks round the pixel */
  float ao=0.;{float rr=clamp(2.6/(z*PX),5.*D,46.*D),j=h1(p*.77)*6.283;for(int i=0;i<6;i++){float a=float(i)*2.399+j;vec2 o=vec2(cos(a),sin(a))*rr*sqrt((float(i)+.6)/6.);float zi=lin(texelFetch(GZ,lim(c+o),0).r);float d=z-zi;ao+=smoothstep(.12,1.1,d)*(1.-smoothstep(5.,14.,d));}ao/=6.;}
  float id=g.a*7.31+mat,rs=fract(id*13.7);
  bool top=n.y>.7,under=n.y<-.6;
  /* materials: 0 pale panel, 1 dark mass, 2 pipe, 3 the red, 4 grid, 5 slab left blank, 6 black hole, 7 pale stone in shade, 8 lamp */
  float base=mat==0.?.06:mat==1.?.9:mat==2.?.2:mat==4.?.8:mat==5.?0.:mat==6.?1.:mat==7.?.34:.1;
  float tone=mix(.93,base,smoothstep(.02,.42,lit+(top?.12:0.)));
  if(mat==1.)tone=max(tone,.66+.3*(1.-lit));if(mat==5.)tone*=.55;if(under)tone=max(tone,.9);
  tone=clamp(tone+ao*.75,0.,1.);
  /* strokes run down walls, along pipes, across floors */
  vec2 su=top||under?P.xz:abs(n.x)>abs(n.z)?vec2(P.z,P.y):vec2(P.x,P.y);if(mat==2.&&fa.z>0.)su=fa.xy;
  float det=1.-smoothstep(FAR*.18,FAR*.5,z);
  /* what is on a face: seams, louvres, rows of holes, a double border */
  float seam=0.,hole=0.;
  if(mat!=2.&&mat!=5.&&mat!=6.&&mat!=8.&&det>.01&&min(fa.z,fa.w)>1.1){
   vec2 f=fa.xy,s=fa.zw;float px1=mpp*D*1.0;float k=rs*5.;
   vec2 cell=vec2(mix(1.4,5.2,fract(id*3.3)),mix(1.8,7.5,fract(id*5.9)));cell=s/max(vec2(1.),floor(s/cell));
   vec2 ci=floor(f/cell),cf=f-ci*cell;float cr=h1(ci+floor(id*97.));vec2 ed=min(cf,cell-cf);
   float lineW=max(px1*.55,.03);
   if(cr>.18)seam=max(seam,1.-smoothstep(lineW,lineW+px1,mat==1.||mat==4.?ed.x:min(ed.x,ed.y)));
   if(k<1.4&&cr>.55){float lv=abs(fract(cf.y/.42)-.5)*.42;if(cf.x>cell.x*.16&&cf.x<cell.x*.84&&cf.y>cell.y*.2&&cf.y<cell.y*.8)hole=max(hole,1.-smoothstep(.07,.07+px1,lv));}
   else if(k<2.4&&s.y>6.){vec2 q=mod(f,vec2(1.05,1.7))-vec2(.52,.85);if(h1(floor(f/vec2(1.05,1.7))+id)>.42)hole=max(hole,step(abs(q.x),.17)*step(abs(q.y),.3));}
   else if(k<3.3&&cr>.7){vec2 q=abs(cf-cell*.5)-cell*vec2(.27,.31);float d=max(q.x,q.y);hole=max(hole,(cr>.86?1.-smoothstep(0.,px1,d):1.-smoothstep(lineW,lineW+px1,abs(d))));}
   vec2 bd=min(f,s-f);float bb=min(bd.x,bd.y);if(s.x*s.y>26.)seam=max(seam,1.-smoothstep(lineW,lineW+px1,abs(bb-.3)));
   seam*=det;hole*=det;
  }
  if(mat==2.&&fa.w>2.){float jn=mod(fa.y+rs*3.,mix(2.6,6.,rs));float px1=mpp*D;seam=max(seam,(1.-smoothstep(.05,.05+px1,abs(jn-.3)))*det);}
  /* the blacks, with the pen's white scratched back in, and the hatching between black and paper */
  tone*=mix(.25,1.,keep)*(1.-RUN);seam*=1.-RUN;hole*=1.-RUN;   /* RUN: see carried() below */
  float black=smoothstep(.74,.8,tone+(fb(P.xy*.31+P.z*.23)-.5)*.2);
  float w1=smoothstep(.1,.76,tone);
  float hat=strokes(su,mpp,mix(7.4,3.1,w1)*D,mix(.07,.3,w1),floor(rs*8.)+n.x*3.,mix(.52,.12,w1))*smoothstep(.12,.2,tone);
  if(tone>.52){vec2 cr=top||under?vec2(su.y,su.x):vec2(su.y+su.x*.35,su.x);hat=max(hat,strokes(cr,mpp,5.2*D,.2,3.+floor(rs*5.),.34)*smoothstep(.52,.62,tone));}
  float scr=strokes(su*vec2(1.,1.),mpp,mix(10.,6.,rs)*D,.12*SCRATCH,11.+floor(rs*9.),.5);
  if((mat==1.||mat==4.)&&fract(id*6.3)>.62)scr=max(scr,strokes(su.yx*vec2(1.,.6),mpp,15.*D,.1*SCRATCH,5.+floor(rs*5.),.66));
  if(mat==6.)scr=0.;   /* a hole is black: nothing is scratched into it */
  float far=smoothstep(.12,.95,mist);
  ink=max(hat*(1.-black),black);
  white=black*max(max(scr*(1.-far*.6),line*step(.24,fract(id*5.1))),seam*step(.72,fract(id*2.3))*.9);
  ink=max(ink,max(line,seam*.92)*(1.-black));ink=max(ink,hole*(1.-black*.99));white=max(white,hole*black*step(.5,fract(id*8.1)));
  ink=mix(ink,ink*step(.5,1.-0.)*(1.-far)+far*strokes(vec2(P.x+P.z*.7,P.y),mpp,3.2*D,mix(.34,.02,far*far),2.,.2)*(1.-RUN),far*.85);white*=1.-far;ink=mix(ink,line*(1.-FADE*far)*.8,RUN);
  dark=black;
  if(mat==3.){acc=1.;ink=max(line,hat*.55*step(.4,tone));white=0.;}
  if(mat==8.){acc=1.;ink=0.;white=0.;}if(mat==9.){ink*=RUN;white=1.-RUN;}if(mat>9.5){acc=1.;ink=0.;white=0.;}
  white=max(white,0.);
 }else{ink=line*(1.-mist);}
/*crest*/ float cut=smoothstep(.0,.55,keep);
 ink*=cut;white*=cut;acc*=smoothstep(.2,.5,keep);
 /* the void: a screen of dots, thicker toward the edges and the ground, none round the middle */
 float v=length((uv-vec2(.5,.52))*vec2(R.x/R.y,1.)*vec2(.72,1.));
 float gy=uv.y,voidT=clamp(GREY*(mix(.86,.05,smoothstep(.02,.5,gy))+.22*smoothstep(.5,.95,v))*(.8+.4*fb(uv*vec2(4.,2.4))),0.,1.)*mix(.3,1.,keep);
 float dots;{vec2 q=mat2(.7071,.7071,-.7071,.7071)*sp/(2.9*D);vec2 f=fract(q)-.5;float j=(h1(floor(q))-.5)*.05,w2=.36/D;dots=1.-smoothstep(-w2,w2,length(f)+j-sqrt(voidT*.5)*.8);if(voidT<.03)dots=0.;dots=mix(dots,voidT,.35);}
 float grain=(h1(p+floor(T*40.))-.5);
 /* by day: black on paper, white over black; by night the same hand scratches light out of a black sheet */
 vec3 day,ngt;
 float wash=0.;if(WASH>0.){float gr=fb(sp/D*vec2(.011,.013))*.5+n1(sp/D*.55)*.22+h1(floor(sp/D/1.2))*.2;wash=clamp(WASH*(.12+.62*smoothstep(-.1,1.15,uv.x*.72+(1.-uv.y)*.4)+(gr-.46)*.5),0.,1.)*mix(.3,1.,keep);dots=wash;}
 {float bg=WASH>0.?wash:sky?dots*.62:dots*.62*max(RUN,smoothstep(.1,.95,mist))*(1.-ink);vec3 pap=mix(PAPER,PAPER2,sky?bg:bg*mix(.8,1.,RUN));
  if(!sky&&WASH<=0.)pap=mix(PAPER,pap,max(RUN,smoothstep(.2,.9,mist)));
  float gouache=LEAVE*(1.-RUN);if(gouache>.0&&!sky){pap=mix(pap*(1.-.2*(1.-.7*RUN)*smoothstep(.0,.5,.5-lit)*(1.-mist)),vec3(.97,.965,.94),smoothstep(.3,.62,lit+(fb(sp/D*.05)-.5)*.3)*gouache*cut*(1.-smoothstep(.2,.8,mist)));}
  day=mix(pap,mix(INKC,ACC,RUN*PLAN),ink);day=mix(day,gouache>0.?vec3(.95,.94,.92):PAPER,white*(1.-acc));day=mix(day,mix(ACC,INKC,ink),acc);
  day+=grain*(WASH>0.?.075:.035);if(WASH>0.)day+=(n1(p/D*.8)-.5)*.05*(1.-ink);}
 {float l=max(line,0.)*cut*(sky?1.-mist:mix(1.,.25,smoothstep(.2,1.,mist)));float glow=0.;
  float lam=0.;if(!sky){vec4 w=IVP*vec4(c/R*2.-1.,dz*2.-1.,1.);vec3 P=w.xyz/w.w;vec3 lv=LAMP-P;float ld=length(lv);lam=max(0.,dot(n,lv/ld)*.6+.4)/(1.+ld*ld*.0016);
   float mpp=z*PX;vec2 su=abs(n.y)>.6?P.xz:abs(n.x)>abs(n.z)?vec2(P.z,P.y):vec2(P.x,P.y);float t=mat==6.?0.:clamp(lam*1.25*(1.-dark*.35),0.,.95)*(1.-smoothstep(.3,1.,mist));
   glow=strokes(su,mpp,mix(9.,3.4,t)*D,mix(.03,.3,t),floor(g.a*8.),mix(.6,.15,t))*smoothstep(.04,.2,t);glow=max(glow,smoothstep(.72,.9,t));glow*=cut*(1.-RUN);}
  float nw=max(l*mix(.35,1.,h1(floor(sp/D/60.)+g.a)),max(glow,white*.5));
  float star=0.;
  ngt=mix(NPAPER,mix(NINK,NACC,RUN*PLAN),clamp(nw*(1.-.3*RUN),0.,1.));float nd=WASH>0.?wash*.3:dots*GREY*.5*(sky?1.:0.);ngt=mix(ngt,mix(NPAPER,NINK,.22),nd);
  /* the light that comes down: rays in the air where nothing stands before them, and where they fall, the drawing as by day */
  if(BEAM.w>0.&&NIGHT>.001){
   vec4 fw=IVP*vec4(p/R*2.-1.,1.,1.);vec3 dir=normalize(fw.xyz/fw.w-EYE),V=BC-EYE,N=normalize(V-dot(V,SUN)*SUN),X=cross(SUN,N);float dn=dot(dir,N),t=dot(V,N)/(abs(dn)<1e-3?1e-3:dn),far2=sky?1e6:z/max(.2,dot(dir,normalize((IVP*vec4(0.,0.,1.,1.)).xyz/(IVP*vec4(0.,0.,1.,1.)).w-EYE)));
   if(t>0.&&t<far2){vec3 Q=EYE+dir*t-BC;float s=dot(Q,X)/BEAM.x,h=dot(Q,SUN)/BEAM.x;vec2 l=s*vec2(dot(X,BA),dot(X,BB));l+=.21*vec2(-dot(X,BB),dot(X,BA));
    float a=opening(l,.05)*smoothstep(-.7,.25,h)*(1.-smoothstep(3.2,7.,h))*BEAM.w*mix(.36,1.,cut)*(1.-.8*RUN);   /* in front of the dark round the words, only fainter */
    float ry=strokes(vec2(s*BEAM.x,h*BEAM.x),t*PX/max(.2,abs(dn)),4.4*D,.34*a,7.,.3);ngt=mix(ngt,NLIT,max(ry*.56,a*.09)*a*(1.-acc));}
   if(!sky){vec4 w=IVP*vec4(c/R*2.-1.,dz*2.-1.,1.);vec3 P=w.xyz/w.w-BC;float a=opening(vec2(dot(P,BA),dot(P,BB))/BEAM.x,.05)*min(1.,lit*2.4),g2=fb(sp/D*.06),sk=strokes(abs(n.y)>.6?w.xz/w.w:abs(n.x)>abs(n.z)?w.zy/w.w:w.xy/w.w,z*PX,3.6*D,.3,2.,.2);
    a=smoothstep(.26,.42,a+(g2-.5)*.16-sk*.3*(1.-smoothstep(.55,.95,a)))*cut*BEAM.w*(1.-smoothstep(.35,.95,mist)*.7)*(1.-RUN);
    vec3 up=mix(NLIT*(.92+.16*g2),NPAPER,ink*(1.-white));ngt=mix(ngt,up,a*(1.-acc));}}
  ngt=mix(ngt,mix(NACC,NPAPER,line*.5),acc);ngt+=grain*.03;}
 float turn=smoothstep(.42,.58,NIGHT*1.3+(fb(sp/D*.02)-.5)*.6-.15);if(NIGHT<.001)turn=0.;if(NIGHT>.999)turn=1.;
 vec3 col=mix(day,ngt,turn);
 O=vec4(col,1.);
}`;
  const HEAD = FS_INK.slice(0, FS_INK.indexOf('void main(){')) + (cfg.opening || 'float opening(vec2 l,float soft){return 1.-smoothstep(1.-soft,1.,length(l));}\n') + (cfg.bend || ''), BENT = (t) => (cfg.bend ? t.replace('/*bend*/', 'vec3 bd=bend(sp/D,lin(texelFetch(GZ,lim(p),0).r));c+=vec2(bd.x,-bd.y)*D;').replace('/*crest*/', ' if(bd.z>0.){acc=max(acc,bd.z);ink*=1.-bd.z;white*=1.-bd.z;}\n') : t), BODY = cfg.hand || BENT(FS_INK.slice(FS_INK.indexOf('void main(){')));
  const pG = G.prog(VS_G, FS_G), pX = OWN.length ? G.prog(VS_G.replace('vN=rot(q,n);', 'vN=rot(q,n/b.xyz);'), FS_G) : null, pD = G.prog(VS_D, FS_D), pI = G.prog(V.VS, HEAD + BODY);

  /* ---------- sets: built when first looked at, each with its own shadows ---------- */
  const pP = cfg.post ? G.prog(V.VS, FS_INK.slice(0, FS_INK.indexOf('uniform sampler2D G0')) + 'uniform sampler2D PIC;uniform vec2 R;uniform float D,T,NIGHT;' + FS_INK.slice(FS_INK.indexOf('float h1('), FS_INK.indexOf('vec3 oct(')) + cfg.post + '\nvoid main(){vec2 p=vec2(gl_FragCoord.x,R.y-gl_FragCoord.y);O=vec4(post(p),1.);}') : null;
  const KINDS = ['box', 'cyl', 'rod'].concat(OWN), vb = {}; for (const k of KINDS) { vb[k] = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, vb[k]); gl.bufferData(gl.ARRAY_BUFFER, mesh[k], gl.STATIC_DRAW); }
  const sets = {};
  let wide = true, fitW = 0, fitH = 0;
  const fits = (n) => !!(cfg.fit && cfg.fit.includes(n));
  function drop(key) { const s = sets[key]; if (!s) return; s.parts.concat(s.moving || []).forEach((p) => { gl.deleteBuffer(p.ib); gl.deleteVertexArray(p.va); }); gl.deleteTexture(s.shadow); gl.deleteFramebuffer(s.light); delete sets[key]; }
  function build(name) {
    const key = name + (fits(name) ? ':' + fitW + 'x' + fitH : wide ? '' : ':tall'); if (sets[key]) return sets[key];
    if (fits(name)) Object.keys(sets).forEach((k) => { if (k.split(':')[0] === name) drop(k); });
    const fn = cfg.sets[name] || cfg.sets.home, b = Builder(cfg.seed + name.length * 37 + name.charCodeAt(0)), info = fn(b, wide) || {};
    const s = { parts: [], sun: info.sun || cfg.sun, bounds: info.bounds || { c: [0, 0, 0], r: 120 }, follow: info.follow, far: info.far || cfg.far, lamp: info.lamp || [0, 0, 0], grey: info.grey, haze: info.haze || cfg.haze || 1.6, live: info.live, cast: !!info.cast, lean: info.lean === undefined ? 1 : info.lean, n: 0 };
    const part = (k, list, use) => {
      const d = new Float32Array(list), va = gl.createVertexArray(); gl.bindVertexArray(va);
      gl.bindBuffer(gl.ARRAY_BUFFER, vb[k]); [[0, 3, 0], [1, 3, 12], [2, 3, 24]].forEach(([l, n, o]) => { gl.enableVertexAttribArray(l); gl.vertexAttribPointer(l, n, gl.FLOAT, false, 36, o); });
      const ib = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, ib); gl.bufferData(gl.ARRAY_BUFFER, d, use);
      [[3, 0], [4, 16], [5, 32]].forEach(([l, o]) => { gl.enableVertexAttribArray(l); gl.vertexAttribPointer(l, 4, gl.FLOAT, false, 48, o); gl.vertexAttribDivisor(l, 1); });
      gl.bindVertexArray(null); return { k, va, ib, verts: mesh[k].length / 9, n: d.length / 12, own: OWN.includes(k) };
    };
    for (const k of KINDS) if (b.out[k].length) { const q = part(k, b.out[k], gl.STATIC_DRAW); s.parts.push(q); s.n += q.n; }
    if (s.live) s.moving = KINDS.map((k) => part(k, [], gl.DYNAMIC_DRAW));
    /* the light does not move, so its shadows are drawn once */
    const N = (name === 'home' && !S.phone) || info.sharp ? 2048 : 1024, t = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, t);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.DEPTH_COMPONENT24, N, N, 0, gl.DEPTH_COMPONENT, gl.UNSIGNED_INT, null);
    [[gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE], [gl.TEXTURE_COMPARE_MODE, gl.COMPARE_REF_TO_TEXTURE], [gl.TEXTURE_COMPARE_FUNC, gl.LEQUAL]].forEach(([a, v]) => gl.texParameteri(gl.TEXTURE_2D, a, v));
    s.light = gl.createFramebuffer(); gl.bindFramebuffer(gl.FRAMEBUFFER, s.light); gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.DEPTH_ATTACHMENT, gl.TEXTURE_2D, t, 0); gl.drawBuffers([gl.NONE]);
    s.shadow = t; s.N = N; light(s, s.bounds.c);
    return (sets[key] = s);
  }
  function light(s, c, d) {
    const B = s.bounds, L = s.now = norm(d || s.now || s.sun), eye = c.map((v, i) => v + L[i] * B.r * 2); s.lit = c; s.svp = mul(ortho(B.r, B.r * 4), lookAt(eye, c, 0));
    gl.bindFramebuffer(gl.FRAMEBUFFER, s.light); gl.disable(gl.SCISSOR_TEST); gl.viewport(0, 0, s.N, s.N); gl.clearDepth(1); gl.depthMask(true); gl.clear(gl.DEPTH_BUFFER_BIT); gl.enable(gl.DEPTH_TEST); gl.enable(gl.POLYGON_OFFSET_FILL); gl.polygonOffset(1.5, 2); pD.use(); gl.uniformMatrix4fv(pD.u.VP, false, s.svp); drawSet(s); if (s.cast && s.moving) drawSet({ parts: s.moving.filter((p) => p.n) }); gl.disable(gl.POLYGON_OFFSET_FILL);
    gl.bindFramebuffer(gl.FRAMEBUFFER, null);
  }
  /* the few things that do move are laid out anew for each drawing */
  function alive(s, p, use) { const b = Builder(cfg.seed + 5); s.live(b, S.t, S, p); s.moving.forEach((p) => { const l = b.out[p.k]; p.n = l.length / 12; if (p.n) { gl.bindBuffer(gl.ARRAY_BUFFER, p.ib); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(l), gl.DYNAMIC_DRAW); } }); drawSet({ parts: s.moving.filter((p) => p.n) }, use); }
  function drawSet(s, use) { s.parts.forEach((p) => { if (use) use(p); gl.bindVertexArray(p.va); gl.drawArraysInstanced(gl.TRIANGLES, 0, p.verts, p.n); }); gl.bindVertexArray(null); }

  /* ---------- a little linear algebra ---------- */
  function norm(v) { const m = Math.hypot(...v) || 1; return v.map((x) => x / m); }
  const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]], dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
  function lookAt(e, t, roll) {
    const f = norm([t[0] - e[0], t[1] - e[1], t[2] - e[2]]); let u = Math.abs(f[1]) > 0.995 ? [0, 0, -1] : [0, 1, 0]; let r = norm(cross(f, u)); u = cross(r, f);
    if (roll) { const c = Math.cos(roll), s = Math.sin(roll), r2 = r.map((v, i) => v * c + u[i] * s); u = u.map((v, i) => v * c - r[i] * s); r = r2; }
    return new Float32Array([r[0], u[0], -f[0], 0, r[1], u[1], -f[1], 0, r[2], u[2], -f[2], 0, -dot(r, e), -dot(u, e), dot(f, e), 1]);
  }
  const persp = (fy, asp, n, f) => { const t = 1 / Math.tan(fy / 2); return new Float32Array([t / asp, 0, 0, 0, 0, t, 0, 0, 0, 0, (f + n) / (n - f), -1, 0, 0, 2 * f * n / (n - f), 0]); };
  const ortho = (r, d) => new Float32Array([1 / r, 0, 0, 0, 0, 1 / r, 0, 0, 0, 0, -2 / d, 0, 0, 0, -1, 1]);
  function mul(a, b) { const o = new Float32Array(16); for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) { let s = 0; for (let k = 0; k < 4; k++) s += a[k * 4 + j] * b[i * 4 + k]; o[i * 4 + j] = s; } return o; }
  function inv(m) {
    const r = new Float32Array(16), a = m, b = [];
    const s0 = a[0] * a[5] - a[1] * a[4], s1 = a[0] * a[6] - a[2] * a[4], s2 = a[0] * a[7] - a[3] * a[4], s3 = a[1] * a[6] - a[2] * a[5], s4 = a[1] * a[7] - a[3] * a[5], s5 = a[2] * a[7] - a[3] * a[6];
    const c5 = a[10] * a[15] - a[11] * a[14], c4 = a[9] * a[15] - a[11] * a[13], c3 = a[9] * a[14] - a[10] * a[13], c2 = a[8] * a[15] - a[11] * a[12], c1 = a[8] * a[14] - a[10] * a[12], c0 = a[8] * a[13] - a[9] * a[12];
    const d = 1 / (s0 * c5 - s1 * c4 + s2 * c3 + s3 * c2 - s4 * c1 + s5 * c0);
    r[0] = (a[5] * c5 - a[6] * c4 + a[7] * c3) * d; r[1] = (-a[1] * c5 + a[2] * c4 - a[3] * c3) * d; r[2] = (a[13] * s5 - a[14] * s4 + a[15] * s3) * d; r[3] = (-a[9] * s5 + a[10] * s4 - a[11] * s3) * d;
    r[4] = (-a[4] * c5 + a[6] * c2 - a[7] * c1) * d; r[5] = (a[0] * c5 - a[2] * c2 + a[3] * c1) * d; r[6] = (-a[12] * s5 + a[14] * s2 - a[15] * s1) * d; r[7] = (a[8] * s5 - a[10] * s2 + a[11] * s1) * d;
    r[8] = (a[4] * c4 - a[5] * c2 + a[7] * c0) * d; r[9] = (-a[0] * c4 + a[1] * c2 - a[3] * c0) * d; r[10] = (a[12] * s4 - a[13] * s2 + a[15] * s0) * d; r[11] = (-a[8] * s4 + a[9] * s2 - a[11] * s0) * d;
    r[12] = (-a[4] * c3 + a[5] * c1 - a[6] * c0) * d; r[13] = (a[0] * c3 - a[1] * c1 + a[2] * c0) * d; r[14] = (-a[12] * s3 + a[13] * s1 - a[14] * s0) * d; r[15] = (a[8] * s3 - a[9] * s1 + a[10] * s0) * d;
    return r;
  }

  /* ---------- the sheet ---------- */
  let fitAt = 0, W = 0, H = 0, D = 1, g0 = null, g1 = null, gz = null, fb = null, hm = null, hb = [0, 0, 1, 1], pic = null, pf = null, seen = null, view = null;
  function resize() {
    const max = S.phone ? 2 : cfg.dpr || 1.5, sc = +(V.q.get('scale') || 1); D = Math.min(max, pP ? Math.max(S.dpr, (cfg.least || 0) * S.ease) : S.dpr) * sc;
    const w = Math.round(S.w * D), h = Math.round(S.h * D), ww = S.w > S.h * 0.95; if (ww !== wide) wide = ww;
    if (w === W && h === H) { windows(); dirty = true; return; }
    W = w; H = h; cv.width = W; cv.height = H;
    if (pP) { const o = Math.min(D, S.dpr * sc); cv.width = Math.round(S.w * o); cv.height = Math.round(S.h * o); if (pic) { gl.deleteTexture(pic); gl.deleteFramebuffer(pf); } pic = G.tex(W, H); pf = G.fbo(pic); }
    [g0, g1, gz].forEach((t) => t && gl.deleteTexture(t)); if (fb) gl.deleteFramebuffer(fb);
    g0 = G.tex(W, H, { nearest: true }); g1 = FLOATS ? G.tex(W, H, { nearest: true, internal: gl.RGBA16F, type: gl.HALF_FLOAT }) : G.tex(W, H, { nearest: true });
    gz = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, gz); gl.texImage2D(gl.TEXTURE_2D, 0, gl.DEPTH_COMPONENT24, W, H, 0, gl.DEPTH_COMPONENT, gl.UNSIGNED_INT, null);
    [[gl.TEXTURE_MIN_FILTER, gl.NEAREST], [gl.TEXTURE_MAG_FILTER, gl.NEAREST], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]].forEach(([a, v]) => gl.texParameteri(gl.TEXTURE_2D, a, v));
    fb = G.fbo([g0, g1]); gl.bindFramebuffer(gl.FRAMEBUFFER, fb); gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.DEPTH_ATTACHMENT, gl.TEXTURE_2D, gz, 0); gl.bindFramebuffer(gl.FRAMEBUFFER, null);
    windows(); dirty = true; fitAt = performance.now();
  }
  /* the φ's two counters as a mask: what a door leads to is seen through them */
  function windows() {
    const HO = V.phi.holes(), c = S.center; if (!HO.length) return;
    let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9; HO.forEach((p) => p.forEach(([x, y]) => { x0 = Math.min(x0, x); y0 = Math.min(y0, y); x1 = Math.max(x1, x); y1 = Math.max(y1, y); }));
    const k = c.s / 1090, X = c.x + (x0 + 45) * k - 2, Y = c.y + (y0 + 90) * k - 2, w = (x1 - x0) * k + 4, h = (y1 - y0) * k + 4;
    hb = [X * D, Y * D, w * D, h * D];
    const m = U.canvas(w * D, h * D), x = U.ctx(m); x.fillStyle = '#000'; x.fillRect(0, 0, m.width, m.height); x.setTransform(k * D, 0, 0, k * D, -(x0 * k - 2) * D, -(y0 * k - 2) * D); x.fillStyle = '#fff'; x.fill(new Path2D(HO.d));
    if (hm) gl.deleteTexture(hm); hm = G.tex(0, 0, { src: m });
  }

  /* ---------- the camera ---------- */
  const cam = { eye: [0, 0, 0], look: [0, 0, -1], roll: 0, fov: 0.9 };
  let at = 'home', from = null, tm = 1, moveMs = 1, setNow = 'home', dirty = true;
  const mixP = (a, b, k) => ({ eye: a.eye.map((v, i) => lerp(v, b.eye[i], k)), look: a.look.map((v, i) => lerp(v, b.look[i], k)), roll: lerp(a.roll || 0, b.roll || 0, k), fov: lerp(a.fov, b.fov, k), shift: [0, 1].map((i) => lerp(a.shift ? a.shift[i] : 0, b.shift ? b.shift[i] : 0, k)) });
  function pose(name) { const p = cfg.poses(name, wide, S, { w: fitW || S.w, h: fitH || S.h }); return { eye: p.eye, look: p.look, roll: p.roll || 0, fov: p.fov || 0.9, shift: p.shift, set: p.set || name, lamp: p.lamp }; }
  function moved(p, amt) {
    /* the pointer leans the camera a little, about what it looks at */
    const kx = (S.ptr.sx / S.w - 0.5) * amt, ky = (S.ptr.sy / S.h - 0.5) * amt, f = norm(p.look.map((v, i) => v - p.eye[i])), r = norm(cross(f, [0, 1, 1e-4])), u = cross(r, f), d = Math.hypot(...p.look.map((v, i) => v - p.eye[i]));
    const t = S.t * 0.05, sx = kx * 0.09 + Math.sin(t) * 0.012, sy = -ky * 0.06 + Math.cos(t * 0.8) * 0.008;
    return { ...p, eye: p.eye.map((v, i) => v + (r[i] * sx + u[i] * sy) * d * 0.55), look: p.look.map((v, i) => v + (r[i] * sx + u[i] * sy) * d * 0.12) };
  }
  function shoot(p, name, win) {
    const s = build(name), n = cfg.near || 0.5, f = (s.far || 400) * 4;
    if (s.follow) { const d = norm(p.look.map((v, i) => v - p.eye[i])), c = p.eye.map((v, i) => v + d[i] * s.follow); if (!s.lit || Math.hypot(...c.map((v, i) => v - s.lit[i])) > s.bounds.r * 0.12) light(s, c); }
    const bm = cfg.beam && !win ? cfg.beam(S, name, p) : null;
    if (bm && bm.from) { const a = norm(s.sun), c = norm(bm.from), k = S.night * S.night * (3 - 2 * S.night), d = norm(a.map((v, i) => v + (c[i] - v) * k)); if (Math.hypot(...d.map((v, i) => v - s.now[i])) > 1e-4) light(s, s.lit, d); }
    let vw = W, vh = H, vx = 0, vy = 0; if (win) { vx = Math.floor(hb[0]); vy = Math.floor(H - hb[1] - hb[3]); vw = Math.ceil(hb[2]); vh = Math.ceil(hb[3]); }
    const through = (p) => { const lens = persp(p.fov, vw / vh, n, f); if (p.shift && !win) { lens[8] = -p.shift[0]; lens[9] = -p.shift[1]; } return mul(lens, lookAt(p.eye, p.look, p.roll)); }, VPm = through(p);
    gl.bindFramebuffer(gl.FRAMEBUFFER, fb); gl.viewport(vx, vy, vw, vh); gl.enable(gl.SCISSOR_TEST); gl.scissor(vx, vy, vw, vh); gl.enable(gl.DEPTH_TEST); gl.depthMask(true); gl.enable(gl.CULL_FACE); gl.clearColor(0.5, 0.5, 0, 0); gl.clearDepth(1); gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
    const first = (q) => { q.use(); gl.uniformMatrix4fv(q.u.VP, false, VPm); gl.uniform1f(q.u.FL, FLOATS ? 1 : 0); }, use = pX ? (part) => first(part.own ? pX : pG) : null;
    first(pG); drawSet(s, use); if (s.live) alive(s, p, use);
    if (s.cast) { light(s, s.lit || s.bounds.c); gl.enable(gl.SCISSOR_TEST); }
    gl.disable(gl.CULL_FACE); gl.disable(gl.DEPTH_TEST); gl.bindFramebuffer(gl.FRAMEBUFFER, pf); gl.viewport(0, 0, W, H); gl.scissor(vx, vy, vw, vh);
    const u = pI.use().u, k = cfg.look; if (!win) { seen = VPm; view = { vp: VPm, near: n, far: f, pose: p }; }
    G.bind(u.G0, 0, g0); G.bind(u.G1, 1, g1); G.bind(u.GZ, 2, gz); G.bind(u.SM, 3, s.shadow); if (hm) G.bind(u.HM, 4, hm);
    /* clip coordinates of this view, from the whole sheet's */
    const sx = W / vw, sy = H / vh, ox = (W - 2 * vx) / vw - 1, oy = (H - 2 * vy) / vh - 1, M = mul(inv(VPm), new Float32Array([sx, 0, 0, 0, 0, sy, 0, 0, 0, 0, 1, 0, ox, oy, 0, 1]));
    gl.uniformMatrix4fv(u.IVP, false, M); gl.uniformMatrix4fv(u.SVP, false, s.svp); gl.uniform3fv(u.EYE, p.eye); gl.uniform3fv(u.SUN, s.now); gl.uniform2f(u.R, W, H); gl.uniform2f(u.NF, n, f);
    gl.uniform1f(u.PX, 2 * Math.tan(p.fov / 2) / vh); gl.uniform1f(u.D, D); gl.uniform1f(u.T, tick % 5 * 0.37); gl.uniform1f(u.TK, tick % 5040); gl.uniform1f(u.NIGHT, S.night); gl.uniform1f(u.FL, FLOATS ? 1 : 0); gl.uniform1f(u.FAR, s.far); gl.uniform1f(u.WIN, win ? 1 : 0); gl.uniform1f(u.WK, win || 0);
    gl.uniform1f(u.GREY, s.grey === undefined ? k.grey : s.grey); gl.uniform1f(u.WEIGHT, k.weight || 7); gl.uniform1f(u.SCRATCH, k.scratch === undefined ? 1 : k.scratch); gl.uniform1f(u.LEAVE, k.gouache || 0); gl.uniform1f(u.WASH, k.wash || 0); gl.uniform1f(u.HAZE, s.haze); gl.uniform1f(u.RUN, win ? 0 : run); gl.uniformMatrix4fv(u.NVP, false, !win && run > 0 && trip ? through(ahead(p)) : VPm); gl.uniform1f(u.PLAN, k.plan || 0); gl.uniform1f(u.TRACE, k.trace === undefined ? 0.2 : k.trace); gl.uniform1f(u.FADE, k.fade === undefined ? 0.6 : k.fade); gl.uniform3fv(u.LAMP, s.follow ? p.lamp || p.eye.map((v, i) => v + s.lamp[i]) : s.lamp);
    if (cfg.beam) { const a = norm(cross(s.now, [0, 1, 0.001])); gl.uniform3fv(u.BA, a); gl.uniform3fv(u.BB, cross(a, s.now)); gl.uniform3fv(u.BC, bm ? bm.at : [0, 0, 0]); gl.uniform4f(u.BEAM, bm ? bm.r : 1, bm ? bm.a || 0 : 0, bm ? bm.b || 0 : 0, bm ? bm.k : 0); gl.uniform3fv(u.NLIT, k.nightLight || k.nightAccent || k.accent); }
    gl.uniform3fv(u.PAPER, k.paper); gl.uniform3fv(u.PAPER2, k.tone); gl.uniform3fv(u.INKC, k.ink); gl.uniform3fv(u.ACC, k.accent); gl.uniform3fv(u.NPAPER, k.nightPaper); gl.uniform3fv(u.NINK, k.nightInk); gl.uniform3fv(u.NACC, k.nightAccent || k.accent);
    const z = [], zk = [], K = win ? 0 : S.secK; let zn = 0;
    const lay = (q, k) => { if (zn >= 14 || !q.width || k < 0.004) return; const pad = q.pad === undefined ? 10 : q.pad; z.push((q.left + q.width / 2) * D, (q.top + q.height / 2) * D, (q.width / 2 + pad) * D * (q.round ? -1 : 1), (q.height / 2 + pad) * D); zk.push(k * (q.k2 === undefined ? 1 : q.k2)); zn++; };
    if (!win && cfg.marks) for (const q of cfg.marks(S)) lay(q, q.k === undefined ? 1 : q.k);
    if (K > 0.001) {   /* an eye and the line under it stand in one round opening; everything else has a panel of its own */
      const all = (cfg.paper || V.words)(S), eye = all.filter((q) => q.k === 'eye' || q.k === 'line');
      if (eye.length) { const l = Math.min(...eye.map((q) => q.left)), t = Math.min(...eye.map((q) => q.top)), w = Math.max(...eye.map((q) => q.left + q.width)) - l, h = Math.max(...eye.map((q) => q.top + q.height)) - t; lay({ left: l, top: t, width: w, height: h, pad: 34, round: true }, K); }
      for (const q of all) if (eye.indexOf(q) < 0) lay(q, K);
    }
    while (z.length < 56) z.push(0); while (zk.length < 14) zk.push(0); gl.uniform4fv(u.Z, z); gl.uniform1fv(u.ZK, zk); gl.uniform1i(u.ZN, zn); gl.uniform4f(u.HB, ...hb);
    if (cfg.uniforms) cfg.uniforms(gl, u, S, p, D, G);
    G.full(); gl.disable(gl.SCISSOR_TEST);
  }
  let tick = 0, focusName = '', shownFocus = 0, scrolled = 0, run = 0, trip = null;
  /* how fast one is, or is about to be, carried from one place to another, 0..1. Nothing is inked meanwhile. Of what goes past only
     the lines are drawn that run along their own way over the page, as when anything rushes past (of the others look.trace of
     them; and as much of the accent in them as look.plan says), and the blacks come when one stands again. A line that runs
     along its way stands still in the picture: it is also what keeps a fall past a hundred dark floors from flashing */
  function carried(dt) {
    let v = 0; if (from && !V.hold) {
      const q = pose(at), e = cfg.ease || MJ; trip = [from.p, q]; const way = (o) => norm(o.look.map((c, i) => c - o.eye[i])), a = way(from.p), b = way(q);
      let d = 0; for (let t = tm; t < 1; t += 0.05) d = Math.max(d, (e(Math.min(1, t + 0.01)) - e(Math.max(0, t - 0.01))) / 0.02);
      v = d * 1000 / moveMs * Math.max(Math.hypot(...q.eye.map((c, i) => c - from.p.eye[i])) / build(q.set).far, Math.acos(clamp(a[0] * b[0] + a[1] * b[1] + a[2] * b[2], -1, 1)) * 0.45);
    }
    const w = clamp((v - 0.05) / 0.12); run += (w - run) * Math.min(1, dt / (w > run ? 0.1 : 0.42)); if (run < 0.004 || V.hold) run = 0;
  }
  /* the same view a little further on */
  const ahead = (p) => { const [a, b] = trip, on = (k) => p[k] && p[k].map((v, i) => v + ((b[k] ? b[k][i] : 0) - (a[k] ? a[k][i] : 0)) * 0.03); return { ...p, eye: on('eye'), look: on('look'), shift: on('shift'), roll: p.roll + ((b.roll || 0) - (a.roll || 0)) * 0.03, fov: p.fov + (b.fov - a.fov) * 0.03 }; };
  const FPS = +(V.q.get('fps') || 0);
  /* three rates: at rest; while something in the place moves; and while one is carried, when nothing on the sheet stays where it
     was: then on threes, as a cartoon is drawn. More drawings than that would flash */
  const slow = U.held(FPS || cfg.fps || 9), quick = U.held(FPS || cfg.busyFps || 18), threes = U.held(FPS || cfg.moveFps || 8);
  function draw() {
    tick++;
    const p = from ? mixP(from.p, pose(at), (cfg.ease || MJ)(tm)) : pose(at), nm = from && tm < 0.5 ? from.set : pose(at).set;
    shoot(moved(p, (from ? 0.4 : 1) * build(nm).lean), nm);
    if (S.focusK > 0.01 && focusName && at === 'home') { const q = pose(focusName + '~') || pose(focusName); shoot(moved(q, 0.6), q.set.replace('~', ''), S.focusK); }
    if (pP) { gl.bindFramebuffer(gl.FRAMEBUFFER, null); gl.viewport(0, 0, cv.width, cv.height); const u = pP.use().u; G.bind(u.PIC, 0, pic); gl.uniform2f(u.R, cv.width, cv.height); gl.uniform1f(u.D, cv.width / S.w); gl.uniform1f(u.T, tick % 5 * 0.37); gl.uniform1f(u.NIGHT, S.night); if (cfg.postUniforms) cfg.postUniforms(gl, u, S, D); G.full(); }
    if (cfg.after) cfg.after(S, { G, gl, D, W, H, tick, cv, view, depth: gz });
  }
  return {
    cv, resize,
    frame(st, dt, now) {
      if ((fitW !== st.w || fitH !== st.h) && (!fitW || performance.now() - fitAt > 260)) { fitW = st.w; fitH = st.h; }
      const want = (cfg.place && cfg.place(st)) || (st.route && cfg.sets[st.route] ? st.route : st.route ? 'book' : 'home');
      if (want !== at) { const p = from ? mixP(from.p, pose(at), (cfg.ease || MJ)(tm)) : pose(at); from = { p, set: from && tm < 0.5 ? from.set : pose(at).set }; at = want; tm = 0; moveMs = st.t < 0.6 || V.hold ? 1 : cfg.moveMs || 2000; }
      if (from) { tm = clamp(tm + dt * 1000 / moveMs); if (tm >= 1) from = null; } carried(dt);
      if (st.focus >= 0 && st.focusK > 0) { const n = st.doors[st.focus].id; if (cfg.sets[n] || cfg.sets[n + '~'] || n === 'me') focusName = n; }
      const busy = Math.abs(st.focusK - shownFocus) > 0.001 || Math.abs((st.scroll || 0) - scrolled) > 1 || document.documentElement.classList.contains('v-turning') || (cfg.busy && cfg.busy(st));
      if (!(from || run > 0 ? threes(now) : busy ? quick(now) : slow(now))) return;
      shownFocus = st.focusK; scrolled = st.scroll || 0; draw();
    },
    still(x, w, h) { draw(); x.drawImage(cv, 0, 0, w, h); },
    destroy() { G.end(); },
    /* where a point of the set on show stands on the page, and how far off it is (as last drawn) */
    seen(q) { const m = seen; if (!m) return null; const c = [0, 1, 3].map((i) => m[i] * q[0] + m[4 + i] * q[1] + m[8 + i] * q[2] + m[12 + i]); return c[2] <= 0 ? null : [(c[0] / c[2] * 0.5 + 0.5) * S.w, (0.5 - c[1] / c[2] * 0.5) * S.h, c[2]]; },
    depth() { const p = from ? mixP(from.p, pose(at), (cfg.ease || MJ)(tm)) : pose(at); return p.eye[1]; },
    get count() { return Object.fromEntries(Object.entries(sets).map(([k, s]) => [k, s.n])); },
  };
}
