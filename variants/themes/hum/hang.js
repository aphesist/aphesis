/* what hangs in front of the drawn wires: a few of them are real cable, and there is something real at the end of all of them */

/* one wire of a way (see WIRES in print.js), as places of the page. v says which: the height it has in the middle, 0..1;
   the angle it leaves a fan at; how far across the page a lead comes down */
function strand(S, f, v, n, end) {
  const w = S.w, h = S.h, ph = h > w, [k, , a, b, , sag] = f, out = []; n = n || 44;
  if (k === 0) { const m = ph ? 30 : 64, B = h / (ph ? 8 : 6), y0 = v * h - sag, c = Math.round(y0 / B) * B; for (let i = 0; i <= n; i++) { const t = i / n * 2 - 1, x = w / 2 + t * (w / 2 - m); out.push([x, c + (y0 - c) * (1 - 0.96 * Math.pow(Math.abs(t), 6)) + sag * (1 - t * t) + a * (x - w / 2)]); } }
  else if (k === 4) { const m = ph ? 12 : 30, y0 = v * h - (a + b) / 2 - sag; for (let i = 0; i <= n; i++) { const t = i / n, g = Math.pow(4 * t * (1 - t), 0.8); out.push([m + t * (w - 2 * m), lerp(a, b, t) + sag * g + y0 * (y0 < 0 ? 1 : g)]); } }
  else if (k === 1) { const R1 = Math.hypot(w, h); for (let i = 0; i <= n; i++) { const r = 62 + R1 * Math.pow(i / n, 1.3), x = a + Math.cos(v) * r; out.push([x, b + Math.sin(v) * r + sag * 1e-5 * (x - a) * (x - a) * 1440 / w]); if (x < -80 || x > w + 80 || out[i][1] > h + 80 || out[i][1] < -80) break; } }
  else { const at = (x, y) => sag * 0.5 * Math.sin(y / 210 + x / 260) + sag * 0.3 * Math.sin(y / 71 + x / 37), X0 = v * w + at(v * w, 0); let x = v * w; for (let i = 0; i <= n; i++) { const y = -20 + (h * (end || 1.05) + 20) * i / n; for (let j = 0; j < 4; j++) x = X0 - at(x, y); out.push([x, y]); } }
  return out;
}

/* porcelain seen from below, where a fan leaves it: ring in ring, and the pin in the middle */
function bell(b, E, x, y, r, d, tx, ty) {
  const k = E.u(d), g = on(b, E.at(x, y, d), b.turn(RX(-Math.PI / 2 + (ty || 0)), RZ(tx || 0)));
  g.put('skirt', 0, 0, 0, r * 2.06 * k, r * 0.8 * k, r * 2.06 * k, 6).put('skirt', 0, -r * 0.3 * k, 0, r * 1.3 * k, r * 0.6 * k, r * 1.3 * k, 6).cyl(0, -r * 0.42 * k, 0, r * 0.3 * k, r * 0.5 * k, 0).cyl(0, -r * 0.62 * k, 0, r * 0.2 * k, r * 0.2 * k, 1).put('ball', 0, -r * 0.74 * k, 0, r * 0.24 * k, r * 0.2 * k, r * 0.24 * k, 3);
}
/* a string of discs lying in the line of its wires: from the page's side (s: -1 left, 1 right) to the clamp */
function strung3(b, E, y, s, S, d, off, r, n) {
  const k = E.u(d), m = (S.h > S.w ? 30 : 64) - off, x0 = s < 0 ? 0 : S.w, X = (v) => x0 - s * v, at = (v, dy) => E.at(X(v), y + (dy || 0), d), R = r * k, q = RZ(s < 0 ? -Math.PI / 2 : Math.PI / 2), a = (m - 12) / n;
  b.pipe(at(-40), at(m), 2.6 * k, 1);
  for (let i = 0; i < n; i++) { const c = at((i + 0.5) * a - 4); b.put('skirt', ...c, R * 2, a * 1.25 * k, R * 2, 6, q); b.pipe(at((i + 0.5) * a - 4 - a * 0.52), at((i + 0.5) * a - 4 - a * 0.2), r * 0.36 * k, 0); }
  b.pipe(at(m - 9), at(m + 5), 5.4 * k, 0); b.pipe(at(m + 3), at(m + 15, 0.6), 4 * k, 2); b.box(...at(m - 2, -6), 5 * k, 7 * k, 5 * k, 1);
}
/* one of two, from which a whole curtain hangs: porcelain standing on a bracket at the side of the page */
function post(b, E, y, s, S, d, off, r) {
  const k = E.u(d), m = S.h > S.w ? 12 : 30, x = (s < 0 ? m : S.w - m) + s * off, h = r * 2.35, g = on(b, E.at(x, y + h * 0.93, d), RZ(-s * 0.03), k);
  g.put('pin', 0, h * 0.57, 0, r * 1.36, h * 0.9, r * 1.36, 6).cyl(0, -r * 0.05, 0, r * 0.2, r * 0.7, 1).box(s * r * 0.8, -r * 0.34, 0, r * 3, r * 0.3, r * 0.5, 1).box(0, -r * 0.12, 0, r * 0.62, r * 0.16, r * 0.6, 0).cyl(0, -r * 0.6, 0, r * 0.13, r * 0.34, 0);
  for (let i = 0; i < 5; i++) b.pipe(E.at(x - r * 0.4, y - 5 + i * 3.4, d - r * 0.32 * k), E.at(x + r * 0.4, y - 5.6 + i * 3.4, d - r * 0.32 * k), 1.9 * k, i === 2 ? 3 : 2);
}
/* a plug at the end of a lead, where nobody has put it in */
function plug(b, E, x, y, d, r, red) { const k = E.u(d) * r, g = on(b, E.at(x, y, d), RZ(0.05)); g.cyl(0, 0.6 * k, 0, 0.5 * k, 1.4 * k, 2).cyl(0, -1.1 * k, 0, k, 2.4 * k, red ? 3 : 1).cyl(0, -0.2 * k, 0, 1.12 * k, 0.4 * k, red ? 3 : 1).cyl(0, -1.7 * k, 0, 1.12 * k, 0.4 * k, red ? 3 : 1).cyl(0, -2.9 * k, 0, 0.44 * k, 1.5 * k, 0).cyl(0, -3.75 * k, 0, 0.3 * k, 0.5 * k, 0).put('ball', 0, -4.1 * k, 0, 0.62 * k, 0.8 * k, 0.62 * k, 0); }

/* what each chamber has of these. ends: bell, rows or post; fat: [which wire, px, [splices], [birds: where, which way]] */
const HUNG = {
  ouroboros: { ends: 'bell', fat: [[2.86, 7, [0.3], [[0.33, 1], [0.385, 1.4]]], [0.19, 5, [0.36], []]] },
  hands: { ends: 'rows', fat: [[0.2, 7, [0.3, 0.71], [[0.44, 1.1], [0.47, -1.2]]], [0.86, 5, [0.55], [[0.72, -1]]]], live: 0.505 },
  scholar: { ends: 'post', fat: [[0.19, 8, [0.25, 0.7], [[0.43, 1.2], [0.462, 0.9], [0.55, -1]]]] },
  tablet: { ends: 'rows', fat: [[0.12, 7, [0.72], [[0.8, 1.1], [0.835, 0.9], [0.17, -1]]], [0.94, 5, [0.3], []]] },
  fortune: { ends: 'bell', fat: [[3.02, 6, [0.42], [[0.4, 1], [0.44, 1.5]]], [-0.12, 5, [0.5], [[0.5, -1.2]]]] },
  veil: { ends: 'leads', fat: [] },
  alchemist: { ends: 'post', night: 'bell', fat: [[0.2, 7, [0.3], [[0.2, 1], [0.235, 1.3], [0.83, -1]]]] },
  sky: { ends: 'rows', fat: [[0.36, 7, [0.2], [[0.1, 1.2], [0.135, 1], [0.21, -1.1]]], [0.02, 5, [0.6], []]] },
  ending: { ends: 'rows', fat: [[0.33, 7, [0.24, 0.8], [[0.2, 1], [0.24, 1.2], [0.3, -1], [0.47, 1.1], [0.62, -1.2], [0.655, -0.8]]], [0.52, 5, [0.4], [[0.35, 1], [0.7, -1], [0.735, 1.2]]], [0.7, 6, [0.66], [[0.16, 1], [0.5, 1.1], [0.54, -1]]]] },
};
/* all of it, laid anew for each drawing. The camera leans with the pointer and the drawn wires do not: so these are placed by
   where the camera is now */
function Chambers(b) {
  let key = '', flock = null, seats = []; const D0 = 10;
  return function (g, t, S, p) {
    const c = Line.now(); if (!c || !HUNG[c.key] || c.in < 0.24) { key = ''; flock = null; return; }
    const E = Eye(b, { eye: p.eye, look: p.look, fov: p.fov, roll: 0 }, S.w, S.h), H = HUNG[c.key], dk = S.night > 0.42, ends = (dk && H.night) || H.ends, f = c.f, ph = S.phone, z = ph ? 0.66 : 1, come = STILL ? 0 : 1 - clamp((c.in - 0.24) / 0.2), k = E.u(D0), P = (l) => l.map(([x, y]) => E.at(x, y, D0)), l = c.loud * 3;
    const list = ends !== H.ends ? [] : H.fat, fat = list.map(([v, px, sp]) => { const q = strand(S, f, v).map(([x, y], i) => [x, y + l * Math.sin(i * 0.7) * Math.sin(t * 34 + v * 50)]), w = P(q); cable(g, w, px * z * k / 2); sp.forEach((s) => splice(g, w, s, px * z * k * 0.82, 34 * z * k)); return w; });
    const sit = (i, s, px) => { const q = along(fat[i]).at(s); return [q[0], q[1] + px * z * k * 0.42, q[2]]; };
    if (key !== c.key + ends) { key = c.key + ends; seats = []; list.forEach(([, px, , bs], i) => bs.forEach(([s, a]) => seats.push({ i, s, px, a, k: 0.215 * z, P: sit(i, s, px) }))); flock = Flock(seats, 21, 0.3, true); } else seats.forEach((o) => { o.P = sit(o.i, o.s, o.px); });
    if (ends === 'bell') bell(g, E, f[2], f[3], (ph ? 62 : 64) * (1 - come * 0.6), D0, 0.16, 0.2);
    if (ends === 'rows') { const B = S.h / (ph ? 8 : 6), sl = f[2] * S.w / 2; for (let i = -1; i <= (ph ? 9 : 7); i++) [-1, 1].forEach((s) => { const y = i * B + s * sl; if (y < -30 || y > S.h + 30 || (s < 0 && (y < 92 || (y > S.h - 92 && y < S.h - 8)))) return; strung3(g, E, y, s, S, D0, come * 90, ph ? 13 : 23, ph ? 2 : 3); }); }
    if (ends === 'post') { post(g, E, f[2], -1, S, D0, come * 140, ph ? 40 : 62); post(g, E, f[3], 1, S, D0, come * 140, ph ? 40 : 62); }
    if (ends === 'leads') { const y = (ph ? 5 : 8) - come * 40, x0 = ph ? 64 : 92; g.pipe(E.at(x0, y, D0), E.at(S.w + 20, y, D0), (ph ? 5 : 8) * k, 1).pipe(E.at(x0 - 4, y, D0), E.at(x0 + 5, y, D0), (ph ? 7 : 11) * k, 0); const n = ph ? 8 : 18; for (let i = 0; i < n; i++) g.put('pin', ...E.at(x0 + (i + 0.5) / n * (S.w - x0), y + 14 * z, D0), 20 * z * k, 27 * z * k, 20 * z * k, 6, RX(Math.PI));
      (ph ? [[0.07, 0.62, 0], [0.93, 0.72, 1]] : [[0.085, 0.6, 0], [0.132, 0.78, 1], [0.178, 0.42, 0], [0.842, 0.56, 1], [0.9, 0.8, 0], [0.955, 0.46, 0]]).forEach(([v, e, red], i) => { const q = strand(S, f, v, 30, e * (1 - come * 0.6)), o = l * Math.sin(t * 30 + i), sw = 3 * Math.sin(t * 0.8 + i * 2); q.forEach((r, j) => { r[0] += o + sw * (j / 30) * (j / 30); }); cable(g, P(q), 5.4 * z * k / 2); const u = q[q.length - 1]; plug(g, E, u[0], u[1], D0, 7.4 * z, red); }); }
    /* between two fingers there is a current */
    if (H.live && c.in > 0.95) { const q = strand(S, f, H.live, 60), a = 0.442, e = 0.556; if (U.hash(Math.floor(t * 9), 3) < 0.4 + (S.gesture || 0) * 0.6) { const w = q.filter(([x]) => x > S.w * a && x < S.w * e).map(([x, y], i) => E.at(x, y + (U.hash(i, Math.floor(t * 9)) - 0.5) * (5 + 22 * (S.gesture || 0)), D0)); for (let i = 1; i < w.length; i++) g.pipe(w[i - 1], w[i], 1.5 * z * k, 8); } }
    /* by night there is a spark now and then, where one of them touches another */
    if (dk && !STILL) for (let i = 0; i < 3; i++) { const n = Math.floor(t * 1.7 + i * 0.37), r = A.rng(n * 9 + i), L = fat.length ? fat[Math.floor(r() * fat.length)] : null; if (r() > 0.42 || Math.floor(t * 9) % 5 > 1) continue; const q = L ? E.see(along(L).at(0.12 + r() * 0.76)) : [r() * S.w, r() * S.h], m = 3 + Math.floor(r() * 3); for (let j = 0; j < m; j++) { const a = r() * 6.283, l1 = (5 + r() * r() * 26) * z; g.pipe(E.at(q[0], q[1], D0 - 0.2), E.at(q[0] + Math.cos(a) * l1, q[1] + Math.sin(a) * l1, D0 - 0.2), 0.9 * k, 8); } }
    if (flock) { const vx = S.ptr.x - (flock.x || 0), vy = S.ptr.y - (flock.y || 0); flock.x = S.ptr.x; flock.y = S.ptr.y; if (!STILL && S.ptr.seen && Math.hypot(vx, vy) > 3) flock.scare((o) => { const q = E.see(o.P); return Math.hypot(q[0] - S.ptr.x, q[1] - S.ptr.y) < 80; }); if (!STILL && c.loud > 0.45) flock.scare((o) => U.hash(Math.floor(t * 9), o.s) > 0.985); flock.draw(g, t, STILL); }
  };
}
