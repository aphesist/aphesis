/* ---------- gate: inside a daisy that has shut ----------
   A daisy is the day's eye: when the light goes it draws its rays together and lets nobody in. This is the inside of one. One
   stands on the gold of it, under two rings of rays that meet overhead, and the light, the grass and whatever walks about out
   there are only shadows on them. Every letter that is written touches one ray, and light comes in beside it; a wrong word and
   they pull together; the right one opens the flower. By night there is a firefly in here that did not get out in time. */
PLACES.gate = (m, env) => {
  const { mix, smooth, clamp, hash, ground } = M, bx = 0.35, bz = 0.3, base = () => ({ x: bx, y: ground(bx, bz) + 0.20, z: bz, yaw: 0.04, pitch: 0.20, roll: -0.01, zf: 1.0, ap: 1.1 });
  /* the light outside, near the sun and away from it; a ray where it is thin and at its foot; the blush of its tip */
  const TONE = [[[255, 255, 248], [238, 245, 220], [254, 254, 244], [196, 216, 140], [243, 196, 190]], [[112, 152, 164], [40, 76, 96], [66, 108, 126], [15, 40, 56], [92, 98, 140]]];
  /* the eye is the site's own, and does what it does there (opens, blinks, narrows, looks about, in held drawings); here it is made of the
     flower. Up and down: how far its lids are drawn apart, in 24ths of its box; the florets of what looks in, and the dark in their middle */
  const LIDS = { open: [-3.5, 3.5], half: [0.1, 3.5], squint: [-1.5, 1.4], wide: [-5.1, 4.3], closed: [2.3, 1.9] }, LOOK = { left: [-1, 0], right: [1, 0], up: [0, -1], down: [0, 1], 'up-left': [-0.75, -0.75], 'up-right': [0.75, -0.75], 'down-left': [-0.75, 0.75], 'down-right': [0.75, 0.75] };
  const GOLD = [[[255, 208, 58], [206, 196, 66], [44, 32, 12]], [[70, 108, 84], [48, 84, 78], [6, 16, 22]]], first = U.mover(0, 1300); let pupil = [0, 0], seenAt = 0;
  const wide = U.mover(0, 1900); let typed = 0, tight = 0, at = null, k0 = 0; const bug = { ray: 1, s: 1.15, go: 1, wait: 5, n: 0 }, fly = { x: 0, y: 0, g: 0 };
  const desk = () => V.find('#deskIn').some((e) => e.offsetWidth > 0), step = () => { if (desk()) return 'desk'; const two = V.find('#two')[0]; return two && !two.hidden ? 'two' : document.documentElement.dataset.gate === 'opening' ? 'opening' : 'one'; };
  /* whoever walks about outside is seen from under its feet: six legs and what they carry */
  function shadow(p, x, y, ux, uy, s, t, a) {
    const c = [70, 92, 40], vx = -uy, vy = ux, P = (f, r) => [x + ux * f * s + vx * r * s, y + uy * f * s + vy * r * s]; for (const side of [-1, 1]) for (let i = 0; i < 3; i++) { const g = Math.sin(t + i * 2.1 + (side > 0 ? 3.14 : 0)) * 0.16, f = 0.32 - i * 0.34, b = P(f, side * 0.18), k = P(f + g * 0.6 + (i - 1) * -0.12, side * 0.55), e = P(f + g + (i - 1) * -0.34, side * 0.86); p.ribbon(b[0], b[1], k[0], k[1], e[0], e[1], s * 0.07, s * 0.035, c, c, a); }
    for (const [f, r, q] of [[-0.24, 0.46, 1], [0.02, 0.44, 1], [0.36, 0.26, 0.9], [0.58, 0.18, 0.9]]) { const e = P(f, 0); p.disc(e[0], e[1], r * s, c[0], c[1], c[2], a * q, a * q * 0.7, 0.7); }
    for (const side of [-1, 1]) { const b = P(0.68, side * 0.06), k = P(0.92, side * 0.16), e = P(1.08, side * (0.30 + 0.05 * Math.sin(t * 0.7 + side))); p.ribbon(b[0], b[1], k[0], k[1], e[0], e[1], s * 0.035, s * 0.02, c, c, a); }
  }
  return {
    pose: base, ms: 2400, few: 0.30, fields: [], live: false,
    day: { washC: [0.90, 0.93, 0.82], shadeC: [0.20, 0.28, 0.12], mistC: [0.95, 0.97, 0.88], mistA: 0.05 }, night: { mistA: 0.06 },
    draw(S, k, dt, clk) {
      const n = S.night, K = m.PR, u = clamp(Math.min(S.w * 1.3, S.vh) / 900, 0.4, 1.6), st = step(), eye = V.find('#eye')[0], r = eye && eye.getBoundingClientRect(); if (r && r.width) at = [r.left + r.width / 2, r.top + S.oy + r.height * 0.5]; else if (!at) at = [S.w / 2, S.oy + S.vh * 0.455];
      const marks = V.find('#one .marks')[0], count = st === 'one' ? (marks ? marks.childElementCount : 0) : 13; typed += (Math.min(13, count) - typed) * Math.min(1, dt * (count < typed ? 9 : 5)); if (V.find('.gate-line').some((f) => f.dataset.tremble === '1')) tight = 1; tight *= Math.exp(-dt * 2.2);
      const o = Math.max(wide.at(st === 'desk' ? 1 : st === 'two' ? 0.24 : st === 'opening' ? 0.15 : 0, dt), (1 - k) * 1.34), out = Math.max(smooth(0.70, 0.98, k), st === 'desk' ? k : 0), c = [at[0], at[1], u], sun = [S.w * 0.80, S.oy + S.vh * 0.07];
      /* the firefly, round and round; it does not know the way either */
      { const a = clk * 0.23, R = u * (300 + 46 * Math.sin(clk * 0.31)); fly.x = at[0] + Math.cos(a) * R * 1.12 + Math.sin(clk * 1.3) * 9; fly.y = at[1] + Math.sin(a) * R * 0.78 + Math.cos(clk * 1.7) * 7; fly.g = 0.22 + 0.78 * Math.pow(0.5 + 0.5 * Math.sin(clk * 1.15), 3); }
      const there = !!(r && r.width) && st !== 'two' && st !== 'desk', d = there ? eye.dataset : {}, b = d.blink || 'closed', born = b === 'drawing' || !d.blink; if (!there) seenAt = 0; else if (!seenAt) seenAt = clk + 0.001;
      const f1 = V.hold ? 1 : first.at(there && (!born || clk - seenAt > 0.8) ? 1 : 0, dt), L = LIDS[born ? 'open' : b] || LIDS.open, lids = [mix(LIDS.closed[0], L[0], f1), mix(LIDS.closed[1], L[1], f1)], go = LOOK[d.gaze] || [0, 0], E = r && r.width ? r.width / 24 / u : 23;
      const ptr = S.ptr.seen && !S.phone ? [S.ptr.sx - at[0], S.ptr.sy - at[1]] : [Math.sin(clk * 0.6) * 90, Math.cos(clk * 0.43) * 60], pl = Math.hypot(ptr[0], ptr[1]) || 1, pd = Math.min(1, pl / 260) * 0.62; pupil = pupil.map((v, i) => v + (ptr[i] / pl * pd - v) * Math.min(1, dt * 7));
      const look = [go[0] * 1.75, go[1] * 1.0 + 0.05], glow = n * k * (0.10 + 0.34 * fly.g), eyeK = there ? 1 - smooth(0.16, 0.5, o) : 0;
      m.stand(1.0, (p) => p.own({ kind: 'daisy', c, page: [S.w, S.h], sun, how: [o + 0.006 * Math.sin(clk * 0.8), tight, out], fly: [fly.x, fly.y, 300 * u, 0.62 * fly.g * n * k * (1 - clamp(o, 0, 1))], lamp: [150, 226, 84], tone: TONE[0].map((t, i) => two(t, TONE[1][i], n)), a: 1, t: clk, typed, eye: [lids[0], lids[1], eyeK, d.gaze === 'narrow' ? 0.65 : d.gaze === 'dilated' || b === 'wide' ? 2.05 : 1.25], gaze: [look[0], look[1], pupil[0], pupil[1]], boil: [(+d.frame || 0) * 7.3, E, glow], gold: GOLD[0].map((t, i) => two(t, GOLD[1][i], n)) }), { blur: 0 });
      /* by day: something with six legs, on the other side of a ray */
      const day = (1 - n) * k * (1 - smooth(0.1, 0.5, o)); if (day > 0.02 && !calm.matches) {
        if (bug.wait > 0) bug.wait -= dt; else { bug.s -= dt * 0.030 * (0.4 + 0.9 * smooth(0.35, 0.6, M.vn(clk * 0.5, 3))) * bug.go; bug.n += dt * 9 * smooth(0.3, 0.5, M.vn(clk * 0.5, 3)); if (bug.s < 0.50 || bug.s > 1.18) { bug.wait = bug.s > 1 ? 4 + 9 * Math.random() : 1.5; bug.go = -bug.go; if (bug.s > 1) { bug.ray = Math.floor(Math.random() * 6); bug.go = 1; bug.s = 1.17; } else bug.s = 0.501; } }
        const a = [-0.75, 0.42, 2.75, 3.6, -2.4, 0.05][bug.ray], ex = Math.cos(a), ey = Math.sin(a), R = Math.min((ex > 0 ? S.w - at[0] : at[0]) / Math.max(0.01, Math.abs(ex)), (ey > 0 ? S.h - at[1] : at[1]) / Math.max(0.01, Math.abs(ey))), q = R * bug.s; m.stand(0.9, (p) => shadow(p, (at[0] + ex * q) * K, (at[1] + ey * q) * K, -ex * bug.go, -ey * bug.go, 44 * u * K, bug.n, 0.40 * day), { blur: 2.3 * u * K / 0.62 });
      }
      /* the gold one stands on */
      const low = smooth(0.35, 0.95, k) * (1 - smooth(0.3, 0.9, o)); if (low > 0.01) m.stand(0.5, (p) => { const N = Math.round(S.w / (40 * u)) + 3; for (let j = 0; j < 3; j++) for (let i = -1; i < N; i++) { const h1 = hash(i, 61 + j), h2 = hash(i, 71 + j), x = (i + 0.9 * h1 + 0.4 * j) * S.w / (N - 2), e = (x - S.w / 2) / S.w * 2, y = S.h + (30 + j * 22) * u + (1 - low) * 110 * u - 46 * u * e * e - 34 * u * h2 * h2 + Math.sin(clk * 0.5 + i) * 1.5, R = (20 + 30 * hash(i, 81 + j)) * u * K, l = 0.72 + 0.36 * hash(i, 91 + j), a = two([244, 196, 62], [40, 76, 82], n), b = two([255, 236, 150], [96, 146, 146], n); p.disc(x * K, y * K, R, a[0] * l, a[1] * l, a[2] * l, 0.80, 0.55, 0.5); if (h1 > 0.35) p.disc((x + 5 * u) * K, (y - 10 * u) * K, R * 0.42, b[0], b[1], b[2], 0.6, 0.1, 0.2); } }, { blur: 8.5 * u * K / 0.62 });
      if (n > 0.02) m.pen.spark(fly.x * K, fly.y * K, 2.6 * u * K / 0.62, [186, 255, 116], n * k * (1 - clamp(o, 0, 1)) * (0.25 + 0.75 * fly.g));
    },
    veil(S, words) { const n = S.night, out = []; for (const q of words) if (q.k === 'column') out.push({ left: q.left - 30, top: q.top - 20, width: q.width + 60, height: q.height + 40, k: 0.8, o: { wash: 0.72, r: 90 * m.PR, dark: n > 0.5 } }); else if (q.k === 'line') out.push({ left: q.left, top: q.top, width: q.width, height: q.height, k: 0.55, o: { wash: 0.40, r: 60 * m.PR, dark: n > 0.5 } }); return out; },
    end() { at = null; seenAt = 0; },
  };
};
