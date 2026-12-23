/* ---------- how one comes here: an altarpiece is opened ---------- */
/* The last world turns out to be the outside of two wings of oak, painted long ago and cracked since. The φ is their clasp: from
   there light runs up and down the seam between them, and gilding along their edges to the hinges. Then they are opened, one a
   little after the other, and what they kept stands behind them, still dark, until the light gets in. */
const OAK = { craq: null, thread: null, of: null }, SHUT = 0.32;   /* SHUT: how much of the time they need to be there at all */
const OAKREADY = () => (OAK.craq ? Promise.resolve() : Promise.race([U.image(asset('craq.webp')).then((im) => {
  const c = U.canvas(im.width, im.height), x = U.ctx(c); x.fillStyle = '#fff'; x.fillRect(0, 0, c.width, c.height); x.globalCompositeOperation = 'difference'; x.drawImage(im, 0, 0); OAK.craq = c;   /* dark lines on white, and the same lines as threads of light */
  const c2 = U.canvas(im.width, im.height), y = U.ctx(c2, { willReadFrequently: true }); y.drawImage(im, 0, 0); const q = y.getImageData(0, 0, c2.width, c2.height), v = q.data; for (let i = 0; i < v.length; i += 4) { v[i + 3] = v[i]; v[i] = v[i + 1] = v[i + 2] = 255; } y.putImageData(q, 0, 0); OAK.thread = c2;
}), new Promise((ok) => setTimeout(ok, 1500))]).catch(() => {}));
/* a piece of old gilding: leaf over a brown ground, rubbed through where hands have been */
const GILDED = (w, h, night, seed, worn) => {
  const c = U.canvas(w, h), x = U.ctx(c), r = A.rng(seed); x.fillStyle = night ? '#66532f' : '#a0742a'; x.fillRect(0, 0, w, h);
  for (let i = w * h / 260; i > 0; i--) { x.globalAlpha = 0.06 + 0.20 * r(); x.fillStyle = r() < 0.55 ? (night ? '#c9b07a' : '#f6d489') : '#5a3a12'; x.fillRect(r() * w - 8, r() * h, 3 + r() * r() * 40, 0.7 + r() * 1.6); }
  x.globalAlpha = 0.35; x.fillStyle = '#4a2f10'; for (let i = 0; i < w; i += 58) x.fillRect(i + r() * 4, 0, 1, h); for (let j = 0; j < h; j += 58) x.fillRect(0, j + r() * 4, w, 1);
  for (let i = w * h / 5200 * worn; i > 0; i--) { const X = r() * w, Y = r() * h, s = 2 + 11 * r() * r(); x.globalAlpha = 0.75; x.fillStyle = r() < 0.8 ? '#3e2310' : '#cdb58c'; x.beginPath(); for (let j = 0; j < 9; j++) { const a = j / 9 * 6.283, q = s * (0.5 + 0.7 * r()); x.lineTo(X + Math.cos(a) * q * 1.9, Y + Math.sin(a) * q * 0.7); } x.fill(); }
  return c;
};
/* how thick a wing is: oak along its grain, and on its two corners what is left of the gilding */
const EDGE = (night) => {
  const w = 56, h = 900, c = U.canvas(w, h), x = U.ctx(c), r = A.rng(41), g = GILDED(w, h, night, 9, 2.2); x.fillStyle = night ? '#2c2015' : '#4a3017'; x.fillRect(0, 0, w, h);
  for (let i = 0; i < 420; i++) { x.globalAlpha = 0.10 + 0.25 * r(); x.fillStyle = r() < 0.5 ? '#150c05' : night ? '#54412a' : '#8a5d2c'; const l = 40 + 300 * r(); x.fillRect(r() * w, r() * h - l / 2, 0.6 + 1.3 * r(), l); } x.globalAlpha = 1;
  for (const [x0, m] of [[0, 17], [w, -13]]) { x.save(); x.beginPath(); x.moveTo(x0, 0); for (let y = 0; y <= h; y += 5) { const v = m * (0.45 + 0.75 * r()) * (r() < 0.08 ? 0.15 : 1); x.lineTo(x0 + v, y); } x.lineTo(x0, h); x.closePath(); x.clip(); x.drawImage(g, 0, 0); x.restore(); }
  return c;
};
/* the net of cracks over the whole of it */
const NET = (x, im, W, H, cx, f) => { const n = im.width * 0.62 * f; for (let X = cx - n * Math.ceil(cx / n); X < W; X += n) for (let Y = 0; Y < H; Y += n) x.drawImage(im, X, Y, n, n); };
/* when every place is reached: what comes from the seam runs fast along the cracks, and slowly into the islands between them */
const REACH = (W, H, cx, cy, d) => {
  const s = Math.sqrt(W * H / 24000), w = Math.ceil(W / s), h = Math.ceil(H / s), N = w * h, c = U.canvas(w, h), x = U.ctx(c, { willReadFrequently: true }), T = new Float32Array(N).fill(1e9), v = new Float32Array(N), r = A.rng(17), i0 = Math.round(cx / s), j0 = cy / s;
  x.fillStyle = '#fff'; x.fillRect(0, 0, w, h); x.imageSmoothingQuality = 'high'; if (OAK.craq) NET(x, OAK.craq, w, h, cx / s, d / s); const p = x.getImageData(0, 0, w, h).data;
  for (let i = 0; i < N; i++) v[i] = (0.75 + 0.5 * r()) / (0.13 + Math.min(1, (255 - p[i * 4]) / 44));
  for (let j = 0; j < h; j++) T[j * w + i0] = Math.abs(j - j0) * 0.42;
  const by = (i, j, k, l) => { if (k < 0 || k >= w || l < 0 || l >= h) return; const a = l * w + k, b = j * w + i, t = T[a] + v[b] * (k !== i && l !== j ? 1.42 : 1); if (t < T[b]) T[b] = t; };
  for (let q = 0; q < 6; q++) { for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) { by(i, j, i - 1, j); by(i, j, i, j - 1); by(i, j, i - 1, j - 1); by(i, j, i + 1, j - 1); } for (let j = h - 1; j >= 0; j--) for (let i = w - 1; i >= 0; i--) { by(i, j, i + 1, j); by(i, j, i, j + 1); by(i, j, i + 1, j + 1); by(i, j, i - 1, j + 1); } }
  const m = T.slice().sort()[Math.floor(N * 0.96)] || 1; for (let i = 0; i < N; i++) T[i] = Math.min(1.04, T[i] / m); return { c, x, T, im: x.createImageData(w, h) };
};
/* the places that have been reached, as a small picture of one colour: f says how much of it is there, by how long ago that was */
const STAIN = (o, [R0, G0, B0], f) => { const { c, x, T, im } = o.reach, D = im.data; for (let i = 0; i < T.length; i++) { const k = i * 4; D[k] = R0; D[k + 1] = G0; D[k + 2] = B0; D[k + 3] = 255 * U.clamp(f(o.f - T[i])); } x.putImageData(im, 0, 0); return c; };
/* the two wings, closed, over the picture that is there already: t is how far the gilding has run */
const WINGS = (x, a, t, o) => {
  const { W, H, cx, cy, d, fw } = o, ss = U.smooth, run = ss(0.08, 0.84, t), fall = ss(0, 0.45, t);
  x.setTransform(1, 0, 0, 1, 0, 0); x.globalAlpha = 1; x.lineJoin = 'miter'; x.lineCap = 'butt';
  /* cracks run out from the seam, the light behind it goes ahead in them, and the varnish soaks from them into the paint */
  o.f = 1.26 * Math.pow(U.clamp(t / 0.88), 1.35); const c2 = o.tmp, y = c2 && U.ctx(c2), paint = (im, f, col, how, al) => { y.setTransform(1, 0, 0, 1, 0, 0); y.globalAlpha = 1; y.globalCompositeOperation = 'copy'; y.fillStyle = 'rgba(0,0,0,0)'; y.fillRect(0, 0, W, H); y.globalCompositeOperation = 'source-over'; NET(y, im, W, H, cx, d); y.globalCompositeOperation = 'destination-in'; y.drawImage(STAIN(o, [0, 0, 0], f), 0, 0, W, H); if (col) { y.globalCompositeOperation = 'source-in'; y.fillStyle = col; y.fillRect(0, 0, W, H); } x.globalCompositeOperation = how; x.globalAlpha = al; x.drawImage(c2, 0, 0); };
  x.globalCompositeOperation = 'multiply'; x.drawImage(STAIN(o, [185, 141, 78], (q) => 0.31 * U.clamp((q - 0.05) / 0.16)), 0, 0, W, H);
  if (OAK.craq) { paint(OAK.craq, (q) => q / 0.03, '', 'multiply', 0.66); if (t < 1) paint(OAK.thread, (q) => (q < 0 ? 0 : Math.min(1, q / 0.02) * (1 - (q - 0.02) / 0.17)), o.night ? 'rgb(214,226,246)' : 'rgb(255,205,112)', 'source-over', 1); }
  x.globalCompositeOperation = 'multiply'; const jl = ss(0.10, 0.70, t) * Math.max(cy, H - cy); x.globalAlpha = 0.8; for (const q of o.joints) { x.fillStyle = 'rgba(30,17,6,.75)'; x.fillRect(q, cy - jl, 1.6 * d, jl * 2); x.fillStyle = 'rgba(30,17,6,.22)'; x.fillRect(q - 5 * d, cy - jl, 11 * d, jl * 2); }
  x.globalCompositeOperation = 'source-over';
  /* the moulding runs from the clasp up and down the seam, along head and foot, and down the hinges: the dark ground first, and
     on it the leaf, laid in strokes that never end together */
  const h2 = fw / 2, path = (side, up) => { const x0 = side < 0 ? cx - h2 : cx + h2, x1 = side < 0 ? h2 : W - h2, y1 = up ? h2 : H - h2; return [[x0, cy], [x0, y1], [x1, y1], [x1, cy]]; };
  const late = (l) => U.clamp(run * 1.12 - 0.12 * l), lay = (w, off, style, alpha, rn) => { x.lineWidth = w; x.strokeStyle = style; x.globalAlpha = alpha; for (const s of [-1, 1]) for (const up of [0, 1]) { const p = path(s, up), sx = s < 0 ? -1 : 1, q = [[p[0][0] + sx * off, p[0][1]], [p[1][0] + sx * off, p[1][1] + (up ? off : -off)], [p[2][0] - sx * off, p[2][1] + (up ? off : -off)], [p[3][0] - sx * off, p[3][1]]], L = Math.abs(q[1][1] - q[0][1]) + Math.abs(q[2][0] - q[1][0]) + Math.abs(q[3][1] - q[2][1]); x.setLineDash([L * (rn === undefined ? late(1) : rn) + 0.01, L * 2]); x.beginPath(); q.forEach((v, i) => (i ? x.lineTo(v[0], v[1]) : x.moveTo(v[0], v[1]))); x.stroke(); } x.setLineDash([]); };
  lay(fw * 0.5, fw * 0.95, 'rgba(8,4,1,1)', 0.22, run); lay(fw * 0.24, fw * 0.62, 'rgba(8,4,1,1)', 0.45, run); lay(fw, 0, o.night ? '#33261c' : '#56260f', 1, run);
  for (let j = 0; j < 11; j++) lay(fw / 11 + 0.9 * d, -h2 + (j + 0.5) * fw / 11, o.gold, 1, late(0.25 + 0.75 * o.run[j * 3]));
  lay(fw * 0.46, h2 * 0.30, '#3a2108', 0.30); lay(fw * 0.10, -h2 * 0.92, '#1c1006', 0.9); lay(fw * 0.16, -h2 * 0.42, o.hi, 0.55); lay(fw * 0.13, h2 * 0.12, '#2a1807', 0.62); lay(fw * 0.10, h2 * 0.44, o.hi, 0.42); lay(fw * 0.10, h2 * 0.92, '#1c1006', 0.8);
  /* forged hinges */
  const hk = ss(0.50, 0.95, t); if (hk > 0) for (const s of [-1, 1]) for (const f of [0.17, 0.83]) { const l = o.hinge * hk, b = fw * 0.62; x.save(); x.translate(s < 0 ? 0 : W, H * f); x.scale(-s, 1); x.globalAlpha = 1; const draw = () => { x.beginPath(); x.moveTo(-2, -b); x.quadraticCurveTo(l * 0.5, -b * 0.78, l * 0.86, -b * 0.34); x.bezierCurveTo(l * 0.88, -b * 1.5, l * 1.02, -b * 1.5, l * 0.99, -b * 0.55); x.lineTo(l * 1.13, 0); x.lineTo(l * 0.99, b * 0.55); x.bezierCurveTo(l * 1.02, b * 1.5, l * 0.88, b * 1.5, l * 0.86, b * 0.34); x.quadraticCurveTo(l * 0.5, b * 0.78, -2, b); x.closePath(); };
    x.translate(0, 3 * d); x.fillStyle = 'rgba(5,3,1,.5)'; draw(); x.fill(); x.translate(0, -3 * d); x.fillStyle = '#17120d'; draw(); x.fill(); x.lineWidth = 1.3 * d; x.strokeStyle = o.night ? 'rgba(214,190,140,.38)' : 'rgba(236,196,120,.50)'; draw(); x.stroke();
    for (const n of [0.16, 0.44, 0.70]) { x.beginPath(); x.arc(l * n, 0, b * 0.24, 0, 7); x.fillStyle = '#060403'; x.fill(); x.beginPath(); x.arc(l * n - 0.6 * d, -0.8 * d, b * 0.15, 0, 7); x.fillStyle = o.night ? '#8d7a55' : '#c79a4c'; x.fill(); } x.restore(); }
  /* the seam, with the light that is kept behind it */
  const L = fall * Math.max(cy, H - cy); x.globalAlpha = 1; x.fillStyle = '#080402'; x.fillRect(cx - 1.7 * d, cy - L, 3.4 * d, L * 2);
};
const ARRIVE = (x, a) => {
  const W = x.canvas.width, H = x.canvas.height, d = a.dpr, k = a.k, ss = U.smooth, night = a.S.night > 0.5 || a.S.dark; x.setTransform(1, 0, 0, 1, 0, 0);
  if (k >= 1) { x.clearRect(0, 0, W, H); OAK.of = null; OAK.comp = OAK.o = null; return; }
  if (OAK.of !== a.old) {
    const fw = Math.max(13, Math.min(30, Math.min(a.w, a.h) * 0.030)) * d, cx = (a.box.x + a.box.s / 2) * d, cy = (a.box.y + a.box.s * 0.5) * d, g = GILDED(256, 256, night, 5, 2.6), c = U.canvas(W, H), y = U.ctx(c);
    const o = OAK.o = { W, H, cx, cy, d, fw, night, joints: [0.33, 0.68].flatMap((f) => [cx * f, W - (W - cx) * f]), hinge: Math.min(cx * 0.52, 300 * d), gold: x.createPattern(g, 'repeat'), hi: night ? '#e9d3a0' : '#ffe9b0', edge: EDGE(night), run: (() => { const r = A.rng(23); return Array.from({ length: 40 }, () => r()); })(), reach: REACH(W, H, cx, cy, d), tmp: U.canvas(W, H), f: 0 };
    y.drawImage(a.old, 0, 0); WINGS(y, a, 1, o); OAK.of = a.old; OAK.comp = c;
  }
  const o = OAK.o, { cx, cy } = o, warm = night ? [206, 220, 240] : [255, 206, 128], glow = (A0) => 'rgba(' + warm.join() + ',' + A0.toFixed(3) + ')';
  const t = Math.min(1, k / SHUT);
  const slit = (w, alpha, L) => { if (alpha <= 0.004 || L < 2) return; const g = x.createRadialGradient(0, 0, 0, 0, 0, 1); g.addColorStop(0, glow(alpha)); g.addColorStop(0.30, glow(alpha * 0.62)); g.addColorStop(0.62, glow(alpha * 0.20)); g.addColorStop(1, glow(0)); x.save(); x.translate(cx, cy); x.scale(w * 1.3, L * 1.25); x.globalAlpha = 1; x.fillStyle = g; x.fillRect(-1, -1, 2, 2); x.restore(); };
  if (t < 1) {
    x.globalCompositeOperation = 'copy'; x.drawImage(a.old, 0, 0); x.globalCompositeOperation = 'source-over'; WINGS(x, a, t, o);
    const L = ss(0, 0.45, t) * Math.max(cy, H - cy), b = ss(0.05, 0.6, t); slit(26 * d, 0.34 * b, L); slit(3.2 * d, 0.9 * b, L); return;
  }
  /* open */
  const D = 1.15 * W + 0.22 * H, mid = W / 2, N = 34, th = o.fw * 1.25, turn = (at) => { const u = U.clamp((k - at) / (1 - at)), e = u * u * (3 - 2 * u); return 0.10 * ss(0, 0.16, u) * 0.5 + e * 1.36; }, eL = turn(SHUT), eR = turn(SHUT + 0.045), op = ss(SHUT, 0.79, k);
  x.globalCompositeOperation = 'source-over'; x.clearRect(0, 0, W, H); x.globalAlpha = 1;
  x.fillStyle = 'rgba(7,4,2,' + (0.94 * (1 - op) ** 1.4).toFixed(3) + ')'; x.fillRect(0, 0, W, H);
  for (const s of [-1, 1]) {
    const an = s < 0 ? eL : eR, ca = Math.cos(an), sa = Math.sin(an), w = s < 0 ? cx : W - cx, hx = s < 0 ? 0 : W, X = (r, z) => { const px = hx - s * (r * ca + z * sa), dz = r * sa - z * ca; return [mid + (px - mid) * D / (D - dz), D / (D - dz)]; };
    const F = X(w, 0), B = X(w, th), out = (v) => (s < 0 ? v < -2 : v > W + 2);
    /* its shadow on what stands behind */
    if (!out(B[0])) { const l = 230 * d, g = x.createLinearGradient(B[0], 0, B[0] - s * l, 0); g.addColorStop(0, 'rgba(5,3,1,' + (0.62 * (1 - 0.6 * op)).toFixed(3) + ')'); g.addColorStop(1, 'rgba(5,3,1,0)'); x.fillStyle = g; x.fillRect(s < 0 ? B[0] : B[0] - l, 0, l, H); }
    for (let i = 0; i < N; i++) { const r0 = w * i / N, r1 = w * (i + 1) / N, p0 = X(r0, 0), p1 = X(r1, 0), sc = (p0[1] + p1[1]) / 2, l = Math.min(p0[0], p1[0]), q = Math.abs(p1[0] - p0[0]); if (l > W || l + q < 0) continue; x.drawImage(OAK.comp, s < 0 ? r0 : W - r1, 0, r1 - r0, H, l - 0.5, cy - cy * sc, q + 1, H * sc); }
    if (!out(F[0])) { const g = x.createLinearGradient(hx, 0, F[0], 0), dk = Math.min(0.80, 0.10 + 0.86 * sa); g.addColorStop(0, 'rgba(6,4,2,' + (dk * 0.75).toFixed(3) + ')'); g.addColorStop(0.82, 'rgba(6,4,2,' + dk.toFixed(3) + ')'); g.addColorStop(1, 'rgba(6,4,2,' + (dk * 0.62).toFixed(3) + ')'); x.fillStyle = g; x.fillRect(Math.min(hx, F[0]), 0, Math.abs(F[0] - hx), H); }
    /* how thick it is, and that somebody gilded even that */
    if (!out(B[0])) { const l = Math.min(F[0], B[0]), q = Math.abs(B[0] - F[0]); x.drawImage(o.edge, l, cy - cy * F[1], q + 0.6, H * F[1]); const g = x.createLinearGradient(F[0], 0, B[0], 0); g.addColorStop(0, 'rgba(6,4,2,.62)'); g.addColorStop(0.22, 'rgba(6,4,2,.34)'); g.addColorStop(0.60, 'rgba(6,4,2,.20)'); g.addColorStop(0.90, glow(0.26)); g.addColorStop(1, glow(0.08)); x.fillStyle = g; x.fillRect(l, 0, q + 0.6, H); x.fillStyle = 'rgba(5,3,1,.85)'; x.fillRect(F[0] - 0.8 * d, 0, 1.6 * d, H); }
  }
  const gap = 1 - ss(SHUT, 0.53, k); slit(70 * d, 0.30 * gap, H); slit(8 * d, 0.55 * gap, H);
};
