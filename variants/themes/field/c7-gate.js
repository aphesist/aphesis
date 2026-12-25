/* ---------- gate: inside a daisy that has shut ----------
   A daisy is the day's eye: when the light goes it draws its rays together and lets nobody in. This is the inside of one. One
   stands on the gold of it, under two rings of rays that meet overhead, and the light, the grass and whatever walks about out
   there are only shadows on them. Every letter that is written touches one ray, and light comes in beside it; a wrong word and
   they pull together; the right one opens the flower. By night there is a firefly in here that did not get out in time. */
PLACES.gate = (m, env) => {
  const { mix, smooth, clamp, hash, ground } = M, bx = 0.35, bz = 0.3, base = () => ({ x: bx, y: ground(bx, bz) + 0.20, z: bz, yaw: 0.04, pitch: 0.20, roll: -0.01, zf: 1.0, ap: 1.1 });
  /* the light outside, near the sun and away from it; a ray where it is thin and at its foot; the blush of its tip */
  const TONE = [[[255, 255, 248], [238, 245, 220], [254, 254, 244], [196, 216, 140], [243, 196, 190]], [[112, 152, 164], [40, 76, 96], [66, 108, 126], [15, 40, 56], [92, 98, 140]]];
  /* once it is open one sees the sky, and it is on the sky that one writes: the light stands higher then, and at the desk it is
     calm from edge to edge (near the sun, away from it; by day, by night) */
  const CALM = [[[240, 244, 228], [222, 232, 208]], [[33, 60, 74], [18, 40, 54]]], rise = U.mover(0, 1900), plain = U.mover(0, 1900);
  /* the eye is the site's own and does what that one does (V.gate); here it is made of the flower. SHUT and OPEN: where the edges of
     its two lids are, in 24ths of its box; GOLD: the florets of what looks in, and the dark in their middle */
  const SHUT = [2.3, 1.9], OPEN = [-3.5, 3.5], GOLD = [[[255, 208, 58], [206, 196, 66], [44, 32, 12]], [[70, 108, 84], [48, 84, 78], [6, 16, 22]]], wide = U.mover(0, 1900);
  const bug = { ray: 1, s: 1.15, go: 1, wait: 5, n: 0 }, fly = { x: 0, y: 0, g: 0 }, now = { at: null, u: 1, w: 0, up: 0, desk: 0, lid: SHUT, E: 1, there: false, how: '', gaze: [0, 0, 0, 0], pupil: [0, 0], quick: 0, typed: 0, tight: 0, seen: 0, step: '' };
  /* whoever walks about outside is seen from under its feet: six legs and what they carry */
  function shadow(p, x, y, ux, uy, s, t, a) {
    const c = [70, 92, 40], vx = -uy, vy = ux, P = (f, r) => [x + ux * f * s + vx * r * s, y + uy * f * s + vy * r * s]; for (const side of [-1, 1]) for (let i = 0; i < 3; i++) { const g = Math.sin(t + i * 2.1 + (side > 0 ? 3.14 : 0)) * 0.16, f = 0.32 - i * 0.34, b = P(f, side * 0.18), k = P(f + g * 0.6 + (i - 1) * -0.12, side * 0.55), e = P(f + g + (i - 1) * -0.34, side * 0.86); p.ribbon(b[0], b[1], k[0], k[1], e[0], e[1], s * 0.07, s * 0.035, c, c, a); }
    for (const [f, r, q] of [[-0.24, 0.46, 1], [0.02, 0.44, 1], [0.36, 0.26, 0.9], [0.58, 0.18, 0.9]]) { const e = P(f, 0); p.disc(e[0], e[1], r * s, c[0], c[1], c[2], a * q, a * q * 0.7, 0.7); }
    for (const side of [-1, 1]) { const b = P(0.68, side * 0.06), k = P(0.92, side * 0.16), e = P(1.08, side * (0.30 + 0.05 * Math.sin(t * 0.7 + side))); p.ribbon(b[0], b[1], k[0], k[1], e[0], e[1], s * 0.035, s * 0.02, c, c, a); }
  }
  const open = (k) => Math.max(now.w, (1 - k) * 1.34), byDay = (k) => (1 - S.night) * k * (1 - smooth(0.1, 0.5, open(k)));
  return {
    kinds: ['dice', 'outside', 'daisy', 'eye'], pose: base, ms: 2400, few: 0.30, fields: [], *make() {},
    day: { washC: [0.90, 0.93, 0.82], shadeC: [0.20, 0.28, 0.12], mistC: [0.95, 0.97, 0.88], mistA: 0.05 }, night: { mistA: 0.06 },
    step(S, dt, clk) {
      const k = this.k, u = now.u = clamp(Math.min(S.w * 1.3, S.vh) / 900, 0.4, 1.6), g = V.gate, st = now.step = g.step(), e = g.at(), at = now.at = [e.cx, e.cy], count = st === 'one' ? g.letters() : 13;
      now.typed += (Math.min(13, count) - now.typed) * (1 - Math.exp(-dt * (count < now.typed ? 16.6 : 6.47))); if (g.wrong()) now.tight = 1; now.tight *= Math.exp(-dt * 2.2);
      now.w = wide.at(st === 'desk' ? 1 : st === 'two' ? 0.24 : st === 'opening' ? 0.15 : 0, dt); now.up = rise.at(st === 'one' ? 0 : 1, dt); now.desk = plain.at(st === 'desk' ? 1 : 0, dt);
      now.there = g.there(); now.seen = now.there ? now.seen + dt : 0; const f = atOnce() ? 1 : smooth(0.7, 1.9, now.seen); now.lid = g.lids().map((v, i) => mix(SHUT[i], mix(SHUT[i], OPEN[i], v), f)); now.E = e.a / 0.71 / 24 / u; now.how = g.wide();
      const gaze = now.gaze = g.gaze(), led = S.ptr.seen && !S.phone, to = led ? [gaze[2] * 1.6, gaze[3] * 1.4] : [Math.sin(clk * 0.6) * 0.5, Math.cos(clk * 0.43) * 0.4], was = now.pupil; now.pupil = was.map((v, i) => v + (clamp(to[i], -1, 1) * 0.6 - v) * (1 - Math.exp(-dt * 10.5))); if (Math.hypot(now.pupil[0] - was[0], now.pupil[1] - was[1]) > 0.35 * dt) now.quick++;   /* quick: it looks somewhere else, faster than twelve pictures a second can show */
      /* the firefly, round and round; it does not know the way either */
      { const a = clk * 0.23, R = u * (300 + 46 * Math.sin(clk * 0.31)); fly.x = at[0] + Math.cos(a) * R * 1.12 + Math.sin(clk * 1.3) * 9; fly.y = at[1] + Math.sin(a) * R * 0.78 + Math.cos(clk * 1.7) * 7; fly.g = 0.22 + 0.78 * Math.pow(0.5 + 0.5 * Math.sin(clk * 1.15), 3); }
      if (byDay(k) <= 0.02 || V.calm) return; if (bug.wait > 0) { bug.wait -= dt; return; }
      bug.s -= dt * 0.030 * (0.4 + 0.9 * smooth(0.35, 0.6, M.vn(clk * 0.5, 3))) * bug.go; bug.n += dt * 9 * smooth(0.3, 0.5, M.vn(clk * 0.5, 3)); if (bug.s < 0.50 || bug.s > 1.18) { bug.wait = bug.s > 1 ? 4 + 9 * Math.random() : 1.5; bug.go = -bug.go; if (bug.s > 1) { bug.ray = Math.floor(Math.random() * 6); bug.go = 1; bug.s = 1.17; } else bug.s = 0.501; }
    },
    mark: () => [now.w, now.up, now.desk, now.typed, now.tight, now.lid[0], now.lid[1]].map((v) => v.toFixed(3)).join() + now.quick + now.step + now.how + now.gaze[0] + now.gaze[1],
    draw(S, k, clk) {
      const n = S.night, K = m.PR, at = now.at, u = now.u; if (!at) return; const o = open(k), desk = now.desk, up = now.up, out = Math.max(smooth(0.70, 0.98, k), now.step === 'desk' ? k : 0), sky = (t, i) => { const v = two(t, TONE[1][i], n); return i > 1 ? v : two(v, two(CALM[0][i], CALM[1][i], n), Math.max(desk, i ? 0.55 * up * n : 0)); };
      /* as long as the flower is hardly open the eye is whole: through half of one it would be seen where the rays end behind it */
      const eyeK = now.there ? 1 - smooth(0.26, 0.6, o) : 0, dark = now.how === 'narrow' ? 0.65 : now.how === 'dilated' ? 2.05 : 1.25, { gaze, pupil, lid } = now;
      m.stand(1.0, (p) => p.own({ kind: 'daisy', all: out === 1, c: [at[0], at[1], u], page: [S.w, S.h], sun: [S.w * 0.80, S.oy + S.vh * 0.07], how: [o + 0.006 * Math.sin(clk * 0.8), now.tight, out, up], fly: [fly.x, fly.y, 300 * u, 0.62 * fly.g * n * k * (1 - clamp(o, 0, 1))], lamp: [150, 226, 84], tone: TONE[0].map(sky), a: 1, t: clk, typed: now.typed, eye: [lid[0], lid[1], eyeK, dark], gaze: [gaze[0] * 1.75, gaze[1] + 0.05, pupil[0], pupil[1]], boil: [(Math.floor(clk * 8) % 3) * 7.3, now.E, n * k * (0.10 + 0.34 * fly.g)], gold: GOLD[0].map((t, i) => two(t, GOLD[1][i], n)) }), { blur: 0 });
      /* the gold one stands on */
      const low = smooth(0.35, 0.95, k) * (1 - smooth(0.3, 0.9, o)); if (low > 0.01) m.stand(0.5, (p) => { const N = Math.round(S.w / (40 * u)) + 3; for (let j = 0; j < 3; j++) for (let i = -1; i < N; i++) { const h1 = hash(i, 61 + j), h2 = hash(i, 71 + j), x = (i + 0.9 * h1 + 0.4 * j) * S.w / (N - 2), e = (x - S.w / 2) / S.w * 2, y = S.h + (30 + j * 22) * u + (1 - low) * 110 * u - 46 * u * e * e - 34 * u * h2 * h2 + Math.sin(clk * 0.5 + i) * 1.5, R = (20 + 30 * hash(i, 81 + j)) * u * K, l = 0.72 + 0.36 * hash(i, 91 + j), a = two([244, 196, 62], [40, 76, 82], n), b = two([255, 236, 150], [96, 146, 146], n); p.disc(x * K, y * K, R, a[0] * l, a[1] * l, a[2] * l, 0.80, 0.55, 0.5); if (h1 > 0.35) p.disc((x + 5 * u) * K, (y - 10 * u) * K, R * 0.42, b[0], b[1], b[2], 0.6, 0.1, 0.2); } }, { blur: 8.5 * u * K / 0.62 });
    },
    fly(p, S, k) {
      const n = S.night, K = m.PR, u = now.u, at = now.at, day = byDay(k), o = open(k); if (!at) return;
      /* by day: something with six legs, on the other side of a ray. It goes down behind the gold */
      if (day > 0.02 && !V.calm) { const a = [-0.75, 0.42, 2.75, 3.6, -2.4, 0.05][bug.ray], ex = Math.cos(a), ey = Math.sin(a), R = Math.min((ex > 0 ? S.w - at[0] : at[0]) / Math.max(0.01, Math.abs(ex)), (ey > 0 ? S.h - at[1] : at[1]) / Math.max(0.01, Math.abs(ey))), q = R * bug.s, y = at[1] + ey * q; m.soft('D', 2.3 * u * K / 0.62, () => shadow(p, (at[0] + ex * q) * K, y * K, -ex * bug.go, -ey * bug.go, 44 * u * K, bug.n, 0.40 * day * smooth(S.h + 14 * u, S.h - 56 * u, y))); }
      if (n > 0.02) p.spark(fly.x * K, fly.y * K, 2.6 * u * K / 0.62, [186, 255, 116], n * k * (1 - clamp(o, 0, 1)) * (0.25 + 0.75 * fly.g));
    },
    veil(S, words) { const dark = S.night > 0.5; return words.filter((q) => q.k === 'line' && now.step === 'one').map((q) => ({ left: q.left, top: q.top, width: q.width, height: q.height, k: 0.55, o: { wash: 0.40, r: 60 * m.PR, dark } })).concat(atCorners(() => ({ k: 0.6, o: { wash: 0.42, r: 84 * m.PR, dark } }))); },
    end() { now.seen = 0; },
  };
};
