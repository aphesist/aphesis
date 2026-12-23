/* the instrument: thin exact lines, on a canvas of their own at the full pixel ratio. They are drawn in one go and then take
   their colour from what lies behind them, black where it is light and pale where it is dark, so a line changes as it crosses
   the edge of the land. */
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

function Lines(box) {
  const c = document.createElement('canvas'), x = U.ctx(c), f = U.canvas(1, 1), fx = U.ctx(f), E = { c, x, w: 1, h: 1, D: 1 }; box.appendChild(c); c.className = 'o-lines';
  E.resize = (w, h, D) => { E.w = w; E.h = h; E.D = D; const W = Math.round(w * D), H = Math.round(h * D); if (c.width !== W || c.height !== H) { c.width = W; c.height = H; } f.width = Math.ceil(w / 6); f.height = Math.ceil(h / 6); };
  E.clear = () => { x.setTransform(1, 0, 0, 1, 0, 0); x.globalCompositeOperation = 'source-over'; x.globalAlpha = 1; x.clearRect(0, 0, c.width, c.height); x.setTransform(E.D, 0, 0, E.D, 0, 0); x.strokeStyle = x.fillStyle = '#000'; x.lineCap = 'butt'; x.lineJoin = 'miter'; };
  /* one stroke of many pieces */
  E.pen = (w, a, draw) => { x.beginPath(); x.lineWidth = w; x.globalAlpha = a === undefined ? 1 : a; draw(x); x.stroke(); x.globalAlpha = 1; };
  E.fill = (a, draw) => { x.beginPath(); x.globalAlpha = a; draw(x); x.fill(); x.globalAlpha = 1; };
  E.wipe = (draw) => { x.save(); x.globalCompositeOperation = 'destination-out'; x.beginPath(); draw(x); x.fill(); x.restore(); };
  /* the colours: `day` and `night` are small pictures or plain colours; between them runs the edge of the shadow [mode, x, y, r, soft] */
  E.colour = (day, night, nf) => {
    const lay = (q) => { if (Array.isArray(q)) { fx.fillStyle = rgb(q); fx.fillRect(0, 0, f.width, f.height); } else fx.drawImage(q, 0, 0, f.width, f.height); };
    fx.globalCompositeOperation = 'source-over'; if (nf[0] !== 1) lay(day); if (nf[0] === 1) lay(night); else if (nf[0] === 2) { fx.save(); fx.beginPath(); fx.arc(nf[1] / 6, nf[2] / 6, nf[3] / 6, 0, TAU); fx.clip(); lay(night); fx.restore(); }
    x.setTransform(1, 0, 0, 1, 0, 0); x.globalCompositeOperation = 'source-in'; x.imageSmoothingEnabled = true; x.drawImage(f, 0, 0, f.width * 6 * E.D, f.height * 6 * E.D); x.globalCompositeOperation = 'source-over'; x.setTransform(E.D, 0, 0, E.D, 0, 0);
  };
  return E;
}
/* which colour a line has over the first landscape: ink over the sky and the snow, cream over the land. A small picture of the
   answer, by day and at night (foot: how much darker the shader inks the foot of the sheet). The light is taken from a very small copy, so that a line does not change with every stone */
function landField(im, r, w, h, inks, foot) {
  const W = Math.ceil(w / 6), H = Math.ceil(h / 6), n = 5, s = U.canvas(W / n, H / n), y = U.ctx(s); y.imageSmoothingQuality = 'high'; y.scale(1 / 6 / n, 1 / 6 / n); y.drawImage(im, r[0], r[1], r[2], r[3]); [r[0], r[0] + 2 * r[2]].forEach((e) => { y.save(); y.translate(e, 0); y.scale(-1, 1); y.drawImage(im, 0, r[1], r[2], r[3]); y.restore(); });
  const c = U.canvas(W, H), x = U.ctx(c, { willReadFrequently: true }); x.imageSmoothingQuality = 'high'; x.drawImage(s, 0, 0, W, H); const p = x.getImageData(0, 0, W, H).data, lum = [0, 1, 2, 3].map((i) => { const k = inks[i]; return Math.log(Math.pow((k[0] * 0.3 + k[1] * 0.56 + k[2] * 0.14) / 255, 2.2)); });
  const day = x.createImageData(W, H), night = x.createImageData(W, H);
  for (let j = 0; j < H; j++) for (let i = 0; i < W; i++) { const a = (j * W + i) * 4, land = (j * 6 - r[1]) / r[3] > skyline(1 - Math.abs(SKY.mod((i * 6 - r[0]) / r[2], 2) - 1)), t = foot ? U.clamp((j * 6 - h + 158) / 96) : 0, e = foot ? U.clamp((Math.abs(i * 6 / w - 0.5) - 0.09) / 0.15) : 0, v = Math.exp((lum[0] + p[a] / 255 * lum[1] + p[a + 1] / 255 * lum[2] + (p[a + 2] / 255 + (foot || 0) * t * t * (3 - 2 * t) * (0.3 + 0.7 * e * e * (3 - 2 * e))) * lum[3]) / 2.2), k = land && v < 0.62 ? LINE.cream : LINE.ink, q = land && v > 0.74 ? LINE.deep : LINE.pale; for (let z = 0; z < 3; z++) { day.data[a + z] = k[z]; night.data[a + z] = q[z]; } day.data[a + 3] = night.data[a + 3] = 255; }
  return [day, night].map((d) => { const o = U.canvas(W, H); U.ctx(o).putImageData(d, 0, 0); return o; });
}

/* the moon as it stands: e degrees ahead of the sun (180 full). `lit` and `dark` are colours */
let MOON = null;   /* the face of the moon, from the picture, for the one on the stem */
function moonFace(x, X, Y, r, e, lit, dark, rim, face) {
  x.beginPath(); x.arc(X, Y, r, 0, TAU); x.fillStyle = dark; x.fill();
  /* the lit side: half the rim, and back along the terminator, which is half an ellipse on one side or the other */
  const k = Math.cos(e * SKY.G), right = SKY.mod(e, 360) < 180; x.beginPath(); x.arc(X, Y, r, UP, -UP, !right);
  if (right === k > 0) x.ellipse(X, Y, Math.abs(k) * r, r, 0, -UP, UP, true); else x.ellipse(X, Y, Math.abs(k) * r, r, 0, -UP, UP + TAU, false);
  x.closePath(); x.fillStyle = lit; x.fill(); if (face && MOON) { x.save(); x.clip(); x.globalCompositeOperation = 'multiply'; x.drawImage(MOON, X - r, Y - r, 2 * r, 2 * r); x.restore(); }
  if (rim) { x.beginPath(); x.arc(X, Y, r, 0, TAU); x.lineWidth = 1; x.strokeStyle = rim; x.stroke(); }
}

/* a star, as large as it is bright, and the lines between those that belong together */
const starDot = (x, X, Y, m, q) => { x.beginPath(); if (m < 1.35) { const r = (4.4 + (1.35 - m) * 1.5) * q; for (let i = 0; i < 8; i++) { const w = i % 2 ? r * 0.2 : r, u = UP + i * Math.PI / 4; x[i ? 'lineTo' : 'moveTo'](X + w * Math.cos(u), Y + w * Math.sin(u)); } } else { x.globalAlpha = Math.min(1, 1.25 - m * 0.13); x.arc(X, Y, (0.42 + Math.pow(Math.max(0, 5 - m), 1.15) * 0.36) * q, 0, TAU); } x.fill(); x.globalAlpha = 1; };
const figure = (x, place, most, a = 0.34) => { x.lineWidth = 0.8; x.globalAlpha = a; x.beginPath(); SKY.figures().forEach((l) => { let c = null; l.forEach((p) => { const b = place(p[0], p[1]); if (c && b) { const n = Math.hypot(b[0] - c[0], b[1] - c[1]), e = 5.5 / n; if (n > 14 && n < most) { x.moveTo(c[0] + (b[0] - c[0]) * e, c[1] + (b[1] - c[1]) * e); x.lineTo(b[0] - (b[0] - c[0]) * e, b[1] - (b[1] - c[1]) * e); } } c = b; }); }); x.stroke(); x.globalAlpha = 1; };

/* the measures of the instrument at home; z: how much larger than at rest (it opens when a door is gone through) */
function ring(S, z = 1) {
  const c = S.center, tall = S.tall, R = c.s * (tall ? 0.522 : 0.4946), cx = c.x + c.s / 2, cy = c.y + c.s * 0.5197; const t = (tall ? 64.6 : 16.2) * SKY.G;
  const a = tall ? Math.min(2.67 * R, (Math.min(cy - S.oy, S.vh - (cy - S.oy)) - 118) / Math.sin(t)) : Math.min(2.322 * R, (S.w / 2 - 96) / Math.cos(t)), b = tall ? 0.534 * R : 0.569 * R, my = tall ? Math.max(S.oy + 74, cy - 3.46 * R) : cy - 1.504 * R;
  return { cx, cy, R: R * z, a: a * z, b: b * z, t, moonY: cy + (my - cy) * z, moonR: tall ? Math.max(11, R * 0.128) : R * 0.066, R0: R };
}
/* a line whose width changes along the way, as one shape: near is thick and far is thin */
const swell = (x, pts, w) => { const n = pts.length; if (n < 2) return; const e = (i, s) => { const a = pts[Math.max(0, i - 1)], b = pts[Math.min(n - 1, i + 1)], l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, h = w(i) / 2 * s; return [pts[i][0] - (b[1] - a[1]) / l * h, pts[i][1] + (b[0] - a[0]) / l * h]; }; for (let i = 0; i < n; i++) x[i ? 'lineTo' : 'moveTo'](...e(i, 1)); for (let i = n - 1; i >= 0; i--) x.lineTo(...e(i, -1)); x.closePath(); };
/* the instrument at home. The numbered ring turns under the stem, a minute at a step; the bead that runs between its two lines is
   the second; the sun goes round it once a day, noon at the top. On the two orbits stand the eight planets, where they are.
   q: { d days, clock, set 0..1 how far it has settled, minute the minute as it turns, doors, door: angle, reach 0..1, dist, tone: sound 0..1 } */
function instrument(L, S, q) {
  const { cx, cy, R, a, b, t, moonY, moonR } = ring(S, q.zoom), tall = S.tall, D = q.clock, run = 1 - q.set, P = (r, g) => [cx + r * Math.cos(g), cy + r * Math.sin(g)], thin = tall ? 0.85 : 1;
  const dial = UP - q.minute / 60 * TAU + run * 2.4, n = tall ? 120 : 240, r0 = R * (tall ? 0.945 : 0.967), dots = (x, l) => l.forEach(([X, Y, r]) => { x.moveTo(X + r, Y); x.arc(X, Y, r, 0, TAU); });
  L.pen(1.5 * thin, 1, (x) => x.arc(cx, cy, R, 0, TAU)); L.pen(0.9 * thin, 1, (x) => x.arc(cx, cy, r0, 0, TAU));
  L.pen(0.8 * thin, 0.9, (x) => { for (let i = 0; i < n; i++) { const g = dial + i / n * TAU; x.moveTo(...P(r0, g)); x.lineTo(...P(R, g)); } });
  L.pen(1.1 * thin, 1, (x) => { for (let i = 0; i < 60; i++) { if (i % 5 && tall) continue; const g = dial + i / 60 * TAU; x.moveTo(...P(R, g)); x.lineTo(...P(R * (1 + (i % 5 ? 0.018 : i % 15 ? 0.05 : 0.075)), g)); } });
  L.pen(tall ? 0.8 : 1, 1, (x) => { for (let i = 1; i <= 12; i++) { const g = dial + i / 12 * TAU; sign(x, i * 5, ...P(R * (tall ? 0.87 : 0.915), g), tall ? 9 : 14, '', g - UP); } });
  /* the second */
  { const g = UP + D.getSeconds() / 60 * TAU + run * 9, m = (R + r0) / 2, p = P(m, g); L.wipe((x) => x.arc(...p, tall ? 4 : 5.6, 0, TAU)); L.fill(1, (x) => x.arc(...p, tall ? 1.8 : 2.4, 0, TAU)); L.pen(1, 1, (x) => x.arc(...p, tall ? 4 : 5.4, 0, TAU)); }
  /* the stem and the moon on it */
  L.pen(1.2 * thin, 1, (x) => { x.moveTo(cx, cy - R); x.lineTo(cx, moonY + moonR); }); L.fill(1, (x) => x.arc(cx, cy - R, 3, 0, TAU));
  /* two orbits, thick where they come near and thin where they go away */
  const co = Math.cos(t), si = Math.sin(t), at = (s, g) => { const u = a * Math.cos(g), v = b * Math.sin(g); return [cx + u * co - v * si * s, cy + u * si * s + v * co]; }, cross = [];
  [1, -1].forEach((s) => {
    let part = [], was = null; const seen = [], hid = [], near = (g) => (0.8 + 1.15 * Math.pow(0.5 + 0.5 * Math.sin(g + (tall ? s * 1.1 : 0)), 1.4)) * thin;
    const end = () => { if (part.length > 1) (was ? seen : hid).push(part); part = []; }; for (let i = 0; i <= 400; i++) { const g = i / 400 * TAU, p = at(s, g), out = Math.hypot(p[0] - cx, p[1] - cy) > R; p.push(g); if (was !== null && out !== was) { cross.push(p); part.push(p); end(); } was = out; part.push(p); } end();
    L.fill(1, (x) => seen.forEach((l) => swell(x, l, (i) => near(l[i][2])))); L.pen(0.7, 0.16, (x) => hid.forEach((l) => l.forEach((p, i) => x[i ? 'lineTo' : 'moveTo'](p[0], p[1]))));
  });
  L.fill(1, (x) => dots(x, cross.map((p) => [p[0], p[1], 2.7]))); L.pen(1.1 * thin, 1, (x) => cross.forEach((p) => { const g = Math.atan2(p[1] - cy, p[0] - cx); x.moveTo(...P(R, g)); x.lineTo(...P(R * 1.055, g)); }));
  const pl = SKY.planets(q.d), size = tall ? 0.72 : 1, marks = pl.map((l, i) => ({ i, p: at(i < 4 ? 1 : -1, -l * SKY.G + run * (7 - i) * 1.3) })), each = (r) => marks.map(({ i, p }) => [p[0], p[1], r[i] * size]).filter((m) => m[2]);
  L.wipe((x) => dots(x, each([5, 6, 8.4, 6.5, 9, 10.5, 6.6, 6.6]))); L.fill(1, (x) => dots(x, each([2.6, 3.6, 2.9, 0, 5.6, 3.8, 0, 1.6])));
  L.pen(1.1, 1, (x) => { dots(x, each([0, 0, 6.2, 4, 0, 0, 4.4, 4.4])); marks.forEach(({ i, p }) => { const l = (u, v, w, z) => { x.moveTo(p[0] + u * size, p[1] + v * size); x.lineTo(p[0] + w * size, p[1] + z * size); }; if (i === 5) l(-9, 3, 9, -3); if (i === 4) { l(-9, 0, -7, 0); l(7, 0, 9, 0); } if (i === 3) l(0, -4, 0, -8); if (i === 6) l(0, -6.6, 0, 6.6); }); });
  /* the stretches between the doors */
  if (q.doors > 0.01) { const st = V.stretches(tall ? 27 : 47); L.pen(1.1 * thin, q.doors, (x) => st.forEach((s) => { const k = Math.max(6, Math.ceil(s.len / 9)); for (let i = 0; i <= k; i++) { const p = s.at(i / k); i ? x.lineTo(p[0], p[1]) : x.moveTo(p[0], p[1]); } })); L.fill(q.doors, (x) => st.forEach((s) => dots(x, [0, 0.5, 1].map((k) => { const p = s.at(k); return [p[0], p[1], k === 0.5 ? 2.5 : 2]; })))); }
  /* two rules: how far the year has run on the left, how far the month on the right */
  const first = new Date(D.getFullYear(), 0, 1), year = (D - first) / (new Date(D.getFullYear() + 1, 0, 1) - first), m = SKY.moon(q.d), l0 = R * 1.066, l1 = R * 0.822;
  [[-1, year], [1, m.age / 360]].forEach(([s, k]) => { const u = l0 + (l1 - l0) * k; L.wipe((x) => x.rect(cx + Math.min(s * l0, s * l1) - 1, cy - 3, Math.abs(l1 - l0) + 2, 6)); L.pen(1.1 * thin, 1, (x) => { x.moveTo(cx + s * l0, cy); x.lineTo(cx + s * l1, cy); }); L.fill(1, (x) => x.arc(cx + s * l1, cy, 2.2, 0, TAU)); L.wipe((x) => x.arc(cx + s * u, cy, 4, 0, TAU)); L.pen(1.1, 1, (x) => x.arc(cx + s * u, cy, 3.2, 0, TAU)); });
  if (!tall) {
    const g = R * 1.228, r = R * 0.058, sun = -SKY.sun(q.d) * SKY.G;
    L.pen(1.1, 1, (x) => { dots(x, [[cx - g, cy, r], [cx + g, cy, r], [cx + g, cy, r * 0.55]]); [0, 1, 2, 3].forEach((i) => { const u = sun + i * Math.PI / 2; x.moveTo(cx + g + Math.cos(u) * r * 0.3, cy + Math.sin(u) * r * 0.3); x.lineTo(cx + g + Math.cos(u) * r * 0.86, cy + Math.sin(u) * r * 0.86); });
      const T3 = (k) => [cx - g + Math.cos(UP + k * TAU / 3) * r * 0.66, cy + r * 0.06 + Math.sin(UP + k * TAU / 3) * r * 0.66]; x.moveTo(...T3(0)); x.lineTo(...T3(1)); x.lineTo(...T3(2)); x.closePath(); x.moveTo(cx - g, cy - r * 0.6); x.lineTo(cx - g, cy + r * 0.39); const w = 0.36 * r; x.moveTo(cx - g - w, cy + 0.06 * r); x.lineTo(cx - g + w, cy + 0.06 * r); });
    L.fill(1, (x) => x.arc(cx + g, cy, r * 0.24, 0, TAU));
  }
  /* the coil under the ring: what sounds goes to earth on both sides */
  { const y = cy + R * 1.058, w = R * 0.6, h = R * 0.027, k = 1 + q.tone * 0.9, coil = R * 0.047, cap = R * 0.38, gap = 1.8 + q.tone * 3.4;
    L.pen(1.1 * thin, 1, (x) => { x.moveTo(cx - coil, y); x.lineTo(cx - cap + gap, y); x.moveTo(cx - cap - gap, y); x.lineTo(cx - w, y); x.lineTo(cx - w, y + R * 0.066); x.moveTo(cx + coil, y); x.lineTo(cx + cap - gap, y); x.moveTo(cx + cap + gap, y); x.lineTo(cx + w, y); x.lineTo(cx + w, y + R * 0.066);
      [-1, 1].forEach((s) => { [-1, 1].forEach((o) => { x.moveTo(cx + s * cap + o * gap, y - R * 0.024); x.lineTo(cx + s * cap + o * gap, y + R * 0.024); }); [1, 0.6, 0.24].forEach((o, i) => { x.moveTo(cx + s * w - o * R * 0.026, y + R * 0.066 + i * 2.8); x.lineTo(cx + s * w + o * R * 0.026, y + R * 0.066 + i * 2.8); }); });
      for (let i = -1; i < 3; i++) { x.moveTo(cx + coil, y + i * h * 0.78 * k); x.ellipse(cx, y + i * h * 0.78 * k, coil, h * 0.52, 0, 0, TAU); } }); }
  /* the ruler that swings to a door */
  if (q.reach > 0.01) {
    const g = q.door, e = Math.max(R * 1.09, q.dist - (tall ? 26 : 46)), far = R * 1.09 + (e - R * 1.09) * q.reach, w = tall ? 2.6 : 4, cg = Math.cos(g), sg = Math.sin(g), B = (r, o) => [cx + r * cg - o * sg, cy + r * sg + o * cg];
    L.wipe((x) => { x.moveTo(...B(R * 0.95, -w - 1)); x.lineTo(...B(far, -w - 1)); x.lineTo(...B(far, w + 1)); x.lineTo(...B(R * 0.95, w + 1)); });
    L.pen(1.2, 1, (x) => { x.moveTo(...B(R * 0.95, -w)); x.lineTo(...B(far, -w * 0.4)); x.lineTo(...B(far, w * 0.4)); x.lineTo(...B(R * 0.95, w)); x.closePath(); x.moveTo(...B(-R * 0.95, -w)); x.lineTo(...B(-R * 1.14, -w)); x.lineTo(...B(-R * 1.14, w)); x.lineTo(...B(-R * 0.95, w)); x.closePath(); x.moveTo(...B(-R * 1.14, 0)); x.lineTo(...B(-R * 1.2, 0)); for (let r = R * 1.02; r < far - 6; r += R * 0.045) { x.moveTo(...B(r, 0)); x.lineTo(...B(r, w * (1 - 0.6 * (r - R * 0.95) / (far - R * 0.95)))); } });
    L.fill(1, (x) => { x.moveTo(...B(R * 0.95, 0)); x.lineTo(...B(far, -w * 0.4)); x.lineTo(...B(far, 0)); x.closePath(); }); L.fill(1, (x) => x.arc(...B(-R * 1.2, 0), 3.4, 0, TAU));
  }
  const hour = (D.getHours() + D.getMinutes() / 60) / 24 * TAU - UP + run * 5; L.wipe((x) => x.arc(...P(R, hour), tall ? 8 : 12, 0, TAU));
  return { cx, cy, R, moonY, moonR, moon: m, sun: P(R, hour) };
}
/* the one thing on a screen that has a colour of its own: the sun, and it stands where one is. At night it is the moon */
const SUN = [240, 178, 62];
function sun(x, X, Y, r, night) {
  const c = night ? LINE.pale : SUN, ink = rgb(night ? LINE.pale : LINE.ink); x.beginPath(); x.arc(X, Y, r, 0, TAU); x.fillStyle = rgb(c); x.fill(); x.lineWidth = Math.max(1, r * 0.17); x.strokeStyle = ink; x.stroke();
  if (night) { x.beginPath(); x.arc(X, Y, r * 1.62, 0, TAU); x.lineWidth = 0.8; x.globalAlpha = 0.7; x.stroke(); x.globalAlpha = 1; } else { x.beginPath(); for (let i = 0; i < 12; i++) { const g = i / 12 * TAU, l = i % 3 ? 1.5 : 1.85; x.moveTo(X + Math.cos(g) * r * 1.28, Y + Math.sin(g) * r * 1.28); x.lineTo(X + Math.cos(g) * r * l, Y + Math.sin(g) * r * l); } x.lineWidth = 1; x.stroke(); }
}
/* what is printed in more than one colour, after the lines have theirs */
function moons(L, S, o, night) {
  const x = L.x, tall = S.tall, lit = rgb(night ? LINE.pale : LINE.cream), dark = rgb(night ? LINE.deep : LINE.ink), { cx, cy, R, moon: m } = o;
  moonFace(x, cx, o.moonY, o.moonR, m.age, lit, dark, night ? lit : dark, true); sun(x, ...o.sun, tall ? 5 : 7.4, night);
  const y = tall ? cy + R * 3.17 : cy + R * 1.442, st = R * (tall ? 0.25 : 0.116), r = tall ? 6.2 : R * 0.0325; if (y > S.oy + S.vh - 24) return;
  for (let i = -3; i <= 3; i++) moonFace(x, cx + i * st, y, r, 180 + i * 60, lit, dark, lit);
  x.beginPath(); x.arc(cx + (m.age - 180) / 60 * st, y + r + 6, 1.8, 0, TAU); x.fillStyle = lit; x.fill();
}
/* crosses at the corners of the sheet, and the signs in its margins */
function register(L, S, at) { L.pen(1, 0.95, (x) => at.forEach(([X, Y]) => { x.moveTo(X - 8, Y); x.lineTo(X + 8, Y); x.moveTo(X, Y - 8); x.lineTo(X, Y + 8); x.moveTo(X + 3.6, Y); x.arc(X, Y, 3.6, 0, TAU); })); }
