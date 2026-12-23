/* pen: other hands for the marks the screens draw. The site asks for every mark in two ways, a stroke along points
   (brush) and a filled patch (stipple), so a world that answers both differently redraws every control, stage, sigil
   and rule without any of them knowing. Each function here makes one such answer. */
const Pen = (() => {
  const f = (v) => v.toFixed(2);
  /* the fewest points that still say the shape, within `tol` */
  function simplify(p, tol) {
    if (p.length < 3) return p;
    const a = p[0], b = p[p.length - 1], dx = b[0] - a[0], dy = b[1] - a[1], l = Math.hypot(dx, dy); let m = -1, k = 0;
    for (let i = 1; i < p.length - 1; i++) { const d = l < 1e-3 ? Math.hypot(p[i][0] - a[0], p[i][1] - a[1]) : Math.abs((p[i][0] - a[0]) * dy - (p[i][1] - a[1]) * dx) / l; if (d > m) { m = d; k = i; } }
    if (m <= tol) return [a, b];
    return simplify(p.slice(0, k + 1), tol).slice(0, -1).concat(simplify(p.slice(k), tol));
  }
  const joins = (p) => Math.hypot(p[0][0] - p[p.length - 1][0], p[0][1] - p[p.length - 1][1]);
  /* a band of even width along straight pieces, its corners mitred, its ends square and `over` too long */
  function band(q, w, over, ragged) {
    const p = q.map((v) => v.slice()), n = p.length, shut = n > 3 && joins(p) < w * 1.4; if (n < 2) return '';
    if (shut) { p.pop(); }
    const N = p.length, dir = (i, j) => { const x = p[j][0] - p[i][0], y = p[j][1] - p[i][1], l = Math.hypot(x, y) || 1; return [x / l, y / l]; }, L = [], R = [];
    if (!shut && over) { const a = dir(1, 0), b = dir(N - 2, N - 1); p[0] = [p[0][0] + a[0] * over, p[0][1] + a[1] * over]; p[N - 1] = [p[N - 1][0] + b[0] * over, p[N - 1][1] + b[1] * over]; }
    for (let i = 0; i < N; i++) {
      const a = shut ? dir((i + N - 1) % N, i) : i ? dir(i - 1, i) : dir(0, 1), b = shut ? dir(i, (i + 1) % N) : i < N - 1 ? dir(i, i + 1) : a;
      let nx = -(a[1] + b[1]), ny = a[0] + b[0]; const l = Math.hypot(nx, ny) || 1; nx /= l; ny /= l; const k = Math.min(1.9, 1 / Math.max(0.35, nx * -a[1] + ny * a[0])) * w / 2, g = ragged ? 1 + ragged(i) : 1;
      L.push([p[i][0] + nx * k * g, p[i][1] + ny * k * g]); R.push([p[i][0] - nx * k * g, p[i][1] - ny * k * g]);
    }
    const M = (a) => 'M' + a.map((v) => f(v[0]) + ' ' + f(v[1])).join('L') + 'Z';
    return shut ? M(L) + M(R.reverse()) : M(L.concat(R.reverse()));
  }
  /* runs of a row in which the patch is there */
  function rows(test, box, gap, ang, put) {
    const c = Math.cos(ang), s = Math.sin(ang), h = box / 2, st = box / 150, ext = box * 0.72;
    for (let v = -ext, k = 0; v < ext; v += gap, k++) { let a = null; for (let u = -ext; u <= ext; u += st) { const x = h + u * c - v * s, y = h + u * s + v * c, on = x >= 0 && y >= 0 && x <= box && y <= box && test(x, y); if (on && a === null) a = u; if ((!on || u + st > ext) && a !== null) { if (u - a > st * 1.5) put(a, u, v, k, (uu, vv) => [h + uu * c - vv * s, h + uu * s + vv * c]); a = null; } } }
  }
  const cover = (count, size, box) => 1 - Math.exp(-count * size * size / (box * box));
  return {
    simplify, band, rows, cover, f,
    /* ruled: a drawing pen along a straight-edge. Curves become facets, every line has the same width end to end */
    ruled: (o) => (pts, w, seed) => { const q = simplify(pts, o.tol === undefined ? 0.5 : o.tol); return band(q, w * (o.w || 0.86), joins(pts) < 0.8 ? 0 : o.over || 0); },
    /* hatch: the patch as parallel lines, as heavy as the patch was dense */
    hatch: (o) => (test, seed, count, size, box) => { box = box || 24; const gap = o.gap * box / 24, c = cover(count, size || 0.42, box), w = Math.max(gap * 0.16, gap * Math.min(0.82, c * (o.k || 0.8))), r = A.rng(seed || 1); let d = '';
      if (box > 60) return A.base ? '' : V.base.stipple(test, seed, count, size, box);
      rows(test, box, gap, o.ang || 0, (a, b, v, k, P) => { const j = o.loose ? (r() - 0.5) * o.loose : 0, p = [P(a + j, v - w / 2), P(b + j, v - w / 2), P(b + j, v + w / 2), P(a + j, v + w / 2)]; d += 'M' + p.map((q) => f(q[0]) + ' ' + f(q[1])).join('L') + 'Z'; }); return d; },
    /* cells: both on one grid of squares, the way a screen would have it */
    cells: (o) => { const n = o.n || 16; const out = (set, box) => { const g = box / n; let d = ''; for (let y = 0; y < n; y++) { let x = 0; while (x < n) { if (!set.has(y * n + x)) { x++; continue; } let e = x; while (e < n && set.has(y * n + e)) e++; d += 'M' + f(x * g) + ' ' + f(y * g) + 'h' + f((e - x) * g) + 'v' + f(g) + 'h' + f(-(e - x) * g) + 'z'; x = e; } } return d; };
      return {
        brush(pts, w, seed) { const xs = pts.map((p) => p[0]), ys = pts.map((p) => p[1]), W = Math.max(...xs), H = Math.max(...ys);
          if (W > 30 || H > 30) { const g = o.rule || 1.5; let d = ''; const l = W > H; for (let t = 0; t < (l ? W : H); t += g * 2) d += l ? 'M' + f(t) + ' ' + f(ys[0] - g / 2) + 'h' + f(g * (o.solid ? 2 : 1)) + 'v' + f(g) + 'h' + f(-g * (o.solid ? 2 : 1)) + 'z' : 'M' + f(xs[0] - g / 2) + ' ' + f(t) + 'h' + f(g) + 'v' + f(g * (o.solid ? 2 : 1)) + 'h' + f(-g) + 'z'; return d; }
          const g = 24 / n, set = new Set(), q = []; for (let i = 0; i < pts.length - 1; i++) for (let k = 0; k < 4; k++) q.push([U.lerp(pts[i][0], pts[i + 1][0], k / 4), U.lerp(pts[i][1], pts[i + 1][1], k / 4)]); q.push(pts[pts.length - 1]);
          let lx = -1, ly = -1, pr = null; q.forEach(([x, y]) => { const a = U.clamp(Math.floor(x / g), 0, n - 1), b = U.clamp(Math.floor(y / g), 0, n - 1); if (a === lx && b === ly) return; if (pr && Math.abs(a - pr[0]) === 1 && Math.abs(b - pr[1]) === 1) set.delete(ly * n + lx); pr = lx < 0 ? null : [lx, ly]; set.add(b * n + a); lx = a; ly = b; }); return out(set, 24); },
        stipple(test, seed, count, size, box) { box = box || 24; if (box > 60) return V.base.stipple(test, seed, count, size, box); const g = box / n, c = cover(count, size || 0.42, box), set = new Set(), B = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5]; for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) if (test((x + 0.5) * g, (y + 0.5) * g) && (B[(y % 4) * 4 + x % 4] + 0.5) / 16 < c * 1.15) set.add(y * n + x); return out(set, box); },
      }; },
  };
})();
