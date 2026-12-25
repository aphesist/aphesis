/* what hangs in front of the drawn wires: a few of them are real cable, and there is something real at the end of all of them */

/* one wire of a way (see WAYS in wires.js), as places of the page. v says which: the height it has in the middle, 0..1;
   the angle it leaves a fan at; how far across the page a lead comes down */
function strand(S, f, v, n, end) {
  const w = S.w, h = S.h, ph = h > w, [k, , a, b, , sag] = f, out = []; n = n || 44;
  if (k === 0) { const m = ph ? 30 : 64, B = sheaf(f, S), y0 = v * h - sag, c = Math.round(y0 / B) * B; for (let i = 0; i <= n; i++) { const t = i / n * 2 - 1, x = w / 2 + t * (w / 2 - m); out.push([x, c + (y0 - c) * (1 - 0.96 * Math.pow(Math.abs(t), 6)) + sag * (1 - t * t) + a * (x - w / 2)]); } }
  else if (k === 4) { const m = ph ? 12 : 30, y0 = v * h - (a + b) / 2 - sag; for (let i = 0; i <= n; i++) { const t = i / n, g = Math.pow(4 * t * (1 - t), 0.8); out.push([m + t * (w - 2 * m), lerp(a, b, t) + sag * g + y0 * (y0 < 0 ? 1 : g)]); } }
  else if (k === 1) {   /* (the middle may lie beyond the page: then it begins where it comes in) */
    const R1 = Math.hypot(w, h); let here = false; for (let i = 0; i <= n; i++) { const r = hub(S) + 2 + R1 * Math.pow(i / n, 1.3), x = a + Math.cos(v) * r, y = b + Math.sin(v) * r + sag * 1e-5 * (x - a) * (x - a) * 1440 / w, off = x < -80 || x > w + 80 || y > h + 80 || y < -80; if (off && !here) { out[0] = [x, y]; continue; } out.push([x, y]); if (off) break; here = true; }
  }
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

/* The serpent over her head: insulators on a string, red between black and white as a coral snake is. It creeps along a hoop of iron round the
   porcelain that the wires leave; the hoop is the painter's halo (in pixels of his picture), and the studs on it are the places where it has not
   been yet. Come round, it bites its own tail, and the circuit is closed */
const HOOP = { x: 227, y: 43, rx: 184, ry: 33, tilt: -0.04, from: 1.948, open: 1.885, shut: 6.223 }, BANDS = [3, 3, 3, 3, 1, 6, 1];
function Serpent() {
  let tail = HOOP.from, last = -1, bite = 0, lean = 0, beat = 0; const c = Math.cos(HOOP.tilt), s = Math.sin(HOOP.tilt);
  return (g, E, S, t, q, D0, come) => {
    const im = q.img, k = q.box.w / (im.naturalWidth || im.width), p = S.gesture || 0, dt = last < 0 ? 0 : clamp(t - last, 0, 0.3), u = E.u(D0), R = Math.max(6.6, 7.4 * k); last = t;
    /* it stirs while nothing is done, and strains forward when the unseen hand shows how */
    lean += ((S.ghost && S.ghost.down ? 1 : 0) - lean) * Math.min(1, dt * 3); beat += dt * (1.2 + 2.2 * lean); bite = clamp(bite + (p >= 1 ? dt * 1.6 : -dt * 3)); if (p < 1) tail += dt * 0.03;
    const head = tail + (HOOP.open + (HOOP.shut - HOOP.open) * p + (0.05 + 0.08 * lean) * Math.sin(beat) * (1 - p)) * (1 - come), step = R * 0.84 / (HOOP.rx * k);
    const P = (a, up) => { const x = HOOP.rx * Math.cos(a), y = HOOP.ry * Math.sin(a); return E.at(q.box.x + (HOOP.x + x * c - y * s) * k, q.box.y + (HOOP.y + x * s + y * c) * k - (up || 0), D0 * (1 - 0.2 * Math.sin(a))); };
    const wave = (a) => R * 0.34 * Math.sin((a - head) * 11 + beat * 0.7) * U.smooth(0, 0.35, head - a), look = (a, w) => { const T = nrm(sub3(P(a + 0.012, w(a + 0.012)), P(a - 0.012, w(a - 0.012)))), X = nrm(crs(T, E.Up)); return axes(X, T, crs(X, T)); };
    /* (the hoop is laid round while all of it comes, the studs with it, and the head grows out of it) */
    if (come >= 1) return; const laid = 6.2832 * (1 - come);
    for (let i = 0, n = 72; i / n * 6.2832 < laid - 0.001; i++) g.pipe(P(i / n * 6.2832), P((i + 1) / n * 6.2832), 1.5 * u, 1);
    for (let i = 0; i < 30; i++) { const a = tail + i / 30 * 6.2832; if (a > head + 0.24 && a < tail + 6.1 && a % 6.2832 < laid) g.put('ball', ...P(a), R * 0.56 * u, R * 0.56 * u, R * 0.56 * u, 1); }
    for (let i = 0, a = head - step * 0.4; a > tail; i++, a -= step) { const r = R * (0.26 + 0.74 * U.smooth(0, 0.85, a - tail)) * (1 - 0.2 * U.smooth(3, 0, i)), l = Math.hypot(...sub3(P(a + step / 2), P(a - step / 2))) * 1.36; g.put('rib', ...P(a, wave(a)), 2 * r * u, l, 2 * r * u, BANDS[i % BANDS.length], look(a, wave), U.hash(i, 5)); }
    /* the head: two jaws, what is red between them, eyes, teeth, and a tongue that is put out now and then */
    const wide = (1 - bite) * (0.46 + 0.1 * Math.sin(beat * 1.7) + 0.24 * U.smooth(0.8, 1, p)) + 0.05, h = on(g, P(head), look(head, () => 0), R * u * Math.min(1, 4 - 4 * come)), a = h.on(0, 0.1, 0.12, RX(wide * 0.55)), b = h.on(0, 0.1, -0.12, RX(-wide * 0.6)), out = Math.max(0, Math.sin(beat * 2.3)) * (1 - bite);
    { const m = S.night > 0.42 ? 6 : 1; a.put('snout', 0, 2.05, 0.26, 3, 4.5, 1.55, m, null, 0.6); b.put('snout', 0, 1.9, -0.16, 2.6, 4, 0.9, m, null, 0.6); } h.put('snout', 0, 1.8, 0, 2.1, 3.3, 0.5, 3);
    [-1, 1].forEach((e) => { a.put('ball', e * 1.02, 2.5, 0.62, 0.86, 0.95, 0.8, 0).put('ball', e * 1.32, 2.62, 0.7, 0.42, 0.5, 0.42, 1).pipe([e * 0.55, 3.75, 0.1], [e * 0.5, 3.62, -0.86], 0.12, 6); });
    if (out > 0.15) { const l = 4 + 2.2 * out; h.pipe([0, 2.6, 0], [0, l, 0.05], 0.1, 3); [-1, 1].forEach((e) => h.pipe([0, l, 0.05], [e * 0.45, l + 0.75, 0.2], 0.08, 3)); }
    if (bite > 0.1) for (let i = 0; i < 9; i++) { const a = U.hash(i, Math.floor(t * 9)) * 6.283, l = R * (1.6 + 4 * U.hash(i + 9, Math.floor(t * 9)) ** 2), o = E.see(P(head + 0.13)); g.pipe(E.at(o[0], o[1], o[2] - 0.4), E.at(o[0] + Math.cos(a) * l, o[1] + Math.sin(a) * l, o[2] - 0.4), 1.1 * u, 8); }
  };
}

/* a thing that belongs to a picture goes when the picture goes */
const leaving = (q, come) => (q.going < 0 ? Math.max(come, 1 - q.k) : come);
/* Two of the chambers ask for blows, and what is struck there is a thing of this street, where the painter has it (at: in his picture; n: how many blows).
   The tablet is a board that hangs in its leads: what is written on it takes fire at every blow, a row at a time, and a lamp winks before the row
   that is next. The flask is a lamp in a cage: it jumps alight when it is struck, and the longer the more often it does not go out again */
const STRUCK = { tablet: { at: [0.71, 0.527, 0.954, 0.71], n: 6 }, alchemist: { at: [0.692, 0.565, 0.033], tall: [0.704, 0.645, 0.056], n: 7 } };
function Struck() {
  let key = '', n = 0, hit = -9;
  return (g, E, S, t, c, D0, come) => {
    const w = STRUCK[c.key], all = w ? V.pictures.filter((o) => o.kind === 'chamber') : [], q = all.find((o) => !(o.going < 0)) || all[0]; if (!q) { key = ''; return; } come = leaving(q, come);
    const p = S.gesture || 0, m = Math.ceil(p * w.n - 0.03); if (key !== c.key) { key = c.key; n = m; hit = -9; } if (m > n) hit = t; n = m;
    const h = t - hit, jog = h < 0.8 && !STILL ? Math.exp(-h * 4) * Math.sin(h * 41 + 0.9) : 0, hand = S.ghost && S.ghost.down, k = E.u(D0), B = q.box, T9 = Math.floor(t * 9);
    const sparks = (x, y, r, l, m) => { for (let i = 0; i < m; i++) { const a = U.hash(i, T9) * 6.283, b = l * (0.35 + U.hash(i + 31, T9)); g.pipe(E.at(x + Math.cos(a) * r, y + Math.sin(a) * r, D0 - 0.5), E.at(x + Math.cos(a) * (r + b), y + Math.sin(a) * (r + b), D0 - 0.5), 1.1 * k, 8); } };
    if (c.key === 'tablet') {
      const [x0, y0, x1, y1] = w.at, W = B.w * (x1 - x0), H = B.h * (y1 - y0), X = B.x + B.w * x0 + jog * 5, Y = B.y + B.h * y0 + jog * 3 - come * (B.y + B.h), P = (x, y, d) => E.at(X + x, Y + y, D0 - (d || 0) * k), o = clamp(W / 26, 5, 11), T = o * 1.5, row = (H - o * 1.5) / w.n, due = Math.min(w.n, Math.floor(p * w.n + 0.02));
      [0.13, 0.87].forEach((v, i) => { cable(g, E.path([[X + W * v, Y - o * 0.4, D0], [X + W * v + (i ? 5 : -4), Y * 0.5, D0], [X + W * v + (i ? 26 : -20), -40, D0]], 9), 2.3 * k, 2); g.cyl(...P(W * v, -o * 0.9), o * 0.42 * k, o * 1.7 * k, 0); });
      g.box(...P(W / 2, H / 2), W * k, H * k, T * k, 23); [0, 1].forEach((e) => { g.box(...P(W / 2, e * H), (W + o) * k, o * k, (T + o * 0.7) * k, 1).box(...P(e * W, H / 2), o * k, (H + o) * k, (T + o * 0.7) * k, 1); [0, 1].forEach((f) => g.put('ball', ...P(e * W, f * H, T / 2 + o * 0.4), o * 0.5 * k, o * 0.5 * k, o * 0.4 * k, 0)); });
      const r = A.rng(1488), a = o * 2.3, L = W - a - o * 1.5;
      for (let i = 0; i < w.n; i++) {
        const y = o * 0.75 + (i + 0.5) * row, f = clamp(p * w.n - i) * L; let x = 0; while (x < L - 4) { const l = Math.min(L - x, row * (0.32 + r() * r() * 1.7)); if (l > 3) g.box(...P(a + x + l / 2, y, T / 2 + 1), l * k, row * 0.46 * k, 3 * k, x + l * 0.5 < f ? 8 : 1); x += l + row * (r() < 0.24 ? 0.62 : 0.2); }
        const on = i < due || (i === due && (STILL || hand || (t * 0.8) % 1 < 0.55)); g.put('ball', ...P(o * 1.45, y, T / 2 + 1), row * 0.42 * k, row * 0.42 * k, row * 0.3 * k, on ? 8 : 1);
      }
      if (h < 0.34) sparks(X + a + L * clamp(p * w.n - (due - 1)), Y + (Math.max(0, m - 1) + 0.5) * row, 2, 40, 11); return;
    }
    const [u, v, z] = (B.h > B.w * 0.8 && w.tall) || w.at, R = B.w * z, x = B.x + B.w * u + jog * 4, y = lerp(B.y + B.h * v - Math.abs(jog) * 3, S.h + R * 2, come * come), P = (a, b, d) => E.at(x + a * R, y + b * R, D0 - (d || 0) * R * k), wait = (t / 3.4) % 1;
    const on = STILL ? p > 0 : p > 0.985 || hand || (h < 0.9 + 2.4 * p ? h < 0.17 || h > 0.3 : U.hash(Math.floor(t * 5), 7) < p * 0.85 || wait < 0.034 || (wait > 0.07 && wait < 0.13)), fierce = clamp(1.1 - h) + p;
    g.put('ball', ...P(0, 0), 2 * R * k, 2 * R * k, 2 * R * k, on ? 8 : 36);
    const cage = 1.2, wire = Math.max(1.1, R * 0.05) * k, C = (a, b) => P(cage * Math.cos(a) * Math.sin(b), -cage * Math.cos(b), cage * Math.sin(a) * Math.sin(b)); for (let i = 0; i < 5; i++) for (let j = 0; j < 9; j++) g.pipe(C(i / 5 * Math.PI + 0.3, j / 9 * 2.75), C(i / 5 * Math.PI + 0.3, (j + 1) / 9 * 2.75), wire, 1), g.pipe(C(i / 5 * Math.PI + 0.3 + Math.PI, j / 9 * 2.75), C(i / 5 * Math.PI + 0.3 + Math.PI, (j + 1) / 9 * 2.75), wire, 1);
    [1.05, 1.9].forEach((b) => { for (let j = 0; j < 20; j++) g.pipe(C(j / 20 * 6.2832, b), C((j + 1) / 20 * 6.2832, b), wire, 1); }); g.put('ball', ...P(0, -cage), R * 0.24 * k, R * 0.2 * k, R * 0.24 * k, 1);
    g.cyl(...P(0, 1.24), R * 0.52 * k, R * 0.2 * k, 0).cyl(...P(0, 1.62), R * 0.4 * k, R * 0.7 * k, 1).cyl(...P(0, 2.04), R * 0.27 * k, R * 0.3 * k, 0); cable(g, E.path([[x, y + R * 2.1, D0], [x - R * 0.2, y + R * 4.6, D0], [x - R * 1.9, y + R * 9, D0], [x - R * 2.4, S.h + 60, D0]], 9), 2.6 * k, 2);
    if (on) for (let i = 0; i < 16; i++) { const a = (i + 0.5 * U.hash(i, T9)) / 16 * 6.283; if (Math.abs(a - Math.PI / 2) < 0.42) continue; const l = R * (0.2 + (0.35 + 0.75 * U.hash(i + 40, T9)) * (0.5 + fierce)); g.pipe(P(Math.cos(a) * 1.5, Math.sin(a) * 1.5), P(Math.cos(a) * (1.5 + l / R), Math.sin(a) * (1.5 + l / R)), (0.9 + 0.5 * (i % 2)) * k, 8); }
    if (h < 0.3) sparks(x, y, R * 1.3, R * 4, 9);
  };
}

/* what each chamber has of these. ends: bell, rows, post, leads, or a lamp (that is what is struck); slim: on a narrow page; fat: [which wire, px, [splices], [birds: where, which way]] */
const HUNG = {
  ouroboros: { ends: 'bell', fat: [[2.86, 7, [0.3], [[0.33, 1], [0.385, 1.4]]], [0.19, 5, [0.36], []]] },
  hands: { ends: 'rows', fat: [[0.2, 7, [0.3, 0.71], [[0.44, 1.1], [0.47, -1.2]]], [0.86, 5, [0.55], [[0.72, -1]]]], live: 0.505 },
  scholar: { ends: 'post', fat: [[0.19, 8, [0.25, 0.7], [[0.43, 1.2], [0.462, 0.9], [0.55, -1]]]], slim: { ends: '', fat: [[2.2, 7, [0.24], []], [0.93, 5, [0.2], []]] } },
  tablet: { ends: 'rows', fat: [[0.12, 7, [0.72], [[0.8, 1.1], [0.835, 0.9], [0.17, -1]]], [0.94, 5, [0.3], []]] },
  fortune: { ends: 'bell', fat: [[3.02, 6, [0.42], [[0.4, 1], [0.44, 1.5]]], [-0.12, 5, [0.5], [[0.5, -1.2]]]] },
  veil: { ends: 'leads', fat: [] },
  alchemist: { ends: 'lamp', fat: [[-2.98, 7, [0.4], [[0.44, 1], [0.475, 1.4]]], [-0.2, 5, [0.5], [[0.42, -1.1]]]] },
  sky: { ends: 'rows', fat: [[0.36, 7, [0.2], [[0.1, 1.2], [0.135, 1], [0.21, -1.1]]], [0.02, 5, [0.6], []]] },
  ending: { ends: 'rows', fat: [[0.33, 7, [0.24, 0.8], [[0.2, 1], [0.24, 1.2], [0.3, -1], [0.47, 1.1], [0.62, -1.2], [0.655, -0.8]]], [0.52, 5, [0.4], [[0.35, 1], [0.7, -1], [0.735, 1.2]]], [0.7, 6, [0.66], [[0.16, 1], [0.5, 1.1], [0.54, -1]]]] },
};
/* all of it, laid anew for each drawing. The camera leans with the pointer and the drawn wires do not: so these are placed by
   where the camera is now */
function Chambers() {
  let key = '', flock = null, seats = []; const D0 = 10, serpent = Serpent(), struck = Struck();
  return function (g, t, S, p) {
    const c = Line.now(); if (!c || !HUNG[c.key] || c.in < 0.24) { key = ''; flock = null; return; }
    const E = Eye({ eye: p.eye, look: p.look, fov: p.fov, roll: 0 }, S.w, S.h), ph = S.phone, H = (ph && HUNG[c.key].slim) || HUNG[c.key], dk = S.night > 0.42, ends = H.ends, f = c.f, z = ph ? 0.66 : 1, come = STILL ? 0 : 1 - clamp((c.in - 0.24) / 0.2), k = E.u(D0), P = (l) => l.map(([x, y]) => E.at(x, y, D0)), l = c.loud * 3;
    /* the leads are shot across from where they begin, and drawn back the same way: `out` is as much of one as is there */
    const far = 1 - come, out = (w) => { const m = far * (w.length - 1), i = Math.floor(m); return i >= w.length - 1 ? w : [...w.slice(0, i + 1), mix3(w[i], w[i + 1], m - i)]; };
    const list = H.fat, fat = list.map(([v, px, sp]) => { const q = strand(S, f, v).map(([x, y], i) => [x, y + l * Math.sin(i * 0.7) * Math.sin(t * 34 + v * 50)]), w = P(q); if (far > 0) cable(g, out(w), px * z * k / 2); sp.forEach((s) => { if (s <= far) splice(g, w, s, px * z * k * 0.82, 34 * z * k); }); return w; });
    const sit = (i, s, px) => { const q = along(fat[i]).at(s); return [q[0], q[1] + px * z * k * 0.42, q[2]]; };
    if (key !== c.key) { key = c.key; seats = []; list.forEach(([, px, , bs], i) => bs.forEach(([s, a]) => seats.push({ i, s, px, a, k: 0.215 * z, P: sit(i, s, px) }))); flock = Flock(seats, 21, 0.3, true); } else seats.forEach((o) => { o.P = sit(o.i, o.s, o.px); });
    if (ends === 'bell' && far > 0) bell(g, E, f[2], f[3], (hub(S) + 4) * far, D0, 0.16, 0.2);
    { const q = c.key === 'ouroboros' && V.pictures.find((o) => o.ring); if (q) serpent(g, E, S, t, q, D0, leaving(q, come)); } struck(g, E, S, t, c, D0, come);
    if (ends === 'rows') { const B = sheaf(f, S), sl = f[2] * S.w / 2; for (let i = -1; i <= Math.round(S.h / B) + 1; i++) [-1, 1].forEach((s) => { const y = i * B + s * sl; if (y < -30 || y > S.h + 30 || (s < 0 && (y < 92 || (y > S.h - 92 && y < S.h - 8)))) return; strung3(g, E, y, s, S, D0, come * 90, ph ? 13 : 23, ph ? 2 : 3); }); }
    if (ends === 'post') { post(g, E, f[2], -1, S, D0, come * 140, ph ? 40 : 62); post(g, E, f[3], 1, S, D0, come * 140, ph ? 40 : 62); }
    if (ends === 'leads') { const y = (ph ? 5 : 8) - come * 40, x0 = ph ? 64 : 92; g.pipe(E.at(x0, y, D0), E.at(S.w + 20, y, D0), (ph ? 5 : 8) * k, 1).pipe(E.at(x0 - 4, y, D0), E.at(x0 + 5, y, D0), (ph ? 7 : 11) * k, 0); const n = ph ? 8 : 18; for (let i = 0; i < n; i++) g.put('pin', ...E.at(x0 + (i + 0.5) / n * (S.w - x0), y + 14 * z, D0), 20 * z * k, 27 * z * k, 20 * z * k, 6, RX(Math.PI));
      (ph ? [[0.07, 0.62, 0], [0.93, 0.72, 1]] : [[0.085, 0.6, 0], [0.132, 0.78, 1], [0.178, 0.42, 0], [0.842, 0.56, 1], [0.9, 0.8, 0], [0.955, 0.46, 0]]).forEach(([v, e, red], i) => { const q = strand(S, f, v, 30, (e + 0.06) * far - 0.06), o = l * Math.sin(t * 30 + i), sw = 3 * Math.sin(t * 0.8 + i * 2); q.forEach((r, j) => { r[0] += o + sw * (j / 30) * (j / 30); }); cable(g, P(q), 5.4 * z * k / 2); const u = q[q.length - 1]; plug(g, E, u[0], u[1], D0, 7.4 * z, red); }); }
    /* between two fingers there is a current */
    if (H.live && c.in > 0.95) { const q = strand(S, f, H.live, 60), a = 0.442, e = 0.556; if (U.hash(Math.floor(t * 9), 3) < 0.4 + (S.gesture || 0) * 0.6) { const w = q.filter(([x]) => x > S.w * a && x < S.w * e).map(([x, y], i) => E.at(x, y + (U.hash(i, Math.floor(t * 9)) - 0.5) * (5 + 22 * (S.gesture || 0)), D0)); for (let i = 1; i < w.length; i++) g.pipe(w[i - 1], w[i], 1.5 * z * k, 8); } }
    /* by night there is a spark now and then, where one of them touches another */
    if (dk && !STILL) for (let i = 0; i < 3; i++) { const n = Math.floor(t * 1.7 + i * 0.37), r = A.rng(n * 9 + i), L = fat.length ? fat[Math.floor(r() * fat.length)] : null; if (r() > 0.42 || Math.floor(t * 9) % 5 > 1) continue; const q = L ? E.see(along(L).at(0.12 + r() * 0.76)) : [r() * S.w, r() * S.h], m = 3 + Math.floor(r() * 3); for (let j = 0; j < m; j++) { const a = r() * 6.283, l1 = (5 + r() * r() * 26) * z; g.pipe(E.at(q[0], q[1], D0 - 0.2), E.at(q[0] + Math.cos(a) * l1, q[1] + Math.sin(a) * l1, D0 - 0.2), 0.9 * k, 8); } }
    if (flock) { if (come > 0) flock.scare((o) => o.p.s > far); const vx = S.ptr.x - (flock.x || 0), vy = S.ptr.y - (flock.y || 0); flock.x = S.ptr.x; flock.y = S.ptr.y; if (!STILL && S.ptr.seen && Math.hypot(vx, vy) > 3) flock.scare((o) => { const q = E.see(o.P); return Math.hypot(q[0] - S.ptr.x, q[1] - S.ptr.y) < 80; }); if (!STILL && c.loud > 0.45) flock.scare((o) => U.hash(Math.floor(t * 9), o.s) > 0.985); flock.draw(g, t, STILL); }
  };
}
