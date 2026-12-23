/* ---------- how one comes here: an altarpiece is opened ---------- */
/* The last world turns out to be the outside of two wings of oak, painted long ago and cracked since. The φ is their clasp: from
   there light runs up and down the seam between them, and gilding along their edges to the hinges. Then they are opened, one a
   little after the other, and what they kept stands behind them, still dark, until the light gets in. */
const OAK = { craq: null, of: null };
const OAKREADY = () => (OAK.craq ? Promise.resolve() : Promise.race([U.image(asset('craq.webp')).then((im) => {
  const c = U.canvas(im.width, im.height), x = U.ctx(c); x.fillStyle = '#fff'; x.fillRect(0, 0, c.width, c.height); x.globalCompositeOperation = 'difference'; x.drawImage(im, 0, 0); OAK.craq = c;   /* dark lines on white */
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
/* the two wings, closed, over the picture that is there already: t is how far the gilding has run */
const WINGS = (x, a, t, o) => {
  const { W, H, cx, cy, d, fw } = o, ss = U.smooth, run = ss(0.08, 0.84, t), fall = ss(0, 0.45, t);
  x.setTransform(1, 0, 0, 1, 0, 0); x.globalAlpha = 1; x.lineJoin = 'miter'; x.lineCap = 'butt';
  /* varnish and cracks, from the clasp outwards; the joints of the boards. They do not run in a circle: some have got far already */
  const far = Math.hypot(W, H) * 0.62 * ss(0, 0.85, t), front = (q) => { x.beginPath(); for (let i = 0; i < 72; i++) { const an = i / 72 * Math.PI * 2, f = far * q * (0.62 + 0.52 * o.run[i] + 0.10 * o.run[(i * 7) % 72]); x.lineTo(cx + Math.cos(an) * f, cy + Math.sin(an) * f * 0.92); } x.closePath(); x.clip(); };
  for (const [q, v] of [[1, 0.10], [0.90, 0.11], [0.78, 0.12]]) { x.save(); front(q); x.globalCompositeOperation = 'multiply'; x.globalAlpha = v; x.fillStyle = '#b98d4e'; x.fillRect(0, 0, W, H); x.restore(); }
  x.save(); front(1.06); x.globalCompositeOperation = 'multiply';
  if (OAK.craq) { x.globalAlpha = 0.62; const n = OAK.craq.width * 0.62 * d; for (let X = cx - n * Math.ceil(cx / n); X < W; X += n) for (let Y = 0; Y < H; Y += n) x.drawImage(OAK.craq, X, Y, n, n); }
  x.globalAlpha = 0.8; for (const q of o.joints) { x.fillStyle = 'rgba(30,17,6,.75)'; x.fillRect(q, 0, 1.6 * d, H); x.fillStyle = 'rgba(30,17,6,.22)'; x.fillRect(q - 5 * d, 0, 11 * d, H); }
  x.restore();
  /* the moulding runs from the clasp up and down the seam, along head and foot, and down the hinges */
  const h2 = fw / 2, path = (side, up) => { const x0 = side < 0 ? cx - h2 : cx + h2, x1 = side < 0 ? h2 : W - h2, y1 = up ? h2 : H - h2; return [[x0, cy], [x0, y1], [x1, y1], [x1, cy]]; };
  const lay = (w, off, style, alpha) => { x.lineWidth = w; x.strokeStyle = style; x.globalAlpha = alpha; for (const s of [-1, 1]) for (const up of [0, 1]) { const p = path(s, up), sx = s < 0 ? -1 : 1, q = [[p[0][0] + sx * off, p[0][1]], [p[1][0] + sx * off, p[1][1] + (up ? off : -off)], [p[2][0] - sx * off, p[2][1] + (up ? off : -off)], [p[3][0] - sx * off, p[3][1]]], L = Math.abs(q[1][1] - q[0][1]) + Math.abs(q[2][0] - q[1][0]) + Math.abs(q[3][1] - q[2][1]); x.setLineDash([L * run + 0.01, L * 2]); x.beginPath(); q.forEach((v, i) => (i ? x.lineTo(v[0], v[1]) : x.moveTo(v[0], v[1]))); x.stroke(); } x.setLineDash([]); };
  lay(fw * 0.5, fw * 0.95, 'rgba(8,4,1,1)', 0.22); lay(fw * 0.24, fw * 0.62, 'rgba(8,4,1,1)', 0.45); lay(fw, 0, o.gold, 1);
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
    const o = OAK.o = { W, H, cx, cy, d, fw, night, joints: [0.33, 0.68].flatMap((f) => [cx * f, W - (W - cx) * f]), hinge: Math.min(cx * 0.52, 300 * d), gold: x.createPattern(g, 'repeat'), hi: night ? '#e9d3a0' : '#ffe9b0', edge: EDGE(night), run: (() => { const r = A.rng(23); return Array.from({ length: 72 }, () => r()); })() };
    y.drawImage(a.old, 0, 0); WINGS(y, a, 1, o); OAK.of = a.old; OAK.comp = c;
  }
  const o = OAK.o, { cx, cy } = o, warm = night ? [206, 220, 240] : [255, 206, 128], glow = (A0) => 'rgba(' + warm.join() + ',' + A0.toFixed(3) + ')';
  const t = Math.min(1, k / 0.30);
  const slit = (w, alpha, L) => { if (alpha <= 0.004) return; const g = x.createLinearGradient(cx - w, 0, cx + w, 0); g.addColorStop(0, glow(0)); g.addColorStop(0.5, glow(alpha)); g.addColorStop(1, glow(0)); x.globalAlpha = 1; x.fillStyle = g; x.fillRect(cx - w, cy - L, w * 2, L * 2); };
  if (t < 1) {
    x.globalCompositeOperation = 'copy'; x.drawImage(a.old, 0, 0); x.globalCompositeOperation = 'source-over'; WINGS(x, a, t, o);
    const L = ss(0, 0.45, t) * Math.max(cy, H - cy), b = ss(0.05, 0.6, t); slit(26 * d, 0.34 * b, L); slit(3.2 * d, 0.9 * b, L); return;
  }
  /* open */
  const D = 1.15 * W + 0.22 * H, mid = W / 2, N = 34, th = o.fw * 1.25, turn = (at) => { const u = U.clamp((k - at) / (1 - at)), e = u * u * (3 - 2 * u); return 0.10 * ss(0, 0.16, u) * 0.5 + e * 1.36; }, eL = turn(0.30), eR = turn(0.345), op = ss(0.30, 0.78, k);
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
  const gap = 1 - ss(0.30, 0.52, k); slit(70 * d, 0.30 * gap, H); slit(8 * d, 0.55 * gap, H);
};
