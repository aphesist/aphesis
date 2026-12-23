/* ---------- the hand of this world: a broad quill, cut straight and held at one angle ---------- */
/* Every sign the site draws for itself goes through these two: a line is thick or thin by where it goes, as in blackletter,
   and a dot is what the pen leaves when it is only set down: a lozenge. */
const NIB = [Math.cos(-0.70), Math.sin(-0.70)], f2 = (v) => v.toFixed(2);
function quill(pts, w, seed, taper, amp) {
  const n = pts.length; if (n < 2) return ''; const r = A.rng((seed || 1) * 7 + 3), o = []; let j = r() * 9;
  for (let i = 0; i < n; i++) {
    const a = pts[Math.max(0, i - 1)], b = pts[Math.min(n - 1, i + 1)], l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1; let nx = -(b[1] - a[1]) / l, ny = (b[0] - a[0]) / l; if (nx * NIB[0] + ny * NIB[1] < 0) { nx = -nx; ny = -ny; }
    const u = i / (n - 1), end = Math.min(1, Math.min(u, 1 - u) / Math.max(0.001, taper === undefined ? 0.06 : taper * 0.5)), p = 0.62 + 0.38 * Math.sqrt(end), v = 1 + (amp === undefined ? 0.06 : amp) * (U.noise(j + u * n * 0.23, 3) - 0.5) * 2;
    o.push([(NIB[0] * 0.58 + nx * 0.17) * w * p * v, (NIB[1] * 0.58 + ny * 0.17) * w * p * v]);
  }
  let d = ''; for (let i = 0; i < n - 1; i++) {
    const p = pts[i], q = pts[i + 1], a = o[i], b = o[i + 1], P = [[p[0] + a[0], p[1] + a[1]], [q[0] + b[0], q[1] + b[1]], [q[0] - b[0], q[1] - b[1]], [p[0] - a[0], p[1] - a[1]]];
    let s = 0; for (let k = 0; k < 4; k++) { const t = P[(k + 1) % 4]; s += P[k][0] * t[1] - t[0] * P[k][1]; } if (s < 0) P.reverse(); d += 'M' + P.map((t) => f2(t[0]) + ' ' + f2(t[1])).join('L') + 'Z';
  }
  return d;
}
function pricks(test, seed, count, size, box) {
  const r = A.rng((seed || 1) * 13 + 5), B = box || 24, n = Math.min(900, Math.round((count || 400) * 0.5)), s = (size || 0.9) * 0.62; let d = '';
  for (let i = 0; i < n; i++) { const x = r() * B, y = r() * B, k = s * (0.55 + 0.75 * r()); if (test(x, y)) d += 'M' + f2(x) + ' ' + f2(y - k) + 'l' + f2(k * 0.8) + ' ' + f2(k) + 'l' + f2(-k * 0.8) + ' ' + f2(k) + 'l' + f2(-k * 0.8) + ' ' + f2(-k) + 'z'; }
  return d;
}
const arcs = (x, y, rx, ry, a, b, n) => { const o = []; for (let i = 0; i <= n; i++) { const t = (a + (b - a) * i / n) * Math.PI / 180; o.push([x + rx * Math.cos(t), y + ry * Math.sin(t)]); } return o; };
const disc = (x, y, r) => 'M' + f2(x - r) + ' ' + f2(y) + 'a' + r + ' ' + r + ' 0 1 1 ' + f2(2 * r) + ' 0a' + r + ' ' + r + ' 0 1 1 ' + f2(-2 * r) + ' 0z';
/* the three signs in the corner: an eye, an ear, and the hand that points from the margin of a page */
const pen = (p, w, s, n) => quill(U.spline(p, n || 7), w, s, 0.1, 0.05);
const EYE = [
  pen([[1.8, 13.2], [6.2, 8.4], [12, 6.6], [17.8, 8.4], [22.2, 13.0]], 2.3, 3) + pen([[2.6, 13.4], [7.6, 16.8], [12.6, 17.7], [17.6, 16.4], [21.4, 13.4]], 1.5, 4) + pen([[4.4, 6.8], [9.2, 3.9], [14.4, 3.6], [19.0, 5.6]], 1.1, 5),
  disc(12, 12.1, 3.55) + 'M12 10.4a1.7 1.7 0 0 0-1.7 1.7a.62.62 0 0 0 1.24 0a.5.5 0 0 1 .5-.5a.6.6 0 0 0 0-1.2z',
  pen([[1.8, 10.4], [6.6, 14.4], [12, 15.8], [17.4, 14.4], [22.2, 10.2]], 2.4, 6) + pen([[6.0, 15.2], [4.4, 18.0]], 1.3, 7) + pen([[10.3, 16.7], [9.6, 19.9]], 1.3, 8) + pen([[14.4, 16.6], [15.4, 19.7]], 1.3, 9) + pen([[18.4, 14.9], [20.3, 17.4]], 1.3, 10),
];
const EAR = () => {
  const w = (r, a) => '<path class="w w' + a + '" d="' + quill(arcs(8.6, 12, r, r, -34, 34, 14), 1.35, 20 + a, 0.2, 0.05) + '"/>';
  return '<path d="' + pen([[13.0, 9.6], [12.4, 6.0], [9.6, 3.9], [6.2, 4.6], [4.3, 7.8], [4.6, 11.4], [6.0, 14.2], [6.5, 17.2], [7.8, 20.0], [10.0, 20.0], [11.0, 18.0], [11.0, 15.6], [12.4, 12.9], [13.0, 9.6]], 1.9, 12, 6) + pen([[10.6, 8.8], [9.2, 6.9], [7.4, 7.6], [7.3, 9.9], [8.8, 11.2], [9.2, 12.9], [8.1, 14.4]], 1.2, 14, 6) + '"/>' + w(8, 1) + w(10.9, 2) + w(13.8, 3) + '<path class="slash" d="' + pen([[4.2, 3.4], [12, 12], [20.4, 20.8]], 1.7, 17) + '"/>';
};
const HAND = () => '<path d="' + pen([[8.7, 13.4], [8.5, 8.6], [8.6, 3.9], [9.7, 2.7], [10.8, 3.9], [11.0, 8.0], [11.2, 11.4]], 1.5, 21) + pen([[11.2, 11.3], [12.5, 10.2], [13.6, 11.2], [13.7, 13.2]], 1.4, 22) + pen([[13.7, 12.2], [15.0, 11.3], [16.0, 12.4], [16.0, 14.4]], 1.4, 23) + pen([[16.0, 13.4], [17.3, 12.9], [18.0, 14.3], [17.4, 16.6], [15.9, 18.9]], 1.4, 24) + pen([[8.7, 13.6], [7.0, 11.2], [5.4, 10.9], [5.2, 12.4], [6.6, 15.2], [8.3, 18.7]], 1.4, 25) + pen([[6.7, 19.4], [12.0, 19.9], [17.4, 19.2]], 1.9, 26) + pen([[6.2, 22.3], [12.0, 22.9], [18.0, 22.1]], 1.5, 27) + 'M9.6 20.6l1 .85l-1 .85l-1-.85zM14.4 20.5l1 .85l-1 .85l-1-.85z"/>';
/* the threshold: a pointed arch */
const ARCH = () => ({ strokes: quill(arcs(12.9, 12.6, 8.6, 10.8, 180, 258, 16).concat(), 1.9, 31, 0.08) + quill(arcs(11.1, 12.6, 8.6, 10.8, 360, 282, 16), 1.5, 32, 0.08) + quill([[4.3, 12.4], [4.4, 17], [4.3, 21.4]], 1.8, 33, 0.1) + quill([[19.7, 12.4], [19.6, 17], [19.7, 21.4]], 1.8, 34, 0.1) + quill([[2.4, 21.6], [12, 21.9], [21.6, 21.5]], 1.4, 35, 0.2), dots: '' });
/* what is typed in the corner here: words about the hour at which lamps are lit */
const EVENING = [
  { o: 'Ἔσπερε πάντα φέρων ὄσα φαίνολις ἐσκέδασ᾽ Αὔως', l: 'grc', t: 'evening star, you bring back all that the bright morning scattered', a: 'sappho, fragment 104a' },
  { o: 'maioresque cadunt altis de montibus umbrae.', l: 'la', t: 'and longer shadows fall from the high mountains', a: 'virgil, eclogue i' },
  { o: 'Era già l\'ora che volge il disio ai navicanti', l: 'it', t: 'it was now the hour that turns back the longing of those at sea', a: 'dante, purgatorio viii' },
];
