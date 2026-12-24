/* ---------- gate: the city looks back ----------
   The way ends at a wall of sliding shutters. In the middle of it they stand open, by the width of an eye. Behind them is a
   blank deck, wider than a square, and in the deck the mouth of a shaft: gallery under gallery, down to where nothing is lit.
   So the white of the eye is concrete, its veins are cables, the iris is as many floors as one can count, and somebody walks
   round the rim of it. The lids are the shutters: each has a motor of its own, so they never quite come down together, and
   what hangs from their ends are the lashes. Every letter that is written puts on one more lamp, further down. */
const Shut = (() => {
  const RIM = 19.3, FLOORS_ = [[19.3, 0], [18, -8], [16.8, -18], [15.6, -30], [14.4, -44], [13.2, -60], [12, -78]], DEEP = 78, h = U.hash, { lerp, clamp } = U;
  let tt = 0, laid = 0, letters = 0, jolt = 0, lamps = 0, away = 0, out = 0, moving = false, slides = false, how = [0, 0], told = how; const gaze = [0, 0], to = [0, 0], pos = [[], []];
  const at = () => { const q = V.gate.at(); return { ...q, up: q.a * 0.4, lo: q.a * 0.31, iris: q.a * 0.43 }; };
  /* The camera looks straight at the deck. To look somewhere else the eye moves as a whole, and its depth moves a little further: on every
     frame, and where it will be `ms` from now is known. (The shutters stay where they are on the page) */
  const parted = (dt) => away + clamp(out - away, -dt * 0.8, dt * 0.5);
  function pose(ms) {
    const q = ms ? at() : step(S.t), k0 = Math.exp(-0.013 * ms), [gx, gy] = gaze.map((v, i) => to[i] + (v - to[i]) * k0);
    const fov = S.w > S.h * 0.95 ? 1 : 1.4, F = S.h / 2 / Math.tan(fov / 2), z = RIM * F / q.iris * lerp(1, 0.44, parted(ms / 1000)), k = F * (1 / z - 1 / (z + DEEP)), X = 0.28 * gx / k, Y = -0.28 * gy / k, sx = 0.72 * gx + X * F / z, sy = 0.72 * gy - Y * F / z;
    return { eye: [X, Y, z], look: [X, Y, z - 1], fov, F, shift: [(q.cx + sx) / (S.w / 2) - 1, 1 - (q.cy + sy) / (S.h / 2)], sure: true };
  }
  /* what the eye is doing now, a little later than it was told to */
  function step(t) {
    const dt = clamp(t - tt, 0, 0.3), q = at(), { a } = q, st = V.gate.step(), g = V.gate.gaze(), n = st === 'one' ? V.gate.letters() : 0; tt = t; how = st === 'desk' ? [3.4, 3.4] : st === 'two' ? [0, 0] : V.gate.lids();
    to[0] = clamp(g[0] * 0.26 + g[2] * 0.3, -0.42, 0.42) * a; to[1] = clamp(g[1] * 0.1 + g[3] * 0.13, -0.15, 0.17) * a; for (let i = 0; i < 2; i++) gaze[i] += (to[i] - gaze[i]) * (V.hold ? 1 : 1 - Math.exp(-dt * 13));
    if (n > letters) jolt = 1; letters = n; jolt *= Math.exp(-dt * 8); lamps += clamp(Math.min(16, n) - lamps, -dt * 26, dt * 14); out = st === 'desk' ? 1 : 0; away = parted(dt);
    moving = jolt > 0.03 || Math.abs(lamps - Math.min(16, n)) > 0.02 || (away > 0.001 && away < 0.999) || how[0] !== told[0] || how[1] !== told[1]; return q;
  }
  const place = (side, i, to, dt) => { const l = pos[side], p = l[i] === undefined ? 0 : l[i], v = to < p ? 8.5 + 5 * h(i, 41 + side) : 2.6 + 3.4 * h(i, 43 + side), n = p + clamp(to - p, -v * dt, v * dt); l[i] = n; if (Math.abs(n - to) > 0.004) slides = true; return n; };

  /* somebody, seen from over their head; the light tells what they are */
  function person(b, x, y, z, a, k) {
    const q = [0, 0, Math.sin(a / 2), Math.cos(a / 2)], at = (f, s) => [x + Math.cos(a) * s - Math.sin(a) * f, y + Math.sin(a) * s + Math.cos(a) * f], put = (f, s, l0, l1, w, d) => { const c = at(f, s); b.box(c[0], c[1], z + (l0 + l1) / 2, w, d, l1 - l0, 1, q, 0.4); };
    put(0.14 * k, 0.11, 0, 0.86, 0.17, 0.2); put(-0.16 * k, -0.11, 0, 0.86, 0.17, 0.2); put(0, 0, 0.84, 1.48, 0.44, 0.26); put(-0.1 * k, 0.3, 0.8, 1.42, 0.12, 0.14); put(0.1 * k, -0.3, 0.8, 1.42, 0.12, 0.14); put(0.02, 0, 1.52, 1.8, 0.2, 0.22);
  }

  /* ---- what stands still: the deck and the shaft in it, which goes away from us ---- */
  SETS.gate = (b) => {
    const r = b.R, T = Math.PI * 2, seg = (a, rr, z, w, d, l, m, sd) => b.box(Math.cos(a) * rr, Math.sin(a) * rr, z, w, d, l, m, [0, 0, Math.sin((a - Math.PI / 2) / 2), Math.cos((a - Math.PI / 2) / 2)], sd), on = (a, rr, z) => [Math.cos(a) * rr, Math.sin(a) * rr, z];
    for (let i = 0; i < 60; i++) seg(i / 60 * T, (RIM + 92) / 2, -0.6, T * 92 / 60 * 1.02, 92 - RIM, 1.2, 5, 0.61);
    /* the rim, and a rail round it */
    for (let i = 0; i < 64; i++) { const a = i / 64 * T, w = T * RIM / 64; seg(a, RIM + 0.55, 0.5, w * 1.06, 1.5, 1.7, i % 9 === 4 ? 0 : 1); if (i % 2) seg(a, RIM + 2.5, 0.5, 0.12, 0.12, 1.1, 1); seg(a, RIM + 2.5, 1, w * 1.2, 0.13, 0.13, 1, 0.3); if (b.chance(0.2)) seg(a, RIM + 3.6 + r(0, 1.4), 0.4, r(0.8, 2.4), r(0.6, 1.6), 0.9, b.chance(0.5) ? 0 : 1); }
    /* the floors: a wall that goes down, with everything fixed to it running down as well; then a gallery, narrower */
    for (let l = 0; l < FLOORS_.length - 1; l++) {
      const [R0, z0] = FLOORS_[l], [R1, z1] = FLOORS_[l + 1], H = z0 - z1, N = 46 - l * 4, w = T * R0 / N;
      for (let i = 0; i < N; i++) {
        const a = (i + (l % 2) * 0.5) / N * T, t = b.r();
        seg(a, R0 + 0.8, z0 - H / 2, w * 1.03, 1.7, H, t < 0.52 ? 2 : t < 0.8 ? 1 : 0);
        if (b.chance(0.5)) seg(a + r(-0.3, 0.3) / N * T, R0 - r(0, 0.5), z0 - H * r(0.2, 0.8), w * r(0.16, 0.7), r(0.5, 1.3), H * r(0.14, 0.5), b.chance(0.45) ? 0 : 1);
        for (let j = 0; j < 2; j++) if (b.chance(0.6)) { const c = a + r(-0.5, 0.5) / N * T, rr = R0 - r(0.15, 0.5); b.pipe(on(c, rr, z0 + 0.2), on(c, rr, z1), r(0.05, 0.2), 2); }
        seg(a, (R0 + R1) / 2 + 0.2, z1 - 0.4, w * 1.03, R0 - R1 + 0.6, 0.8, i % 8 === l % 8 ? 7 : 5); seg(a, R1 + 0.12, z1 + 0.9, w * 1.03, 0.11, 0.11, 1, 0.3); if (i % 2) seg(a, R1 + 0.12, z1 + 0.45, 0.1, 0.1, 0.9, 1);
      }
      if (l && l < 5) { const a = r(0, T), s = r(1.5, 2.1) * (b.chance(0.5) ? 1 : -1); b.beam(on(a, R0, z1 + 1), on(a + Math.PI + s, R0, z1 + 1), r(0.4, 0.9), r(0.4, 0.8), b.chance(0.5) ? 0 : 1); }
    }
    b.cyl(0, 0, -DEEP - 1.4, 13, 1, 6, [Math.SQRT1_2, 0, 0, Math.SQRT1_2]); for (let i = 0; i < 30; i++) seg(i / 30 * T, 12.6, -DEEP - 3, T * 12.6 / 30 * 1.05, 1.6, 6, 1);
    /* the veins: cables, from the corners to the rim, dividing on their way */
    const vein = (a, rr, end, rad, n) => { let c = a, q = rr, p = on(c, q, 0.12); while (q > end) { q -= r(1.6, 4.4); c += r(-0.05, 0.05); const e = on(c, Math.max(end, q), 0.12); b.pipe(p, e, rad, 1); if (n && b.chance(0.24)) vein(c, q, end + r(2, 12), rad * 0.62, n - 1); p = e; } };
    for (let i = 0; i < 7; i++) [0, Math.PI].forEach((o) => vein(o + r(-0.42, 0.42), r(46, 70), RIM + r(1.2, 12), r(0.07, 0.15), 2));
    /* three who stand about on it */
    [[-0.24, 25.5, 2.2], [3.5, 28, 0.4], [3.58, 28.6, -2.5], [-2.2, 21.9, 0.9]].forEach(([a, rr, f]) => { const c = on(a, rr, 0); person(b, c[0], c[1], 0, f, 0.6); });
    return { bounds: { c: [0, 0, -12], r: 112 }, sharp: true, far: 420, sun: [-0.4, 0.46, 0.8], lamp: [0, 0, -46], grey: 0.1, lean: 0, live, cast: 3 };
  };

  /* ---- what moves: the shutters, laid out on the page. While they stand still they are the pieces of the last drawing ---- */
  function live(b, t, S_, p) {
    const q = step(t), dt = V.hold ? 9 : clamp(t - laid, 0, 0.3), P = { ...p, F: S.h / 2 / Math.tan(p.fov / 2), shift: p.shift || [0, 0] }, { cx, cy, a, u } = q, F = P.F, ax = S.w / 2 * (1 + P.shift[0]), ay = S.h / 2 * (1 - P.shift[1]), W = S.w, H = S.h;
    const at = (x, y, z) => { const d = P.eye[2] - z; return [P.eye[0] + (x - ax) / F * d, P.eye[1] - (y - ay) / F * d, z]; }, m1 = P.eye[2] / F;   /* m1: how much a pixel is on the deck */
    const slab = (x0, y0, x1, y1, z, l, m, sd) => { if (y1 <= y0 || x1 <= x0) return; const A = at(x0, y0, z), B = at(x1, y1, z); b.box((A[0] + B[0]) / 2, (A[1] + B[1]) / 2, z - l / 2, B[0] - A[0], A[1] - B[1], l, m, undefined, sd === undefined ? h(Math.round(x0 * 3), m * 7 + Math.round(z * 9)) : sd); };
    const sh = (v) => Math.max(0, 1 - v * v), up = (v) => -q.up * Math.pow(sh(v), 0.84) * (1 + 0.12 * v), lo = (v) => q.lo * Math.pow(sh(v), 1.1) * (1 - 0.14 * v), mid = (v) => cy - 0.04 * a * clamp(v, -1.3, 1.3), shut = (v) => 0.56 * lo(v);
    const cols = (cw, c0, c1, seed, f) => { for (let x = -46, i = 0; x < W + 46; i++) { const w = cw * (c0 + (c1 - c0) * h(i, seed)); f(x, x + w, i, (x + w / 2 - cx) / a); x += w; } }, shaken = jolt > 0.002, shake = (i) => (shaken ? jolt * (h(i, 31 + Math.floor(t * 18)) - 0.5) * 13 * u : 0), thin = clamp(W / 46, 13, 32);
    const upper = (f) => cols(thin, 0.66, 1.34, 3, (x0, x1, i, v) => { if (Math.abs(v) <= 1.1) f(x0, x1, i, v); }), lower = (f) => cols(thin, 0.7, 1.5, 23, (x0, x1, i, v) => { if (Math.abs(v) <= 1.1) f(x0, x1, i, v); }), line = V.gate.line(), plate = line && away < 0.02 ? line : null;
    laid = t; told = how; slides = false; upper((x0, x1, i) => place(0, i, how[0], dt)); lower((x0, x1, i) => place(1, i, how[1], dt));
    b.keep('shutters', [W, H, cx, cy, a, F, ax, ay, ...P.eye.map((v) => v.toFixed(3)), how[0], shaken ? t : 0, away, ...(plate ? [plate.left, plate.top, plate.right, plate.bottom] : []), ...pos[0], ...pos[1]].join(), () => {
      /* the upper lid: pale leaves, a black end to each, and what hangs from it */
      upper((x0, x1, i, v) => {
        const o = pos[0][i], y = mid(v) + lerp(shut(v) + 2, up(v), o) + shake(i), z = 2.5 + (h(i, 5) - 0.5) * 0.9, k = h(i, 7), top = Math.min(y - 20 * u, mid(v) + up(v) - 128 * u), out = Math.abs(v);
        slab(x0 + 0.4, top, x1 - 0.4, y, z, 1.6, k < 0.9 ? 5 : 0); slab(x0 - 0.3, y - (4 + 5 * sh(v)) * u, x1 + 0.3, y + 1, z + 0.55, 2.4, 1);
        if (k > 0.3 && k < 0.7) slab(x0 + (x1 - x0) * 0.22, y - 40 * u, x1 - (x1 - x0) * 0.24, y - (14 + 9 * h(i, 9)) * u, z + 0.25, 0.4, 1);
        for (let j = 0; j < 3; j++) { const g = h(i, 50 + j); if (g < 0.3 || out > 1.02) continue; const x = lerp(x0, x1, 0.16 + 0.34 * j), l = (10 + 34 * g * g) * u * (0.55 + 0.75 * out), A = at(x, y - 2, z + 0.4), B = at(x + v * l * 0.75, y + l, z + 0.9); b.pipe(A, B, (0.75 + 0.8 * h(i, 60 + j)) * m1 * u, 1, 0.4); if (g > 0.86) slab(x + v * l * 0.75 - 2 * u, y + l, x + v * l * 0.75 + 2.4 * u, y + l + 6 * u, z + 1, 0.4, 1); }
      });
      /* the lower one */
      lower((x0, x1, i, v) => {
        const o = pos[1][i], y = mid(v) + lerp(shut(v), lo(v), o) + shake(i + 90), z = 2 + (h(i, 25) - 0.5) * 0.9, k = h(i, 27);
        slab(x0 + 0.4, y, x1 - 0.4, Math.max(y + 20 * u, mid(v) + lo(v) + 110 * u), z, 1.6, k < 0.86 ? 5 : 0); slab(x0 - 0.3, y - 1, x1 + 0.3, y + 3.4 * u, z + 0.5, 2.2, 1);
        if (h(i, 29) > 0.45 && Math.abs(v) < 0.98) { const x = lerp(x0, x1, 0.5), l = (7 + 12 * h(i, 28)) * u; b.pipe(at(x, y + 3 * u, z + 0.5), at(x + v * l * 0.5, y + 3 * u + l, z + 0.6), 0.8 * m1 * u, 1, 0.4); }
      });
      /* the wall itself: what comes down from above, what stands up from below; at the eye the two part, away from it they meet as they can */
      const back = 1 - away, wide = clamp(W / 27, 24, 54), far = 60 + 1.3 * H * away;
      [[-90, cx - a * 1.03], [cx + a * 1.03, W + 90]].forEach(([x0, x1]) => { if (back > 0.02) slab(x0, -60 - far, x1, H + 60 + far, 1.1, 1.4, 1, 0.2); });
      cols(wide, 0.44, 1.56, 11, (x0, x1, i, v) => {
        const out = Math.abs(v), n = h(i, 13) - 0.5, f = Math.pow(sh(v), 0.7), amp = Math.min(0.34 * H, Math.max(0, out - 1) * a * 0.86), w = x1 - x0, pull = far - 60;
        const e1 = (out < 1.03 ? mid(v) + up(v) - (10 + 50 * f) * u + n * 9 * u - 8 * u * (how[0] - 1) : mid(v) + n * 2 * amp - 5) - pull, e2 = (out < 1.03 ? mid(v) + lo(v) + (13 + 27 * f) * u + (h(i, 14) - 0.5) * 9 * u : e1 + pull + 3 + 9 * h(i, 17)) + pull;
        const zu = 5.4 + (h(i, 15) - 0.5) * 2.6, zl = 4.8 + (h(i, 16) - 0.5) * 2.4, k = h(i, 18), g = h(i, 19), near = out < 1.12 ? 0.3 : 0, mu = k < 0.58 + near ? 1 : k < 0.84 + near ? 0 : 7, ml = g < 0.54 + near ? 1 : g < 0.84 ? 0 : 7;
        slab(x0 + 0.5, -70 - pull, x1 - 0.5, e1, zu, 2.4, mu); slab(x0, e1 - 6 * u, x1, e1, zu + 0.4, 3, mu === 1 ? 0 : 1); slab(x0 + 0.5, e2, x1 - 0.5, H + 70 + pull, zl, 2.4, ml); slab(x0, e2, x1, e2 + 5 * u, zl + 0.4, 3, ml === 1 ? 0 : 1);
        for (let j = 0; j < 4; j++) { const A = h(i, 70 + j), B = h(i, 80 + j), y = lerp(-20, e1 - 30 * u, A), l = (24 + 120 * B * B) * (H / 900), m = h(i, 90 + j) < 0.5 ? 1 - Math.min(1, mu) : mu === 1 ? 7 : 1; if (j < 3 && y + l < e1 - 8 * u) slab(x0 + w * (0.06 + 0.3 * B), y, x1 - w * (0.06 + 0.3 * h(i, 85 + j)), y + l, zu + 0.5 + 0.5 * A, 0.9, m); const Y = lerp(e2 + 14 * u, H + 10, A); if (j < 3 && Y + l * 0.7 < H + 30) slab(x0 + w * (0.06 + 0.3 * h(i, 87 + j)), Y, x1 - w * (0.06 + 0.3 * B), Y + l * 0.7, zl + 0.5 + 0.5 * B, 0.9, ml === 1 && B > 0.4 ? 0 : 1); }
        if (h(i, 33) > 0.55) { const x = lerp(x0, x1, 0.2 + 0.6 * h(i, 34)); b.pipe(at(x, -70 - pull, zu + 1.3), at(x, e1 + (out > 1.03 ? 18 * u : -4 * u), zu + 1.3), (1 + 1.6 * h(i, 35)) * m1, 2, h(i, 39)); } if (h(i, 36) > 0.6) { const x = lerp(x0, x1, 0.2 + 0.6 * h(i, 37)); b.pipe(at(x, e2 + 6 * u, zl + 1.2), at(x, H + 70 + pull, zl + 1.2), (0.9 + 1.4 * h(i, 38)) * m1, 2, h(i, 40)); }
      });
      if (back > 0.02) {
        /* two ways across it, and the line that goes on through all of the city */
        [[0.115, 8.6, 9], [0.9, 8.2, 7]].forEach(([y, z, l], i) => { const Y = H * y + (i ? pullOf(1) : -pullOf(1)); slab(-60, Y, W + 60, Y + l * Math.max(0.7, u), z, 2.6, i ? 7 : 0); slab(-60, Y + l * Math.max(0.7, u), W + 60, Y + (l + 3) * Math.max(0.7, u), z - 0.3, 2, 1); });
        const x = W * (S.phone ? 0.062 : 0.128); b.pipe(at(x, -90, 9.4), at(x, H + 90, 9.4), 1.7 * m1, 3, 0.5);
        /* the plate one writes on: the only thing here with nothing on it */
        if (plate) { const y0 = plate.top, y1 = plate.bottom, g = Math.min(26, plate.left - 5), x0 = plate.left - g, x1 = plate.right + g; slab(x0 - 4, y0 - 2, x1 + 4, y1 + 16, 7.6, 1.2, 1, 0.2); slab(x0, y0 + 2, x1, y1 + 12, 8, 0.6, 5, 0.61); [[x0 + 8, y0 + 10], [x1 - 8, y0 + 10], [x0 + 8, y1 + 4], [x1 - 8, y1 + 4]].forEach(([X, Y]) => slab(X - 2, Y - 2, X + 2, Y + 2, 8.2, 0.3, 1)); }
      }
    });
    b.pin();
    /* the lamps on the galleries, and the one at the bottom that is always on */
    for (let i = 0; i < 16; i++) { if (lamps < i + 0.5) break; const l = 1 + Math.floor(i / 2.7), [R0] = FLOORS_[Math.min(5, l - 1)], [R1, z] = FLOORS_[Math.min(6, l)], c = -0.5 + ((i * 0.618 + 0.35) % 1) * (Math.PI + 1), rr = (R0 + R1) / 2; b.box(Math.cos(c) * rr, Math.sin(c) * rr, z + 0.5, 1.9, 1.1, 0.7, 8, [0, 0, Math.sin((c - Math.PI / 2) / 2), Math.cos((c - Math.PI / 2) / 2)], 0.5); }
    b.box(-4, 4.4, -DEEP + 0.6, 2.7, 3.7, 0.5, 8, undefined, 0.5); b.box(-4, 4.4, -DEEP + 0.2, 3.7, 4.7, 0.5, 1, undefined, 0.2);
    /* one of them goes round, and round */
    const c = 1.2 - t * 0.011; person(b, Math.cos(c) * (RIM + 3.6), Math.sin(c) * (RIM + 3.6), 0, c + Math.PI, Math.sin(t * 5.4) > 0 ? 1 : -1);
  }
  const pullOf = () => 1.3 * S.h * away;
  return { pose, busy: () => S.route === 'gate' && (moving || slides) };
})();
