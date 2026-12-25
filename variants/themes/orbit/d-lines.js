/* the instrument: thin exact lines, on a canvas of their own at the full pixel ratio (d-pen). They take their colour from what lies
   behind them, black where it is light and pale where it is dark, so a line changes as it crosses the edge of the land. */
const TAU = Math.PI * 2, UP = -Math.PI / 2;
const LINE = { ink: [17, 19, 20], cream: [252, 246, 228], pale: [242, 237, 218], deep: [9, 13, 28] };
const rgb = (c, a) => 'rgba(' + c.join(',') + ',' + (a === undefined ? 1 : a) + ')';

/* the script. A sign is one stem and says a number from 1 to 9999: units on the upper right, tens on the upper left, hundreds
   on the lower right, thousands on the lower left, each place with its nine strokes (the ciphers of the monks of the
   thirteenth century). A mark on its head says what has been counted: a point the hours, a crescent the moon, a bar the depth. */
const STROKES = [[], [[0, 0, 1, 0]], [[0, 1, 1, 1]], [[0, 0, 1, 1]], [[0, 1, 1, 0]], [[0, 0, 1, 0], [1, 0, 0, 1]], [[1, 0, 1, 1]], [[0, 0, 1, 0], [1, 0, 1, 1]], [[0, 1, 1, 1], [1, 1, 1, 0]], [[0, 0, 1, 0], [1, 0, 1, 1], [1, 1, 0, 1]]];
function sign(x, n, X, Y, h, mark, a) {
  n = Math.max(0, Math.min(9999, Math.round(n))); const w = h * 0.31, q = h * 0.31, co = a ? Math.cos(a) : 1, si = a ? Math.sin(a) : 0, at = (u, v) => [X + u * co - v * si, Y + u * si + v * co], seg = (u, v, u2, v2) => { x.moveTo(...at(u, v)); x.lineTo(...at(u2, v2)); };
  seg(0, -h / 2, 0, h / 2);
  [[1, 1], [-1, 1], [1, -1], [-1, -1]].forEach(([sx, sy], i) => STROKES[Math.floor(n / Math.pow(10, i)) % 10].forEach((s) => seg(sx * s[0] * w, sy * (-h / 2 + s[1] * q), sx * s[2] * w, sy * (-h / 2 + s[3] * q))));
  if (mark === 'hour') { const [u, v] = at(0, -h / 2 - 5); x.moveTo(u + 1.3, v); x.arc(u, v, 1.3, 0, TAU); }
  if (mark === 'moon') { const [u, v] = at(0, -h / 2 - 5.5); x.moveTo(u + 2.4, v - 1.6); x.arc(u, v, 2.8, -0.6, Math.PI + 0.6); }
  if (mark === 'depth') seg(-2.6, -h / 2 - 4, 2.6, -h / 2 - 4);
}

/* the land of the first picture as the lines see it: a small copy that can be read, taken before the picture goes to the card */
const TONE = { w: 275, h: 250, d: null };
const sample = (im) => { const x = U.ctx(U.canvas(TONE.w, TONE.h), { willReadFrequently: true }); x.imageSmoothingQuality = 'medium'; x.drawImage(im, 0, 0, TONE.w, TONE.h); TONE.d = x.getImageData(0, 0, TONE.w, TONE.h).data; };
/* the colours of the lines as small pictures of the page, a point for every six pixels: { w, h, data, v which state of it }. set() gives a point the first colour or the second */
const field = (S) => { const w = Math.ceil(S.w / 6), h = Math.ceil(S.h / 6); return { w, h, v: 0, data: new Uint8ClampedArray(w * h * 4).fill(255) }; };
const set = (f, i, a, b, k) => { for (let z = 0; z < 3; z++) f.data[i * 4 + z] = a[z] + (b[z] - a[z]) * k; };
/* one colour everywhere and another inside of a shape; deep(x, y) is how far inside of it a place lies, and `steep` how much that can change over one point of the page.
   A square whose middle is far enough from the edge has one colour and is filled at one go; it is divided only where the edge goes through it, so that a shape can move at every frame.
   colour(f, i, k) gives a point k of the second colour, fill(f, from, to, inside) a piece of a row all of one or the other */
function along(f, deep, colour, fill, steep = 1) {
  const part = (x, y, n) => {
    if (x >= f.w || y >= f.h) return; const d = deep((x + n / 2) * 6, (y + n / 2) * 6);
    if (n === 1) { colour(f, y * f.w + x, U.clamp(d / 6 + 0.5)); return; }
    if (Math.abs(d) > n * 4.25 * steep + 3) { for (let j = y, b = Math.min(f.h, y + n), e = Math.min(f.w, x + n); j < b; j++) fill(f, j * f.w + x, j * f.w + e, d > 0); return; }
    n /= 2; part(x, y, n); part(x + n, y, n); part(x, y + n, n); part(x + n, y + n, n);
  };
  for (let y = 0; y < f.h; y += 32) for (let x = 0; x < f.w; x += 32) part(x, y, 32); f.v++; return f;
}
const word = (c) => new Uint32Array(new Uint8Array([c[0], c[1], c[2], 255]).buffer)[0];
const twoTone = (S, out, inn, deep, f = field(S), steep = 1) => { const p = new Uint32Array(f.data.buffer), a = word(out), b = word(inn); return along(f, deep, (f, i, k) => set(f, i, out, inn, k), (f, i, j, on) => p.fill(on ? b : a, i, j), steep); };
/* over the first landscape: ink over the sky and the snow, cream over the land, by day and at night (foot: how much darker the foot of the sheet is inked).
   The light is that of places five times as large, so that a line does not change with every stone. A few rows at a time (landIn), or at one go */
const landField = (...a) => { const j = landIn(...a); let r = j.next(); while (!r.done) r = j.next(); return r.value; };
function* landIn(S, r, inks, foot) {
  const day = field(S), night = field(S); if (!TONE.d) return [LINE.ink, LINE.pale]; const { w: W, h: H } = day, w = Math.floor(W / 5), h = Math.floor(H / 5), N = 5, a = new Float32Array((w + 1) * (h + 1)), lum = [0, 1, 2, 3].map((i) => { const k = inks[i]; return Math.log(Math.pow((k[0] * 0.3 + k[1] * 0.56 + k[2] * 0.14) / 255, 2.2)); }), K = 1 / (N * N * 255), dx = S.w / w / N, dy = S.h / h / N;
  /* the picture goes on, turned over, where it ends; over its upper edge there is nothing */
  const over = (n, z) => Int32Array.from({ length: n * N }, (_, i) => z(i + 0.5)), X = over(w, (i) => { const u = 1 - Math.abs(SKY.mod((i * dx - r[0]) / r[2], 2) - 1); return Math.min(TONE.w - 1, Math.floor(u * TONE.w)) * 4; }), Y = over(h, (i) => { const v = (i * dy - r[1]) / r[3]; return v < 0 || v >= 1 ? -1 : Math.floor(v * TONE.h) * TONE.w * 4; });
  for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) { let q = 0; for (let y = j * N; y < j * N + N; y++) if (Y[y] >= 0) for (let x = i * N; x < i * N + N; x++) { const p = Y[y] + X[x]; q += TONE.d[p] * lum[1] + TONE.d[p + 1] * lum[2] + TONE.d[p + 2] * lum[3]; } a[j * (w + 1) + i] = lum[0] + q * K; if (i === w - 1) { a[j * (w + 1) + w] = lum[0] + q * K; if (j % 8 === 7) yield; } }
  for (let i = 0; i <= w; i++) a[h * (w + 1) + i] = a[(h - 1) * (w + 1) + i];
  const most = [2.2 * Math.log(0.62), 2.2 * Math.log(0.74)], edge = Float32Array.from({ length: W }, (_, i) => (skyline(1 - Math.abs(SKY.mod((i * 6 - r[0]) / r[2], 2) - 1)) * r[3] + r[1]) / 6);
  const c = new Uint32Array(day.data.buffer).fill(word(LINE.ink)), n = new Uint32Array(night.data.buffer).fill(word(LINE.pale)), cream = word(LINE.cream), deep = word(LINE.deep), top = edge.reduce((p, q) => Math.min(p, q), H);
  const U0 = Float64Array.from({ length: W }, (_, i) => Math.max(0, (i + 0.5) / W * w - 0.5)), XI = Int32Array.from(U0, (u) => Math.min(w - 1, Math.floor(u))), side = Float64Array.from({ length: W }, (_, i) => { const e = U.clamp((Math.abs(i * 6 / S.w - 0.5) - 0.09) / 0.15); return 0.3 + 0.7 * e * e * (3 - 2 * e); });
  for (let j = Math.max(0, Math.floor(top)); j < H; j++) {
    const v = Math.max(0, (j + 0.5) / H * h - 0.5), y = Math.min(h - 1, Math.floor(v)), g = v - y, t = foot ? U.clamp((j * 6 - S.h + 158) / 96) : 0, dark = (foot || 0) * t * t * (3 - 2 * t) * lum[3], z = j * W, p0 = y * (w + 1);
    for (let i = 0; i < W; i++) { if (j <= edge[i]) continue; const x = XI[i], f = U0[i] - x, p = p0 + x, q = (a[p] * (1 - f) + a[p + 1] * f) * (1 - g) + (a[p + w + 1] * (1 - f) + a[p + w + 2] * f) * g + (dark ? dark * side[i] : 0); if (q < most[0]) c[z + i] = cream; if (q > most[1]) n[z + i] = deep; } if (j % 32 === 31) yield;
  }
  return [day, night];
}

/* the moon as it stands: e degrees ahead of the sun (180 full). `lit` and `dark` are colours, a how strong it is */
const phase = (L, X, Y, r, e, lit, dark, rim, face, a = 1, b = a) => { L.fill(b, (x) => { x.ink(dark); x.arc(X, Y, r, 0, TAU); x.ink(lit); x.strong(a); x.moon(X, Y, r, e, face); }); if (rim) L.pen(1, a, (x) => { x.ink(rim); x.arc(X, Y, r, 0, TAU); }); };

/* a star, as large as it is bright, and the lines between those that belong together */
const starDot = (x, X, Y, m, q, a = 1) => { if (m < 1.35) { x.strong(a); x.star(X, Y, (4.4 + (1.35 - m) * 1.5) * q, 4, 0.2); } else { x.strong(a * Math.min(1, 1.25 - m * 0.13)); x.arc(X, Y, (0.42 + Math.pow(Math.max(0, 5 - m), 1.15) * 0.36) * q, 0, TAU); } };
const figure = (x, place, most) => SKY.figures().forEach((l) => { let c = null; l.forEach((p) => { const b = place(p[0], p[1]); if (c && b) { const n = Math.hypot(b[0] - c[0], b[1] - c[1]), e = 5.5 / n; if (n > 14 && n < most) { x.moveTo(c[0] + (b[0] - c[0]) * e, c[1] + (b[1] - c[1]) * e); x.lineTo(b[0] - (b[0] - c[0]) * e, b[1] - (b[1] - c[1]) * e); } } c = b; }); });

/* the measures of the instrument at home, open as far as when nothing is chosen (it opens when a door is gone through) */
function ring(S) {
  const c = S.center, tall = S.tall, R = c.s * (tall ? 0.522 : 0.4946), cx = c.x + c.s / 2, cy = c.y + c.s * 0.5197; const t = (tall ? 64.6 : 16.2) * SKY.G;
  const a = tall ? Math.min(2.67 * R, (Math.min(cy - S.oy, S.vh - (cy - S.oy)) - 118) / Math.sin(t)) : Math.min(2.322 * R, (S.w / 2 - 96) / Math.cos(t)), b = tall ? 0.534 * R : 0.569 * R, my = tall ? Math.max(S.oy + 74, cy - 3.46 * R) : cy - 1.504 * R;
  return { cx, cy, R, a, b, t, moonY: my, moonR: tall ? Math.max(11, R * 0.128) : R * 0.066 };
}
/* the instrument at home. The numbered ring turns under the stem, a minute at a step; the bead that runs between its two lines is
   the second; the sun goes round it once a day, noon at the top. On the two orbits stand the eight planets, where they are.
   Every part is a layer of its own, taken down round the middle of the ring once: the card turns it, and opens it.
   q: { d days, clock, set 0..1 how far it has settled, minute the minute as it turns, zoom how far it is open, doors 0..1 how far the stretches between them are drawn, door: angle, reach 0..1, dist, tone: sound 0..1, slow: changes when the sky has moved } */
function instrument(L, S, q) {
  const { cx, cy, R, a, b, t, moonY, moonR } = q.ring, z = q.zoom, up = moonY - cy, tall = S.tall, D = q.clock, run = 1 - q.set, P = (r, g) => [r * Math.cos(g), r * Math.sin(g)], thin = tall ? 0.85 : 1, r0 = R * (tall ? 0.945 : 0.967);
  L.put('dial', 1, (L) => {
    const n = tall ? 120 : 240; L.pen(1.5 * thin, 1, (x) => x.arc(0, 0, R, 0, TAU)); L.pen(0.9 * thin, 1, (x) => x.arc(0, 0, r0, 0, TAU));
    L.pen(0.8 * thin, 0.9, (x) => { for (let i = 0; i < n; i++) { const g = i / n * TAU; x.moveTo(...P(r0, g)); x.lineTo(...P(R, g)); } });
    L.pen(1.1 * thin, 1, (x) => { for (let i = 0; i < 60; i++) { if (i % 5 && tall) continue; const g = i / 60 * TAU; x.moveTo(...P(R, g)); x.lineTo(...P(R * (1 + (i % 5 ? 0.018 : i % 15 ? 0.05 : 0.075)), g)); } });
    L.pen(tall ? 0.8 : 1, 1, (x) => { for (let i = 1; i <= 12; i++) { const g = i / 12 * TAU; x.on(...P(R * (tall ? 0.87 : 0.915), g)); sign(x, i * 5, 0, 0, tall ? 9 : 14, '', g - UP); } });
  }, cx, cy, z, UP - q.minute / 60 * TAU + run * 2.4);
  /* the second */
  L.put('second', 1, (L) => { const m = (R + r0) / 2, at = (r) => (x) => { x.on(m, 0); x.arc(0, 0, r, 0, TAU); }; L.wipe(at(tall ? 4 : 5.6)); L.fill(1, at(tall ? 1.8 : 2.4)); L.pen(1, 1, at(tall ? 4 : 5.4)); }, cx, cy, z, UP + D.getSeconds() / 60 * TAU + run * 9);
  const co = Math.cos(t), si = Math.sin(t), at = (s, g) => { const u = a * Math.cos(g), v = b * Math.sin(g); return [u * co - v * si * s, u * si * s + v * co]; };
  /* the stem, and two orbits, thick where they come near and thin where they go away */
  L.put('stem', 1, (L) => {
    L.pen(1.2 * thin, 1, (x) => { x.moveTo(0, -R); x.on(0, up); x.lineTo(0, moonR); }); L.fill(1, (x) => { x.on(0, -R); x.arc(0, 0, 3, 0, TAU); }); const cross = [];
    [1, -1].forEach((s) => {
      let part = [], was = null; const seen = [], hid = [], near = (g) => (0.8 + 1.15 * Math.pow(0.5 + 0.5 * Math.sin(g + (tall ? s * 1.1 : 0)), 1.4)) * thin;
      const end = () => { if (part.length > 1) (was ? seen : hid).push(part); part = []; }; for (let i = 0; i <= 400; i++) { const g = i / 400 * TAU, p = at(s, g), out = Math.hypot(p[0], p[1]) > R; p.push(g); if (was !== null && out !== was) { cross.push(p); part.push(p); end(); } was = out; part.push(p); } end();
      L.fill(1, (x) => seen.forEach((l) => x.band(l, (i) => near(l[i][2])))); L.pen(0.7, 0.16, (x) => hid.forEach((l) => l.forEach((p, i) => x[i ? 'lineTo' : 'moveTo'](p[0], p[1]))));
    });
    L.fill(1, (x) => cross.forEach((p) => { x.on(p[0], p[1]); x.arc(0, 0, 2.7, 0, TAU); })); L.pen(1.1 * thin, 1, (x) => cross.forEach((p) => { const g = Math.atan2(p[1], p[0]); x.moveTo(...P(R, g)); x.lineTo(...P(R * 1.055, g)); }));
  }, cx, cy, z);
  L.put('planets', run > 0 ? NaN : q.slow, (L) => {
    const size = tall ? 0.72 : 1, marks = SKY.planets(q.d).map((l, i) => at(i < 4 ? 1 : -1, -l * SKY.G + run * (7 - i) * 1.3)), each = (r) => (x) => marks.forEach((p, i) => { if (r[i]) { x.on(p[0], p[1]); x.arc(0, 0, r[i] * size, 0, TAU); } });
    L.wipe(each([5, 6, 8.4, 6.5, 9, 10.5, 6.6, 6.6])); L.fill(1, each([2.6, 3.6, 2.9, 0, 5.6, 3.8, 0, 1.6])); L.pen(1.1, 1, each([0, 0, 6.2, 4, 0, 0, 4.4, 4.4]));
    L.pen(1.1, 1, (x) => marks.forEach((p, i) => { x.on(p[0], p[1]); const l = (u, v, w, h) => { x.moveTo(u * size, v * size); x.lineTo(w * size, h * size); }; if (i === 5) l(-9, 3, 9, -3); if (i === 4) { l(-9, 0, -7, 0); l(7, 0, 9, 0); } if (i === 3) l(0, -4, 0, -8); if (i === 6) l(0, -6.6, 0, 6.6); }));
  }, cx, cy, z);
  /* the stretches between the doors: they go round with them. Each is drawn from its middle to both ends, and taken back the same way */
  if (q.doors > 0) L.put('doors', [q.doors, S.doors[0].x, S.doors[0].y, S.doors[2].x], (L) => { const st = V.stretches(tall ? 27 : 47), at = (s, u) => s.at(0.5 + (u - 0.5) * q.doors), w = Math.min(1, q.doors * 3); L.pen(1.1 * thin, 1, (x) => st.forEach((s) => { const k = Math.max(6, Math.ceil(s.len / 9)); for (let i = 0; i <= k; i++) { const p = at(s, i / k); i ? x.lineTo(p[0], p[1]) : x.moveTo(p[0], p[1]); } })); L.fill(1, (x) => st.forEach((s) => { for (let k = 0; k < 3; k++) { const p = at(s, k / 2); x.arc(p[0], p[1], (k === 1 ? 2.5 : 2) * w, 0, TAU); } })); });
  /* two rules: how far the year has run on the left, how far the month on the right */
  L.put('rules', q.slow, (L) => {
    const first = new Date(D.getFullYear(), 0, 1), year = (D - first) / (new Date(D.getFullYear() + 1, 0, 1) - first), l0 = R * 1.066, l1 = R * 0.822, two = [[-1, year], [1, SKY.moon(q.d).age / 360]].map(([s, k]) => [s, s * (l0 + (l1 - l0) * k)]);
    L.wipe((x) => two.forEach(([s]) => x.bar(s * (l1 - 1), 0, s * (l0 + 1), 0, 6))); L.pen(1.1 * thin, 1, (x) => two.forEach(([s]) => { x.moveTo(s * l0, 0); x.lineTo(s * l1, 0); })); L.fill(1, (x) => two.forEach(([s]) => { x.on(s * l1, 0); x.arc(0, 0, 2.2, 0, TAU); }));
    L.wipe((x) => two.forEach(([, u]) => { x.on(u, 0); x.arc(0, 0, 4, 0, TAU); })); L.pen(1.1, 1, (x) => two.forEach(([, u]) => { x.on(u, 0); x.arc(0, 0, 3.2, 0, TAU); }));
    if (tall) return; const g = R * 1.228, r = R * 0.058, sun = -SKY.sun(q.d) * SKY.G;
    L.pen(1.1, 1, (x) => { x.arc(-g, 0, r, 0, TAU); x.arc(g, 0, r, 0, TAU); x.arc(g, 0, r * 0.55, 0, TAU); [0, 1, 2, 3].forEach((i) => { const u = sun + i * Math.PI / 2; x.moveTo(g + Math.cos(u) * r * 0.3, Math.sin(u) * r * 0.3); x.lineTo(g + Math.cos(u) * r * 0.86, Math.sin(u) * r * 0.86); });
      const T3 = (k) => [-g + Math.cos(UP + k * TAU / 3) * r * 0.66, r * 0.06 + Math.sin(UP + k * TAU / 3) * r * 0.66], w = 0.36 * r; x.moveTo(...T3(0)); x.lineTo(...T3(1)); x.lineTo(...T3(2)); x.closePath(); x.moveTo(-g, -r * 0.6); x.lineTo(-g, r * 0.39); x.moveTo(-g - w, 0.06 * r); x.lineTo(-g + w, 0.06 * r); });
    L.fill(1, (x) => x.arc(g, 0, r * 0.24, 0, TAU));
  }, cx, cy, z);
  /* the coil under the ring: what sounds goes to earth on both sides */
  L.put('coil', q.tone, (L) => { const y = R * 1.058, w = R * 0.6, h = R * 0.027, k = 1 + q.tone * 0.9, coil = R * 0.047, cap = R * 0.38, gap = 1.8 + q.tone * 3.4;
    L.pen(1.1 * thin, 1, (x) => { [-1, 1].forEach((s) => { x.moveTo(s * coil, y); x.lineTo(s * (cap - gap), y); x.moveTo(s * (cap + gap), y); x.lineTo(s * w, y); x.lineTo(s * w, y + R * 0.066); [-1, 1].forEach((o) => { x.moveTo(s * cap + o * gap, y - R * 0.024); x.lineTo(s * cap + o * gap, y + R * 0.024); }); [1, 0.6, 0.24].forEach((o, i) => { x.moveTo(s * w - o * R * 0.026, y + R * 0.066 + i * 2.8); x.lineTo(s * w + o * R * 0.026, y + R * 0.066 + i * 2.8); }); });
      for (let i = -1; i < 3; i++) x.ellipse(0, y + i * h * 0.78 * k, coil, h * 0.52, 0, 0, TAU); }); }, cx, cy, z);
  /* the ruler that swings to a door */
  if (q.reach > 0) {
    const l = R * 1.09, far = l + (Math.max(l, q.dist - (tall ? 26 : 46)) - l) * q.reach, w = tall ? 2.6 : 4;
    L.put('ruler', far, (L) => {
      L.wipe((x) => x.bar(R * 0.95, 0, far, 0, 2 * w + 2));
      L.pen(1.2, 1, (x) => { x.moveTo(R * 0.95, -w); x.lineTo(far, -w * 0.4); x.lineTo(far, w * 0.4); x.lineTo(R * 0.95, w); x.closePath(); x.moveTo(-R * 0.95, -w); x.lineTo(-R * 1.14, -w); x.lineTo(-R * 1.14, w); x.lineTo(-R * 0.95, w); x.closePath(); x.moveTo(-R * 1.14, 0); x.lineTo(-R * 1.2, 0); for (let r = R * 1.02; r < far - 6; r += R * 0.045) { x.moveTo(r, 0); x.lineTo(r, w * (1 - 0.6 * (r - R * 0.95) / (far - R * 0.95))); } });
      L.fill(1, (x) => { x.band([[R * 0.95, 0], [far, -w * 0.2]], (i) => i * w * 0.4); x.arc(-R * 1.2, 0, 3.4, 0, TAU); });
    }, cx, cy, z, q.door);
  }
  const hour = (D.getHours() + D.getMinutes() / 60) / 24 * TAU - UP + run * 5; L.put('hour', 1, (L) => L.wipe((x) => { x.on(R, 0); x.arc(0, 0, tall ? 8 : 12, 0, TAU); }), cx, cy, z, hour);
  return hour;
}
/* the one thing on a screen that has a colour of its own: the sun, and it stands where one is. At night it is the moon */
const SUN = [240, 178, 62];
function sun(L, X, Y, r, night) {
  const c = night ? LINE.pale : SUN, ink = night ? LINE.pale : LINE.ink, ring = (w, a, r) => L.pen(w, a, (x) => { x.ink(ink); x.arc(X, Y, r, 0, TAU); }); L.fill(1, (x) => { x.ink(c); x.arc(X, Y, r, 0, TAU); }); ring(Math.max(1, r * 0.17), 1, r);
  if (night) ring(0.8, 0.7, r * 1.62); else L.pen(1, 1, (x) => { x.ink(ink); for (let i = 0; i < 12; i++) { const g = i / 12 * TAU, l = i % 3 ? 1.5 : 1.85; x.moveTo(X + Math.cos(g) * r * 1.28, Y + Math.sin(g) * r * 1.28); x.lineTo(X + Math.cos(g) * r * l, Y + Math.sin(g) * r * l); } });
}
/* what is printed in more than one colour lies over the lines: the moon on the stem, the sun at its hour, and the month under the ring */
function moons(L, S, q, hour, night) {
  const tall = S.tall, { cx, cy, R, moonY, moonR } = q.ring, lit = night ? LINE.pale : LINE.cream, dark = night ? LINE.deep : LINE.ink, z = q.zoom;
  L.put('moons', q.slow * 4 + (night ? 2 : 0) + (L.faced ? 1 : 0), (L2) => {
    const age = SKY.moon(q.d).age, on = (X, Y, draw) => { L2.at(X, Y); draw(); L2.at(); }; on(0, moonY - cy, () => phase(L2, 0, 0, moonR, age, lit, dark, night ? lit : dark, L.faced));
    const y = R * (tall ? 3.17 : 1.442), st = R * (tall ? 0.25 : 0.116), r = tall ? 6.2 : R * 0.0325; if (cy + y > S.oy + S.vh - 24) return;
    for (let i = -3; i <= 3; i++) on(i * st, y, () => phase(L2, 0, 0, r, 180 + i * 60, lit, dark, lit)); on((age - 180) / 60 * st, y, () => L2.fill(1, (x) => { x.ink(lit); x.arc(0, r + 6, 1.8, 0, TAU); }));
  }, cx, cy, z);
  L.put('sun', night ? 1 : 0, (L) => sun(L, 0, 0, tall ? 5 : 7.4, night), cx + R * z * Math.cos(hour), cy + R * z * Math.sin(hour));
}
/* crosses at the corners of the sheet, and the signs in its margins */
function register(L, S, D) {
  const tall = S.tall, X = tall ? 20 : 34, Y = S.oy + (tall ? 24 : 35), n = D.getHours() * 100 + D.getMinutes();
  L.put('margins', n, (L) => { L.pen(1, 0.95, (x) => [X, S.w - X].forEach((X) => { x.moveTo(X - 8, Y); x.lineTo(X + 8, Y); x.moveTo(X, Y - 8); x.lineTo(X, Y + 8); x.arc(X, Y, 3.6, 0, TAU); })); if (!tall) L.pen(1.15, 1, (x) => { sign(x, n, 34, S.oy + 76, 24, 'hour'); sign(x, D.getFullYear(), S.w - 34, S.oy + 76, 24, ''); }); });
}
