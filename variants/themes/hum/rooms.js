/* the rooms behind the doors. In all of them the camera looks straight on, so that what the page lays over a thing stays on it:
   a rectangle of the page, at a depth, is a rectangle here */
function Room(b, name) {
  const E = Eye(eyeOf(name), S.w, S.h), R = {
    E, u: (px, d) => px * E.u(d),
    /* a slab whose face covers a rectangle of the page at depth d, t thick */
    slab(x0, y0, x1, y1, d, t, m, sd) { const c = E.at((x0 + x1) / 2, (y0 + y1) / 2, d); b.box(c[0], c[1], c[2] - t / 2, (x1 - x0) * E.u(d), (y1 - y0) * E.u(d), t, m, null, sd); return R; },
    /* the same with its corners rounded off */
    soft(x0, y0, x1, y1, d, t, r, m) { const sd = b.r(); R.slab(x0 + r, y0, x1 - r, y1, d, t, m, sd).slab(x0, y0 + r, x0 + r, y1 - r, d, t, m, sd).slab(x1 - r, y0 + r, x1, y1 - r, d, t, m, sd); [[x0 + r, y0 + r], [x1 - r, y0 + r], [x0 + r, y1 - r], [x1 - r, y1 - r]].forEach(([x, y]) => { const c = E.at(x, y, d); b.cyl(c[0], c[1], c[2] - t / 2, r * E.u(d), t, m, RX(Math.PI / 2), sd); }); return R; },
    /* a round thing that looks at us */
    disc(x, y, r, d, t, m) { const c = E.at(x, y, d); b.cyl(c[0], c[1], c[2] - t / 2, r * E.u(d), t, m, RX(Math.PI / 2)); return R; },
    glass(x0, y0, x1, y1, d, bulge, m, sd) { const c = E.at((x0 + x1) / 2, (y0 + y1) / 2, d); b.put('glass', c[0], c[1], c[2], (x1 - x0) * E.u(d), (y1 - y0) * E.u(d), bulge, m, null, sd); return R; },
  };
  return R;
}
/* cable lying on a floor in loops: middle, how wide and deep the heap is, how many */
function* heap(b, c, w, d, n, o) {
  o = o || {}; const lo = o.lo || 2.4, hi = o.hi || 6.4;
  for (let i = 0; i < n; i++) {
    if (i % 6 === 5) yield;
    const a0 = b.R(0, 6.283), k = Math.sqrt(b.r()), x = c[0] + Math.cos(a0) * k * w / 2, z = c[2] + Math.sin(a0) * k * d / 2, r = b.R(lo, hi) * (1.15 - k * 0.5), h = (1 - k) * (o.h || 3.4) * b.r(), th = b.pick([0.16, 0.2, 0.26, 0.36, 0.5]), tx = b.R(-0.16, 0.16), tz = b.R(-0.16, 0.16), m = b.chance(0.12) ? 3 : 2, N = 15, turns = b.R(0.7, 1.5), e = b.R(0.7, 1), q = [];
    for (let j = 0; j <= N * turns; j++) { const a = a0 + j / N * 6.283, R = r * (1 + 0.14 * Math.sin(a * 2 + i) + 0.05 * Math.sin(a * 5 + i * 3)); const X = Math.cos(a) * R, Z = Math.sin(a) * R * e; q.push([x + X, c[1] + th + h + Math.abs(X * tx + Z * tz) + 0.25 * Math.sin(a * 3 + i), z + Z]); }
    cable(b, q, th, m);
    if (b.chance(0.16)) { const p = q[q.length - 1], v = nrm(sub3(p, q[q.length - 2])); b.pipe(p, add3(p, v, 1.5), th * 2, m === 3 ? 3 : 1).pipe(add3(p, v, 1.5), add3(p, v, 2.1), th * 0.9, 0); }
  }
}

/* ---------- the book: the back of the terminal ----------
   Cables hang down over the left half of the room, and what the page shows is in them. They end in a heap on the floor, and
   the heap goes into the side of one very large tube, on which it can be read. */
/* how high the eye is there: at the top of the tube */
const upTo = (h) => 78 + 0.38 * h;
/* the same on a tall page: the leads come down from above and go into the top of the tube. What comes in through them is over it,
   what it makes of that can be read on it */
function terminalUp(b) {
  const r = Room(b, 'book'), { E, slab, disc, glass, u } = r, w = S.w, h = S.h, k = clamp(w / 390, 0.9, 1.7), top = 96 + 0.38 * h, D0 = 22, DW = 62, o = 15 * k;
  const T = { x0: -o, y0: top + 2, x1: w + o, y1: h - 64, a0: 1, b0: top + 15, a1: w - 1, b1: h - 145 }, G = { x0: 8, y0: top + 23, x1: w - 8, y1: h - 152 }, C = 13 * k, lip = (T.b1 + T.y1) / 2 + 1;
  b.box(0, 0, -DW - 1, 400, 300, 2, 22);
  /* what it stands on */
  const lv = E.at(0, T.y1, D0)[1], lie = (x, y) => E.level(x, y, lv + 0.12); b.box(0, lv - 0.5, -36, 200, 1, 50, 28, null, 0.3);
  { const sd = 0.21, R1 = (x0, y0, x1, y1) => slab(x0, y0, x1, y1, D0, 4, 23, sd); R1(T.x0 + C, T.y0, T.x1 - C, T.b0); R1(T.x0 + C, T.b1, T.x1 - C, T.y1); R1(T.x0, T.y0 + C, T.a0, T.y1 - C); R1(T.a1, T.y0 + C, T.x1, T.y1 - C); [[T.x0 + C, T.y0 + C], [T.x1 - C, T.y0 + C], [T.x0 + C, T.y1 - C], [T.x1 - C, T.y1 - C]].forEach(([x, y]) => { const c = E.at(x, y, D0); b.cyl(c[0], c[1], c[2] - 2, u(C, D0), 4, 23, RX(Math.PI / 2), sd); }); }
  slab(T.a0 - 2, T.b0 - 2, G.x0, T.b1 + 2, D0 + 0.4, 2, 1).slab(G.x1, T.b0 - 2, T.a1 + 2, T.b1 + 2, D0 + 0.4, 2, 1).slab(G.x0, T.b0 - 2, G.x1, G.y0, D0 + 0.4, 2, 1).slab(G.x0, G.y1, G.x1, T.b1 + 2, D0 + 0.4, 2, 1);
  slab(-20, T.b0 - 6, w + 20, T.b0 - 4, D0 - 0.03, 0.1, 1); glass(G.x0 - 3, G.y0 - 3, G.x1 + 3, G.y1 + 3, D0 + 1.3, 1.2, 7, 0.4);
  /* its back is as high as its front; what comes down goes in there, each lead with a plug of its own */
  slab(-60, T.y0 + 4, w + 60, T.y1 - 10, D0 + 4.6, 7, 0, 0.5);
  const n = 11, d1 = D0 + 1.4, ends = []; for (let i = 0; i < n; i++) { const x = lerp(20, w - 20, i / (n - 1)) + (b.r() - 0.5) * 8, rr = b.pick([4.4, 5, 6]) * k, red = i % 4 === 2, v = u(1, d1), y = T.y0 - 3; b.pipe(E.at(x, y + 6, d1), E.at(x, y - 3 * k, d1), rr * 1.5 * v, 0).pipe(E.at(x, y - 2 * k, d1), E.at(x, y - 17 * k, d1), rr * v, red ? 3 : 1).pipe(E.at(x, y - 16 * k, d1), E.at(x, y - 23 * k, d1), rr * 0.6 * v, 2); ends.push([x, y - 22 * k, rr, red]); }
  /* on its lip: what it is tuned with, and a lamp */
  { const x = 32 * k, c = E.at(x, lip, D0 - 0.95); disc(x, lip, 19 * k, D0 - 0.1, 0.2, 1).disc(x, lip, 14.5 * k, D0 - 0.6, 0.6, 1).disc(x, lip, 9.6 * k, D0 - 0.9, 0.5, 0); b.box(c[0] + Math.cos(0.7) * u(6 * k, D0), c[1] + Math.sin(0.7) * u(6 * k, D0), c[2], u(11 * k, D0), u(3 * k, D0), 0.12, 1, RZ(0.7)); }
  disc(w - 27 * k, lip, 7.4 * k, D0 - 0.1, 0.2, 1);
  /* a plant that does well on the warmth */
  { const p = E.at(38 * k, T.y0 - 1, D0 + 0.9), z = 0.62 * k; b.cyl(p[0], p[1] + 0.75 * z, p[2], 0.85 * z, 1.5 * z, 1).cyl(p[0], p[1] + 1.4 * z, p[2], 1.0 * z, 0.34 * z, 1); for (let i = 0; i < 30; i++) { const a = b.R(0, 6.283), l = b.R(1.2, 3.4) * z, o = [p[0], p[1] + 1.5 * z, p[2]], e = [o[0] + Math.cos(a) * l, o[1] + b.R(-1.6, 1.4) * z, o[2] + Math.sin(a) * l * 0.6 + 0.4], m = [lerp(o[0], e[0], 0.55), Math.max(o[1], e[1]) + b.R(0.3, 1.1) * z, lerp(o[2], e[2], 0.5)], q = arcs(5, (t) => o.map((v, j) => (1 - t) * (1 - t) * v + 2 * t * (1 - t) * m[j] + t * t * e[j])); cable(b, q, 0.035 * z, 20); q.slice(1).forEach((c) => { for (let n = 0; n < 2; n++) b.put('leaf', c[0] + b.R(-0.15, 0.15), c[1] + b.R(-0.15, 0.1), c[2], b.R(0.4, 0.75) * z, b.R(0.5, 0.95) * z, 1, 4, b.turn(RY(b.R(-0.8, 0.8)), RZ(b.R(0, 6.28)))); }); } }
  /* and more of the same */
  [[[-20, h - 46], [70, h - 34], [180, h - 50], [300, h - 30], [w + 20, h - 44], 4, 2], [[-20, h - 18], [110, h - 40], [230, h - 16], [330, h - 40], [w + 20, h - 14], 6, 2], [[60, h + 20], [110, h - 30], [200, h - 34], [262, h - 10], [290, h + 20], 3.4, 3]].forEach((l) => { const m = l.pop(), px = l.pop(); cable(b, curve(l.map(([x, y]) => lie(x, y)), 8), u(px * k / 2, D0 - 1), m); });
  const flock = Flock([{ P: E.at(w - 52 * k, T.y0 + 1, D0 + 0.7), a: -0.9, k: 0.46 * k }], 12, 0.6);
  const live = (g, t) => {
    flock.draw(g, t, STILL); const q = V.pictures.find((v) => v.kind === 'leaf'), busy = q && q.going, c = E.at(w - 27 * k, lip, D0 - 0.3), l = (Line.now() || { loud: 0 }).loud * 3; if (!busy || Math.floor(t * 9) % 2) g.cyl(c[0], c[1], c[2], u(4.6 * k, D0), 0.3, 8, RX(Math.PI / 2));
    ends.forEach(([x, y, rr, red], i) => cable(g, arcs(12, (v) => E.at(x + (Math.sin(v * 5 + i) * 3 + (l * Math.sin(t * 30 + i) + 1.6 * Math.sin(t * 0.7 + i * 2)) * Math.sin(v * 3.14)) * (1 - v * 0.2), lerp(y + 1, -20, v), d1 + v * 6)), (v) => u(rr * 0.36 * (1 - v * 0.55), d1 + v * 6), red ? 3 : 2));
  };
  return { bounds: { c: [0, -6, -40], r: 30 }, sun: [-0.5, 0.5, 0.7], far: 900, haze: 2, lean: 0.2, sharp: true, live, off: [0, upTo(h) - h / 2] };
}
function* terminal(b, wide) {
  if (!wide) return terminalUp(b);
  const r = Room(b, 'book'), { E, slab, soft, disc, glass, u } = r, w = S.w, h = S.h, s = h / 900, Y = (y) => y * s, X = (x) => w / 2 + (x - 720) * (w / 1440), k = Math.min(s, w / 1440);
  const D0 = 22, DW = 62, fl = E.at(0, Y(752), DW)[1];
  b.box(0, 0, -DW - 1, 400, 300, 2, 22).box(0, fl - 1, -45, 400, 2, 90, 19);
  slab(-400, Y(722), w + 400, Y(752), DW - 0.5, 0.6, 0).slab(-400, Y(718), w + 400, Y(722), DW - 0.7, 0.8, 1);
  /* the tube: its frame, the slope inside it, the glass. The words are measured to it: the leaf of the page is as large as the glass
     is (see #leaf in theme.css). On a smaller page the passage has a row of its own under the label, and the lip is taller */
  const low = w < 1200 ? Math.max(0, 145 - (h - Y(767))) : 0, T = { x0: X(711), y0: Y(62), x1: X(1437), y1: Y(888), a0: X(747), b0: Y(102), a1: X(1402), b1: Y(780) - low }, G = { x0: X(760), y0: Y(115), x1: X(1389), y1: Y(767) - low }, C = 30 * k;
  { const sd = 0.21, R1 = (x0, y0, x1, y1) => slab(x0, y0, x1, y1, D0, 4, 23, sd); R1(T.x0 + C, T.y0, T.x1 - C, T.b0); R1(T.x0 + C, T.b1, T.x1 - C, T.y1); R1(T.x0, T.y0 + C, T.a0, T.y1 - C); R1(T.a1, T.y0 + C, T.x1, T.y1 - C); [[T.x0 + C, T.y0 + C], [T.x1 - C, T.y0 + C], [T.x0 + C, T.y1 - C], [T.x1 - C, T.y1 - C]].forEach(([x, y]) => { const c = E.at(x, y, D0); b.cyl(c[0], c[1], c[2] - 2, u(C, D0), 4, 23, RX(Math.PI / 2), sd); }); }
  slab(T.a0 - 2, T.b0 - 2, G.x0, T.b1 + 2, D0 + 0.4, 2, 1).slab(G.x1, T.b0 - 2, T.a1 + 2, T.b1 + 2, D0 + 0.4, 2, 1).slab(G.x0, T.b0 - 2, G.x1, G.y0, D0 + 0.4, 2, 1).slab(G.x0, G.y1, G.x1, T.b1 + 2, D0 + 0.4, 2, 1);
  slab(T.a0 - 9 * k, T.b0 - 9 * k, T.a1 + 9 * k, T.b0 - 6 * k, D0 - 0.03, 0.1, 1);
  /* its right side, inside, stands in the light: lined with something dark, or it would not be seen where the glass ends */
  { const c = E.at(T.a1, (T.b0 + T.b1) / 2, D0); b.box(c[0] - 0.04, c[1], -D0 - 2.02, 0.08, (T.b1 - T.b0) * u(1, D0), 4, 29); b.box(c[0] - 0.1, c[1], -D0 - 0.5, 0.06, (T.b1 - T.b0) * u(1, D0), 0.24, 1); }
  glass(G.x0 - 3, G.y0 - 3, G.x1 + 3, G.y1 + 3, D0 + 1.3, 1.2, 7, 0.4);
  yield;
  /* the body behind it: a seam, fins that let its heat out, what is plugged into its side */
  soft(T.x0 + 7 * k, T.y0 + 8 * k, T.x1 - 7 * k, T.y1 - 8 * k, D0 + 4, 0.5, C, 1); soft(T.x0 + 3 * k, T.y0 + 4 * k, T.x1 - 3 * k, T.y1 - 4 * k, D0 + 4.5, 7, C, 0); slab(T.x0 + 60 * k, T.y0 + 60 * k, T.x1 - 60 * k, T.y1 - 60 * k, D0 + 11.5, 7, 1);
  const sideX = E.at(T.x0 + 3 * k, 0, D0 + 4.5)[0], yy = (y, d) => E.at(0, Y(y), d)[1];
  for (let i = 0; i < 9; i++) b.box(sideX - 0.05, yy(140 + i * 13, 28), -D0 - 8, 0.24, 0.16, 5, 24);
  const plugs = [[318, 25.6, 0.5, 3], [388, 29.6, 0.36, 2], [470, 26, 0.42, 2], [560, 29.4, 0.55, 2], [640, 25.8, 0.36, 3], [704, 28.6, 0.5, 2]], tails = [];
  b.box(sideX - 0.1, yy(520, 28), -D0 - 7.6, 0.3, u(470 * s, 28), 5.4, 1);
  plugs.forEach(([y, d, q, m]) => { const p = [sideX - 0.2, yy(y, d), -d]; b.pipe(p, add3(p, [-0.5, 0, 0]), q * 1.7, 0).pipe(add3(p, [-0.4, 0, 0]), add3(p, [-1.5, -0.05, 0]), q * 1.35, m === 3 ? 3 : 1).pipe(add3(p, [-1.4, 0, 0]), add3(p, [-2, -0.12, 0]), q * 0.9, 1); tails.push([add3(p, [-1.8, -0.1, 0]), q, m, y]); });
  const lie = (x, y) => { const q = E.level(x * w / 1440, Y(y), fl + 0.6); return q; };
  tails.forEach(([p, q, m], i) => { const e = lie([640, 610, 652, 586, 630, 660][i], [822, 852, 838, 846, 868, 862][i]), c = lie([540, 450, 570, 380, 490, 580][i], [846, 836, 880, 866, 884, 892][i]), dr = [p[0] - 1 - i % 3 * 0.45, p[1] - 1.5, p[2] - 0.6]; const l = [p, add3(p, [-0.9, -0.25, 0]), dr, [lerp(dr[0], e[0], 0.45), lerp(dr[1], e[1], 0.62), lerp(dr[2], e[2], 0.5)], [e[0], e[1] + 0.4, e[2]], c]; cable(b, curve(l, 7), q * 0.62, m); });
  yield;
  /* on its lip, to the right of the words */
  const lip = low ? h - 98 : T.b1 + 42 * s, tape = w / 2 + 334;
  if (X(1066) > tape) for (let i = 0; i < 7; i++) slab(X(1066) + i * 10 * k, lip - 13 * s, X(1066) + i * 10 * k + 4 * k, lip + 13 * s, D0 - 0.04, 0.2, 29);
  [[1184, 18, 0.7], [1240, 18, -1.9]].forEach(([x, q, a]) => { if (X(x) - 24 * k < tape) return; const c = E.at(X(x), lip, D0 - 0.95); disc(X(x), lip, (q + 5) * k, D0 - 0.1, 0.2, 1).disc(X(x), lip, q * k, D0 - 0.6, 0.6, 1).disc(X(x), lip, q * 0.66 * k, D0 - 0.9, 0.5, 0); b.box(c[0] + Math.cos(a) * u(8 * k, D0), c[1] + Math.sin(a) * u(8 * k, D0), c[2], u(13 * k, D0), u(3.4 * k, D0), 0.12, 1, RZ(a)); });
  slab(X(1290), lip - 15 * k, X(1310), lip + 15 * k, D0 - 0.1, 0.3, 1).slab(X(1294), lip - 11 * k, X(1306), lip + 1 * k, D0 - 0.4, 0.4, 0);
  disc(X(1362), lip, 9 * k, D0 - 0.1, 0.2, 1); [[T.x0 + 18 * k, T.y0 + 18 * k], [T.x1 - 18 * k, T.y0 + 18 * k], [T.x0 + 18 * k, T.y1 - 18 * k], [T.x1 - 18 * k, T.y1 - 18 * k]].forEach(([x, y], i) => { disc(x, y, 6.5 * k, D0 - 0.03, 0.1, 1); const c = E.at(x, y, D0 - 0.1); b.box(c[0], c[1], c[2], u(9 * k, D0), u(1.8 * k, D0), 0.05, 0, RZ(0.6 + i)); });
  /* on its back: two rods that listen, a plant that does well on the warmth */
  { const p = E.at(X(1010), T.y0 + 2, D0 + 7); b.put('ball', p[0], p[1] + 0.1, p[2], 2, 1, 2, 1); b.pipe(p, E.at(X(790), Y(-90), D0 + 9), 0.07, 0).pipe(p, E.at(X(1236), Y(-120), D0 + 6), 0.07, 0); }
  { const p = E.at(X(826), T.y0, D0 + 3.4), z = 0.8 * (k / s); b.cyl(p[0], p[1] + 0.75 * z, p[2], 0.85 * z, 1.5 * z, 1).cyl(p[0], p[1] + 1.4 * z, p[2], 1.0 * z, 0.34 * z, 1); for (let i = 0; i < 34; i++) { const a = b.R(0, 6.283), l = b.R(1.2, 3.7) * z, o = [p[0], p[1] + 1.5 * z, p[2]], e = [o[0] + Math.cos(a) * l, o[1] + b.R(-2.6, 0.9) * z, o[2] + Math.sin(a) * l * 0.6 + 0.6], m = [lerp(o[0], e[0], 0.55), Math.max(o[1], e[1]) + b.R(0.3, 1.1) * z, lerp(o[2], e[2], 0.5)], q = arcs(5, (t) => o.map((v, j) => (1 - t) * (1 - t) * v + 2 * t * (1 - t) * m[j] + t * t * e[j])); cable(b, q, 0.035 * z, 20); q.slice(1).forEach((c, j) => { for (let n = 0; n < 2; n++) b.put('leaf', c[0] + b.R(-0.15, 0.15), c[1] + b.R(-0.15, 0.1), c[2], b.R(0.4, 0.75) * z, b.R(0.5, 0.95) * z, 1, 4, b.turn(RY(b.R(-0.8, 0.8)), RZ(b.R(0, 6.28)))); }); } }
  /* the heap on the floor */
  yield; yield* heap(b, lie(250, 846), 26, 11, 54, { h: 3.6 }); yield* heap(b, lie(590, 868), 9, 6, 16, { h: 1.6, hi: 4 }); yield* heap(b, lie(40, 880), 12, 7, 16, { h: 2 });
  const spots = [{ P: add3(E.at(X(1318), T.y0 + 1, D0 + 1), [0, 0, 0]), a: -0.9, k: 0.66 * k / s }], flock = Flock(spots, 12, 0.6);
  const live = (g, t, S) => {
    flock.draw(g, t, STILL); if (!STILL && S.ptr.seen && Math.hypot(S.ptr.x - X(1318), S.ptr.y - T.y0) < 90) flock.scare(() => true);
    /* it is on */
    const q = V.pictures.find((o) => o.kind === 'leaf'), busy = q && q.going, c = E.at(X(1362), lip, D0 - 0.3); if (!busy || Math.floor(t * 9) % 2) g.cyl(c[0], c[1], c[2], u(5.4 * k, D0), 0.3, 8, RX(Math.PI / 2));
    /* a few of the cables are loose, and in front */
    const l = (Line.now() || { loud: 0 }).loud * 3;
    (wide ? [[-14, 0.52, 6, 0], [38, 0.83, 7, 0], [676, 0.36, 6, 1], [18, 0.3, 4.4, 1]] : []).forEach(([x, e, px, red], i) => { const d = 40, x0 = X(x), q = arcs(16, (v) => [x0 + 5 * Math.sin(v * 4 + i * 2) + (l * Math.sin(t * 30 + i) + 4 * Math.sin(t * 0.7 + i * 2)) * v * v, Y(-20 + (e * 900 + 20) * v)]); cable(g, q.map(([a, c1]) => E.at(a, c1, d)), u(px * s / 2, d)); const z = q[16]; plug(g, E, z[0], z[1], d, 7.6 * s, red); });
  };
  return { bounds: { c: [-4, -4, -44], r: 34 }, sun: [-0.5, 0.5, 0.7], far: 900, haze: 2, lean: 0.25, sharp: true, live, off: [(560 / 1440 - 0.5) * w, (380 / 900 - 0.5) * h] };
}

/* ---------- the archive: an aisle between two walls of drives ----------
   It goes on; one walks into it by reading. The light is at the far end, and the words stand in it. */
const AISLE = { x: 9, fl: -7.3, w: 4.8 };
function* aisle(b, wide) {
  const E = Eye(eyeOf('archive'), S.w, S.h), { x: XR, fl, w: MW } = AISLE, lamps = [], reels = [], H = 30, far = -112;
  b.box(0, fl - 0.5, -40, 60, 1, 170, 28).box(-XR - 6, 10, -40, 8, 60, 170, 29).box(XR + 6, 10, -40, 8, 60, 170, 29);
  for (const sd of [-1, 1]) {
    const q = RY(sd < 0 ? Math.PI / 2 : -Math.PI / 2);
    for (let i = 0; i * MW < 12 - far; i++) {
      yield;
      const g = on(b, [sd * XR, fl, 12 - (i + 0.5) * MW], q), r = A.rng(i * 7 + (sd < 0 ? 3 : 90)), lamp = (x, y, k) => lamps.push({ P: g.P(x, y, 0.2), r: k || 0.13, s: r() * 99, sd });
      /* the posts, the frame */
      g.box(-MW / 2 + 0.16, H / 2, 0.12, 0.32, H, 0.5, 0).box(MW / 2 - 0.16, H / 2, 0.12, 0.32, H, 0.5, 0); for (let j = 0; j < 9; j++) g.cyl(-MW / 2 + 0.16, 1 + j * 2.4, 0.4, 0.07, 0.05, 1, RX(Math.PI / 2));
      g.box(0, 0.5, 0.05, MW, 1, 0.4, 1);
      let y = 1.05; const kind = r();
      while (y < H) {
        const t = r(), W = MW - 0.72;
        if (t < 0.42) { /* two drives, side by side, or one wide one */
          const n = r() < 0.55 ? 2 : 1, h = 1.24, m = r() < 0.3 ? 1 : 0; for (let j = 0; j < n; j++) { const w = W / n - 0.06, x = (j + 0.5) * W / n - W / 2; g.box(x, y + h / 2, 0.02, w, h - 0.08, 0.36, m).box(x, y + h * 0.62, 0.21, w * 0.84, 0.17, 0.06, 29).box(x + w * 0.02, y + h * 0.62, 0.3, w * 0.13, 0.36, 0.16, m ? 0 : 1).box(x + w * 0.3, y + h * 0.24, 0.22, w * 0.14, 0.16, 0.1, 1); lamp(x - w * 0.38, y + h * 0.24, 0.12); if (r() < 0.3) g.box(x - w * 0.02, y + h * 0.66, 0.5, w * 0.7, 0.1, 0.7, r() < 0.3 ? 3 : 1); }
          y += h;
        } else if (t < 0.6 && y > 3) { /* a tape */
          const h = 4.5, R = 1.9; g.box(0, y + h / 2, -0.25, W, h - 0.1, 0.4, 1); g.box(-W / 2 + 0.05, y + h / 2, 0.1, 0.1, h - 0.1, 0.3, 0).box(W / 2 - 0.05, y + h / 2, 0.1, 0.1, h - 0.1, 0.3, 0); const x = 0, Y = y + h * 0.5; g.cyl(x, Y, 0.02, R * (0.62 + r() * 0.3), 0.16, 2, RX(Math.PI / 2)).cyl(x, Y, 0.2, 0.5, 0.22, 0, RX(Math.PI / 2)); reels.push({ g, x, y: Y, R, v: (r() < 0.5 ? 1 : -1) * (0.5 + r()), s: r() * 9, z: 12 - (i + 0.5) * MW }); lamp(-W * 0.42, y + 0.3); lamp(-W * 0.34, y + 0.3); y += h;
        } else if (t < 0.74) { /* a field of sockets, and short leads from one to another */
          const h = 2.5, nx = 9, ny = 4; g.box(0, y + h / 2, 0, W, h - 0.08, 0.34, 0); const at = (a, c) => [(a + 0.5) / nx * W * 0.92 - W * 0.46, y + 0.34 + c * (h - 0.68) / (ny - 1), 0.2]; for (let a = 0; a < nx; a++) for (let c = 0; c < ny; c++) g.cyl(...at(a, c), 0.09, 0.08, 1, RX(Math.PI / 2));
          for (let j = 0; j < 8; j++) { const a = at(Math.floor(r() * nx), Math.floor(r() * ny)), c = at(Math.floor(r() * nx), Math.floor(r() * ny)); a[2] = c[2] = 0.32; g.pipe([a[0], a[1], 0.2], [a[0], a[1], 0.6], 0.1, 1).pipe([c[0], c[1], 0.2], [c[0], c[1], 0.6], 0.1, 1); const m = [(a[0] + c[0]) / 2, Math.min(a[1], c[1]) - 0.5 - r() * 1.4, 1.1 + r() * 0.5], l = arcs(7, (e) => [0, 1, 2].map((v) => (1 - e) * (1 - e) * [a[0], a[1], 0.55][v] + 2 * e * (1 - e) * m[v] + e * e * [c[0], c[1], 0.55][v])); for (let e = 1; e < l.length; e++) g.pipe(l[e - 1], l[e], 0.05, r() < 0.28 ? 3 : 2); } y += h;
        } else if (t < 0.86) { /* switches in a row, lamps over them */
          const h = 1.5; g.box(0, y + h / 2, 0, W, h - 0.08, 0.34, r() < 0.5 ? 0 : 1); for (let j = 0; j < 12; j++) { const x = (j + 0.5) / 12 * W * 0.9 - W * 0.45; g.box(x, y + 0.5, 0.24, 0.14, 0.44, 0.16, 1); if (j % 2 === 0 || r() < 0.4) lamp(x, y + 1.02, 0.1); } y += h;
        } else { const h = 1.3 + Math.floor(r() * 2) * 0.8; g.box(0, y + h / 2, 0, W, h - 0.08, 0.3, kind < 0.4 ? 1 : 0); for (let j = 0; j < h / 0.24 - 1.4; j++) g.box(0, y + 0.3 + j * 0.24, 0.16, W * 0.8, 0.09, 0.1, 29); y += h; }
      }
      /* what hangs out of it, from one to the next */
      const n = 1 + Math.floor(r() * 3); for (let j = 0; j < n; j++) { const y0 = 7 + r() * 19, y1 = y0 + (r() - 0.5) * 8, l = MW * (1 + Math.floor(r() * 2)); const q0 = arcs(12, (e) => [lerp(-MW / 2, -MW / 2 + l, e), lerp(y0, y1, e) - (2 + r() * 0.01) * 4 * e * (1 - e) * (0.5 + j * 0.4), 0.7 + 0.8 * Math.sin(e * 3.14)]); for (let e = 1; e < q0.length; e++) g.pipe(q0[e - 1], q0[e], 0.09 + j * 0.05, j === 2 ? 3 : 2); }
      if (r() < 0.4) { const x = MW * (r() - 0.5) * 0.7, l = arcs(14, (e) => [x + 0.3 * Math.sin(e * 5 + i), H - e * (H - 0.4), 0.7 + 0.35 * Math.sin(e * 9 + i)]), k = 0.12 + r() * 0.16, m = r() < 0.22 ? 3 : 2; for (let e = 1; e < l.length; e++) g.pipe(l[e - 1], l[e], k, m); }
    }
  }
  yield;
  /* over the aisle, from one wall to the other; and along the floor */
  yield* times(22, 6, (i) => { const z = -9 - i * 4.4 - b.R(0, 3), y0 = fl + b.R(17, 26), y1 = fl + b.R(17, 26), n = b.I(1, 3); for (let j = 0; j < n; j++) b.sag([-XR, y0 + j * 0.3, z], [XR, y1 + j * 0.2, z - b.R(-3, 3)], b.R(2.2, 5) + j * 0.7, b.pick([0.07, 0.1, 0.16, 0.24]), b.chance(0.16) ? 3 : 2, 14); });
  for (let i = 0; i < 9; i++) { const x = b.R(-XR + 0.6, XR - 0.6), q = arcs(26, (t) => [x + 1.4 * Math.sin(t * 9 + i * 2) + b.R(-0.1, 0.1), fl + 0.14, 6 - t * 90]); cable(b, q, b.pick([0.12, 0.18, 0.26]), i % 5 === 2 ? 3 : 2); }
  for (let i = 0; i < 26; i++) b.box(0, fl + 0.02, 8 - i * 4, 60, 0.05, 0.12, 1); for (let i = -4; i <= 4; i++) b.box(i * 4, fl + 0.02, -40, 0.12, 0.05, 160, 1);
  let lit = null, litAt = -9;
  /* (a lamp that is out is there without a size: as long as there are as many pieces as before, only what has changed is looked at again) */
  const live = (g, t, S, p) => {
    const z0 = p.eye[2], e = Eye({ eye: p.eye, look: p.look, fov: p.fov, roll: 0, shift: p.shift }, S.w, S.h), dk = S.night > 0.42, y = Page.drive; if (y !== null && (lit === null || Math.abs(lit - y) > 4)) litAt = t; lit = y;
    lamps.forEach((o) => {
      const d = z0 - o.P[2]; if (d < 4 || d > 62) return; const q = lit === null ? null : e.see(o.P), on = q && Math.abs(q[1] - lit) < 34 && (d > 46 - (t - litAt) * 70);
      if (on) { g.box(o.P[0] - o.sd * 0.1, o.P[1], o.P[2], 0.3, o.r * 3.4, o.r * 3.4, 8); return; }
      const v = U.hash(Math.floor(t * (1.5 + o.s % 3) + o.s), o.s); const k = v < (dk ? 0.62 : 0.3) ? 2 : 0; g.box(...o.P, 0.1 * k, o.r * k, o.r * k, o.s % 9 < 1 ? 8 : 27);
    });
    reels.forEach((o) => { const d = z0 - o.z; if (d < 5 || d > 50) return; const a0 = STILL ? o.s : o.s + Math.floor(t * 9) / 9 * o.v * (Math.sin(t * 0.5 + o.s) > -0.2 ? 1.6 : 0); for (let i = 0; i < 3; i++) { const a = a0 + i * 2.094; o.g.on(o.x, o.y, 0.26, RZ(a)); on(g, o.g.P(o.x, o.y, 0.26), b.turn(o.g.q, RZ(a))).box(0, o.R * 0.55, 0, 0.42, o.R * 0.9, 0.06, 0); } });
  };
  return { bounds: { c: [0, 6, -26], r: 40 }, follow: 20, sun: [0.66, 0.5, 0.36], far: 36, haze: 3, lean: 0.35, sharp: true, live, off: [0, (330 / 900 - 0.5) * S.h] };
}

/* ---------- the wall: it has ears ----------
   Sets that were thrown out, one on the other, as high as somebody could lift them, out in the street. All of them are given
   the same picture, an old study of two ears and of a bat, and each has its own piece of it: some come late, some are too
   close, two have lost it. The one on top says where one is; the machine under them takes down what one has to say.
     the glass of each on a page of 1440 x 900: x0 y0 x1 y1, what it shows (30 its piece, 31 the same but too close, 32 the one
     that says where one is, 33 nothing any more, 34 only noise), what it is made of (23 0 1 3), how it is built (0 a plain
     frame, 1 a panel at its side, 2 a lip under it), how it leans, how far it stands (20 is near)                      */
const WALL = {
  title: [602, 14, 838, 150, 32, 23, 0, 0, 24],
  /* the same for a tall page of 390 x 844: a bat, and an ear on each side of it */
  tallTitle: [88, 12, 302, 146, 32, 23, 0, 0, 24],
  tall: [[92, 196, 298, 356, 30, 0, 2, 0, 25], [-70, 172, 54, 268, 30, 1, 0, -0.02, 28], [-60, 298, 58, 392, 34, 23, 0, 0.012, 27], [338, 152, 470, 258, 30, 23, 0, 0.02, 27], [334, 290, 460, 388, 30, 0, 0, 0, 29],
    [-20, 420, 172, 588, 31, 1, 0, 0, 25], [214, 412, 384, 580, 31, 23, 2, 0, 24.6], [-50, 618, 66, 712, 33, 0, 0, 0, 27], [98, 618, 208, 704, 30, 0, 0, 0.01, 28], [240, 626, 372, 722, 34, 1, 0, -0.01, 26], [414, 424, 520, 560, 30, 0, 0, 0, 27]],
  wide: [[212, 134, 414, 264, 30, 1, 2, -0.02, 27], [446, 170, 570, 258, 30, 0, 0, 0.03, 29], [868, 158, 992, 254, 30, 1, 0, -0.025, 28], [1016, 86, 1222, 240, 30, 23, 1, 0.018, 26],
    [-34, 210, 184, 362, 30, 0, 2, 0.012, 27], [-34, 392, 146, 516, 34, 23, 0, 0, 25], [218, 298, 410, 424, 30, 23, 1, 0.014, 28], [452, 292, 562, 422, 30, 1, 0, -0.012, 30], [586, 176, 916, 420, 30, 0, 2, 0, 25],
    [942, 286, 1078, 418, 30, 23, 0, 0.01, 27], [1112, 272, 1280, 404, 30, 0, 0, -0.016, 29], [1312, 196, 1474, 336, 30, 1, 2, 0.02, 26], [1314, 366, 1474, 502, 33, 23, 0, 0, 28],
    [208, 460, 482, 650, 30, 1, 0, 0, 25], [-34, 548, 178, 696, 31, 1, 0, 0.008, 28], [200, 680, 392, 842, 30, 23, 0, 0, 24], [-34, 728, 166, 832, 33, 0, 0, 0, 26], [512, 452, 618, 584, 31, 23, 0, 0.012, 28], [644, 448, 868, 592, 30, 1, 0, 0, 27],
    [896, 446, 1046, 584, 31, 0, 0, -0.01, 29], [512, 612, 630, 718, 34, 1, 0, 0, 26], [658, 620, 894, 722, 30, 23, 0, 0, 25], [924, 614, 1048, 718, 30, 1, 0, 0.012, 28],
    [1076, 436, 1286, 634, 30, 23, 0, 0, 25], [1102, 666, 1294, 838, 30, 0, 0, 0, 24], [1318, 532, 1474, 684, 31, 1, 0, 0, 27], [1326, 716, 1474, 844, 34, 23, 0, 0, 25]],
};
function* tubes(b, wide) {
  const E = Eye(eyeOf('wall'), S.w, S.h), P = wallPlace(S.w, S.h), { X, Y, kx, s } = P, L = wide ? WALL.wide : WALL.tall, top0 = wide ? WALL.title : WALL.tallTitle, r = A.rng(77), lamps = [];
  const tube = (b, E, [x0, y0, x1, y1, m, c, kind, tilt, d], i, sd) => {
    const cx = (X(x0) + X(x1)) / 2, cy = (Y(y0) + Y(y1)) / 2, hw = (X(x1) - X(x0)) / 2, hh = (Y(y1) - Y(y0)) / 2, U1 = E.u(d), g = on(b, E.at(cx, cy, d), RZ(tilt));
    /* a slab over a rectangle of the page, measured from the middle of the glass; z in front of the frame's face */
    const q = (a0, b0, a1, b1, z, t, mt, s1) => g.box((a0 + a1) / 2 * U1, -(b0 + b1) / 2 * U1, z - t / 2, (a1 - a0) * U1, (b1 - b0) * U1, t, mt, null, s1 === undefined ? sd : s1), F = 13 * s, side = kind === 1 ? 40 * s : F, lip = kind === 2 ? 27 * s : F, top = F * 0.9;
    q(-hw - F, -hh - top, -hw + 2, hh + lip, 0, 2.6, c); q(hw - 2, -hh - top, hw + side, hh + lip, 0, 2.6, c); q(-hw - F + 1, -hh - top, hw + side - 1, -hh + 2, 0, 2.6, c); q(-hw - F + 1, hh - 2, hw + side - 1, hh + lip, 0, 2.6, c);
    q(-hw - 3 * s, -hh - 3 * s, hw + 3 * s, hh + 3 * s, 0.05, 0.1, 29); g.put('glass', 0, 0, 0.12, hw * 2 * U1, hh * 2 * U1, 0.9, m, null, sd);
    /* its body, narrower as it goes back */
    q(-hw - F * 0.4, -hh - top * 0.2, hw + side * 0.6, hh + lip * 0.6, -2.6, 2.4, 1); q(-hw * 0.8, -hh * 0.72, hw * 0.8, hh * 0.86, -5, 5, 1);
    if (kind === 1) { const x = hw + side * 0.54; [[-0.62, 8.5], [-0.24, 8.5]].forEach(([v, k], j) => { const p = [x * U1, -v * hh * U1, 0.24]; g.cyl(...p, k * s * U1, 0.5, 1, RX(Math.PI / 2)).box(p[0], p[1], 0.52, 2.4 * s * U1, k * 1.7 * s * U1, 0.12, 0, RZ(0.7 + i + j * 1.9)); }); for (let j = 0; j < 7; j++) q(x - 11 * s, hh * 0.16 + j * 6.4 * s, x + 11 * s, hh * 0.16 + j * 6.4 * s + 2.6 * s, 0.05, 0.1, 29); lamps.push([g, x * U1, -(hh + lip * 0.3) * U1 + 0.3, sd]); }
    if (kind === 2) { for (let j = 0; j < 13; j++) q(-hw * 0.94 + j * 6 * s, hh + 8 * s, -hw * 0.94 + j * 6 * s + 2.6 * s, hh + 19 * s, 0.05, 0.1, 29); [0.5, 0.72].forEach((v, j) => g.cyl(hw * v * U1, -(hh + 14 * s) * U1, 0.2, 6.2 * s * U1, 0.44, 1, RX(Math.PI / 2)).box(hw * v * U1, -(hh + 14 * s) * U1, 0.44, 2 * s * U1, 10 * s * U1, 0.1, 0, RZ(j + i))); lamps.push([g, hw * 0.93 * U1, -(hh + 14 * s) * U1, sd]); }
    if (kind === 0 && m !== 32) lamps.push([g, hw * 0.9 * U1, -(hh + F * 0.55) * U1, sd]);
  }; yield* each(L, (l, i) => tube(b, E, l, i, r()));
  /* the set on top has the title of the page on its glass: it is as large as the others are, but never smaller than the words */
  const crown = () => { const q = Page.part('#wallHead'); if (!q) return top0; const x = (v) => (wide ? 720 : 195) + (v - S.w / 2) / kx, y = (v) => (wide ? v / s : v * 844 / S.h); const m = wide ? 22 : 11; return [Math.min(top0[0], x(q[0] - m)), Math.min(top0[1], y(Math.max(9, q[1] - 8))), Math.max(top0[2], x(q[2] + m)), Math.max(top0[3], y(q[3] - 6)), ...top0.slice(4)]; };
  /* the machine at the foot: what is typed is seen in its window (the page puts that there), and it has one large key. This and
     the set on top carry words of the page, so they are laid by where those are, and by where the camera is now */
  const machine = (b, E) => { if (!wide) return machineUp(b, E); const d = 21, mid = S.w / 2, l = Page.part('#line') || [mid - 280, S.h - 150, mid + 226, S.h - 103], k = Page.part('#send') || [mid + 240, S.h - 146, mid + 304, S.h - 108], un = Page.part('.under') || [mid - 280, S.h - 90, mid + 280, S.h - 64], x0 = l[0] - 36, x1 = k[2] + 12, y0 = l[1] - 14, y1 = un[3] + 12, sl = (a0, b0, a1, b1, z, t, m) => { const c = E.at((a0 + a1) / 2, (b0 + b1) / 2, d - z); b.box(c[0], c[1], c[2] - t / 2, (a1 - a0) * E.u(d - z), (b1 - b0) * E.u(d - z), t, m, null, 0.33); };
    sl(x0, y0, x1, y1, 0, 6, 23); sl(x0 + 8, y1, x1 - 8, y1 + 10, -0.5, 5, 1); sl(l[0] - 24, l[1] - 3, k[0] - 14, l[3] + 6, 0.06, 0.2, 29); for (let i = 0; i < 3; i++) sl(x1 - 36, un[1] + 2 + i * 8, x1 - 16, un[1] + 5.5 + i * 8, 0.06, 0.1, 29); [[x0 + 8, y0 + 7], [x1 - 8, y0 + 7], [x0 + 8, y1 - 7], [x1 - 8, y1 - 7]].forEach(([a, c], i) => { const q = E.at(a, c, d - 0.05); b.cyl(q[0], q[1], q[2], 3.4 * E.u(d), 0.1, 1, RX(Math.PI / 2), 0.2 + i * 0.1); });
    /* it listens */
    { const o = E.at(l[0] + 66, y0 - 32, d + 2.4), u = 1.35 * E.u(d), n = curve([[0, 0, 0], [0.4, 26, 0], [-3, 60, 0.4], [9, 88, 1], [36, 92, 1.7]].map(([a, c, z]) => [o[0] + a * u, o[1] + c * u, o[2] + z]), 6), e = n[n.length - 1], v = nrm(sub3(e, n[n.length - 3]));
      b.cyl(o[0], o[1] + 1.5 * u, o[2], 19 * u, 7 * u, 1).cyl(o[0], o[1] + 6 * u, o[2], 11 * u, 4 * u, 0); cable(b, n, 2.6 * u, 1); b.pipe(add3(e, v, -2 * u), add3(e, v, 9 * u), 6.5 * u, 0).pipe(add3(e, v, 9 * u), add3(e, v, 34 * u), 11 * u, 1); b.put('ball', ...add3(e, v, 34 * u), 22 * u, 22 * u, 22 * u, 1); for (let i = 0; i < 3; i++) b.pipe(add3(e, v, (12 + i * 7) * u), add3(e, v, (14 + i * 7) * u), 11.6 * u, 0); }
    return E.at(x1 - 78, un[1] + 12, d - 0.1); };
  yield;
  /* the ground they stand on, and what lies there */
  const fl = E.at(0, Y(wide ? 862 : 800), 24)[1]; b.box(0, fl - 1, -60, 400, 2, 130, 28);
  if (wide) for (let i = 0; i < 9; i++) { const y0 = b.R(872, 896), l = [[-40, y0, 19], [b.R(120, 420), b.R(866, 898), 20], [b.R(480, 900), b.R(868, 899), 19.6], [b.R(960, 1300), b.R(866, 896), 20], [1480, b.R(870, 896), 19]].map(([x, y, z]) => { const c = E.level(X(x), Y(y), fl + 0.12); void z; return c; }); cable(b, curve(l, 9), b.pick([0.1, 0.16, 0.24]), i % 4 === 1 ? 3 : 2); }
  yield;
  /* cables: down over them, from one to the next, and off to both sides */
  const hang = (l, px, m) => { const d0 = l[0][2]; cable(b, E.path(l.map(([x, y, d]) => [X(x), Y(y), d]), 8), px * s / 2 * E.u(d0), m === undefined ? 2 : m); };
  if (!wide) { hang([[-20, 140, 22], [62, 156, 22], [72, 280, 22], [66, 396, 22], [190, 408, 22], [196, 600, 22], [218, 612, 22], [224, 760, 22]], 7); hang([[330, -20, 22], [318, 130, 22], [322, 280, 22], [316, 400, 22], [204, 404, 22.4], [190, 596, 22.4], [84, 606, 22.4], [80, 760, 22.4]], 5, 3); hang([[-20, 404, 22], [60, 402, 22], [120, 398, 22.4], [320, 404, 22], [410, 396, 22]], 3.6); hang([[-20, 604, 22], [120, 600, 22], [230, 606, 22], [410, 596, 22]], 3.4); }
  if (wide) { hang([[430, -20, 22], [428, 120, 22], [434, 270, 22], [426, 380, 22], [436, 446, 22], [496, 520, 22], [500, 596, 23], [506, 650, 30]], 8); hang([[438, 440, 22.4], [470, 470, 22.4], [500, 600, 22.4], [560, 604, 22.4], [640, 606, 22.6], [644, 650, 30]], 4, 3);
  hang([[1092, -20, 22], [1094, 60, 22], [996, 268, 22], [928, 300, 22], [930, 436, 22], [884, 470, 22], [880, 600, 22], [904, 608, 22.6], [910, 660, 30]], 6); hang([[1240, 60, 22], [1296, 160, 22], [1300, 420, 22], [1302, 640, 22], [1310, 880, 22]], 9); hang([[1262, 40, 22.4], [1292, 250, 22.4], [1090, 262, 22.4], [1096, 420, 22.4], [1064, 430, 22.4], [1062, 600, 22.4], [1084, 650, 22.4], [1080, 880, 22.4]], 5);
  yield;
  hang([[196, 120, 22], [198, 370, 22], [192, 452, 22], [188, 700, 22], [184, 880, 22]], 7); hang([[-30, 366, 22], [80, 384, 22], [190, 380, 22], [206, 440, 22], [320, 452, 22], [420, 444, 22]], 4.6); hang([[-20, 706, 22], [90, 714, 22], [186, 660, 22], [300, 664, 22], [402, 672, 22], [414, 860, 22]], 5, 3);
  hang([[830, 160, 22], [930, 168, 22.2], [1000, 262, 22], [1100, 258, 22]], 3.4); hang([[600, 158, 22.4], [586, 166, 22.4], [430, 280, 22.4], [300, 288, 22.4], [206, 282, 22.4]], 3.6); }
  yield;
  /* behind them the wires of the street go by, and there are aerials on top */
  const far = (wide ? [[[-60, 96, 90], [340, 128, 90], [760, 88, 92], [1200, 22, 96], [1500, -40, 98]], [[-60, 40, 90], [400, 92, 90], [900, 40, 92], [1300, -30, 96]], [[-60, 150, 80], [300, 118, 84], [900, 104, 92], [1500, 90, 100]]] : [[[-30, 112, 90], [110, 122, 90], [260, 106, 92], [420, 60, 96]], [[-30, 70, 90], [140, 92, 90], [300, 64, 92], [420, 20, 96]], [[-30, 150, 80], [90, 142, 84], [240, 130, 92], [420, 118, 100]]]).map((l) => { const q = E.path(l.map(([x, y, d]) => [X(x), Y(y), d]), 12); cable(b, q, 1.6 * s / 2 * E.u(90)); return q; });
  (wide ? [[296, 112, 27, 66, 40, 0.4], [1150, 64, 26, 70, 44, 2.7], [94, 188, 27, 40, 30, 1.2]] : [[354, 136, 27, 60, 34, 2.6], [22, 156, 28, 40, 26, 0.5]]).forEach(([x, y, d, h, w, a]) => { const o = E.at(X(x), Y(y), d + 2), u = E.u(d) * s; aerial(b, E, o, h * u * 1.5, w * u, a, 1.8); });
  if (wide) { const o = E.at(X(646), Y(5), 26); [[560, -96], [742, -120]].forEach(([x, y]) => b.pipe(o, E.at(X(x), Y(y), 27), 0.06, 0)); }
  const spots = [...(wide ? [[380, 121, 25.4, -0.8], [352, 121, 25.6, 0.9], [1052, 73, 24.4, 1], [1398, 184, 24.4, -1.1]] : [[331, 139, 25.4, -1], [42, 160, 26, 0.9]]).map(([x, y, d, a]) => [E.at(X(x), Y(y), d), a, wide ? 0.6 : 0.46]), ...(wide ? [[0, 0.42, 1], [0, 0.45, -1], [2, 0.7, 0.9], [2, 0.73, 1.2], [1, 0.52, -0.8]] : [[0, 0.17, 1], [2, 0.78, -1]]).map(([w, t, a]) => [along(far[w]).at(t), a, wide ? 3.4 : 1.7])].map(([p, a, k]) => ({ P: p, a, k: k || 0.6 })), flock = Flock(spots, 31, 0.6), eye = Fixed(20, 26);
  let seen = [0, 0], key = null;
  const live = (g, t, S, p) => {
    const vx = S.ptr.x - seen[0], vy = S.ptr.y - seen[1], w = Ear.now(); seen = [S.ptr.x, S.ptr.y]; if (!STILL) flock.scare((o) => { const q = E.see(o.P); return (Math.hypot(vx, vy) > 3 && S.ptr.seen && Math.hypot(q[0] - S.ptr.x, q[1] - S.ptr.y) < 80) || (w.sent > 0.9 && U.hash(Math.floor(t * 9), o.s) > 0.6); }); flock.draw(g, t, STILL);
    /* what carries words; and the lamps, which are there without a size when they are out (see `aisle`) */
    const E1 = eye(p), c = crown(); g.keep('desk', [E1.n, ...c, ...['#line', '#send', '.under'].map(Page.part)].join(), () => { tube(g, E1, c, 0, 0.61); key = machine(g, E1); });
    { const e = w.typed > 0.05 || Math.floor(t * 1.4) % 2 ? 1 : 0; g.box(...key, 0.17 * e, 0.17 * e, 0.12 * e, w.typed > 0.05 ? 8 : 27); }
    lamps.forEach(([f, x, y, sd]) => { const v = U.hash(Math.floor(t * (1 + sd * 2) + sd * 9), sd), hot = v > 0.93 || w.sent * (0.4 + sd) > 0.5, e = hot || v > 0.25 ? 1 : 0; on(g, f.P(x, y, 0.3), f.q).box(0, 0, 0, 0.17 * e, 0.17 * e, 0.12 * e, hot ? 8 : 27); });
  };
  return { bounds: { c: [0, 0, -28], r: 24 }, sun: [-0.42, 0.56, 0.7], far: 1500, haze: 1.3, lean: 0.2, sharp: true, live, off: [0, (430 / 900 - 0.5) * S.h] };
}
/* the machine on a tall page. What the page puts there is not always as high as it was: it is measured */
function machineUp(b, E) {
  const d = 21, l = Page.part('#line') || [18, S.h - 178, 320, S.h - 134], k = Page.part('#send') || [S.w - 74, S.h - 168, S.w - 16, S.h - 138], un = Page.part('.under') || [16, S.h - 124, S.w - 16, S.h - 96], x0 = Math.max(5, l[0] - 36), x1 = Math.min(S.w - 5, k[2] + 12), y0 = l[1] - 11, y1 = Math.max(un[3], l[3] + 30) + 5;
  const sl = (a0, b0, a1, b1, z, t, m) => { const c = E.at((a0 + a1) / 2, (b0 + b1) / 2, d - z); b.box(c[0], c[1], c[2] - t / 2, (a1 - a0) * E.u(d - z), (b1 - b0) * E.u(d - z), t, m, null, 0.33); }; sl(x0, y0, x1, y1, 0, 5, 23); sl(x0 + 7, y1, x1 - 7, y1 + 8, -0.5, 5, 1); sl(l[0] - 9, l[1] - 2, Math.min(l[2] + 7, k[0] - 7), l[3] + 1, 0.06, 0.2, 29);
  [[x0 + 7, y0 + 6], [x1 - 7, y0 + 6], [x0 + 7, y1 - 6], [x1 - 7, y1 - 6]].forEach(([a, c], i) => { const v = E.at(a, c, d - 0.05); b.cyl(v[0], v[1], v[2], 3 * E.u(d), 0.1, 1, RX(Math.PI / 2), 0.2 + i * 0.1); });
  { const o = E.at(x0 + 57, y0 + 2, d + 1.6), u = (S.phone ? 0.8 : 1.3) * E.u(d), n = curve([[0, 0, 0], [0.4, 26, 0], [-3, 60, 0.4], [9, 88, 1], [36, 92, 1.7]].map(([a, c, z]) => [o[0] + a * u, o[1] + c * u, o[2] + z * 0.6]), 6), e = n[n.length - 1], v = nrm(sub3(e, n[n.length - 3])); b.cyl(o[0], o[1] + 1.5 * u, o[2], 19 * u, 7 * u, 1).cyl(o[0], o[1] + 6 * u, o[2], 11 * u, 4 * u, 0); cable(b, n, 2.6 * u, 1); b.pipe(add3(e, v, -2 * u), add3(e, v, 9 * u), 6.5 * u, 0).pipe(add3(e, v, 9 * u), add3(e, v, 34 * u), 11 * u, 1); b.put('ball', ...add3(e, v, 34 * u), 22 * u, 22 * u, 22 * u, 1); for (let i = 0; i < 3; i++) b.pipe(add3(e, v, (12 + i * 7) * u), add3(e, v, (14 + i * 7) * u), 11.6 * u, 0); }
  return E.at(x1 - 20, y1 - 14, d - 0.1);
}
/* where the wall stands on a page of any size, and the picture all its sets are given */
const wallPlace = (w, h) => { if (w < h * 0.95) { const X = (x) => x / 390 * w, Y = (y) => y / 844 * h, W = 900 * h / 844; return { X, Y, kx: w / 390, s: h / 900 * 0.9, box: [w / 2 - W / 2, Y(276) - 0.3 * W * 791 / 1440, W, W * 791 / 1440] }; } const s = h / 900, kx = clamp(w / 1440, s * 0.84, s * 1.22), X = (x) => w / 2 + (x - 720) * kx, Y = (y) => y * s; return { X, Y, kx, s, box: [X(0), Y(100), 1440 * kx, 791 * s] }; };
/* what the wall hears: how much is being typed (0..1), and what has just been said, which goes through all of them once */
const Ear = (() => {
  let n = 0, lines = -1, typed = 0, sent = 0, at = -1, last = 0, loud = 0, came = 0;
  /* going: one is still on the way. The lines that hang on the wall already are put up on the page as one comes there: nobody has said those just now.
     And what goes through the sets when one leaves runs out, it does not stop at once */
  return { now: () => ({ typed, sent, at, loud }), hear(S, going) {
    const dt = clamp(S.t - last, 0, 0.3), here = S.route === 'wall'; last = S.t; if (going) came = S.t;
    if (here) { const i = V.find('#line')[0], v = i ? i.value.length : 0, l = V.find('#lines .line').length; if (v !== n) typed = 1; n = v; if (lines >= 0 && l > lines && S.t - came > 1) sent = 1; lines = l; } else lines = -1;
    typed = Math.max(0, typed - dt * 2.2); sent = Math.max(0, sent - dt / 1.9); if (!here) return; const q = window.Aphesis && window.Aphesis.Sound ? window.Aphesis.Sound.level() : null; loud = q ? Math.max(q.rms * 2, loud * 0.7) : 0;
  } };
})();
