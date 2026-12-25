/* What is in the air. One set of small things for the whole meadow: by day the seeds of the dandelions, going where the
   wind goes; when the eye closes each of them, one after another, turns out to be a firefly. They keep time by themselves
   until they notice each other; then the light runs through them as a wave, from wherever the attention is. They are
   places in the meadow, not on the screen, so they come along when the camera travels. */
function Air(m, count, daily) {
  const { smooth, clamp } = M, R = M.rng(9), F = [], TAU = Math.PI * 2, c = m.cam, B = m.B;
  const across = (z) => z * m.W / 2 / m.F * 1.16 + 0.05, up = (z) => z * m.H / 2 / m.F * 1.14 + 0.05;
  const put = (p, a, b, z) => { p.x = c.x + B.rx * a + B.ux * b + B.fx * z; p.y = c.y + B.uy * b + B.fy * z; p.z = c.z + B.rz * a + B.uz * b + B.fz * z; };
  for (let i = 0; i < count; i++) F.push({ i, x: 0, y: 0, z: 0, u: 0, v: 0, s: 0.0085 + 0.008 * R(), rot: (R() - 0.5) * 1.6, ph: R() * TAU, f: TAU / 2.7 * (0.93 + 0.14 * R()), n: R(), d: R(), fly: 0, fade: 1, owed: 0, day: 0, lit: 0, seen: false, X: 0, Y: 0, S: 1 });
  let sown = false, tieT = 0; const from = { x: 0, y: 0 };
  const sow = () => { for (const p of F) { const z = 0.42 / (1 - 0.86 * p.d); put(p, (R() * 2 - 1) * across(z), (R() * 2 - 1) * up(z), z); } sown = true; };
  /* how bright a firefly is, so far on in its beat */
  const beat = (p, ph) => { const h = ((ph % TAU) + TAU) % TAU; return p.fly * smooth(0, 0.42, h) * Math.exp(-Math.max(0, h - 0.42) * 1.35); };
  /* st: { wind: metres a second to the right, gust: 0..1 (what crosses the field now), night, goal: null or { x, y, r, k, share } a place
     on the picture they are drawn to, heart: where the light begins, few: 0..1 how many are about } */
  function step(dt, st) {
    const by = !sown || atOnce() ? 1 : dt * 1.6; if (!sown) sow(); const t = performance.now() / 1000, sm = Math.sqrt(m.W * m.H), g = st.goal, o = g || st.heart;
    tieT += dt; let tie = smooth(5, 16, tieT % 46) * (1 - smooth(38, 45, tieT % 46)); if (g) tie = Math.max(tie, g.k * 0.9);
    from.x += (o.x - from.x) * Math.min(1, dt * 1.4); from.y += (o.y - from.y) * Math.min(1, dt * 1.4);
    for (const p of F) {
      const fly = p.fly = smooth(p.n * 0.7, p.n * 0.7 + 0.3, st.night);
      /* where fewer are about, those that are too many fade out and come back where there are more (day: as a seed, lit: as a firefly) */
      p.day = clamp(p.day + (p.i < daily * st.few ? by : -by), 0, 1); p.lit = clamp(p.lit + (p.i < count * st.few ? by : -by), 0, 1);
      /* one that is not to be seen now goes its way in longer steps */
      p.owed += dt; if ((p.day <= 0 ? fly < 0.01 : !p.seen) && p.owed < 0.1) continue; const e1 = p.owed; p.owed = 0;
      const q = t * 0.35 + p.n * 40, rx = Math.sin(q * 1.7 + p.i) + Math.sin(q * 0.73 + p.i * 3.1), ry = Math.cos(q * 1.3 + p.i * 1.7) + Math.sin(q * 0.57 + p.i);
      let ax = st.wind * (1 - 0.86 * fly) * (1 + 2.6 * st.gust) + rx * 0.018 * (1 + fly * 1.3), ay = -0.010 * (1 - fly) + ry * 0.014 * (1 + fly) + st.gust * 0.05 * (1 - fly);
      if (g && p.seen && p.n > g.share) {                   /* toward the plant that is reached for, then round it */
        const dx = (g.x - p.X) / p.S, dy = -(g.y - p.Y) / p.S, l = Math.hypot(dx, dy) + 1e-5, r = (g.r * (0.75 + 0.7 * p.d)) / p.S, k = g.k, near = smooth(r * 7, r * 1.4, l), pull = clamp((l - r) * 1.5, -0.2, 0.5) * k * (0.55 + 0.45 * p.d);
        ax += dx / l * pull + -dy / l * near * 0.09 * k; ay += dy / l * pull + dx / l * near * 0.09 * k;
      }
      const e = 1 - Math.exp(-e1 * (g ? 2.43 : 1.155)); p.u += (ax - p.u) * e; p.v += (ay - p.v) * e; const du = p.u * e1, dv = p.v * e1;
      p.x += B.rx * du + B.ux * dv; p.y += B.uy * dv; p.z += B.rz * du + B.uz * dv;
      /* one that has left the picture comes in again on the other side of it */
      const dx = p.x - c.x, dy = p.y - c.y, dz = p.z - c.z, z = dx * B.fx + dy * B.fy + dz * B.fz, far = z < 0.2 || z > 4.6, Z = far ? 0.42 / (1 - 0.86 * p.d) : z, wx = across(Z), wy = up(Z); let a = dx * B.rx + dz * B.rz, b = dx * B.ux + dy * B.uy + dz * B.uz, out = far;
      if (a > wx) { a = -wx * 0.98; out = true; } else if (a < -wx) { a = wx * 0.98; out = true; } if (b > wy) { b = -wy * 0.6; out = true; } else if (b < -wy) { b = wy * 0.98; out = true; }
      if (out) { if (far) { a = (R() * 2 - 1) * wx; b = (R() * 2 - 1) * wy; } put(p, a, b, Z); p.fade = 0; }
      p.fade = Math.min(1, p.fade + e1 * 0.8);
      p.seen = m.project(p.x, p.y, p.z); if (p.seen) { p.X = m.P.x; p.Y = m.P.y; p.S = m.P.s; }
      p.rot += ((p.u * 9 + Math.sin(q * 2.1 + p.i) * 0.5) - p.rot) * (1 - Math.exp(-e1 * 1.26));
      /* the light: each its own clock, and the wave they agree on */
      const lag = p.seen ? Math.hypot(p.X - from.x, p.Y - from.y) / sm * 5.2 : 0; p.ph += (p.f + tie * 2.2 * Math.sin(TAU / 2.7 * t - lag - p.ph)) * e1;
    }
  }
  const lamp = [168, 255, 104];
  return {
    F, step,
    /* the light they throw on the grass, `later` seconds from now */
    lit(later) { const l = []; for (const p of F) { if (!p.seen || p.fly < 0.01 || p.lit <= 0) continue; const b = beat(p, p.ph + p.f * later) * p.fade * p.lit; if (b > 0.06) l.push({ x: p.x, y: p.y, z: p.z, b }); } return l; },
    /* sky(v): how dark a seed is against what is behind it, v: as the horizon says; free(x, y): how much of what drifts by may be seen there */
    draw(p, sky, free = () => 1) {
      const hz = m.horizon().y, k = m.PR / 0.62, day = 1 - m.night;
      m.soft('D', 0, () => { for (const q of F) { if (!q.seen || q.day <= 0) continue; const a = (1 - q.fly) * q.fade * q.day * free(q.X, q.Y); if (a < 0.02) continue; p.seed(q.X, q.Y, clamp(q.s * q.S * 1.35, 2.4, 13 * k), q.rot, a * 0.95, sky(smooth(-6, 26, hz - q.Y) * day)); } });
      for (const q of F) { if (!q.seen || q.fly < 0.01 || q.lit <= 0) continue; p.spark(q.X, q.Y, clamp(1.5 * k * (0.5 + 0.55 * q.S / m.F), 0.8, 2.6), lamp, (0.05 * q.fly + beat(q, q.ph) * q.fade * 0.95) * q.lit * free(q.X, q.Y)); }
    },
  };
}

/* The wind. A slow swell is always there; every now and then something larger comes through, a front one can follow with
   the eye from one side of the field to the other. S.gusts counts them, so that each is also heard. */
function Weather(m) {
  const R = M.rng(31), { smooth } = M, B = m.B, c = m.cam; let next = 2.2;
  const w = {
    now: 0,   /* how strong the front is that crosses the field */
    /* a breath from (x0, z0) toward (x1, z1), as the φ sends to the door that is reached for */
    breath(x0, z0, x1, z1, k = 1) { const dx = x1 - x0, dz = z1 - z0, l = Math.hypot(dx, dz) || 1; m.gusts.push({ x: x0, z: z0, dx: dx / l, dz: dz / l, t: 0, speed: 1.5, wide: 0.5, k, spread: 0.42, life: 2.6, seed: R() * 90, sx: dx >= 0 ? 1 : -1 }); },
    step(dt, calmly) {
      next -= dt;
      if (next < 0 && !calmly) { next = 8 + R() * 7; S.gusts = (S.gusts || 0) + 1; m.gusts.push({ x: c.x - B.rx * 5.2 + B.fx * 1.6, z: c.z - B.rz * 5.2 + B.fz * 1.6, dx: B.rx * 0.97 + B.fx * 0.24, dz: B.rz * 0.97 + B.fz * 0.24, t: 0, speed: 1.9 + R() * 0.7, wide: 1 + R() * 0.8, k: 0.8 + R() * 0.35, spread: 0, life: 6.2, seed: R() * 90, sx: 1 }); }
      for (let i = m.gusts.length - 1; i >= 0; i--) { const g = m.gusts[i]; g.t += dt; if (g.t > g.life) m.gusts.splice(i, 1); } w.look(0);
    },
    /* the weather `later` seconds from now */
    look(later) { w.now = 0; for (const g of m.gusts) if (!g.spread) w.now = Math.max(w.now, smooth(0.9, 2.2, g.t + later) * smooth(4.8, 3, g.t + later)); },
    /* how fast the fastest tip goes that a front moves now, in pixels of the picture a second: a front throws a blade over in a fifth of
       a second, and near the camera a blade is long */
    pace() {
      let v = 0; for (const g of m.gusts) {
        const f = g.speed * g.t, k = g.k * smooth(0, 0.3, g.t) * smooth(g.life, g.life - 0.7, g.t); if (k < 0.02) continue; if (g.spread || g.ring) return 1e3;
        const x = g.x + g.dx * f - c.x, z = g.z + g.dz * f - c.z, off = Math.abs(x * B.rx + z * B.rz); v = Math.max(v, 230 * k * (m.F / 502) / Math.max(0.5, (off - 0.9) / 0.95)); }
      return v;
    },
  };
  return w;
}
