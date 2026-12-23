/* How the meadow takes the place of another world: it grows through its picture. The φ greens over; moss settles on
   whatever had an edge there; at the φ's foot and all along the bottom single blades come up in front of the old picture,
   short ones first and then taller than the screen; each one that stands has torn it, and through the tear one sees the
   real meadow; the wind goes through once and opens the tears. What was left between them goes off as seeds, each with a
   sliver of the old world hanging under it, toward the light. By night a firefly goes ahead. */
const PHI = new Image(); PHI.src = asset('phi.webp');
let grown = null;
function overgrow(x, a) {
  const W = x.canvas.width, H = x.canvas.height, d = a.dpr, k = a.k, { smooth, mix, clamp, hash, vn } = M; if (k >= 1) { x.clearRect(0, 0, W, H); grown = null; return; }
  const n = S.night, tone = (p, q, f = 1) => p.map((v, i) => Math.round(mix(v, q[i], n) * f)), css = (c, o = 1) => 'rgba(' + c.join() + ',' + o + ')', deep = tone([20, 50, 20], [5, 20, 25]), mid = tone([58, 110, 38], [15, 48, 52]), light = tone([126, 172, 68], [58, 108, 110]), rim = tone([226, 238, 168], [186, 220, 212]);
  const home = S.u < 0.5, q = home ? a.box : S.seal, small = home ? 1 : clamp(q.s / 150, 0.3, 1), fx = (q.x + q.s * 0.5) * d, fy = (q.y + q.s * 0.87) * d, u = Math.min(W, H) / 900, far = Math.hypot(Math.max(fx, W - fx), Math.max(fy, H - fy));
  if (!grown || grown.old !== a.old) {
    const R = M.rng(41), N = Math.max(62, Math.round(W / d / 11)), blades = [], moss = [], scraps = [];
    /* the brush: a strip of long strokes in one tone and its neighbours, laid along every blade */
    const brush = (c, e, f) => { const t = U.canvas(64, 256), g = U.ctx(t); g.fillStyle = css(c); g.fillRect(0, 0, 64, 256); for (let i = 0; i < 120; i++) { const X = R() * 64, Y = R() * 256, l = 50 + 130 * R(), w = 1 + 4.5 * R(), z = R(); g.fillStyle = css(z < 0.55 ? e : f, 0.18 + 0.42 * R()); for (const ox of [-64, 0, 64]) for (const oy of [-256, 0, 256]) { g.beginPath(); g.moveTo(X + ox, Y + oy); g.quadraticCurveTo(X + ox + w, Y + oy + l / 2, X + ox + (R() - 0.5), Y + oy + l); g.quadraticCurveTo(X + ox - w, Y + oy + l / 2, X + ox, Y + oy); g.fill(); } } return x.createPattern(t, 'repeat'); };
    const paint = [brush(deep, mid, tone([12, 34, 16], [3, 12, 18])), brush(mid, light, deep), brush(light, rim, mid)];
    for (let i = 0; i < 30; i++) { const s = (R() - 0.5) * 2; blades.push({ x: fx + s * q.s * 0.25 * d, y: fy + (Math.abs(R()) * 34 + 8) * d * small, h: (120 + 220 * R()) * (1.1 - 0.4 * Math.abs(s)) * u * small, w: (2.2 + 2.4 * R()) * u * small, wide: (1.2 + 2.6 * R()) * u * small, lean: s * 0.40 + (R() - 0.5) * 0.24, b: 0.004 + 0.07 * Math.abs(s) + 0.05 * R(), r: R(), t: i % 3, slit: 1 }); }
    for (let i = 0; i < N; i++) { const o = (i + R() * 0.6) / N, X = ((i * 0.61803) % 1) * 1.12 * W - 0.06 * W, h = H * (0.13 + 1.34 * Math.pow(o, 1.15)) * (0.84 + 0.32 * R()); blades.push({ x: X, y: H + 14 * d, h, w: (5 + 15 * o + 6 * R()) * u, wide: W / 14 * (0.62 + 0.75 * o) + 20 * u, lean: (R() - 0.5) * 0.44 * (1.15 - 0.5 * o), b: 0.03 + 0.56 * o + 0.12 * Math.abs(X - fx) / W + 0.05 * R(), r: R(), t: (R() * 3) | 0, slit: 0 }); }
    /* where the old picture has edges, moss */
    const w = W >= H ? 190 : 100, h = Math.round(w * H / W), c = U.canvas(w, h), m = U.ctx(c, { willReadFrequently: true }); m.drawImage(a.old, 0, 0, w, h); let p = null; try { p = m.getImageData(0, 0, w, h).data; } catch (_) { /* a picture that may not be read has no moss */ }
    if (p) { const l = (i, j) => { const o = (j * w + i) * 4; return p[o] * 0.3 + p[o + 1] * 0.59 + p[o + 2] * 0.11; }, all = []; for (let j = 1; j < h - 1; j++) for (let i = 1; i < w - 1; i++) { const e = Math.abs(l(i + 1, j) - l(i - 1, j)) + Math.abs(l(i, j + 1) - l(i, j - 1)); if (e > 34) all.push([i, j, e * (0.4 + 0.6 * R())]); } all.sort((s, t) => t[2] - s[2]);
      for (const [i, j] of all.slice(0, 900)) { const X = (i + R()) / w * W, Y = (j + R()) / h * H; moss.push({ x: X, y: Y, b: 0.02 + 0.46 * Math.hypot(X - fx, Y - fy) / far + 0.05 * R(), s: (3.5 + 9 * R() * R()) * u, r: R() }); } }
    for (let i = 0; i < 130; i++) { const o = Math.pow(R(), 0.8); const X = R() * W; scraps.push({ x: X, y: H * (1 - o), s: (9 + 15 * R()) * u, b: 0.08 + 0.62 * o + 0.10 * Math.abs(X - fx) / W + 0.06 * R(), ph: R() * 6.28, r: R(), turn: (R() - 0.5) * 2.4 }); }
    grown = { old: a.old, blades, moss, scraps, paint };
  }
  const G = grown, ease = (t) => t * t * (3 - 2 * t), gust = (X) => { const f = (k - 0.30) / 0.42, v = X / W - mix(-0.25, 1.25, f); return Math.exp(-v * v * 9) * smooth(0.28, 0.36, k) * smooth(0.76, 0.66, k); };
  /* one blade, or the tear it has made: from its foot to its tip, w wide at each side, f of its length; ragged as torn paper
     is. The ones before the φ (slit) stay as narrow as grass, so that it is always seen between them */
  const bend = (b) => b.lean + gust(b.x + b.lean * b.h * 0.5) * 0.42 + Math.sin(k * 26 + b.r * 9) * 0.018;
  const shape = (b, w, f, rag, side) => {
    const t = bend(b), L = b.h * f, cx = b.x + Math.sin(t) * L * 0.28, cy = b.y - L * 0.6, tx = b.x + Math.sin(t) * L, ty = b.y - Math.cos(t) * L, n1 = 16, at = (v, s) => { const i = 1 - v, X = i * i * b.x + 2 * i * v * cx + v * v * tx, Y = i * i * b.y + 2 * i * v * cy + v * v * ty, p = b.slit ? Math.pow(Math.sin(Math.PI * (0.03 + 0.97 * v)), 0.85) : (0.62 + 0.95 * v * (1 - v)) * Math.pow(1 - v, 0.55) * 1.1, g = rag ? (vn(v * L * 0.03 / u + b.r * 40, s * 7 + b.r * 9) - 0.5) * rag + (vn(v * L * 0.11 / u + b.r * 70, s * 5) - 0.5) * rag * 0.45 : 0; return [X + s * (w * p + g * (p > 0.02 ? 1 : 0)), Y]; };
    if (side === undefined) { let v = at(0, -1); x.moveTo(v[0], v[1]); for (let i = 1; i <= n1; i++) { v = at(i / n1, -1); x.lineTo(v[0], v[1]); } for (let i = n1 - 1; i >= 0; i--) { v = at(i / n1, 1); x.lineTo(v[0], v[1]); } }
    else { x.moveTo(b.x, b.y); let v; for (let i = 1; i <= n1; i++) { v = at(i / n1, 0); x.lineTo(v[0], v[1]); } for (let i = n1 - 1; i >= 0; i--) { v = at(i / n1, side); x.lineTo(v[0], v[1]); } }
    x.closePath();
  };
  const lay = (b, w, f, i) => { const p = G.paint[i], t = bend(b); p.setTransform(new DOMMatrix().translateSelf(b.x, b.y).rotateSelf(t * 57.3).scaleSelf(Math.max(0.35 * u, w / 18), -Math.max(0.6 * u, b.h * f / 300))); return p; };
  const shade = (b, f) => { const g = x.createLinearGradient(0, b.y, 0, b.y - b.h * f); g.addColorStop(0, css(deep, 0.75)); g.addColorStop(0.45, css(deep, 0)); g.addColorStop(0.7, css(rim, 0)); g.addColorStop(1, css(rim, 0.55)); return g; };
  x.setTransform(1, 0, 0, 1, 0, 0); x.globalAlpha = 1; x.globalCompositeOperation = 'copy'; x.drawImage(a.old, 0, 0); x.globalCompositeOperation = 'source-over'; x.lineCap = 'round'; x.imageSmoothingEnabled = true;
  /* the φ keeps its place through everything: a dark shape at first, then it is overgrown */
  if (home) { const s = a.box.s / 1090 * d; x.save(); x.setTransform(s, 0, 0, s, a.box.x * d, a.box.y * d); x.translate(45, 90); const P = new Path2D(V.phi.path()); x.fillStyle = css(deep); x.fill(P); if (PHI.complete && PHI.naturalWidth) { x.clip(P); const g = smooth(0, 0.16, k); x.globalAlpha = 1; x.beginPath(); for (let i = 0; i < 150; i++) { const X = hash(i, 1) * 1100 - 50, Y = 1000 - hash(i, 2) * 1090, r = 170 * smooth(0.55 * (1000 - Y) / 1090, 0.55 * (1000 - Y) / 1090 + 0.45, g); if (r > 1) { x.moveTo(X + r, Y); x.arc(X, Y, r, 0, 7); } } x.clip(); if (n > 0.5) x.filter = 'saturate(.45) brightness(.8) hue-rotate(38deg)'; x.drawImage(PHI, -45, -90, 1090, 1090); x.filter = 'none'; } x.restore(); }
  /* the moss */
  [[deep, 3.2], [mid, 2.4], [light, 1.5]].forEach(([c, lw], o) => { x.strokeStyle = css(c); x.lineWidth = lw * u; x.beginPath(); for (const m of G.moss) { const g = smooth(m.b + o * 0.02, m.b + 0.11 + o * 0.03, k); if (g <= 0) continue; const nb = o === 2 ? 3 : 5; for (let i = 0; i < nb; i++) { const t = -1.57 + (i - (nb - 1) / 2) * 0.46 + (m.r - 0.5) * 1.3, l = m.s * g * (0.6 + 0.7 * ((i * 0.37 + m.r) % 1)); x.moveTo(m.x + (i - nb / 2) * 1.5 * u, m.y); x.lineTo(m.x + (i - nb / 2) * 1.5 * u + Math.cos(t) * l, m.y + Math.sin(t) * l); } } x.stroke(); });
  /* the tears: what stands has opened the picture, and it opens further; along each side of a tear the blade is still there */
  const open = [], rise = []; for (const b of G.blades) { const g = (k - b.b) / 0.115; if (g <= 0) continue; if (g < 1) rise.push([b, ease(g)]); else { const t = clamp((k - b.b - 0.115) / 0.20, 0, 1); open.push([b, b.w + b.wide * Math.pow(t, 1.7), (2 + 9 * t) * u * (b.slit ? 0.14 : 1)]); } }
  const lip = (b) => (4 + 7 * b.r) * u * (b.slit ? 0.36 : 1); for (const [i, e] of [[0, 1], [2, 0.5]]) for (const [b, w, g] of open) { x.beginPath(); shape(b, w + lip(b) * e, 1 + 0.02 * e, g); x.fillStyle = lay(b, 14 * u, 1, i); x.fill(); }
  x.globalCompositeOperation = 'destination-out'; x.fillStyle = '#000'; for (const [b, w, g] of open) { x.beginPath(); shape(b, w, 1, g); x.fill(); }
  if (k > 0.90) { x.globalAlpha = smooth(0.90, 0.97, k); x.fillRect(0, 0, W, H); x.globalAlpha = 1; }
  x.globalCompositeOperation = 'source-over';
  /* the blades on their way up, in front of everything: a side in the light and one out of it */
  for (const [b, f] of rise) { const s = b.r > 0.5 ? 1 : -1; x.beginPath(); shape(b, b.w, f, 0); x.fillStyle = lay(b, b.w, f, b.t ? 1 : 0); x.fill(); x.beginPath(); shape(b, b.w, f, 0, s); x.fillStyle = lay(b, b.w, f, b.t ? 2 : 1); x.fill(); x.beginPath(); shape(b, b.w, f, 0); x.fillStyle = shade(b, f); x.fill(); }
  /* the seeds, each with its sliver of what was there, going to where the light is */
  const lx = W * 0.24, ly = H * (n > 0.5 ? 0.30 : 0.50); for (const s of G.scraps) {
    const t = (k - s.b) / 0.27; if (t <= 0 || t >= 1) continue; const e = t * t * (0.55 + 0.45 * t), X = mix(s.x, lx, e) + Math.sin(t * 7 + s.ph) * 34 * u * t + 120 * u * t * (1 - t), Y = mix(s.y, ly, e) - Math.sin(t * Math.PI) * 130 * u * (0.4 + s.r), z = (1 - 0.8 * e) * smooth(0, 0.06, t), rot = Math.sin(t * 5 + s.ph) * 0.6, r = s.s * z; if (r < 1.5) continue;
    x.save(); x.translate(X, Y); x.rotate(rot); const top = -r * 2.5, rays = () => { x.beginPath(); x.moveTo(0, -r * 0.6); x.lineTo(0, top); for (let i = 0; i < 13; i++) { const A1 = -1.57 + (i - 6) * 0.225, l = r * (1.45 - 0.035 * Math.abs(i - 6)) * (0.92 + 0.16 * hash(i, s.r * 99 | 0)), X1 = Math.cos(A1) * l, Y1 = top + Math.sin(A1) * l; x.moveTo(0, top); x.quadraticCurveTo(X1 * 0.55, top + (Y1 - top) * 0.72, X1, Y1); } x.stroke(); };
    x.strokeStyle = css(deep, 0.42); x.lineWidth = Math.max(1.5, 2.6 * u * z); rays(); x.strokeStyle = n > 0.5 ? 'rgba(214,232,228,.95)' : 'rgba(253,253,246,1)'; x.lineWidth = Math.max(0.7, 1.05 * u * z); rays();
    x.beginPath(); x.moveTo(0, -r * 0.95); x.quadraticCurveTo(r * 0.52, r * 0.1, 0, r * 1.5); x.quadraticCurveTo(-r * 0.52, r * 0.1, 0, -r * 0.95); x.closePath(); x.lineWidth = Math.max(1, 1.8 * u * z); x.strokeStyle = css(deep, 0.8); x.stroke(); x.clip(); x.rotate(s.turn * (1 - t)); x.drawImage(a.old, clamp(s.x - s.s * 1.6, 0, W - s.s * 3.2), clamp(s.y - s.s * 1.6, 0, H - s.s * 3.2), s.s * 3.2, s.s * 3.2, -r * 1.6, -r * 1.6, r * 3.2, r * 3.2); x.restore();
  }
  /* the one that goes ahead */
  if (n > 0.3 && k < 0.9) { const t = k / 0.9, X = mix(fx, lx, smooth(0.5, 1, t)) + Math.sin(t * 9.5) * W * 0.36 * Math.sin(Math.PI * Math.min(1, t * 1.05)), Y = mix(fy, ly, Math.pow(t, 0.8)) + Math.cos(t * 7) * 46 * u, r = 74 * u, g = x.createRadialGradient(X, Y, 0, X, Y, r); g.addColorStop(0, 'rgba(246,255,214,1)'); g.addColorStop(0.07, 'rgba(206,255,140,.95)'); g.addColorStop(0.2, 'rgba(150,240,90,.32)'); g.addColorStop(1, 'rgba(120,220,80,0)'); x.globalCompositeOperation = 'lighter'; x.fillStyle = g; x.fillRect(X - r, Y - r, r * 2, r * 2); x.globalCompositeOperation = 'source-over'; }
}
