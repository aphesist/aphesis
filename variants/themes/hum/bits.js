/* the parts the neighbourhood is made of. One unit is ten centimetres. */
const SEED = 1998, { lerp, clamp } = U;
/* between a phone and a desktop every page of the site changes over at a width of its own: the book when it is taller than it is
   wide, the music under 900. What is laid under their parts has to change over with them */
const UP = (S) => S.phone || S.w <= S.h, SLIM = (S) => S.w < 900;
const add3 = (a, b, k = 1) => [a[0] + b[0] * k, a[1] + b[1] * k, a[2] + b[2] * k], sub3 = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]], nrm = (v) => { const m = Math.hypot(v[0], v[1], v[2]) || 1; return [v[0] / m, v[1] / m, v[2] / m]; };
const crs = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]], dot3 = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
const mix3 = (a, b, t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t];
const spin = (q, v) => { const [x, y, z, s] = q, c = [y * v[2] - z * v[1] + s * v[0], z * v[0] - x * v[2] + s * v[1], x * v[1] - y * v[0] + s * v[2]]; return [v[0] + 2 * (y * c[2] - z * c[1]), v[1] + 2 * (z * c[0] - x * c[2]), v[2] + 2 * (x * c[1] - y * c[0])]; };
/* a turn from three axes, or about one */
function axes(X, Y, Z) {
  const a = X[0], b = X[1], c = X[2], d = Y[0], e = Y[1], f = Y[2], g = Z[0], h = Z[1], i = Z[2], t = a + e + i; let s;
  if (t > 0) { s = Math.sqrt(t + 1) * 2; return [(f - h) / s, (g - c) / s, (b - d) / s, s / 4]; }
  if (a > e && a > i) { s = Math.sqrt(1 + a - e - i) * 2; return [s / 4, (d + b) / s, (g + c) / s, (f - h) / s]; }
  if (e > i) { s = Math.sqrt(1 + e - a - i) * 2; return [(d + b) / s, s / 4, (h + f) / s, (g - c) / s]; }
  s = Math.sqrt(1 + i - a - e) * 2; return [(g + c) / s, (h + f) / s, s / 4, (b - d) / s];
}
const about = (v, a) => { const s = Math.sin(a / 2); return [v[0] * s, v[1] * s, v[2] * s, Math.cos(a / 2)]; };
const RX = (a) => about([1, 0, 0], a), RY = (a) => about([0, 1, 0], a), RZ = (a) => about([0, 0, 1], a);

/* ---------- shapes that are turned or folded, for ink.js (cfg.meshes) ---------- */
const arcs = (n, f) => Array.from({ length: n + 1 }, (_, i) => f(i / n));
/* a flat shape from its outline, seen from both sides */
const cutOut = (P) => {
  const l = P.slice(), o = [], X = (a, b, c) => (b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0]); if (l.reduce((s, p, i) => s + p[0] * l[(i + 1) % l.length][1] - l[(i + 1) % l.length][0] * p[1], 0) < 0) l.reverse();
  for (let n = 0; l.length > 2 && n < 200; n++) { const i = l.findIndex((b, j) => { const a = l[(j + l.length - 1) % l.length], c = l[(j + 1) % l.length]; return X(a, b, c) > 1e-9 && !l.some((p) => p !== a && p !== b && p !== c && X(a, b, p) >= 0 && X(b, c, p) >= 0 && X(c, a, p) >= 0); }); if (i < 0) break; const [a, b, c] = [l[(i + l.length - 1) % l.length], l[i], l[(i + 1) % l.length]].map((p) => [p[0], p[1], 0]); o.push([a, b, c], [a, c, b]); l.splice(i, 1); }
  return o;
};
/* both halves of an outline that is given from the top down the right side; m is the place in the middle where it begins */
const twice = (l, m) => cutOut([...l, ...l.map(([x, y]) => [-x, y]).reverse(), m]), EARS = [[0.46, -2.3], [0.7, -2.72], [0.64, -3.16], [0.3, -2.84], [0.12, -2.68]];
const SHAPES = {
  /* a bat that hangs by its feet from (0 0): asleep in its wings, with the claws of its thumbs beside its head; its body when they are open; one open wing */
  bats: { tris: twice([[0.07, 0], [0.2, 0.02], [0.2, -0.3], [0.38, -0.55], [0.6, -0.95], [0.78, -1.45], [0.85, -1.95], [1.02, -2.34], [0.8, -2.2], [0.6, -2.12], ...EARS], [0, -0.42]) },
  batb: { tris: twice([[0.07, 0], [0.19, 0.02], [0.2, -0.4], [0.36, -0.8], [0.46, -1.4], [0.44, -1.9], [0.3, -2.12], ...EARS], [0, -0.42]) },
  batw: { tris: cutOut([[0.2, -0.36], [0.34, -1.2], [0.32, -1.95], [1, -1.88], [1.68, -2.3], [1.76, -2.66], [1.92, -2.24], [3.6, -1.7], [2.72, -1.22], [2.9, -0.5], [2, -0.74], [1.8, -0.04], [1.1, -0.52]]) },
  /* porcelain on a pin: a cap with a groove for the wire, three skirts, a foot */
  pin: { n: 18, lathe: [[0, 0.5], [0.15, 0.5], [0.22, 0.47], [0.22, 0.41], [0.14, 0.385], [0.14, 0.35], [0.3, 0.32], [0.46, 0.27], [0.5, 0.235], [0.5, 0.2], [0.42, 0.165], [0.2, 0.14], [0.19, 0.09], [0.32, 0.06], [0.46, 0.015], [0.5, -0.02], [0.5, -0.055], [0.42, -0.09], [0.2, -0.115], [0.19, -0.165], [0.32, -0.195], [0.46, -0.24], [0.5, -0.275], [0.5, -0.31], [0.42, -0.345], [0.17, -0.37], [0.15, -0.5], [0, -0.5]] },
  /* one skirt of a long string */
  skirt: { n: 36, lathe: [[0.13, 0.5], [0.15, 0.3], [0.24, 0.16], [0.38, 0.02], [0.47, -0.16], [0.5, -0.3], [0.485, -0.42], [0.45, -0.4], [0.42, -0.2], [0.36, -0.12], [0.33, -0.3], [0.3, -0.3], [0.26, -0.06], [0.2, -0.02], [0.18, -0.3], [0.13, -0.5]] },
  /* one of the many a serpent is strung of, and its head from the snout to the neck: laid flat it is an upper jaw or a lower one */
  rib: { n: 16, lathe: [[0.17, 0.5], [0.2, 0.3], [0.45, 0.1], [0.5, -0.04], [0.43, -0.16], [0.2, -0.22], [0.17, -0.5]] },
  snout: { n: 18, lathe: [[0, 0.5], [0.13, 0.49], [0.23, 0.43], [0.3, 0.3], [0.37, 0.1], [0.46, -0.1], [0.5, -0.24], [0.44, -0.37], [0.3, -0.46], [0, -0.5]] },
  /* the lid of a tank, with its flange */
  lid: { n: 28, lathe: [[0, 0.5], [0.16, 0.48], [0.3, 0.36], [0.41, 0.12], [0.43, -0.02], [0.5, -0.05], [0.5, -0.42], [0.45, -0.5], [0, -0.5]] },
  ball: { n: 14, lathe: arcs(9, (t) => [0.5 * Math.sin(t * Math.PI), 0.5 * Math.cos(t * Math.PI)]) },
  /* a bird's body: round breast, a tail's root at the end */
  drop: { n: 10, lathe: [[0, 0.5], [0.2, 0.46], [0.36, 0.34], [0.47, 0.14], [0.5, -0.04], [0.42, -0.24], [0.24, -0.4], [0.08, -0.5], [0, -0.5]] },
  /* a loudspeaker's horn: its back, its flare, its lip, and the inside again */
  horn: { n: 30, lathe: [[0, 0.5], [0.13, 0.5], [0.15, 0.46], [0.15, 0.24], [0.1, 0.2], [0.115, 0.05], [0.16, -0.12], [0.24, -0.27], [0.35, -0.39], [0.49, -0.47], [0.5, -0.5], [0.485, -0.49], [0.34, -0.38], [0.225, -0.24], [0.15, -0.09], [0.11, 0.06], [0, 0.07]] },
  /* a speaker's cone seen from in front: ring, roll, cone, cap */
  cone: { n: 32, lathe: [[0, -0.28], [0.1, -0.22], [0.155, -0.06], [0.16, -0.02], [0.18, 0], [0.39, 0.36], [0.415, 0.44], [0.44, 0.44], [0.455, 0.36], [0.47, 0.42], [0.5, 0.44], [0.5, 0.5]].reverse() },
  /* a leaf, seen from both sides */
  leaf: { tris: (() => { const P = arcs(9, (t) => { const i = Math.round(t * 9), a = i / 10 * Math.PI * 2, r = i % 2 ? 0.2 : 0.5; return [Math.sin(a) * r, Math.cos(a) * r, 0]; }), o = []; P.forEach((p, i) => { const q = P[(i + 1) % 10]; o.push([[0, 0, 0], q, p], [[0, 0, 0], p, q]); }); return o; })() },
  /* a wing: a long triangle with a notch, both sides */
  wing: { tris: [[[-0.18, 0, 0], [0.2, 0, 0], [-0.04, 0.5, 0]], [[-0.18, 0, 0], [-0.04, 0.5, 0], [-0.16, 0.44, 0]]].flatMap((t) => [t, [t[0], t[2], t[1]]]) },
  /* the end wall under a roof */
  gable: { tris: [[[-0.5, -0.5, 0.5], [0.5, -0.5, 0.5], [0, 0.5, 0.5]], [[-0.5, -0.5, -0.5], [0, 0.5, -0.5], [0.5, -0.5, -0.5]]] },
  /* a tube's glass: a sheet that bulges */
  glass: { tris: (() => { const n = 8, z = (x, y) => (1 - 4 * x * x) * (1 - 4 * y * y) * 0.5, nn = (x, y) => nrm([8 * x * (1 - 4 * y * y) * 0.5, 8 * y * (1 - 4 * x * x) * 0.5, 1]), o = []; for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) { const v = (a, b) => [a / n - 0.5, b / n - 0.5], A = v(i, j), B = v(i + 1, j), C = v(i + 1, j + 1), D = v(i, j + 1); [[A, B, C], [A, C, D]].forEach((t) => o.push([...t.map(([x, y]) => [x, y, z(x, y)]), t.map(([x, y]) => [x + 0.5, y + 0.5]), t.map(([x, y]) => nn(x, y))])); } return o; })() },
  /* a set's body, narrower at the back; open in front */
  shell: { tris: (() => { const F = 0.5, B = 0.33, f = [[-F, -F], [F, -F], [F, F], [-F, F]], b = [[-B, -0.42], [B, -0.42], [B, 0.3], [-B, 0.3]], o = []; for (let i = 0; i < 4; i++) { const j = (i + 1) % 4, a = [...f[i], 0.5], c = [...f[j], 0.5], d = [...f[j], 0.24], e = [...f[i], 0.24], g = [...b[j], -0.5], h = [...b[i], -0.5], uv = [[0, 0], [1, 0], [1, 1]], uw = [[0, 0], [1, 1], [0, 1]]; o.push([a, d, c, uv], [a, e, d, uw], [e, g, d, uv], [e, h, g, uw]); } o.push([[...b[0], -0.5], [...b[2], -0.5], [...b[1], -0.5]], [[...b[0], -0.5], [...b[3], -0.5], [...b[2], -0.5]]); return o; })() },
};

/* ---------- building ---------- */
/* a place is built in slices of a few milliseconds, beside whatever the page does meanwhile: a pause after each of these */
function* each(l, f) { for (let i = 0; i < l.length; i++) { f(l[i], i); yield; } }
/* the same for what is only counted; k of them between two pauses */
function* times(n, k, f) { for (let i = 0; i < n; i++) { f(i); if (i % k === k - 1) yield; } }
/* a builder standing somewhere else, turned and scaled */
function on(b, o, q, k) {
  k = k || 1; q = q || [0, 0, 0, 1]; const P = (x, y, z) => add3(o, spin(q, [x * k, y * k, z * k])), T = (l) => (l ? b.turn(q, l) : q);
  const g = {
    b, q, P, R: b.R, I: b.I, r: b.r, pick: b.pick, chance: b.chance, yaw: b.yaw, turn: b.turn, onto: b.onto,
    box(x, y, z, w, h, d, m, l, sd) { b.box(...P(x, y, z), w * k, h * k, d * k, m, T(l), sd); return g; },
    cyl(x, y, z, r, h, m, l, sd) { b.cyl(...P(x, y, z), r * k, h * k, m, T(l), sd); return g; },
    put(s, x, y, z, w, h, d, m, l, sd) { b.put(s, ...P(x, y, z), w * k, h * k, d * k, m, T(l), sd); return g; },
    pipe(a, c, r, m, sd) { b.pipe(P(...a), P(...c), r * k, m, sd); return g; },
    run(l, r, m, cut) { b.run(l.map((v) => P(...v)), r * k, m, cut); return g; },
    sag(a, c, drop, r, m, n) { b.sag(P(...a), P(...c), drop * k, r * k, m, n); return g; },
    on(x, y, z, l, kk) { return on(b, P(x, y, z), T(l), k * (kk || 1)); },
  };
  return g;
}
/* a smooth way through any places */
const curve = (l, n) => { const o = []; n = n || 8; for (let i = 0; i < l.length - 1; i++) { const a = l[Math.max(0, i - 1)], c = l[i], d = l[i + 1], e = l[Math.min(l.length - 1, i + 2)]; for (let s = 0; s < n; s++) { const t = s / n, t2 = t * t, t3 = t2 * t; o.push([0, 1, 2].map((j) => 0.5 * (2 * c[j] + (d[j] - a[j]) * t + (2 * a[j] - 5 * c[j] + 4 * d[j] - e[j]) * t2 + (3 * c[j] - a[j] - 3 * d[j] + e[j]) * t3))); } } o.push(l[l.length - 1]); return o; };
/* a square bar between two points, standing upright: w across, h high */
function bar(b, a, c, w, h, m, sd) { const Y = nrm(sub3(c, a)), X = nrm(crs(Y, Math.abs(Y[1]) > 0.98 ? [0, 0, 1] : [0, 1, 0])), Z = crs(X, Y); b.box(...mix3(a, c, 0.5), w, Math.hypot(...sub3(c, a)), h, m, axes(X, Y, Z), sd); }
/* a cable through points; its thickness may change along the way */
function cable(b, pts, r, m, sd) { const f = typeof r === 'function' ? r : () => r; for (let i = 1; i < pts.length; i++) { const t = (i - 0.5) / (pts.length - 1), a = pts[i - 1], c = pts[i], q = f(t), e = nrm(sub3(c, a)); b.pipe(add3(a, e, -q * 0.25), add3(c, e, q * 0.25), q, m === undefined ? 2 : m, sd === undefined ? 0.5 : sd); } }
/* a sleeve where two cables were joined: along pts, about place t */
function splice(b, pts, t, r, l, m) { const n = pts.length - 1, i = Math.min(n - 1, Math.floor(t * n)), p = mix3(pts[i], pts[i + 1], t * n - i), e = nrm(sub3(pts[i + 1], pts[i])); b.pipe(add3(p, e, -l / 2), add3(p, e, l / 2), r, m || 2); [-0.5, 0.5].forEach((k) => b.pipe(add3(p, e, l * k - l * 0.09), add3(p, e, l * k + l * 0.09), r * 1.22, m || 2)); }

/* the page as the camera sees it: places by pixel. ref is the sheet the numbers were measured on */
function Eye(p, w, h) {
  const e = p.eye, F = nrm(sub3(p.look, e)), R = nrm(crs(F, [0, 1, 0])), Up = crs(R, F), t = Math.tan(p.fov / 2), k = h / 2 / t;
  /* the same three as the card has them (see lookAt in ink.js): some thousand places are asked for in a second */
  const [r, v, f] = [R, Up, F].map((l) => l.map(Math.fround));
  /* a lens may be slid over the sheet (shift, see ink.js) */
  const ox = p.shift ? p.shift[0] * w / 2 : 0, oy = p.shift ? -p.shift[1] * h / 2 : 0;
  const E = {
    p, w, h, F, R, Up, k,
    at(x, y, d) { const X = (x - ox - w / 2) / (h / 2) * t * d, Y = -(y - oy - h / 2) / (h / 2) * t * d; return [e[0] + r[0] * X + v[0] * Y + f[0] * d, e[1] + r[1] * X + v[1] * Y + f[1] * d, e[2] + r[2] * X + v[2] * Y + f[2] * d]; },
    /* The same way, as far as an upright wall that is d off where the camera looks. What is put up on one wall lies in the same order there while the
       camera still looks up or down; by the depth alone a thin thing would be behind the board it is on, and gone, from a certain tilt on */
    on(x, y, d) { const a = E.at(x, y, 1), m = F[2] * d / (a[2] - e[2]); return [0, 1, 2].map((i) => e[i] + (a[i] - e[i]) * m); },
    /* the same way, as far as a height (or as high as another place) */
    level(x, y, q) { const a = E.at(x, y, 1), m = ((q.length ? q[1] : q) - e[1]) / (a[1] - e[1]); return mix3(e, a, m); },
    see(q) { const c = sub3(q, e), d = dot3(c, F); return [w / 2 + ox + dot3(c, R) / d * k, h / 2 + oy - dot3(c, Up) / d * k, d]; },
    /* how many units a pixel is, at a depth */
    u: (d) => d / k,
    /* a curve through three places of the page [x, y, depth], as points */
    bow: (a, m, c, n) => { const g = [0, 1, 2].map((i) => 2 * m[i] - (a[i] + c[i]) / 2); return arcs(n || 24, (s) => [0, 1, 2].map((i) => (1 - s) * (1 - s) * a[i] + 2 * s * (1 - s) * g[i] + s * s * c[i])).map((q) => E.at(...q)); },
    /* the same, through any number of places, smoothly */
    path: (l, n) => curve(l, n).map((q) => E.at(...q)),
  };
  return E;
}

/* What carries something of the page is laid by the page and not in the place, and goes with the camera, which is never quite still. It
   stays as it was laid for as long as that is off by less than one could see, at any of the depths ds; `n` says which laying it is */
function Fixed(...ds) {
  let E = null, n = 0; const off = (q, x, y, d) => { const a = q.see(E.at(x * q.w, y * q.h, d)); return Math.hypot(a[0] - x * q.w, a[1] - y * q.h) > 0.2; };
  return (p) => { const q = Eye(p, S.w, S.h); if (!E || E.w !== q.w || E.h !== q.h || ds.some((d) => off(q, 0, 0, d) || off(q, 1, 0.4, d) || off(q, 0.4, 1, d))) { E = q; E.n = ++n; } return E; };
}

/* ---------- things of the street ---------- */
/* porcelain on a crossarm; foot at the origin */
const pin = (g, h, w, m) => { g.cyl(0, 0.05 * h, 0, w * 0.13, h * 0.3, 1); g.put('pin', 0, h * 0.57, 0, w, h * 0.9, w, m === undefined ? 6 : m); };
/* a finned tank: middle of its bottom at the origin. The edge of every other fin is a hair higher than the fin: of two faces in one plane now the one
   would be seen and now the other */
function tank(g, r, h, fins) {
  g.cyl(0, h * 0.5, 0, r * 0.8, h, 1).cyl(0, h * 0.04, 0, r * 0.86, h * 0.05, 1).put('lid', 0, h * 1.045, 0, r * 2.12, h * 0.15, r * 2.12, 0);
  for (let i = 0; i < fins; i++) { const a = i / fins * Math.PI * 2, q = RY(-a); g.box(Math.cos(a) * r * 0.86, h * 0.52, Math.sin(a) * r * 0.86, r * 0.3, h * 0.86, r * 0.075, 0, q); if (i % 2) g.box(Math.cos(a) * r * 1.0, h * 0.52, Math.sin(a) * r * 1.0, r * 0.05, h * 0.861, r * 0.16, 0, q); }
}
/* a house: walls w along the ridge, d across, h to the eaves, rise of the roof; middle of its floor at the origin. far: without what is too small to be seen (its share of the dice is thrown all the same, so that what comes after stays where it was) */
function house(g, o) {
  const { w, d, h, rise } = o, ov = o.over === undefined ? 5 : o.over, sl = Math.hypot(d / 2 + ov, rise * (d / 2 + ov) / (d / 2)), an = Math.atan2(rise, d / 2), wall = o.wall === undefined ? 9 : o.wall, L = w + 2 * (o.side === undefined ? 3 : o.side);
  g.box(0, h / 2, 0, w, h, d, wall).put('gable', 0, h + rise / 2, 0, d, rise, w, wall, RY(Math.PI / 2));
  [1, -1].forEach((s) => {
    const q = RX(s * an), mid = [0, h + rise - Math.sin(an) * sl / 2 + 0.5, s * Math.cos(an) * sl / 2], gg = g.on(...mid, q), n = Math.max(3, Math.round(L / (o.rib || 2.9)));
    gg.box(0, 0, 0, L, 0.8, sl, 5); if (o.ribs !== 0) for (let i = 0; i <= n; i++) gg.cyl((i / n - 0.5) * L, 0.45, 0, 0.62, sl + 0.6, 5, RX(Math.PI / 2));
    if (o.rows) for (let j = 1; j < o.rows; j++) gg.box(0, 0.62, (j / o.rows - 0.5) * sl, L, 0.5, 0.35, 5);
    if (o.trim !== undefined) { gg.box(0, -0.9, s * (sl / 2 - 0.3), L, 1.1, 0.5, o.trim); [1, -1].forEach((e) => gg.box(e * (L / 2 - 0.2), -0.7, 0, 0.4, 0.9, sl, 1)); }
    [1, -1].forEach((e) => { for (let j = 0; j < sl / 2.4; j++) if (o.far) g.r(); else gg.cyl(e * (L / 2), 0.5, (j + 0.5) * 2.4 - sl / 2, 0.85, 2, 5, RX(Math.PI / 2 - 0.12 * s)); });
  });
  g.cyl(0, h + rise + 1.1, 0, 0.95, L + 0.6, 5, RZ(Math.PI / 2)); for (let i = 0; i <= L / 3; i++) if (o.far) g.r(); else g.cyl(-L / 2 + i * 3, h + rise + 1.15, 0, 1.2, 0.5, 5, RZ(Math.PI / 2));
}
/* a window with slats, its middle at the origin, facing +z */
function slats(g, w, h, n, m) { g.box(0, 0, 0, w, h, 0.3, 21); g.box(0, h / 2, 0.3, w + 1, 0.8, 0.8, m || 1).box(0, -h / 2, 0.35, w + 1.4, 0.8, 1, m || 1).box(-w / 2, 0, 0.3, 0.7, h, 0.7, m || 1).box(w / 2, 0, 0.3, 0.7, h, 0.7, m || 1).box(0, 0, 0.35, 0.6, h, 0.7, m || 1); for (let i = 0; i < n; i++) g.box(0, (i + 0.5) / n * h - h / 2, 0.35, w - 0.6, h / n * 0.4, 0.12, 9, RX(-0.5)); }
/* leaves: over a few clumps, thicker on the side the light comes from. far: no body behind them, they are only specks */
function bush(b, c, r, n, size, flat, far) {
  const lumps = [], m = Math.max(3, Math.round(n / 70)); for (let i = 0; i < m; i++) { const a = b.R(0, 6.283), k = Math.sqrt(b.r()) * r * 0.8; lumps.push([c[0] + Math.cos(a) * k, c[1] + Math.sin(a) * k * (flat || 0.7), c[2] + b.R(-0.3, 0.3) * r, r * b.R(0.2, 0.42)]); }
  if (!far) lumps.forEach((l) => b.put('ball', l[0], l[1], l[2] - l[3] * 0.4, l[3] * 1.5, l[3] * 1.4, l[3] * 1.5, 2));
  for (let i = 0; i < n; i++) { const l = b.pick(lumps), a = b.R(0, 6.283), e = Math.asin(b.R(-0.8, 1)), k = l[3] * b.R(far ? 0.2 : 0.8, 1.12), p = [l[0] + Math.cos(a) * Math.cos(e) * k, l[1] + Math.sin(e) * k * 0.95, l[2] + Math.abs(Math.sin(a) * Math.cos(e)) * k], s = size * b.R(0.7, 1.35); b.put('leaf', ...p, s, s, s, 4, b.turn(RY(b.R(-0.9, 0.9)), b.turn(RX(b.R(-0.9, 0.9)), RZ(b.R(0, 6.283))))); }
}
/* a pole of the street, its foot at the origin: height, crossarms [height, length, insulators], its turn */
function pole(g, h, o) {
  const r = o.r || 1.5, tops = []; g.cyl(0, h / 2, 0, r, h, o.mat === undefined ? 18 : o.mat).cyl(0, h + 0.2, 0, r * 0.8, 0.5, 1);
  (o.arms || []).forEach(([y, l, n, dx]) => { const x0 = (dx || 0) - l / 2; g.box(dx || 0, y, r * 0.9, l, r * 0.62, r * 0.7, 1); g.pipe([l * 0.28 + (dx || 0), y, r * 0.8], [0, y - l * 0.24, r * 0.6], r * 0.13, 1); g.pipe([-l * 0.28 + (dx || 0), y, r * 0.8], [0, y - l * 0.24, r * 0.6], r * 0.13, 1);
    for (let i = 0; i < n; i++) { const x = x0 + (n > 1 ? (i + 0.12) / (n - 0.76) * l : l / 2); pin(g.on(x, y + r * 0.3, r * 0.9), r * 1.5, r * 0.95); tops.push(g.P(x, y + r * 1.8, r * 0.9)); } });
  (o.bands || []).forEach((y) => g.cyl(0, y, 0, r * 1.09, r * 0.5, 0));
  return tops;
}
/* a wire between two places, hanging; never thinner than it can be drawn */
function wire(b, E, a, c, drop, px, m, n) { n = n || 14; const l = arcs(n, (t) => { const q = mix3(a, c, t); q[1] -= drop * 4 * t * (1 - t); return q; }); for (let i = 1; i < l.length; i++) { const d = Math.max(4, dot3(sub3(mix3(l[i - 1], l[i], 0.5), E.p.eye), E.F)); b.pipe(l[i - 1], l[i], Math.max(px * E.u(d) / 2, 0.05), m === undefined ? 2 : m, 0.5); } return l; }
