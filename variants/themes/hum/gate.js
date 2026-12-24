/* ---------- the gate: somebody looks out ----------
   The post beside the owner's gate, seen from the pavement. The bell on it is far too large, and it has an eye. Its lead comes
   down from the street, a street of the same poles that goes away on the left; on the right is the gate, and what grows
   behind it. What stands behind the visitor is seen as a shadow on the post. */
const GATE = { hz: 0.46, d: 22 };
/* where the page puts the eye and the line one writes on */
const gateAt = () => { const w = S.w, h = S.h, ew = Math.min(clamp(Math.min(w, h) * 0.62, 200, 860), w - 40), eh = ew * 14 / 24, lw = Math.min(420, w - 40), y0 = (h - eh - 76) / 2; return { cx: w / 2, ew, y0, y1: y0 + eh, l0: y0 + eh + 20, l1: y0 + eh + 76, lw }; };
/* where its lamp hangs */
const gateLamp = () => { const q = gateAt(), wide = S.w > S.h * 0.95, k = S.h / 900; return wide ? [q.cx + 300 * k, 52 * k, 42 * k] : [S.w * 0.79, q.y0 - 188, 42]; };

/* ---------- who it is ----------
   Eight engraved eyes, on the tube one at a time. The site's own eye goes on underneath, unseen, and this one lives by it: where
   that blinks, the picture shuts as it does on a set that loses its height, down to a line, and as often as not it is somebody
   else who opens. They turn to where the visitor is, or where the site's eye glances; every letter that is written is seen by one
   of them; who comes up to the glass is looked at from near. At a wrong word it is shut in the visitor's face for a second. At the
   right one the eye comes close, then the picture goes for good: somebody is on the way to the gate, and only what has burnt into
   the glass over the years is left */
const Peep = (() => {
  /* where each of them looks: to the right, and down */
  const WAY = [[-1, 0.15], [1, -0.1], [0.1, -0.15], [-0.9, -0.1], [0.1, 0.1], [0.15, -1], [0.9, -0.5], [-0.6, -0.8]], SHUT = [0.5, 0.07, 0.015, 0.36, 0.84], ON = [0.015, 0.015, 0.05, 0.36, 0.84], NO = [0.07, 0.015, 0.015, 0.015, 0.015, 0.015, 0.015, 0.015, 0.36, 0.84], OUT = [0.5, 0.07, 0.015, 0.015];
  let cell = 2, next = 2, shut = -9, how = SHUT, till = 9, near = 0, seen = [0, 0], moved = -9, n = 0, shake = 0, right = -1, lid = '', no = false, lit = false;
  const go = (t, c, h) => { next = c; shut = t; how = h || SHUT; n++; till = t + 6 + 6 * U.hash(n, 5); }, other = () => (cell + 1 + Math.floor(U.hash(n, 9) * 7)) % 8;
  return {
    /* somebody wrote a letter: it is seen to tremble, and every second or so somebody else comes to look */
    hear(t) { shake = 1; if (t - shut > 1.5) go(t, other()); },
    /* on: its picture is there */
    at(S, on) {
      const G = V.gate, t = S.t, step = G.step(), in2 = step !== 'one', q = gateAt(), dx = (S.ptr.x - q.cx) / q.ew * 2, dy = (S.ptr.y - (q.y0 + q.y1) / 2) / (q.y1 - q.y0) * 2, here = S.ptr.seen && !S.phone, close = here && Math.max(Math.abs(dx), Math.abs(dy)) < 1;
      if (!on) { lit = false; return { cell, open: 0, near: 0, shake: 0, gone: 0 }; }
      if (STILL) return { cell: 2, open: 1, near: step === 'opening' ? 1 : 0, shake: 0, gone: step === 'two' || step === 'desk' ? 1 : 0 };
      if (!lit) { lit = true; go(t, cell, ON); }
      if (in2) { if (right < 0) right = t; } else if (right >= 0) { right = -1; go(t, other(), ON); } shake *= 0.7;
      if (in2) { near += (1 - near) * 0.5; const f = Math.floor((t - right - 1.1) * 9); return f < OUT.length ? { cell, open: f < 0 ? 1 : OUT[f], near, shake: shake * 0.4, gone: 0 } : { cell: 2, open: 1, near: 0, shake: shake * 0.4, gone: 1 }; }
      if (Math.hypot(S.ptr.x - seen[0], S.ptr.y - seen[1]) > 4) moved = t; seen = [S.ptr.x, S.ptr.y];
      const m = Math.max(Math.hypot(dx, dy), 1e-3), z = G.gaze(), to = close ? [0, 0] : here && t - moved < 4 ? [dx / m, dy / m] : z[0] || z[1] ? z : null, fit = (c) => (close ? -Math.hypot(...WAY[c]) : (WAY[c][0] * to[0] + WAY[c][1] * to[1]) / Math.hypot(...WAY[c])), best = to ? WAY.reduce((a, _, c) => (fit(c) > fit(a) ? c : a), 0) : cell;
      const b = G.blink(), w = G.wrong(); if (w && !no) { shake = 1; go(t, other(), NO); } else if (to && best !== cell && fit(best) - fit(cell) > 0.25 && t - shut > 1.3) go(t, best); else if ((b === 'closed' && lid !== b && t - shut > 1.3) || t > till) go(t, to || U.hash(n, 3) < 0.45 ? cell : other()); no = w; lid = b;
      const f = Math.floor((t - shut) * 9); if (f > 1) cell = next; near += ((close ? 1 : 0) - near) * 0.42;
      return { cell, open: f >= 0 && f < how.length ? how[f] : 1, near, shake, gone: 0 };
    },
  };
})();

function* doorbell(b, wide) {
  const r = Room(b, 'gate'), { E, slab, soft, disc, glass, u } = r, { cx, y0, y1, l0, l1, lw } = gateAt(), w = S.w, h = S.h, k = h / 900, D0 = GATE.d, DP = D0 + 4.4, sun = nrm([-0.5, 0.52, 0.7]);
  const hw = lw / 2 + (wide ? 120 : 14), P = { x0: cx - hw, x1: cx + hw, y0: y0 - (wide ? 90 : 58), y1: l1 + (wide ? 88 : 74) }, gx = hw - (wide ? 40 : 23), gy0 = y0 - (wide ? 4 : 12), gy1 = y1 + 2;
  /* ---- the post, its cap and its lamp ---- */
  const px = wide ? 424 * k : w / 2 + 40, top = wide ? 118 * k : P.y0 - 62, X0 = cx - px, X1 = cx + px;
  slab(X0, top, X1, h + 260, DP, 14, 9, 0.44); slab(X0 - 24, top - 20 * k, X1 + 24, top, DP - 1.4, 17, 0, 0.3); slab(X0 - 10, top, X1 + 10, top + 9 * k, DP - 0.5, 15, 1, 0.5);
  for (let i = 1; i < 8; i++) { const y = top + 112 * k * i; slab(X0 - 2, y - 1.6, X1 + 2, y + 1.6, DP - 0.03, 0.1, 1, 0.4); }
  const [lx, ly, lr] = gateLamp(), dl = DP + 5; { const c = E.at(lx, ly, dl), R = lr * E.u(dl), y = E.at(lx, top - 18 * k, dl)[1]; b.put('ball', ...c, R * 2, R * 2, R * 2, 27).cyl(c[0], (c[1] - R + y) / 2, c[2], R * 0.52, c[1] - R - y + 0.5, 1).cyl(c[0], y + 0.16, c[2], R * 0.78, 0.36, 0); }
  yield;
  /* ---- the bell: a case, a roof over it, and in it the pane somebody looks through ---- */
  const zs = wide ? k : 0.66;
  soft(P.x0 - 9 * zs, P.y0 - 8 * zs, P.x1 + 9 * zs, P.y1 + 9 * zs, D0 + 1.1, 3.4, 26 * zs, 1); soft(P.x0, P.y0, P.x1, P.y1, D0, 2.4, 20 * zs, 23);
  slab(P.x0 - 30 * zs, P.y0 - 36 * zs, P.x1 + 30 * zs, P.y0 - 14 * zs, D0 - 3.4, 8.4, 0, 0.62); slab(P.x0 - 24 * zs, P.y0 - 14 * zs, P.x1 + 24 * zs, P.y0 - 10 * zs, D0 - 3, 8, 1, 0.4);
  [[P.x0 + 21 * zs, P.y0 + 21 * zs, 0.7], [P.x1 - 21 * zs, P.y0 + 21 * zs, -0.4], [P.x0 + 21 * zs, P.y1 - 21 * zs, 0.2], [P.x1 - 21 * zs, P.y1 - 21 * zs, 1.1]].forEach(([x, y, a]) => { disc(x, y, 8.5 * zs, D0 - 0.08, 0.3, 0); const c = E.at(x, y, D0 - 0.4); b.box(c[0], c[1], c[2], 13 * zs * E.u(D0), 2.6 * zs * E.u(D0), 0.08, 29, RZ(a)); });
  const fr = 12 * zs; slab(cx - gx - fr, gy0 - fr, cx + gx + fr, gy0, D0 - 0.7, 1, 1).slab(cx - gx - fr, gy1, cx + gx + fr, gy1 + fr, D0 - 0.7, 1, 1).slab(cx - gx - fr, gy0, cx - gx, gy1, D0 - 0.7, 1, 1).slab(cx + gx, gy0, cx + gx + fr, gy1, D0 - 0.7, 1, 1);
  glass(cx - gx - 2, gy0 - 2, cx + gx + 2, gy1 + 2, D0 - 0.12, 0.5, 37, 0.4);
  /* what one says goes in here */
  { const y = P.y0 + (wide ? 50 : 25) * k, n = wide ? 22 : 17, s = wide ? 13 * k : 10; for (let j = 0; j < (wide ? 3 : 2); j++) for (let i = 0; i < n - (j % 2); i++) disc(cx + (i - (n - 1 - (j % 2)) / 2) * s, y + (j - (wide ? 1 : 0.5)) * 11 * (wide ? k : 0.9), 3.6 * (wide ? k : 0.85), D0 - 0.03, 0.1, 29); }
  const lmp = [cx - gx + 14 * zs, P.y0 + (wide ? 50 : 25) * k]; disc(lmp[0], lmp[1], 12 * zs, D0 - 0.1, 0.3, 1); disc(2 * cx - lmp[0], lmp[1], 12 * zs, D0 - 0.1, 0.3, 1).disc(2 * cx - lmp[0], lmp[1], 6 * zs, D0 - 0.34, 0.2, 29);
  /* and this is where one writes it */
  slab(cx - lw / 2 - (wide ? 24 : 9), l0 + 2, cx + lw / 2 + (wide ? 24 : 9), l1 + 8, D0 - 0.16, 0.5, 1, 0.5).slab(cx - lw / 2 - (wide ? 18 : 5), l0 + 7, cx + lw / 2 + (wide ? 18 : 5), l1 + 3, D0 - 0.24, 0.5, 29, 0.5);
  const bt = [cx, (l1 + 8 + P.y1) / 2, wide ? 24 * k : 17]; disc(bt[0], bt[1], bt[2] * 1.34, D0 - 0.12, 0.3, 1).disc(bt[0], bt[1], bt[2], D0 - 0.5, 0.6, 0);
  [-1, 1].forEach((s) => { for (let i = 0; i < 3; i++) slab(cx + s * hw * 0.55 - 44 * zs, bt[1] + (i - 1) * 9 * zs - 1.4, cx + s * hw * 0.55 + 44 * zs, bt[1] + (i - 1) * 9 * zs + 1.4, D0 - 0.03, 0.1, 29); });
  yield;
  /* ---- how it is fed: pipes over the cap, a box, leads into its side ---- */
  const pipe = (l, px0, d, m) => { const q = E.path(l.map(([x, y]) => [x, y, d]), 7); cable(b, q, px0 * E.u(d) / 2, m); return q; };
  if (wide) {
    const xa = X0 + 30 * k, d = DP - 0.5; [[0, 11, 0, 0.3], [15, 7, 1, 0.6], [27, 9, 3, 0.2]].forEach(([o, t, m, sd], i) => b.pipe(E.at(xa + o * k, -60, d), E.at(xa + o * k, (586 + i * 14) * k, d), t * k * E.u(d) / 2, m, sd)); for (let i = 0; i < 6; i++) { const c = E.at(xa + 13 * k, (150 + i * 78) * k, d - 0.25); b.box(...c, 50 * k * E.u(d), 7 * k * E.u(d), 0.5, 0, null, 0.3 + i * 0.1); }
    slab(xa - 16 * k, 590 * k, xa + 44 * k, 690 * k, DP - 1.4, 1.8, 0, 0.3).slab(xa - 19 * k, 584 * k, xa + 47 * k, 594 * k, DP - 1.7, 2.4, 1); disc(xa + 14 * k, 616 * k, 5 * k, DP - 1.44, 0.2, 1); slab(xa + 2 * k, 640 * k, xa + 26 * k, 664 * k, DP - 1.43, 0.1, 1);
    pipe([[xa - 4 * k, 690 * k], [xa - 6 * k, 752 * k], [xa + 26 * k, 792 * k], [xa + 70 * k, 772 * k], [P.x0 + 24 * k, 730 * k]], 6 * k, DP - 1, 2); pipe([[xa + 12 * k, 690 * k], [xa + 12 * k, 738 * k], [xa + 44 * k, 760 * k], [P.x0 + 12 * k, 700 * k]], 4.6 * k, DP - 1, 3); pipe([[xa + 30 * k, 690 * k], [xa + 34 * k, 716 * k], [xa + 54 * k, 706 * k], [P.x0 + 4 * k, 660 * k]], 3.6 * k, DP - 1, 2);
    pipe([[xa + 20 * k, 690 * k], [xa + 20 * k, 830 * k], [xa + 6 * k, 980 * k]], 8 * k, DP - 0.6, 1);
  } else { [[24, 8, 0], [37, 5, 3]].forEach(([x, t, m]) => { b.pipe(E.at(x, -60, DP - 0.4), E.at(x, P.y0 - 6, DP - 0.4), t * E.u(DP) / 2, m); }); [top + 20, top + 52].forEach((y) => slab(17, y, 45, y + 5, DP - 0.9, 0.5, 0)); }
  /* a slot for what is written on paper, under it */
  if (!wide) { const y = P.y1 + 48, d = DP - 0.7; soft(cx - 128, y - 24, cx + 128, y + 26, d, 1, 8, 0); slab(cx - 116, y - 14, cx + 116, y + 14, d - 0.12, 0.3, 1).slab(cx - 116, y - 13, cx + 116, y + 6, d - 0.5, 0.3, 0); const c = E.at(cx + 34, y + 9, d - 0.6), g = E.u(d); b.box(c[0], c[1], c[2] + 0.3, 92 * g, 26 * g, 0.12, 6, b.turn(RX(-0.5), RZ(0.05))); }
  yield; if (wide) { yield* sideStreet(b, E, X0, DP, k); yield* behindGate(b, E, X1, DP, k); }
  /* ---- over it: what comes in from the street, and what hangs over the wall ---- */
  const strung = (wide ? [[[-40, 96, 34], [250, 70, 34], [560, 40, 33], [1010, 30, 36], [1480, -30, 44], 4.6], [[-40, 52, 36], [330, 56, 35], [760, 14, 36], [1100, -30, 38], 3], [[-40, 20, 40], [380, 34, 38], [700, -20, 38], 2.4], [[-40, 142, 36], [170, 134, 33], [320, 92, 31], [338, 40, 30], 5]] : [[[-20, 70, 34], [120, 62, 33], [260, 26, 33], [420, -30, 36], 3.4], [[-20, 104, 34], [90, 118, 32], [240, 96, 32], [420, 22, 36], 2.6], [[-20, 28, 38], [150, 40, 36], [420, 4, 40], 2]]).map((l) => { const t = l.pop(), q = E.path(l.map(([x, y, d]) => [x * (wide ? w / 1440 : w / 390), y * (wide ? k : top / 170), d]), 10); cable(b, q, t * (wide ? k : 1) * E.u(34) / 2); return q; });
  const L = wide ? [[1300, 44, 34, 92, 560, 15], [1410, 96, 33, 84, 520, 16], [1196, 20, 38, 60, 300, 12], [1440, 214, 34, 60, 260, 14], [1120, 6, 40, 40, 140, 10]].map((q) => [w - (1440 - q[0]) * k, q[1] * k, q[2], q[3] * k, q[4], q[5] * k]) : [[w - 18, top - 60, 33, 54, 340, 12], [w - 70, top - 34, 34, 36, 200, 10], [w + 6, top + 6, 31, 44, 240, 12]]; yield* each(L, ([x, y, d, R, n, z]) => bush(b, E.at(x, y, d), R * E.u(d), n, z * E.u(d), 0.72));
  /* ---- what throws its shadow on it: the wires at the visitor's back, and those who sit there ---- */
  if (wide) [[[1500, -40, 36], [1410, 30, 35], [1330, 52, 34], [1236, 40, 35]], [[1410, 30, 35], [1372, 92, 34], [1330, 120, 34]], [[1500, 120, 33], [1424, 146, 33], [1376, 214, 34]], [[1330, 52, 34], [1262, 84, 35], [1206, 78, 36]]].forEach((l, i) => cable(b, E.path(l.map(([x, y, d]) => [w - (1440 - x) * k, y * k, d]), 6), (t) => (5.4 - i - t * 2) * k * E.u(35) / 2, 1));
  else cable(b, E.path([[w + 30, top - 96, 33], [w - 26, top - 70, 33], [w - 84, top - 52, 34]], 6), 0.09, 1);
  const cast = (x, y, z) => add3(E.at(x, y, DP), sun, z / sun[2]), sx = (x) => cx + (x - 720) * k, wr = (wide ? [[[180, 470], [560, 742], [1240, 700]], [[180, 392], [600, 700], [1240, 604]], [[640, 90], [900, 330], [1260, 420]]] : [[[420, 520], [620, 742], [1040, 690]], [[420, 640], [660, 830], [1040, 770]]]).map((l) => { const c = [0, 1].map((i) => 2 * l[1][i] - (l[0][i] + l[2][i]) / 2); return arcs(20, (t) => { const q = [0, 1].map((i) => (1 - t) * (1 - t) * l[0][i] + 2 * t * (1 - t) * c[i] + t * t * l[2][i]); return cast(sx(q[0]), q[1] * k, 40); }); });
  wr.forEach((q, i) => i && cable(b, q, 1.7 * k * E.u(DP), 1));
  const flock = Flock([...[[0, 0.3, 1.2], [0, 0.35, -1.7], [1, 0.62, 1.4], [0, 0.72, -1.2]].map(([i, t, a]) => ({ P: along(wr[i]).at(t), a, k: 13 * k * E.u(DP) })), ...(wide ? [[P.x0 + 38 * k, P.y0 - 36 * k, D0 - 2.6, 0.9, 0.62], [X1 - 34 * k, top - 20 * k, DP + 1, -1, 0.6]] : [[w * 0.42, top - 20 * k, DP + 1, 1, 0.5]]).map(([x, y, d, a, z]) => ({ P: E.at(x, y, d), a, k: z }))], 21, 0.7);
  let seen = [0, 0], n0 = 0, hit = -9; const moth = arcs(6, (i) => i);
  const live = (g, t, S) => {
    const a = 5 * Math.sin(t * 0.8); cable(g, wr[0].map((p, i, l) => add3(p, [a * 0.02, 0.05 * a, 0], Math.sin(i / (l.length - 1) * Math.PI))), 1.7 * k * E.u(DP), 1);
    const vx = S.ptr.x - seen[0], vy = S.ptr.y - seen[1]; seen = [S.ptr.x, S.ptr.y]; const quick = Math.hypot(vx, vy) > 3;
    /* a letter was written: it is heard inside */
    const mk = V.find('.gate-line:not([hidden]) .marks')[0], n = mk ? mk.childElementCount : 0; if (n > n0) { hit = t; Peep.hear(t); } n0 = n; const on1 = t - hit < 0.35;
    if (!STILL) flock.scare((o) => { const q = o.P[2] > -10 ? E.see(add3(o.P, sun, -(o.P[2] + DP) / sun[2])) : E.see(o.P); return (quick && S.ptr.seen && Math.hypot(q[0] - S.ptr.x, q[1] - S.ptr.y) < 90) || (on1 && U.hash(n, o.s) > 0.8); }); flock.draw(g, t, STILL);
    { const c = E.at(bt[0], bt[1], D0 - 1.05 + (on1 ? 0.16 : 0)); g.cyl(c[0], c[1], c[2], bt[2] * 0.62 * E.u(D0), 0.5, 8, RX(Math.PI / 2)); const v = E.at(lmp[0], lmp[1], D0 - 0.42); g.cyl(v[0], v[1], v[2], 7 * zs * E.u(D0), 0.3, on1 || Math.floor(t * 0.8) % 3 === 0 ? 8 : 3, RX(Math.PI / 2)); }
    /* by night there is always somebody round a lamp */
    if (S.night > 0.42 && !STILL) moth.forEach((i) => { const m = Math.floor(t * 9) + i * 31, a1 = m * (0.31 + i * 0.05) + i, R = lr * (1.25 + 0.7 * U.hash(m >> 2, i) + 0.3 * Math.sin(m * 0.9)), c = E.at(lx + Math.cos(a1) * R, ly + Math.sin(a1 * 1.3) * R * 0.8, dl - 2.4 + Math.sin(a1)), z = 15 * k * E.u(dl); [1, -1].forEach((s) => g.put('wing', ...c, z * 1.7, z * 1.5, z, 27, b.turn(RZ(s * (0.7 + (m & 1) * 0.6)), RY(m & 1 ? 0.6 : 0)))); });
  };
  return { bounds: { c: [sun[0] * 26, 15 + sun[1] * 26, -DP + 26], r: 46 }, sun, far: 900, haze: 1.3, lean: 0.4, live, cast: true, sharp: true, off: [0, (GATE.hz - 0.5) * h] };
}
/* the street the house stands on: it goes away from the edge of the post */
function* sideStreet(b, E, X0, DP, k) {
  const vx = (232 * k - S.w / 2) * E.u(1), o = [E.at(X0, 0, DP)[0], 0, -DP], st = on(b, o, RY(Math.atan2(1, vx))), H = 22;
  b.box(0, -0.6, -900, 5000, 1.2, 2400, 28, null, 0.4);
  /* on this side a wall of blocks, with a cap, and a garden over it */
  st.box(230, H / 2, 1, 460, H, 2, 9, null, 0.62).box(230, H + 0.4, 1, 461, 0.9, 3.2, 0, null, 0.3); for (let i = 1; i < 11; i++) st.box(230, i * 2, -0.05, 460, 0.1, 0.1, 1); for (let i = 0; i < 11; i++) for (let j = 0; j < 16; j++) st.box(j * 4 + (i % 2 ? 2 : 0) + 1, i * 2 + 1, -0.05, 0.1, 2, 0.1, 1);
  yield; yield* each([[16, 9, 6, 260], [30, 7, 9, 300], [48, 10, 8, 300], [72, 8, 12, 260], [110, 12, 12, 240], [170, 12, 18, 220]], ([x, z, R, c]) => bush(b, st.P(x, H + R * 0.5, z), R, c, 0.9 + x * 0.008, 0.8));
  [[190, 46, 70, 38], [300, 44, 80, 34], [430, 50, 80, 36]].forEach(([x, z, w, h]) => { const g = st.on(x, 0, z); house(g, { w, d: 50, h, rise: 16, wall: 9, side: 4, over: 5, ribs: 0 }); });
  /* on the other side the houses stand at the street */
  yield* each([[190, -66, 50, 30, 1], [252, -70, 56, 38, 9], [322, -68, 62, 30, 9], [402, -72, 70, 40, 1], [494, -68, 74, 32, 9], [600, -72, 90, 36, 1], [720, -70, 100, 34, 9]], ([x, z, w, h, m], i) => { const g = st.on(x, 0, z, RY(Math.PI)); house(g, { w, d: 44, h, rise: 14, wall: m, side: 4, over: 5, rows: i < 3 ? 5 : 0, ribs: i < 3 ? undefined : 0 }); slats(g.on(-w * 0.2, 13, 22.4), 13, 11, 9, 1); slats(g.on(w * 0.24, 13, 22.4), 11, 11, 9, 1); g.box(w * 0.02, 9, 22.6, 9, 18, 0.5, 1); });
  st.box(430, 0.1, -40, 860, 0.12, 0.6, 0, null, 0.5).box(430, 0.1, -9, 860, 0.12, 0.6, 0, null, 0.5);
  /* the poles, all in a row, and what is between them */
  const tops = [[58, 0], [150, 0], [250, 1], [356, 1], [480, 1], [620, 1]].map(([x, s], i) => { const g = st.on(x, 0, s ? -43 : -4.6, RY(0.06 * (i % 3 - 1))), hh = s ? 78 : 84; return pole(g, hh, { r: 1.5, arms: [[hh - 6, 24, 4, 0], [hh - 15, 18, 3, 0]], bands: [hh - 26, hh - 44] }); });
  for (let i = 0; i < tops.length - 1; i++) { const m = Math.min(tops[i].length, tops[i + 1].length); for (let j = 0; j < m; j++) wire(b, E, tops[i][j], tops[i + 1][j], 7 + b.r() * 5, 1.5 - i * 0.15, 2, 12); }
  yield; tank(on(b, st.P(58, 41, -4.6), RY(0.4)).on(6.2, 0, -1), 4, 13, 14); [60, 52, 47].forEach((y, i) => wire(b, E, st.P(58, y, -4.6), st.P(190, 34 - i * 3, -48), 6 + i * 2, 1.4, 2, 12));
  yield* times(46, 10, () => { const d = b.R(700, 2600), x = b.R(-60, 330), g = on(b, [(x * k - S.w / 2) * E.u(d), 0, -d], RY(b.R(-0.9, 0.9))); house(g, { w: b.R(50, 100), d: b.R(50, 70), h: b.R(20, 40), rise: b.R(12, 24), wall: b.chance(0.4) ? 1 : 9, ribs: 0, over: 7, far: 1 }); });
}
/* the gate, and the way to the door behind it */
function* behindGate(b, E, X1, DP, k) {
  const d = DP + 5, at = (x, y, dd) => E.at(X1 + (x - 1114) * k, y * k, dd || d), g = (px, dd) => px * k * E.u(dd || d);
  for (let i = 0; i < 12; i++) { const x = 1126 + i * 33, y = 246 + 26 * Math.pow((i - 5) / 6, 2); b.pipe(at(x, y), at(x, 980), g(4.6), 1, 0.3 + (i % 3) * 0.2); b.put('drop', ...at(x, y - 11), g(17), g(34), g(17), 1); }
  [[288, 13], [318, 6], [598, 14]].forEach(([y, t]) => b.pipe(at(1100, y), at(1560, y), g(t) / 2, 1)); { const c = at(1330, 800); b.box(c[0], c[1], c[2] - 0.2, g(470), g(390), 0.5, 18, null, 0.7); for (let i = 0; i < 9; i++) b.put('ball', ...at(1130 + i * 42, 622, d - 0.4), g(9), g(9), g(9), 1); }
  { const c = at(1150, 520, d - 0.7); b.box(...c, g(30), g(84), 1.2, 1).cyl(c[0], c[1] + g(10), c[2] + 0.8, g(7), 0.5, 0, RX(Math.PI / 2)); }
  /* a path, a hedge, the door, a window behind which something is on */
  [[1190, 700, 60], [1236, 650, 74], [1270, 616, 92], [1296, 590, 114]].forEach(([x, y, dd], i) => { const q = at(x, y, dd); b.cyl(q[0], 0.2, q[2], 5.6 - i * 0.3, 0.5, 0, null, 0.3 + i * 0.1); });
  yield; const hs = on(b, [at(1330, 0, 190)[0], 0, -190], RY(-0.16)); house(hs, { w: 150, d: 70, h: 40, rise: 26, wall: 9, side: 4, over: 8, rows: 6 }); slats(hs.on(-34, 19, 35.4), 26, 18, 14, 1); hs.box(10, 13, 35.4, 17, 27, 0.6, 1).box(10, 13, 35.8, 13, 23, 0.4, 24).box(10, 29, 41, 30, 1.4, 14, 5, RX(0.2)); slats(hs.on(46, 19, 35.4), 20, 18, 14, 1);
  yield; yield* each([[1160, 520, 70, 90, 420, 12], [1420, 540, 64, 110, 520, 13], [1500, 420, 60, 120, 420, 14], [1240, 560, 120, 60, 260, 8], [1380, 590, 90, 60, 260, 9], [1120, 610, 60, 60, 240, 12]], ([x, y, dd, R, n, z]) => bush(b, at(x, y, dd), g(R, dd), n, g(z, dd), 0.7));
}
