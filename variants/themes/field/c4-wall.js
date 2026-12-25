/* ---------- wall: lying on one's back among the daisies ----------
   White sky in the middle, the undersides of the flowers all round it, their stems running down out of the picture to
   where one lies. Every line hangs from a dandelion's seed and drifts with it. The daisy is the day's eye, and it does
   what the page's eye does: when that closes, the flowers close over us, and there are stars. */
PLACES.wall = (m, env) => {
  const { mix, smooth, clamp, rng, hash, wind, ground } = M, hx = 0.25, hz = 1.9, low = ground(hx, hz) + 0.055, look = { x: 0, y: 0 };
  const pose = () => ({ x: hx + look.x, y: low, z: hz + look.y, yaw: 0.34, pitch: 1.45, roll: 0.03, zf: 0.26, ap: 1 }), st = Stand(m, () => Object.assign(pose(), { x: hx, z: hz }));
  let heads = [], blades = [], ears = [], stars = [], sun = { yaw: 2.6, el: 1.2 }, els = [], found = -1e9, hidden = -1e9; const bee = { on: -1, dip: 0 }, lines = [];
  const soft = (z) => clamp(z < 0.2 ? 1.5 * Math.abs(1 / z - 1 / 0.2) : 0.72 * Math.abs(1 / z - 1 / 0.2), 0, 8.5) * m.PR / 0.62;
  function* make(S) {
    const ph = S.w < 760 || S.w / S.vh < 1, R = rng(17), spot = (x, y, z) => st.spot(x * S.w * m.PR, (S.oy + y * S.vh) * m.PR, z), dir = (x, y) => st.rest(() => { const p = m.unproject(x * S.w * m.PR, (S.oy + y * S.vh) * m.PR, 1), a = p.x - m.cam.x, b = p.y - m.cam.y, c = p.z - m.cam.z, l = Math.hypot(a, b, c); return { yaw: Math.atan2(a, c), el: Math.asin(b / l) }; });
    const s1 = dir(ph ? 0.74 : 0.752, ph ? 0.20 : 0.215); if (s1.yaw < -0.5) s1.yaw += Math.PI * 2;
    /* where on the screen, how high above us, how large, which of the three undersides */
    const L = ph ? [[0.86, 0.225, 0.20, 0.030, 1], [0.03, 0.17, 0.24, 0.029, 2], [0.02, 0.60, 0.27, 0.027, 1], [1.0, 0.52, 0.25, 0.028, 2], [1.03, 0.715, 0.24, 0.028, 1], [0.015, 0.935, 0.26, 0.027, 1], [0.30, 0.055, 0.44, 0.023, 1], [0.62, 0.045, 0.62, 0.021, 3], [0.07, 0.38, 0.55, 0.020, 1], [0.95, 0.37, 0.70, 0.020, 2], [0.55, 0.985, 0.42, 0.024, 2]]
      : [[0.822, 0.300, 0.170, 0.0335, 1], [0.076, 0.300, 0.205, 0.0320, 2], [0.022, 0.660, 0.270, 0.0300, 1], [0.178, 0.850, 0.205, 0.0320, 1], [0.965, 0.610, 0.215, 0.0320, 2], [0.850, 0.905, 0.185, 0.0310, 1], [0.205, 0.085, 0.330, 0.0290, 3], [0.975, 0.080, 0.300, 0.0290, 1], [0.330, 1.020, 0.290, 0.0300, 2], [0.700, 1.030, 0.340, 0.0290, 1], [0.345, 0.010, 0.480, 0.0260, 1], [0.660, 0.015, 0.420, 0.0260, 2], [0.158, 0.545, 0.500, 0.0270, 1], [0.895, 0.470, 0.460, 0.0270, 3], [0.268, 0.735, 0.660, 0.0260, 2], [0.752, 0.790, 0.600, 0.0260, 1], [0.245, 0.285, 0.760, 0.0260, 1], [0.105, 0.110, 0.470, 0.0270, 2], [0.090, 0.480, 0.380, 0.0280, 3], [0.955, 0.795, 0.400, 0.0280, 2]];
    const c = st.rest(() => ({ x: m.cam.x, y: m.cam.y, z: m.cam.z }));
    const h1 = L.map(([x, y, z, r, u], i) => { const p = spot(x, y, z), a = R() * 6.28, lean = 0.05 + 0.07 * R(); return { i, p, z, r, uv: FLORA['under' + u], u, foot: { x: p.x + (p.x - c.x) * 0.12 + Math.cos(a) * lean * z, z: p.z + (p.z - c.z) * 0.12 + Math.sin(a) * lean * z }, ph: R() * 6.28, flip: R() < 0.5, near: Math.hypot((x - (ph ? 0.74 : 0.752)) * S.w, (y - 0.21) * S.vh) / S.vh, late: R() * 0.3 }; }).sort((a, b) => b.z - a.z); yield;
    const b1 = [], N = ph ? 54 : 104; for (let i = 0; i < N; i++) {
      const q = (i + R() * 0.9) / N * 2 * (S.w + S.vh), w = S.w, h = S.vh, e = q < w ? [q / w, 0] : q < w + h ? [1, (q - w) / h] : q < 2 * w + h ? [1 - (q - w - h) / w, 1] : [0, 1 - (q - 2 * w - h) / h], far = R(), mid = e[1] === 1 && Math.abs(e[0] - 0.5) < 0.24 ? 0.30 : e[1] === 0 && Math.abs(e[0] - 0.5) < 0.24 ? 0.34 : 1, len = (0.10 + 0.34 * Math.pow(R(), 1.7)) * mid * (ph ? 0.75 : 1), z = i % 4 === 0 ? 0.09 + 0.05 * R() : 0.17 + 0.22 * far, cx = 0.5 + (R() - 0.5) * 0.5, cy = 0.46 + (R() - 0.5) * 0.5, out = 0.16, tx = mix(e[0], cx, len), ty = mix(e[1], cy, len), fx = mix(e[0], cx, -out), fy = mix(e[1], cy, -out), bend = (R() - 0.5) * 0.16;
      b1.push({ z, T: spot(tx, ty, z), F: spot(fx, fy, z * 0.8), M: spot(mix(fx, tx, 0.55) - (ty - fy) * bend * 2, mix(fy, ty, 0.55) + (tx - fx) * bend * 2, z * 0.9), w: (z < 0.15 ? 0.0032 : 0.0040) * (0.75 + 0.5 * R()), ph: R() * 6.28, c: R(), side: R() < 0.5 ? -1 : 1 });
    } yield;
    const e1 = (ph ? [[0.955, 0.605, 1.3, 0.95, 0.42]] : [[0.262, 0.335, 0.02, 0.98, 0.34], [0.715, 0.110, 1.02, -0.04, 0.40], [0.905, 0.720, 1.12, 1.02, 0.30], [0.120, 0.075, -0.02, -0.08, 0.36], [0.405, 0.905, 0.30, 1.10, 0.38]]).map(([x, y, a, b, z]) => ({ z, T: spot(x, y, z), F: spot(a, b, z * 0.7), ph: R() * 6.28, s: Array.from({ length: 34 }, (_, i) => [i / 34, R() - 0.5, R()]) })), s2 = [];
    for (let i = 0; i < (ph ? 190 : 460); i++) { const x = R(), y = R(), band = Math.exp(-Math.pow((x * 0.9 + y * 0.75 - 0.86) / 0.13, 2)), d = dir(x * 1.1 - 0.05, y * 1.1 - 0.05), ce = Math.cos(d.el), q = { x: Math.sin(d.yaw) * ce * 900, y: Math.sin(d.el) * 900, z: Math.cos(d.yaw) * ce * 900, m: Math.pow(R(), 3.4) * (0.6 + 0.6 * band) + 0.10 + 0.05 * band, f: 0.5 + R() * 2.2, p: R() * 6.28, w: R(), hid: false }; if (R() < 0.55 + 0.6 * band) s2.push(q); if (i % 60 === 59) yield; }
    sun = s1; heads = h1; blades = b1; ears = e1; stars = s2; hidden = -1e9;
  }
  const sway = (q, clk, g) => { const a = wind(q.p.x * 3, q.p.z * 3, m.tau) * 0.030 * q.z + g * 0.05 * q.z, b = Math.sin(clk * 0.9 + q.ph) * 0.006 * q.z; return { x: q.p.x + a + b, y: q.p.y, z: q.p.z + a * 0.4 - b }; };
  /* one flower from below: its stem coming up out of the grass beside one's ear, its green cup, the light in its petals. up: how far it has come up */
  function flower(p, q, clk, g, n, up) {
    if (up < 0.02) return; const h = sway(q, clk, g), dip = bee.on === q.i ? bee.dip : 0, al = Math.min(1, up * 6), eye = Math.min(m.cam.y, low + 0.004); if (!m.project(mix(q.foot.x, h.x, up), mix(eye + 0.05, h.y - dip * 0.012, up), mix(q.foot.z, h.z, up))) return; const x = m.P.x, y = m.P.y, s = m.P.s, cx = m.W / 2, cy = m.H / 2; let rx = x - cx, ry = y - cy; const rl = Math.hypot(rx, ry) || 1; rx /= rl; ry /= rl;
    const down = (v) => { const f = 1 - (1 - v) * up, d = mix(q.z, 0.05, f); return m.project(mix(h.x, q.foot.x, f), eye + d, mix(h.z, q.foot.z, f)) ? [m.P.x, m.P.y, m.P.s] : null; }, a = down(0.42), b = down(0.80); if (a && b) { const lit = q.near < 0.5 ? 1.15 : 1; p.ribbon(b[0], b[1], a[0], a[1], x, y, Math.min(26, 0.0038 * b[2]), 0.0030 * s, [58, 98, 36], [150 * lit, 178 * lit, 82], al, 0, rx > 0 ? -1 : 1, 0.8); }
    const c = smooth(0.12 + q.late, 0.62 + q.late, n), R = q.r * s * mix(0.3, 1, up), f = q.uv, k = mix(1, 0.66, c), th = Math.atan(rl / m.F), L = 2 * R * k * mix(1, Math.cos(th + dip * 0.5), 0.8) / (q.u === 3 ? 1.25 : 1), t = q.ph * 0.35 - 1.1 + Math.sin(clk * 0.7 + q.ph) * 0.02, ux = (rx * Math.cos(t) - ry * Math.sin(t)) * L, uy = (rx * Math.sin(t) + ry * Math.cos(t)) * L;
    p.flora(x - ux / 2, y - uy / 2, ux, uy, L / 2 * f.r, Math.sin(clk * 1.3 + q.ph) * 0.012, f.uv, { flip: q.flip, lit: mix(mix(1.06, 0.74, smooth(0.10, 0.62, q.near)), 1.18, n), fog: smooth(0.45, 1.2, q.z) * 0.20, a: al });
    if (c > 0.02) { const r = R * 0.215; for (let i = 0; i < 11; i++) { const A1 = i * 0.571 + q.ph, l = r * mix(1.0, 1.22, c); p.ribbon(x, y, x + Math.cos(A1) * l * 0.5, y + Math.sin(A1) * l * 0.5, x + Math.cos(A1) * l, y + Math.sin(A1) * l, r * 0.58, 1, [40, 74, 30], [104, 142, 62], c * al, 0.62, 1, 0.4, 0.4); } p.disc(x, y, r * 0.5, 66, 104, 44, c * al, c * al * 0.7, 0.6); }
    if (dip > 0.02) p.disc(x + rx * R * 0.12 + Math.sin(clk * 2.1) * R * 0.06, y + ry * R * 0.12 + Math.cos(clk * 1.7) * R * 0.05, R * 0.30, 60, 54, 20, 0.42 * dip * al, 0, 0.4);
  }
  /* what one hears first: a bumblebee. It comes over, sits down on a flower, which gives under it, and goes on */
  const turnOf = (clk) => { const T = 27, u = (clk + 9) % T, c = Math.floor((clk + 9) / T), l = heads.filter((q) => q.z < 0.45 && q.near > 0.15); return { u, c, q: l[Math.floor(hash(c, 4) * l.length)] }; };
  function visit(clk, n) { const { u, q } = turnOf(clk); bee.on = -1; bee.dip = 0; if (n > 0.3 || V.calm || !q) return; bee.on = q.i; bee.dip = smooth(4.0, 4.4, u) * smooth(11, 10.4, u) * (1 + 0.18 * Math.sin((u - 4) * 9) * Math.exp(-(u - 4) * 1.3)); }
  function flyer(p, clk, n, k) {
    const { u, c, q } = turnOf(clk); if (n > 0.3 || V.calm || !q || (u > 4.3 && u < 10.6) || u > 15) return;
    const h = sway(q, clk, env.weather.now); if (!m.project(h.x, h.y, h.z)) return; const X = m.P.x, Y = m.P.y, s = hash(c, 9) < 0.5 ? 1 : -1, go = u < 6 ? 1 - smooth(0, 4.2, u) : smooth(10.5, 15, u), far = u < 6 ? s : -s, x = X + far * go * m.W * 0.95 + Math.sin(u * 2.3) * 40 * go, y = Y - Math.sin(go * 3.1) * m.H * 0.26 + Math.sin(u * 3.7) * 26 * go + Math.sin(u * 31) * 1.5, r = (11 + 7 * go) * m.PR / 0.62, d = -far * (u < 6 ? 1 : -1);
    m.soft('D', 2.0 + 2.5 * go, () => { for (const w of [-1, 1]) { const o = Math.sin(u * 90 + w) * 0.9; p.ribbon(x, y - r * 0.4, x + w * r * 1.1, y - r * (1.0 + o * 0.5), x + w * r * 2.0 - d * r * 0.4, y - r * (1.1 + o), r * 1.0, 1, [236, 240, 232], [196, 206, 196], 0.55 * k, 0.62, 1, 0, 0.5); } p.disc(x + d * r * 0.75, y - r * 0.05, r * 0.55, 34, 28, 18, k, 0.9 * k, 0.8); p.disc(x + d * r * 0.28, y - r * 0.12, r * 0.78, 226, 172, 52, k, 0.9 * k, 0.7); p.disc(x - d * r * 0.25, y, r * 0.85, 40, 32, 20, k, 0.9 * k, 0.75); p.disc(x - d * r * 0.8, y + r * 0.08, r * 0.62, 216, 166, 60, k, 0.8 * k, 0.7); p.disc(x - d * r * 1.12, y + r * 0.12, r * 0.42, 244, 240, 226, k, 0.7 * k, 0.6); });
  }
  /* the lines of the page, and how fast each drifts: the picture they hang in is one of a moment that is still to come */
  const page = Page({ head: '#wallHead', form: '#composer' }, (now) => {
    if (now - found > 200) { found = now; els = V.find('#lines .line'); } lines.length = 0; for (const el of els) {
      if (!el.isConnected) continue; const r = el.getBoundingClientRect(), css = el.style, was = el._at, x = r.left + r.width / 2, y = r.top + S.oy, dt = was ? (now - was.now) / 1000 : 0, q = el._at = { el, now, x, y, u: 0, v: 0, l: r.left, r: r.right, b: r.bottom + S.oy, on: +css.opacity || 0, size: parseFloat(css.getPropertyValue('--size')) || 16, alpha: parseFloat(css.getPropertyValue('--alpha')) || 0.9, blur: parseFloat(css.getPropertyValue('--blur')) || 0, fwd: el.classList.contains('fwd'), a: was ? was.a : Math.random() * 6.28 };
      if (dt > 0 && dt < 0.4) { q.u = clamp((x - was.x) / dt, -40, 40); q.v = clamp((y - was.y) / dt, -40, 40); } if (r.width) lines.push(q); }
  });
  const swing = (q, clk, gust) => Math.sin(clk * 0.62 + q.a) * 0.020 + Math.sin(clk * 1.7 + q.a * 2) * 0.006 + gust * 0.05;
  /* the seeds the lines hang from: seen from under, a wheel of hairs a little on its side */
  function seeds(S, k, t, later, gust, n) {
    const K = m.PR, c = two([54, 72, 50], [236, 246, 244], n); for (const q of lines) {
      if (q.on < 0.02) continue; const s = q.size / 19, rot = swing(q, t, gust), up = q.size * 3.3, x = (q.x + q.u * later) * K, y0 = q.y + q.v * later, y = (y0 + 6 - up) * K, R = (q.fwd ? 32 : 28) * s * K, foot = (y0 + 8) * K, al = q.on * (q.fwd ? 1 : 0.35 + 0.65 * q.alpha) * k, bl = q.fwd ? 0 : q.blur * 1.6 + (1 - q.on) * 3, sn = Math.sin(rot + 0.10 * Math.sin(q.a * 3)), cs = Math.cos(rot), turn = t * 0.12 + q.a;
      m.stand(0.2, (p) => {
        p.curve(x + sn * (foot - y), foot, x + sn * (foot - y) * 0.4, mix(y, foot, 0.5), x, y, Math.max(0.8, 1.15 * s * K), c[0], c[1], c[2], al * 0.9); p.ribbon(x + sn * (foot - y), foot + 1, x + sn * (foot - y), foot - 3 * s * K, x + sn * (foot - y) * 0.86, foot - 8 * s * K, 3.0 * s * K, 1, two([110, 88, 48], [200, 214, 206], n), two([150, 124, 70], [226, 236, 230], n), al, 0.8, 1, 0, 0.3);
        p.within(x - R * 1.3 - 2, y - R * 1.1 - 2, x + R * 1.3 + 2, y + R * 0.2 + 2, () => { for (let i = 0; i < 29; i++) { const A1 = i / 29 * 6.283 + turn, l = R * (0.90 + 0.18 * hash(i, 5)), ex = Math.cos(A1) * l, ey = Math.sin(A1) * l * 0.36 - R * 0.42, X = x + ex * cs - ey * sn * 0.4, Y = y + ey + ex * sn, dk = ey > -R * 0.42 ? 1 : 0.62; p.curve(x, y, x + (X - x) * 0.62, y + (Y - y) * 0.40, X, Y, Math.max(0.55, 0.62 * s * K), c[0], c[1], c[2], al * 0.72 * dk); if (s > 0.8 || q.fwd) for (const o of [-0.5, 0.5]) p.seg(X, Y, X + Math.cos(A1 + o) * R * 0.13, Y + Math.sin(A1 + o) * R * 0.06 - R * 0.05, Math.max(0.5, 0.5 * K), c[0], c[1], c[2], al * 0.42 * dk); } });
        p.disc(x, y, 1.6 * s * K, c[0], c[1], c[2], al, al * 0.6, 0.5);
      }, { dst: 'D', blur: bl * K, last: true });
    }
  }
  return {
    kinds: ['flora'], pose, ms: 2500, few: 0.45, sky: 1, fields: [], get sun() { return sun; }, make, read: page.read,
    step(S, dt, clk, here) {
      const on = S.ptr.seen && !S.phone && !V.calm && !V.hold, x = on ? (S.ptr.x / S.w - 0.5) * 0.030 : 0, y = on ? (S.ptr.y / S.h - 0.5) * -0.022 : 0, e = 1 - Math.exp(-dt * 1.717); look.x += (x - look.x) * e; look.y += (y - look.y) * e; visit(clk, S.night); if (!here || V.calm) return;
      /* the words swing with the seed they hang from: turned again when their ends have gone a tenth of a pixel */
      for (const q of lines) { const t = q.el.lastElementChild, first = q.el.firstElementChild, a = swing(q, clk, env.weather.now); if (!t || q.on < 0.02 || Math.abs(a - (q.el._turn || 0)) * (q.r - q.l) < 0.2) continue; q.el._turn = a; const r = a.toFixed(4) + 'rad'; t.style.rotate = r; if (first !== t) first.style.rotate = r; }
    },
    mark: () => look.x.toFixed(5) + look.y.toFixed(5),
    day: { k0: [230, 236, 231], k1: [224, 231, 228], k2: [216, 226, 225], k3: [208, 220, 221], k4: [200, 214, 216], cloud: [250, 251, 247, 0.5], haze: [232, 238, 232], sunR: 1.05, s0: [255, 255, 246, 1], s1: [255, 253, 234, 0.95], s2: [254, 250, 226, 0.56], s3: [244, 246, 232, 0.22], gl: [0.9, 3.0, 1, 1], light: [150, 190, 78] },
    night: { k0: [30, 56, 80], k1: [26, 50, 74], k2: [22, 44, 68], k3: [18, 38, 62], k4: [15, 33, 56], haze: [30, 54, 70], sunR: 0.62, s0: [196, 220, 226, 0.40], s1: [150, 186, 204, 0.32], s2: [104, 146, 172, 0.20], s3: [70, 112, 144, 0.08], washC: [0.055, 0.125, 0.205] },
    draw(S, k, t, later) {
      const n = S.night, K = m.PR, u = K / 0.62, g = env.weather.now;
      /* what grows here comes up round one as one lies down, each at its own moment, and goes down again when one gets up */
      const up = (q) => smooth(0.4 * q.ph / 6.28, 0.6 + 0.4 * q.ph / 6.28, k);
      /* the sky has something in it: high thin mist by day, by night the band of the stars that are too many to be seen */
      m.stand(80, (p) => { const R = rng(5); for (let i = 0; i < 26; i++) { const x = R() * m.W, y = R() * m.H, r = (50 + 110 * R()) * u; p.disc(x + Math.sin(t * 0.02 + i) * 14, y, r, 252, 253, 250, 0.16 * (1 - n) * k, 0, 0); }
        if (n > 0.01) for (let i = 0; i < 60; i++) { const f = R() * 1.3 - 0.15, o = (R() + R() - 1) * 0.16, x = (f + o * 0.6) * m.W, y = (1.02 - f * 0.98 + o) * m.H, r = (26 + 60 * R()) * u; p.disc(x, y, r, 176, 214, 236, 0.085 * n * k, 0, 0); } }, { blur: 9 });
      for (const [z0, z1] of [[0.7, 9], [0.45, 0.7], [0.34, 0.45], [0.27, 0.34], [0.2, 0.27], [0.1, 0.2]]) { const l = heads.filter((q) => q.z >= z0 && q.z < z1); if (!l.length) continue; const z = l.reduce((a, q) => a + q.z, 0) / l.length; m.stand(z, (p) => { for (const q of l) flower(p, q, t, g, n, up(q)); }, { blur: soft(z), fine: true }); }
      for (const [z0, z1] of [[0.28, 1], [0.15, 0.28], [0, 0.15]]) m.stand((z0 + z1) / 2, (p) => { for (const q of blades) { const e = up(q), al = Math.min(1, e * 6); if (q.z < z0 || q.z >= z1 || e < 0.02) continue; const a = (Math.sin(t * 1.1 + q.ph) * 0.010 + wind(q.T.x * 3, q.T.z * 3, m.tau) * 0.030 + g * 0.09) * q.z; if (!m.project(q.F.x, q.F.y, q.F.z)) continue; const x0 = m.P.x, y0 = m.P.y, s0 = m.P.s; if (!m.project(mix(q.F.x, q.M.x + a * 0.4, e), mix(q.F.y, q.M.y, e), mix(q.F.z, q.M.z, e))) continue; const x1 = m.P.x, y1 = m.P.y; if (!m.project(mix(q.F.x, q.T.x + a, e), mix(q.F.y, q.T.y, e), mix(q.F.z, q.T.z + a * 0.4, e))) continue; p.ribbon(x0, y0, x1, y1, m.P.x, m.P.y, q.w * s0 * (0.6 + 0.8 * q.c), 1, two([44, 88, 30], [70, 118, 40], q.c), two([128, 172, 62], [186, 210, 104], q.c), al, 0.5, q.side, 0.9, 0.55); } }, { blur: soft(z0 === 0 ? 0.108 : z0 === 0.15 ? 0.21 : 0.36), fine: true });
      for (const e of ears) m.stand(e.z, (p) => {
        const a = (Math.sin(t * 0.8 + e.ph) * 0.02 + g * 0.12) * e.z, P = (f) => (m.project(mix(e.F.x, e.T.x, f) + a * f * f, mix(e.F.y, e.T.y, f), mix(e.F.z, e.T.z, f) + a * 0.4 * f * f) ? [m.P.x, m.P.y] : null), A1 = P(0), B1 = P(0.55), C1 = P(1); if (!A1 || !B1 || !C1) return; const c = two([112, 122, 66], [176, 202, 200], n), d = two([150, 128, 76], [206, 224, 220], n), dx = C1[0] - B1[0], dy = C1[1] - B1[1], l = Math.hypot(dx, dy) || 1, tx = dx / l, ty = dy / l;
        p.ribbon(A1[0], A1[1], B1[0], B1[1], C1[0], C1[1], 1.8 * u, 0.7 * u, c, d, 0.9 * k); for (const [v, o, r] of e.s) { const q = P(0.56 + 0.44 * v); if (!q) continue; const w = (1 - v * 0.8) * 30 * u, sp = o * 2 * w, X = q[0] - ty * sp + tx * w * 0.8, Y = q[1] + tx * sp + ty * w * 0.8; p.curve(q[0], q[1], q[0] - ty * sp * 0.7 + tx * w * 0.15, q[1] + tx * sp * 0.7 + ty * w * 0.15, X, Y, 0.55 * u, c[0], c[1], c[2], 0.7 * k); for (let i = 0; i < 2; i++) { const h = i / 2, x0 = mix(q[0], X, 0.62 + 0.46 * h) + (r - 0.5) * 4 * u, y0 = mix(q[1], Y, 0.62 + 0.46 * h) + o * 4 * u, l1 = (7.5 + 3 * r) * u, dx1 = tx + (o - 0.1) * 0.5, dy1 = ty + (r - 0.5) * 0.4; p.ribbon(x0, y0, x0 + dx1 * l1 * 0.5, y0 + dy1 * l1 * 0.5, x0 + dx1 * l1, y0 + dy1 * l1, 3.4 * u, 0.6, c, d, 0.9 * k, 0.55, 1, 0, 0.3); } }
      }, { blur: soft(e.z) * 0.35, fine: true });
      seeds(S, k * this.came, t, later, g, n);
      /* the stars. None shows through a flower or behind a line: that is looked at a few times a second */
      if (n > 0.3) {
        const a = smooth(0.35, 1, n) * k, again = Math.abs(t - hidden) > 0.24; if (again) hidden = t; const round = again && heads.map((q) => (m.project(q.p.x, q.p.y, q.p.z) ? [m.P.x, m.P.y, q.r * m.P.s * 0.62] : [0, 0, 0]));
        m.stand(0.9, (p) => { for (const q of stars) { if (!m.project(m.cam.x + q.x, m.cam.y + q.y, m.cam.z + q.z)) continue; const x = m.P.x, y = m.P.y; if (x < 0 || y < 0 || x > m.W || y > m.H) continue; if (again) q.hid = round.some((h) => Math.hypot(h[0] - x, h[1] - y) < h[2]) || lines.some((r) => x > r.l * K - 6 && x < r.r * K + 6 && y > r.y * K && y < r.b * K); if (q.hid) continue;
          const c = two([206, 226, 255], [255, 244, 222], q.w * q.w), b = a * (0.78 + 0.22 * Math.sin(t * q.f + q.p)); p.disc(x, y, (0.62 + 0.75 * q.m) * u, c[0], c[1], c[2], Math.min(1, b * (0.44 + q.m)), Math.min(1, b * (0.30 + q.m * 0.8)), 0.6); if (q.m > 0.72) p.spark(x, y, 0.62 * u, c, b * 0.55); } }, { dst: 'D', blur: 0, last: true });
      }
    },
    fly(p, S, k, clk) {
      flyer(p, clk, S.night, k); if (S.night <= 0.3 || V.calm) return;
      /* now and then a star falls */
      const T = 38, v = (clk + 21) % T, c = Math.floor((clk + 21) / T), a = smooth(0.35, 1, S.night) * k; if (v < 0.75) { const x = (0.25 + 0.4 * hash(c, 1)) * m.W, y = (0.16 + 0.2 * hash(c, 2)) * m.H, d = (hash(c, 3) < 0.5 ? -1 : 1), l = v / 0.75, X = x + d * l * m.W * 0.22, Y = y + l * m.H * 0.16; m.soft('D', 0, () => p.seg(X - d * m.W * 0.07 * Math.sin(l * 3.14), Y - m.H * 0.051 * Math.sin(l * 3.14), X, Y, 1.3 * m.PR / 0.62, 236, 246, 255, 0.8 * Math.sin(l * 3.14) * a)); }
    },
    veil(S) {
      const n = S.night, out = [], h = wider(page.at.head, -10), c = page.at.form; if (h) out.push(Object.assign(h, { k: 0.62, o: { wash: mix(0.45, 0.3, n), r: 120 * m.PR } })); if (c) out.push(Object.assign({}, c, { k: 0.86, o: { wash: mix(0.72, 0.5, n), r: 110 * m.PR } }));
      for (const r of lines) { if (r.on > 0.05) out.push({ left: r.l + 4, top: r.y + 2, width: r.r - r.l - 8, height: r.b - r.y - 4, k: 0.7 * r.on, o: { wash: mix(0.5, 0.22, n), r: 64 * m.PR } });
        /* a line that passes in front of the moon has a wisp of cloud with it. What else is bright up here is a flower, and stays whole: there the words have only the dark they carry with them (theme.css) */
        const q = m.SUNP, R = m.F * 0.070; if (q && n > 0.5 && r.on > 0.05) { const K = m.PR, a = Math.max(r.l, (q.x - R) / K), b = Math.min(r.r, (q.x + R) / K); if (b > a && r.b * K > q.y - R && r.y * K < q.y + R) out.push({ left: a, top: r.y + 2, width: b - a, height: r.b - r.y - 4, k: r.on * smooth(0.5, 1, n), o: { wash: 0.84, r: 34 * K, rx: 80 * K } }); } }
      return out.concat(atCorners(() => ({ k: mix(0.55, 0.72, n), o: { dark: n > 0.5, wash: 0.42, r: 84 * m.PR } })));
    },
    end() { for (const el of V.find('#lines .line-text, #lines .line-owner')) el.style.rotate = ''; },
  };
};
