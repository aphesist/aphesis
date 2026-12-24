/* the city, outside and in: every place is built by the same few habits (a mass, panels hung on it, pipes run down it,
   plates laid through it), so it is one structure wherever the camera stands. Metres; y is up; nothing is to scale
   but the figure. A place is built in pieces of a few ms (each `yield` lets the page go on). Materials: 0 pale panel, 1 dark mass, 2 pipe, 3 the green line, 4 grid, 5 blank slab, 6 hole, 7 shade, 8 lamp. */
const SETS = {};

/* a hanging column: a dark core, panels of many sizes on its faces, pipes down its corners, and an end that frays */
function column(b, x, z, w, top, end, rich, o) {
  o = o || {}; const r = b.R, d = w * r(0.7, 1.15), h = top - end;
  b.box(x, (top + end) / 2, z, w, h, d, 1);
  let y = top; while (y > end + 1) {
    const ph = r(2, 9) * (rich ? 1 : 1.9), pw = w * r(0.35, 1.12), off = (w - pw) * r(-0.6, 0.6), pale = b.chance(o.pale === undefined ? 0.46 : o.pale);
    b.box(x + off, y - ph / 2, z + d * r(0.02, 0.2), pw, ph * r(0.72, 0.98), d * r(0.98, 1.24), pale ? 0 : b.chance(0.3) ? 7 : 1);
    if (rich && b.chance(0.4)) b.box(x + w * r(-0.5, 0.5), y - ph * r(0.2, 0.8), z + d * 0.62, w * r(0.12, 0.34), ph * r(0.2, 0.5), d * r(0.12, 0.34), b.chance(0.6) ? 0 : 1);
    if (rich && b.chance(0.34)) b.box(x, y, z, w * r(1.12, 1.5), r(0.18, 0.5), d * r(1.15, 1.6), b.chance(0.5) ? 0 : 1);
    y -= ph;
  }
  const n = rich ? b.I(4, 8) : b.I(1, 2);
  for (let i = 0; i < n; i++) { const px = x + w * r(-0.62, 0.62), pz = z + d * r(0.52, 0.72), pr = w * r(0.018, rich ? 0.055 : 0.05), e = end - r(-0.35, 0.18) * Math.min(h, 60) * 0.4; b.cyl(px, (top + e) / 2, pz, pr, top - e, 2); }
  if (rich) { const k = b.I(1, 3); for (let i = 0; i < k; i++) drop(b, x + w * r(-0.6, 0.6), z + d * r(0.62, 0.9), w * 0.6, top, end - r(-0.2, 0.3) * 30, w * r(0.016, 0.045), b.chance(0.75) ? 2 : 0); const f = b.I(2, 5); for (let i = 0; i < f; i++) fan(b, x + w * r(-0.5, 0.5), U.lerp(end, Math.min(top, 60), r(0.4, 1)), z + d * 0.6, w * r(0.9, 2.3), b.I(3, 6), b.chance(0.7)); }
  /* the ends hang on below: rods, a last cabin, a loose plate */
  const m = rich ? b.I(3, 7) : b.I(1, 3);
  for (let i = 0; i < m; i++) { const px = x + w * r(-0.42, 0.42), l = r(2, rich ? 15 : 22), pw = w * r(0.04, 0.24); b.box(px, end - l / 2, z + d * r(-0.3, 0.4), pw, l, pw * r(0.6, 1.4), b.chance(0.3) ? 0 : 1); if (rich && b.chance(0.5)) b.box(px, end - l * r(0.4, 0.9), z + d * 0.2, pw * r(1.4, 2.6), l * r(0.1, 0.3), pw * 1.6, b.chance(0.5) ? 0 : 1); }
}
/* a pipe that comes down the outside of something, and cannot do it in one line */
function drop(b, x, z, w, top, end, rad, m) {
  const r = b.R, p = [[x, top, z]]; let y = top, X = x;
  while (y > end + 8) { y -= r(9, 46); p.push([X, y, z]); const s = (b.chance(0.5) ? 1 : -1) * w * r(0.15, 0.6), h = Math.abs(s) * r(0.7, 1.4); X = U.clamp(X + s, x - w, x + w); y -= h; p.push([X, y, z + r(-0.4, 0.4)]); }
  p.push([X, end, z]); b.run(p, rad, m === undefined ? 2 : m, rad * 3);
}
/* struts, spreading from one point the way branches do, and what they carry */
function fan(b, x, y, z, l, n, up) {
  const r = b.R; let tip = null;
  for (let i = 0; i < n; i++) { const a = U.lerp(-1.25, 1.25, (i + r(0.2, 0.8)) / n), k = l * r(0.6, 1.1), e = [x + Math.sin(a) * k, y + Math.cos(a) * k * (up ? 1 : -1) * 0.8, z + r(-0.3, 0.3) * l]; b.beam([x, y, z], e, r(0.16, 0.5) * l / 9, r(0.16, 0.5) * l / 9, b.chance(0.6) ? 0 : 1); if (tip && b.chance(0.7)) b.beam(tip, e, 0.12 * l / 9, 0.12 * l / 9, 0); if (b.chance(0.3)) b.box(e[0], e[1], e[2], r(0.8, 2.6) * l / 9, r(0.4, 1.8) * l / 9, r(0.8, 2) * l / 9, b.chance(0.5) ? 0 : 1); tip = e; }
}
const turn = (q, v) => { const c = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]], t = c(q, v).map((x, i) => x + q[3] * v[i]), u = c(q, t); return v.map((x, i) => x + 2 * u[i]); };
/* somebody: a body, a head, four limbs, each a stroke. `p` leans them: [body, arm, arm, leg, leg] in radians */
function body(b, x, y, z, h, p, face) {
  const k = h / 1.8, m = 1, s = Math.sin, c = Math.cos, up = [s(p[0]), c(p[0])], at = (l) => [x + up[0] * l * k, y + up[1] * l * k, z], hip = at(0), neck = at(0.62), limb = (o, a, l, w) => { const e = [o[0] + s(a) * l * k, o[1] - c(a) * l * k, z + face * 0.05]; b.beam(o, e, w * k, w * k, m, 0.4); return e; };
  b.beam(hip, neck, 0.3 * k, 0.2 * k, m, 0.4); b.box(neck[0] + up[0] * 0.17 * k, neck[1] + up[1] * 0.17 * k, z, 0.2 * k, 0.24 * k, 0.2 * k, m, undefined, 0.4);
  const e1 = limb(at(0.54), p[1], 0.32, 0.1), e2 = limb(at(0.54), p[2], 0.32, 0.1); limb(e1, p[1] * 0.4 + 0.3, 0.3, 0.08); limb(e2, p[2] * 0.4 - 0.2, 0.3, 0.08);
  const k1 = limb(hip, p[3], 0.44, 0.15), k2 = limb(hip, p[4], 0.44, 0.15); limb(k1, p[3] * 0.4 - 0.25, 0.46, 0.11); limb(k2, p[4] * 0.4 - 0.1, 0.46, 0.11);
}
/* the thicket up there: beams, pipes and catwalks from everywhere to everywhere */
function thicket(b, n, x0, x1, y0, y1, z0, z1, k) {
  const r = b.R; k = k || 1;
  for (let i = 0; i < n; i++) {
    const x = r(x0, x1), y = y0 + (y1 - y0) * Math.pow(b.r(), 0.7), z = r(z0, z1), l = r(6, 44) * k, t = b.r();
    if (t < 0.34) b.box(x, y, z, l, r(0.3, 1.7) * k, r(0.4, 2.4) * k, b.chance(0.5) ? 1 : 0);
    else if (t < 0.52) b.pipe([x - l / 2, y, z], [x + l / 2, y + r(-1, 1) * l * 0.05, z + r(-6, 6)], r(0.12, 0.6) * k, 2);
    else if (t < 0.62) b.box(x, y, z, r(0.4, 2) * k, r(0.4, 1.4) * k, l, 1);
    else if (t < 0.76) { const a = r(-0.9, 0.9); b.beam([x, y, z], [x + Math.sin(a) * l * 0.8, y + Math.cos(a) * l * 0.6, z + r(-4, 4)], r(0.25, 0.9) * k, r(0.25, 0.9) * k, b.chance(0.5) ? 0 : 1); }
    else if (t < 0.9) { const w = r(2, 9) * k; b.box(x, y, z, w, r(1.4, 7) * k, r(2, 6) * k, b.chance(0.42) ? 0 : 1); b.box(x, y - r(2, 6) * k, z, w * r(0.2, 0.7), r(2, 8) * k, r(1, 3) * k, 1); }
    else b.sag([x - l / 2, y, z], [x + l / 2, y + r(-3, 3), z + r(-8, 8)], r(1, 7) * k, r(0.05, 0.16) * k, 2, 7);
  }
}
/* a lattice between four posts */
function girder(b, x, z, w, d, y0, y1, step, t, m) {
  [[-1, -1], [1, -1], [-1, 1], [1, 1]].forEach(([i, j]) => b.box(x + i * w / 2, (y0 + y1) / 2, z + j * d / 2, t * 1.7, y1 - y0, t * 1.7, m));
  let k = 0; for (let y = y0; y < y1; y += step, k++) {
    [-1, 1].forEach((j) => { b.box(x, y, z + j * d / 2, w, t, t, m); b.beam([x - w / 2, y, z + j * d / 2], [x + w / 2, y + step, z + j * d / 2], t * 0.6, t * 0.6, m); if (k % 2) b.beam([x + w / 2, y, z + j * d / 2], [x - w / 2, y + step, z + j * d / 2], t * 0.6, t * 0.6, m); });
    [-1, 1].forEach((i) => { b.box(x + i * w / 2, y, z, t, t, d, m); b.beam([x + i * w / 2, y, z - d / 2], [x + i * w / 2, y + step, z + d / 2], t * 0.6, t * 0.6, m); });
  }
}

/* ---------- the home: the city hangs over nothing ---------- */
SETS.home = function* (b, wide) {
  const r = b.R, X = wide ? 25 : 8.6;   /* half of what is seen at 30 m */
  /* far, the thousand columns, ending at the height of the eye */
  for (let i = 0; i < 330; i++) { const z = -r(150, 560), x = r(-1, 1) * -z * (wide ? 0.98 : 0.36), w = r(3, 9.5); column(b, x, z, w, r(70, 230), r(-24, 26) * (0.35 + b.r()), false, { pale: 0.3 }); if (i % 60 === 59) yield; }
  thicket(b, 760, wide ? -330 : -130, wide ? 330 : 130, 24, 190, -420, -150, 1.7); yield;
  /* the middle ones, each somebody's whole life */
  const mids = wide ? [[-62, -96, 8.5, -26], [-49, -112, 5, -9], [-34, -92, 6.2, -46], [-24, -128, 7, -12], [-11, -118, 5.2, -36], [3, -140, 8, -16], [15, -104, 4.4, -18], [26, -96, 7.2, -48], [38, -122, 5, -8], [47, -98, 4.6, -30], [66, -110, 9, -34], [79, -120, 6, -52], [-80, -120, 8, -30]]
    : [[-30, -104, 7, -30], [-17, -92, 5, -58], [-7, -124, 6, -20], [6, -112, 4.6, -44], [16, -96, 5.4, -66], [30, -110, 7, -26]];
  for (const [x, z, w, e] of mids) { column(b, x, z, w, 120, e + r(-3, 3), true, { pale: 0.5 }); if (b.chance(0.7)) column(b, x + w * r(0.7, 1) * (b.chance(0.5) ? 1 : -1), z - r(1, 6), w * r(0.35, 0.6), 120, e + r(4, 24), true); yield; }
  thicket(b, 200, wide ? -110 : -44, wide ? 110 : 44, 16, 74, -150, -78, 0.8); yield;
  for (let i = 0; i < 150; i++) fan(b, r(-1, 1) * (wide ? 105 : 42), r(14, 66), -r(80, 150), r(5, 17), b.I(3, 7), b.chance(0.7)); yield;
  for (let i = 0; i < 90; i++) { const x = r(-1, 1) * (wide ? 100 : 40), z = -r(78, 140), y = r(18, 60), l = r(8, 30), q = r(2, 9) * (b.chance(0.5) ? 1 : -1); b.run([[x, y, z], [x + l * 0.4, y, z], [x + l * 0.4 + Math.abs(q), y + q, z], [x + l, y + q, z], [x + l, y + q - r(8, 30), z]], r(0.12, 0.5), 2); } yield;
  /* right, close: a tower of white rooms, each placed: [middle, top, width, height, what], in pixels of a 1440 x 900 page */
  const tz = -36, U1 = 24.1, sx = wide ? 1 : 0.46, tower = (px) => ((px - 1226) * sx) / U1 + (wide ? 21 : 7.6), T = [[1248, -8, 78, 96, 0], [1250, 94, 70, 104, 0], [1176, 40, 52, 120, 1], [1306, 20, 40, 150, 1], [1218, 204, 78, 182, 0], [1296, 214, 46, 70, 0], [1300, 296, 52, 96, 7], [1158, 190, 36, 170, 1], [1232, 398, 190, 20, 0], [1186, 426, 104, 40, 0], [1286, 440, 86, 46, 0], [1180, 494, 100, 108, 0], [1280, 500, 80, 90, 1], [1232, 606, 180, 14, 0], [1160, 634, 84, 118, 0], [1262, 642, 74, 92, 7], [1160, 760, 80, 150, 0], [1254, 748, 66, 170, 1], [1310, 640, 40, 190, 1]];
  b.box(tower(1226), 0, tz, 6.4 * sx, 120, 3.4, 1);
  T.forEach(([px, py, w, h, m], i) => { const Y = (450 - py - h / 2) / U1; b.box(tower(px), Y, tz + 1.4 + (i % 4) * 0.42, w * sx / U1, h / U1, 3 + (i % 3), m, undefined, m === 0 && w * h > 9000 ? 0.61 : undefined); if (m === 0 && h > 60) { b.box(tower(px + w * 0.5 + 5), Y + h * 0.2 / U1, tz + 2.6, 8 * sx / U1, h * 0.7 / U1, 1.6, 1); b.box(tower(px - w * 0.3), Y - h * 0.5 / U1 - 0.1, tz + 3.2, w * 0.3 * sx / U1, 0.3, 2, 1); } });
  for (let i = 0; i < 9; i++) b.cyl(tower(1226 + r(-104, 104)), r(-6, 6), tz + r(2.8, 4.2), r(0.05, 0.17) * (wide ? 1 : 0.7), 110, 2);
  for (let i = 0; i < 3; i++) drop(b, tower(r(1130, 1200)), tz + r(4.2, 4.8), 1.8 * sx, 34, -34, r(0.08, 0.17), 2);
  for (let i = 0; i < 12; i++) fan(b, tower(r(1130, 1320)), r(-16, 18), tz + 3, r(1.6, 4.4) * sx, 4, b.chance(0.5));
  for (let i = 0; i < 12; i++) b.box(tower(1128 - r(0, 50)), r(-14.6, -13.2), tz + r(1, 3), r(2, 5) * sx, r(0.03, 0.09), 0.1, 1); yield;
  /* left, closer: the shaft of a lift whose cabin has lost its cable, and the pillar beside it */
  const lx = wide ? -22.7 : -8.5, lz = -30, lw = wide ? 4.5 : 1.6, pw = wide ? 2.9 : 1;
  for (let i = 0; i < 6; i++) b.cyl(lx + lw * r(-0.45, 0.45), 0, lz - r(2.4, 4), r(0.2, 0.5) * (wide ? 1 : 0.5), 90, b.chance(0.6) ? 2 : 1);
  b.box(lx - 0.6, 0, lz - 5.6, lw * 1.5, 90, 2, 1); thicket(b, 70, lx - lw, lx + lw * 0.5, -30, 30, lz - 4.8, lz - 2.6, 0.12);
  girder(b, lx, lz, lw, 3.6, -30, 30, wide ? 5.2 : 3.4, wide ? 0.19 : 0.1, 0);
  const nq = (q) => { const n = Math.hypot(...q); return q.map((v) => v / n); }, tilt = nq([0.14, 0.2, 0.21, 0.94]);
  if (wide) { b.box(lx + 1.15, 0.5, lz + 2.4, 2.5, 4.3, 2.3, 7, tilt, 0.31); [[-1, 1], [1, 1], [1, -1], [-1, -1]].forEach(([i, j]) => { const o = turn(tilt, [i * 1.25, 0, j * 1.15]); b.box(lx + 1.15 + o[0], 0.5 + o[1], lz + 2.4 + o[2], 0.17, 4.5, 0.17, 1, tilt, 0.32); }); [-1, 1].forEach((k) => { const o = turn(tilt, [0, k * 2.2, 0]); b.box(lx + 1.15 + o[0], 0.5 + o[1], lz + 2.4 + o[2], 2.75, 0.26, 2.55, k > 0 ? 1 : 0, tilt, 0.32); }); }
  b.box(lx + lw * 0.5 + pw * 0.5 + 0.35, 0, lz - 0.6, pw, 90, 2.6, 5, undefined, 0.61);
  /* the line that goes on through all of it, the colour of the way out */
  b.cyl(wide ? -34.6 : -17.4, 20, -88, 0.16, 140, 3);
  /* somebody has been let go. they fall as slowly as anything does here, and are let go again */
  const live = (q, t) => { if (!wide) return; const k = (t % 240) / 240, y = -9.4 - k * 26, a = 1.1 + t * 0.02; body(q, -19.6 + k * 1.4, y, -40, 2, [a, a + 1.9, a - 2.4, a + 0.7, a - 0.5], 1); };
  if (wide) { const o0 = [lx + 2.2, -2.2, lz + 4]; let p = o0; const e = [-20.6, -9, -39.6]; for (let i = 1; i < 34; i++) { const t = i / 33, c = [U.lerp(o0[0], e[0], Math.pow(t, 0.75)) + Math.sin(i * 1.7) * 0.1 * (1 - t), U.lerp(o0[1], e[1], Math.pow(t, 1.7)) + Math.sin(i * 2.3) * 0.05, U.lerp(o0[2], e[2], t)]; if (i % 5 < 3 || i < 12) b.pipe(p, c, 0.02 + 0.045 * (1 - t), 9); p = c; } for (let i = 0; i < 26; i++) b.box(o0[0] + r(-0.9, 0.8), o0[1] - r(-0.3, 0.8), lz + 4.2, r(0.04, 0.34), r(0.04, 0.16), 0.1, 9); }
  return { bounds: { c: [0, 10, -90], r: 130 }, far: 330, sun: [-0.42, 0.5, 0.76], lamp: [wide ? 14 : 5, -4, -70], live };
};

/* ---------- book: a stair between two blank slabs ---------- */
SETS.book = function* (b, wide) {
  const r = b.R, g = 2.15;
  for (const s of [-1, 1]) {
    b.box(s * (g + 21), -7, -2, 42, 14, 62, 5, undefined, s > 0 ? 0.2 : 0.7);
    for (let i = 0; i < 46; i++) { const z = r(-32, 28), y = r(-13, -0.6); b.box(s * (g - r(0, 0.3)), y, z, r(0.2, 0.9), r(0.5, 3.4), r(0.6, 5), b.chance(0.5) ? 0 : 1); }
    for (let i = 0; i < 8; i++) b.pipe([s * (g - 0.3), -r(1, 12), -33], [s * (g - 0.3), -r(1, 12), 29], r(0.07, 0.24), 2);
    /* what the slabs stand among, seen past their far edges */
    for (let i = 0; i < 90; i++) { const x = s * (g + 42.5 + r(0, 16)), z = r(-60, 40), h = r(10, 60); b.box(x, -r(4, 26) - h / 2, z, r(1, 6), h, r(1, 7), b.chance(0.45) ? 0 : 1); }
    b.box(s * (g + 42.2), -3, -2, 0.7, 2.2, 62, 0); for (let i = 0; i < 26; i++) b.box(s * (g + 42.8), -r(1, 10), r(-32, 28), r(0.3, 1.4), r(0.6, 3), r(0.6, 5), b.chance(0.5) ? 0 : 1); yield;
  }
  for (let i = 0; i < 74; i++) { const z = 30 - i * 0.86; b.box(0, -13.6 + i * 0.185 - 4, z, g * 2 - 0.5, 8, 0.86, i % 9 === 4 ? 0 : 0, undefined, (i * 0.37) % 1); if (i % 9 === 0) b.box(0, -13.6 + i * 0.185, z, g * 2, 0.34, 0.4, 1); }
  b.box(-g + 1.1, -13.2 + 34 * 0.185, 30 - 34 * 0.86, 0.5, 0.22, 7, 3); b.pipe([g - 0.7, -12.2, 30], [g - 0.7, 1.6, -34], 0.07, 1);
  b.box(0, 0.5, -36, 90, 3, 5, 1); thicket(b, 60, -50, 50, -8, 1.4, -48, -36, 0.5);
  thicket(b, 40, -52, 52, -20, -10, 31, 44, 0.5);
  return { bounds: { c: [0, -6, -2], r: 58 }, far: 150, sun: [-0.5, 0.78, 0.34], lamp: [0, 5, -20], grey: 0.25 };
};

/* ---------- descent: straight down ---------- */
SETS.descent = function* (b) {
  const r = b.R, RAD = 19, N = 34;
  for (let l = 0; l < 26; l++) {
    const y = -l * 9.2 - r(0, 1), sub = l > 14 ? 17 : N;
    for (let i = 0; i < sub; i++) {
      const a = (i + (l % 2) * 0.5) / sub * Math.PI * 2, w = 2 * Math.PI * RAD / sub, q = b.yaw(-a + Math.PI / 2), p = (rr, yy) => [Math.cos(a) * rr, yy, Math.sin(a) * rr];
      const put = (rr, yy, ww, hh, dd, m) => { const c = p(rr, yy); b.box(c[0], c[1], c[2], ww, hh, dd, m, q); };
      put(RAD + r(0.6, 1.6), y - 4.6, w * 1.03, 9, 2.4, b.chance(0.42) ? 0 : b.chance(0.4) ? 7 : 1);
      if (b.chance(0.62)) put(RAD - r(0.1, 0.9), y - r(1, 7), w * r(0.3, 0.86), r(1, 5), r(0.6, 1.8), b.chance(0.5) ? 0 : 1);
      if (l < 15 && b.chance(0.5)) { const c = p(RAD - r(0.3, 1), y - 4.6); b.cyl(c[0], c[1], c[2], r(0.08, 0.32), r(5, 22), 2); }
      put(RAD - 0.9, y, w * 1.02, 0.34, 3.4, i % 7 === l % 7 ? 1 : 0);
      if (l < 9) { put(RAD - 2.5, y + 0.85, w * 1.02, 0.07, 0.07, 1); put(RAD - 2.5, y + 0.4, 0.09, 0.9, 0.09, 1); }
    }
    if (l && l % 3 === 1) { const a = r(0, 6.28), s = r(-0.5, 0.5); b.beam([Math.cos(a) * RAD, y, Math.sin(a) * RAD], [Math.cos(a + Math.PI + s) * RAD, y - r(-3, 3), Math.sin(a + Math.PI + s) * RAD], r(0.5, 1.6), r(0.3, 0.8), b.chance(0.5) ? 0 : 1); }
    if (l % 4 === 3) yield;
  }
  /* a stair wound round the wall, and the green line down the middle of nothing */
  for (let i = 0; i < 260; i++) { const a = i * 0.075, q = b.yaw(-a + Math.PI / 2), rr = RAD - 3.4; b.box(Math.cos(a) * rr, 2 - i * 0.42, Math.sin(a) * rr, 1.5, 0.16, 2, i % 40 === 7 ? 3 : 0, q, (i * 0.37) % 1); }
  b.cyl(Math.cos(2.5) * (RAD - 5.4), -120, Math.sin(2.5) * (RAD - 5.4), 0.13, 260, 3);
  return { bounds: { c: [0, -50, 0], r: 66 }, far: 150, sun: [-0.22, 0.95, 0.18], lamp: [0, -34, 0], grey: 0.1 };
};

/* ---------- front: past the door. A wall of it, seen from across the void; the floors are drawn by front.js ---------- */
SETS.front = function* (b, wide) {
  const r = b.R, X = wide ? 62 : 22;
  for (let i = 0; i < 260; i++) { const z = -r(190, 420), x = r(-1, 1) * -z * (wide ? 0.62 : 0.24); column(b, x, z, r(3, 9), 190, r(-70, 30), false, { pale: 0.36 }); if (i % 50 === 49) yield; }
  let x = -X; while (x < X) { const w = r(3.4, 9.5), e = -r(6, 40) + (Math.abs(x) < X * 0.5 ? 12 : 0); if (b.chance(0.8)) column(b, x + w / 2, -r(112, 134), w, 70, e, true, { pale: 0.52 }); x += w + (b.chance(0.35) ? r(2, 8) : r(-0.6, 0.6)); yield; }
  thicket(b, wide ? 150 : 60, -X, X, 6, 44, -150, -118, 0.5);
  for (let i = 0; i < 40; i++) fan(b, r(-X, X), r(4, 40), -r(108, 126), r(3, 9), b.I(3, 6), b.chance(0.6)); yield;
  /* two nearer masses at the sides, that the view passes between */
  [-1, 1].forEach((s) => { for (let i = 0; i < 4; i++) column(b, s * ((wide ? 37 : 12.6) + i * (wide ? 4.4 : 1.6)), -66 - i * 5, wide ? r(3, 5) : r(1.2, 2), 60, -r(4, 34), true, { pale: 0.44 }); });
  b.cyl(wide ? 33.4 : 11.6, 0, -64, 0.13, 120, 3);
  return { bounds: { c: [0, 4, -122], r: 78 }, far: 250, sun: [-0.42, 0.5, 0.76], lamp: [wide ? -20 : -6, 6, -90], grey: 0.5 };
};

/* ---------- archive: a store with no end, its drawers half open ---------- */
SETS.archive = function* (b, wide) {
  const r = b.R, X = wide ? 15 : 8.4;
  for (const s of [-1, 1]) {
    for (let l = 0; l < 15; l++) { let z = 8; while (z > -260) { const w = z > -90 ? r(2.4, 6.4) : r(5, 14), y = -14 + l * 2.5, out = Math.pow(b.r(), 3) * 3.4, m = b.chance(0.58) ? 0 : b.chance(0.4) ? 7 : 1;
      b.box(s * (X + 3 - out), y, z - w / 2, 6, 2.2, w * 0.95, m); if (z > -70) { b.box(s * (X - out - 0.06), y + 0.25, z - w / 2, 0.12, 0.5, Math.min(1.7, w * 0.4), b.chance(0.12) ? 3 : 1); if (out > 0.7) b.box(s * (X + 0.5), y + 1.2, z - w / 2, 0.6, 0.16, w, 1); } z -= w; } if (l % 4 === 3) yield; }
    for (let i = 0; i < 30; i++) b.box(s * (X - 0.2), 4, 6 - i * 8.4, 0.5, 40, 0.5, 1);
    for (let i = 0; i < 5; i++) b.pipe([s * (X - r(0.4, 1)), r(-12, 22), 10], [s * (X - r(0.4, 1)), r(-12, 22), -260], r(0.08, 0.3), 2);
    /* the ladder that runs on rails */
    b.box(s * (X - 1.1), 3, -17 - s * 9, 0.14, 34, 0.14, 1); b.box(s * (X - 1.1), 3, -18.3 - s * 9, 0.14, 34, 0.14, 1); for (let i = 0; i < 36; i++) b.box(s * (X - 1.1), -13 + i * 0.95, -17.65 - s * 9, 0.1, 0.1, 1.3, 1); yield;
  }
  for (let i = 0; i < 26; i++) { const z = 4 - i * 10; b.box(0, 24 + r(-1, 1), z, X * 2, 1.1, 1.3, b.chance(0.5) ? 0 : 1); b.box(0, -15.6, z, X * 2, 0.5, 9.4, i % 2 ? 0 : 7); }
  thicket(b, 70, -X, X, 18, 30, -160, -20, 0.6);
  return { bounds: { c: [0, 2, -40], r: 62 }, far: 150, sun: [-0.35, 0.62, 0.7], lamp: [0, 6, -30], grey: 0.12 };
};

/* ---------- wall: a tunnel, lit from its far end ---------- */
SETS.wall = function* (b) {
  const r = b.R, RAD = 13, N = 17;
  for (let k = 0; k < 44; k++) {
    const z = 6 - k * 6.4, far = k > 20;
    for (let i = 0; i < N; i++) {
      const a = lerpA(-0.26, Math.PI + 0.26, (i + 0.5) / N), w = (Math.PI + 0.52) * RAD / N, q = [0, 0, Math.sin((a - Math.PI / 2) / 2), Math.cos((a - Math.PI / 2) / 2)], at = (rr) => [Math.cos(a) * rr, Math.sin(a) * rr];
      const c = at(RAD + 1); b.box(c[0], c[1], z - 3, w * 1.03, 2, 6.1, b.chance(0.5) ? 0 : b.chance(0.5) ? 7 : 1, q);
      const e = at(RAD - 0.2); b.box(e[0], e[1], z, w * 1.04, 0.9, 0.7, 1, q);
      if (!far && b.chance(0.34)) { const g = at(RAD - 0.3); b.box(g[0], g[1], z - r(1.4, 4.6), w * r(0.3, 0.8), r(0.3, 0.9), r(0.8, 3), b.chance(0.5) ? 0 : 1, q); }
    }
    b.box(0, -4.6, z - 3, 17, 0.6, 6.2, k % 3 ? 7 : 0); b.box(-7.4, -3.6, z - 3, 3.6, 1.5, 6.3, 0); b.box(7.4, -3.6, z - 3, 3.6, 1.5, 6.3, 0);
    if (!far) { b.box(-1.7, -4.2, z - 3, 0.2, 0.2, 6.3, 1); b.box(1.7, -4.2, z - 3, 0.2, 0.2, 6.3, 1); b.box(0, -4.3, z - 1.5, 4.6, 0.12, 0.5, 1); b.box(0, -4.3, z - 4.5, 4.6, 0.12, 0.5, 1); }
    if (k % 10 === 9) yield;
  }
  for (let i = 0; i < 15; i++) { const a = r(0.1, Math.PI - 0.1), rr = RAD - r(0.6, 1.2); b.pipe([Math.cos(a) * rr, Math.sin(a) * rr, 10], [Math.cos(a) * rr, Math.sin(a) * rr, -270], r(0.09, 0.38), i === 4 ? 3 : 2); }
  return { bounds: { c: [0, 3, -34], r: 52 }, far: 170, sun: [-0.3, 0.42, -0.86], lamp: [0, 3, -60], grey: 0.05 };
};
function lerpA(a, c, k) { return a + (c - a) * k; }

/* ---------- forum: bridges, one behind another ---------- */
SETS.forum = function* (b, wide) {
  const r = b.R, X = wide ? 34 : 13;
  for (const s of [-1, 1]) for (let i = 0; i < 30; i++) { const z = -14 - i * r(7, 11), w = r(5, 13); column(b, s * (X + r(0, 9) + i * (wide ? 1.7 : 0.8)), z, w, 90, -90, i < 9, { pale: 0.56 }); if (i % 5 === 4) yield; }
  const deck = (y, z, w, t, m) => {
    const L = X + 14; b.box(0, y, z, L * 2, t, w, m); b.box(0, y + t * 0.5 + 0.06, z + w / 2 - 0.1, L * 2, 0.22, 0.2, 1); b.box(0, y + 1.15, z + w / 2 - 0.1, L * 2, 0.07, 0.07, 1); b.box(0, y - t * 1.5, z, L * 2, t * 0.34, w * 0.5, 1);
    for (let x = -L; x < L; x += 2.7) { b.box(x, y + 0.6, z + w / 2 - 0.1, 0.07, 1.1, 0.07, 1); b.beam([x, y - t * 0.4, z + w * 0.3], [x + 2.7, y - t * 1.5, z + w * 0.3], 0.16, 0.16, 1); b.beam([x + 2.7, y - t * 0.4, z + w * 0.3], [x, y - t * 1.5, z + w * 0.3], 0.16, 0.16, 1); }
    for (let i = 0; i < 6; i++) b.box(r(-L, L), y - t, z + w * r(0.1, 0.5), r(1, 5), r(0.6, 2), r(0.6, 1.8), b.chance(0.6) ? 0 : 1);
  };
  deck(-8.2, -24, 3.6, 1.1, 0); deck(9.4, -37, 5, 1.5, 0); deck(-21, -46, 6, 1.8, 0); deck(23, -62, 6, 2, 7); deck(-2.6, -78, 6, 1.9, 0); deck(-36, -92, 8, 2.4, 0); deck(39, -110, 8, 2.6, 0); deck(12, -132, 8, 2.6, 0); deck(-18, -160, 9, 3, 0); deck(56, -170, 9, 3, 0); yield;
  b.box(0, -7.5, -22.15, (X + 14) * 2, 0.16, 0.1, 3);
  for (let i = 0; i < 26; i++) { const z = -r(20, 130); b.sag([-X - 4, r(-10, 50), z], [X + 4, r(-10, 50), z - r(-8, 8)], r(2, 16), r(0.05, 0.13), 2, 12); } yield;
  for (let i = 0; i < 60; i++) { const z = -r(190, 420); column(b, r(-1, 1) * -z * (wide ? 0.9 : 0.4), z, r(5, 13), 260, -r(-60, 200), false, { pale: 0.3 }); }
  return { bounds: { c: [0, 0, -60], r: 86 }, far: 210, sun: [-0.5, 0.62, 0.6], lamp: [0, -4, -34], grey: 0.4 };
};

/* ---------- music: what the city breathes and swallows through ---------- */
SETS.music = function* (b, wide) {
  const r = b.R, X = wide ? 27 : 10.5;
  const run = (a, c, rad, m) => { const d = c.map((v, i) => v - a[i]), l = Math.hypot(...d); b.pipe(a, c, rad, m); const n = Math.max(2, Math.floor(l / r(4, 9))); for (let i = 0; i <= n; i++) { const t = i / n, w = 0.28 * rad + 0.12; b.pipe(a.map((v, j) => v + d[j] * (t - w / l)), a.map((v, j) => v + d[j] * (t + w / l)), rad * 1.16, m === 3 ? 3 : i % 3 ? 2 : 1); } };
  for (const s of [-1, 1]) { let x = X * 0.8; for (let i = 0; i < 9; i++) { const rad = r(0.7, 2.7); x += rad; run([s * x, -40, -22 - r(0, 7)], [s * x, 40, -22 - r(0, 7)], rad, i === 2 && s > 0 ? 3 : b.chance(0.7) ? 2 : 0); x += rad * r(0.7, 1.05); } yield; }
  for (let i = 0; i < 8; i++) { const top = i % 2 === 0, rad = r(0.6, 1.9), y = (top ? 13.6 : -13.4) + (top ? 1 : -1) * Math.floor(i / 2) * 3.2; run([-60, y, -26 - r(0, 5)], [60, y, -26 - r(0, 5)], rad, b.chance(0.8) ? 2 : 0); }
  for (let i = 0; i < 22; i++) { const x = r(-X * 1.4, X * 1.4), y = b.chance(0.5) ? r(9, 24) : r(-24, -10); b.box(x, y, -23 - r(0, 6), r(1.4, 5), r(1.2, 4), r(2, 5), b.chance(0.6) ? 0 : 1); }
  b.box(0, 0, -46, 160, 120, 4, 7); for (let i = 0; i < 240; i++) b.box(r(-60, 60), r(-34, 34), -43.6, r(1, 9), r(0.8, 7), r(0.6, 3), b.chance(0.5) ? 0 : b.chance(0.5) ? 7 : 1);
  return { bounds: { c: [0, 0, -28], r: 46 }, far: 130, sun: [-0.44, 0.5, 0.75], lamp: [X * 0.7, 0, -12], grey: 0.1 };
};

/* where the camera stands. `name~` is the place as it is seen through the φ, from the home, while its door is touched. */
const POSES = (name, wide, st, size, ms) => {
  const P = {
    home: wide ? { eye: [0, 0, 0], look: [0, 1.5, -100], fov: 0.96 } : { eye: [0, 0, 0], look: [0, 0, -100], fov: 1.06 },
    book: wide ? { eye: [0, 50, 15], look: [0, 0, -3.4], fov: 0.82 } : { eye: [2.1, 56, 7], look: [2.1, 0, -1], fov: 0.86, roll: Math.PI / 2 },
    'book~': { eye: [0, 3, 27], look: [0, -4, -14], fov: 1.15, set: 'book' },
    descent: { eye: [2.2, 8, 1.6], look: [0, -100, 0], fov: wide ? 1.12 : 1.32 }, gate: name === 'gate' ? Shut.pose(ms) : null,
    front: { eye: [0, 0, 0], look: [0, 0.5, -100], fov: 0.62 },
    'descent~': { eye: [4, 6, 2], look: [0, -100, 0], fov: 0.95, set: 'descent' },
    archive: { eye: [0, 1, 6], look: [0, 1.8, -60], fov: wide ? 0.98 : 1.06 },
    'archive~': { eye: [2, 2, -2], look: [-5, 3, -40], fov: 1.0, set: 'archive' },
    wall: { eye: [0, 0.4, 4], look: [0, 2.2, -60], fov: wide ? 1.02 : 1.12 },
    'wall~': { eye: [0, 0, 2], look: [0, 2, -60], fov: 0.9, set: 'wall' },
    forum: { eye: [0, 0, 8], look: [0, 1, -60], fov: wide ? 0.92 : 1.0 },
    'forum~': { eye: [9, 4, 2], look: [0, -1, -50], fov: 0.95, set: 'forum' },
    music: { eye: [0, 0, 6], look: [0, 0, -30], fov: wide ? 0.88 : 0.96 },
    'music~': { eye: [9, 0, 0], look: [20, 2, -26], fov: 0.95, set: 'music' },
    'me~': { eye: [0, -44, -74], look: [2, 40, -128], fov: 1.0, set: 'home' },
  };
  return P[name] || P.home;
};
