/* ---------- book: under the ferns, a sheet of a herbarium and one great leaf the sun has printed ----------
   The fern throws its shadow on the paper. When the eye closes, the paper is blueprint, and where the shadow was it has
   stayed white, as in the albums of ferns and algae of the 1840s. */
PLACES.book = (m, env) => {
  const pose = { x: -1.05, y: 0.34, z: 1.0, yaw: -0.62, pitch: 0.12, roll: -0.02, zf: 0.92, ap: 1.1 }, st = Stand(m, () => pose), field = { tufts: [], k: 1 }, page = Page({ leaf: '#leaf', plate: '#plate canvas', title: '#head .title', gloss: '#head .gloss-title', note: '#caption' });
  let back = [], mid = [], over = [], sheet = null, leaf = null, ph = false;
  const TONE = [[[20, 50, 20], [54, 102, 36], [134, 168, 66], [236, 234, 168]], [[8, 30, 66], [18, 60, 106], [104, 150, 180], [234, 242, 240]]];
  function* make(S) {
    const narrow = STACKED.book.matches, T = yield* sow(m, pose, { near: 0.35, far: 6, h: narrow ? [0.035, 0.05] : [0.07, 0.12], seed: 5, cell: 0.05, grow: 0.06 }), R0 = M.rng(4), edge = (S.oy + (narrow ? 1.01 : 0.985) * S.vh) * m.PR;
    /* what grows before the sheet comes up from under its lower edge: where the ground is, its feet would stand on the paper. And it leaves the words there free; on a phone it is a fringe at the very foot of the page */
    st.rest(() => { for (const u of T) if (m.project(u.x, u.y, u.z) && m.slice(m.P.z) <= m.slice(0.95) && (narrow || (m.P.x > 0.47 * m.W && m.P.x < 0.98 * m.W)) && m.P.y < edge) { const d = (edge + R0() * 14 * m.PR - m.P.y) / m.P.s; u.y -= d; if (!narrow) u.hgt += d; } });
    if (!narrow) st.rest(() => m.clearing(T, 0.585 * S.w * m.PR, edge, 105 * m.PR, 1.15, R0, 0)); yield;
    ph = narrow; const P = (p, a, b, z, o) => plantAt(m, st, S, Object.assign({ p, a, b, z }, o)), F = ['frondA', 'frondB', 'frondC'], R = M.rng(12); back = [];
    for (let i = 0; i < (ph ? 9 : 15); i++) { const x = (i + 0.5) / (ph ? 9 : 15) * 1.3 - 0.15, z = 1.7 + R() * 1.7, h = 0.95 + R() * 0.55; back.push(P(F[i % 3], [x, 1.02 + R() * 0.12], [x + (R() - 0.5) * 0.34, 1.05 - h], z, { flip: R() < 0.5, lit: 0.62 + R() * 0.5, fog: 0.10 + 0.13 * (z - 1.7), shade: 0.6, lean: (R() - 0.5) * 0.3 })); }
    if (ph) {
      mid = [P('frondA', [-0.08, 0.60], [0.34, 0.06], 1.15, { lit: 0.8, lean: 0.24, shade: 0.4 }), P('frondB', [1.10, 0.62], [0.72, 0.05], 1.2, { flip: 1, lit: 0.72, lean: -0.25, shade: 0.4 })];
      over = [];
    } else {
      mid = [P('frondB', [-0.04, 1.08], [0.05, 0.10], 1.25, { lit: 0.78, lean: 0.22, shade: 0.5 }), P('frondA', [0.50, 1.10], [0.44, 0.16], 1.3, { flip: 1, lit: 0.70, lean: -0.2, shade: 0.55 }), P('frondC', [0.31, 1.14], [0.17, 0.36], 1.2, { lit: 0.74, lean: -0.12, shade: 0.5 }), P('frondA', [1.06, 0.96], [0.90, -0.10], 1.3, { flip: 1, lit: 0.85, lean: -0.12, shade: 0.3 })];
      over = [P('frondA', [1.09, 1.06], [0.765, 0.80], 0.84, { flip: 1, lean: -0.22, lit: 1.0 }), P('frondC', [1.08, -0.06], [0.90, 0.36], 0.86, { lean: -0.18, lit: 0.92 }), P('frondB', [0.80, -0.16], [0.60, 0.10], 0.88, { flip: 1, lean: 0.12, lit: 0.8 })];
    }
    field.tufts = T; m.lay(field);
  }
  const under = (S) => { const b = page.at.leaf; if (!b) return sheet; return ph ? { left: -30, top: b.top - 16, width: S.w + 60, height: S.h - b.top + 120 } : { left: b.left - 26, top: S.oy + S.vh * 0.04, width: b.width - 20, height: S.vh * 0.945 }; };
  return {
    kinds: ['flora', 'sheet', 'print0'], pose: () => pose, ms: 2500, few: 0.35, fields: [field], make, read: page.read,
    day: { k0: [214, 226, 178], k1: [186, 208, 146], k2: [128, 160, 98], k3: [72, 104, 62], k4: [44, 70, 42], mist: [220, 232, 190, 0.2], band: [196, 214, 160, 0.4], haze: [178, 200, 142], s0: [252, 252, 214, 0.6], s1: [240, 246, 190, 0.4], mistC: [0.8, 0.88, 0.66], mistA: 0.16, mid: [54, 98, 36], light: [112, 156, 62] },
    night: { k0: [46, 76, 86], k1: [32, 58, 70], k2: [20, 40, 52], k3: [12, 26, 36], k4: [6, 16, 24], haze: [26, 48, 56], mistA: 0.2 },
    draw(S, k, t) {
      /* the ferns come up while one walks there, one after another, and go down again behind one's back */
      const K = m.PR, gust = env.weather.now, n = S.night, c1 = k * this.came, up = (q) => M.smooth(0.4 * q.ph / 6.28, 0.6 + 0.4 * q.ph / 6.28, k), row = (l, z) => { if (l.length) m.stand(z, (p) => { for (const q of l) drawPlant(m, p, q, t, gust, { grow: up(q) }); }, { blur: m.coc(z), fine: true }); };
      for (const [z0, z1, z] of [[2.6, 9, 2.9], [1.7, 2.6, 2.0]]) row(back.filter((q) => q.z >= z0 && q.z < z1), z); row(mid, 1.24);
      /* the sheet, with the shadow of the ferns that hang over it */
      const paper = () => {
        sheet = under(S); if (!sheet) return;
        const c = st.hold((sheet.left + sheet.width / 2) * K, (sheet.top + sheet.height / 2) * K, 0.95); if (c && c.z > 0.1) {
          const W = sheet.width * K * c.k, H = sheet.height * K * c.k; if (c1 > 0.02) m.before(0.95, [c.x - W / 2, c.y - H / 2, c.x + W / 2, c.y + H / 2]); m.stand(0.95, (p) => {
            p.own({ kind: 'sheet', x: c.x, y: c.y, w: W, h: H, turn: -0.006, grow: 46 * K, seed: 3, ink: n, paper: two([231, 224, 198], [176, 192, 196], n), paper2: two([200, 186, 146], [120, 142, 150], n), blue: [13, 45, 84], a: c1, dy: 10 * K, dx: 5 * K });
            p.clip([c.x - W / 2 + 6 * K, c.y - H / 2 + 6 * K, W - 12 * K, H - 12 * K]);
          }, { blur: 0 });
          m.stand(0.949, (p) => { for (const q of over) drawPlant(m, p, q, t, gust, { shadow: true, dx: 20 * K, dy: 26 * K, a: 0.5 * c1, wide: 1.04, grow: up(q) }); p.clip(null); }, { blur: 3.2 * K / 0.62 });
        }
      };
      if (!ph) paper();
      /* the leaf, and what is in it. A picture whose page has been taken away has no place any more: then the leaf stays where it was */
      const pic = V.pictures.filter((q) => q.kind === 'leaf' && q.frame.w > 2).pop(), b = pic ? pic.frame : page.at.plate || leaf; if (b) {
        const q = b.x === undefined ? { x: b.left, y: b.top, w: b.width, h: b.height } : { x: b.x, y: b.y, w: b.w, h: b.h }; if (pic) leaf = q; const X = (q.x + q.w / 2) * K, Y = (q.y + q.h / 2) * K, L = Math.min(q.h * 0.60, q.w * 0.80, S.vh * 0.475) * K, A = Math.min(L * (ph ? 0.96 : 0.80), q.w * (ph ? 0.55 : 0.49) * K), c = st.hold(X, Y, 0.92);
        if (c && c.z > 0.1) {
          const ax = ph ? 0.12 : 0.20, sw = 0.012 * Math.sin(t * 0.8) + 0.004 * Math.sin(t * 2.1) + gust * 0.03, bx = c.x - Math.sin(ax) * L * c.k, by = c.y + Math.cos(ax) * L * c.k, z = 0.92, f = pic && pic.box, tone = TONE[0].map((v, i) => two(v, TONE[1][i], n)), kk = c.k;
          m.stand(z, (p) => { const g = [58, 98, 40], e = [140, 176, 84], foot = ph ? by + 24 * K : Math.max(by + 40 * K, (S.oy + S.vh * 1.05) * K), to = ph ? 11 : 40; p.ribbon(bx - to * K, foot, bx - to * 0.4 * K, (foot + by) / 2, bx, by, (ph ? 7 : 12) * K, 7 * K, g, e, c1); }, { blur: 0 });   /* on a phone it is a leaf that was picked: its stalk ends before the words begin */
          m.stand(z - 0.001, (p) => p.own({ kind: 'print', shape: 0, x: c.x, y: c.y, a: A * kk, b: L * kk, axis: ax, pin: [bx, by, sw], fit: f ? [(f.x + f.w / 2 - q.x - q.w / 2) * K * kk - f.w * K * kk / 2, (f.y + f.h / 2 - q.y - q.h / 2) * K * kk - f.h * K * kk / 2, f.w * K * kk, f.h * K * kk] : null, tex: pic ? m.G.picture(pic, 5, { mono: true }) : null, k: pic ? pic.k : 0, gain: pic ? pic.gain : 1, ceil: pic ? Math.min(1, pic.ceiling + 0.12) : 0.9, seed: 1, tone, vein: two([204, 218, 138], [150, 196, 214], n), side: two([26, 56, 22], [5, 20, 46], n), rest: 0.40, alpha: c1 }), { blur: 0 });
        }
      }
      if (ph) paper(); row(over, 0.84);
    },
    veil(S) {
      const { title: h, gloss: g, note: c } = page.at, out = [], dark = { dark: true, wash: 0.55 }; if (h && g) { const x = Math.min(h.left, g.left), y = Math.min(h.top, g.top), r = Math.max(h.left + h.width, g.left + g.width), b = Math.max(h.top + h.height, g.top + g.height); out.push(ph ? { left: x, top: y, width: r - x, height: b - y, k: 0.8, o: { dark: true, wash: 0.5, r: 96 * m.PR } } : { left: x + 20, top: y + 16, width: Math.max(10, r - x - 40), height: Math.max(10, b - y - 32), k: 0.62, o: { dark: true, wash: 0.42, r: 96 * m.PR, rx: 230 * m.PR } }); } if (c) out.push(Object.assign({}, c, { k: 0.8, o: dark }));
      const onPaper = ph && S.night <= 0.5;   /* there the blades at its foot step back from the marks, elsewhere the marks stand in the shade of the grass */
      return out.concat(atCorners((q) => (onPaper ? { k: 0.8, o: { wash: 0.7, r: 64 * m.PR } } : { k: 0.75, o: q.name === 'passage' ? { dark: true, wash: 0.72 } : dark })));
    },
  };
};
