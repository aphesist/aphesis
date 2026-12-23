/* how this world comes. What is worn is a page of memory, and a page is not changed but written over. From the row the φ
   stands in, upward and downward: what is about to go is selected (paper and ink exchanged, so that its picture shows in
   lemon on the ink); it is read out once more, in pixels that grow, slipping along its rows, its columns put in order;
   and its place is free. Some blocks come back stale, once, before the new page holds.
   No place turns dark and light again more than once while the front passes it, and the rows slip three times in a second. The new page is there from the
   first, nearly forgotten, and is remembered while the old one goes; so is the metal of the φ. */
let LIVE = null, GOING = null;
function lastPage(x, a) {
  const sw = Math.ceil(a.w / 8), sh = Math.ceil(a.h / 8), tw = Math.ceil(sw / 2), th = Math.ceil(sh / 2), of = (w, h) => { const c = U.canvas(w, h); return [c, U.ctx(c, { willReadFrequently: true })]; }, [s, sx] = of(sw, sh);
  sx.imageSmoothingEnabled = true; sx.imageSmoothingQuality = 'high'; sx.drawImage(a.old, 0, 0, sw, sh); const im = sx.getImageData(0, 0, sw, sh), d = im.data, n = sw * sh, lum = new Float32Array(n), t = table();
  for (let i = 0; i < n; i++) lum[i] = (d[i * 4] * 0.3 + d[i * 4 + 1] * 0.59 + d[i * 4 + 2] * 0.11) / 255;
  const so = Array.from(lum).sort((p, q) => p - q), at = (q) => so[Math.floor(q * (n - 1))], mid = at(0.5), lo = at(0.02), hi = at(0.98), light = mid - lo > hi - mid;
  /* selected: whatever is the ground there becomes ink, and what stands on it lemon */
  const [sel, lx] = of(sw, sh), li = lx.createImageData(sw, sh), UMc = U.rgb(INKS.um).map((v) => v * 255), Lc = U.rgb(INKS.inv).map((v) => v * 255);
  for (let i = 0; i < n; i++) { const v = light ? (mid - lum[i]) / Math.max(0.05, mid - lo) : (lum[i] - mid) / Math.max(0.05, hi - mid), X = i % sw, Y = (i / sw) | 0, on = v * 1.1 > 0.12 + 0.86 * t[((Y & 63) << 6) + (X & 63)] / 256, c = on ? Lc : UMc; li.data.set([c[0], c[1], c[2], 255], i * 4); } lx.putImageData(li, 0, 0);
  /* put in order: down each column, in runs, by how light they are */
  const order = (long) => { const [c, cx] = of(sw, sh), o = cx.createImageData(sw, sh), run = []; for (let X = 0; X < sw; X++) { let Y = 0, q = 0; while (Y < sh) { const l = Math.max(3, Math.round(long * (0.25 + 1.5 * pick(X >> 1, q++ + long)))), e = Math.min(sh, Y + l); run.length = 0; for (let y = Y; y < e; y++) run.push(y * sw + X); run.sort((p, r) => lum[p] - lum[r]); run.forEach((from, j) => { const to = ((Y + j) * sw + X) * 4; o.data[to] = d[from * 4]; o.data[to + 1] = d[from * 4 + 1]; o.data[to + 2] = d[from * 4 + 2]; o.data[to + 3] = 255; }); Y = e; } } cx.putImageData(o, 0, 0); return c; };
  const one = order(9), long = order(30), [two, wx] = of(tw, th); wx.imageSmoothingEnabled = false; wx.drawImage(long, 0, 0, sw, sh, 0, 0, sw / 2, sh / 2);
  /* when the turn of each block of sixteen comes: the φ's counters first, then its rows, then the rows above and below */
  const when = new Float32Array(tw * th), px = a.box.x + a.box.s / 2, py = a.box.y + a.box.s / 2, k = a.box.s / 1090, fy = Math.max(py, a.h - py), fx = Math.max(px, a.w - px), hit = U.ctx(U.canvas(4, 4));
  for (let j = 0; j < th; j++) for (let i = 0; i < tw; i++) { const X = i * 16 + 8, Y = j * 16 + 8, hole = Math.abs(X - px) < a.box.s && Math.abs(Y - py) < a.box.s && a.paths.some((p) => hit.isPointInPath(p, (X - a.box.x) / k - 45, (Y - a.box.y) / k - 90)); when[j * tw + i] = hole ? 0.02 + 0.10 * Math.abs(Y - py) / fy : 0.05 + 0.47 * Math.pow(Math.abs(Y - py) / fy, 0.86) + 0.13 * Math.abs(X - px) / fx + 0.07 * pick(j, 11) + 0.05 * pick(i >> 1, j + 400); }
  const T = of(sw, sh), T2 = of(tw, th), M = [0, 1, 2, 3].map(() => { const m = of(tw, th); return { c: m[0], x: m[1], im: m[1].createImageData(tw, th) }; });
  return { id: a.old, sw, sh, tw, th, sel, one, two, when, T, T2, M, px, py, fy, fx };
}
function overwrite(x, a) {
  const W = x.canvas.width, H = x.canvas.height, k = a.k; x.setTransform(1, 0, 0, 1, 0, 0); if (LIVE) LIVE.wake = k;
  if (k >= 1) { x.globalCompositeOperation = 'source-over'; x.clearRect(0, 0, W, H); GOING = null; return; }
  const L = GOING && GOING.id === a.old ? GOING : (GOING = lastPage(x, a)), { sw, sh, tw, th, when, M } = L, n = Math.floor(k * 9), c = 8 * W / a.w, SPAN = 0.23;
  /* what each block is now: 0 selected, 1 read, 2 read in larger pixels, 3 free */
  M.forEach((m) => m.im.data.fill(0)); const rows = [new Uint8Array(th), new Uint8Array(th)];
  for (let j = 0, i = 0; j < th; j++) for (let q = 0; q < tw; q++, i++) { const t = (k - when[i]) / SPAN, h = pick(q >> 1, (j >> 1) + 900); if (t < -0.30) continue; const stale = h < 0.14 && t > 1.16 && t < 1.16 + 0.34 * (h / 0.14); if (stale) continue; const w = t < 0 ? 0 : t < 0.42 ? 1 : t < 1 - 0.3 * pick(q >> 1, j) ? 2 : 3; M[w].im.data[i * 4 + 3] = 255; if (w === 1 || w === 2) rows[w - 1][j] = 1; }
  M.forEach((m) => m.x.putImageData(m.im, 0, 0));
  x.imageSmoothingEnabled = false; x.globalCompositeOperation = 'copy'; x.drawImage(a.old, 0, 0); x.globalCompositeOperation = 'source-over';
  const cut = (t, w, h, m) => { t.globalCompositeOperation = 'destination-in'; t.imageSmoothingEnabled = false; t.drawImage(m.c, 0, 0, tw, th, 0, 0, tw * w, th * h); t.globalCompositeOperation = 'source-over'; };
  const slip = (j, far) => { const h = pick(j, n), g = pick(j >> 1, n + 70); return Math.round((h - 0.5) * (g > 0.7 ? far * 3 : far)); };
  let t = L.T[1]; t.globalCompositeOperation = 'copy'; t.drawImage(L.sel, 0, 0); cut(t, 2, 2, M[0]); x.drawImage(L.T[0], 0, 0, sw * c, sh * c);
  t.clearRect(0, 0, sw, sh); for (let j = 0; j < th; j++) if (rows[0][j]) { const s = slip(j, 7); t.drawImage(L.one, 0, j * 2, sw, 2, s, j * 2, sw, 2); if (s) t.drawImage(L.one, 0, j * 2, sw, 2, s - Math.sign(s) * sw, j * 2, sw, 2); } cut(t, 2, 2, M[1]); x.drawImage(L.T[0], 0, 0, sw * c, sh * c);
  t = L.T2[1]; t.clearRect(0, 0, tw, th); for (let j = 0; j < th; j++) if (rows[1][j]) { const s = slip(j, 11); t.drawImage(L.two, 0, j, tw, 1, s, j, tw, 1); if (s) t.drawImage(L.two, 0, j, tw, 1, s - Math.sign(s) * tw, j, tw, 1); } cut(t, 1, 1, M[2]); x.drawImage(L.T2[0], 0, 0, tw * 2 * c, th * 2 * c);
  x.globalCompositeOperation = 'destination-out'; x.drawImage(M[3].c, 0, 0, tw * 2 * c, th * 2 * c); x.globalCompositeOperation = 'source-over';
  /* the frame of the selection, on its way out: lemon, in an edge of the ink, so that it is seen on anything */
  const g = Math.max(0, k + 0.02), hx = Math.min(1.1, 0.16 + g / 0.13) * L.fx, hy = Math.pow(Math.max(0, g) / 0.47, 1.16) * L.fy + a.box.s * 0.10, u = W / a.w, z = Math.max(1, Math.round(2 * u)), S16 = (v) => Math.round(v / 16) * 16 * u, X0 = S16(L.px - hx), X1 = S16(L.px + hx), Y0 = S16(L.py - hy), Y1 = S16(L.py + hy);
  if (hy < L.fy * 1.15) { const bar = (X, Y, w, h) => { x.fillStyle = INKS.um; x.fillRect(X - z, Y - z, w + 2 * z, h + 2 * z); x.fillStyle = INKS.inv; x.fillRect(X, Y, w, h); }; bar(X0, Y0, X1 - X0, z); bar(X0, Y1, X1 - X0, z); bar(X0, Y0, z, Y1 - Y0); bar(X1, Y0, z, Y1 - Y0); [[X0, Y0], [X1, Y0], [X0, Y1], [X1, Y1], [L.px * u, Y0], [L.px * u, Y1]].forEach(([X, Y]) => bar(X - 3 * z, Y - 3 * z, 7 * z, 7 * z)); }
}
