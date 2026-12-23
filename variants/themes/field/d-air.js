/* What is in the air. One set of small things for the whole meadow: by day the seeds of the dandelions, going where the
   wind goes; when the eye closes each of them, one after another, turns out to be a firefly. They keep time by themselves
   until they notice each other; then the light runs through them as a wave, from wherever the attention is. They are
   places in the meadow, not on the screen, so they come along when the camera travels. */
function Air(m, count, daily) {
  const { mix, smooth, clamp } = M, R = M.rng(9), F = [], TAU = Math.PI * 2, c = m.cam;
  const span = (z) => ({ x: z * m.W / 2 / m.F * 1.16 + 0.05, y: z * m.H / 2 / m.F * 1.14 + 0.05 });
  const put = (p, a, b, z) => { const B = m.B; p.x = c.x + B.rx * a + B.ux * b + B.fx * z; p.y = c.y + B.uy * b + B.fy * z; p.z = c.z + B.rz * a + B.uz * b + B.fz * z; };
  for (let i = 0; i < count; i++) F.push({ i, x: 0, y: 0, z: 0, u: 0, v: 0, w: 0, s: 0.0085 + 0.008 * R(), rot: (R() - 0.5) * 1.6, sp: 0, ph: R() * TAU, f: TAU / 2.7 * (0.93 + 0.14 * R()), n: R(), d: R(), far: 0, b: 0, seen: false });
  let sown = false, tie = 0, tieT = 0; const from = { x: 0, y: 0 };
  const sow = () => { for (const p of F) { const z = 0.42 / (1 - 0.86 * p.d), q = span(z); put(p, (R() * 2 - 1) * q.x, (R() * 2 - 1) * q.y, z); } sown = true; };
  /* st: { wind: metres a second to the right, gust: 0..1 (what crosses the field now), night, goal: null or { x, y, k } a place
     on the picture they are drawn to, turn: how lively the air is, few: 0..1 how many are about } */
  function step(dt, st) {
    if (!m.B) return; if (!sown) sow(); const B = m.B, t = performance.now() / 1000, sm = Math.sqrt(m.W * m.H);
    tieT += dt; tie = smooth(5, 16, tieT % 46) * (1 - smooth(38, 45, tieT % 46)); if (st.goal) tie = Math.max(tie, st.goal.k * 0.9);
    const o = st.goal || st.heart || { x: m.W / 2, y: m.H * 0.6 }; from.x += (o.x - from.x) * Math.min(1, dt * 1.4); from.y += (o.y - from.y) * Math.min(1, dt * 1.4);
    for (const p of F) {
      const fly = p.fly = smooth(p.n * 0.7, p.n * 0.7 + 0.3, st.night), q = t * 0.35 + p.n * 40, rx = Math.sin(q * 1.7 + p.i) + Math.sin(q * 0.73 + p.i * 3.1), ry = Math.cos(q * 1.3 + p.i * 1.7) + Math.sin(q * 0.57 + p.i);
      let ax = st.wind * (1 - 0.86 * fly) * (1 + 2.6 * st.gust) + rx * 0.018 * (1 + fly * 1.3) * st.turn, ay = -0.010 * (1 - fly) + ry * 0.014 * (1 + fly) * st.turn + st.gust * 0.05 * (1 - fly);
      if (st.goal && p.seen && p.n > st.goal.share) {                   /* toward the plant that is reached for, then round it */
        const dx = (st.goal.x - p.X) / p.S, dy = -(st.goal.y - p.Y) / p.S, l = Math.hypot(dx, dy) + 1e-5, r = (st.goal.r * (0.75 + 0.7 * p.d)) / p.S, k = st.goal.k, near = smooth(r * 7, r * 1.4, l), pull = clamp((l - r) * 1.5, -0.2, 0.5) * k;
        ax += dx / l * pull * (0.55 + 0.45 * p.d) + -dy / l * near * 0.09 * k; ay += dy / l * pull * (0.55 + 0.45 * p.d) + dx / l * near * 0.09 * k;
      }
      const e = Math.min(1, dt * (st.goal ? 2.2 : 1.1)); p.u += (ax - p.u) * e; p.v += (ay - p.v) * e; const du = p.u * dt, dv = p.v * dt;
      p.x += B.rx * du + B.ux * dv; p.y += B.uy * dv; p.z += B.rz * du + B.uz * dv;
      /* one that has left the picture comes in again on the other side of it */
      let dx = p.x - c.x, dy = p.y - c.y, dz = p.z - c.z, a = dx * B.rx + dz * B.rz, b = dx * B.ux + dy * B.uy + dz * B.uz, z = dx * B.fx + dy * B.fy + dz * B.fz; const Z = z < 0.2 || z > 4.6 ? 0.42 / (1 - 0.86 * p.d) : z, w = span(Z); let out = Z !== z;
      if (a > w.x) { a = -w.x * 0.98; out = true; } else if (a < -w.x) { a = w.x * 0.98; out = true; } if (b > w.y) { b = -w.y * 0.6; out = true; } else if (b < -w.y) { b = w.y * 0.98; out = true; }
      if (out) { if (Z !== z) { a = (R() * 2 - 1) * w.x; b = (R() * 2 - 1) * w.y; } put(p, a, b, Z); p.fade = 0; }
      p.fade = Math.min(1, (p.fade === undefined ? 1 : p.fade) + dt * 0.8);
      p.seen = m.project(p.x, p.y, p.z); if (p.seen) { p.X = m.P.x; p.Y = m.P.y; p.S = m.P.s; }
      p.rot += ((p.u * 9 + Math.sin(q * 2.1 + p.i) * 0.5) - p.rot) * Math.min(1, dt * 1.2);
      /* the light: each its own clock, and the wave they agree on */
      const lag = p.seen ? Math.hypot(p.X - from.x, p.Y - from.y) / sm * 5.2 : 0; p.ph += (p.f + tie * 2.2 * Math.sin(TAU / 2.7 * t - lag - p.ph)) * dt; const h = ((p.ph % TAU) + TAU) % TAU; p.b = fly * smooth(0, 0.42, h) * Math.exp(-Math.max(0, h - 0.42) * 1.35);
    }
  }
  const lamp = [168, 255, 104];
  function draw(st) {
    const hz = m.horizon(), far = [], P = m.PR, f = st.few;
    m.stand(0.4, (p) => { for (const q of F) { if (!q.seen || q.i >= daily * f) continue; const a = (1 - q.fly) * q.fade; if (a < 0.02) continue; const s = q.s * q.S; p.lit = 1; m.seedMark(p, q.X, q.Y, clamp(s * 1.35, 2.4, 13 * P / 0.62), q.rot, a * 0.95, st.sky === undefined ? smooth(-6, 26, hz.y - q.Y) * (1 - m.night) : st.sky); } }, { dst: 'D', blur: 0, last: true });
    for (const q of F) { if (!q.seen || q.fly < 0.01 || q.i >= count * f) continue; const b = q.b * q.fade, s = clamp(1.5 * P / 0.62 * (0.5 + 0.55 * q.S / m.F), 0.8, 2.6); m.pen.spark(q.X, q.Y, s, lamp, 0.05 * q.fly + b * 0.95); if (b > 0.06) far.push({ x: q.x, y: q.y, z: q.z, b }); }
    m.fires(far);
  }
  return { F, step, draw, get tie() { return tie; } };
}

/* The wind. A slow swell is always there; every now and then something larger comes through, a front one can follow with
   the eye from one side of the field to the other. */
function Weather(m) {
  const R = M.rng(31); let next = 2.2, now = 0;
  return {
    get now() { return now; },
    /* a breath from (x0, z0) toward (x1, z1), as the φ sends to the door that is reached for */
    breath(x0, z0, x1, z1, k = 1) { const dx = x1 - x0, dz = z1 - z0, l = Math.hypot(dx, dz) || 1; m.gusts.push({ x: x0, z: z0, dx: dx / l, dz: dz / l, t: 0, speed: 1.5, wide: 0.5, k, spread: 0.42, life: 2.6, seed: R() * 90, sx: dx >= 0 ? 1 : -1 }); },
    step(dt, calmly) {
      next -= dt; now = 0;
      if (next < 0 && !calmly) { next = 8 + R() * 7; const c = m.cam, B = m.B; if (B) m.gusts.push({ x: c.x - B.rx * 5.2 + B.fx * 1.6, z: c.z - B.rz * 5.2 + B.fz * 1.6, dx: B.rx * 0.97 + B.fx * 0.24, dz: B.rz * 0.97 + B.fz * 0.24, t: 0, speed: 1.9 + R() * 0.7, wide: 1 + R() * 0.8, k: 0.8 + R() * 0.35, spread: 0, life: 6.2, seed: R() * 90, sx: 1 }); }
      for (const g of m.gusts) { g.t += dt; if (!g.spread) now = Math.max(now, M.smooth(0.9, 2.2, g.t) * M.smooth(4.8, 3, g.t)); } for (let i = m.gusts.length - 1; i >= 0; i--) if (m.gusts[i].t > m.gusts[i].life) m.gusts.splice(i, 1);
    },
  };
}
