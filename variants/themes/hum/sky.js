/* ---------- the forum: lines between two poles ----------
   Nobody here has seen the ends of these poles. Whoever says something is given a line between them; the words stand on it as
   birds do, and those who answered sit beside them (by night they hang under it, for then they are bats). Where the rows of
   the page are now, there the lines are laid, anew for each drawing. Reading is climbing down, until there are roofs. */
const SKY = { dl: 40, dr: 47, hz: 0.93 };
/* the rows of the page that are in sight: y the wire each stands on, x0 x1 where its words begin and end, n how many answered,
   hot when it is pointed at, to the lines it answers */
const Rows = (() => {
  const kept = new WeakMap(), range = document.createRange(), ends = (el, to) => { range.selectNodeContents(el); if (to) range.setEndBefore(to); return [...range.getClientRects()].filter((q) => q.width > 1 && q.height > 1); };
  function measure(el, r, thread) {
    const w = el.querySelector(thread ? '.pm' : '.first'), l = w ? ends(w) : [], m = { x0: 0, x1: 0, y: r.height, n: 0, to: [] }; if (!l.length) return m;
    const low = Math.max(...l.map((q) => q.bottom)), last = thread ? l : l.filter((q) => q.bottom > low - 6); m.x0 = Math.min(...l.map((q) => q.left)) - r.left; m.x1 = Math.max(...last.map((q) => q.right)) - r.left; m.y = low - r.top;
    const t = el.querySelector('.meta'), e = t ? ends(t, t.querySelector('.sr')) : []; m.x2 = e.length ? Math.max(...e.map((q) => q.right)) - r.left : m.x1; m.n = t ? +(/(\d+) repl/.exec(t.textContent) || [0, 0])[1] : 0;
    if (thread) m.to = [...new Set([...el.querySelectorAll('a.ref')].map((a) => +a.hash.split('/').pop()).filter((v) => v))]; return m;
  }
  return {
    none: Object.assign([], { thread: false, head: [null, null], max: 0, at: () => null }),
    read(S) {
      const board = V.find('.threads .row'), thread = !board.length, all = thread ? V.find('.posts .post') : board, out = []; let a = 0, z = all.length; const oy = S.oy || 0;
      while (a < z) { const m = (a + z) >> 1; if (all[m].getBoundingClientRect().bottom + oy < -160) a = m + 1; else z = m; }
      for (let i = a; i < all.length; i++) {
        const el = all[i], r = el.getBoundingClientRect(); if (r.top + oy > S.h + 160) break; const k = S.w + ':' + Math.round(r.height); let m = kept.get(el); if (!m || m.k !== k) { m = measure(el, r, thread); m.k = k; kept.set(el, m); } if (!m.x1) continue;
        const sg = thread && el.querySelector('.sigil, .owner-eye'), sr = sg && sg.getBoundingClientRect(); out.push({ el, i, y: r.top + oy + m.y, x0: r.left + (sr ? Math.min(m.x0, sr.left - r.left) : m.x0), x1: r.left + m.x1, x2: r.left + m.x2, n: m.n, hot: el.matches(':hover,:focus-visible,:focus-within,.hit'), to: m.to, thread });
      }
      out.thread = thread; out.head = ['h1 .w', '.lede'].map((s) => { const e = V.find(s)[0], q = e && e.getBoundingClientRect(); return q && q.width ? { x0: q.left, x1: q.right, y: q.bottom + oy } : null; });
      /* where the other lines of the thread are that these answer to, though they may be out of sight; and how far all of it can be scrolled */
      const to = new Map(); for (const o of out) for (const n of o.to) { if (to.has(n)) continue; const e = V.find('#p-' + n)[0], h = e && (out.find((q) => q.el === e) || e.getBoundingClientRect()); to.set(n, h ? (h.el ? h : { x0: h.left, y: h.top + oy + 40 }) : null); }
      const q = V.find('#scroller')[0]; out.at = (n) => to.get(n) || null; out.max = q ? Math.max(0, q.scrollHeight - q.clientHeight) : 0; return out;
    },
  };
})();
/* a bat, hanging by its feet from P: k its size, sw how it swings, open 0..1 its wings */
function bat(b, P, k, sw, open, shut) {
  const g = on(b, P, RZ(sw || 0), k), asleep = open < 0.12, m = (s, l) => l.map(([x, y]) => [s * x, y, 0.12]); g.put(asleep ? 'bats' : 'batb', 0, 0, 0, 1, 1, 1, 20);
  [-1, 1].forEach((s) => {
    if (!asleep) g.put('batw', 0, 0, -0.05, s * open, 1, 1, 20);
    /* the bones of a hand, with a skin between them */
    (asleep ? [[[0.84, -2.08], [0.7, -1.35], [0.32, -0.6]], [[0.6, -2.06], [0.38, -1.3], [0.12, -0.62]]] : [[[1.7 * open, -2.26], [3.4 * open, -1.7]], [[1.7 * open, -2.26], [2.8 * open, -0.6]], [[1.7 * open, -2.26], [1.76 * open, -0.2]]]).forEach((l, i) => { const q = m(s, l); for (let j = 1; j < q.length; j++) g.pipe(q[j - 1], q[j], 0.035, i || !asleep ? 1 : 0, 0.4); });
    const e = shut ? 0 : 1; g.box(s * 0.17, -2.36, 0.14, 0.11 * e, 0.1 * e, 0.06 * e, 27);
  });
}
/* the cord of a telephone between two places of the page: coiled, and stretched as far as it has to be. bow: how far it hangs
   out to the side */
function cord(g, E, p, q, bow, d, r, m, th) {
  const u = E.u(d), c1 = [p[0] - bow * 1.35, lerp(p[1], q[1], 0.2)], c2 = [q[0] - bow * 1.35, lerp(p[1], q[1], 0.8)], bez = (t) => [0, 1].map((i) => { const s = 1 - t; return s * s * s * p[i] + 3 * s * s * t * c1[i] + 3 * s * t * t * c2[i] + t * t * t * q[i]; }), L = Math.hypot(p[0] - q[0], p[1] - q[1]) + bow * 1.2, T = clamp(L / 7.6, 5, 60), N = Math.round(T * 7); let a = null;
  for (let j = 0; j <= N; j++) {
    const t = j / N, c = bez(t), e = bez(Math.min(1, t + 0.01)), f = bez(Math.max(0, t - 0.01)); if (c[1] < -40 || c[1] > S.h + 40) { a = null; continue; }
    const l = Math.hypot(e[0] - f[0], e[1] - f[1]) || 1, n = [-(e[1] - f[1]) / l, (e[0] - f[0]) / l], w = r * clamp(Math.min(t, 1 - t) * T * 0.55), an = t * T * 6.2832, o = Math.cos(an) * w, z = E.at(c[0] + n[0] * o, c[1] + n[1] * o, d + Math.sin(an) * w * u); if (a) g.pipe(a, z, th * u, m, 0.5); a = z;
  }
}
/* one of the poles. x: its middle on the page, d how far, r how thick (px), y0 where it begins; what is on it comes by as one climbs */
function mast(g, E, S, x, d, r, y0, seed, side) {
  const u = E.u(d), sc = S.scroll || 0, L = 300, f = on(g, E.at(x, 0, d), null, u), sd = (i, k) => U.hash(i * 3.7 + seed, k), i0 = Math.max(0, Math.floor((sc - 200) / L)), i1 = Math.floor((sc + S.h + 200) / L), Y = (y) => -(y - sc);
  for (let i = i0; i <= i1; i++) {
    const a = Math.max(y0, i * L), b1 = (i + 1) * L; f.cyl(0, Y((a + b1) / 2), 0, r, b1 - a, 3, null, sd(i, 1)); f.cyl(0, Y(b1), 0, r * 1.07, 9, 0, RZ(0.012 * (i % 3 - 1)), sd(i, 2)).box(r * 0.6, Y(b1), r * 0.92, 11, 13, 9, 0, null, sd(i, 3)).cyl(r * 0.6, Y(b1), r * 0.92 + 7, 2.4, 9, 1, RX(Math.PI / 2), 0.4);
    f.cyl(0, Y(a + 118), 0, r * 1.05, 5, 0, null, sd(i, 4)); for (let j = 0; j < 7; j++) { const y = i * L + 20 + j * 43; if (y > y0 + 20) f.cyl((j % 2 ? 1 : -1) * (r + 7), Y(y), 4, 1.7, 17, 1, RZ(Math.PI / 2), 0.5); }
    f.cyl(side * (r + 5), Y(i * L + L / 2 + 20), -6, 3.6, L, 1, null, sd(i, 6)).cyl(side * (r + 13), Y(i * L + L / 2 + 20), -9, 2.4, L, 1, null, sd(i, 7)); for (let j = 0; j < 3; j++) f.box(side * (r + 8), Y(i * L + 70 + j * 100), -4, 22, 4, 5, 0, null, 0.3);
  }
  if (y0 > sc - 60) f.cyl(0, Y(y0) + 2, 0, r * 0.86, 5, 1, null, 0.2);
  return { f, Y, r, in: (y, h) => y + h > sc - 40 && y < sc + S.h + 40 };
}
/* what is on them. Each is given the frame of its pole, in pixels, and the y it begins at */
const GEAR = {
  tank(f, Y, y, r, s) { const T = f.on(s * (r + 62), Y(y + 176), 0, RZ(-0.02)); tank(T, 50, 150, 24); T.box(-s * 56, 118, 0, 46, 8, 12, 1).box(-s * 56, 40, 0, 46, 8, 12, 1); pin(T.on(-18, 162, 8), 40, 18); pin(T.on(16, 162, -4), 34, 16); T.run([[-18, 200, 8], [-10, 232, 4], [s * -30, 236, 0], [-s * (r + 50), 214, 0]], 2, 2, 1).run([[16, 194, -4], [24, 214, 0], [0, 224, 0], [-s * (r + 40), 190, 0]], 1.8, 2, 1).run([[20, 4, 30], [22, -26, 30], [4, -52, 24], [-s * 60, -70, 10]], 3.4, 2, 1).run([[-14, 4, 30], [-10, -34, 30], [-s * 58, -48, 14]], 2.6, 3, 1); },
  lamp(f, Y, y, r, s) { f.run([[s * r * 0.5, Y(y + 34), 6], [s * (r + 24), Y(y + 6), 8], [s * (r + 70), Y(y - 4), 8], [s * (r + 100), Y(y + 4), 8]], 3.4, 1, 1).box(s * r * 0.7, Y(y + 34), 8, 14, 30, 12, 0); const L = f.on(s * (r + 112), Y(y + 12), 8, RZ(s * -0.1)); L.put('lid', 0, 6, 0, 62, 20, 34, 1).cyl(0, 14, 0, 7, 14, 0).put('ball', 0, -4, 0, 34, 15, 22, 27); },
  box(f, Y, y, r) { const B = f.on(4, Y(y + 52), r + 6, RY(0.12)); B.box(0, 0, 0, 40, 88, 18, 0).box(0, 46, 1, 46, 5, 22, 0).box(2, 26, 10, 12, 20, 3, 1).box(-1, -14, 9.6, 2, 46, 1, 1).cyl(-9, -50, 0, 4, 14, 1).cyl(10, -50, 0, 3, 14, 1); f.run([[-5, Y(y + 104), r + 6], [-8, Y(y + 150), r + 3], [6, Y(y + 214), r + 3], [2, Y(y + 290), r]], 3.6, 2, 1).run([[14, Y(y + 104), r + 6], [18, Y(y + 160), r + 2], [r * 0.7, Y(y + 230), r * 0.7]], 2.6, 3, 1); },
  plate(f, Y, y, r) { f.on(0, Y(y), 0, RY(-0.3)).box(0, 0, r + 1, 30, 20, 2, 0).box(1, 2, r + 2.4, 18, 3, 1, 1).box(-3, -4, r + 2.4, 12, 3, 1, 1); },
  horn(f, Y, y, r, s) { const o = f.on(s * (r + 20), Y(y + 40), 8); o.box(-s * 12, 0, -2, 30, 9, 9, 1); f.on(s * (r + 50), Y(y + 48), 14, f.turn(RZ(s * 0.55), RX(-1.05))).put('horn', 0, -10, 0, 92, 84, 92, 0); f.run([[s * (r + 34), Y(y + 26), 0], [s * (r + 20), Y(y + 6), 0], [s * r, Y(y + 24), 0]], 2, 2, 1); },
  /* crows build with what there is here: wire, and a few hangers that somebody misses */
  nest(f, Y, y, r, s) { const c = [s * (r + 44), Y(y), 0], q = A.rng(41); f.box(s * (r + 34), Y(y) - 16, 0, 96, 7, 9, 1).pipe([s * (r + 70), Y(y) - 16, 0], [0, Y(y) - 60, 0], 2.4, 1); for (let i = 0; i < 46; i++) { const a = q() * 6.283, R = 30 + q() * 22, h = -10 + q() * 22, l = 0.9 + q() * 1.5, e = q() * 0.5 - 0.25, w = arcs(5, (t) => [c[0] + Math.cos(a + l * t) * R, c[1] + h + Math.sin(t * 3 + i) * 4 + e * 30 * (t - 0.5), Math.sin(a + l * t) * R * 0.7]); for (let j = 1; j < 6; j++) f.pipe(w[j - 1], w[j], 1.3 + q() * 0.7, i % 9 === 4 ? 3 : 2); if (i % 5 === 0) f.pipe(w[5], [w[5][0] + (q() - 0.4) * s * 34, w[5][1] + (q() - 0.5) * 22, w[5][2]], 1.1, 2); }
    [[-22, 0.5], [30, -0.35]].forEach(([dx, a], i) => { const H = f.on(c[0] + dx, c[1] - 2 + i * 6, 30, RZ(a)); H.pipe([-20, 0, 0], [20, 0, 0], 1.2, 2).pipe([-20, 0, 0], [0, 13, 0], 1.2, 2).pipe([20, 0, 0], [0, 13, 0], 1.2, 2).run([[0, 13, 0], [0, 20, 0], [5, 24, 0], [8, 19, 0]], 1.2, 2, 1); }); },
};
function* lines(b, wide) {
  const at0 = { eye: [0, 15, 0], look: [0, 15, -100], fov: 0.8, shift: [0, (0.5 - SKY.hz) * 2] }, E = Eye(at0, S.w, S.h), s = S.h / 900, M = (x, y, d) => E.at(x / 1440 * S.w, y * s, d), hz = SKY.hz * 900;
  /* the street, far down; it is only seen by who climbs down to it */
  b.box(0, -3, -3400, 12000, 6, 6400, 19);
  yield* times(120, 10, () => { const d = b.R(700, 3600), q = M(b.R(-60, 1500), hz, d); house(on(b, [q[0], 0, q[2]], RY(b.R(-0.9, 0.9))), { w: b.R(40, 100), d: b.R(50, 76), h: b.R(16, 26), rise: b.R(9, 15), wall: b.chance(0.4) ? 1 : 9, ribs: 0, over: 7, far: 1 }); });
  const near = wide ? [[1352, 150, -0.62, 74, 46, 28, 9], [1170, 230, 0.5, 80, 50, 27, 1], [96, 190, 0.75, 78, 50, 28, 9], [250, 300, -0.4, 84, 52, 28, 1], [-20, 130, 0.3, 60, 44, 27, 1], [1480, 210, 0.4, 80, 50, 30, 1]] : [[1180, 190, -0.62, 60, 46, 26, 9], [140, 260, 0.6, 70, 50, 26, 1]];
  yield* each(near, ([x, d, a, w, dd, h, wall]) => { const q = M(x, hz, d), g = on(b, [q[0], 0, q[2]], RY(a)); house(g, { w, d: dd, h, rise: 15, wall, side: 4, over: 5, rows: 5 }); slats(g.on(-w * 0.2, 15, dd / 2 + 0.3), 13, 12, 10, 1); slats(g.on(w * 0.22, 15, dd / 2 + 0.3), 12, 12, 10, 1); });
  yield* each([[1424, 120, 46], [1300, 128, 38], [30, 120, 46], [150, 134, 36], [1210, 190, 40], [330, 210, 40]], ([x, d, r], i) => { const q = M(x, hz + 24, d); bush(b, [q[0], 13 + i % 3 * 3, q[2]], r * 0.36, 230, 1.5, 0.7); });
  [[1300, 150], [200, 190], [1160, 230], [1402, 210], [66, 300]].forEach(([x, d], i) => { const q = M(x, hz, d); aerial(b, E, [q[0], 40, q[2]], 16, 6, 0.5 + i * 0.8, 1.2); });
  const mem = new WeakMap(), eye = Fixed(SKY.dl, SKY.dr, 84); let last = -1, seen = [0, 0], was = 0, sway = 0, lampAt = null, tops = null, tr = null;
  const live = (g, t, S, p) => {
    const E = eye(p), ph = S.phone, dt = last < 0 ? 0 : clamp(t - last, 0, 0.3), L = Page.rows, night = S.night > 0.42, z = ph ? 0.8 : 1; last = t;
    const vx = S.ptr.x - seen[0], vy = S.ptr.y - seen[1], mv = Math.hypot(vx, vy), py = seen[1]; seen = [S.ptr.x, S.ptr.y]; sway = clamp(sway * 0.72 + ((S.scroll || 0) - was) * 0.12, -26, 26); was = S.scroll || 0;
    const [pl, pr] = sky.poles(S), one = pl < 0, bare = pl < 222, rl = one ? 0 : 23, rr = ph ? 15 : 17, xl = one ? -30 : pl + rl + 17, xr = ph ? pr - rr - 9 : pr - rr - 15, dl = SKY.dl, dr = SKY.dr, dep = (x) => lerp(dl, dr, clamp((x - xl) / (xr - xl), -0.3, 1.3)), D3 = (x, y, e) => E.at(x, y, dep(x) + (e || 0));
    const sc = S.scroll || 0, Lp = 1360, as = E.n + ',' + sc + ',';
    /* ---- the poles, and what is on them ---- */
    g.keep('poles', as, () => {
      const A1 = one ? null : mast(g, E, S, pl, dl, rl, 40, 2, -1), A2 = mast(g, E, S, pr, dr, rr, ph ? -400 : 74, 7, ph ? -1 : 1); lampAt = null;
      if (A1) for (let k = Math.max(0, Math.floor(sc / Lp) - 1); k <= Math.floor((sc + S.h) / Lp); k++) [['plate', 330], ['tank', 176], ['lamp', 470], ['box', 612], ['horn', 940], ['plate', 1190]].forEach(([n, y]) => { if (!A1.in(k * Lp + y - 60, 330)) return; GEAR[n](A1.f, A1.Y, k * Lp + y, rl, -1); if (n === 'lamp') lampAt = [pl - rl - 112, k * Lp + y + 20 - sc]; });
      if (!ph) for (let k = Math.max(0, Math.floor(sc / Lp) - 1); k <= Math.floor((sc + S.h) / Lp); k++) [['nest', 96], ['box', 384], ['plate', 640], ['horn', 780], ['tank', 1060]].forEach(([n, y]) => { if (A2.in(k * Lp + y - 60, 330)) GEAR[n](A2.f, A2.Y, k * Lp + y, rr, 1); });
    }); sky.lamp = lampAt;
    /* ---- their tops, and what comes in there ---- */
    if (!ph && sc < 200) {
      /* the corner of the page belongs to the φ: where the left pole stands near it, its arms go to the other side only, and where it would
         stand under it, it is beyond the edge. The upper arm hangs high enough to leave the gloss over the title its breathing (yl) */
      const y = 72 - sc, yl = y - 12, a = [pl - 118, pl - 62, pl + 58, pl + 92], ar = (x0, x1, y1, d, h) => { const q = E.at((x0 + x1) / 2, y1, d - 1); g.box(q[0], q[1], q[2], (x1 - x0) * E.u(d), h * E.u(d), 1, 1, null, 0.3); };
      g.keep('tops', as, () => {
        if (!one) { ar(bare ? pl - 32 : pl - 132, pl + 104, yl, dl, 11); ar(bare ? pl - 32 : pl - 74, pl + 66, y + 44, dl, 8); g.pipe(E.at(pl + 78, yl, dl - 1.4), E.at(pl, y + 66, dl - 1), 0.12, 1); if (!bare) g.pipe(E.at(pl - 90, yl, dl - 1.4), E.at(pl, y + 66, dl - 1), 0.12, 1); }
        tops = a.map((x, i) => { if (one || (bare && i < 2)) return null; const f = on(g, E.at(x, yl - 5, dl - 1), null, E.u(dl)); pin(f, 40, 24); return [x, yl - 42]; }); ar(pr - 70, pr + 76, y + 14, dr, 9); tr = [pr - 60, pr - 34, pr + 34].map((x) => { const f = on(g, E.at(x, y + 10, dr - 1), null, E.u(dr)); pin(f, 34, 20); return [x, y - 22]; });
      });
      const hang = (a0, a1, sg, px, d0, d1) => { const q = arcs(22, (e) => E.at(lerp(a0[0], a1[0], e), lerp(a0[1], a1[1], e) + sg * 4 * e * (1 - e) + 1.4 * Math.sin(t * 0.8 + a0[0]) * e * (1 - e) * 4, lerp(d0, d1, e))); cable(g, q, (e) => px / 2 * E.u(lerp(d0, d1, e))); return q; };
      hang(tops[2] || [S.w * 0.2, y - 100], tr[0], 26, 2.6, dl - 1, dr - 1); hang(tops[3] || [S.w * 0.36, y - 104], tr[1], 16, 2.2, dl - 1, dr - 1); if (tops[0]) { hang(tops[0], [-60, y - 96], 18, 2.8, dl - 1, 60); hang(tops[1], [-60, y - 60], 22, 2.2, dl - 1, 64); hang([pl - 70, y + 44], [-60, y + 10], 24, 2, dl - 1, 66); } hang(tr[2], [S.w + 60, y - 120], 20, 2.4, dr - 1, 70); hang([pr + 70, y + 12], [S.w + 60, y - 60], 16, 1.8, dr - 1, 70);
    }
    /* ---- the lines ---- */
    /* somebody looks at a picture: then every line there is goes up between the poles, those who sat here leave, and nobody is on the telephone */
    const vw = V.pictures.find((q) => q.kind === 'viewer'), vk = vw ? vw.k : 0;
    const line = (o, px, sag, opt, at) => {
      px *= 1 - 0.55 * vk;
      let q = mem.get(o.key); if (!q) { q = { amp: 0, b: [], s: U.hash(o.y + sc, 3), t: -9 }; mem.set(o.key, q); } const f = (x) => { const e = clamp((x - xl) / (xr - xl)); return o.y + 3 + sag * 4 * e * (1 - e) - sag * 0.62; };
      /* a finger that goes across one plucks it */
      if (!STILL && dt && S.ptr.seen && S.ptr.x > xl && S.ptr.x < xr && (py - f(S.ptr.x - vx)) * (S.ptr.y - f(S.ptr.x)) < 0 && mv > 2) { q.amp = clamp(0.3 + mv / 90); q.at = clamp((S.ptr.x - xl) / (xr - xl), 0.1, 0.9); q.t = t; sky.pluck = { k: o.i || 0, a: q.amp }; } q.amp *= Math.pow(0.05, dt); if (q.amp < 0.02) q.amp = 0; if (o.hot && !q.hot) q.t = t; q.hot = o.hot;
      const y = (x) => { const e = clamp((x - xl) / (xr - xl)); return f(x) + (q.amp ? q.amp * 9 * Math.sin(e * 3.1416) * Math.cos(t * 41) + q.amp * 5 * Math.sin(e * 6.2832) * Math.sin(t * 57) : 0); }, n = 28;
      if (!ph) { const fy = S.h * 0.56, e1 = [S.w + 70, fy + (o.y - fy) * 0.62 - 20]; o.out = arcs(12, (e) => [lerp(xr, e1[0], e), lerp(f(xr), e1[1], e) + (16 + q.s * 12) * 4 * e * (1 - e), lerp(dr, 84, e)]); }
      /* (one that nobody has touched hangs as it did) */
      const lay = () => {
        const w = arcs(n, (e) => { const x = lerp(xl, xr, e); return D3(x, y(x)); }); cable(g, w, (e) => px / 2 * E.u(lerp(dl, dr, e)), o.hot ? 8 : 2);
        /* where it is held */
        const hold = (x, d, dir, r, k) => { const u = E.u(d), f1 = on(g, E.at(x, f(x), d), null, u * k); f1.put('pin', 0, -9, 0, 17, 27, 17, 6, null, q.s).cyl(0, -23, 0, 2.4, 9, 1, null, 0.4).box(-dir * (r * 0.5 + 9), -28, -2, r + 34, 6.4, 7, 1, null, q.s).cyl(0, 0, 0, 6.4, 3.4, 2, null, 0.4); g.pipe(E.at(x - dir * 5, f(x) + 0.6, d), E.at(x + dir * 9, f(x) + 0.4, d - 0.05), 2.1 * u, 2); };
        if (!one) hold(xl, dl, 1, rl, 1); hold(xr, dr, -1, rr, 0.86);
        /* it goes on past them */
        if (!ph && o.y > -30 && o.y < S.h + 30) { cable(g, o.out.map((v) => E.at(...v)), (e) => px * 0.42 * E.u(lerp(dr, 84, e)), 2); if (!one && q.s > 0.45 && opt !== 0) cable(g, arcs(9, (e) => E.at(lerp(xl, -60, e), f(xl) + (q.s - 0.9) * 90 * e + 20 * 4 * e * (1 - e), lerp(dl, 66, e) + 1.6 * Math.sin(e * 3.14))), (e) => px * 0.42 * E.u(lerp(dl, 66, e)), 2); }
        if (opt === 0 && !ph) [0.07, 0.9].forEach((e) => splice(g, w, e, 6 * E.u(dl), 34 * E.u(dl)));
      };
      if (q.amp) lay(); else g.keep('line' + at, [as, o.y, px, sag, q.s, o.hot].join(), lay);
      /* what is sent along it (and when nothing is, that is there without a size: see `aisle`) */
      const run = (e, m, wd) => { const on = e > 0 && e < 0.97, x = lerp(xl, xr, on ? e : 0); g.pipe(D3(x, y(x)), D3(x + 15 * z, y(x + 15 * z)), on ? wd * E.u(dep(x)) : 0, m); }; if (o.hot) for (let j = 0; j < 4; j++) run((t * 1.1 + j / 4) % 1, 8, 2.6); else if (!STILL && o.i !== undefined) { const c = Math.floor(t * 0.22 + q.s * 9), e = (t * 0.22 + q.s * 9) % 1; run(U.hash(c, q.s) > 0.66 ? e * 1.6 : 0, 8, 1.9); }
      o.f = y; o.q = q;
    };
    const H = L.head;
    if (H[0]) { const o = { ...H[0], key: SKY }; o.y += ph ? 4 : 14; line(o, ph ? 6 : 8, ph ? 8 : 13, 0, 0); }
    L.forEach((o, i) => { o.key = o.el; line(o, ph ? 2.6 : 3, ph ? 7 : 11, 1, i + 1); });
    /* ---- those who answered ---- */
    const kk = (ph ? 9.4 : 11.6), sit = (o, x, y, d, j) => {
      const h = U.hash(o.i * 7 + j, 5), u = E.u(d), gone = clamp(vk * 1.8 - h * 0.6); if (gone >= 1) return;
      if (gone > 0) { const s = h < 0.5 ? -1 : 1, P = E.at(x + s * gone * S.w * 0.4, y - 4 - gone * (1.4 - gone * 0.4) * S.h * 0.9, d); if (night) bat(g, P, 13 * u, Math.PI - s * 0.5, [1, 0.8, 0.4, 0.75][(Math.floor(t * 12) + j) & 3], true); else bird(g, P, [s, 0, 0.3], kk * u, false, Math.floor(t * 14) + j); return; }
      const q = o.q, B = q.b[j] || (q.b[j] = { t: -9, h }), ago = t - q.t; if (!STILL && ago < 0.12 && h < 0.75 && B.t < q.t - 0.5) B.t = t + h * 0.25; const fl = STILL ? 9 : t - B.t;
      if (night) { const op = fl > 0 && fl < 1.1 ? Math.sin(fl / 1.1 * 3.1416) : 0; bat(g, E.at(x, y + 1, d), (ph ? 10.4 : 13) * (0.88 + h * 0.26) * u, 0.05 * Math.sin(t * 1.1 + h * 9) + q.amp * 0.3 * Math.sin(t * 30 + j), op, U.hash(Math.floor(t * 2.2 + h * 20), h) > 0.9); return; }
      const a = (h < 0.5 ? -1 : 1) * (0.9 + h * 0.7), lk = S.ptr.seen && !ph && Math.hypot(S.ptr.x - x, S.ptr.y - y) < 190 ? clamp((S.ptr.x - x) / 60, -1, 1) * 1.3 - a * 0.4 : (U.hash(Math.floor((t + h * 9) * 0.7), h) - 0.5) * 2.2, k = kk * (0.84 + h * 0.34) * u;
      if (fl > 0 && fl < 1) { const e = fl, up = Math.sin(e * 3.1416); bird(g, E.at(x + Math.sin(e * 6.28) * 14 * (h - 0.5), y - 3 - up * (20 + h * 30), d), [Math.sin(a), 0, 0.3], k, false, Math.floor(t * 14) + j); } else bird(g, E.at(x, y - 1.6 + (o.hot && U.hash(Math.floor(t * 9), h) > 0.8 ? -3 : 0), d), [Math.sin(a), 0, Math.cos(a)], k, true, 0, lk);
    };
    L.forEach((o) => {
      let n = o.thread ? (U.hash(o.i, 8) > 0.6 || o.i === 0 ? 1 : 0) : Math.min(o.n, 24), x = Math.max(o.x1, night ? o.x2 : 0) + (ph ? 16 : 26), j = 0; const lim = xr - (ph ? 12 : 20);
      while (n > 0 && x < lim) { sit(o, x, o.f(x), dep(x), j); x += (night ? (ph ? 21 : 27) : ph ? 12.5 : 17) + U.hash(o.i + j, 2) * U.hash(o.i, j) * 34; n--; j++; }
      if (n > 0 && o.out) { const l = o.out, m = l.length - 1; let e = 0.1; while (n > 0 && e < 0.96) { const i = Math.min(m - 1, Math.floor(e * m)), v = mix3(l[i], l[i + 1], e * m - i); sit(o, v[0], v[1], v[2], j); e += 0.05 + U.hash(o.i * 3 + j, 4) * 0.08; n--; j++; } }
    });
    /* ---- who answers whom ---- */
    if (L.thread && vk < 0.9) { let cords = 0; const lane = [], fall = vk * vk * S.h * 1.6; L.forEach((o) => o.to.forEach((n) => {
      const m = L.at(n); if (!m) return; const y1 = o.y + 1 + fall, y0 = m.y + 1 + fall, a = Math.min(y0, y1), c = Math.max(y0, y1); if (c < -20 || a > S.h + 20) return; let k = 0; while (lane[k] && lane[k].some(([p0, p1]) => a < p1 && c > p0)) k++; (lane[k] = lane[k] || []).push([a, c]);
      const x = o.x0 - (ph ? 3 : 7), hot = o.hot || m.hot; g.keep('cord' + cords++, [as, x, y0, y1, k, sway, hot].join(), () => { cord(g, E, [x - 2, y0 + 5], [x - 2, y1 - 3], (ph ? 7 : 17) + k * (ph ? 4 : 10) + sway * 0.4, dl - 0.6 - k * 0.3, ph ? 3.4 : 5.2, hot ? 8 : k % 3 === 2 ? 3 : 2, ph ? 1.05 : 1.3);
      [[y0 + 1, 1], [y1 + 1, -1]].forEach(([y, v]) => { const q = E.at(x, y, dl - 0.6), u = E.u(dl); g.box(q[0], q[1] - v * 2 * u, q[2], 9 * u, 11 * u, 7 * u, 1, null, 0.3); }); });
    })); }
    /* what the lines of a picture are held by: porcelain on both sides of either pole, one for every bundle */
    if (vk > 0.01) { const B = ph ? 34 : 40; for (let i = 0; i <= S.h / B + 1; i++) [[pl, dl, rl], [pr, dr, rr]].forEach(([x, d, r], j) => { if (one && !j) return; const e = clamp(vk * 2.4 - U.hash(i, 12 + j) * 1.2), u = E.u(d); if (e > 0) [-1, 1].forEach((v) => { g.pipe(E.at(x + v * r * 0.8, i * B, d), E.at(x + v * (r + 6 * e), i * B, d), 2.4 * u, 1).put('pin', ...E.at(x + v * (r + 11 * e), i * B, d - 0.2), 15 * u, 19 * u * e, 15 * u, 6, RZ(-v * Math.PI / 2), 0.4); }); }); }
    /* the one who lives in the nest */
    if (!ph && sc < 220) { const h = U.hash(Math.floor(t * 0.6), 4); bird(g, E.at(pr + rr + 38, 92 - sc, dr), [-0.9, 0, 0.5], 14 * E.u(dr), true, 0, (h - 0.5) * 2); }
    g.page = true; sky.busy = !STILL && ((vw && vw.going) || L.some((o) => o.hot || (o.q && (o.q.amp || t - o.q.t < 1.2))) || Math.abs(sway) > 0.5);
  };
  return { bounds: { c: [0, 20, -160], r: 160 }, sun: [-0.52, 0.55, 0.66], far: 1500, haze: 1.25, lean: 0.5, live, off: [0, (SKY.hz - 0.5) * S.h] };
}
/* what the sky has to say to the rest: that something in it moves, and that a line was touched */
const sky = { busy: false, pluck: null, lamp: null, /* where the two poles stand, across */ poles: (S) => { const W = Math.min(304, S.w / 2 - 16); return S.phone ? [-40, S.w + 3] : [S.w < 1020 ? -40 : S.w / 2 - W - 86, Math.min(S.w / 2 + W + 90, S.w + 3)]; } };
