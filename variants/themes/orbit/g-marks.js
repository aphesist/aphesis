/* the site's own marks, cut with a burin: a line starts from nothing, swells and ends in nothing, and a dark place is lines side by side */
const N1 = (v) => { const s = (Math.round(v * 100) / 100).toString(); return s; };
function burin(pts, w, seed, taper, amp) {
  const n = pts.length; if (n < 2) return ''; const r = A.rng((seed || 1) * 7 + 3), k = 0.9 + r() * 0.2, L = [], Q = [], len = pts.reduce((s, p, i) => (i ? s + Math.hypot(p[0] - pts[i - 1][0], p[1] - pts[i - 1][1]) : 0), 0), long = len > w * 60;
  pts.forEach((p, i) => { const a = pts[Math.max(0, i - 1)], b = pts[Math.min(n - 1, i + 1)], d = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, t = i / (n - 1), h = w * 0.42 * k * (long ? 0.62 + 0.38 * Math.sin(t * Math.PI) : 0.16 + 0.84 * Math.pow(Math.sin(Math.PI * Math.min(1, 0.06 + t * 0.9)), 0.8)); L.push([p[0] - (b[1] - a[1]) / d * h, p[1] + (b[0] - a[0]) / d * h]); Q.push([p[0] + (b[1] - a[1]) / d * h, p[1] - (b[0] - a[0]) / d * h]); });
  return 'M' + L.concat(Q.reverse()).map((p) => N1(p[0]) + ' ' + N1(p[1])).join('L') + 'Z';
}
function hatch(test, seed, count, size, bx) {
  const B = bx || 24, r = A.rng((seed || 1) * 13 + 5), p = B > 40 ? B / 26 : Math.max(1.05, (size || 1) * 1.55), g = -0.62, c = Math.cos(g), s = Math.sin(g), st = p * 0.4; let d = '';
  for (let v = -B; v < B; v += p) { let on = null; const cut = (u) => { if (on !== null && u - on > st) { const w = p * (0.20 + r() * 0.07), a = [B / 2 + on * c - v * s, B / 2 + on * s + v * c], b = [B / 2 + u * c - v * s, B / 2 + u * s + v * c], m = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2]; d += 'M' + N1(a[0]) + ' ' + N1(a[1]) + 'L' + N1(m[0] - s * w) + ' ' + N1(m[1] + c * w) + 'L' + N1(b[0]) + ' ' + N1(b[1]) + 'L' + N1(m[0] + s * w) + ' ' + N1(m[1] - c * w) + 'Z'; } on = null; };
    for (let u = -B; u <= B; u += st) { const x = B / 2 + u * c - v * s, y = B / 2 + u * s + v * c; if (test(x, y)) { if (on === null) on = u; } else cut(u); } cut(B); }
  return d;
}

/* the φ is a piece of the other sky. By day it is black and has the stars in it, the true ones round Orion; at night it is pale, as the day is */
const SEAL = (() => {
  let d = ''; SKY.stars().forEach(([ra, dec, m]) => { const x = 500 - (SKY.mod(ra - 78 + 180, 360) - 180) * 13.2 * Math.cos(dec * SKY.G), y = 440 - (dec - 4) * 13.2; if (x < 120 || x > 880 || y < -60 || y > 960) return; const r = m < 1.2 ? 7.5 : 1.3 + Math.max(0, 5.2 - m) * 0.72; if (m < 1.2) { for (let i = 0; i < 8; i++) { const q = i % 2 ? r * 0.26 : r * 1.35, g = UP + i * Math.PI / 4; d += (i ? 'L' : 'M') + N1(x + Math.cos(g) * q) + ' ' + N1(y + Math.sin(g) * q); } d += 'Z'; } else d += 'M' + N1(x - r) + ' ' + N1(y) + 'a' + N1(r) + ' ' + N1(r) + ' 0 1 0 ' + N1(2 * r) + ' 0a' + N1(r) + ' ' + N1(r) + ' 0 1 0-' + N1(2 * r) + ' 0'; });
  let l = ''; SKY.figures().forEach((f) => { let a = null; f.forEach(([ra, dec]) => { const x = 500 - (SKY.mod(ra - 78 + 180, 360) - 180) * 13.2 * Math.cos(dec * SKY.G), y = 440 - (dec - 4) * 13.2, b = x > 60 && x < 940 && y > -120 && y < 1000 ? [x, y] : null; if (a && b && Math.hypot(b[0] - a[0], b[1] - a[1]) < 420) l += 'M' + N1(a[0]) + ' ' + N1(a[1]) + 'L' + N1(b[0]) + ' ' + N1(b[1]); a = b; }); });
  /* what is over it is cut out by the letter itself and does not tremble with its edge */
  return { film: 6, defs: '<clipPath id="o-phi"><use href="#aph-ink"/></clipPath><pattern id="o-scan" width="40" height="7.4" patternUnits="userSpaceOnUse"><rect class="o-scan" width="40" height="1.5"/></pattern>', over: '<g clip-path="url(#o-phi)" class="o-in"><rect x="-45" y="-90" width="1090" height="1090" fill="url(#o-scan)"/><path class="o-lines-in" d="' + l + '"/><path class="o-star" d="' + d + '"/></g>' };
})();

/* the threshold of the descent is the edge of the black disc. The ground prints the disc; here are its limb and, when it is reached for, the beads of light that run round it between the mountains of the moon */
function limb(state) {
  const R = 11.98, ring = (r, w) => { let d = ''; [r + w / 2, r - w / 2].forEach((q, i) => { d += 'M' + N1(12 + q) + ' 12A' + N1(q) + ' ' + N1(q) + ' 0 1 ' + (i ? 0 : 1) + ' ' + N1(12 - q) + ' 12A' + N1(q) + ' ' + N1(q) + ' 0 1 ' + (i ? 0 : 1) + ' ' + N1(12 + q) + ' 12Z'; }); return d; };
  if (!state) return { strokes: ring(R, 0.1), dots: '' };
  const r = A.rng(1878); let d = ''; for (let i = 0; i < 150; i++) { const g = i / 150 * TAU + r() * 0.03, s = 0.08 + Math.pow(r(), 3) * 0.24, q = R + 0.05 + (r() - 0.35) * 0.16; d += 'M' + N1(12 + Math.cos(g) * q - s / 2) + ' ' + N1(12 + Math.sin(g) * q - s / 2) + 'h' + N1(s) + 'v' + N1(s) + 'h-' + N1(s) + 'z'; }
  return { strokes: ring(R, 0.1), dots: d };
}
