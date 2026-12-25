/* ink: a pen that draws a built world. The world is real geometry (boxes, cylinders and beams, thousands of them, made
   by a grammar from a seed), drawn into a buffer that only says what is where: which piece, facing which way, how far.
   A second pass is the hand: it outlines pieces with a line that is thicker for what is near, fills what the light does
   not reach with black, hatches along the surfaces, scratches white lines back into the black, and leaves the paper
   blank where the page has words (S.zones), so the drawing stops round a text the way an unfinished panel does.

     Ink(box, cfg) -> a world                 yield* Inking(box, cfg) -> the same, in pieces, for a `world` that is a generator
       cfg.sets    { name: (b, wide) => {...} }   builders, or generators that yield every few ms; `home` and one for each section. What a set gives
                   back as `live` lays out the pieces that move, anew for each drawing (b.keep(name, key, f): those that have not moved);
                   they throw shadows if it says `cast`: so many metres far at most, or true if that is not known. Pieces that are laid out on
                   the page, for the pose `live` is given, are put first, and then b.pin() says so: those stay where they are on it while
                   the camera moves (cfg.pins: true, in a world that has any)
       cfg.poses   (name, wide, S, size, ms) => { eye, look, roll, fov, shift } (shift slides the view over the sheet, as a view camera does: [1, 1] is half of it).
                   A place that repeats itself says how often one has gone through it (laps), and how far one is put back each time (lap: [x, y, z]).
                   One that can tell where one will be `ms` from now says so (sure: true); of the others it is thought that it goes on as it goes
       cfg.look    colours and habits of the hand
       cfg.fit     names of sets measured on the screen they are seen on (b.at), so they are built again with its size
       cfg.meshes  shapes of the world's own, placed with b.put(name, x, y, z, w, h, d, mat, q, sd): { lathe: [[radius, height], ...], n }
                   turned from a profile that runs from the top down along the outside (a unit high, half a unit in radius),
                   or { tris: [[[x, y, z], ...3], ...] }, loose triangles
       cfg.place   (S) => the name of another set than the section's own (a chamber of the descent has its own place), or nothing
       cfg.cut     (a, b) => how far on the way from place a to place b (0 to 1) the one gives way to the other. Nothing, or nothing said: in the middle of it, all at once
       cfg.part    how the one goes (GLSL, `vec4 part(vec2 p, float k)`: what lies over the page at p, times how much of what is behind it that hides; was(p): what
                   was there; both in pixels, y down; k: from nothing to 1 in cfg.partMs; FROMX: where the φ is, across). What was on the page is held until the next place
                   has been drawn, and then goes. Or `true`: cfg.post sees to it itself, and is given that picture (E.was) and how far it is gone (E.left, 0 to 1)
       cfg.busy    (S) => true while something moves in the place itself (its light, its water, much of what is in it): the ink is another
                   then, and all of it is drawn anew, at a quicker rate
       cfg.stir    (S, { D, W, H, view }) => true: on this frame the sheet is put on the page again, although nothing in the drawing has changed. For
                   what is laid over it. It is asked before anything of the kit's is drawn in a frame, and may draw into targets of its own
       cfg.lay     what is laid over the finished sheet each time it is put on the page (GLSL, `vec3 lay(vec2 p,vec4 c,float z)`: p a point of
                   the page, from its upper left; c what the sheet has there; z how far off that is), with cfg.layUniforms(gl, u, S, D,
                   G); textures from unit 7 on are free. Such pictures are drawn in cfg.stir, on a sheet of their own
       cfg.after   (S, { G, gl, D, W, H, tick, cv, view, depth, from }) => anything more to draw over that, with the same WebGL2 context.
                   view is how one looks at the scene now (vp, near, far, pose); depth is the depth texture of the drawing, which was
                   made from where `from`, its vp, looked
       cfg.fps, cfg.busyFps, cfg.moveFps    drawings a second at rest (9), while something moves (18), and on a journey (8)
       cfg.beam    (S, name, pose) => { at: [x, y, z], from: [x, y, z], r, a, b, k }: the light of the night. It comes from another
                   side than the sun (while the eye closes, the shadows run from the one to the other), and only through an
                   opening of radius r, and it falls on `at`. What it falls on is drawn as by day, on look.nightLight; k is
                   how much of it there is
       cfg.opening the shape of that opening (GLSL, `float opening(vec2 l,float soft)`: 1 where the light of the point l, within
                   -1..1, comes through; a and b above are BEAM.y and BEAM.z)
       cfg.bend    water, or anything else the scene is seen in (GLSL, `vec3 bend(vec2 q,float z)`: q a point of the page, z how
                   far what stands there is): .xy how far from q, in px, the drawing is looked up, .z how much of the accent
                   lies on it there. Its uniforms are set with cfg.uniforms. cfg.bent: the names of the sets that are seen in it
       cfg.through how what stands behind a door comes to be seen through the φ (GLSL, `float through(vec2 p)`: 1 where it is by now; HM
                   the two counters, in HB; WK from nothing to 1)
     The world makes the place one comes to in `ready`, and all the others, with what a journey needs, in `later`.

   Two clocks. What trembles is drawn a few times a second (cfg.fps): the hand goes over one patch of the sheet after the other,
   and only the patch whose turn it is is inked again. The camera moves on every frame of the screen: the sheet is kept as a picture
   that knows how far off everything in it is, and from where it was seen, and between two inkings it is shown from where one looks by
   now. When that has gone too far a new sheet is inked behind the old one, a part of it in each frame, for the place where the camera
   will be by then, and takes its place. The ground and its grain belong to the page and do not go with it. While one is carried
   from one place to another nothing is inked: only the lines are drawn that run along the way it goes (look.plan: how much of the
   accent is in them; look.trace: how much is left of all the others; look.fade: how much the distance takes of a line), eight to
   sixteen times a second, as fast as things go by, and ahead of time, for where the camera will be in the middle of the time such a
   picture is on show; and on every frame it is moved to where the camera is. The ink comes when it stands. One sets out when all that
   this needs is there, and if the place one goes to is not built yet by the time one would see it, one goes slower and slower until it
   is: nothing is waited for within a frame.

   Another hand: cfg.hand, with which the kit draws no ink of its own.
       a text      the body of the second pass (GLSL, from `void main(){`), with cfg.uniforms(gl, u, S, p, D, G): all of it is drawn
                   again at each beat
       a function  hand(E), or a generator: draws into E.fbo what stands there, in four channels. A `yield` says that the drawing may go
                   on in the next frame. There is a depth to it (E.fbo.depth) to work with, of which nothing is kept from one drawing to
                   the next. E.all: every point of it is wanted. Otherwise the drawing in E.fbo is the last one, and what is due of it is
                   enough, as far as the hand finds that it was seen from much the same place. E = { G, gl, S, D, W, H, set, mats, sun,
                   far, haze, pose, vp, ivp, svp, near, end, px, g0, g1, gz, shadow, N, hm, hb, win, off, tick, run, z, zk, zn, fbo, box,
                   all, floats }; with E.win it is what is seen through the φ, on a small sheet whose first pixel is E.off of the page's.
                   What moves by itself has 128 more than its material in g0.b
       cfg.setup   (G, floats), once, before anything is drawn: where such a hand asks for its programs
       cfg.lay     puts such a drawing on the page: c is what it has there, in its four channels, from its own point FROM; layUniforms gets
                   the hand's fbo as well. On every frame on which anything moves
       cfg.slide   (S, name) => how far the page has been scrolled, in px, for pieces of a set's `live` that lie on the page and not in the
                   place (there b.page = true): between two drawings they go with the page
       cfg.post    a last pass over the finished picture (GLSL, `vec3 post(vec2 p)`, with PIC, R, D, T, NIGHT), with cfg.postUniforms(gl, u, S, D),
                   or a function ({ G, gl, S, D, W, H, pic, w, h, to, tick }) that draws it. The drawing may then be made finer than the screen:
                   cfg.least, in pixels per px
       cfg.blind   (S, t) => true where on the way (t, 0 to 1) nothing of the drawing itself is to be seen: then none is shown, and the one that
                   will be seen after it is made meanwhile. From half of the way on cfg.post is given that one, as it is, in place of the old */
function Ink(box, cfg) { const g = Inking(box, cfg); let q; do q = g.next(); while (!q.done); return q.value; }
function* Inking(box, cfg) {
  const cv = document.createElement('canvas'); box.appendChild(cv);
  const G = V.gl(cv, { antialias: false }); if (!G) return null;
  const gl = G.gl, FLOATS = !!(gl.getExtension('EXT_color_buffer_float') || gl.getExtension('EXT_color_buffer_half_float'));
  const { MJ, clamp, lerp } = U, own = !cfg.hand, drawn = typeof cfg.hand === 'string';
  /* so many papers can lie on a page, and so many of them can be those of the section before (a music page has seven: with room for five the one under its deck was gone at once) */
  const ROOM = own ? 24 : 14, KEPT = own ? 11 : 5;

  /* ---------- meshes: a unit box and a unit cylinder, with their faces' own coordinates ---------- */
  /* A box shows three of its six faces at most and a cylinder one of its two ends: only those of the one side are kept, and each is turned
     over to the other when it is seen from there (VS_G). The last number says which face it is; a quarter more marks an end, half a
     one more what is never turned over. A band is a thin tube on a journey: as wide as it, and always facing the eye */
  const mesh = (() => {
    const box = [], faces = [[[1, 0, 0], [0, 0, -1], [0, 1, 0], 0], [[0, 1, 0], [1, 0, 0], [0, 0, -1], 1], [[0, 0, 1], [1, 0, 0], [0, 1, 0], 2]];
    faces.forEach(([n, u, v, ax]) => [[0, 0], [1, 0], [1, 1], [0, 0], [1, 1], [0, 1]].forEach(([a, b]) => {
      const p = [0, 1, 2].map((i) => n[i] * 0.5 + u[i] * (a - 0.5) + v[i] * (b - 0.5)); box.push(...p, ...n, a, b, ax);
    }));
    const tube = (N) => { const cyl = [], ring = (k) => { const a = k / N * Math.PI * 2; return [Math.cos(a), Math.sin(a)]; };
    for (let k = 0; k < N; k++) {
      const [c0, s0] = ring(k), [c1, s1] = ring(k + 1);
      const v = (c, s, y, u, w) => cyl.push(c * 0.5, y, s * 0.5, c, 0, s, u, w, 3.5);
      v(c1, s1, -0.5, (k + 1) / N, 0); v(c0, s0, -0.5, k / N, 0); v(c0, s0, 0.5, k / N, 1); v(c1, s1, -0.5, (k + 1) / N, 0); v(c0, s0, 0.5, k / N, 1); v(c1, s1, 0.5, (k + 1) / N, 1);
      [[0, 0], [c1, s1], [c0, s0]].forEach(([c, s]) => cyl.push(c * 0.5, 0.5, s * 0.5, 0, 1, 0, c * 0.5 + 0.5, s * 0.5 + 0.5, 1.25));
    }
    return cyl; };
    const band = []; [[-1, -0.5], [1, -0.5], [1, 0.5], [-1, -0.5], [1, 0.5], [-1, 0.5]].forEach(([x, y]) => band.push(x, y, 0, 0, 0, 1, 0, 0, 4.5));
    return { box, cyl: tube(16), rod: tube(6), band };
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
        const v = (co, si, p, m, u, w) => out.push(co * p[0], p[1], si * p[0], co * m[0], m[1], si * m[0], u, w, 3.5), T = q[i], B = q[i + 1];
        v(c1, s1, B, A1, (k + 1) / N, v1); v(c0, s0, B, A1, k / N, v1); v(c0, s0, T, A0, k / N, v0); v(c1, s1, B, A1, (k + 1) / N, v1); v(c0, s0, T, A0, k / N, v0); v(c1, s1, T, A0, (k + 1) / N, v0); } }
    return out;
  }
  function facets(l) {
    const out = [];
    l.forEach((t) => { const [a, b, c] = t, e = b.map((v, i) => v - a[i]), g = c.map((v, i) => v - a[i]), n = norm([e[1] * g[2] - e[2] * g[1], e[2] * g[0] - e[0] * g[2], e[0] * g[1] - e[1] * g[0]]); t.slice(0, 3).forEach((p, i) => { const f = t[3] ? t[3][i] : [p[0] + 0.5, p[1] + 0.5]; out.push(p[0], p[1], p[2], ...(t[4] ? t[4][i] : n), f[0], f[1], 2.5); }); });
    return out;
  }

  /* ---------- a builder: pieces by their middle, size, turn and material ---------- */
  function Builder(seed, kept) {
    const dice = A.rng(seed), out = { box: [], cyl: [], rod: [] }; let asked = 0; const r = () => { asked++; return dice(); }; OWN.forEach((k) => { out[k] = []; });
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
    /* of what is laid out anew for each drawing: those pieces that are where they were as long as `key` is what it was (f puts them). The dice go on as if they had been asked */
    b.keep = (name, key, f) => {
      const m = kept && kept[name]; if (m && m.key === key) { KINDS.forEach((k, i) => { const l = m.l[i], o = out[k]; for (let j = 0; j < l.length; j++) o.push(l[j]); }); for (let i = 0; i < m.asked; i++) r(); return b; }
      const at = KINDS.map((k) => out[k].length), was = asked; f(); if (kept) kept[name] = { key, asked: asked - was, l: KINDS.map((k, i) => out[k].slice(at[i])) }; return b;
    };
    b.pin = () => { b.pins = KINDS.map((k) => out[k].length / 12); };
    /* one turn after another; and the place at depth d behind a point of the screen, seen from pose p */
    b.turn = (a, c) => [a[3] * c[0] + a[0] * c[3] + a[1] * c[2] - a[2] * c[1], a[3] * c[1] - a[0] * c[2] + a[1] * c[3] + a[2] * c[0], a[3] * c[2] + a[0] * c[1] - a[1] * c[0] + a[2] * c[3], a[3] * c[3] - a[0] * c[0] - a[1] * c[1] - a[2] * c[2]];
    b.at = (p, sx, sy, d, ref) => { const [w, h] = ref || [S.w, S.h], M = lookAt(p.eye, p.look, p.roll || 0), t = Math.tan((p.fov || 0.9) / 2), X = (sx - w / 2) / (h / 2) * t * d, Y = -(sy - h / 2) / (h / 2) * t * d; return [0, 1, 2].map((i) => p.eye[i] + M[i * 4] * X + M[i * 4 + 1] * Y - M[i * 4 + 2] * d); };
    /* the same ray, stopped at height y */
    b.level = (p, sx, sy, y, ref) => { const q = b.at(p, sx, sy, 1, ref), k = (y - p.eye[1]) / (q[1] - p.eye[1]); return q.map((v, i) => p.eye[i] + (v - p.eye[i]) * k); };
    return b;
  }

  /* ---------- programs ---------- */
  /* what is where. A piece's number is the same for all of a face, and is worked out once for each corner of it. Of two faces opposite
     each other the one is drawn that is seen from FROM (a point, or a direction if its w is 0). LIVE: what moves by itself is marked,
     for a hand that has to know (128 more than its material); so are, for the kit's own, the pieces that stay on the page */
  const TURN = `#version 300 es
layout(location=0) in vec3 p;layout(location=1) in vec3 n;layout(location=2) in vec3 f;layout(location=3) in vec4 a;layout(location=4) in vec4 b;layout(location=5) in vec4 q;uniform mat4 VP;uniform vec4 FROM;
vec3 rot(vec4 q,vec3 v){if(q.w==1.)return v;return v+2.*cross(q.xyz,cross(q.xyz,v)+q.w*v);}
float side(vec3 m){return fract(f.z)<.4&&dot(FROM.xyz-a.xyz*FROM.w,m)<0.?-1.:1.;}
vec3 corner(float s){return rot(q,p*(n.y>.5?vec3(1.,s,s):vec3(s,1.,s))*b.xyz)+a.xyz;}
float h(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
float number(float seed,float mat,float face){return (floor(h(vec2(seed*91.7,face*3.1+mat))*254.)+1.)/255.;}
`;
  const VS_G = TURN + `uniform float LIVE;out vec3 vN;out vec4 vF;flat out vec2 vI;
void main(){vec3 m=rot(q,n);float s=side(m),face=floor(f.z);vN=m*s;
 vec2 z=face<.5?b.zy:face<1.5?b.xz:face<2.5?b.xy:vec2(b.x*3.14159,b.y);
 vF=vec4(vec2(f.x,s<0.&&fract(f.z)>.1?1.-f.y:f.y)*z,z);vI=vec2(b.w/255.+LIVE,number(a.w,b.w,face));gl_Position=VP*vec4(corner(s),1.);}`;
  const FS_G = `#version 300 es
precision highp float;in vec3 vN;in vec4 vF;flat in vec2 vI;layout(location=0) out vec4 o0;layout(location=1) out vec4 o1;uniform float FL;
void main(){vec3 n=normalize(vN);vec2 e=n.xy/(abs(n.x)+abs(n.y)+abs(n.z));if(n.z<0.)e=(1.-abs(e.yx))*vec2(e.x>=0.?1.:-1.,e.y>=0.?1.:-1.);
 o0=vec4(e*.5+.5,vI);o1=FL>.5?vF:vec4(vF.xy/max(vF.zw,1e-3),clamp(log2(vF.zw)/12.+.5,0.,1.));}`;
  const VS_D = TURN + 'void main(){gl_Position=VP*vec4(corner(side(rot(q,n))),1.);}';
  const FS_D = `#version 300 es
precision mediump float;void main(){}`;
  /* the same for a journey, where only lines are drawn: how far (in steps of its logarithm), which piece, and which of the few
     materials that are lines, or colour, even then: 1 the red, 2 a lamp, 3 what is left white, 4 what is all colour (32 for each).
     Where the hand has gouache (LEFT) the shade stays on the paper: to that is added how much of it there is, in 31 steps. Where it has not
     there is room for the mark of what stays on the page (LIVE, 16) */
  const VS_K = TURN + `uniform float LIVE;flat out vec2 vI;
#ifdef LEFT
uniform mat4 SVP;uniform vec3 SUN;out vec4 vL;
#endif
void main(){float m=b.w,face=floor(f.z);vec3 w,k;
 if(face>3.5){vec3 y=rot(q,vec3(0.,1.,0.));w=a.xyz+y*(p.y*b.y);vec3 x=normalize(cross(w-FROM.xyz,y));k=cross(x,y);w+=(x*p.x+k*.7)*b.x*.5;}else{k=rot(q,n);float s=side(k);w=corner(s);k*=s;}
 gl_Position=VP*vec4(w,1.);vI=vec2(number(a.w,m,min(face,3.)),(m==3.?1.:m<7.5?0.:m<8.5?2.:m<9.5?3.:4.)*32./255.+LIVE);
#ifdef LEFT
 vL=vec4((SVP*vec4(w+k*.35,1.)).xyz*.5+.5,dot(k,SUN));
#endif
}`;
  const FS_K = `#version 300 es
precision highp float;precision highp sampler2DShadow;flat in vec2 vI;out vec4 O;uniform float NEAR;
#ifdef LEFT
in vec4 vL;uniform sampler2DShadow SM;uniform float LEAVE,FAR,HAZE;
#endif
void main(){float l=floor(clamp(-log2(gl_FragCoord.w*NEAR)/12.,0.,1.)*65534.),h=floor(l/256.),s=0.;
#ifdef LEFT
 if(LEAVE>0.){float lit=max(vL.w,0.);if(lit>0.&&all(greaterThan(vL.xyz,vec3(0.)))&&all(lessThan(vL.xyz,vec3(1.))))lit*=textureLod(SM,vec3(vL.xy,vL.z-.0012),0.);
  s=floor(smoothstep(.0,.5,.5-lit)*exp(-pow(1./(gl_FragCoord.w*FAR),HAZE))*31.+.5);}
#endif
 O=vec4(h/255.,(l-h*256.)/255.,vI.x,vI.y+s/255.);}`;

  /* what every hand has: where things are on the page and in the place, its noise, its strokes, and the shadows. (Where nothing is said a card may
     give what is in a texture as a number of ten binary digits, and on a phone it does. How far off something is needs all of them) */
  const HEAD = `precision highp float;precision highp sampler2DShadow;
layout(location=0) out vec4 O;
uniform sampler2D G0,G1,HM;uniform highp sampler2D GZ;uniform sampler2DShadow SM;
uniform mat4 IVP,SVP,NVP;uniform vec3 EYE,SUN;uniform vec2 R,NF,OFF,RS;uniform float PX,D,T,TK,NIGHT,FL,FAR,WIN,WK,GREY,WEIGHT,SCRATCH,LEAVE,WASH,HAZE,RUN,PLAN,TRACE,FADE;
uniform vec3 PAPER,PAPER2,INKC,ACC,NPAPER,NINK,NACC;uniform vec4 Z[${ROOM}];uniform float ZK[${ROOM}];uniform int ZN;uniform vec4 HB;uniform vec3 LAMP;
uniform vec3 BA,BB,BC,NLIT;uniform vec4 BEAM;
float h1(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
float n1(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h1(i),h1(i+vec2(1,0)),f.x),mix(h1(i+vec2(0,1)),h1(i+vec2(1,1)),f.x),f.y);}
float fb(vec2 p){float s=0.,a=.5;for(int i=0;i<4;i++){s+=a*n1(p);p=mat2(1.6,1.2,-1.2,1.6)*p;a*=.5;}return s;}
vec3 oct(vec2 e){e=e*2.-1.;vec3 n=vec3(e,1.-abs(e.x)-abs(e.y));if(n.z<0.)n.xy=(1.-abs(n.yx))*vec2(n.x>=0.?1.:-1.,n.y>=0.?1.:-1.);return normalize(n);}
float lin(float d){return 2.*NF.x*NF.y/(NF.y+NF.x-(d*2.-1.)*(NF.y-NF.x));}
/* a point of the page in the buffers, which begin at OFF and are RS large */
ivec2 lim(vec2 p){return ivec2(clamp(p-OFF,vec2(0.),RS-1.));}
/* one set of strokes, sp pixels apart, along y, on a surface whose metre is 1/mpp pixels: the strokes keep to the
   surface and their number doubles as it nears, new ones growing between the old */
float strokes(vec2 u,float mpp,float sp,float w,float sd,float brk){
 float o=log2(1./(mpp*sp)),k=floor(o),t=o-k,s=0.;
 for(int j=0;j<2;j++){float f=exp2(k+float(j)),x=u.x*f+sd*17.,i=floor(x),r=h1(vec2(i,sd*31.+float(j)*7.));
  float ww=w*(j==0?1.:t)*(.55+.9*r)*mix(1.,.72,float(j)),aa=.62/sp*(j==0?exp2(-t):exp2(1.-t));
  if(abs(fract(x)-.5)-.18>ww+aa)continue;   /* it does not come as far as this, however it bends */
  float y=u.y*f*.09+r*40.,bend=(n1(vec2(y*1.7,i*3.1))-.5)*.36;
  float on=smoothstep(brk,brk+.1,n1(vec2(y,i*7.7+sd*9.)));
  s=max(s,on*(1.-smoothstep(ww-aa,ww+aa,abs(fract(x)-.5+bend)))*(j==0?1.:smoothstep(.0,.35,t)));}
 return s;}
float shade(vec3 P,vec3 n){vec4 q=SVP*vec4(P+n*.35,1.);vec3 s=q.xyz/q.w*.5+.5;if(any(lessThan(s,vec3(0.)))||any(greaterThan(s,vec3(1.))))return 1.;
 float a=0.;vec2 px=1.2/vec2(textureSize(SM,0));for(int i=0;i<4;i++){vec2 o=vec2(float(i&1)*2.-1.,float(i>>1)*2.-1.);a+=textureLod(SM,vec3(s.xy+o*px,s.z-.0012),0.);}return a*.25;}
${cfg.opening || 'float opening(vec2 l,float soft){return 1.-smoothstep(1.-soft,1.,length(l));}'}
#ifdef NIGHTLY
/* the light that comes down, as rays in the air before what stands at a distance of z; k: how strong it is */
float rays(vec2 p,float z,float k){vec4 fw=IVP*vec4(p/R*2.-1.,1.,1.),ax=IVP[2]+IVP[3];vec3 dir=normalize(fw.xyz/fw.w-EYE),V=BC-EYE,N=normalize(V-dot(V,SUN)*SUN),X=cross(SUN,N);float dn=dot(dir,N),t=dot(V,N)/(abs(dn)<1e-3?1e-3:dn);
 if(t<=0.||t>=z/max(.2,dot(dir,normalize(ax.xyz/ax.w-EYE))))return 0.;vec3 Q=EYE+dir*t-BC;float s=dot(Q,X)/BEAM.x,h=dot(Q,SUN)/BEAM.x;vec2 l=s*vec2(dot(X,BA),dot(X,BB));l+=.21*vec2(-dot(X,BB),dot(X,BA));
 float a=opening(l,.05)*smoothstep(-.7,.25,h)*(1.-smoothstep(3.2,7.,h))*k;return a>0.?max(strokes(vec2(s*BEAM.x,h*BEAM.x),t*PX/max(.2,abs(dn)),4.4*D,.34*a,7.,.3)*.56,a*.09)*a:0.;}
#endif
`;
  /* the hand trembles: it does not go over the whole sheet at once, but over one patch of it after the other, each in its turn */
  const TREMBLE = `uniform sampler2D PH,PAGE,NOISE;
vec2 wobble(vec2 p,vec2 wq){float te=mod(floor((TK+floor(texelFetch(PH,ivec2(p),0).r*255.+.5))/7.),5.)*.37;
 return (vec2(n1(wq*.019+te*7.1),n1(wq*.019+41.+te*7.1))-.5)*2.6*D+(vec2(n1(wq*.16+te*3.),n1(wq*.16+19.+te*3.))-.5)*1.1*D;}
const vec2 SPIRAL[6]=vec2[6](vec2(0.316227766,0.000000000),vec2(-0.380439479,0.349188301),vec2(0.056287256,-0.655869711),vec2(0.473069096,0.613356039),vec2(-0.862791458,-0.149189701),vec2(0.812638303,-0.522448392));
const vec2 RING[8]=vec2[8](vec2(.924909060,.380188415),vec2(.385173967,.922843982),vec2(-.380191813,.924907663),vec2(-.922845397,.385170577),vec2(-.924906267,-.380195210),vec2(-.385167187,-.922846812),vec2(.380198607,-.924904870),vec2(.922848226,-.385163797));
`;
  /* The ink, without the ground it stands on: O.rgb is what is drawn, O.a how much of what belongs to the page (its dots or its wash,
     see GROUND) lies in it there; C says how far off it is (the nearest of what makes the line: an outline goes with the piece it
     goes round), how much of it the words have left, and from which of the sheet's cameras it was drawn (SLOT), with 16 more for each
     fifteenth of what is on the paper there by day beneath all ink: the shade of the gouache, or else the ground (`bare`). What stays on
     the page has a camera of its own (STAYS), and so has its outline. One program each by day and by night (NIGHTLY); RUNS is a drawing with
     the less ink on it the faster one is carried: nobody asks for it any more (see `runs`) */
  const INK = `layout(location=1) out vec4 C;uniform float SLOT;uniform vec2 LEAD;
float raw(float z){return (NF.y+NF.x-2.*NF.x*NF.y/z)/(NF.y-NF.x)*.5+.5;}
#ifdef PINS
/* the mark is taken off a point at depth d, and counts if that is the nearest so far */
#define UNPIN(q,d,n) {bool on=q.b>.5;if(on)q.b-=128./255.;if(d<n)pin=on;}
#else
#define UNPIN(q,d,n)
#endif
void main(){bool pin=false;
 vec2 p=gl_FragCoord.xy+OFF,sp=vec2(p.x,R.y-p.y);
 /* where the page has words the drawing stops. LEAD: how much of them there is while it is on show, as a part of what there is now,
    and at the end of that. Where they are going there is ink for that end, and until then it is held back when it is shown */
 vec2 left=1.-texelFetch(PAGE,ivec2(gl_FragCoord.xy),0).gb;float words=left.x,keep=max(0.,1.-left.y*LEAD.x),cut=smoothstep(.0,.55,1.-words*LEAD.y);bool blank=cut<=0.;
 vec2 c=p+wobble(p,sp/D);
#ifdef BENT
 vec3 bd=bend(sp/D,lin(texelFetch(GZ,lim(p),0).r));c+=vec2(bd.x,-bd.y)*D;
#endif
 ivec2 ic=lim(c);vec4 g=texelFetch(G0,ic,0);float dz=texelFetch(GZ,ic,0).r,z=lin(dz);bool sky=dz>.99999;
 UNPIN(g,0.,1.)
 float mat=floor(g.b*255.+.5);vec3 n=oct(g.rg);
 /* the line: how many of the eight neighbours are another piece, another face, or far behind (UP, DOWN: how far off that begins, as the
    buffer has it) */
 float e=0.,lw=max(sky?1.:clamp(WEIGHT/pow(max(z,1.),.42),.42,2.5)*D*WEIGHT/7.,.75),zw=.012*z+.05,UP=raw(max(z-zw,1e-3)),DOWN=raw(z+zw),nd=dz;
#define OTHER(q) (abs(q.a-g.a)>.002||dq<UP||dq>DOWN||(q.rg!=g.rg&&dot(oct(q.rg),n)<.86))
 if(!blank)for(int i=0;i<8;i++){ivec2 q=lim(c+RING[i]*lw);vec4 gi=texelFetch(G0,q,0);float dq=texelFetch(GZ,q,0).r;UNPIN(gi,dq,nd)nd=min(nd,dq);if(gi.b*255.<=8.5&&OTHER(gi))e+=1.;}
 e=smoothstep(.6,3.6,e);float nearest=lin(nd);
#ifdef RUNS
 /* while one is carried only what runs along its own way over the page is drawn, as when something rushes past. The farthest two looks
    come first: where they and the eight find nothing there is no line */
 if(!blank){vec4 w=IVP*vec4(c/R*2.-1.,nd*2.-1.,1.),q=NVP*vec4(w.xyz/w.w,1.);vec2 f=(q.xy/max(q.w,1e-3)*.5+.5)*R-c;f=length(f)>1e-3?normalize(f):vec2(0.,1.);vec2 s=vec2(-f.y,f.x);float al=0.,ac=0.;
  for(int i=0;i<8;i++){if(i==2&&e+al==0.)break;float k=(i&1)==0?1.:-1.;vec2 o=i<4?s*k*lw*(i<2?1.7:1.):f*k*D*(i<6?4.:9.);ivec2 q=lim(c+o);vec4 gi=texelFetch(G0,q,0);float dq=texelFetch(GZ,q,0).r;UNPIN(gi,1.,0.)
   float d=gi.b*255.<=8.5&&OTHER(gi)?1.:0.;if(i<4)al+=d;else ac+=d;}
  e=mix(e,max(smoothstep(.4,2.2,al)*(1.-smoothstep(.5,1.5,ac)),e*TRACE),RUN);}
#endif
 float mist=1.-exp(-pow((sky?nearest:z)/FAR,HAZE));
 float line=e*(1.-smoothstep(.55,.98,mist)*.75);
 float ink=0.,white=0.,acc=0.,lit=0.,dark=0.,fall=0.;vec3 P=vec3(0.);
 if(!sky){
  vec4 w=IVP*vec4(c/R*2.-1.,dz*2.-1.,1.);P=w.xyz/w.w;
#ifdef NIGHTLY
  /* how much of the light that comes down falls here */
  if(BEAM.w>0.){fall=opening(vec2(dot(P-BC,BA),dot(P-BC,BB))/BEAM.x,.05);}
  bool inky=fall>.1;
#else
  const bool inky=true;
#endif
  float nl=dot(n,SUN);
#if defined(LEFT) && !defined(NIGHTLY)
  if(nl>0.)lit=nl*shade(P,n);
  if(!blank){
#else
  if(!blank){if(nl>0.)lit=nl*shade(P,n);
#endif
  vec4 fa=texelFetch(G1,ic,0);if(FL<.5){fa.zw=exp2((fa.zw-.5)*12.);fa.xy*=fa.zw;}
  float mpp=z*PX/max(.18,abs(dot(n,normalize(EYE-P))));
  mpp=min(mpp,z*PX*3.);
  /* what is close in front keeps the light off: six looks round the pixel */
  float ao=0.;{float rr=clamp(2.6/(z*PX),5.*D,46.*D),j=h1(p*.77)*6.283,co=cos(j)*rr,si=sin(j)*rr;for(int i=0;i<6;i++){vec2 o=SPIRAL[i];float d=z-lin(texelFetch(GZ,lim(c+vec2(o.x*co-o.y*si,o.x*si+o.y*co)),0).r);if(d>.12)ao+=smoothstep(.12,1.1,d)*(1.-smoothstep(5.,14.,d));}ao/=6.;}
  float id=g.a*7.31+mat,rs=fract(id*13.7);
  bool top=n.y>.7,under=n.y<-.6;
  /* materials: 0 pale panel, 1 dark mass, 2 pipe, 3 the red, 4 grid, 5 slab left blank, 6 black hole, 7 pale stone in shade, 8 lamp */
  float base=mat==0.?.06:mat==1.?.9:mat==2.?.2:mat==4.?.8:mat==5.?0.:mat==6.?1.:mat==7.?.34:.1;
  float tone=mix(.93,base,smoothstep(.02,.42,lit+(top?.12:0.)));
  if(mat==1.)tone=max(tone,.66+.3*(1.-lit));if(mat==5.)tone*=.55;if(under)tone=max(tone,.9);
  tone=clamp(tone+ao*.75,0.,1.);
  tone*=mix(.25,1.,keep);
#ifdef RUNS
  tone*=1.-RUN;
#endif
  /* the blacks, with the pen's white scratched back in, and the hatching between black and paper. Where a tone is far from the edge
     between the two its noise is not asked for */
  float black=tone<.64?0.:tone>.91?1.:smoothstep(.74,.8,tone+(fb(P.xy*.31+P.z*.23)-.5)*.2);dark=black;
  if(mat<7.5){
   /* strokes run down walls, along pipes, across floors */
   vec2 su=top||under?P.xz:abs(n.x)>abs(n.z)?vec2(P.z,P.y):vec2(P.x,P.y);if(mat==2.&&fa.z>0.)su=fa.xy;
   float det=1.-smoothstep(FAR*.18,FAR*.5,z);
   /* what is on a face: seams, louvres, rows of holes, a double border */
   float seam=0.,hole=0.;
   if(mat!=2.&&mat!=5.&&mat!=6.&&det>.01&&min(fa.z,fa.w)>1.1){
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
#ifdef RUNS
   seam*=1.-RUN;hole*=1.-RUN;
#endif
   float far=smoothstep(.12,.95,mist);
   if(inky){
    float w1=smoothstep(.1,.76,tone),hat=0.;
    if(tone>.12&&(black<1.||mat==3.)){hat=strokes(su,mpp,mix(7.4,3.1,w1)*D,mix(.07,.3,w1),floor(rs*8.)+n.x*3.,mix(.52,.12,w1))*smoothstep(.12,.2,tone);
     if(tone>.52){vec2 cr=top||under?vec2(su.y,su.x):vec2(su.y+su.x*.35,su.x);hat=max(hat,strokes(cr,mpp,5.2*D,.2,3.+floor(rs*5.),.34)*smoothstep(.52,.62,tone));}}
    ink=max(hat*(1.-black),black);
    ink=max(ink,max(line,seam*.92)*(1.-black));ink=max(ink,hole*(1.-black*.99));
    if(far>0.){float o=0.;
#ifdef RUNS
     o=1.-RUN;if(o>0.)
#endif
     o=strokes(vec2(P.x+P.z*.7,P.y),mpp,3.2*D,mix(.34,.02,far*far),2.,.2);
#ifdef RUNS
     o*=1.-RUN;
#endif
     ink=mix(ink,ink*(1.-far)+far*o,far*.85);}
#ifdef RUNS
    ink=mix(ink,line*(1.-FADE*far)*.8,RUN);
#endif
    if(mat==3.)ink=max(line,hat*.55*step(.4,tone));
   }
   if(mat==3.)acc=1.;
   else if(black>0.){
    float scr=0.;if(mat!=6.){   /* a hole is black: nothing is scratched into it */
     scr=strokes(su,mpp,mix(10.,6.,rs)*D,.12*SCRATCH,11.+floor(rs*9.),.5);
     if((mat==1.||mat==4.)&&fract(id*6.3)>.62)scr=max(scr,strokes(su.yx*vec2(1.,.6),mpp,15.*D,.1*SCRATCH,5.+floor(rs*5.),.66));}
    white=black*max(max(scr*(1.-far*.6),line*step(.24,fract(id*5.1))),seam*step(.72,fract(id*2.3))*.9);
    white=max(white,hole*black*step(.5,fract(id*8.1)));white*=1.-far;
   }
  }else if(mat>8.5&&mat<9.5){
   white=1.;
#ifdef RUNS
   ink=line*(1.-FADE*smoothstep(.12,.95,mist))*.8*RUN;white=1.-RUN;
#endif
  }else acc=1.;
  }
 }else ink=line*(1.-mist);
#ifdef BENT
 if(bd.z>0.){acc=max(acc,bd.z);ink*=1.-bd.z;white*=1.-bd.z;}
#endif
 ink*=cut;white*=cut;acc*=smoothstep(.2,.5,keep);
#ifndef RUNS
 const float RUN=0.;
#endif
 float ground,bare=0.;vec3 col;
#ifndef NIGHTLY
 /* by day: black on paper, white over black */
 col=PAPER;vec3 over=PAPER;
#ifdef WASHED
 ground=sky?1.:mix(.8,1.,RUN);
#else
 bare=sky?1.:max(RUN,smoothstep(.1,.95,mist))*mix(.8,1.,RUN)*max(RUN,smoothstep(.2,.9,mist));ground=.62*bare*(sky?1.:1.-ink);
#endif
#ifdef LEFT
 {float gouache=LEAVE*(1.-RUN);if(gouache>0.)over=vec3(.95,.94,.92);
  if(gouache>0.&&!sky){float s=1.-.2*(1.-.7*RUN)*smoothstep(.0,.5,.5-lit)*(1.-mist),k=smoothstep(.3,.62,lit+(texelFetch(NOISE,ivec2(p),0).a-.5)*.3)*gouache*cut*(1.-smoothstep(.2,.8,mist));col=mix(PAPER*s,vec3(.97,.965,.94),k);ground*=s*(1.-k);bare=(1.-s)*5.;}}
#endif
 col=mix(col,mix(INKC,ACC,RUN*PLAN),ink);ground*=1.-ink;
 float wh=white*(1.-acc);col=mix(col,over,wh);ground*=1.-wh;
 col=mix(col,mix(ACC,INKC,ink),acc);ground*=1.-acc;
#ifdef WASHED
 col+=(n1(p/D*.8)-.5)*.05*(1.-ink);
#endif
#else
 /* by night the same hand scratches light out of a black sheet */
 float l=max(line,0.)*cut*(sky?1.-mist:mix(1.,.25,smoothstep(.2,1.,mist))),glow=0.;
 if(!sky&&!blank&&mat!=6.){vec3 lv=LAMP-P;float ld=length(lv),lam=max(0.,dot(n,lv/ld)*.6+.4)/(1.+ld*ld*.0016);
  vec2 su=abs(n.y)>.6?P.xz:abs(n.x)>abs(n.z)?vec2(P.z,P.y):vec2(P.x,P.y);float t=clamp(lam*1.25*(1.-dark*.35),0.,.95)*(1.-smoothstep(.3,1.,mist));
  if(t>.04)glow=strokes(su,z*PX,mix(9.,3.4,t)*D,mix(.03,.3,t),floor(g.a*8.),mix(.6,.15,t))*smoothstep(.04,.2,t);glow=max(glow,smoothstep(.72,.9,t));glow*=cut*(1.-RUN);}
 float nw=clamp(max(l*mix(.35,1.,h1(floor(sp/D/60.)+g.a)),max(glow,white*.5))*(1.-.3*RUN),0.,1.);
 col=mix(NPAPER,mix(NINK,NACC,RUN*PLAN),nw);ground=(WASH>0.?.3:sky?GREY*.5:0.)*(.22-nw);
 /* the light that comes down: rays in the air where nothing stands before them, and where they fall, the drawing as by day */
 if(BEAM.w>0.){
  float k=rays(p,sky?1e6:z,BEAM.w*mix(.36,1.,cut)*(1.-.8*RUN))*(1.-acc);col=mix(col,NLIT,k);ground*=1.-k;   /* in front of the dark round the words, only fainter */
  if(fall>.1&&!blank){float a=fall*min(1.,lit*2.4),g2=fb(sp/D*.06),sk=strokes(abs(n.y)>.6?P.xz:abs(n.x)>abs(n.z)?P.zy:P.xy,z*PX,3.6*D,.3,2.,.2);
   a=smoothstep(.26,.42,a+(g2-.5)*.16-sk*.3*(1.-smoothstep(.55,.95,a)))*cut*BEAM.w*(1.-smoothstep(.35,.95,mist)*.7)*(1.-RUN)*(1.-acc);
   col=mix(col,mix(NLIT*(.92+.16*g2),NPAPER,ink*(1.-white)),a);ground*=1.-a;}}
 col=mix(col,mix(NACC,NPAPER,line*.5),acc);ground=(ground*(1.-acc)+.42)*1.8;
#endif
 O=vec4(col,ground);
 float s=floor((1.-nd)*65535.+.5),s1=floor(s/256.);C=vec4(s1/255.,(s-s1*256.)/255.,cut,((pin?float(STAYS):SLOT)+16.*floor(bare*15.+.5))/255.);
}`;
  /* what belongs to the page itself. Its noise, made once for a size: how ragged the edge of the drawing is round the words, how the
     ground is grained, where the eye turns first, where the gouache is thin; and whose turn it is to be inked (0 to 6), how dark the
     void is, and how far a point is from the middle of its dot */
  const NOISES = `layout(location=1) out vec4 F;
void main(){vec2 p=gl_FragCoord.xy,sp=vec2(p.x,R.y-p.y),wq=sp/D,uv=p/R;
 float rag=(fb(sp/D*.021)-.47)*74.+(n1(sp/D*vec2(.35,.045))-.5)*26.,v=length((uv-vec2(.5,.52))*vec2(R.x/R.y,1.)*vec2(.72,1.));
#ifdef WASHED
 float gr=fb(sp/D*vec2(.011,.013))*.5+n1(sp/D*.55)*.22+h1(floor(sp/D/1.2))*.2;
#else
 float gr=fb(p/R*vec2(4.,2.4));
#endif
 O=vec4((rag+48.)/96.,gr,fb(sp/D*.02),fb(sp/D*.05));vec2 q=mat2(.7071,.7071,-.7071,.7071)*sp/(2.9*D);
 F=vec4(floor(h1(floor((wq+(vec2(n1(wq*.013),n1(wq*.013+77.))-.5)*170.)/88.)+5.)*7.)/255.,
  (mix(.86,.05,smoothstep(.02,.5,uv.y))+.22*smoothstep(.5,.95,v))*(.8+.4*gr)/1.3,length(fract(q)-.5)+(h1(floor(q))-.5)*.05+.025,1.);}`;
  /* the points whose turn is the PARTth, and no others */
  const MASK = `uniform sampler2D PH;uniform float BANDS,PART;
void main(){vec2 p=gl_FragCoord.xy+OFF;if(floor(texelFetch(PH,ivec2(p),0).r*255.+.5)+7.*floor(gl_FragCoord.y/RS.y*BANDS)!=PART)discard;}`;
  /* the ground: .r the void behind everything, a screen of dots, thicker toward the edges and the bottom, none round the middle (or a
     wash); .g how much of the drawing the words leave. The papers of the section before (ZO: from which on, up to which) and those
     of the next add up: where both lie there is paper all the while. .b how much the tone of the ink gives way to them: while
     a paper comes or goes what lies under it stays as black as it was, and only fades; a black that had to turn into hatching for it
     would do so at once, with the next sheet */
  const GROUND = `uniform sampler2D NOISE,PH;uniform ivec2 ZO;
void main(){vec2 p=gl_FragCoord.xy+OFF,sp=vec2(p.x,R.y-p.y),uv=p/R;vec4 no=texelFetch(NOISE,ivec2(p),0);
 float keep=1.,went=1.,full=1.,rag=no.r*96.-48.;
 for(int i=0;i<${ROOM};i++){if(i>=ZN)break;vec4 z=Z[i];vec2 h=abs(z.zw),q=abs(sp-z.xy)-h;if(z.z>0.&&max(q.x,q.y)>110.*D)continue;float d=z.z<0.?(length((sp-z.xy)/h)-1.)*min(h.x,h.y):length(max(q,0.))+min(max(q.x,q.y),0.),s=min(1.,(h.x+h.y)/D/120.),tear=rag,e=h.y-abs(sp.y-z.y);
  /* what is scrolled takes its torn edge with it, above and below: at its sides it only goes past */
  if(z.z>0.&&h.y>120.*D&&e<52.*D)tear=mix(texelFetch(NOISE,ivec2(p.x,R.y-1.-clamp(e+(sp.y>z.y?330.:170.)*D,0.,R.y-1.)),0).r*96.-48.,rag,smoothstep(8.,52.,e/D));
  float a=smoothstep(-6.*s,58.*s,d/D+tear*s),k=ZK[i];full=min(full,mix(1.,a,k*mix(smoothstep(.0,.45,a),1.,smoothstep(.85,1.,k))));
  a=mix(1.,a,k);if(i>=ZO.x&&i<ZO.y)went=min(went,a);else keep=min(keep,a);}
 if(ZO.y>ZO.x)keep=max(0.,keep+went-1.);
#ifdef WASHED
 float dots=clamp(WASH*(.12+.62*smoothstep(-.1,1.15,uv.x*.72+(1.-uv.y)*.4)+(no.g-.46)*.5),0.,1.)*mix(.3,1.,keep);
#else
 vec4 ph=texelFetch(PH,ivec2(p),0);float dots=clamp(GREY*ph.g*1.3,0.,1.)*mix(.3,1.,keep),w2=.36/D;
 dots=mix(dots<.03?0.:1.-smoothstep(-w2,w2,ph.b-.025-sqrt(dots*.5)*.8),dots,.35);
#endif
 O=vec4(dots,keep,full,1.);}`;

  /* A held drawing on the page. With WARP it is seen from another place than it was drawn from: what stands at q now is looked for in
     the drawing along the line on which it can be, from the nearest there is thereabouts (NEARBY) to the farthest, and the first thing
     that is as far off as it would have to be there is it. What was hidden when the drawing was made is filled with what lies beside
     it. The parts of a drawing are of different ages: each of its points says from which camera it was drawn, and NOW[..] is this view
     into that one's. What stays on the page (STAYS) is where it was, and stands before what is looked for behind it */
  const FIND = `uniform sampler2D PIC;uniform highp sampler2D DEP,NEARBY;uniform mat4 NOW[SLOTS];uniform float KEEN;
float deep(vec2 a){return (a.x*65280.+a.y*255.)/65535.;}
vec2 on(vec4 u,vec4 v,float s){vec4 q=u+v*s;return (q.xy/q.w*.5+.5)*RS;}
vec4 held(vec2 x){return texelFetch(DEP,ivec2(clamp(x,vec2(0.),RS-1.)),0);}
#ifdef SWIFT
/* for a picture of the way that is known for each small square of the page (SHIFT) */
vec2 find(vec2 q){vec2 o=textureLod(NEARBY,q/(8.*vec2(textureSize(NEARBY,0))),0.).rg;
#ifdef FINE
 return q+o;}
#else
 return q+o*255.-127.;}
#endif
#elif defined(WARP)
vec2 find(vec2 q){
#ifdef MANY
 int k=int(held(q).a*255.+.5)&15;
#ifdef PINS
 if(k==STAYS)return q;
#endif
 mat4 N=NOW[k];
#else
 mat4 N=NOW[0];
#endif
 vec4 u=N*vec4(q/RS*2.-1.,1.,1.),v=-2.*N[2],m=texelFetch(NEARBY,ivec2(q)>>4,0);float s1=deep(m.rg)*1.01+2e-5,s0=max(0.,deep(m.ba)*.99-2e-5);
 vec2 a=on(u,v,s1),b=on(u,v,s0);float l=length(b-a);if(l<.6)return on(u,v,(s0+s1)*.5);
 float n=min(ceil(l),14.),ds=(s1-s0)/n,wide=ds*.6+2e-5;vec2 last=a;
 for(int i=0;i<15;i++){float s=s1-ds*float(i);if(float(i)>n)break;vec4 w=u+v*s;vec2 x=(w.xy/w.w*.5+.5)*RS;
  vec4 h=held(x);
#ifdef PINS
  if((int(h.a*255.+.5)&15)==STAYS)continue;
#endif
  float t=deep(h.rg),d=t-(.5-.5*w.z/w.w);
  if(d>-wide){if(d<wide){float k=1.-2.*t;return on(u,v,clamp((k*u.w-u.z)/(v.z-k*v.w),0.,1.));}}else last=x;}
 return clamp(2.*last-b,vec2(.5),RS-.5);}
#endif
#ifdef WARP
/* beyond an edge the sheet is mirrored: the last of it, drawn out, would be a comb */
vec2 inside(vec2 x){return clamp(RS-abs(RS-abs(x)),vec2(.5),RS-.5);}
/* between four points: at rest it is one of them, and while something moves it is so most of the way, so that a line stays as sharp as it was drawn */
vec4 seen(sampler2D S,vec2 x){vec2 i=floor(x-.5),f=clamp((x-i-1.)*KEEN+.5,0.,1.);return textureLod(S,(i+.5+f)/RS,0.);}
#endif
`;
  /* How far from each small square of the page that lies in a picture of the way which is seen there now. What stands there is moved as far as its
     distance says, and where it came from the same is asked again. Of two things close together the nearer one counts: its outline is what
     one follows with the eye. What stays on the page is as near as can be, and is not moved */
  const SHIFT = `uniform highp sampler2D NEARBY;uniform mat4 NOW;
void main(){vec2 q=gl_FragCoord.xy*8.,x=q;
 for(int i=0;i<3;i++){vec4 t=texelFetch(NEARBY,ivec2(clamp(x,vec2(0.),R-1.))>>3,0);
#ifdef PINS
  if(t.r+t.g>1.999)break;
#endif
  vec4 w=NOW*vec4(x/R*2.-1.,1.-2.*(t.r*65280.+t.g*255.)/65535.,1.);if(w.w>0.)x+=q-(w.xy/w.w*.5+.5)*R;}
#ifdef FINE
 O=vec4(x-q,0.,1.);}
#else
 O=vec4((x-q+127.)/255.,0.,1.);}
#endif`;
  /* what is seen through the φ's two counters: 1 where they are open by now */
  const THROUGH = `${cfg.through || 'float through(vec2 p){float g=fb(p/D*.045+3.)*.75+h1(floor(p/D/1.5))*.12;return smoothstep(.0,.05,textureLod(HM,(p-HB.xy)/HB.zw,0.).r*WK*1.35-g*1.02);}'}
void only(vec2 p){vec2 h=(p-HB.xy)/HB.zw;if(any(lessThan(h,vec2(0.)))||any(greaterThan(h,vec2(1.)))||textureLod(HM,h,0.).r<.5||through(p)<.5)discard;}
`;
  /* The sheet: the ink, the ground under it, and the grain, which is another in each drawing. PIC is the drawing by day, NGT that by
     night; while the eye turns both are there. PAST: the words stand elsewhere than when it was inked, and the ink is taken away from
     where they are now */
  const SHOW = `uniform sampler2D NGT,PAGE,NOISE;uniform float PAST;
void main(){vec2 p=gl_FragCoord.xy,q=p-OFF;
#ifdef SWIFT
 ivec2 iq=ivec2(p);
#else
 ivec2 iq=ivec2(q);
#endif
#ifdef HOLE
 only(vec2(p.x,R.y-p.y));
#endif
#ifdef WARP
 vec2 x=inside(find(q));
#endif
 vec4 pg=texelFetch(PAGE,iq,0);float grain=h1(p+floor(T*40.))-.5,turn=NIGHT,left=1.,bare=1.;vec3 col=vec3(0.);
 if(NIGHT>0.&&NIGHT<1.)turn=smoothstep(.42,.58,NIGHT*1.3+(texelFetch(NOISE,ivec2(p),0).b-.5)*.6-.15);
#ifdef WARP
#define AT(S) seen(S,x)
#else
 vec2 x=q;
#define AT(S) texelFetch(S,iq,0)
#endif
#ifdef SWIFT
 left=smoothstep(.0,.55,pg.g);
#else
 if(PAST>.5){vec4 h=held(x);left=clamp(smoothstep(.0,.55,pg.g)/max(h.b,.004),0.,1.);bare=floor(h.a*255./16.+.01)/15.;}
#endif
 if(turn<1.){vec4 c=AT(PIC);
#ifdef LEFT
#ifdef SWIFT
  bare=(1.-clamp(c.a,.94,1.))*5.;
#endif
  vec3 blank=(PAPER+(PAPER2-PAPER)*pg.r*.8)*(1.-.2*bare);
#else
  vec3 blank=PAPER+(PAPER2-PAPER)*pg.r*.62*bare;
#endif
  col=mix(blank,c.rgb+(PAPER2-PAPER)*(pg.r*c.a),left)+grain*(WASH>0.?.075:.035);}
 if(turn>0.){vec4 c=AT(NGT);col=mix(col,mix(NPAPER,c.rgb+(NINK-NPAPER)*(pg.r*(c.a/1.8-.42)),left)+grain*.03,turn);}
#ifdef LAYS
 col=lay(vec2(p.x,R.y-p.y),vec4(col,1.),lin(1.-deep(held(x).rg)));
#endif
 O=vec4(col,1.);}`;
  /* The same for a hand of the world's own. What goes with the page and not with the camera (cfg.slide) is where it has gone since, SLIP
     from where it was drawn, and what it has left is filled from beside it */
  const LAID = own ? '' : 'vec2 FROM;uniform vec2 SLIP;\n' + (cfg.lay || 'vec3 lay(vec2 p,vec4 c,float z){return c.rgb;}') + `
void main(){vec2 q=gl_FragCoord.xy-OFF,x=q;
#ifdef HOLE
 only(vec2(gl_FragCoord.x,R.y-gl_FragCoord.y));
#endif
#ifdef SLID
 if(held(q+SLIP).a>0.)x+=SLIP;else{
#endif
#ifdef WARP
 x=inside(find(q));
#endif
#ifdef SLID
 if(held(x).a>0.)for(int i=1;i<7;i++){vec2 y=x+SLIP*float(i)*.18;if(held(y).a==0.){x=y;break;}}}
#endif
#ifdef WARP
 vec4 c=seen(PIC,x);
#else
 vec4 c=texelFetch(PIC,ivec2(clamp(x,vec2(0.),RS-1.)),0);
#endif
 FROM=x;O=vec4(lay(vec2(gl_FragCoord.x,R.y-gl_FragCoord.y),c,lin(1.-deep(held(x).rg))),1.);}`;
  /* how far off a point of its drawing is: as far as the nearest of what stands there, for an outline goes with what it goes round; and
     whether that goes with the page */
  const CARRY = `void main(){vec2 p=gl_FragCoord.xy+OFF;float d=2.,m=0.;for(int i=0;i<5;i++){vec2 o=i<1?vec2(0.):i<3?vec2(i==1?-1.5:1.5,0.):vec2(0.,i==3?-1.5:1.5);ivec2 q=ivec2(clamp(p+o*D,vec2(0.),R-1.));float e=texelFetch(GZ,q,0).r;if(e<d){d=e;
#ifdef SLID
  m=texelFetch(G0,q,0).b;
#endif
 }}
 float s=floor((1.-d)*65535.+.5),h=floor(s/256.);O=vec4(h/255.,(s-h*256.)/255.,1.,m*255.>127.5?1./255.:0.);}`;
  /* the nearest and the farthest of each sixteen points of a drawing, each way, in three steps: by four, by four, and with those round them */
  const LEAST = `uniform highp sampler2D FROM;uniform ivec4 K;
float deep(vec2 a){return (a.x*65280.+a.y*255.)/65535.;}vec2 two(float s){float x=floor(s*65535.+.5),h=floor(x/256.);return vec2(h,x-h*256.)/255.;}
void main(){ivec2 c=ivec2(gl_FragCoord.xy)*K.x+K.y,m=textureSize(FROM,0)-1;float a=0.,b=1.;
 for(int j=0;j<4;j++)for(int i=0;i<4;i++){if(i>=K.z||j>=K.z)continue;vec4 t=texelFetch(FROM,clamp(c+ivec2(i,j),ivec2(0),m),0);a=max(a,deep(t.rg));b=min(b,deep(K.w>0?t.rg:t.ba));}
 O=vec4(two(a),two(b));}`;

  /* the tremble for it, as an offset, made for each fourth point of the page when it changes */
  const SWAY = `void main(){vec2 p=gl_FragCoord.xy*4.-1.5;O=vec4(wobble(p,vec2(p.x,R.y-p.y)/D)/(4.*D)+.5,0.,1.);}`;
  /* On the way from one place to another: only the lines that run along that way, for a sheet that is shown for a moment. It is what INK is
     when RUN is 1 and nothing else, with half as many looks: most points of a page have no line near them, and that is found out first.
     Distances are compared as they are kept, by their logarithm. SEES: where on the page a point of it will be a little later */
  const GO = `layout(location=1) out vec4 C;uniform highp sampler2D KEY;uniform sampler2D SWAY;uniform mat4 SEES;
float far(vec4 g){return (g.r*65280.+g.g*255.)/65534.;}
bool other(vec4 a,vec4 g,float z){return a.a*255.<95.5&&(abs(a.b-g.b)>.002||abs(far(a)-z)>.0016);}
/* the mark of what stays on the page */
#define PIN(q) (fract(q.a*255./32.+.25)>.5)
vec2 way(vec2 c,float z){vec4 q=SEES*vec4(c/R*2.-1.,(NF.y+NF.x-2.*NF.y*exp2(-12.*z))/(NF.y-NF.x),1.);vec2 f=(q.xy/q.w*.5+.5)*R-c;return dot(f,f)>1e-6?normalize(f):vec2(0.,1.);}
void main(){vec2 p=gl_FragCoord.xy+OFF,c=p+(textureLod(SWAY,p/R,0.).rg-.5)*4.*D;vec4 g=texelFetch(KEY,lim(c),0);bool sky=g.r+g.g>1.999,pin=PIN(g);float z=far(g),near=z,line=0.,mist=0.;
 if(texelFetch(PAGE,ivec2(clamp(p,vec2(0.),R-1.)),0).g>0.){
  float r=max(sky?1.:clamp(WEIGHT*exp2(-.42*(log2(NF.x)+12.*z)),.42,2.5)*D*WEIGHT/7.,.75),e=0.,al=0.,ac=0.;vec4 n;
  vec4 a0=texelFetch(KEY,lim(c+RING[0]*r),0),a1=texelFetch(KEY,lim(c+RING[2]*r),0),a2=texelFetch(KEY,lim(c+RING[4]*r),0),a3=texelFetch(KEY,lim(c+RING[6]*r),0);
  n=vec4(far(a0),far(a1),far(a2),far(a3));near=min(z,min(min(n.x,n.y),min(n.z,n.w)));
#ifdef PINS
  pin=pin||PIN(a0)||PIN(a1)||PIN(a2)||PIN(a3);
#endif
  if(other(a0,g,z))e+=1.;if(other(a1,g,z))e+=1.;if(other(a2,g,z))e+=1.;if(other(a3,g,z))e+=1.;
  vec2 f=way(c,near),s=vec2(-f.y,f.x)*r;a0=texelFetch(KEY,lim(c+s*1.7),0);a1=texelFetch(KEY,lim(c-s*1.7),0);
  near=min(near,min(far(a0),far(a1)));if(other(a0,g,z))al+=1.;if(other(a1,g,z))al+=1.;
  if(e+al>0.){
   for(int i=1;i<8;i+=2)if(other(texelFetch(KEY,lim(c+RING[i]*r),0),g,z))e+=1.;
   for(int i=0;i<2;i++)if(other(texelFetch(KEY,lim(c+(i==0?s:-s)),0),g,z))al+=1.;
   for(int i=0;i<4;i++)if(other(texelFetch(KEY,lim(c+f*D*((i&1)==0?1.:-1.)*(i<2?4.:9.)),0),g,z))ac+=1.;
   e=smoothstep(.6,3.6,e);e=max(smoothstep(.4,2.2,al)*(1.-smoothstep(.5,1.5,ac)),e*TRACE);
   mist=1.-exp(-exp2(HAZE*(log2(NF.x/FAR)+12.*(sky?near:z))));line=e*(1.-smoothstep(.55,.98,mist)*.75);}}
 float kind=floor((g.a*255.+.5)/32.),acc=kind==1.||kind==2.||kind==4.?1.:0.;
#ifdef NIGHTLY
 float w=line==0.?0.:line*(sky?1.-mist:mix(1.,.25,smoothstep(.2,1.,mist)))*mix(.35,1.,h1(floor(vec2(p.x,R.y-p.y)/D/60.)+g.b))*.7;
 vec3 col=mix(NPAPER,mix(NINK,NACC,PLAN),w);float ground=(WASH>0.?.3:sky?GREY*.5:0.)*(.22-w);
 if(BEAM.w>0.){float k=rays(p,sky?1e6:NF.x*exp2(12.*z),.2*BEAM.w);col=mix(col,NLIT,k);ground*=1.-k;}
 O=vec4(mix(col,mix(NACC,NPAPER,line*.5),acc),(ground*(1.-acc)+.42)*1.8);
#else
 float ink=line==0.?0.:sky?line*(1.-mist):kind==1.?line:kind==2.||kind==4.?0.:line*(1.-FADE*smoothstep(.12,.95,mist))*.8;
 float shade=1.;
#ifdef LEFT
 shade-=.06*LEAVE*mod(floor(g.a*255.+.5),32.)/31.;
#endif
 O=vec4(mix(mix(PAPER*shade,mix(INKC,ACC,PLAN),ink),mix(ACC,INKC,ink),acc),(1.-ink)*(1.-acc)*shade);
#ifdef WASHED
 O.rgb+=(n1(p/D*.8)-.5)*.05*(1.-ink);
#else
 O.a*=sky?.62:.62*(1.-ink);
#endif
#endif
 float d=floor(max(0.,exp2(-12.*near)-NF.x/NF.y)/(1.-NF.x/NF.y)*65535.+.5);
#ifdef PINS
 if(pin)d=65535.;
#endif
 float h=floor(d/256.);C=vec4(h/255.,(d-h*256.)/255.,0.,1.);}`;

  /* the cameras that a sheet remembers: its parts take turns, so that no more than nine or ten of them are of use at once. There is one more
     for what does not move with any of them */
  const SLOTS = 15, VERSION = '#version 300 es\n', VS = VERSION + 'layout(location=0) in vec2 p;uniform float DEPTH;invariant gl_Position;void main(){gl_Position=vec4(p,DEPTH*2.-1.,1.);}';
  const LOOK = cfg.look, WORLD = [LOOK.wash ? 'WASHED' : '', LOOK.gouache ? 'LEFT' : '', cfg.slide ? 'SLID' : '', cfg.pins && own ? 'PINS' : '', 'SLOTS ' + (SLOTS + 1), 'STAYS ' + SLOTS], KINDS = ['box', 'cyl', 'rod'].concat(OWN);
  const left = (s) => (LOOK.gouache ? s.replace('\n', '\n#define LEFT\n') : s), text = (defs, ...parts) => VERSION + WORLD.concat(defs).filter(Boolean).map((d) => '#define ' + d + '\n').join('') + HEAD + parts.join('\n');
  /* each program is asked for once, by its name, and is made beside the page; one that is used before it is there is waited for */
  const made = {}, ask = (name, ...a) => made[name] || (made[name] = G.prog(...a));
  /* is it there? What can do without it for a moment asks first */
  const up = new Set(), stands = (...l) => l.every((q) => up.has(q) || (q.there && !!up.add(q)));
  const lays = own && !!cfg.lay, bent = (name) => !!cfg.bend && (!cfg.bent || cfg.bent.includes(name));
  const P = {
    what: () => ask('what', VS_G, FS_G), whatOwn: () => ask('whatOwn', VS_G.replace('vN=m*s;', 'vN=rot(q,n/b.xyz);'), FS_G), dark: () => ask('dark', VS_D, FS_D), key: () => ask('key', left(VS_K), left(FS_K)),
    ink: (eye, runs, bend) => ask('ink' + eye + runs + bend, VS, text([eye ? 'NIGHTLY' : '', runs ? 'RUNS' : '', bend ? 'BENT' : ''], bend ? cfg.bend : '', TREMBLE, INK)),
    hand: () => ask('hand', V.VS, text([], cfg.bend || '', cfg.hand)),
    noises: () => ask('noises', V.VS, text([], NOISES)), mask: () => ask('mask', VS, text([], MASK)), ground: () => ask('ground', V.VS, text([], GROUND)), least: () => ask('least', V.VS, text([], LEAST)), carry: () => ask('carry', V.VS, text([], CARRY)),
    /* warp: 0 a drawing as it is, 1 seen from elsewhere than from its one camera, 2 than from its several, 3 a picture of the way */
    show: (warp, hole) => ask('show' + warp + hole, V.VS, text([warp ? 'WARP' : '', warp === 2 ? 'MANY' : warp === 3 ? 'SWIFT' : '', FLOATS ? 'FINE' : '', hole ? 'HOLE' : '', lays && !hole ? 'LAYS' : ''], hole ? THROUGH : '', FIND, lays && !hole ? cfg.lay : '', own ? SHOW : LAID)),
    sway: () => ask('sway', V.VS, text([], TREMBLE, SWAY)), go: (eye) => ask('go' + eye, V.VS, text([eye ? 'NIGHTLY' : ''], TREMBLE, GO)), shift: () => ask('shift', V.VS, text([FLOATS ? 'FINE' : ''], SHIFT)),
    part: () => ask('part', V.VS, text([], 'uniform sampler2D WAS;uniform float K,FROMX;\nvec4 was(vec2 p){return vec4(textureLod(WAS,vec2(p.x,R.y-p.y)/R,0.).rgb,1.);}', cfg.part, 'void main(){O=part(vec2(gl_FragCoord.x,R.y-gl_FragCoord.y),K);}')),
    post: () => ask('post', V.VS, VERSION + 'precision highp float;out vec4 O;uniform sampler2D PIC;uniform vec2 R;uniform float D,T,NIGHT;\n' + HEAD.slice(HEAD.indexOf('float h1('), HEAD.indexOf('vec3 oct(')) + cfg.post + '\nvoid main(){vec2 p=vec2(gl_FragCoord.x,R.y-gl_FragCoord.y);O=vec4(post(p),1.);}'),
  };

  /* ---------- sets: built before they are looked at, each with its own shadows ---------- */
  /* the corners that two triangles share are kept, and turned, once */
  const shape = {};
  for (const k of KINDS.concat('band')) {
    const m = mesh[k], known = new Map(), v = [], l = []; for (let i = 0; i < m.length; i += 9) { const q = m.slice(i, i + 9), n = q.map((x) => Math.round(x * 1e6) + 0).join(); let j = known.get(n); if (j === undefined) { known.set(n, (j = v.length / 9)); v.push(...q); } l.push(j); }
    shape[k] = { v: gl.createBuffer(), i: gl.createBuffer(), n: l.length }; gl.bindBuffer(gl.ARRAY_BUFFER, shape[k].v); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(v), gl.STATIC_DRAW); gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, shape[k].i); gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, new Uint16Array(l), gl.STATIC_DRAW); yield;
  }
  const sets = {}, rising = {}, NONE = new Float32Array(0), RUNG = 64;   /* RUNG: so many pieces, in the order in which they were put, are looked at or left out together */
  let wide = S.w > S.h * 0.95, fitW = 0, fitH = 0;
  const fits = (n) => !!(cfg.fit && cfg.fit.includes(n)), keyOf = (n) => n + (fits(n) ? ':' + fitW + 'x' + fitH : wide ? '' : ':tall');
  function dropSet(key) { const s = sets[key]; if (!s) return; s.parts.concat(s.moving || []).forEach((p) => { gl.deleteBuffer(p.ib); p.va.forEach((q) => gl.deleteVertexArray(q.va)); }); s.lamps.forEach((l) => { gl.deleteTexture(l.t); gl.deleteFramebuffer(l.f); }); delete sets[key]; }
  function part(k, d, use) {
    const ib = gl.createBuffer(), p = { k, ib, d, n: d.length / 12, own: OWN.includes(k), hull: null, on: [], va: [] }; gl.bindBuffer(gl.ARRAY_BUFFER, ib); gl.bufferData(gl.ARRAY_BUFFER, d, use);
    for (const s of k === 'rod' ? [k, 'band'] : [k]) {   /* a thin tube is a band on a journey */
      const q = { va: gl.createVertexArray(), n: shape[s].n, at: -1 }; p.va.push(q); gl.bindVertexArray(q.va);
      gl.bindBuffer(gl.ARRAY_BUFFER, shape[s].v); [[0, 3, 0], [1, 3, 12], [2, 3, 24]].forEach(([l, n, o]) => { gl.enableVertexAttribArray(l); gl.vertexAttribPointer(l, n, gl.FLOAT, false, 36, o); }); gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, shape[s].i);
      [3, 4, 5].forEach((l) => { gl.enableVertexAttribArray(l); gl.vertexAttribDivisor(l, 1); }); begin(p, q, 0);
    }
    gl.bindVertexArray(null); return p;
  }
  /* the pieces from the i-th on */
  function begin(p, q, i) { if (q.at === i) return; q.at = i; gl.bindBuffer(gl.ARRAY_BUFFER, p.ib); for (let l = 0; l < 3; l++) gl.vertexAttribPointer(3 + l, 4, gl.FLOAT, false, 48, i * 48 + l * 16); }
  function refill(p, d) { p.d = d; p.n = d.length / 12; if (p.n) { gl.bindBuffer(gl.ARRAY_BUFFER, p.ib); gl.bufferData(gl.ARRAY_BUFFER, d, gl.DYNAMIC_DRAW); } }
  /* the box, along the axes of the place, round a piece: half its size each way */
  const HALF = [0, 0, 0];
  function girth(d, o) {
    const x = d[o + 8], y = d[o + 9], z = d[o + 10], w = d[o + 11], a = Math.abs(d[o + 4]) / 2, b = Math.abs(d[o + 5]) / 2, c = Math.abs(d[o + 6]) / 2;
    HALF[0] = Math.abs(1 - 2 * (y * y + z * z)) * a + Math.abs(2 * (x * y - w * z)) * b + Math.abs(2 * (x * z + w * y)) * c;
    HALF[1] = Math.abs(2 * (x * y + w * z)) * a + Math.abs(1 - 2 * (x * x + z * z)) * b + Math.abs(2 * (y * z - w * x)) * c;
    HALF[2] = Math.abs(2 * (x * z - w * y)) * a + Math.abs(2 * (y * z + w * x)) * b + Math.abs(1 - 2 * (x * x + y * y)) * c; return HALF;
  }
  function* hulls(p) {
    const h = p.hull = new Float32Array(Math.ceil(p.n / RUNG) * 6), half = p.half = new Float32Array(p.n * 3); for (let i = 0; i < h.length; i++) h[i] = i % 6 < 3 ? 1e9 : -1e9;
    for (let i = 0; i < p.n; i++) { const e = girth(p.d, i * 12), o = Math.floor(i / RUNG) * 6; half.set(e, i * 3); for (let k = 0; k < 3; k++) { const c = p.d[i * 12 + k]; h[o + k] = Math.min(h[o + k], c - e[k]); h[o + 3 + k] = Math.max(h[o + 3 + k], c + e[k]); } if (i % 512 === 511) yield; }
  }
  function* rise(name, key) {
    if (fits(name)) Object.keys(sets).forEach((k) => { if (k.split(':')[0] === name) dropSet(k); });
    const fn = cfg.sets[name] || cfg.sets.home, b = Builder(cfg.seed + name.length * 37 + name.charCodeAt(0)); let info = fn(b, wide); if (info && info.next) info = yield* info; info = info || {}; yield;
    const s = { name, key, parts: [], sun: info.sun || cfg.sun, bounds: info.bounds || { c: [0, 0, 0], r: 120 }, follow: info.follow, far: info.far || cfg.far, lamp: info.lamp || [0, 0, 0], grey: info.grey, haze: info.haze || cfg.haze || 1.6, live: info.live, cast: info.cast || 0, lean: info.lean === undefined ? 1 : info.lean, n: 0, mats: new Set() };
    for (const k of KINDS) if (b.out[k].length) { const q = part(k, new Float32Array(b.out[k]), gl.STATIC_DRAW); yield; yield* hulls(q); for (let i = 7; i < q.d.length; i += 12) s.mats.add(q.d[i]); s.parts.push(q); s.n += q.n; yield; }
    s.moving = s.live ? KINDS.map((k) => part(k, NONE, gl.DYNAMIC_DRAW)) : [];
    /* the light does not move, so its shadows are drawn once */
    s.sharp = (name === 'home' && !S.phone) || info.sharp; s.lamps = [lampOf(s)]; light(s, s.lamps[0], s.bounds.c); return (sets[key] = s);
  }
  function lampOf(s) {
    aside(); const N = s.sharp ? 2048 : 1024, t = G.tex(N, N, { internal: gl.DEPTH_COMPONENT24, format: gl.DEPTH_COMPONENT, type: gl.UNSIGNED_INT }), f = gl.createFramebuffer(); gl.bindTexture(gl.TEXTURE_2D, t); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_COMPARE_MODE, gl.COMPARE_REF_TO_TEXTURE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_COMPARE_FUNC, gl.LEQUAL);
    gl.bindFramebuffer(gl.FRAMEBUFFER, f); gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.DEPTH_ATTACHMENT, gl.TEXTURE_2D, t, 0); gl.drawBuffers([gl.NONE]); return { t, f, N, now: norm(s.sun), at: null, svp: null };
  }
  /* a set that is wanted now, and one that will be */
  function build(name) { const key = keyOf(name); if (sets[key]) return sets[key]; const g = rising[key] || rise(name, key); delete rising[key]; let q; do q = g.next(); while (!q.done); return q.value; }
  function* prepare(name) { const key = keyOf(name); while (!sets[key]) { const g = rising[key] || (rising[key] = rise(name, key)), q = g.next(); if (q.done) delete rising[key]; yield q.done ? 0 : q.value; } if (key !== keyOf(name)) dropSet(key); }
  /* is it there? If not, it is on its way from now on, whatever else goes on */
  const coming = {}, there = (name) => { const key = keyOf(name); if (sets[key]) return true; if (!coming[key] && !V.hold) { coming[key] = true; V.work(prepare(name), { now: true }).done.then(() => { delete coming[key]; }); } return V.hold; };
  function light(s, L, c, d) {
    const B = s.bounds; if (d) L.now = d; const eye = c.map((v, i) => v + L.now[i] * B.r * 2); L.at = c; L.svp = mul(ortho(B.r, B.r * 4), lookAt(eye, c, 0));
    gl.bindFramebuffer(gl.FRAMEBUFFER, L.f); gl.disable(gl.SCISSOR_TEST); gl.disable(gl.CULL_FACE); gl.disable(gl.BLEND); gl.viewport(0, 0, L.N, L.N); gl.clearDepth(1); gl.depthMask(true); gl.clear(gl.DEPTH_BUFFER_BIT); gl.enable(gl.DEPTH_TEST); gl.depthFunc(gl.LESS); gl.enable(gl.POLYGON_OFFSET_FILL); gl.polygonOffset(1.5, 2);
    const u = P.dark().use().u; gl.uniformMatrix4fv(u.VP, false, L.svp); gl.uniform4f(u.FROM, ...L.now, 0); pieces(s.parts, L.svp); if (s.cast) pieces(s.moving, L.svp); gl.disable(gl.POLYGON_OFFSET_FILL); gl.disable(gl.DEPTH_TEST);
  }
  /* the six sides of what is seen through m, and whether a box (its least and its greatest corner, from o on in h) is not behind one of them */
  function sides(m, S) { for (let i = 0; i < 6; i++) { const r = i >> 1, g = i & 1 ? -1 : 1; for (let k = 0; k < 4; k++) S[i * 4 + k] = m[k * 4 + 3] + g * m[k * 4 + r]; } return S; }
  function meets(S, h, o) { for (let i = 0; i < 24; i += 4) if (S[i] * h[o + (S[i] > 0 ? 3 : 0)] + S[i + 1] * h[o + (S[i + 1] > 0 ? 4 : 1)] + S[i + 2] * h[o + (S[i + 2] > 0 ? 5 : 2)] + S[i + 3] < 0) return false; return true; }
  /* pieces, all of them or those runs of them that are in the view. `some`: those from the i-th to before the e-th */
  const VIEW = new Float32Array(24), some = (p, thin, i, e) => { const q = p.va[thin && p.va[1] ? 1 : 0]; gl.bindVertexArray(q.va); begin(p, q, i); gl.drawElementsInstanced(gl.TRIANGLES, q.n, gl.UNSIGNED_SHORT, 0, Math.min(p.n, e) - i); };
  function pieces(parts, m, use) {
    sides(m, VIEW);
    for (const p of parts) {
      if (!p.n) continue; if (use) use(p); if (!p.hull) { some(p, false, 0, p.n); continue; }
      for (let i = 0, a = -1, l = Math.ceil(p.n / RUNG); i <= l; i++) { const on = i < l && meets(VIEW, p.hull, i * 6); if (on && a < 0) a = i; if (!on && a >= 0) { some(p, false, a * RUNG, i * RUNG); a = -1; } }
    }
    gl.bindVertexArray(null);
  }
  /* The same for a journey, with a thin tube as a band. Those runs that come near the eye go first, and so most of what stands behind them is never
     painted; in a few classes of nearness, so that what lies side by side still goes together */
  let line = new Int32Array(256);
  function nearest(parts, m, [x, y, z]) {
    let n = 0; sides(m, VIEW);
    parts.forEach((p, k) => {
      if (!p.hull) { if (p.n) some(p, true, 0, p.n); return; } const h = p.hull;
      for (let i = 0, o = 0; o < h.length; i++, o += 6) if (meets(VIEW, h, o)) { const a = Math.max(h[o] - x, 0, x - h[o + 3]), b = Math.max(h[o + 1] - y, 0, y - h[o + 4]), c = Math.max(h[o + 2] - z, 0, z - h[o + 5]); if (n === line.length) { const l = new Int32Array(n * 2); l.set(line); line = l; } line[n++] = Math.floor(Math.log2(a * a + b * b + c * c + 1)) << 20 | k << 16 | i; }
    });
    line.subarray(0, n).sort(); for (let j = 0, e = 0; j < n; j = e) { while (++e < n && line[e] === line[e - 1] + 1); const i = line[j] & 65535; some(parts[line[j] >> 16 & 15], true, i * RUNG, (i + e - j) * RUNG); }
    gl.bindVertexArray(null);
  }
  /* those that stand in one of a few parts of the page (`spots`), in the order they have, laid out for themselves. Where each of them is on the
     page is found out when somebody asks for its run, once for a camera (p.on: for the page, and for what is seen through the φ) */
  const few = {}; let bag = new Float32Array(12 * 512);
  function pick(parts, spots, c) {
    const near = [], meet = (l, i, r) => l[i] < r[2] + 1 && l[i + 2] > r[0] - 1 && l[i + 1] < r[3] + 1 && l[i + 3] > r[1] - 1;
    return parts.map((p) => {
      const l = Math.ceil(p.n / RUNG), h = p.hull, g = p.half, d = p.d, k = c.b === page ? 0 : 1, { runs, known, at } = p.on[k] || (p.on[k] = { of: null, at: new Float32Array(p.n * 4), runs: new Float32Array(l * 4), known: new Uint8Array(l) }); let n = 0;
      if (p.on[k].of !== c) { p.on[k].of = c; known.fill(0); for (let i = 0; i < l; i++) { const o = i * 6; spread((h[o] + h[o + 3]) / 2, (h[o + 1] + h[o + 4]) / 2, (h[o + 2] + h[o + 5]) / 2, (h[o + 3] - h[o]) / 2, (h[o + 4] - h[o + 1]) / 2, (h[o + 5] - h[o + 2]) / 2, c, runs, i * 4); } }
      for (let i = 0; i < l; i++) {
        near.length = 0; for (const r of spots) if (meet(runs, i * 4, r)) near.push(r); if (!near.length) continue;
        const a = i * RUNG, e = Math.min(p.n, a + RUNG); if (!known[i]) { known[i] = 1; for (let j = a; j < e; j++) spread(d[j * 12], d[j * 12 + 1], d[j * 12 + 2], g[j * 3], g[j * 3 + 1], g[j * 3 + 2], c, at, j * 4); }
        for (let j = a; j < e; j++) {
          let k = near.length; while (k && !meet(at, j * 4, near[k - 1])) k--; if (!k) continue;
          if (n === bag.length) { const b = new Float32Array(n * 2); b.set(bag); bag = b; } for (k = j * 12; k < j * 12 + 12; k++) bag[n++] = d[k];
        }
      }
      const q = few[p.k] || (few[p.k] = part(p.k, NONE, gl.DYNAMIC_DRAW)); refill(q, bag.subarray(0, n)); return q;
    });
  }
  /* The few things that do move are laid out anew for each drawing, and what has moved by less than one could see stays where it was (`asked`: where
     they were to be, as `live` had it) */
  function lay(s, p) { const b = Builder(cfg.seed + 5, s.kept || (s.kept = {})); s.live(b, S.t, S, p); s.page = !!b.page; s.pins = own && cfg.pins ? b.pins : null; const o = KINDS.map((k) => { const l = new Float32Array(b.out[k]); for (let i = 7; i < l.length; i += 12) s.mats.add(l[i]); return l; }); o.asked = o.map((l) => l.slice()); o.pins = s.pins; return o; }
  /* where on the page something is not any more where it was drawn last, seen from c: four numbers for each, from the lower left, with
     what its shadow may reach, if it throws one; nothing at all if that cannot be said */
  const LATE = new Float32Array(12);
  function strayed(now, was, c) {
    const l = [], s = c.s, far = s.cast > 1 ? s.lamps[0].now.map((v) => -v * s.cast) : null; if (!was || now.some((d, k) => d.length !== was[k].length)) return null;
    const spot = (d, o) => { const p = place(d, o, c); if (!far || !p) return p; LATE.set(d.subarray(o, o + 12)); for (let i = 0; i < 3; i++) LATE[i] += far[i]; const q = place(LATE, 0, c); return q && both(p, q); };
    for (let j = 0; j < now.length; j++) { const a = now[j], b = was[j], r = was.asked[j]; for (let o = 0; o < a.length; o += 12) { let k = 0; while (k < 12 && a[o + k] === r[o + k]) k++; if (k === 12) { for (k = 0; k < 12; k++) a[o + k] = b[o + k]; continue; } const p = spot(a, o), q = spot(b, o); if (!p || !q) return null; if (Math.abs(p[0] - q[0]) < 0.3 && Math.abs(p[1] - q[1]) < 0.3 && Math.abs(p[2] - q[2]) < 0.3 && Math.abs(p[3] - q[3]) < 0.3) { for (k = 0; k < 12; k++) a[o + k] = b[o + k]; continue; } l.push(both(p, q)); } }
    was.asked = now.asked; return l;
  }
  /* where on the page a box is, by its middle and half its size: x0 y0 x1 y1, from the lower left, into l from i on. One that reaches behind the
     eye is everywhere, and what is all behind it nowhere (that is said, too: 1 0 -1) */
  function spread(x, y, z, ex, ey, ez, c, l, i) {
    const m = c.vp, X = m[0] * x + m[4] * y + m[8] * z + m[12], Y = m[1] * x + m[5] * y + m[9] * z + m[13], Z = m[3] * x + m[7] * y + m[11] * z + m[15], w2 = c.b.w / 2, h2 = c.b.h / 2; let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9, out = 0;
    for (let k = 0; k < 8; k++) { const a = k & 1 ? ex : -ex, b = k & 2 ? ey : -ey, e = k & 4 ? ez : -ez, w = Z + m[3] * a + m[7] * b + m[11] * e; if (w < c.n) { out++; continue; } const u = (X + m[0] * a + m[4] * b + m[8] * e) / w, v = (Y + m[1] * a + m[5] * b + m[9] * e) / w; if (u < x0) x0 = u; if (u > x1) x1 = u; if (v < y0) y0 = v; if (v > y1) y1 = v; }
    if (out && out < 8) { l[i] = l[i + 1] = -1e9; l[i + 2] = l[i + 3] = 1e9; } else { l[i] = x0 * w2 + w2; l[i + 1] = y0 * h2 + h2; l[i + 2] = x1 * w2 + w2; l[i + 3] = y1 * h2 + h2; } return out ? (out < 8 ? 0 : -1) : 1;
  }
  /* the same of a piece. Nothing if any of it is behind the eye */
  const PLACE = new Float64Array(4);
  function place(d, o, c) { const g = girth(d, o); return spread(d[o], d[o + 1], d[o + 2], g[0], g[1], g[2], c, PLACE, 0) > 0 ? [PLACE[0], PLACE[1], PLACE[2], PLACE[3]] : null; }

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
  function mul(a, b, o) { o = o || new Float32Array(16); for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) { let s = 0; for (let k = 0; k < 4; k++) s += a[k * 4 + j] * b[i * 4 + k]; o[i * 4 + j] = s; } return o; }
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

  /* ---------- the sheets ---------- */
  /* A view is a part of the page: all of it (`main`), or what is round the φ's two counters (`hole`). To each belong what is where in it
     (g0 g1 gz), its ground, and its drawing, on two sheets: one is on show while the other is inked. A drawing is inked in v.n parts,
     the seven turns of the trembling hand in each of a few bands of the page, so many that none of them takes long (`mask`) */
  const page = { x: 0, y: 0, w: 0, h: 0 }, near = { nearest: true };
  /* the page with a rim round it (less of one on a phone, where it is a larger part of all). A picture of a journey is moved while it is on
     show, and what comes in from the edges has to be there */
  const over = { x: 0, y: 0, w: 0, h: 0 };
  let fitAt = 0, W = 0, H = 0, D = 1, hm = null, hb = [0, 0, 1, 1], main = null, hole = null, key = null, pic = null, noise = null;
  /* the pictures of a journey: one is on show while the next is made (see `along`); so many frames (f) each, and this is the i-th of them */
  const way = { front: null, back: null, job: null, on: false, i: 0, f: 0, done: 0 };
  /* what has textures and targets of its own names them in t and f */
  const give = (...l) => l.forEach((o) => { if (!o) return; o.t.forEach((t) => gl.deleteTexture(t)); o.f.forEach((f) => { if (f.depth) gl.deleteRenderbuffer(f.depth); gl.deleteFramebuffer(f); }); });
  const deepOf = (f, d) => { gl.bindFramebuffer(gl.FRAMEBUFFER, f); if (d instanceof WebGLTexture) gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.DEPTH_ATTACHMENT, gl.TEXTURE_2D, d, 0); else gl.framebufferRenderbuffer(gl.FRAMEBUFFER, gl.DEPTH_ATTACHMENT, gl.RENDERBUFFER, d); return f; };
  function sites(b, lines) {   /* what is where; `lines`: only what a journey shows of it */
    const g0 = G.tex(b.w, b.h, near), g1 = lines ? null : FLOATS ? G.tex(b.w, b.h, { nearest: true, internal: gl.RGBA16F, type: gl.HALF_FLOAT }) : G.tex(b.w, b.h, near), gz = G.tex(b.w, b.h, { nearest: true, internal: gl.DEPTH_COMPONENT24, format: gl.DEPTH_COMPONENT, type: gl.UNSIGNED_INT }), f = deepOf(G.fbo(lines ? g0 : [g0, g1]), gz);
    return { b, g0, g1, gz, fb: f, lines, cam: null, laid: null, of: null, t: lines ? [g0, gz] : [g0, g1, gz], f: [f] };
  }
  function View(b, bands) {
    const v = { b, bands, n: 7 * bands, gb: sites(b), front: null, back: null, job: null, mask: null, ground: null, past: false, owes: null, due: [], landed: false, fresh: false, calm: false, was: null, ahead: false };
    if (own) { const g = G.tex(b.w, b.h, { nearest: true }); v.ground = { tex: g, fb: G.fbo(g), as: null, t: [g], f: [] }; v.ground.f.push(v.ground.fb); }
    v.front = Sheet(v); return v;
  }
  /* A sheet: its drawing by day and by night (each made when it is first wanted; `lit` says which of them are right), how far off
     everything in it is, and the nearest and the farthest of that thereabouts (NEARBY). Its parts were not all drawn at once and so not all
     seen from the same place: the cameras are remembered (cams), with the parts in which each is still to be found (used: a bit for each), and
     one knows of each part when it was drawn and from where. `still`: what was drawn from that camera is shown as it is; `led`: the parts
     in which there is more ink than the words leave (LEAD) */
  function Sheet(v, swift) {
    const { w, h } = v.b, dep = G.tex(w, h, swift ? { nearest: true, internal: gl.RG8, format: gl.RG } : near), l = (swift ? [4, 8] : [4, 16, 16]).map((k) => [Math.ceil(w / k), Math.ceil(h / k)]), t = l.map((s) => G.tex(s[0], s[1], near)), f = t.map((q) => G.fbo(q)), fd = own ? null : G.fbo(dep);
    return { v, dep, fd, least: t, to: f, size: l, steps: swift ? [[4, 0, 4, 1], [2, -1, 4, 0]] : [[4, 0, 4, 1], [4, 0, 4, 0], [1, -1, 3, 0]], eyes: [null, null], lit: 0, cam: null, deep: false, run: 0, as: -1, slid: 0, led: 0, tick: new Int32Array(v.n), from: new Array(v.n).fill(null), cams: new Array(SLOTS).fill(null), used: new Int32Array(SLOTS), still: new Uint8Array(SLOTS), t: [dep, ...t], f: fd ? [fd, ...f] : [...f] };
  }
  /* the place of a camera in a sheet's list, or a free one; -1 if there is none */
  const slotOf = (sh, c) => { const k = sh.cams.indexOf(c); return k < 0 ? sh.used.indexOf(0) : k; };
  /* a hand of the world's own has one drawing for both eyes, and a depth to work with (E.fbo.depth), the same for all the sheets of a
     view: nothing that it has written there is kept from one drawing to the next */
  function eyeOf(s, e) {
    if (s.eyes[e]) return s.eyes[e]; const v = s.v, { w, h } = v.b, t = G.tex(w, h), f = own ? (v.n ? deepOf(G.fbo([t, s.dep]), maskOf(v)) : G.fbo([t, s.dep])) : v.depth ? deepOf(G.fbo(t), v.depth) : G.fbo(t, [w, h]); if (!own) f.depth = v.depth = v.depth || f.depth; gl.bindFramebuffer(gl.FRAMEBUFFER, null); s.t.push(t); s.f.push(f); return (s.eyes[e] = { t, f });
  }
  const forget = (s, e) => { const q = s && s.eyes[e]; if (!q) return; gl.deleteTexture(q.t); gl.deleteFramebuffer(q.f); s.eyes[e] = null; s.lit &= ~(1 << e); if (!s.lit) s.cam = null; s.t = s.t.filter((t) => t !== q.t); s.f = s.f.filter((f) => f !== q.f); };
  /* whose turn it is, as a depth: each part of a drawing has its own, and what is drawn at that depth falls on that part alone, while the
     rest of the page costs nothing */
  const turnAt = (i) => (i * 2 + 1) / 48;
  function maskOf(v) {
    if (v.mask) return v.mask; const r = v.mask = gl.createRenderbuffer(), f = gl.createFramebuffer(); gl.bindRenderbuffer(gl.RENDERBUFFER, r); gl.renderbufferStorage(gl.RENDERBUFFER, gl.DEPTH_COMPONENT16, v.b.w, v.b.h); deepOf(f, r); gl.drawBuffers([gl.NONE]);
    const u = into(f, v.b, P.mask()); where(u, v.b); gl.uniform1f(u.BANDS, v.bands); G.bind(u.PH, 0, noise.t[1]); gl.enable(gl.DEPTH_TEST); gl.depthFunc(gl.ALWAYS); gl.depthMask(true); for (let i = 0; i < v.n; i++) { gl.uniform1f(u.DEPTH, turnAt(i)); gl.uniform1f(u.PART, i); G.full(); } gl.disable(gl.DEPTH_TEST); gl.bindFramebuffer(gl.FRAMEBUFFER, null); gl.deleteFramebuffer(f); return r;
  }
  const dropView = (v) => { if (!v) return; give(v.gb, v.front, v.back, v.ground); if (v.mask) gl.deleteRenderbuffer(v.mask); };
  /* everything of it is to be drawn again */
  const blank = (v) => { if (!v) return; v.job = null; v.front.as = -1; if (v.ground) v.ground.as = null; };
  /* What was seen last stays on the page until something else has been drawn, however long the frames are: when the sheets get another size they are
     all empty, and a picture of the page (`last`) is shown until they are not. The same page with fewer pixels, for a machine that is slow,
     is made when one has arrived (`owed`) */
  let last = null, owed = false, sheetW = 0, sheetH = 0;
  const copy = (a, w, h, b, W, H) => { gl.bindFramebuffer(gl.READ_FRAMEBUFFER, a); gl.bindFramebuffer(gl.DRAW_FRAMEBUFFER, b); gl.disable(gl.SCISSOR_TEST); gl.blitFramebuffer(0, 0, w, h, 0, 0, W, H, gl.COLOR_BUFFER_BIT, gl.LINEAR); gl.bindFramebuffer(gl.FRAMEBUFFER, null); };
  /* (a sheet that has been on show is wiped by the browser before it is drawn on, but not before a copy: it would wipe that for whoever reads the sheet) */
  const paste = () => { gl.bindFramebuffer(gl.FRAMEBUFFER, null); gl.disable(gl.SCISSOR_TEST); gl.clear(gl.COLOR_BUFFER_BIT); copy(last.f[0], last.w, last.h, null, cv.width, cv.height); }, travels = () => !!from || rush > 0 || V.pictures.some((q) => q.going);
  function keep() { if (last || !shown) return; show(shown, shownAs.h, shownAs.blind); const w = cv.width, h = cv.height, t = G.tex(w, h); last = { at: S.now, w, h, t: [t], f: [G.fbo(t)] }; copy(null, w, h, last.f[0], w, h); }
  function resize() {
    const max = S.phone ? 2 : cfg.dpr || 1.5, sc = +(V.q.get('scale') || 1), d = Math.min(max, cfg.post ? Math.max(S.dpr, (cfg.least || 0) * S.ease) : S.dpr) * sc, w = Math.round(S.w * d), h = Math.round(S.h * d);
    if (main && w === W && h === H && d === D) { owed = false; blank(main); } else {
      if (main && S.w === sheetW && S.h === sheetH && travels()) { owed = true; return; }
      keep(); give(gone.a, gone.b); gone.a = gone.b = null; gone.k = 1; owed = false; sheetW = S.w; sheetH = S.h; wide = S.w > S.h * 0.95; D = d; rush = 0;
      dropView(main); dropView(hole); give(key, way.front, way.back, pic, noise); hole = key = way.front = way.back = way.job = pic = noise = null; way.on = false; W = page.w = w; H = page.h = h; cv.width = W; cv.height = H; over.x = over.y = -Math.ceil((S.phone ? 24 : 40) * D); over.w = W - 2 * over.x; over.h = H - 2 * over.y;
      if (cfg.post) { const o = Math.min(D, S.dpr * sc); cv.width = Math.round(S.w * o); cv.height = Math.round(S.h * o); const t = G.tex(W, H); pic = { t: [t], f: [G.fbo(t)] }; }
      /* on a quick screen, and on a very large one, a drawing goes in more parts: none may take the time of a frame */
      main = View(page, clamp(Math.round(Math.max(17 / V.beat.ms, W * H / 5e6)), 1, 3)); words.was = null; fitAt = performance.now();
      if (own) { const n = G.tex(W, H, near), p = G.tex(W, H, near), f = G.fbo([n, p]), u = into(f, page, P.noises()); noise = { t: [n, p], f: [f] }; where(u, page); G.full(); }
      if (last) { paste(); if (pic) copy(last.f[0], last.w, last.h, pic.f[0], W, H); }
    }
    windows();
  }
  /* the φ's two counters as a mask: what a door leads to is seen through them */
  const gap = { x: 0, y: 0, w: 0, h: 0 };
  function windows() {
    const HO = V.phi.holes(), c = S.center; if (!HO.length) return;
    let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9; HO.forEach((p) => p.forEach(([x, y]) => { x0 = Math.min(x0, x); y0 = Math.min(y0, y); x1 = Math.max(x1, x); y1 = Math.max(y1, y); }));
    const k = c.s / 1090, X = c.x + (x0 + 45) * k - 2, Y = c.y + (y0 + 90) * k - 2, w = (x1 - x0) * k + 4, h = (y1 - y0) * k + 4, now = [X * D, Y * D, w * D, h * D]; if (hm && now.join() === hb.join()) return; if (hole) keep(); hb = now;
    const m = U.canvas(w * D, h * D), x = U.ctx(m); x.fillStyle = '#000'; x.fillRect(0, 0, m.width, m.height); x.setTransform(k * D, 0, 0, k * D, -(x0 * k - 2) * D, -(y0 * k - 2) * D); x.fillStyle = '#fff'; x.fill(new Path2D(HO.d));
    if (hm) gl.deleteTexture(hm); hm = G.tex(0, 0, { src: m });
    dropView(hole); hole = null; Object.assign(gap, { x: Math.floor(hb[0]), y: Math.floor(H - hb[1] - hb[3]), w: Math.ceil(hb[2]), h: Math.ceil(hb[3]) });
  }
  /* a target, as large as b, and a program */
  function into(f, b, q) { gl.bindFramebuffer(gl.FRAMEBUFFER, f); gl.viewport(0, 0, b.w, b.h); gl.disable(gl.SCISSOR_TEST); gl.disable(gl.DEPTH_TEST); gl.disable(gl.BLEND); gl.disable(gl.CULL_FACE); return q.use().u; }
  /* a texture that is made now takes the place of the one that is bound: let that be where nobody looks */
  const aside = () => gl.activeTexture(gl.TEXTURE15);
  const within = (r) => { gl.enable(gl.SCISSOR_TEST); gl.scissor(r[0], r[1], Math.max(0, r[2] - r[0]), Math.max(0, r[3] - r[1])); };

  /* ---------- the camera ---------- */
  const nears = {}; let at = 'home', from = null, tm = 1, moveMs = 1, going = 1, goal = null, trip = null;   /* going: how fast the way goes by, as part of what it should */
  const mixP = (a, b, k) => ({ eye: a.eye.map((v, i) => lerp(v, b.eye[i], k)), look: a.look.map((v, i) => lerp(v, b.look[i], k)), roll: lerp(a.roll || 0, b.roll || 0, k), fov: lerp(a.fov, b.fov, k), shift: [0, 1].map((i) => lerp(a.shift ? a.shift[i] : 0, b.shift ? b.shift[i] : 0, k)), deep: Math.max(a.deep, b.deep) });
  function pose(name, ms) { const p = cfg.poses(name, wide, S, { w: fitW || S.w, h: fitH || S.h }, ms || 0); return { eye: p.eye, look: p.look, roll: p.roll || 0, fov: p.fov || 0.9, shift: p.shift, set: p.set || name, lamp: p.lamp, laps: p.laps, lap: p.lap, sure: p.sure, deep: nears[name] || 0.1 }; }
  const ease = (t) => (cfg.ease || MJ)(t);
  /* the pointer leans the camera a little, about what it looks at; `ms` later it will have come so much nearer to where the pointer is */
  function moved(p, amt, ms) {
    const q = S.ptr, k = Math.exp(-0.004 * ms), kx = ((q.x + (q.sx - q.x) * k) / S.w - 0.5) * amt, ky = ((q.y + (q.sy - q.y) * k) / S.h - 0.5) * amt, f = norm(p.look.map((v, i) => v - p.eye[i])), r = norm(cross(f, [0, 1, 1e-4])), u = cross(r, f), d = Math.hypot(...p.look.map((v, i) => v - p.eye[i]));
    const t = (S.t + ms / 1000) * 0.05, sx = kx * 0.09 + Math.sin(t) * 0.012, sy = -ky * 0.06 + Math.cos(t * 0.8) * 0.008;
    return { ...p, eye: p.eye.map((v, i) => v + (r[i] * sx + u[i] * sy) * d * 0.55), look: p.look.map((v, i) => v + (r[i] * sx + u[i] * sy) * d * 0.12) };
  }
  /* a place may carry one along by itself (a fall, a page that is scrolled): so far in each ms */
  const drift = { eye: [0, 0, 0], look: [0, 0, 0] }, drifts = (was, ms) => { for (const k of ['eye', 'look']) for (let i = 0; i < 3; i++) { const v = was && ms > 0 ? (goal[k][i] - was[k][i]) / ms : 0; drift[k][i] = Math.abs(v) < 0.2 ? (drift[k][i] + v) / 2 : 0; } };
  /* is the section one leaves gone from the page already, with its words and its pictures? */
  const homeward = () => !!(from && from.left && at === 'home');
  /* where one looks from, and what one sees, `ms` from now. On the way the pointer has less of a say */
  function look(ms) {
    const on = (k) => goal[k].map((v, i) => v + drift[k][i] * ms), to = !(ms > 0) ? goal : goal.sure ? pose(at, ms) : { ...goal, eye: on('eye'), look: on('look') }, t = from ? clamp(tm + ms / moveMs * going) : 1, p = t < 1 ? mixP(from.p, to, ease(t)) : to, s = build(from && t < from.mid ? from.set : goal.set), k = clamp(Math.min(t, 1 - t) * 5);
    return { p: moved(p, (from ? 1 - 0.6 * k * k * (3 - 2 * k) : 1) * s.lean, ms), s };
  }
  /* a view of a set on b: the page, a part of it, or the page and its rim. ivp: from the page's own coordinates, whatever b is, back into the place */
  function camera(p, s, b) {
    const n = cfg.near || 0.5, f = (s.far || 400) * 4, o = b === over ? page : b, lens = persp(p.fov, o.w / o.h, n, f); if (p.shift && b !== gap) { lens[8] = -p.shift[0]; lens[9] = -p.shift[1]; }
    if (o !== b) { lens[0] *= W / b.w; lens[8] *= W / b.w; lens[5] *= H / b.h; lens[9] *= H / b.h; }
    const vp = mul(lens, lookAt(p.eye, p.look, p.roll)), back = inv(vp); return { p, s, b, n, f, vp, back, ivp: b === page ? back : mul(back, new Float32Array([W / b.w, 0, 0, 0, 0, H / b.h, 0, 0, 0, 0, 1, 0, (W - 2 * b.x) / b.w - 1, (H - 2 * b.y) / b.h - 1, 0, 1])), px: 2 * Math.tan(p.fov / 2) / o.h };
  }
  /* One has gone through a place that repeats itself, and is put back by d to go through it again: what was seen from anywhere before is
     seen as well from so much further back */
  function again(d) {
    const all = new Set(), back = (m) => { for (let j = 0; j < 16; j += 4) for (let i = 0; i < 3; i++) m[j + i] += d[i] * m[j + 3]; }, on = (m) => { for (let i = 0; i < 4; i++) m[12 + i] -= d[0] * m[i] + d[1] * m[4 + i] + d[2] * m[8 + i]; };
    for (const v of [main, hole]) if (v) { all.add(v.gb.cam).add(v.was); for (const q of [v.front, v.back]) if (q) [q.cam, ...q.cams, ...q.from].forEach((c) => all.add(c)); } if (way.on) all.add(way.front.cam).add(key.cam); all.add(shown); all.delete(null); all.delete(undefined);
    for (const c of all) if (c.s.name === goal.set) { c.p = { ...c.p, eye: c.p.eye.map((v, i) => v + d[i]), look: c.p.look.map((v, i) => v + d[i]) }; on(c.vp); back(c.back); if (c.ivp !== c.back) back(c.ivp); }
    const s = build(goal.set); for (const p of s.parts) for (const q of p.on) if (q) q.of = null; if (s.follow) for (const L of s.lamps) if (L.at) { L.at = L.at.map((v, i) => v + d[i]); on(L.svp); }
  }
  /* how far, in points of the page, what one sees from a lies from where it is seen from b, where that is most: the nearest thing
     there (`deep`: 1 at the lens, 0 without end) and the farthest are tried at the middle and at four corners */
  const SPOTS = [0, 0, -0.9, -0.9, 0.9, -0.9, -0.9, 0.9, 0.9, 0.9], TO = new Float32Array(16);
  function apart(a, b) {
    if (a === b) return 0; if (!a || !b || a.s !== b.s) return 1e9; const m = mul(a.vp, b.back, TO), n = 1 - 2 * Math.max(a.p.deep, b.p.deep); let d = 0;
    for (let i = 0; i < 10; i += 2) for (let j = 0; j < 2; j++) { const x = SPOTS[i], y = SPOTS[i + 1], z = j ? 1 : n, w = m[3] * x + m[7] * y + m[11] * z + m[15], X = (m[0] * x + m[4] * y + m[8] * z + m[12]) / w - x, Y = (m[1] * x + m[5] * y + m[9] * z + m[13]) / w - y; d = Math.max(d, Math.hypot(X * a.b.w, Y * a.b.h) / 2); }
    return d;
  }
  /* How near the nearest things are that one sees from a place: so fast do they go by when one moves, and so soon is a drawing of them not
     right any more. It is asked once for each place, of a page of a few thousand points; what fills less than a hundredth of it is
     too little to go by */
  let probe = null;
  function* fathom(n) {
    const p = pose(n), set = p.set.replace('~', ''); yield* prepare(set); if (!probe) probe = sites({ x: 0, y: 0, w: Math.max(8, Math.round(96 * W / H)), h: 96 }, true);
    const { w, h } = probe.b, l = new Uint8Array(w * h * 4), k = new Uint32Array(256), b = gl.createBuffer(); survey(probe, camera(p, build(set), probe.b)); gl.bindFramebuffer(gl.FRAMEBUFFER, probe.fb);
    gl.bindBuffer(gl.PIXEL_PACK_BUFFER, b); gl.bufferData(gl.PIXEL_PACK_BUFFER, l.length, gl.STREAM_READ); gl.readPixels(0, 0, w, h, gl.RGBA, gl.UNSIGNED_BYTE, 0); gl.bindBuffer(gl.PIXEL_PACK_BUFFER, null); gl.bindFramebuffer(gl.FRAMEBUFFER, null);
    const f = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0); gl.flush(); do yield 0; while (!gl.isContextLost() && gl.getSyncParameter(f, gl.SYNC_STATUS) !== gl.SIGNALED); gl.deleteSync(f);
    gl.bindBuffer(gl.PIXEL_PACK_BUFFER, b); gl.getBufferSubData(gl.PIXEL_PACK_BUFFER, 0, l); gl.bindBuffer(gl.PIXEL_PACK_BUFFER, null); gl.deleteBuffer(b);
    for (let i = 0; i < l.length; i += 4) k[l[i]]++; let i = 0, m = w * h / 100; while (i < 255 && (m -= k[i]) > 0) i++; nears[n] = Math.pow(2, -12 * i / 256);
  }
  /* the same view a little further on */
  const ahead = (p) => { const [a, b] = trip, on = (k) => p[k] && p[k].map((v, i) => v + ((b[k] ? b[k][i] : 0) - (a[k] ? a[k][i] : 0)) * 0.03); return { ...p, eye: on('eye'), look: on('look'), shift: on('shift'), roll: p.roll + ((b.roll || 0) - (a.roll || 0)) * 0.03, fov: p.fov + (b.fov - a.fov) * 0.03 }; };
  /* how fast one is, or is about to be, carried from one place to another, 0..1. Nothing is inked meanwhile. Of what goes past only
     the lines are drawn that run along their own way over the page, as when anything rushes past (of the others look.trace of
     them; and as much of the accent in them as look.plan says), and the blacks come when one stands again. A line that runs
     along its way stands still in the picture: it is also what keeps a fall past a hundred dark floors from flashing */
  let run = 0;
  function pace(t0) {
    if (!from || V.hold) return 0; const q = goal; trip = [from.p, q]; const way = (o) => norm(o.look.map((c, i) => c - o.eye[i])), a = way(from.p), b = way(q);
    let d = 0; for (let t = t0; t < 1; t += 0.05) d = Math.max(d, (ease(Math.min(1, t + 0.01)) - ease(Math.max(0, t - 0.01))) / 0.02);
    const v = d * 1000 / moveMs * Math.max(Math.hypot(...q.eye.map((c, i) => c - from.p.eye[i])) / (sets[keyOf(q.set)] || cfg).far, Math.acos(clamp(a[0] * b[0] + a[1] * b[1] + a[2] * b[2], -1, 1)) * 0.45); return clamp((v - 0.05) / 0.12);
  }
  const later = (to, ms) => { const r = to + (run - to) * Math.exp(-ms / (to > run ? 100 : 420)); return r < 0.004 ? 0 : r; };
  /* the shade of the gouache is the last thing that goes: when one has been carried for a second and three quarters */
  const shaded = () => (S.night > 0.999 ? 0 : (LOOK.gouache || 0) * Math.min(1, (1 - run) * 2 ** 25));

  /* ---------- what belongs to the page ---------- */
  /* where the words are: for each a middle and half a size (a round one has a width below nothing), and how far it is there by now */
  const words = { z: new Float32Array(4 * ROOM), k: new Float32Array(ROOM), k0: new Float32Array(ROOM), n: 0, was: null, goes: 0, left: 1, sec: '', own: 0, past: 0, turn: 1, old: { z: new Float32Array(4 * ROOM), k: new Float32Array(ROOM), own: 0, n: 0 } };   /* goes: how fast they go (below nothing: come), those that do so fastest, in each ms; left: how far these are there. own: which of them is the first of the section, after the marks; past: so many from there on are the section's before this; old: those of the section before this, where one went straight from one to the other, and turn: how far that is behind one */
  function zones(ms) {
    const w = words, { z, k, k0, old } = w, n = w.n;
    const sec = document.documentElement.dataset.sec || '';   /* which one stands on the page (S.sec is where one is going) */
    if (sec !== w.sec) {
      const live = ms > 0 && !V.hold && !V.fresh; if (live && n > w.own) { old.z.set(z); old.k.set(k); old.own = w.own; old.n = n; w.turn = 0; } else if (live && sec && S.secK > 0.5 && w.turn >= 1) old.n = w.turn = 0; w.sec = sec;
    }
    if (w.turn < 1) w.turn = clamp(w.turn + (ms || 0) / 700); const e = w.turn * w.turn * (3 - 2 * w.turn), K = homeward() ? 0 : S.secK * e;   /* (the words of a section one leaves went with it) */
    w.n = 0; z.fill(0); k0.set(k); k.fill(0);
    const lay = (q, a) => { if (w.n >= ROOM || !q.width || a < 0.004) return; const pad = q.pad === undefined ? 10 : q.pad; z.set([(q.left + q.width / 2) * D, (q.top + q.height / 2) * D, (q.width / 2 + pad) * D * (q.round ? -1 : 1), (q.height / 2 + pad) * D], w.n * 4); k[w.n++] = a * (q.k2 === undefined ? 1 : q.k2); };
    if (cfg.marks) for (const q of cfg.marks(S)) lay(q, q.k === undefined ? 1 : q.k); w.own = w.n;
    if (e < 1) for (let i = old.own; i < Math.min(old.n, old.own + KEPT) && w.n < ROOM; i++) if (old.k[i] * (1 - e) > 0.004) { z.set(old.z.subarray(i * 4, i * 4 + 4), w.n * 4); k[w.n++] = old.k[i] * (1 - e); } w.past = w.n - w.own;
    if (K > 0.001) {   /* an eye and the line under it stand in one round opening; everything else has a panel of its own */
      const all = (cfg.paper || V.words)(S), eye = all.filter((q) => q.k === 'eye' || q.k === 'line');
      if (eye.length) { const l = Math.min(...eye.map((q) => q.left)), t = Math.min(...eye.map((q) => q.top)), W = Math.max(...eye.map((q) => q.left + q.width)) - l, h = Math.max(...eye.map((q) => q.top + q.height)) - t; lay({ left: l, top: t, width: W, height: h, pad: 34, round: true }, K); }
      for (const q of all) if (eye.indexOf(q) < 0) lay(q, K);
    }
    w.goes = 0; if (ms > 0 && w.n === n) for (let i = 0; i < n; i++) if (Math.abs(k0[i] - k[i]) > Math.abs(w.goes * ms)) { w.goes = (k0[i] - k[i]) / ms; w.left = k[i]; }
  }
  /* what of the page has other words round it than before: rectangles, from the lower left, with the ragged edge that goes with them (it reaches
     106 px out from the words, and 54 in). Of what is only scrolled that is its upper and its lower edge. Where the words stand is followed
     on every frame, how far they are there in steps, and the rest of it at the next beat */
  function rewritten(beat) {
    const { z, k, was } = words, l = []; if (!was) { words.was = { z: z.slice(), k: k.slice() }; return [[0, 0, W, H]]; }
    const box = (q, i) => { const w = q[i], h = q[i + 1], m = 106 * D, round = w < 0, a = round ? m / Math.min(-w, h) : 0; return round ? [-w * (1 + a), h * (1 + a)] : [w + m, h + m]; };
    for (let i = 0; i < ROOM; i++) {
      const o = i * 4, a = was.z, far = (j) => Math.abs(z[o + j] - a[o + j]), turned = Math.abs(k[i] - was.k[i]) > (beat ? 0.003 : 0.03); if (!turned && far(0) <= 0.25 && far(1) <= 0.25 && far(2) <= 0.25 && far(3) <= 0.25) continue;
      if (!turned && k[i] > 0 && z[o + 2] > 0 && far(0) <= 0.25 && far(2) <= 0.25) {
        const x = z[o], X = z[o + 2] + 106 * D, up = [H - z[o + 1] + z[o + 3], H - a[o + 1] + a[o + 3]], low = [H - z[o + 1] - z[o + 3], H - a[o + 1] - a[o + 3]];
        l.push([x - X, Math.min(...up) - 54 * D, x + X, Math.max(...up) + 106 * D], [x - X, Math.min(...low) - 106 * D, x + X, Math.max(...low) + 54 * D]);
      } else for (const [q, p] of [[z, k], [a, was.k]]) if (p[i] > 0) { const [w, h] = box(q, o + 2), x = q[o], y = H - q[o + 1]; l.push([x - w, y - h, x + w, y + h]); }
      for (let j = 0; j < 4; j++) a[o + j] = z[o + j]; was.k[i] = k[i];
    }
    return l.length ? l : null;
  }
  const grey = (s) => (s.grey === undefined ? LOOK.grey : s.grey);
  function paper(v, s, l) {
    const g = v.ground, u = into(g.fb, v.b, P.ground()); where(u, v.b); G.bind(u.NOISE, 0, noise.t[0]); G.bind(u.PH, 1, noise.t[1]); gl.uniform1f(u.GREY, grey(s)); gl.uniform1f(u.WASH, LOOK.wash || 0); gl.uniform1i(u.ZN, v === main ? words.n : 0); gl.uniform2i(u.ZO, words.own, words.own + words.past); gl.uniform4fv(u.Z, words.z); gl.uniform1fv(u.ZK, words.k); for (const r of l || [null]) { if (r) within(r); G.full(); } gl.disable(gl.SCISSOR_TEST); g.as = s;
  }
  function where(u, b) { gl.uniform2f(u.R, W, H); gl.uniform2f(u.OFF, b.x, b.y); gl.uniform2f(u.RS, b.w, b.h); gl.uniform1f(u.D, D); }
  function colours(u) { const k = LOOK; gl.uniform3fv(u.PAPER, k.paper); gl.uniform3fv(u.PAPER2, k.tone); gl.uniform3fv(u.INKC, k.ink); gl.uniform3fv(u.ACC, k.accent); gl.uniform3fv(u.NPAPER, k.nightPaper); gl.uniform3fv(u.NINK, k.nightInk); gl.uniform3fv(u.NACC, k.nightAccent || k.accent); }

  /* ---------- drawing ---------- */
  let tick = 0, asOf = 0;   /* asOf goes up when something changes that all of the ink depends on */
  const eyes = () => { const l = S.night < 0.001 ? [0] : S.night > 0.999 ? [1] : [0, 1], k = own && l[1] && goal ? l.filter((e) => stands(P.ink(e, false, bent(goal.set)), P.go(e))) : l; return k.length ? k : l; }, darkness = () => (S.night < 0.001 ? 0 : S.night > 0.999 ? 1 : S.night);
  /* what is seen through the φ has its own shadows if they are only round where one is */
  const lampFor = (s, b) => (b === gap && s.follow ? s.lamps[1] || (s.lamps[1] = lampOf(s)) : s.lamps[0]);
  /* what is where, seen from c, into gb. `now`: where the pieces lie that move; `spots`: only what stands in these parts of it */
  function survey(gb, c, now, spots) {
    const s = c.s, lines = gb.lines, q = lines ? P.key() : P.what(); let mark = 0; gb.cam = c;
    if (s.live) { gb.laid = now || (gb.of === s && gb.laid) || lay(s, c.p); gb.slid = cfg.slide && s.page ? cfg.slide(S, s.name) : 0; s.moving.forEach((q, i) => { if (q.d !== gb.laid[i]) refill(q, gb.laid[i]); }); } gb.of = s;
    if (s.cast && s.live && !lines) light(s, lampFor(s, gb.b), lampFor(s, gb.b).at || s.bounds.c);
    into(gb.fb, gb.b, q); gl.enable(gl.DEPTH_TEST); gl.depthFunc(gl.LESS); gl.depthMask(true); gl.enable(gl.CULL_FACE); if (lines) gl.clearColor(1, 1, 0, 0); else gl.clearColor(0.5, 0.5, 0, 0); gl.clearDepth(1);
    for (const r of spots || [null]) { if (r) within(r); gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT); } gl.disable(gl.SCISSOR_TEST);
    /* where nothing was taken away what is there already stays: the same piece is as far off as before */
    const first = (q) => { const u = q.use().u; gl.uniformMatrix4fv(u.VP, false, c.vp); gl.uniform4f(u.FROM, ...c.p.eye, 1); gl.uniform1f(u.LIVE, mark); if (lines) { gl.uniform1f(u.NEAR, c.n); if (LOOK.gouache) { const L = s.lamps[0]; G.bind(u.SM, 3, L.t); gl.uniformMatrix4fv(u.SVP, false, L.svp); gl.uniform3fv(u.SUN, L.now); gl.uniform1f(u.LEAVE, gb === key ? shaded() : 0); gl.uniform1f(u.FAR, s.far); gl.uniform1f(u.HAZE, s.haze); } } else gl.uniform1f(u.FL, FLOATS ? 1 : 0); }, use = !lines && OWN.length ? (o) => first(o.own ? P.whatOwn() : q) : null;
    first(q); if (lines) nearest(s.parts, c.vp, c.p.eye); else pieces(spots ? pick(s.parts, spots, c) : s.parts, c.vp, use);
    const pins = s.live && gb.laid.pins; if (pins) for (const stays of [true, false]) { mark = !stays ? 0 : !lines ? 128 / 255 : LOOK.gouache ? 0 : 16 / 255; first(q); s.moving.forEach((p, i) => { const n = pins[i]; if (stays ? !n : p.n <= n) return; if (use) use(p); some(p, lines, stays ? 0 : n, stays ? n : p.n); }); gl.bindVertexArray(null); }
    else if (lines) nearest(s.moving, c.vp, c.p.eye); else { if (!own && !drawn) { mark = 128 / 255; first(q); } pieces(s.moving, c.vp, use); } gl.disable(gl.CULL_FACE); gl.disable(gl.DEPTH_TEST);
  }
  /* The light that a view is seen in. A set that is taller than its shadows are wide has them round where one is; and by night the light
     comes from another side: while the eye turns nothing that was inked is right any more, and a drawing is made for where the light will
     be by then. dusk: how fast the eye closes, as a part of it in each ms */
  let beam = null, beamed = '', dusk = 0, dark = 0;
  const side = (s, q, night) => { const a = norm(s.sun), b = norm(q.from), k = night * night * (3 - 2 * night); return norm(a.map((v, i) => v + (b[i] - v) * k)); };
  const askew = (s) => (beam && beam.from ? Math.hypot(...side(s, beam, S.night).map((v, i) => v - s.lamps[0].now[i])) : 0);
  function follow(c) { const s = c.s, p = c.p, L = lampFor(s, c.b); if (!s.follow) return; const d = norm(p.look.map((v, i) => v - p.eye[i])), q = p.eye.map((v, i) => v + d[i] * s.follow); if (!L.at || L.at === s.bounds.c || Math.hypot(...q.map((v, i) => v - L.at[i])) > s.bounds.r * 0.12) light(s, L, q); }
  function shine(c, ms) {
    const s = c.s, p = c.p, L = lampFor(s, c.b); beam = cfg.beam && c.b === page ? cfg.beam(S, s.name, p) : null; follow(c);
    if (beam && beam.from) { const d = side(s, beam, clamp(S.night + dusk * ms)); if (Math.hypot(...d.map((v, i) => v - L.now[i])) > 1e-4) { light(s, L, L.at, d); asOf++; } }
    /* (that it goes round, slowly, is seen as the hand comes by) */
    const now = beam && S.night > 0 ? [beam.k, beam.b, beam.r].join() : ''; if (c.b === page && now !== beamed) { beamed = now; asOf++; }
  }
  /* all that a hand is told about what it draws */
  function tell(u, gb, r) {
    const c = gb.cam, s = c.s, p = c.p, k = LOOK, L = lampFor(s, gb.b), bm = gb.b === page ? beam : null; where(u, gb.b); colours(u); G.bind(u.G0, 0, gb.g0); G.bind(u.G1, 1, gb.g1); G.bind(u.GZ, 2, gb.gz); G.bind(u.SM, 3, L.t);
    gl.uniformMatrix4fv(u.IVP, false, c.ivp); gl.uniformMatrix4fv(u.SVP, false, L.svp); gl.uniformMatrix4fv(u.NVP, false, r > 0 && trip ? camera(ahead(p), s, gb.b).vp : c.vp); gl.uniform3fv(u.EYE, p.eye); gl.uniform3fv(u.SUN, L.now); gl.uniform1f(u.PX, c.px); gl.uniform1f(u.FL, FLOATS ? 1 : 0); gl.uniform1f(u.WEIGHT, k.weight || 7); gl.uniform1f(u.SCRATCH, k.scratch === undefined ? 1 : k.scratch); gl.uniform1f(u.LEAVE, k.gouache || 0); gl.uniform1f(u.RUN, r); seenIn(u, c);
    if (cfg.beam) falls(u, bm, L.now);
    gl.uniform3fv(u.LAMP, s.follow ? p.lamp || p.eye.map((v, i) => v + s.lamp[i]) : s.lamp); if (cfg.uniforms) { aside(); cfg.uniforms(gl, u, S, p, D, G); }
  }
  /* the light that comes down by night: through what, where, and from which side */
  function falls(u, q, sun) { const a = norm(cross(sun, [0, 1, 0.001])); gl.uniform3fv(u.BA, a); gl.uniform3fv(u.BB, cross(a, sun)); gl.uniform3fv(u.BC, q ? q.at : [0, 0, 0]); gl.uniform4f(u.BEAM, q ? q.r : 1, q ? q.a || 0 : 0, q ? q.b || 0 : 0, q ? q.k : 0); gl.uniform3fv(u.NLIT, LOOK.nightLight || LOOK.nightAccent || LOOK.accent); }
  /* the air of a set, the time, and the habits of the hand: what a journey has to know as well */
  function seenIn(u, c) { const k = LOOK, s = c.s; gl.uniform2f(u.NF, c.n, c.f); gl.uniform1f(u.T, tick % 5 * 0.37); gl.uniform1f(u.TK, tick % 5040); gl.uniform1f(u.NIGHT, darkness()); gl.uniform1f(u.FAR, s.far); gl.uniform1f(u.HAZE, s.haze); gl.uniform1f(u.GREY, grey(s)); gl.uniform1f(u.WASH, k.wash || 0); gl.uniform1f(u.PLAN, k.plan || 0); gl.uniform1f(u.TRACE, k.trace === undefined ? 0.2 : k.trace); gl.uniform1f(u.FADE, k.fade === undefined ? 0.6 : k.fade); }
  /* a part of a drawing, by day or by night, or both while the eye turns: the i-th of v.n, or what stands in a rectangle (`only`) */
  function ink(sh, r, i, only) {
    const v = sh.v, gb = v.gb, { w, h } = v.b, l = eyes(), k = slotOf(sh, gb.cam), all = (1 << v.n) - 1, soon = (ms) => (v === main && words.goes ? clamp(words.left - words.goes * ms, Math.max(0, words.left - 0.6), Math.min(1, words.left * 1.5)) / words.left : 1), lead = Math.min(1, soon(only ? 160 : 330)); sh.cams[k] = gb.cam; sh.still[k] = v.calm && sh === v.front ? 1 : 0; if (lead < 1) sh.led |= only ? all : 1 << i; else if (!only) sh.led &= ~(1 << i); if (only) sh.used[k] = all; else { for (let j = 0; j < SLOTS; j++) sh.used[j] &= ~(1 << i); sh.used[k] |= 1 << i; sh.tick[i] = tick; sh.from[i] = gb.cam; }
    for (const e of l.reverse()) {   /* (by day last: it knows what is on the paper) */
      const b = bent(gb.cam.s.name), u = into(eyeOf(sh, e).f, v.b, P.ink(e, r > 0 && stands(P.ink(e, true, b)), b)); tell(u, gb, r); gl.uniform1f(u.SLOT, k); gl.uniform2f(u.LEAD, soon(only ? 60 : 130), lead); G.bind(u.PH, 4, noise.t[1]); G.bind(u.PAGE, 5, v.ground.tex); G.bind(u.NOISE, 6, noise.t[0]);
      if (only) { within(only); gl.uniform1f(u.DEPTH, 0.5); } else { const b = Math.floor(i / 7); within([0, Math.floor(h * b / v.bands), w, Math.ceil(h * (b + 1) / v.bands)]); gl.enable(gl.DEPTH_TEST); gl.depthFunc(gl.EQUAL); gl.depthMask(false); gl.uniform1f(u.DEPTH, turnAt(i)); }
      G.full(); gl.disable(gl.SCISSOR_TEST); gl.disable(gl.DEPTH_TEST);
    }
    sh.deep = false; if (sh === v.front) v.fresh = true;
  }
  /* how near the nearest thing is round each part of a drawing, and how far the farthest */
  function deepen(sh) {
    if (sh.deep) return; sh.deep = true; const q = P.least(); let t = sh.dep;
    sh.steps.forEach((k, i) => { const [w, h] = sh.size[i], u = into(sh.to[i], { w, h }, q); G.bind(u.FROM, 0, t); gl.uniform4i(u.K, ...k); G.full(); t = sh.least[i]; });
  }

  /* ---------- how a drawing comes to be ---------- */
  /* a frame is as long as the screen's own, or longer where they come late again and again (that a single one does says nothing) */
  const took = [0, 0, 0]; let pulse = V.beat.ms;
  const turn = (i, t) => Math.floor((t % 5040 + i % 7) / 7) % 5, many = (l, ms) => clamp(Math.round(l * pulse / ms), 1, l), lids = () => eyes().reduce((a, e) => a | 1 << e, 0);
  const area = (r) => Math.max(0, r[2] - r[0]) * Math.max(0, r[3] - r[1]), both = (a, b) => (a ? [Math.min(a[0], b[0]), Math.min(a[1], b[1]), Math.max(a[2], b[2]), Math.max(a[3], b[3])] : b);
  const grown = (r, d, b) => [Math.max(0, Math.floor(r[0] - d)), Math.max(0, Math.floor(r[1] - d)), Math.min(b.w, Math.ceil(r[2] + d)), Math.min(b.h, Math.ceil(r[3] + d))];
  /* another hand draws all of a view, or, when it was drawn from much the same place, what is due of it */
  const E = { G, gl, S, floats: FLOATS };
  function* handed(v, sh, all) {
    const c = v.gb.cam, s = c.s, L = lampFor(s, v.b), win = v !== main, f = eyeOf(sh, 0).f; if (from) ease(tm);
    if (drawn) {   /* a text goes over everything at once; what is seen through the φ is all drawn, and let through as it opens (cfg.through) */
      const u = into(f, v.b, P.hand()); tell(u, v.gb, win ? 0 : run); if (hm) G.bind(u.HM, 4, hm); gl.uniform4f(u.HB, ...hb); gl.uniform1f(u.WIN, win ? 1 : 0); gl.uniform1f(u.WK, win ? 1.9 : 0); gl.uniform4fv(u.Z, words.z); gl.uniform1fv(u.ZK, words.k); gl.uniform1i(u.ZN, win ? 0 : words.n); G.full();
    } else {
      const g = cfg.hand(Object.assign(E, { D, W, H, set: s.name, mats: s.mats, sun: L.now, far: s.far, haze: s.haze, pose: c.p, vp: c.vp, ivp: c.ivp, svp: L.svp, near: c.n, end: c.f, px: c.px, g0: v.gb.g0, g1: v.gb.g1, gz: v.gb.gz, shadow: L.t, N: L.N, hm, hb, win: win ? S.focusK : 0, off: [v.b.x, v.b.y], tick, run: win ? 0 : run, z: words.z, zk: words.k, zn: win ? 0 : words.n, fbo: f, box: [0, 0, v.b.w, v.b.h], all })); if (g && g.next) yield* g;
    }
    const u = into(sh.fd, v.b, P.carry()); where(u, v.b); G.bind(u.GZ, 0, v.gb.gz); if (cfg.slide) G.bind(u.G0, 1, v.gb.g0); G.full();
    sh.used.fill(0); sh.cams.fill(null); sh.cams[0] = c; sh.used[0] = 1; sh.still[0] = 0; sh.slid = v.gb.slid; sh.deep = false; v.fresh = true;
  }
  /* where what moves by itself is not any more where it was drawn, seen from c. Nothing if that is too much of the page, or if it cannot be said what
     else is another by that */
  const amiss = (v, c, now) => { const l = now ? gathered(strayed(now, v.gb.of === c.s && v.gb.laid, c), v.b, 0.25) : []; return l && l.length && c.s.cast === true ? null : l; };
  /* A new drawing behind the one on show, for what one will see when it is done: a part of it in each frame. Then it comes to the front,
     and if it is of another place, when one has come there (`here`: the set one sees now). That is in so many ms */
  function* round(v, c, r, ms, here) {
    const sh = v.back || (v.back = Sheet(v)); sh.used.fill(0); sh.cams.fill(null); v.owes = null; shine(c, ms); sh.as = asOf; sh.run = r; sh.lit = lids(); sh.at = v.at;
    /* (as long as one looks from much the same place, what is where is there already) */
    const gb = v.gb, now = c.s.live && lay(c.s, c.p), l = own && gb.of === c.s && apart(c, gb.cam) < 0.5 * D ? amiss(v, gb.cam, now) : null; if (l) c = gb.cam; if (!l || l.length) survey(gb, c, now, l); yield;
    if (own) for (let i = 0; i < v.n; i++) { ink(sh, r, i); yield; } else yield* handed(v, sh, true); if (!(sh.lit &= lids())) return;   /* (the eye turned meanwhile, all at once) */
    sh.cam = c; if (!drawn && !v.calm) deepen(sh); while (here && v.front.cam && here() !== c.s) yield;
    v.back = v.front; v.front = sh; v.due.length = 0; v.past = !!v.owes; v.landed = v.fresh = true; if (own && v.ground.as !== c.s) paper(v, c.s);
  }
  const whole = (v, c, r) => { v.job = null; for (const g = round(v, c, r, 0); !g.next().done;); };
  const forth = (v, n) => { for (; n > 0 && v.job; n--) if (v.job.next().done) v.job = null; };
  /* how far the drawing on show is from what one should see by now, where that is most */
  const strays = (sh, c) => { let d = 0; for (let k = 0; k < SLOTS; k++) if (sh.used[k]) d = Math.max(d, apart(c, sh.cams[k])); return d; };
  /* One frame's work on a view. c: what is to be seen of it now; then(ms): what will be, so much later; runs(ms): how fast one is carried
     then; haste: something in the place itself moves.
     While hardly anything goes by (calm) the drawing on show is mended where it is, a part of it at each beat, seen from where one is
     then, and is shown as it is: it is off by less than the hand trembles. When one moves it is shown from where one is, and as soon
     as that is too far from where it was drawn, or anything else about it is not right any more, another is made behind it */
  function work(v, c, then, runs, beat, haste) {
    const sh = v.front, gb = v.gb, s = c.s, r = runs(0), was = v.calm, ms = pulse, l = own ? v.n + 2 : 3, carried = v === main ? run > 0 : r > 0, turns = v === main && own && askew(s) > (dusk ? 0.02 : 1e-3), n = many(l, haste ? 50 : Math.min(turns || s.cast || bent(s.name) ? 100 : 130, carried ? 1000 / (cfg.moveFps || 8) : 130)), span = l / n * ms;   /* (what is another at each beat has to be there before the next; and so has the ink while it comes back) */
    v.calm = apart(c, v.was) * 1000 / ms < 10 * D && apart(then(300), c) < 1.2 * D; v.was = c; if (!v.calm) sh.still.fill(0);
    if (V.hold || drawn || (last && !sh.cam && S.now - last.at > 250)) { if (beat || !sh.cam) whole(v, c, r); return; }   /* (while somebody pulls at the window the sheets are new again and again) */
    const wrong = !sh.cam || s !== sh.cam.s || sh.as !== asOf || !r !== !sh.run || Math.abs(r - sh.run) > 0.03 || turns || (lids() & ~sh.lit) !== 0, anew = () => { v.job = round(v, then(span * (v.calm ? 1 : 1.5)), runs(span), span, () => then(0).s); };
    if (!v.job && (wrong || strays(sh, c) > (v.calm ? (was ? 4 : 1.5) : 5) * D || (v.owes && beat && !v.calm))) anew();
    if (v.job) { forth(v, n); return; } if (!v.calm) return;
    if (beat) {
      /* the few things that move by themselves, the camera's own drift, and words that stand elsewhere by now */
      const to = apart(c, gb.cam) > (own ? 0.5 : 0.25) && (!own || slotOf(sh, c) >= 0) ? c : gb.cam, now = s.live ? lay(s, c.p) : null, l = amiss(v, to, now);
      if (!l) { anew(); forth(v, n); return; }
      if (to !== gb.cam) { shine(to, 0); survey(gb, to, now); } else if (l.length) survey(gb, to, now, l);
      if (!own) { v.job = handed(v, sh, false); forth(v, 1); return; }
      for (const q of l) ink(sh, sh.run, 0, grown(q, 6 * D, v.b));
      if (v.owes) { const l = gathered(v.owes, v.b, 0.45); if (!l) { anew(); return; } for (const q of l) ink(sh, sh.run, 0, q); v.owes = null; v.past = false; }
      sh.lit &= lids(); v.due.length = 0; for (let i = 0; i < v.n; i++) if (turn(i, sh.tick[i]) !== turn(i, tick) || apart(c, sh.from[i]) > 1.5 * D) v.due.push(i); if (v.due.length > 1) v.due.sort((a, b) => sh.tick[a] - sh.tick[b]);
    }
    for (let i = Math.min(v.due.length, many(v.n, 130)); i > 0; i--) ink(sh, sh.run, v.due.shift());
  }
  /* places on the page that lie close together are one; nothing if they are more of it than `most` */
  function gathered(l, b, most) {
    if (!l) return null; const out = []; let all = 0;
    for (const r of l) {
      let x0 = Math.max(0, Math.floor(r[0] - 1)), y0 = Math.max(0, Math.floor(r[1] - 1)), x1 = Math.min(b.w, Math.ceil(r[2] + 1)), y1 = Math.min(b.h, Math.ceil(r[3] + 1)), i = 0; if (x1 <= x0 || y1 <= y0) continue; const a = (x1 - x0) * (y1 - y0);
      for (; i < out.length; i++) { const o = out[i], X0 = Math.min(o[0], x0), Y0 = Math.min(o[1], y0), X1 = Math.max(o[2], x1), Y1 = Math.max(o[3], y1); if ((X1 - X0) * (Y1 - Y0) < ((o[2] - o[0]) * (o[3] - o[1]) + a) * 1.2 + 900) { o[0] = X0; o[1] = Y0; o[2] = X1; o[3] = Y1; break; } }
      if (i === out.length) out.push([x0, y0, x1, y1]);
    }
    for (const q of out) all += area(q); return all > b.w * b.h * most ? null : out;
  }

  /* ---------- on the page ---------- */
  /* A view's sheet, seen from c. Between two inkings each part of it is moved to where it belongs by now; what is seen through the φ is shown
     as far as that is open */
  const SAME = new Float32Array([1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1]), NOW = new Float32Array(16 * SLOTS + 16); NOW.set(SAME, 16 * SLOTS);
  /* the drawing by day and that by night; where one of them has not been drawn yet the other stays on show */
  const pair = (u, sh) => { const l = own ? sh.lit : 0, a = sh.eyes[l === 2 ? 1 : 0].t; G.bind(u.PIC, 0, a); if (!own) return; G.bind(u.NGT, 3, l > 1 ? sh.eyes[1].t : a); if (l < 3) gl.uniform1f(u.NIGHT, l - 1); };
  function put(v, c, out) {
    const sh = v.front, s = sh.cam.s; let warp = 0, n = 0, one = 0; if (!drawn) for (let k = 0; k < SLOTS; k++) if (sh.used[k]) { n++; one = k; if (!sh.still[k] && apart(c, sh.cams[k]) > (v.calm ? 0.5 : 0.02)) warp = 1; }
    const many = n > 1 || !!s.pins; if (warp && !stands(P.show(many ? 2 : 1, v === main ? 0 : 1))) warp = 0;
    if (warp) { deepen(sh); if (many) { warp = 2; for (let k = 0; k < SLOTS; k++) if (sh.used[k]) NOW.set(sh.still[k] ? SAME : mul(sh.cams[k].vp, c.back, TO), k * 16); } else mul(sh.cams[one].vp, c.back, NOW); }
    const u = into(out, page, P.show(warp, v === main ? 0 : 1)); where(u, v.b); seenIn(u, sh.cam); pair(u, sh); G.bind(u.DEP, 1, sh.dep);
    if (v !== main) { within([v.b.x, v.b.y, v.b.x + v.b.w, v.b.y + v.b.h]); G.bind(u.HM, 6, hm); gl.uniform4f(u.HB, ...hb); gl.uniform1f(u.WK, S.focusK); }
    if (warp) { G.bind(u.NEARBY, 2, sh.least[2]); gl.uniformMatrix4fv(u.NOW, false, warp > 1 ? NOW : NOW.subarray(0, 16)); gl.uniform1f(u.KEEN, v.calm ? 1e3 : 2.5); }
    if (own) { colours(u); G.bind(u.PAGE, 4, v.ground.tex); G.bind(u.NOISE, 5, noise.t[0]); gl.uniform1f(u.PAST, v.past || sh.led ? 1 : 0); if (lays && v === main && cfg.layUniforms) cfg.layUniforms(gl, u, S, D, G, null, homeward()); }
    else { if (cfg.slide) gl.uniform2f(u.SLIP, 0, s.page ? (sh.slid - cfg.slide(S, s.name)) * D : 0); if (cfg.layUniforms) cfg.layUniforms(gl, u, S, D, G, sh.eyes[0].f); }
    G.full(); gl.disable(gl.SCISSOR_TEST); v.fresh = false;
  }
  /* what a journey draws on: what is where, how the hand sways, how far a picture is to be moved, and two sheets for the pictures */
  function* packed() {
    if (!key) { const w = Math.ceil(W / 4), h = Math.ceil(H / 4), W8 = Math.ceil(over.w / 8), H8 = Math.ceil(over.h / 8), k = sites(over, true), t = [G.tex(w, h), G.tex(W8, H8, FLOATS ? { internal: gl.RG16F, format: gl.RG, type: gl.HALF_FLOAT } : {})], f = t.map((q) => G.fbo(q)); k.t.push(...t); k.f.push(...f); key = Object.assign(k, { sway: { t: t[0], f: f[0], w, h, at: -1 }, shift: { t: t[1], f: f[1], w: W8, h: H8 } }); yield; }
    for (const k of ['front', 'back']) for (const e of eyes()) if (key && !(way[k] && way[k].eyes[e])) { eyeOf(way[k] || (way[k] = Sheet({ b: over, n: 0 }, true)), e); yield; }
  }
  /* A picture of the way, as it will be seen from c: what is where, and then the lines, each half of the page for itself. Then it comes to the front */
  function* along(c) {
    for (const g = packed(); !g.next().done;); c = camera(c.p, c.s, over); const q = key.sway, sh = way.back, { w, h } = over; if (q.at !== tick) { q.at = tick; const u = into(q.f, q, P.sway()); where(u, page); gl.uniform1f(u.TK, tick % 5040); G.bind(u.PH, 1, noise.t[1]); G.full(); if (shaded() && !main.job) follow(c); }
    survey(key, c, c.s.live && lay(c.s, c.p)); yield; const l = eyes(), sees = mul(camera(ahead(c.p), c.s, page).vp, c.ivp); let n = l.length * 2;
    for (const e of l) for (let i = 0; i < 2; i++) {
      const u = into(eyeOf(sh, e).f, over, P.go(e)); where(u, over); colours(u); seenIn(u, c); gl.uniform1f(u.WEIGHT, LOOK.weight || 7); gl.uniform1f(u.LEAVE, shaded()); gl.uniformMatrix4fv(u.SEES, false, sees); G.bind(u.KEY, 0, key.g0); G.bind(u.SWAY, 1, q.t); G.bind(u.PAGE, 2, main.ground.tex);
      if (e && cfg.beam) { const m = cfg.beam(S, c.s.name, c.p), d = m && m.from ? side(c.s, m, S.night) : lampFor(c.s, page).now; gl.uniformMatrix4fv(u.IVP, false, c.ivp); gl.uniform3fv(u.EYE, c.p.eye); gl.uniform3fv(u.SUN, d); gl.uniform1f(u.PX, c.px); falls(u, m, d); }
      within([0, i ? h >> 1 : 0, w, i ? h : h >> 1]); G.full(); gl.disable(gl.SCISSOR_TEST); if (--n) yield;
    }
    sh.cam = c; sh.lit = l.reduce((a, e) => a | 1 << e, 0); sh.deep = false; deepen(sh); way.back = way.front; way.front = sh; way.on = true;
  }
  /* One frame's work on them: a new picture as soon as what one sees has gone by some 36 px from where it was drawn, sixteen times a second at
     most, and as often as the hand trembles at least; each for the middle of the time in which it will be on show */
  function ride(then) {
    const l = 1 + 2 * eyes().length, ms = pulse;
    if (!way.job && way.i >= way.f) {
      const f = Math.ceil(l / many(l, 45)); way.f = way.on ? Math.max(f, Math.round(Math.min(1000 / (cfg.moveFps || 8), Math.max(60, 72 * D * ms / Math.max(apart(then(ms), then(0)), 1e-3))) / ms)) : f;
      way.i = way.done = 0; way.job = along(then((Math.floor(way.f * (l - 1) / l) + (way.f - 1) / 2) * ms));
    }
    for (way.i++; way.job && way.done < Math.ceil(way.i * l / way.f); way.done++) if (way.job.next().done) way.job = null;
  }
  const alight = () => { way.on = false; way.job = null; way.i = way.f = 0; };
  /* the one on show, moved to where it is seen from c; as much of it as k says, over whatever is there */
  function go(c, out, k) {
    const sh = way.front, p = sh.cam, q = key.shift; let u = into(q.f, q, P.shift()); gl.uniform2f(u.R, over.w, over.h); G.bind(u.NEARBY, 0, sh.least[1]); gl.uniformMatrix4fv(u.NOW, false, mul(camera(c.p, p.s, over).vp, p.back)); G.full();
    u = into(out, page, P.show(3, 0)); where(u, over); seenIn(u, p); colours(u); pair(u, sh); G.bind(u.DEP, 1, sh.dep); G.bind(u.NEARBY, 2, q.t); G.bind(u.PAGE, 4, main.ground.tex); G.bind(u.NOISE, 5, noise.t[0]); gl.uniform1f(u.KEEN, 2.5); if (lays && cfg.layUniforms) cfg.layUniforms(gl, u, S, D, G, null, homeward());
    if (k < 1) { gl.enable(gl.BLEND); gl.blendColor(0, 0, 0, k); gl.blendFunc(gl.CONSTANT_ALPHA, gl.ONE_MINUS_CONSTANT_ALPHA); } G.full(); gl.disable(gl.BLEND);
  }
  let shown = null; const shownAs = { h: null, blind: false }, sight = (c) => ({ vp: c.vp, near: c.n, far: c.f, pose: c.p });
  /* the page as it was in the place one leaves (see cfg.part), and a sheet for the next one, if one turns round while it goes */
  const gone = { a: null, b: null, k: 1, wait: 0, x: 0 }, spare = () => { const t = G.tex(W, H); return { t: [t], f: [G.fbo(t)] }; };
  function leaves() {
    const mine = typeof cfg.part === 'string'; if (!shown || last || (mine ? !stands(P.part()) : !pic)) return; const o = gone.b || (gone.b = spare()), h = shownAs.h && hole && hole.front.cam ? shownAs.h : null;
    if (gone.k > 0 || !gone.a) { if (!mine) copy(pic.f[0], W, H, o.f[0], W, H); else { if (!all(shown, h, shownAs.blind, o.f[0])) return; if (gone.k < 1) parts(o.f[0]); } gone.b = gone.a; gone.a = o; } gone.k = gone.wait = 0; gone.x = (S.seal.x + S.seal.s / 2) * D;
  }
  function parts(out) {
    const u = into(out, page, P.part()); where(u, page); colours(u); G.bind(u.WAS, 0, gone.a.t[0]); gl.uniform1f(u.K, gone.k); gl.uniform1f(u.FROMX, gone.x); gl.uniform1f(u.NIGHT, darkness()); gl.uniform1f(u.T, tick % 5 * 0.37);
    gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA); G.full(); gl.disable(gl.BLEND);
  }
  /* all that is seen from c, onto `out` */
  function all(c, h, blind, out) {
    const k = way.on ? rush * rush * (3 - 2 * rush) : 0, f = main.front.cam, next = blind && main.fresh && tm >= (from ? from.mid : 0.5) && !!f && f.s === c.s, inked = k < 1 && (!blind || next);
    if (inked && !f || last && h && !(hole && hole.front.cam)) { if (last) paste(); return false; } if (last) { give(last); last = null; }
    if (inked) put(main, next ? f : f.s === c.s ? c : camera(c.p, f.s, page), out); if (k > 0) go(c, out, k); if (h && hole && hole.front.cam) put(hole, hole.front.at === hole.at ? h : hole.front.cam, out); return true;
  }
  function show(c, h, blind) {
    const out = pic ? pic.f[0] : null; if (!all(c, h, blind, out)) return; if (gone.k < 1 && typeof cfg.part === 'string') parts(out);
    if (pic) {
      if (from) ease(tm); if (typeof cfg.post === 'function') cfg.post({ G, gl, S, D, W, H, pic: pic.t[0], w: cv.width, h: cv.height, to: null, tick, was: gone.a && gone.k < 1 ? gone.a.t[0] : null, left: gone.k });
      else { gl.bindFramebuffer(gl.FRAMEBUFFER, null); gl.viewport(0, 0, cv.width, cv.height); const u = P.post().use().u; G.bind(u.PIC, 0, pic.t[0]); gl.uniform2f(u.R, cv.width, cv.height); gl.uniform1f(u.D, cv.width / S.w); gl.uniform1f(u.T, tick % 5 * 0.37); gl.uniform1f(u.NIGHT, S.night); if (cfg.postUniforms) cfg.postUniforms(gl, u, S, D); G.full(); }
    }
    shown = c; shownAs.h = h; shownAs.blind = blind; if (cfg.after && main.gb.cam) cfg.after(S, { G, gl, D, W, H, tick, cv, view: sight(c), depth: main.gb.gz, from: main.gb.cam.vp });
  }

  /* ---------- frame by frame ---------- */
  let focusName = '', shownFocus = 0, scrolled = 0, rush = 0, reachedTo = 0, eyed = 0;
  const FPS = +(V.q.get('fps') || 0);
  /* three rates for what trembles: at rest; while something in the place moves; and while one is carried, when nothing on the sheet
     stays where it was: then on threes, as a cartoon is drawn. More drawings than that would flash */
  const slow = U.held(FPS || cfg.fps || 9), quick = U.held(FPS || cfg.busyFps || 18), threes = U.held(FPS || cfg.moveFps || 8);
  const goes = (st) => (cfg.place && cfg.place(st)) || (st.route && cfg.sets[st.route] ? st.route : st.route ? 'book' : 'home');
  const sees = (ms) => { const l = look(ms); return camera(l.p, l.s, page); };
  /* what stands behind the door one reaches for */
  const behind = (ms) => { const q = pose(focusName + '~'); return camera(moved(q, 0.6, ms), build(q.set.replace('~', '')), gap); };
  const reached = (st) => st.focusK > 0.01 && focusName && at === 'home' && there(pose(focusName + '~').set.replace('~', '')) && stands(P.show(0, 1), P.show(own ? 2 : 1, 1));
  /* can one set out? */
  const rides = () => !own || V.hold || stands(P.sway(), P.shift(), P.show(3, 0), ...eyes().map((e) => P.go(e)));
  /* what the first drawing needs is asked for together, and made beside the page */
  if (cfg.setup) cfg.setup(G, FLOATS); P.what(); P.dark(); P.key(); P.show(0, 0); if (OWN.length) P.whatOwn(); if (drawn) P.hand(); if (!drawn) P.least(); if (!own) P.carry(); if (typeof cfg.post === 'string') P.post();
  if (own) { P.noises(); P.mask(); P.ground(); for (const e of eyes()) P.ink(e, false, bent(pose(goes(S)).set)); }
  yield G.compiled;
  return {
    cv, resize,
    /* before anybody looks: the place one will be in, and its first drawing */
    *ready(st) {
      fitW = st.w; fitH = st.h; at = goes(st); yield* prepare(pose(at).set); yield* fathom(at); goal = pose(at);
      for (let v = null; v !== main;) { v = main; const c = sees(0); zones(); rewritten(true); if (own) paper(v, c.s); yield 0; for (const g = round(v, c, 0, 0); v === main && !g.next().done;) yield 0; if (v === main) show(c); }
    },
    /* and when nothing moves: what a way to another place and an eye that turns need, and all the other places, the one whose door one reaches for first */
    *later() {
      const e = eyes()[0], bends = [...new Set(Object.keys(cfg.sets).map(bent))], l = [P.show(1, 0), P.show(0, 1), P.show(1, 1)]; if (typeof cfg.part === 'string') l.unshift(P.part());
      if (own) { l.unshift(P.sway(), P.go(e), P.shift(), P.show(3, 0), P.show(2, 0)); l.push(P.show(2, 1), ...bends.flatMap((b) => [P.ink(e, false, b), P.ink(1 - e, false, b)]), P.go(1 - e)); } yield G.compiled;
      aside(); const t = G.tex(1, 1), o = G.tex(1, 1), f = G.fbo(o); for (const q of l) { gl.useProgram(q.p); for (let i = 0; i < 7; i++) { gl.activeTexture(gl.TEXTURE0 + i); gl.bindTexture(gl.TEXTURE_2D, t); } if (q.u.SM) G.bind(q.u.SM, 14, Object.values(sets)[0].lamps[0].t); G.warm(q, f); yield 0; } [t, o].forEach((t) => gl.deleteTexture(t)); gl.deleteFramebuffer(f);
      const seen = (n) => n && pose(n).set.replace('~', ''); for (let n; (n = [focusName, ...Object.keys(cfg.sets)].map(seen).find((n) => cfg.sets[n] && !sets[keyOf(n)]));) yield* prepare(n);
      if (own) for (const g = packed(); !g.next().done;) yield 0; if (!hole && gap.w) hole = View(gap, 1);
      for (const v of [main, hole]) for (const k of ['front', 'back']) for (const e of own ? eyes() : [0]) if (v && (v === main || v === hole)) { eyeOf(v[k] || (v[k] = Sheet(v)), e); yield 0; }
      for (const n of Object.keys(cfg.sets).flatMap((n) => [n, n + '~'])) if (!nears[n]) yield* fathom(n);
    },
    frame(st, dt, now) {
      const ms = dt * 1000, want = goes(st), stays = want === at && !from && goal; took[st.n % 3] = ms; pulse = Math.max(V.beat.ms, Math.min(...took)); if (owed && !travels()) resize();
      if ((fitW !== st.w || fitH !== st.h) && (!fitW || performance.now() - fitAt > 260)) { fitW = st.w; fitH = st.h; }
      if (want !== at) { going = rides() ? 1 : 0; const p = from ? mixP(from.p, pose(at), ease(tm)) : pose(at), cut = cfg.part && cfg.cut && !V.hold ? cfg.cut(at, want) || 0 : 0; from = { p, set: from && tm < from.mid ? from.set : p.set || pose(at).set, mid: cut || 0.5, cut: !!cut, left: false }; at = want; tm = 0; moveMs = st.t < 0.6 || V.hold ? 1 : cfg.moveMs || 2000; main.job = null; }
      /* a place that is not built yet when one sets out is built on the way there; one goes slower and slower towards the middle, where one would see it, until it is */
      goal = pose(at); const built = there(goal.set); if (from) { going += ((!rides() ? 0 : built ? 1 : clamp((from.mid * 0.8 - tm) * 5)) - going) * (1 - Math.exp(-ms / 90)); tm = clamp(tm + ms / moveMs * going); if (tm >= 1) from = null; else if (from.cut && !from.left && tm >= from.mid) { leaves(); from.left = true; } } else if (gone.a && gone.k >= 1) { give(gone.a, gone.b); gone.a = gone.b = null; }
      if (stays && goal.laps !== stays.laps) { const n = goal.laps - stays.laps, d = goal.lap.map((v) => v * n); again(d); stays.eye = stays.eye.map((v, i) => v + d[i]); stays.look = stays.look.map((v, i) => v + d[i]); } drifts(stays, ms);
      /* what a world lays over the sheet is drawn before anything of the kit's is under way */
      const c = sees(0), stirs = !!(cfg.stir && cfg.stir(st, { D, W, H, view: sight(c) }));
      /* (how much of its ink a sheet lacks for that: none in the kit's own hand, see `rush` below) */
      const runs = own ? () => 0 : (ms) => later(going > 0 ? pace(tm + ms / moveMs) : 0, ms), w = going > 0 ? pace(tm) : 0, blind = !!(from && cfg.blind && cfg.blind(st, tm)); run = V.hold ? 0 : later(w, ms); if (!blind) main.ahead = false;
      dusk = ms > 0 ? (st.night - dark) / ms : 0; dark = st.night;
      if (st.focus >= 0 && st.focusK > 0) { const n = st.doors[st.focus].id; if (cfg.sets[n] || cfg.sets[n + '~'] || n === 'me') focusName = n; }
      const moves = !!(cfg.busy && cfg.busy(st)), busy = moves || Math.abs(st.focusK - shownFocus) > 0.001 || Math.abs((st.scroll || 0) - scrolled) > 1 || document.documentElement.classList.contains('v-turning');
      const beat = (from || run > 0 ? threes : busy ? quick : slow)(now); if (beat) { tick++; shownFocus = st.focusK; scrolled = st.scroll || 0; if (moves || bent(goal.set)) asOf++; }
      /* the drawing of the eye that is not on show is kept for a while, in case it turns back */
      if (st.night > 0 && st.night < 1) eyed = now; else if (own && eyed && now - eyed > 10000) { eyed = 0; for (const v of [main, hole, way]) for (const s of v ? [v.front, v.back] : []) forget(s, 1 - eyes()[0]); }
      /* the ground, where the words are not where they were */
      const g = main.ground; zones(ms); let r = rewritten(beat); if (r) { r = gathered(r, page, 1) || [[0, 0, W, H]]; if (!r.length) r = null; }
      if (own && (r || !g.as)) { const s = rush < 1 && main.front.cam ? main.front.cam.s : c.s; paper(main, s, g.as === s ? r : null); if (r) { main.past = true; main.owes = (main.owes || []).concat(r); } }
      /* while one is carried fast nothing is inked; what one will see on arrival is behind it in time. The ink does not go at once, or a dark place would
         flash: only where the next place is there soon (cfg.cut) and what was here is laid over it (cfg.part) can it go quicker. And as evenly it comes
         back: every sheet has all of its ink, and the last lines of the way lie over it, less and less (rush). Where each sheet had more ink than
         the one before, the blacks were there from one sheet to the next */
      const l = own ? main.n + 2 : 3, lead = l / many(l, 130) * pulse, fast = own && from && going > 0 && w > 0.999 && pace(tm + lead / moveMs) > 0.999;
      if (blind) {   /* nothing of the drawing is to be seen: what one will see after that is drawn meanwhile */
        if (!main.ahead && built) { let t = tm; while (t < 1 && cfg.blind(st, t)) t += 0.01; const d = (t - tm) * moveMs; main.ahead = true; main.job = round(main, sees(d), runs(d), d); }
        forth(main, many(l, 130));
      } else if (fast) { ride(sees); if (way.on) rush = main.front.cam ? Math.min(1, rush + ms / (from && from.cut && from.mid < 0.2 ? 180 : 460)) : 1; main.landed = main.calm = false; main.front.still.fill(0); main.job = null; if (rush === 1 && g.as !== c.s) paper(main, c.s); }
      else {
        if (rush > 0) { ride(sees); if (main.landed) rush = Math.max(0, rush - ms / 600); else if (!main.job) main.job = round(main, sees(lead * 1.5), runs(lead), lead, () => sees(0).s); } if (rush === 0) alight();
        work(main, c, sees, runs, beat, moves);
      }
      let h = null; if (reached(st)) { if (!hole) hole = View(gap, 1); h = behind(0); if (hole.at !== focusName) { hole.at = focusName; hole.job = hole.was = null; hole.front.as = -1; } if (own && !(hole.front.lit & lids())) hole.front.cam = null; if (own && hole.ground.as !== h.s) paper(hole, h.s); work(hole, h, behind, () => 0, beat); }
      const leaving = gone.a && gone.k < 1; if (leaving) { const s = rush < 1 ? main.front.cam && main.front.cam.s : way.on && way.front.cam && way.front.cam.s; if (gone.k > 0 || s === c.s || (gone.wait += ms) > 1500) gone.k = Math.min(1, gone.k + ms / (cfg.partMs || 700)); if (!gone.k && typeof cfg.part === 'string') return; }
      if (leaving || beat || stirs || r || rush > 0 || main.fresh || (h && hole.fresh) || !shown || (st.night > 0 && st.night < 1) || Math.abs(st.focusK - reachedTo) > 0.001 || (!main.calm && apart(c, shown) > 0.02)) { reachedTo = st.focusK; show(c, h, blind); }
    },
    still(x, w, h) { show(shown || sees(0), reached(S) && hole ? behind(0) : null); x.drawImage(cv, 0, 0, w, h); },
    destroy() { G.end(); },
    /* where a point of the set on show stands on the page, and how far off it is (as last drawn) */
    seen(q) { if (!shown) return null; const m = shown.vp, c = [0, 1, 3].map((i) => m[i] * q[0] + m[4 + i] * q[1] + m[8 + i] * q[2] + m[12 + i]); return c[2] <= 0 ? null : [(c[0] / c[2] * 0.5 + 0.5) * S.w, (0.5 - c[1] / c[2] * 0.5) * S.h, c[2]]; },
    depth() { return (from ? mixP(from.p, pose(at), ease(tm)) : pose(at)).eye[1]; },
    /* how large the sheet is, in pixels, and how many of them are one of the page's */
    get sheet() { return { D, W, H }; },
    get count() { return Object.fromEntries(Object.entries(sets).map(([k, s]) => [k, s.n])); },
  };
}
