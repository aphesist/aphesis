/* ---------- music: under the lily of the valley ----------
   One stem comes up out of the shade at the left, goes over the whole page and bends down to the player, as if to hear
   better. Its bells hang from it and swing with what sounds; whatever rings goes on through the grass below as a ring in
   water does. To point at a row strikes one of them, and so does a hand that passes. The player lies on the plant's own
   leaf, with the light behind it, and the cover is bleached into that leaf. By night there is a lamp in every bell. */
PLACES.music = (m, env) => {
  const { mix, smooth, clamp, hash, rng, ground } = M, bx = 0.9, bz = 0.5, base = () => ({ x: bx, y: ground(bx, bz) + 0.115, z: bz, yaw: 0.10, pitch: 0.165, roll: -0.008, zf: 0.38, ap: 1 }), st = Stand(m, base);
  const TONE = [[[20, 58, 24], [80, 138, 44], [178, 214, 104], [248, 251, 214]], [[4, 17, 25], [14, 46, 56], [44, 96, 104], [186, 222, 218]]], VEIN = [[232, 242, 170], [120, 172, 176]], SIDE = [[24, 58, 22], [3, 14, 20]];
  let key = '', ph = false, sun = { yaw: 0.6, el: 0.5 }, arch = [], behind = [], bells = [], small = [], dust = [], foot = { x: 0, z: 1 }, last = null, avg = 0, beatAt = -1e9, hum = 0, was = null; const field = { tufts: [], k: 1 };
  const tones = (l, n) => l[0].map((t, i) => two(t, l[1][i], n));
  function build() {
    ph = STACKED.music.matches; const K = m.PR, R = rng(37), spot = (x, y, z) => st.spot(x * S.w * K, (S.oy + y * S.vh) * K, z), dir = (x, y) => st.rest(() => { const p = m.unproject(x * S.w * K, (S.oy + y * S.vh) * K, 1), a = p.x - m.cam.x, b = p.y - m.cam.y, c = p.z - m.cam.z, l = Math.hypot(a, b, c); return { yaw: Math.atan2(a, c), el: Math.asin(b / l) }; });
    sun = ph ? dir(0.80, 0.05) : dir(0.905, 0.13);
    const A1 = ph ? [[1.14, 0.62], [1.10, 0.40], [1.06, 0.22], [1.00, 0.070], [0.90, -0.004], [0.78, -0.002], [0.67, 0.020], [0.58, 0.050], [0.515, 0.088]] : [[-0.040, 1.14], [0.004, 0.72], [0.030, 0.38], [0.074, 0.130], [0.142, 0.012], [0.232, -0.026], [0.332, -0.012], [0.432, 0.014], [0.525, 0.046], [0.606, 0.092], [0.664, 0.152]];
    arch = A1.map(([x, y], i) => Object.assign(spot(x, y, mix(0.32, 0.40, i / A1.length)), { z0: mix(0.32, 0.40, i / A1.length) }));
    const L = ph ? [[3.30, 92, 40], [4.00, 88, 26], [4.70, 78, 34], [5.35, 68, 22], [6.00, 56, 24], [6.60, 44, 16], [7.15, 26, 14], [7.65, 17, 12]] : [[6.16, 124, 40], [6.92, 116, 26], [7.62, 106, 38], [8.26, 92, 24], [8.84, 77, 30], [9.32, 60, 20], [9.70, 34, 18], [10.0, 21, 14]];
    bells = L.map(([t, l, d], i) => ({ i, t, l, d, a: 0, v: 0, b: 0, back: i % 2 === 0, bud: i > L.length - 3, T: 0.66 + 0.0062 * l, ph: R() * 6.28, spin: R() * 1.05, out: (i % 2 ? 1 : -1) * (0.06 + 0.08 * R()), glow: 0 }));
    const A2 = ph ? [] : [[0.560, -0.10], [0.640, -0.045], [0.705, 0.010], [0.755, 0.085], [0.785, 0.170]]; behind = A2.map(([x, y]) => spot(x, y, 0.9)); small = A2.length ? [[0.9, 70, 20], [1.6, 64, 16], [2.3, 56, 18], [2.9, 46, 12], [3.4, 34, 12]].map(([t, l, d], i) => ({ i, t, l, d, ph: R() * 6.28, spin: R() * 1.05, back: i % 2 === 0, bud: false, a: 0, v: 0, b: 0 })) : [];
    const p = base(), g = st.rest(() => m.unproject(0.30 * S.w * K, (S.oy + S.vh) * K, 0.7)); foot = { x: g.x, z: g.z };
    field.tufts = sow(m, p, { near: 0.32, far: 13, wide: 1.2, cell: 0.045, grow: 0.044, h: [0.070, 0.135], seed: 14 });
  }
  /* a point of the stem (t: which of its joints), where it is on the picture now */
  function along(P, t) { const n = P.length - 1, i = clamp(Math.floor(t), 0, n - 1), f = t - i, a = P[Math.max(0, i - 1)], b = P[i], c = P[i + 1], d = P[Math.min(n, i + 2)], q = (u, v, w, z) => 0.5 * ((2 * v) + (w - u) * f + (2 * u - 5 * v + 4 * w - z) * f * f + (3 * v - u - 3 * w + z) * f * f * f); return [q(a[0], b[0], c[0], d[0]), q(a[1], b[1], c[1], d[1])]; }
  function seen(list, bow, clk, gust, lift) { const n = list.length - 1; return list.map((p, i) => { if (!m.project(p.x, p.y, p.z)) return null; const f = i / n; return [m.P.x + (Math.sin(clk * 0.6 + 1) * 3 + gust * 16) * f * f * m.PR, m.P.y + (Math.sin(clk * 0.47) * 2.4 + bow * 9 + gust * 5) * f * f * m.PR - lift * m.PR, m.P.s * (p.z0 || 0.9) / m.F]; }); }
  function stemOf(p, P, w0, w1, c, k) {
    const n = (P.length - 1) * 4, at = [], K = m.PR; for (let i = 0; i <= n; i++) at.push(along(P, i / 4));
    for (const [o, f, col] of [[0, 1, c[0]], [0.12, 0.60, c[1]], [0.24, 0.20, c[2]]]) for (let i = 0; i + 1 < at.length; i++) { const a = at[i], b = at[i + 1], wa = mix(w0, w1, i / at.length) * K, wb = mix(w0, w1, (i + 1) / at.length) * K, dx = b[0] - a[0], dy = b[1] - a[1], l = Math.hypot(dx, dy) || 1, nx = dy / l, ny = -dx / l, s = clamp((nx * 0.5 - ny * 0.85) * 2.4, -1, 1); p.ribbon(a[0] + nx * s * wa * o, a[1] + ny * s * wa * o, (a[0] + b[0]) / 2 + nx * s * wa * o, (a[1] + b[1]) / 2 + ny * s * wa * o, b[0] + nx * s * wb * o + dx / l * 0.6, b[1] + ny * s * wb * o + dy / l * 0.6, wa * f, wb * f, col, col, k, 0, 1, 0); }
  }
  /* one bell: its thin bow from the stem, and what hangs from it; the last ones have not opened yet */
  function bell(p, P, q, k, n, o = {}) {
    const K = m.PR, s = along(P, q.t), sc = (P[Math.min(P.length - 1, Math.round(q.t))] || [0, 0, 1])[2], L = q.l * K * sc, ped = q.d * K * sc, x = s[0] + (q.out || 0) * L * 0.6, y = s[1] + ped, w = Math.max(1.5, (1.6 + 0.012 * q.l) * K), g = [[84, 122, 56], [156, 188, 98]];
    p.ribbon(s[0], s[1], s[0] + (x - s[0]) * 0.9 + (q.back ? -1 : 1) * (3 + ped * 0.10), s[1] + ped * 0.12, x, y + L * 0.02, w * 1.15, w, g[0], g[1], k); p.ribbon(s[0], s[1], s[0] + (q.back ? -1 : 1) * 3 * K, s[1] + ped * 0.4, s[0] + (q.back ? -1 : 1) * L * 0.06, s[1] + ped * 0.55 + 6 * K, w * 3, 0.8, g[0], g[1], k, 0.5, 1, 0, 0.5);
    q.x = x; q.y = y; q.L = L; const sn = Math.sin(q.a), cs = Math.cos(q.a);
    if (q.bud) { const r = L * 0.46, X = x + sn * r, Y = y + cs * r; p.disc(X, Y, r * 1.04, 134, 164, 92, k, k, 0.82); p.disc(X - r * 0.02, Y + r * 0.02, r * 0.90, 214, 228, 176, k, 0.6 * k, 0.5); p.disc(X + r * 0.26, Y - r * 0.30, r * 0.40, 252, 254, 236, 0.85 * k, 0, 0.2); return; }
    const w0 = { kind: 'bell', x, y, long: L, swing: q.a, tilt: 0.40 + (q.b || 0), spin: q.spin, seed: q.i * 1.7 + (o.far ? 9 : 0), a: k, light: [0.62, -0.60, -0.50], lit: (o.lit || 1) * (q.back ? mix(0.74, 0.44, n) : mix(0.87, 0.54, n)), glow: n * (o.far ? 0.10 : q.back ? 0.80 : 1) * clamp(0.34 + 0.66 * (q.glow || 0), 0, 1), fog: o.fog || 0 };
    p.own(Object.assign({ part: 0 }, w0));
    /* what is in it: six stamens about the pistil */
    const t = w0.tilt, ct = Math.cos(t), st1 = Math.sin(t), into = (r, a, h) => { const X = r * Math.sin(a), Z = r * Math.cos(a), Y = h * ct - Z * st1; return [x + L * (X * cs + Y * sn), y + L * (Y * cs - X * sn)]; }, c = [248, 214, 104]; for (let i = 0; i < 6; i++) { const e = into(0.20, q.spin + i * 1.047 + 0.5, 0.80), f = into(0.10, q.spin + i * 1.047 + 0.5, 0.52); p.ribbon(f[0], f[1], (e[0] + f[0]) / 2, (e[1] + f[1]) / 2, e[0], e[1], L * 0.022, L * 0.018, [226, 232, 180], [240, 238, 190], 0.9 * k); p.disc(e[0], e[1], L * 0.034, c[0], c[1], c[2], k, 0.9 * k, 0.5); } { const e = into(0, 0, 0.90), f = into(0, 0, 0.4); p.ribbon(f[0], f[1], (e[0] + f[0]) / 2, (e[1] + f[1]) / 2, e[0], e[1], L * 0.03, L * 0.026, [190, 214, 140], [214, 230, 160], k); p.disc(e[0], e[1], L * 0.030, 206, 226, 148, k, k, 0.6); }
    p.own(Object.assign({ part: 1 }, w0));
  }
  const strike = (q, f) => { if (!q) return; q.v += f; q.hit = 1; if (dust.length < 60) for (let i = 0; i < 5; i++) dust.push({ x: q.x + Math.sin(q.a) * q.L * 0.85 + (Math.random() - 0.5) * q.L * 0.4, y: q.y + Math.cos(q.a) * q.L * 0.85, u: (Math.random() - 0.5) * 14 + f * 3, v: 6 + Math.random() * 16, t: 0, T: 1.8 + Math.random() * 1.6, r: 0.8 + Math.random() * 0.9 }); };
  const ring = (k, wide) => m.gusts.push({ x: foot.x, z: foot.z, dx: 0, dz: 1, t: 0, speed: 2.5, wide, k, spread: 1, ring: true, life: 3.4, seed: Math.random() * 90, sx: 1 });
  function hear(dt, clk, gust) {
    const l = A.Sound && A.Sound.level ? A.Sound.level() : null, v = l ? clamp((l.peak || 0) * 0.9 + (l.rms || 0) * 1.4, 0, 1) : 0; avg += (v - avg) * Math.min(1, dt * 1.6); hum += (v - hum) * Math.min(1, dt * 5);
    const beat = v > avg * 1.22 + 0.035 && clk - beatAt > 0.34 && !V.calm ? clamp((v - avg) * 2.6, 0.25, 1) : 0; if (beat) { beatAt = clk; ring(0.30 + 0.55 * beat, 0.10 + 0.25 * beat); }
    for (const q of bells) {
      const w = 6.283 / q.T, f = (beat ? (hash(q.i, Math.floor(clk * 3)) - 0.42) * 6.5 * beat : 0) + (V.calm ? 0 : Math.sin(clk * (1.1 + q.i * 0.13) + q.ph) * 0.03) + gust * 0.9; q.v += f * 0.16; for (let h = Math.min(dt, 0.25); h > 0; h -= 0.03) { const s = Math.min(h, 0.03); q.v += (-w * w * q.a - 1.15 * q.v) * s; q.a += q.v * s; } q.a = clamp(q.a, -0.75, 0.75); q.b = -0.10 * Math.cos(q.a * 3) * Math.min(1, Math.abs(q.v)) + 0.05 * Math.sin(clk * 0.7 + q.ph) + 0.10;
      q.hit = (q.hit || 0) * Math.exp(-dt * 1.5); const g = clamp(0.10 + hum * 1.1 * (0.6 + 0.4 * Math.sin(clk * 3 + q.ph)) + q.hit * 0.9 + 0.18 * Math.pow(0.5 + 0.5 * Math.sin(clk * 0.9 - q.i * 0.6), 4), 0, 1); q.glow += (g - q.glow) * Math.min(1, dt * 4);
    }
    for (const q of small) q.b = 0.05, q.a = Math.sin(clk * 1.3 + q.ph) * (0.03 + 0.10 * hum) + gust * 0.2;
  }
  /* what lies under the player: x, y its middle, half as wide a, half as long b, all in the page's pixels */
  function deckLeaf() { const d = V.find('.m-deck')[0]; if (!d) return null; const r = d.getBoundingClientRect(); if (!r.width) return null; const half = r.width / 2 + (ph ? 58 : 74), wide = ph && half > 320, a = wide ? 320 : half, top = r.top + S.oy - (ph ? 96 : 104), bot = ph ? r.bottom + S.oy + (wide ? 250 : 150) : S.h + 190; return { x: wide ? r.left + 236 : r.left + r.width / 2 + (ph ? 0 : 4), y: (top + bot) / 2, a, b: (bot - top) / 2 }; }   /* where one column is much wider than what stands in it, the leaf is as wide as that and no wider */
  /* where words stand on its middle rib: there the rib goes out */
  let hush = [], hushAt = -1e9; const words = document.createRange();
  function quiet(D) {
    const now = performance.now(); if (now - hushAt > 260) { hushAt = now; const l = []; for (const e of V.find('.m-lede, .m-stats, .m-now > *, .m-modes, .m-queue li, .m-queue > *:not(ol):not(ul)')) { if (!e.offsetWidth) continue; words.selectNodeContents(e); const r = words.getBoundingClientRect(); if (r.width && r.left < D.x + 12 && r.right > D.x - 12) l.push([r.top + S.oy + 2, r.bottom + S.oy - 2]); }
      hush = []; for (const q of l.sort((a, b) => a[0] - b[0])) { const e = hush[hush.length - 1]; if (e && q[0] - e[1] < 34) e[1] = Math.max(e[1], q[1]); else hush.push(q); } if (hush.length > 4) hush = [[hush[0][0], hush[0][1]], [hush[1][0], hush[1][1]], [hush[2][0], hush[2][1]], [hush[3][0], hush[hush.length - 1][1]]]; }
    return hush.map(([a, b]) => [a - D.y, b - D.y]);
  }
  function blade(p, q, turn, o, n, k) { const K = m.PR; p.own({ kind: 'print', shape: 2, x: q.x * K, y: q.y * K, a: q.a * K, b: q.b * K, axis: 0, pin: [q.x * K, (q.y + q.b) * K, turn], tone: tones(TONE, n), vein: two(VEIN[0], VEIN[1], n), side: two(SIDE[0], SIDE[1], n), rest: o.rest, fall: o.fall, seed: o.seed, alpha: k, tex: o.tex, fit: o.fit && o.fit.map((v) => v * K), k: o.k || 0, gain: o.gain, ceil: o.ceil, hush: o.hush && o.hush.map((q) => q.map((v) => v * K)), back: o.back && o.back.map((v, i) => (i < 3 ? v * K : v)) }); }
  return {
    pose: base, ms: 2500, few: 0.4, sky: 0, fields: [field], get live() { return ph; }, get sun() { return sun; },
    day: { k0: [96, 134, 82], k1: [70, 108, 66], k2: [46, 82, 54], k3: [32, 64, 46], k4: [24, 52, 40], cloud: [90, 130, 84, 0], haze: [66, 102, 66], mist: [110, 146, 92, 0.25], band: [92, 130, 80, 0.4], far: [48, 82, 50], mid: [28, 62, 32], light: [64, 108, 48], rim: [150, 186, 90], deep: [10, 28, 16], fog: 0.9, sunR: 0.85, s0: [244, 252, 196, 0.80], s1: [220, 240, 150, 0.60], s2: [156, 196, 96, 0.36], s3: [90, 136, 66, 0.12], gl: [0.72, 2.6, 0.8, 1], washC: [0.16, 0.27, 0.17], shadeC: [0.055, 0.125, 0.075], mistC: [0.40, 0.55, 0.34], mistA: 0.12 },
    night: { k0: [22, 48, 62], k1: [18, 42, 58], k2: [14, 35, 53], k3: [11, 29, 47], k4: [9, 24, 41], haze: [18, 42, 54], far: [14, 36, 46], mid: [9, 27, 35], light: [26, 60, 68], rim: [96, 146, 150], deep: [3, 11, 17], sunR: 0.55, s0: [196, 224, 226, 0.36], s1: [140, 182, 198, 0.28], s2: [88, 134, 158, 0.16], s3: [56, 100, 128, 0.06], washC: [0.05, 0.12, 0.17], shadeC: [0.018, 0.055, 0.085], mistA: 0.12 },
    draw(S, k, dt, clk) {
      const w = [S.w, S.vh, S.oy, m.PR].join(); if (w !== key) { key = w; build(); } if (k < 0.02) return; const n = S.night, K = m.PR, u = K / 0.62, g = env.weather.now, lift = ph ? S.scroll : 0; hear(dt, clk, g);
      /* the light finds its way down through the leaves of whatever stands above */
      m.stand(3, (p) => { for (let i = 0; i < (ph ? 16 : 34); i++) { const x = (0.30 + 0.78 * hash(i, 31)) * m.W, y = (-0.02 + 0.52 * Math.pow(hash(i, 32), 1.4)) * m.H + Math.sin(clk * 0.17 + i) * 5 - lift * 0.3 * K, r = (9 + 26 * hash(i, 33)) * u * (1 + 0.10 * hum), a = (0.05 + 0.13 * hash(i, 34)) * (0.75 + 0.25 * Math.sin(clk * (0.3 + 0.4 * hash(i, 35)) + i)) * k; p.disc(x, y, r, 206, 232, 132, a * mix(1, 0.45, n), a * mix(1.1, 0.5, n), 0.84); } }, { blur: 1.4 });
      if (behind.length) { const P = seen(behind, hum * 0.5, clk, g, lift * 0.6); if (P.every(Boolean)) m.stand(0.9, (p) => { stemOf(p, P, 5, 2, [[62, 96, 50], [84, 120, 62], [120, 156, 84]], k); for (const q of small) bell(p, P, q, k, n, { far: 1, lit: 0.80, fog: 0.16 }); }, { blur: 3.0 * u, fine: true }); }
      const P = seen(arch, hum, clk, g, lift); if (P.every(Boolean)) {
        m.stand(0.40, (p) => { for (const q of bells) if (q.back) bell(p, P, q, k, n); }, { blur: 0, fine: true });
        m.stand(0.38, (p) => stemOf(p, P, ph ? 8 : 15, ph ? 2.6 : 3.6, [[56, 90, 44], [98, 136, 66], [186, 210, 130]], k), { blur: 0, fine: true });
        m.stand(0.36, (p) => { for (let i = bells.length - 1; i >= 0; i--) if (!bells[i].back) bell(p, P, bells[i], k, n); }, { blur: 0, fine: true });
        if (n > 0.02) for (const q of bells) if (!q.bud) m.pen.spark(q.x + Math.sin(q.a) * q.L * 0.80, q.y + Math.cos(q.a) * q.L * 0.80, clamp(q.L * 0.020, 1.0, 2.6), [190, 255, 120], n * k * (0.06 + 0.34 * q.glow));
        /* a hand that goes through them, and a row that is pointed at */
        const h = S.ptr; if (h.seen && !S.phone) { const x = h.sx * K, y = h.sy * K, dx = was ? x - was[0] : 0; was = [x, y]; if (Math.abs(dx) > 3) for (const q of bells) if (Math.hypot(x - q.x, y - q.y - q.L * 0.6) < q.L * 0.55) strike(q, clamp(dx * 0.05, -2.4, 2.4) * 0.6); }
        const over = V.find('.m-list .row:hover')[0], id = over ? over.id : null; if (id !== last) { last = id; if (id) { const i = parseInt(id.replace(/\D/g, ''), 10) || 0, list = bells.filter((q) => !q.bud); strike(list[i % list.length], (i % 2 ? -1 : 1) * 2.6); ring(0.4, 0.12); } }
      }
      /* pollen, from whichever was struck */
      for (let i = dust.length - 1; i >= 0; i--) { const d = dust[i]; d.t += dt; if (d.t > d.T) { dust.splice(i, 1); continue; } d.u += (Math.sin(clk * 2 + i) * 4 - d.u * 0.8) * dt; d.v += (12 - d.v) * dt; d.x += d.u * dt * u; d.y += d.v * dt * u; }
      if (dust.length) m.stand(0.34, (p) => { for (const d of dust) { const a = smooth(0, 0.2, d.t) * smooth(d.T, d.T * 0.5, d.t) * k; if (n > 0.5) m.pen.spark(d.x, d.y, d.r * 0.7 * u, [196, 255, 130], a * 0.4); else p.disc(d.x, d.y, d.r * 1.3 * u, 248, 218, 118, a, a * 0.8, 0.6); } }, { dst: 'D', blur: 0 });
      /* its leaves: two that stand in the shade at the edges, and the one the light comes through */
      const D = deckLeaf(), sway = Math.sin(clk * 0.5) * 0.004 + g * 0.010; if (!ph) {
        m.stand(0.26, (p) => blade(p, { x: -34, y: S.h * 0.66, a: 150, b: S.h * 0.60 }, -0.10 + sway * 2, { rest: mix(0.22, 0.17, n), seed: 4 }, n, k), { blur: 4.5 * u });
        m.stand(0.25, (p) => blade(p, { x: S.w - 40, y: S.h * 0.70, a: 196, b: S.h * 0.66 }, 0.17 + sway * 1.4, { rest: mix(0.34, 0.22, n), seed: 6 }, n, k), { blur: 2.6 * u });
      }
      if (D) { const v = V.pictures.find((q) => q.kind === 'cover' && q.k > 0.003), b = v && v.box; m.stand(0.16, (p) => blade(p, D, sway * 0.5, { rest: mix(0.67, 0.33, n) + 0.03 * hum, seed: 2, fall: ((w) => [(ph ? 0.70 : 0.73) + 0.11 * w, (ph ? 0.52 : 0.53) + 0.13 * w, mix(0.47 + 0.13 * w, 0.10 + 0.06 * w, n)])(1 - (v ? v.k : 0)),   /* a leaf with nothing printed on it yet is light: under the words the light stays away */ tex: v ? m.G.picture(v, 5) : null, fit: v ? [b.x - D.x, b.y - D.y, b.w, b.h] : null, k: v ? v.k : 0, gain: v ? v.gain * 1.12 : 1, ceil: v ? v.ceiling : 1, hush: quiet(D), back: [S.w * (ph ? 0.80 : 0.905) - D.x, S.oy + S.vh * (ph ? 0.05 : 0.13) - lift - D.y, ph ? 150 : 250, mix(0.52, 0.30, n)] }, n, k), { blur: 0 }); }
    },
    veil(S) {
      /* the shade in the grass goes from the left edge to under the leaf, so that it has no sides */
      const out = [], n = S.night, D = deckLeaf(), end = ph || !D ? S.w + 200 : D.x - D.a - 150, q = boxOf('.m-list'), h = boxOf('.m-head'); if (q) out.push({ left: -200, width: end + 200, top: q.top + 20, height: Math.max(10, q.height - 40), k: 0.62, o: { dark: true, wash: mix(0.46, 0.30, n), r: 150 * m.PR, rx: ph ? 0 : 170 * m.PR } }); const c = ph ? null : boxOf('.m-here'); if (c && q) out.push({ left: q.left - 30, width: Math.max(10, end - q.left + 130), top: c.top + 4, height: Math.max(10, q.top - c.top + 10), k: 0.58, o: { dark: true, wash: mix(0.44, 0.24, n), r: 96 * m.PR, rx: 130 * m.PR } }); if (h) out.push(Object.assign(h, { width: Math.min(h.width, ph ? 210 : 300), k: 0.62, o: { dark: true, wash: 0.34, r: (ph ? 40 : 110) * m.PR } }));
      for (const q of V.marks()) if (q.name !== 'seal') out.push(Object.assign({}, q, { k: 0.72, o: { dark: true, wash: 0.42, r: 84 * m.PR } })); return out;
    },
  };
};
