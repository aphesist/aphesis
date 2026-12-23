/* ---------- how this world takes the place of the last one ----------
   The place is connected. Leads are shot out of the φ to both sides, and where one is plugged in, what one sees loses its
   supply and is strung: it turns into wires, thick where it was dark (by night: bright where it was bright). For a moment
   the whole of the last world hangs there as a picture made of wires. Then they are let go, one here and one there, each at
   one of its two ends; they swing down with their piece of the picture still on them, and the street is behind them. */
const REWIRE = { ms: 3200, fps: 12 };
const rewire = (() => {
  const DAY = { ground: '#fbf7f3', wire: '#201c19', deep: '#6d0f1b', lead: '#201c19', edge: '#fbf7f3', live: '#8d0f1c' }, NIGHT = { ground: '#04151b', wire: '#a9d3cc', deep: '#8a1a2c', lead: '#9fd0ca', edge: '#04151b', live: '#e04a5a' };
  let M = null;
  function make(a) {
    const W = a.old.width, H = a.old.height, d = a.dpr, n = Math.min(168, Math.round(a.h / 5.6)), m = Math.min(156, Math.round(a.w / 8)), dark = !!a.S.dark, col = dark ? NIGHT : DAY, r = A.rng(41), cx = a.box.x + a.box.s / 2, cy = a.box.y + a.box.s / 2;
    /* its tones, one row to a wire: spread over all there is between the two inks, and each part set off from what is round it */
    const c = U.canvas(m, n), q = U.ctx(c, { willReadFrequently: true }); q.imageSmoothingEnabled = true; q.imageSmoothingQuality = 'high'; q.drawImage(a.old, 0, 0, m, n); const px = q.getImageData(0, 0, m, n).data, L = new Float32Array(m * n), hist = new Float32Array(64);
    for (let i = 0; i < m * n; i++) { L[i] = (px[i * 4] * 0.3 + px[i * 4 + 1] * 0.59 + px[i * 4 + 2] * 0.11) / 255; hist[Math.min(63, L[i] * 64 | 0)]++; } let sum = 0; for (let i = 0; i < 64; i++) { sum += hist[i]; hist[i] = sum / (m * n); }
    const b = U.canvas(Math.ceil(m / 9), Math.ceil(n / 9)), bq = U.ctx(b, { willReadFrequently: true }); bq.imageSmoothingEnabled = true; bq.imageSmoothingQuality = 'high'; bq.drawImage(c, 0, 0, b.width, b.height); q.imageSmoothingQuality = 'low'; q.drawImage(b, 0, 0, m, n); const bp = q.getImageData(0, 0, m, n).data, T = new Float32Array(m * n);
    for (let y = 0, i = 0; y < n; y++) for (let x = 0; x < m; x++, i++) { const v = L[i] * 63, k = Math.floor(v), e = lerp(hist[k], hist[Math.min(63, k + 1)], v - k), o = i * 4, near = (bp[o] * 0.3 + bp[o + 1] * 0.59 + bp[o + 2] * 0.11) / 255, t = dark ? clamp(e * 0.3 + L[i] * 0.7 + (L[i] - near) * 0.8) : clamp(e * 0.55 + L[i] * 0.45 + (L[i] - near) * 0.9); T[i] = dark ? Math.pow(t, 1.7) : Math.pow(1 - t, 1.1); }
    const rows = [], s = a.h / n;
    /* the leads: from the φ to places on both sides */
    const per = a.w < a.h ? 14 : 18, leads = []; [-1, 1].forEach((v) => { for (let j = 0; j < per; j++) leads.push({ v, y: (j + 0.3 + r() * 0.4) / per * a.h, at: 0.01 + r() * 0.13, sag: 20 + r() * 60, red: r() > 0.82 }); });
    for (let i = 0; i < n; i++) {
      const y = (i + 0.5) * s, w = {}; [-1, 1].forEach((v) => { let best = 1e9; leads.forEach((l) => { if (l.v === v) best = Math.min(best, l.at + 0.075 + Math.abs(l.y - y) / a.h * 0.75); }); w[v] = best + r() * 0.035; });
      const o = (i * 5) % 4, out = 0.39 + 0.3 * (0.62 * [0, 2, 1, 3][o] / 3 + 0.38 * Math.abs(y - cy) / Math.max(cy, a.h - cy)) + r() * 0.03;
      rows.push({ i, y0: Math.round(i * s * d), y1: Math.round((i + 1) * s * d), y, w, out, v: r() < 0.5 ? -1 : 1, red: r() > 0.955, len: 0.2 + r() * 0.05, f: r() * 6.28 });
    }
    /* all of it, strung: drawn once */
    const P = U.canvas(W, H), p = U.ctx(P); p.fillStyle = col.ground; p.fillRect(0, 0, W, H); const M1 = { a: a.old, n, m, s, T, rows, leads, P, col, dark, cx, cy };
    [0, 1].forEach((red) => { p.beginPath(); rows.forEach((o) => trace(p, M1, o, red, (e) => [e * a.w, o.y], d)); p.fillStyle = red ? col.deep : col.wire; p.fill(); }); return M1;
  }
  /* a wire along a way; its thickness is the picture. red: only where it is darkest, and all of those that carry current */
  function trace(x, M1, o, red, way, d, step, thin, bare) {
    const { m, s, T } = M1, top = [], low = []; step = step || 1; if (thin === undefined) thin = 1; bare = bare || 0; const end = () => { if (top.length > 1) { top.forEach((p, i) => (i ? x.lineTo(p[0], p[1]) : x.moveTo(p[0], p[1]))); for (let i = low.length - 1; i >= 0; i--) x.lineTo(low[i][0], low[i][1]); x.closePath(); } top.length = low.length = 0; };
    let p0 = way(0), nx = 0, ny = 1;
    for (let j = 0; j <= m; j += step) {
      const t = T[o.i * m + Math.min(m - 1, j)], on = red ? o.red || ((M1.dark ? t < 0.13 : t > 0.74) && Math.sin(j * 0.21 + o.i * 0.13) + Math.sin(j * 0.07 - o.i * 0.19) > 0.55) : !o.red, p = way(j / m), dx = p[0] - p0[0], dy = p[1] - p0[1], l = Math.hypot(dx, dy); if (l > 1e-3) { nx = -dy / l; ny = dx / l; } p0 = p; if (!on) { end(); continue; }
      const h = (0.09 * Math.min(1, thin * 2 + bare) + 0.4 * t * thin) * s * (1 + 0.16 * Math.sin(j * 1.7 + o.f)); top.push([(p[0] - nx * h) * d, (p[1] - ny * h) * d]); low.push([(p[0] + nx * h) * d, (p[1] + ny * h) * d]);
    } end();
  }
  /* a wire of the length l that is held at (hx, y) and has been let go at the other end, v: to which side it lies. g: how far it has come down */
  function swung(hx, y, l, v, g, m) { const P = [[hx, y]], ds = l / m; let X = 0, Y = 0; for (let j = 1; j <= m; j++) { const e = j / m, dy = Math.min(ds * 0.9995, 2.4 * g * e * ds * (1 + 0.5 * e)); X += Math.sqrt(ds * ds - dy * dy); Y += dy; P.push([hx + v * X, y + Y]); } return P; }
  return function (x, a) {
    /* while they fall it is drawn less often: a place that many wires pass must not turn from dark to light and back more than
       three times in a second */
    const W = x.canvas.width, H = x.canvas.height, d = a.dpr, q8 = 8 * REWIRE.ms / 1000, k = a.k > 0.37 && a.k < 1 ? Math.floor(a.k * q8) / q8 : a.k; if (M && M.a === a.old && M.k === k && k < 1) return; x.setTransform(1, 0, 0, 1, 0, 0);
    if (k >= 1) { x.clearRect(0, 0, W, H); M = null; return; }
    x.globalCompositeOperation = 'copy'; if (V.calm) { x.globalAlpha = 1 - k; x.drawImage(a.old, 0, 0); x.globalAlpha = 1; return; }
    if (!M || M.a !== a.old) M = make(a); M.k = k; x.drawImage(a.old, 0, 0); x.globalCompositeOperation = 'source-over';
    const { rows, leads, col, P, m, cx, cy } = M, C = Math.round(cx * d), fall = [];
    rows.forEach((o) => {
      const h = o.y1 - o.y0, t = (k - o.out) / o.len; if (t > 0) { x.clearRect(0, o.y0, W, h); if (t < 1.5) fall.push([o, t]); return; }
      /* where it is plugged in, it is strung from the side towards the φ */
      const l = clamp((k - o.w[-1]) / 0.15), r = clamp((k - o.w[1]) / 0.15); if (l > 0) { const w = Math.round(C * (1 - (1 - l) * (1 - l))); if (w > 0) x.drawImage(P, 0, o.y0, w, h, 0, o.y0, w, h); } if (r > 0) { const w = Math.round((W - C) * (1 - (1 - r) * (1 - r))); if (w > 0) x.drawImage(P, W - w, o.y0, w, h, W - w, o.y0, w, h); }
    });
    /* the leads */
    leads.forEach((l, i) => {
      const e = clamp((k - l.at) / 0.075), g = clamp((k - 0.34 - (i % 7) * 0.02) / 0.22); if (e <= 0 || g >= 1) return; const x1 = l.v < 0 ? -4 : a.w + 4, x0 = cx + l.v * a.box.s * 0.014, y0 = cy + (l.y - cy) / a.h * a.box.s * 0.78, n = 26, Q = [];
      if (g > 0) { const len = Math.hypot(x1 - x0, l.y - y0); swung(x1, l.y, len, -l.v, g * g * 3, n).forEach((p) => Q.push(p)); }
      else for (let j = 0; j <= n; j++) { const u = j / n * e; Q.push([lerp(x0, x1, u), lerp(y0, l.y, u) + l.sag * 4 * u * (1 - u) * (0.5 + 0.5 * e)]); }
      x.beginPath(); Q.forEach((p, j) => (j ? x.lineTo(p[0] * d, p[1] * d) : x.moveTo(p[0] * d, p[1] * d))); x.lineCap = 'butt'; if (g <= 0) { x.lineWidth = 5 * d; x.strokeStyle = col.edge; x.stroke(); } x.lineWidth = (l.red ? 2.8 : 2.4) * d; x.strokeStyle = l.red ? col.live : col.lead; x.stroke();
      if (e < 1) { const p = Q[n], p0 = Q[n - 1], an = Math.atan2(p[1] - p0[1], p[0] - p0[0]); x.save(); x.translate(p[0] * d, p[1] * d); x.rotate(an); x.fillStyle = col.lead; x.fillRect(-9 * d, -4 * d, 15 * d, 8 * d); x.fillStyle = col.live; x.fillRect(-9 * d, -4 * d, 3 * d, 8 * d); x.fillStyle = col.wire; x.fillRect(6 * d, -1.5 * d, 8 * d, 3 * d); x.restore(); }
    });
    /* what has been let go. There is no current on it any more, so the picture runs out of it while it comes down, but for one
       here and there, and two of three burn out like a filament. (It also keeps the light quiet: a hundred thick wires that pass
       a place in one second are a flicker) */
    const tall = a.w < a.h, st = Math.max(1, Math.round(m / 70)); [0, 1].forEach((red) => { x.beginPath(); fall.forEach(([o, t]) => { const g = t * t * 2.6, s0 = o.v < 0 ? -6 : a.w + 6, y = o.y + Math.max(0, t - 0.85) * Math.max(0, t - 0.85) * a.h * 6, Q = o.k === k && red ? o.Q : swung(s0, y, a.w + 12, -o.v, g, Math.ceil(m / st)); o.Q = Q; o.k = k; const N = Q.length - 1; trace(x, M, o, red, (e) => { const u = (o.v < 0 ? e : 1 - e) * N, i = Math.min(N - 1, Math.floor(u)); return [lerp(Q[i][0], Q[i + 1][0], u - i), lerp(Q[i][1], Q[i + 1][1], u - i)]; }, d, st, o.i % (tall ? 9 : 6) === 3 ? 1 : clamp(1 - (tall ? 2.7 : 2) * t), o.i % 3 ? clamp(1.5 - 2.2 * t) : tall ? 0.8 : 1); }); x.fillStyle = red ? col.deep : col.wire; x.fill(); });
  };
})();
