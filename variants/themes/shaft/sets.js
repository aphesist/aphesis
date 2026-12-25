/* one shaft, nine hundred metres of it. Every section is a depth: going to one is falling to it, and nothing is taken
   away on the way. x right, y up, z towards us; the axis is at 0,0 and the wall about 90 m from it. */
const DEPTH = { home: 0, book: -120, archive: -250, wall: -390, forum: -520, music: -660, descent: -800, gate: -880 };

/* a tube built of rings, the way a throat is */
function ribs(b, x, z, rad, y0, y1, m) {
  const r = b.R; let y = y0;
  while (y < y1) { const h = r(0.55, 1.15) * rad * 0.42, k = rad * r(0.95, 1.05); b.cyl(x + r(-0.04, 0.04) * rad, y + h / 2, z, k, h * 0.9, b.chance(0.08) ? 1 : m); y += h; }
  b.cyl(x, (y0 + y1) / 2, z, rad * 0.86, y1 - y0, 1);
}
/* a large pale pipe, jointed, its joints a little proud */
function duct(b, pts, rad, m) {
  b.run(pts, rad, m, rad * 1.9);
  for (let i = 1; i < pts.length; i++) { const a = pts[i - 1], c = pts[i], d = c.map((v, k) => v - a[k]), l = Math.hypot(...d), n = Math.max(1, Math.round(l / (rad * 3.4))); for (let k = 0; k <= n; k++) { const t = U.clamp((k + 0.5) / (n + 1)), w = rad * 0.13 / l; b.pipe(a.map((v, j) => v + d[j] * (t - w)), a.map((v, j) => v + d[j] * (t + w)), rad * 1.09, k % 3 ? m : 1); } }
}
/* wreckage: what sticks out of an edge */
function splinters(b, x, y0, y1, z, dir, n) { const r = b.R; for (let i = 0; i < n; i++) { const y = r(y0, y1), l = Math.pow(b.r(), 2) * 9 + 0.6; b.beam([x, y, z], [x + dir * l, y + r(-0.12, 0.12) * l, z + r(-1, 1)], r(0.03, 0.16), r(0.03, 0.16), 1); if (b.chance(0.4)) b.box(x + dir * l * r(0.5, 1), y - r(0, 0.8), z, r(0.1, 0.5), r(0.2, 1.5), 0.2, 1); } }
/* a bank of masses and panels, between two heights */
function bank(b, x, z, w, y0, y1, face) {
  const r = b.R; let y = y1;
  b.box(x, (y0 + y1) / 2, z, w, y1 - y0, w * 0.8, 1);
  while (y > y0) { const h = r(2, 11), k = w * r(0.5, 1.16); b.box(x + face * w * r(-0.1, 0.2), y - h / 2, z + w * r(0.02, 0.2), k, h * 0.93, w * r(0.76, 0.96), b.chance(0.4) ? 0 : b.chance(0.4) ? 7 : 1); if (b.chance(0.5)) b.box(x + face * w * 0.56, y - h * r(0.2, 0.8), z + w * 0.4, w * r(0.1, 0.3), h * r(0.2, 0.6), w * r(0.1, 0.3), b.chance(0.5) ? 0 : 1); if (b.chance(0.4)) b.box(x, y, z + w * 0.1, w * r(1.1, 1.36), r(0.3, 0.9), w, b.chance(0.5) ? 0 : 1); y -= h; }
  for (let i = 0; i < 4; i++) b.cyl(x + w * r(-0.5, 0.5), (y0 + y1) / 2, z + w * r(0.5, 0.62), w * r(0.02, 0.05), y1 - y0, 2);
}
/* somebody, standing */
function figure(b, x, y, z, h) { const k = h / 1.8; b.box(x, y + 1.05 * k, z, 0.42 * k, 0.72 * k, 0.26 * k, 1, undefined, 0.4); b.box(x, y + 1.62 * k, z, 0.22 * k, 0.26 * k, 0.22 * k, 1, undefined, 0.4); [-1, 1].forEach((s) => { b.box(x + s * 0.11 * k, y + 0.36 * k, z, 0.15 * k, 0.74 * k, 0.17 * k, 1, undefined, 0.4); b.box(x + s * 0.27 * k, y + 0.98 * k, z, 0.1 * k, 0.7 * k, 0.12 * k, 1, undefined, 0.4); }); }

/* where on the page a place in the well is seen, from the pose p */
function onPage(b, p, st, at) {
  const c = b.at(p, st.w / 2, st.h / 2, 1), v = at.map((x, i) => x - p.eye[i]), dot = (m, n) => m[0] * n[0] + m[1] * n[1] + m[2] * n[2], deep = dot(v, c.map((x, i) => x - p.eye[i]));
  return [[st.w, st.h / 2], [st.w / 2, st.h]].map(([sx, sy], i) => { const e = b.at(p, sx, sy, 1).map((x, j) => x - c[j]); return (dot(v, e) / dot(e, e) / deep + 1) / 2 * [st.w, st.h][i]; });
}

/* (built in pieces of a few ms: at each `yield` the page goes on) */
function* shaft(b, wide) {
  const r = b.R, T = Math.PI * 2, X = wide ? 1 : 0.5;
  /* the wall, far enough to be a rumour: ribs, ledges, and what has been hung on them */
  for (let l = 0; l < 128; l++) {
    const y = 90 - l * 8.4, n = 30;
    for (let i = 0; i < n; i++) { const a = (i + (l % 2) * 0.5) / n * T; if (Math.sin(a) > 0.55) continue; const rr = 92 + r(-3, 3), w = T * 92 / n, q = b.yaw(-a + Math.PI / 2); if (b.chance(l < 17 ? 0 : l < 24 ? (l - 16) * 0.06 : 0.6)) b.box(Math.cos(a) * rr, y + r(-3, 3), Math.sin(a) * rr, w * r(0.4, 1.02), r(3, 9), r(2, 7), b.chance(0.3) ? 0 : 1, q); }
    if (l % 16 === 15) yield;
  }
  for (let i = 0; i < 24; i++) { const a = i / 24 * T; if (Math.sin(a) > 0.6) continue; const top = r(-96, -58); b.cyl(Math.cos(a) * 86, (top - 960) / 2, Math.sin(a) * 86, r(0.8, 2.6), 960 + top, i % 3 ? 1 : 2); }
  /* the plumb line: one cord rubbed with blue chalk, from above to below everything */
  b.cyl(0, -400, -30, 0.045, 1100, 10);

  /* ---- 0: home. a leaning tower of ribs, ducts at its foot, a ledge, and on the other side what is left of something */
  { const x0 = wide ? 26 : 13.4, z = wide ? -48 : -54;
    for (let i = 0; i < 7; i++) ribs(b, x0 + i * 3.1, z - Math.abs(i - 1) * 1.1, 1.85, -34, 74, i % 3 === 2 ? 7 : 1);
    bank(b, x0 + 24, z - 6, 16, -60, 80, -1); b.box(x0 + 9, 20, z - 7, 26, 110, 10, 1);
    duct(b, [[x0 + 2, 26, z + 3], [x0 + 1, 21, z + 4.4], [x0 + 9, 13.6, z + 5], [x0 + 26, 14.4, z + 4]], 1.25, 0);
    duct(b, [[x0 - 4.6, -9.4, z + 6], [x0 + 3, -8.6, z + 7], [x0 + 13, -10, z + 6], [x0 + 30, -9, z + 2]], 1.7, 0);
    duct(b, [[x0 - 5.6, -12.4, z + 9], [x0 - 1, -17, z + 10], [x0 + 6, -21, z + 10], [x0 + 12, -28, z + 8]], 1.5, 0);
    duct(b, [[x0 - 11, -21, z + 13], [x0 - 5, -25, z + 14], [x0 + 5, -27.4, z + 14], [x0 + 12, -26, z + 13]], 1.15, 0);
    yield;
    for (let i = 0; i < 6; i++) { const u = i * 2.5; b.pipe([x0 + 0.5 + u * 0.3, -40 + u, z + 16 - u * 0.3], [x0 + 24 + u * 0.3, 4 + u * 0.4, z + 9 - u * 0.4], 1.5, i % 2 ? 7 : 0); for (let k = 0; k < 14; k++) { const t = k / 14, a = [x0 + 0.5 + u * 0.3, -40 + u, z + 16 - u * 0.3], c = [x0 + 24 + u * 0.3, 4 + u * 0.4, z + 9 - u * 0.4], q = a.map((v, j) => v + (c[j] - v) * t), q2 = a.map((v, j) => v + (c[j] - v) * (t + 0.012)); b.pipe(q, q2, 1.62, 1); } }
    b.cyl(x0 + 5.4, -15.4, z + 4, 3.4, 1.2, 7, b.onto([0, 0.1, 0.995])); b.cyl(x0 + 5.4, -15.4, z + 5, 1.7, 1.6, 6, b.onto([0, 0.1, 0.995]));
    /* the ledge */
    b.box(x0 - 2, -40, z + 6, wide ? 46 : 26, 22, 34, 1, b.yaw(0.62)); for (let i = 0; i < 20; i++) b.box(x0 - 2 + r(-16, 14), -29 + r(-0.4, 0.8), z + 12 + r(-12, 9), r(0.6, 4), r(0.3, 2.4), r(0.6, 4), b.chance(0.4) ? 0 : 1, b.yaw(0.62 + r(-0.1, 0.1)));
    /* the other side */
    const x1 = wide ? -41 : -17.5, z1 = wide ? -50 : -58; bank(b, x1, z1, wide ? 13 : 7, -4, 70, 1); bank(b, x1 - 3, z1 - 2, wide ? 13 : 7, -80, -8, 1); splinters(b, x1 + (wide ? 6.4 : 3.4), -26, 34, z1 + 4, 1, 34);
    for (let i = 0; i < 9; i++) { const t = i / 9 * 1.45; b.cyl(x1 - 0.8, -6 + Math.sin(t) * 5.6 - 3, z1 + 6.6, (wide ? 7.6 : 4) * Math.cos(t), 0.66, i % 3 === 2 ? 1 : 7); } for (let i = 0; i < 22; i++) { const a = i / 22 * T; b.box(x1 - 0.8 + Math.cos(a) * (wide ? 7.3 : 3.9), -13.6, z1 + 6.6 + Math.sin(a) * (wide ? 7.3 : 3.9), 0.44, 9, 0.44, i % 2 ? 1 : 0); }
  } yield;
  /* ---- 1: book. a stair that leaves the wall on the left and passes under the page */
  { const Y = DEPTH.book, x = wide ? -29 : -11; for (let i = 0; i < 6; i++) ribs(b, x - 3 - i * 3, -40 - i * 0.6, 1.75, Y - 60, Y + 50, i % 2 ? 7 : 1); bank(b, x - 22, -44, 15, Y - 60, Y + 50, 1);
    for (let i = 0; i < 74; i++) { const t = i / 73, px = x + 1 + t * (wide ? 74 : 34), py = Y + (wide ? 13 : 15) - t * 47, pz = -39 + Math.sin(t * 2.4) * 9 - t * 14; b.box(px, py, pz, 1.3, 0.26, 4.4, i % 12 === 5 ? 1 : 0); b.box(px, py - 0.55, pz - 1.6, 1.1, 0.9, 0.3, 1); if (i % 4 === 0) b.box(px, py + 0.7, pz + 2.1, 0.07, 1.4, 0.07, 1); }
    figure(b, x + 1 + 0.36 * (wide ? 74 : 34), Y + 13.2 - 0.36 * 47, -39 + Math.sin(0.86) * 9 - 5, 1.9); splinters(b, x, Y - 30, Y + 30, -38, 1, 16); } yield;
  /* ---- 2: archive. two walls of niches, and the drop between them */
  { const Y = DEPTH.archive, G = wide ? 19 : 9.5; [-1, 1].forEach((s) => { for (let l = 0; l < 26; l++) for (let i = 0; i < 15; i++) { const y = Y + 22 - l * 3.1, z = -8 - i * 4.1, out = Math.pow(b.r(), 4) * 2.6; b.box(s * (G + 2.5), y, z, 5, 0.34, 4.1, 0); b.box(s * (G + 2.5), y + 1.55, z - 1.95, 5, 2.8, 0.34, 7); if (b.chance(0.78)) b.box(s * (G + 2.9 - out), y + 1.35, z, 4.4, 2.2, 3.1, b.chance(0.6) ? 0 : 1); if (b.chance(0.1)) b.box(s * (G + 0.62 - out), y + 1.35, z, 0.1, 0.4, 1.2, 3); } b.box(s * (G + 7.5), Y - 18, -38, 6, 90, 64, 1); }); } yield;
  /* ---- 3: wall. bare concrete, poured in lifts, near enough to write on */
  { const Y = DEPTH.wall, z = -46; for (let l = 0; l < 12; l++) for (let i = -8; i <= 8; i++) { const w = 7.4, h = 6.6; b.box(i * w, Y + 34 - l * h, z + Math.abs(i) * 0.34, w * 0.985, h * 0.975, 4, 5, b.yaw(-i * 0.035), (l * 3 + i * 7 + 50) % 9 / 9); [-1, 1].forEach((k) => b.cyl(i * w + k * 1.9, Y + 34 - l * h + 1.6, z + 2.06 + Math.abs(i) * 0.34, 0.14, 0.14, 6, b.onto([0, 0, 1]))); }
    for (let i = 0; i < 5; i++) b.cyl((wide ? 33 : 13) + i * 2.6, Y, z + 5.4, 0.9 + (i % 2) * 0.5, 120, i % 2 ? 2 : 1); bank(b, wide ? 50 : 24, z + 6, 12, Y - 50, Y + 50, -1); b.box(0, Y + 27, z + 4.6, 140, 1.6, 5, 1); b.box(0, Y + 25.9, z + 6.6, 140, 0.3, 0.3, 2); splinters(b, wide ? 31 : 12, Y - 26, Y + 22, z + 5, -1, 18); } yield;
  /* ---- 4: forum. galleries across the void; whoever is there stands far from the others */
  { const Y = DEPTH.forum; for (let l = 0; l < 9; l++) { const y = Y + 34 - l * 9.6, n = 30; for (let i = 0; i < n; i++) { const a = Math.PI + 0.25 + (i + 0.5) / n * (Math.PI - 0.5), rr = 56, q = b.yaw(-a + Math.PI / 2), w = (Math.PI - 0.5) * rr / n; b.box(Math.cos(a) * rr, y, Math.sin(a) * rr, w * 1.02, 0.9, 5, 0, q); b.box(Math.cos(a) * (rr + 2.6), y + 4.6, Math.sin(a) * (rr + 2.6), w * 1.02, 8.6, 1, b.chance(0.5) ? 7 : 1, q); b.box(Math.cos(a) * (rr - 2.4), y + 1.5, Math.sin(a) * (rr - 2.4), w * 1.02, 0.1, 0.1, 1, q); b.box(Math.cos(a) * (rr - 2.4), y + 0.9, Math.sin(a) * (rr - 2.4), 0.1, 1.2, 0.1, 1, q); if (b.chance(0.4)) b.box(Math.cos(a) * (rr + 1.6), y + 3, Math.sin(a) * (rr + 1.6), w * 0.42, 4.6, 0.8, 6, q); if (b.chance(0.09)) figure(b, Math.cos(a) * (rr - 1.6), y + 0.45, Math.sin(a) * (rr - 1.6), 2); } }
    for (let i = 0; i < 16; i++) { const a = r(Math.PI + 0.3, Math.PI * 2 - 0.3), c = a + r(-1.6, 1.6), y = Y + r(-36, 34); b.sag([Math.cos(a) * 54, y, Math.sin(a) * 54], [Math.cos(c) * 54, y + r(-14, 14), Math.sin(c) * 54], r(1, 9), r(0.05, 0.12), i === 4 ? 3 : 2, 10); }
    [-1, 1].forEach((s) => { const x = s * (wide ? 33 : 14); for (let i = 0; i < 4; i++) ribs(b, x + s * i * 3.2, -33 - i, 1.7, Y - 60, Y + 50, i % 2 ? 1 : 7); splinters(b, x - s * 1.6, Y - 24, Y + 24, -32, -s, 14); }); } yield;
  /* ---- 5: music. an instrument nobody was meant to be this close to: pipes with mouths, standing on their wind */
  { const Y = DEPTH.music; [-1, 1].forEach((s) => { for (let i = 0; i < 9; i++) { const rad = 1.1 + i * 0.32, x = s * ((wide ? 24 : 10.5) + i * 3.3 + i * i * 0.12), z = -38 - (i % 2) * 3.6 - i, h = 26 + i * 6; b.cyl(x, Y - 6 + h / 2, z, rad, h, i % 4 === 1 ? 7 : 0); b.cyl(x, Y - 9.4, z, rad * 0.62, 7, 1); b.box(x, Y - 4.4, z + rad * 0.86, rad * 1.25, 1.5, rad * 0.5, 6); b.box(x, Y - 3.3, z + rad * 0.98, rad * 1.5, 0.26, rad * 0.4, 1); b.cyl(x, Y - 6 + h, z, rad * 1.07, 0.7, 1); b.cyl(x, Y - 14, z, rad * 1.02, 1, 1); } b.box(s * (wide ? 42 : 24), Y - 19, -42, wide ? 48 : 30, 9, 16, 1); for (let i = 0; i < 24; i++) b.box(s * ((wide ? 20 : 9) + r(0, 34)), Y - 14.6 - r(0, 8), -34 + r(-1, 2), r(0.6, 4), r(0.5, 3), r(0.5, 2), b.chance(0.5) ? 0 : 1); duct(b, [[s * 60, Y - 24, -30], [s * (wide ? 30 : 13), Y - 25, -29], [s * (wide ? 26 : 11), Y - 34, -28], [s * (wide ? 25 : 10), Y - 70, -30]], 2, 0); }); } yield;
  /* ---- 6: the bottom that is not one: rings, closing */
  { for (let l = 0; l < 40; l++) { const y = -806 - l * 7.4, n = l < 14 ? 36 : 20, rr = 30 - l * 0.12; for (let i = 0; i < n; i++) { const a = (i + (l % 2) * 0.5) / n * T, q = b.yaw(-a + Math.PI / 2), w = T * rr / n; b.box(Math.cos(a) * (rr + 1.4), y - 3.6, Math.sin(a) * (rr + 1.4), w * 1.04, 7.3, 3, b.chance(0.3) ? 0 : b.chance(0.3) ? 7 : 1, q); if (l % 3 === 0) b.box(Math.cos(a) * (rr - 1.6), y, Math.sin(a) * (rr - 1.6), w * 1.04, 0.5, 4.4, 0, q); else if (b.chance(0.4)) b.box(Math.cos(a) * (rr - 0.4), y - r(1, 5), Math.sin(a) * (rr - 0.4), w * r(0.3, 0.8), r(1, 4), r(0.8, 2), b.chance(0.4) ? 0 : 1, q); } }
    for (let i = 0; i < 11; i++) { const a = i / 11 * T + r(-0.1, 0.1); b.cyl(Math.cos(a) * 27.6, -960, Math.sin(a) * 27.6, r(0.4, 1.2), 320, i % 3 ? 2 : 1); } } yield;
  /* What falls, falls slowly: a few pieces. They are in the well and not on the page: whoever falls faster falls past them, as past the walls. There are as many of them at every depth: each comes
     back 64 m further up or down, out of sight, over or under the middle of what one sees where it is. None is seen behind words */
  const bits = Array.from({ length: 22 }, () => ({ x: r(-16, 15) * X, z: -r(26, 52), y: r(0, 1), v: r(0.3, 1), s: r(0.12, 0.7), a: r(0, 6), w: r(-0.3, 0.3), l: r(1, 5) }));
  const live = (q, t, st, p) => { const d = p.look.map((v, i) => v - p.eye[i]), k = d[1] / Math.min(d[2], -20), wrap = (v) => v - Math.floor(v / 64 + 0.5) * 64; bits.forEach((b, i) => { const m = p.eye[1] + k * (b.z - p.eye[2]), a = b.a + t * b.w * 0.4, y = m + wrap(b.y * 64 - t * b.v * 0.7 - m); if (Paper.covers(onPage(q, p, st, [b.x, y, b.z]))) return; q.box(b.x, y, b.z, b.s, b.s * b.l, b.s * 0.6, 1, [0, 0, Math.sin(a / 2), Math.cos(a / 2)], 0.3 + i * 0.01); }); };
  return { bounds: { c: [0, 0, -40], r: 74 }, follow: 40, far: 86, haze: 5, sun: [-0.62, 0.56, 0.55], lamp: [-6, 10, -6], live };
}
const SETS = { home: shaft }; ['book', 'archive', 'wall', 'forum', 'music', 'descent', 'gate'].forEach((k) => { SETS[k] = shaft; });

/* ---------- front: past the door. Straight down the well, from its axis; it has no end, so it repeats ---------- */
const PIT = 44.4;
SETS.front = function* (b, wide) {
  const r = b.R, T = Math.PI * 2, at = (i, l) => A.rng(900 + i * 53 + ((l % 6) + 6) % 6 * 131);
  for (let l = -3; l < 34; l++) {
    const y = -836 - l * 7.4, n = 36, ledge = l % 3 === 0;
    for (let i = 0; i < n; i++) {
      const q = at(i, l), a = (i + (l % 2) * 0.5) / n * T, tw = b.yaw(-a + Math.PI / 2), rr = 30, w = T * rr / n, m = q() < 0.4 ? 0 : 5, x = Math.cos(a), z = Math.sin(a);
      b.box(x * (rr + 1.4), y - 3.6, z * (rr + 1.4), w * 1.04, 7.3, 3, m, tw, q());
      if (ledge) b.box(x * (rr - 1.6), y, z * (rr - 1.6), w * 1.02, 0.5, 4.4, q() < 0.62 ? 0 : 5, tw, q());
      if (q() < 0.34) { const o = q() * 3.4 + 0.8, h = q() * 3.6 + 1.2; b.box(x * (rr - o / 2), y - 1.4 - q() * 3, z * (rr - o / 2), w * (0.3 + q() * 0.6), h, o, q() < 0.5 ? 0 : 5, tw, q()); }
      if (ledge && q() < 0.3) { b.box(x * (rr - 3.7), y + 0.9, z * (rr - 3.7), w * 0.9, 0.08, 0.08, 1, tw, 0.4); b.box(x * (rr - 3.7), y + 0.5, z * (rr - 3.7), w * 0.9, 0.06, 0.06, 1, tw, 0.4); }
    }
    if (l % 5 === 4) yield;
  }
  for (let i = 0; i < 13; i++) { const a = i / 13 * T + r(-0.12, 0.12); b.cyl(Math.cos(a) * 27.6, -946, Math.sin(a) * 27.6, r(0.4, 1.3), 270, i % 3 ? 2 : 5); }
  /* what goes the whole way down: a few cables, and the plumb line, which from here is a line to the middle */
  for (let i = 0; i < 7; i++) { const a = r(0, T), k = r(9, 17); b.cyl(Math.cos(a) * k, -1036, Math.sin(a) * k, r(0.03, 0.08), 460, 1); }
  b.cyl(4.6, -1200, -3.1, 0.036, 900, 10);
  return { bounds: { c: [0, -870, 0], r: 60 }, follow: 34, far: 104, haze: 5, sun: [-0.5, 0.78, 0.3], lamp: [-6, 6, -6], live(q, t, S, p) { Well.down(q, S, p); } };
};

const POSES = (name, wide) => {
  const s = Paper.sunk, set = 'home', D = DEPTH, P = {
    front: { ...Well.pose(wide), set: 'front' }, home: { eye: [0, 0, 0], look: [0, -3, -60], fov: wide ? 0.86 : 0.98, roll: 0.3 },
    book: { eye: [0, D.book - s, 0], look: [0, D.book - 5 - s, -60], fov: wide ? 0.84 : 0.98, roll: 0.06 },
    archive: { eye: [0, D.archive + 20 - s, 2], look: [0, D.archive - 24 - s, -42], fov: wide ? 0.86 : 0.94, roll: -0.09 },
    wall: { eye: [0, D.wall, 0], look: [0, D.wall + 1, -60], fov: wide ? 0.8 : 0.96, roll: -0.035 },
    forum: { eye: [0, D.forum - s, 4], look: [0, D.forum - 1 - s, -60], fov: wide ? 0.86 : 0.98, roll: -0.05 },
    music: { eye: [0, D.music + 1 - s, 2], look: [0, D.music + 3 - s, -60], fov: wide ? 0.86 : 0.98, roll: 0.08 },
    descent: { eye: [3, -792, 2], look: [0, -1000, 0], fov: wide ? 0.98 : 1.16, roll: 0.2 }, gate: name === 'gate' ? Pool.pose() : null,
    'book~': { eye: [-6, D.book + 6, -8], look: [-14, D.book - 6, -50], fov: 0.8, roll: 0.1 }, 'archive~': { eye: [0, D.archive + 14, 0], look: [6, D.archive - 14, -40], fov: 0.9, roll: -0.1 },
    'wall~': { eye: [14, D.wall + 6, -10], look: [20, D.wall + 6, -60], fov: 0.8 }, 'forum~': { eye: [0, D.forum + 4, -8], look: [6, D.forum + 2, -60], fov: 0.7 }, 'music~': { eye: [8, D.music + 6, -4], look: [27, D.music + 6, -50], fov: 0.9 },
    'descent~': { eye: [4, -790, 2], look: [0, -1000, 0], fov: 0.9, roll: 0.3 }, 'me~': { eye: [-10, 30, -6], look: [34, 40, -60], fov: 0.9, roll: 0.3 },
  };
  return { set, ...(P[name] || P.home) };
};
