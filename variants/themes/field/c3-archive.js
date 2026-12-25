/* ---------- archive: at the height of the poppies ----------
   One reads down and walks along the row. Every entry is a flower of it: its head is the stage it is in (a bud, white,
   yellow, red), and its stem goes down past the others into the grass, so that the list is a bunch one could pick up. A
   picture in a post is a petal, bleached by the light that came through the picture. */
PLACES.archive = (m, env) => {
  /* light: where the sun stands, and after it the moon (they are at -0.5). The camera is turned so that this is beside what is read, and nothing tall grows before it */
  const { mix, smooth, rng, wind, ground } = M, yaw = -0.03, light = Math.tan(-0.5 - yaw), bx = 2.1, bz = 1.1, cx = Math.cos(yaw), sx = Math.sin(yaw), at = (a, b) => [bx + a * cx + b * sx, bz - a * sx + b * cx], field = { tufts: [], k: 1 };
  let walk = 0, hot = null, stems = [], heads = [], found = -1e9, rows = 0, row = [], far = [], petals = [], on = true, risen = 1, shape = '', gather = 1, past = [], last = []; const ups = U.mover(1, 800);
  const step = () => 1.7 * (1 - Math.cos(S.scroll * 0.00085)), pose = () => { const [x, z] = at(walk, 0); return { x, y: 0.40 + ground(x, z) * 0.6, z, yaw, pitch: 0.035, roll: -0.012, zf: 1.12, ap: 1.35 }; };
  function* make(S) {
    const R = rng(21), R1 = [], F1 = [], P1 = [], plant = (a, b, h, size, kind) => { const [x, z] = at(a, b); R1.push({ x, z, y: ground(x, z), h, size, kind, ph: R() * 6.28, c: (R() - 0.5) * 0.16, flip: R() < 0.5, t: (R() - 0.5) * 0.3 }); };
    const f = m.F / m.PR, w = Math.min(0.72, S.w / 2 / f), ph = STACKED.archive.matches, side = (s, x, b) => s * x * w * b * 1.02;
    /* the ones in the light, either side of what is read */
    (ph ? [[-1, 0.90, 1.0, 0.60, 0.130, 'redA'], [1, 0.97, 1.05, 0.66, 0.140, 'redB'], [1, 0.80, 1.5, 0.56, 0.115, 'redC'], [-1, 0.72, 1.7, 0.46, 0.110, 'redB']]
      : [[-1, 0.66, 1.06, 0.60, 0.165, 'redA'], [-1, 0.92, 0.98, 0.43, 0.170, 'redC'], [-1, 0.80, 1.35, 0.30, 0.135, 'redC'], [-1, 0.90, 1.25, 0.76, 0.120, 'redB'], [-1, 0.72, 1.4, 0.78, 0.034, 'bud'], [1, 0.60, 1.12, 0.74, 0.140, 'redB'], [1, 0.84, 1.0, 0.56, 0.180, 'redA'], [1, 0.52, 1.4, 0.47, 0.120, 'redA'], [1, 0.72, 1.45, 0.40, 0.120, 'whiteA'], [1, 0.97, 1.2, 0.80, 0.036, 'capsule'], [1, 0.68, 1.04, 0.33, 0.150, 'redC']]).forEach(([s, x, b, h, z, k]) => plant(side(s, x, b), b, h, z, k));
    for (let i = 0; i < 74; i++) { const b = 0.42 + Math.pow(R(), 1.5) * 4.6, a = mix(-w * b - 0.5, w * b + 4.2, R()), q = R(); if (b < 1.6 && Math.abs(a) < w * b * 1.0) continue; if (b < 3.4 && Math.abs(a / b - light) * f < S.w * 0.055) continue; plant(a, b, 0.34 + 0.32 * R(), 0.085 + 0.04 * R(), q < 0.30 ? 'redA' : q < 0.58 ? 'redB' : q < 0.80 ? 'redC' : q < 0.86 ? 'bud' : q < 0.92 ? 'capsule' : q < 0.97 ? 'whiteA' : 'yellowA'); }
    for (let i = 0; i < 420; i++) { const b = 4 + 26 * Math.pow(R(), 1.7), a = mix(-b * 0.95, b * 0.95 + 3.6, R()), [x, z] = at(a, b); F1.push({ x, z, y: ground(x, z) + 0.30 + 0.25 * R(), b, r: 0.030 + 0.022 * R(), d: R() }); } yield;
    for (let i = 0; i < 9; i++) P1.push({ t: R(), T: 9 + R() * 8, a: (R() - 0.5) * 1.8, h: 0.2 + 0.6 * R(), z: 0.6 + R() * 0.9, p: R() * 6 });
    const p = pose(), [x, z] = at(1.4, 0), T = yield* sow(m, Object.assign(p, { x, z }), { near: 0.35, far: 15, wide: 1.15, cell: 0.05, grow: 0.045, h: [0.10, 0.20], seed: 9 }); row = R1; far = F1; petals = P1; field.tufts = T; m.lay(field);
  }
  /* one poppy: the stem, thin and hairy and never straight, and what it carries. grow: how far it has come up; its flower opens on the way */
  function draw1(p, q, grow, clk, gust) {
    if (grow < 0.02) return; const h = q.h * grow, a = Math.min(1, grow * 6), lean = wind(q.x, q.z, m.tau) * 0.030 + gust * 0.075 + q.c * 0.3 + Math.sin(clk * 1.1 + q.ph) * 0.006, hx = q.x + lean, hy = q.y + h - Math.abs(lean) * 0.2;
    if (!m.project(q.x, q.y, q.z)) return; const x0 = m.P.x, y0 = m.P.y, s = m.P.s, z = m.P.z; if (!m.project(hx, hy, q.z)) return; const x1 = m.P.x, y1 = m.P.y, L = q.size * s * mix(0.3, 1, grow); if (x1 < -L * 2 || x1 > m.W + L * 2) return;
    const g = m.fogAt(z), c = two([70, 98, 48], m.pal.haze, g), e = two([152, 170, 92], m.pal.haze, g), mx = mix(x0, x1, 0.25) + q.c * h * s, my = mix(y0, y1, 0.62); p.ribbon(x0, y0, mx, my, x1, y1, Math.max(1, 0.0050 * s), Math.max(1, 0.0036 * s), c, e, 0.98 * a);
    const f = FLORA[q.kind], tx = x1 - mx, ty = y1 - my, t = Math.atan2(tx, -ty) * 0.6 + q.t + Math.sin(clk * 1.7 + q.ph) * 0.05 + gust * 0.16, ux = Math.sin(t) * L, uy = -Math.cos(t) * L, H = q.kind === 'bud' || q.kind === 'capsule' ? 1.5 : 1, front = q.kind === 'redC' ? 0.5 : q.kind === 'bud' ? 0 : 0.10;
    p.flora(x1 - ux * front * H, y1 - uy * front * H, ux * H, uy * H, L * H * f.r * 0.5, (Math.sin(clk * 2.1 + q.ph * 2) * 0.05 + gust * 0.2) * (q.flip ? -1 : 1), f.uv, { flip: q.flip, lit: 1.14, fog: g * 0.7, shade: 0.12, a });
  }
  /* the stems of the list. The heads are the page's own icons; they lean in the same wind. The stems come up to them one after another (c), and sink again when one goes */
  const nod = (i, t, gust) => Math.sin(t * 1.05 + i * 1.9) * 0.035 + gust * 0.12 + ((i * 0.37) % 1 - 0.5) * 0.24;
  const page = Page({}, (now) => {
    const l = V.find('.view.list')[0], o = !!l && !l.hidden && !l.classList.contains('leaving'); if (o !== on) { on = o; found = -1e9; }   /* (a post is opened: the stems of the list sink where they last stood) */
    if (now - found > 400) { found = now; if (on) stems = V.find('.view:not(.leaving) .entry .stage-icon'); rows = V.find('.view.list:not(.leaving):not([hidden]) .entry').length; } if (on) heads = stems.map(boxOf);
    const h = V.find('.entry-link:hover')[0]; if (h !== hot) { hot = h; if (h) { const a = at(walk - 1.6, 1.3), b = at(walk + 1.6, 1.5); env.weather.breath(a[0], a[1], b[0], b[1], 1.1); } }
  });
  function list(p, S, k, t, gust, c) {
    const K = m.PR, ph = STACKED.archive.matches, bot = S.oy + S.vh + 60; heads.forEach((r, i) => {
      if (!r || r.top - S.oy > S.vh + 40) return; const lean = nod(i, t, gust), x = r.left + r.width / 2, X = x - (ph ? 12 + i * 3.2 : 34 + (i % 6) * 13 + (i % 3) * 7), up = smooth(0, 1, Math.min(c, k * 1.4) * 1.5 - Math.min(i, 8) * 0.06), len = (bot - r.top - r.height * 0.92) * up, y = bot - len; if (len < 10) return;
      p.ribbon(X * K, bot * K, (X - 4 + 16 * lean) * K, (y + len * 0.34) * K, mix(X, x, up) * K, y * K, (ph ? 3 : 3.8) * K, (ph ? 2.2 : 2.7) * K, [66, 96, 46], [150, 172, 92], k);
    });
  }
  /* a picture of a post: one petal. The box of the picture lies in its wide end; its claw goes down into the text */
  const TONE = [[[92, 8, 10], [170, 26, 18], [232, 104, 70], [255, 236, 214]], [[22, 18, 50], [44, 48, 96], [120, 146, 178], [230, 240, 242]]], LOOSE = [[[116, 10, 12], [190, 34, 22], [238, 100, 62], [255, 212, 178]], [[22, 18, 50], [52, 54, 98], [126, 148, 180], [230, 240, 242]]];
  function figures(S, k, t, gust) {
    const K = m.PR, n = S.night; V.pictures.forEach((q) => {
      if (q.kind !== 'figure' || q.k < 0.004) return; const f = q.frame, b = q.box; if (f.y > S.h + 40 || f.y + f.h < -40) return; const X = (f.x + f.w / 2) * K, Y = (f.y + f.h / 2) * K, A = f.w * 0.56 * K, B = f.h * 0.55 * K, sw = 0.010 * Math.sin(t * 0.9 + q.key) + gust * 0.02;
      m.stand(0.85, (p) => p.own({ kind: 'print', shape: 1, x: X, y: Y, a: A, b: B, axis: 0.05, pin: [X, Y + B, sw], fit: [(b.x - f.x - f.w / 2) * K, (b.y - f.y - f.h / 2) * K, b.w * K, b.h * K], tex: m.G.picture(q, 5, { mono: true }), k: smooth(0.15, 1, q.k), gain: q.gain * 1.05, ceil: Math.min(1, q.ceiling + 0.1), seed: 1 + (q.key % 17), tone: TONE[0].map((v, i) => two(v, TONE[1][i], n)), vein: two([255, 190, 160], [170, 196, 220], n), side: two([70, 4, 8], [10, 12, 34], n), rest: 0.36, alpha: k * smooth(0, 0.2, q.k) }), { blur: 0 });
    });
  }
  return {
    kinds: ['flora', 'print1'], pose, ms: 2400, few: 0.45, sky: undefined, fields: [field], live: true, make, read: page.read,
    step(S, dt, clk, here) {
      const w = step(); walk += (w - walk) * (V.calm || atOnce() ? 1 : 1 - Math.exp(-dt * 10.5)); risen = ups.at(on ? 1 : 0, dt, on ? 800 : 340); if (gather < 1) { gather = Math.min(1, gather + dt / 0.55); if (gather === 1) past = []; } if (!here) return;
      const gust = env.weather.now; stems.forEach((el, i) => { if (!heads[i] || heads[i].top - S.oy > S.vh + 40) return; const r = nod(i, clk, gust); if (Math.abs(r - (el._r || 0)) > 0.0008) { el._r = r; el.style.rotate = r.toFixed(4) + 'rad'; } });
    },
    mark: () => walk.toFixed(4) + ' ' + risen.toFixed(3) + ' ' + gather.toFixed(2),
    day: { mid: [74, 122, 42], light: [140, 180, 74], haze: [232, 233, 218], mist: [246, 244, 232, 0.42], band: [244, 243, 230, 0.7], sunR: 0.95, s0: [255, 255, 246, 0.95], s1: [255, 252, 232, 0.75], s2: [255, 246, 214, 0.34], s3: [255, 242, 206, 0.1], gl: [0.82, 3.2, 1, 1], washC: [0.965, 0.965, 0.93] },
    night: { washC: [0.055, 0.125, 0.15], haze: [36, 62, 72], mistA: 0.26 },
    draw(S, k, t) {
      /* the poppies come up while one walks there, each at its own moment, and go down again behind one's back */
      const gust = env.weather.now, up = (q) => smooth(0.4 * q.ph / 6.28, 0.6 + 0.4 * q.ph / 6.28, k), slot = {}; for (const q of row) { if (!m.project(q.x, q.y + q.h * 0.6, q.z) || m.P.x < -90 || m.P.x > m.W + 90) continue; const i = m.slice(m.P.z); (slot[i] || (slot[i] = [])).push([m.P.z, q]); }
      for (const i in slot) { const l = slot[i].sort((a, b) => b[0] - a[0]), z = l.reduce((s, q) => s + q[0], 0) / l.length; m.stand(z, (p) => { for (const q of l) draw1(p, q[1], up(q[1]), t, gust); }, { blur: m.coc(z) * (z < 1 ? 0.8 : 1) }); }
      for (const [z0, z1] of [[14, 40], [4, 14]]) m.stand(z0 * 1.15, (p) => { for (const q of far) { if (q.b < z0 || q.b >= z1 || !m.project(q.x, q.y, q.z)) continue; const g = m.fogAt(q.b) * 0.85, c = two(q.d < 0.86 ? [206, 44, 26] : [248, 246, 232], m.pal.haze, g), r = Math.max(0.8, q.r * m.P.s); p.disc(m.P.x, m.P.y, r, c[0], c[1], c[2], 0.95 * k, 0.9 * k, 0.8); if (r > 2) p.disc(m.P.x - r * 0.3, m.P.y - r * 0.35, r * 0.55, Math.min(255, c[0] + 34), c[1] + 26, c[2] + 14, 0.5 * k, 0, 0.3); } }, { blur: m.coc(z0 * 1.4) * 0.6, fine: true });
      m.stand(0.86, (p) => list(p, S, k, t, gust, this.came * risen), { blur: 0 }); figures(S, k, t, gust);
    },
    /* petals the wind has taken. They pass behind the pictures of a post */
    fly(p, S, k, clk) {
      const n = S.night, K = m.PR, big = V.pictures.filter((q) => q.kind === 'figure' && q.k > 0.004).map((q) => q.frame), free = (x, y) => big.reduce((a, f) => a * smooth(0.90, 1.04, Math.hypot((x / K - f.x - f.w / 2) / f.w / 0.56, (y / K - f.y - f.h / 2) / f.h / 0.55)), 1), tone = LOOSE[0].map((v, i) => two(v, LOOSE[1][i], n)), vein = two([255, 176, 140], [170, 196, 220], n), side = two([88, 6, 8], [12, 14, 36], n); m.soft('D', 0, () => { for (const q of petals) {
        const u = (clk / q.T + q.t) % 1, [x, z] = at(walk - 1.5 + u * 3.4, q.z), y = q.h + Math.sin(u * 9 + q.p) * 0.05 - u * 0.12; if (!m.project(x, y + ground(x, z), z)) continue; const L = 0.024 * m.P.s, t = u * 14 + q.p, turn = Math.cos(t * 0.8); if (m.P.x < -L * 2 || m.P.x > m.W + L * 2) continue;
        p.own({ kind: 'print', shape: 1, x: m.P.x, y: m.P.y, a: L * (0.22 + 0.66 * Math.abs(turn)), b: L * (0.94 + 0.10 * Math.sin(t)), axis: 0, pin: [m.P.x, m.P.y, Math.sin(t) * 0.9 + 0.4 + (turn < 0 ? 0.5 : 0)], fit: null, tex: null, k: 0, gain: 1, ceil: 1, seed: 1 + q.p * 3, tone, vein, side, rest: 0.52 + 0.16 * turn, alpha: k * smooth(0, 0.08, u) * smooth(1, 0.92, u) * free(m.P.x, m.P.y) });
      } });
    },
    veil(S, words) {
      const out = [], n = S.night, ph = STACKED.archive.matches, w = mix(0.88, 0.56, n), c = words.find((q) => q.k === 'column'); if (!c) return out; const L = ph ? c.left + (rows ? 40 : 0) : c.left + (rows ? 84 : 40);
      /* mist behind what is read, and none over a petal */
      const y0 = Math.max(c.top - 10, -80), y1 = Math.min(c.top + c.height + (ph ? 90 : 30), S.h + 80), cuts = V.pictures.filter((q) => q.kind === 'figure' && q.frame.h > 2).map((q) => [q.frame.y + q.frame.h * 0.02, q.frame.y + q.frame.h * 0.93]).sort((a, b) => a[0] - b[0]), R = c.left + c.width + (ph ? 8 : -30);
      const bar = (a, b) => { if (b - a > 24) out.push({ left: L, top: a, width: R - L, height: b - a, k: 0.95, o: { wash: w, r: (ph ? 90 : 130) * m.PR, rx: (ph ? 90 : 340) * m.PR } }); }; let y = y0; for (const [a, b] of cuts) { if (b < y0 || a > y1) continue; bar(y, a - (ph ? 24 : 80)); y = Math.max(y, b + (ph ? 14 : 44)); } bar(y, y1);
      /* where the words change at once from the list to a post, the mist does not: the one thins out while the other gathers */
      const s = [c.left, c.width, c.height, rows ? 1 : 0].map(Math.round).join(); if (s !== shape) { const first = !shape || atOnce(); past = first ? [] : past.map((q) => Object.assign({}, q, { k: q.k * (1 - gather) })).concat(last.map((q) => Object.assign({}, q, { k: q.k * gather }))); gather = first ? 1 : 0; shape = s; }
      last = out.map((q) => Object.assign({}, q)); for (const q of out) q.k *= gather; for (const q of past) out.push(Object.assign({}, q, { k: q.k * (1 - gather) }));
      return out.concat(atCorners(() => ({ k: 0.7, o: { dark: !ph || n > 0.5, wash: ph ? 0.75 : 0.42, r: 84 * m.PR } })));
    },
    end() { for (const el of stems) el.style.rotate = ''; },
  };
};
