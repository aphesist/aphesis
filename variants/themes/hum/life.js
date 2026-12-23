/* what is alive in the street. Everything here is laid out anew for each drawing, in held poses */
/* a bird: at P, facing along f (flat), size k. up: standing; else it flies, wings at pose w */
function bird(b, P, f, k, sit, w, look) {
  const F = nrm([f[0], 0, f[2]]), X = nrm(crs([0, 1, 0], F)), q0 = axes(X, [0, 1, 0], F), g = on(b, P, q0, k);
  if (sit) {
    g.put('drop', 0, 0.98, 0.02, 0.92, 1.9, 0.86, 20, RX(0.62)).put('ball', 0, 1.72, 0.62, 0.62, 0.6, 0.66, 20, RY(look || 0));
    g.box(Math.sin(look || 0) * 0.4, 1.68, 0.62 + Math.cos(look || 0) * 0.42, 0.12, 0.12, 0.5, 20, RY(look || 0)).box(0, 0.02, -0.92, 0.34, 0.12, 1.3, 20, RX(-0.75)); g.cyl(-0.18, 0.2, 0.16, 0.05, 0.5, 20).cyl(0.18, 0.2, 0.16, 0.05, 0.5, 20);
  } else {
    g.put('drop', 0, 0, 0, 0.76, 2, 0.7, 20, RX(1.45)).put('ball', 0, 0.12, 0.95, 0.52, 0.52, 0.6, 20).box(0, 0.05, -1.25, 0.5, 0.08, 0.9, 20);
    const a = [0.95, 0.3, -0.5, 0.15][w & 3]; [1, -1].forEach((s) => { const Y = nrm([s * Math.cos(a), Math.sin(a), -0.12]), N = nrm(crs([0, 0, 1], Y)), Z = crs(N, Y); g.put('wing', s * 0.2, 0.15, 0.05, 1.7, 3.9, 1, 20, axes(crs(Y, N), Y, N)); void Z; });
  }
}
/* a flock over some wires: each has a perch; they leave when they are frightened and come back when they are not.
   z: how large their way is; late: none of them is there yet */
function Flock(perches, seed, z, late) {
  z = z || 1;
  const r = A.rng(seed), B0 = perches.map((p, i) => ({ p, at: 'sit', t: 0, k: p.k * (0.88 + r() * 0.24), f: r() * 6.283, s: r() * 9, w: i, P: p.P.slice(), v: [0, 0, 0], look: 0 })); let last = -1;
  if (late && !STILL) B0.forEach((o, i) => { o.at = 'away'; o.t = -0.6 - i * 0.55 - r(); });
  const away = (o) => { o.at = 'go'; o.t = 0; const a = r() * 0.9 - 0.45; o.v = [(r() - 0.5) * 26, 16 + r() * 10, -10 - r() * 10].map((v) => v * z); o.d = [Math.sin(a) * 60 + (r() < 0.5 ? -46 : 46), 20 + r() * 16, -30 - r() * 40].map((v) => v * z); };
  return {
    list: B0, scare(fn) { B0.forEach((o) => { if (o.at === 'sit' && fn(o)) away(o); }); },
    draw(b, t, still) {
      const dt = last < 0 ? 0 : clamp(t - last, 0, 0.2); last = t;
      B0.forEach((o) => {
        o.t += dt;
        if (still && o.at !== 'sit') { o.at = 'sit'; o.P = o.p.P.slice(); }
        if (o.at === 'sit') { const z = Math.floor((t + o.s) * 0.7); o.look = (U.hash(z, o.s) - 0.5) * 2.2; const hop = U.hash(Math.floor((t + o.s) * 4), o.s * 3) > 0.985 ? 0.25 : 0; bird(b, [o.p.P[0], o.p.P[1] + hop * o.k, o.p.P[2]], [Math.sin(o.p.a), 0, Math.cos(o.p.a)], o.k, true, 0, o.look); return; }
        if (o.at === 'go') { for (let i = 0; i < 3; i++) { o.v[i] += o.d[i] * dt * 0.9; o.P[i] += o.v[i] * dt; } if (o.t > 2.6) { o.at = 'away'; o.t = -4 - r() * 12; } }
        else if (o.at === 'away') { if (o.t < 0) return; o.at = 'back'; o.t = 0; const s = r() < 0.5 ? -1 : 1; o.from = [o.p.P[0] + s * (70 + r() * 40) * z, o.p.P[1] + (30 + r() * 40) * z, o.p.P[2] - (30 + r() * 60) * z]; o.over = [o.p.P[0] + s * 14 * z, o.p.P[1] + 10 * z, o.p.P[2] - 8 * z]; }
        if (o.at === 'back') { const u = clamp(o.t / 2.6), e = 1 - (1 - u) * (1 - u), P = [0, 1, 2].map((i) => (1 - e) * (1 - e) * o.from[i] + 2 * e * (1 - e) * o.over[i] + e * e * o.p.P[i]); o.v = P.map((v, i) => (v - o.P[i]) / Math.max(dt, 0.02)); o.P = P; if (u >= 1) { o.at = 'sit'; o.P = o.p.P.slice(); return; } }
        bird(b, o.P, Math.hypot(o.v[0], o.v[2]) > z ? o.v : [0, 0, 1], o.k, false, Math.floor(t * (o.at === 'go' && o.t < 0.9 ? 14 : 9)) + o.w);
      });
    },
  };
}
/* a place along points, 0..1 by length */
function along(l) { const L = [0]; for (let i = 1; i < l.length; i++) L.push(L[i - 1] + Math.hypot(...sub3(l[i], l[i - 1]))); const T = L[L.length - 1]; return { len: T, at(t) { const s = clamp(t) * T; let i = 1; while (i < l.length - 1 && L[i] < s) i++; return mix3(l[i - 1], l[i], (s - L[i - 1]) / (L[i] - L[i - 1] || 1)); } }; }
/* an aerial on a roof: everybody here listens */
function aerial(b, E, o, h, k, a, px) { const d = Math.max(4, dot3(sub3(o, E.p.eye), E.F)), r = Math.max(0.06, E.u(d) * (px || 0.9) / 2), dir = [Math.cos(a), 0, Math.sin(a)], cr = [-dir[2], 0, dir[0]], top = [o[0], o[1] + h, o[2]]; b.pipe(o, top, r, 2); const y = [0, -h * 0.06, 0]; b.pipe(add3(add3(top, y), dir, -k), add3(add3(top, y), dir, k), r, 2); for (let i = 0; i < 6; i++) { const c = add3(add3(top, y), dir, k * (i / 2.5 - 1)), w = k * (0.75 - i * 0.07); b.pipe(add3(c, cr, -w), add3(c, cr, w), r * 0.8, 2); } b.pipe(add3(top, [0, -h * 0.3, 0]), add3(top, [cr[0] * k * 0.5, -h * 0.3, cr[2] * k * 0.5]), r, 2); }
