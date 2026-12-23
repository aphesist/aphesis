/* hand: the site's marks, drawn in the air with a point of light. The line is even, and fatter where the light stood still,
   at both ends; a long line is a row of flashes, close together where the light sets off and where it stops. */
const Hand = (() => {
  const f = (v) => v.toFixed(2);
  const along = (p) => { const s = [0]; for (let i = 1; i < p.length; i++) s.push(s[i - 1] + Math.hypot(p[i][0] - p[i - 1][0], p[i][1] - p[i - 1][1])); return s; };
  /* the place and the direction at a length */
  function at(p, s, d) { let i = 1; while (i < p.length - 1 && s[i] < d) i++; const l = s[i] - s[i - 1] || 1, k = U.clamp((d - s[i - 1]) / l), x = p[i][0] - p[i - 1][0], y = p[i][1] - p[i - 1][1], n = Math.hypot(x, y) || 1; return [p[i - 1][0] + x * k, p[i - 1][1] + y * k, x / n, y / n]; }
  function brush(pts, w, seed) {
    if (!pts || pts.length < 2) return ''; const s = along(pts), L = s[s.length - 1], r = A.rng((seed || 1) + 11); if (L < 0.05) return '';
    if (L > 64) {
      let d = '', a = 0; const h = Math.max(0.35, w * 0.36);
      while (a < L) { const t = a / L, gap = U.lerp(3.4, 8.6, Math.pow(Math.sin(Math.PI * t), 0.7)) * Math.max(0.8, w * 0.62), e = Math.min(L, a + gap * (0.46 + 0.22 * r())), [x0, y0, ux, uy] = at(pts, s, a), [x1, y1] = at(pts, s, e), k = h * (0.8 + 0.5 * r());
        d += 'M' + f(x0 - uy * k) + ' ' + f(y0 + ux * k) + 'L' + f(x1 - uy * k) + ' ' + f(y1 + ux * k) + 'L' + f(x1 + uy * k) + ' ' + f(y1 - ux * k) + 'L' + f(x0 + uy * k) + ' ' + f(y0 - ux * k) + 'Z'; a += gap; }
      return d;
    }
    const shut = Math.hypot(pts[0][0] - pts[pts.length - 1][0], pts[0][1] - pts[pts.length - 1][1]) < w * 0.8 && L > w * 4, n = Math.max(6, Math.min(64, Math.round(L / 0.55))), l = [], q = [], b = w * 0.40;
    for (let i = 0; i <= n; i++) { const a = L * i / n, [x, y, ux, uy] = at(pts, s, a), e = Math.min(a, L - a) / (w * 1.15), k = b * (1 + (shut ? 0 : 0.85 * Math.exp(-e * e))) * (0.94 + 0.12 * r()); l.push([x - uy * k, y + ux * k]); q.push([x + uy * k, y - ux * k]); }
    const cap = (a, dir) => { const [x, y, ux, uy] = at(pts, s, a), k = b * 1.85, o = []; for (let i = 1; i < 6; i++) { const t = Math.PI * i / 6, c = Math.cos(t), z = Math.sin(t); o.push([x - uy * k * c * dir + ux * k * z * dir, y + ux * k * c * dir + uy * k * z * dir]); } return o; };
    const P = (a) => 'M' + a.map((v) => f(v[0]) + ' ' + f(v[1])).join('L') + 'Z';
    return shut ? P(l) + P(q.reverse()) : P(l.concat(cap(L, 1), q.reverse(), cap(0, -1)));
  }
  /* a patch is grains: more of them, and larger, where it is dense */
  function stipple(test, seed, count, size, box) {
    box = box || 24; if (box > 60) return V.base.stipple(test, seed, count, size, box);
    const r = A.rng((seed || 1) + 5), n = Math.min(520, Math.round((count || 300) * 0.9)), z = (size || 0.5) * 0.62; let d = '';
    for (let i = 0; i < n * 3 && n; i++) { if (i > n) break; const x = r() * box, y = r() * box; if (!test(x, y)) continue; const k = z * (0.55 + 0.9 * r()), a = r() * 6.28, c = Math.cos(a) * k, s = Math.sin(a) * k; d += 'M' + f(x + c) + ' ' + f(y + s) + 'L' + f(x - s * 0.8) + ' ' + f(y + c * 0.8) + 'L' + f(x - c) + ' ' + f(y - s) + 'L' + f(x + s * 0.8) + ' ' + f(y - c * 0.8) + 'Z'; }
    return d;
  }
  return { brush, stipple };
})();
