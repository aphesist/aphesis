/* how this world comes in: an eclipse. The dark moon crosses the last world on a straight line and stops on the φ; the day goes,
   and its corona stands round it for as long as things pass over its unlit side; then it goes on, and what it uncovers inside
   the instrument's circle is the next world. The last one has meanwhile been divided into circles round the φ, like the paper
   discs of a volvelle: they are cut along the way of the moon, turn against one another, and are gone. */
const PASS = { a: 0.62, on: 0.15, off: 0.35, out: 0.70 };
let sides = null, last = null;
/* what passes over the dark side: round things, as the light that the earth throws back would show them */
const darkSide = () => sides || (sides = Promise.all(['moon', 'eye2', 'snow', 'ammonite', 'splash', 'urchin', 'globe'].map((n) => U.image(ROUND[n][0]).then((im) => {
  const s = 460, c = U.canvas(s, s), x = U.ctx(c), k = s / (2 * CUT[0].r * im.width); x.fillStyle = '#8a8a8a'; x.fillRect(0, 0, s, s); x.drawImage(im, s / 2 - im.width * k / 2, s / 2 - im.height * k / 2, im.width * k, im.height * k); x.globalCompositeOperation = 'multiply'; x.fillStyle = '#39466b'; x.fillRect(0, 0, s, s);
  /* a body, not a hole: it is a little lighter towards its edge */
  const g = x.createRadialGradient(s / 2, s / 2, s * 0.2, s / 2, s / 2, s / 2); g.addColorStop(0, '#6f7480'); g.addColorStop(0.8, '#a9aebb'); g.addColorStop(1, '#ffffff'); x.fillStyle = g; x.fillRect(0, 0, s, s); return c;
}).catch(() => null)).concat(U.image(GROUND.corona).catch(() => null))).then((l) => ({ crown: l.pop(), list: l.filter(Boolean) })));
const shadeOn = (on) => { const e = document.documentElement; if (on) e.dataset.p = 'shade'; else delete e.dataset.p; };
/* the doors come out while it is dark, as the planets do, one with every drawing and in the order in which a line drawn through
   seven points meets them (the order of the days). The marks in the corners wait for the light. k null: all is over */
const comeOut = (S, k) => {
  const e = document.documentElement; if (k === null) e.style.removeProperty('--o-lit'); else e.style.setProperty('--o-lit', k < 0.37 ? 0 : k < 0.40 ? 0.5 : 1);
  S.doors.forEach((o, i) => { if (k === null) { o.a.style.removeProperty('--come'); return; } const t = (k - 0.168 - (i * 5 % 7) * 0.0245) / 0.026; o.a.style.setProperty('--come', t < 0 ? 0 : t < 1 ? 0.5 : 1); });
};

function eclipse(x, a) {
  const { k, S, dpr: d, w, h } = a, W = x.canvas.width, H = x.canvas.height, home = S.u < 0.5, q = ring(S), cb = S.seal, C = home ? [q.cx, q.cy, q.R] : [cb.x + cb.s / 2, cb.y + cb.s / 2, Math.max(cb.s * 0.6, Math.min(w, h) * 0.12)], [cx, cy, R] = C;
  x.setTransform(1, 0, 0, 1, 0, 0); x.globalAlpha = 1;
  if (k >= 1) { x.globalCompositeOperation = 'source-over'; x.clearRect(0, 0, W, H); shadeOn(false); comeOut(S, null); last = null; return; }
  if (!last || last.old !== a.old || last.x !== cx) {
    /* how light the last world was, and its circles: none as wide as the next */
    const s = U.canvas(24, 15), y = U.ctx(s, { willReadFrequently: true }); y.drawImage(a.old, 0, 0, 24, 15); const p = y.getImageData(0, 0, 24, 15).data; let l = 0; for (let i = 0; i < p.length; i += 4) l += (p[i] * 0.3 + p[i + 1] * 0.56 + p[i + 2] * 0.14) / 255 / 360;
    const far = Math.hypot(Math.max(cx, w - cx), Math.max(cy, h - cy)) + 6, r = A.rng(23), n = Math.round(U.clamp((far - R) / 58, 7, 12)), ws = Array.from({ length: n }, (_, i) => 0.5 + r() + i * 0.05), sum = ws.reduce((u, v) => u + v, 0); let at = R; const rings = ws.map((v, i) => { const r0 = at; at += v / sum * (far - R); return { r0, r1: i === n - 1 ? far : at, dir: i % 2 ? -1 : 1, turn: 0.55 + r() * 0.75, kind: Math.floor(r() * 4), ticks: Math.round(TAU * at / (6 + r() * 5) / 12) * 12 }; });
    last = { old: a.old, x: cx, light: l, far, rings, crown: null, list: [] }; const L0 = last; darkSide().then((o) => { L0.crown = o.crown; L0.list = o.list; });
  }
  const Q = last, long = Q.far + R * 1.1, u = [Math.cos(PASS.a), Math.sin(PASS.a)], P = PASS;
  /* the way of the moon: quick, slower and slower, almost still, and away */
  const go = k < P.on ? -long * Math.pow(1 - k / P.on, 1.9) : k < P.off ? (k - P.on) / (P.off - P.on) * 0.02 * R : 0.02 * R + long * Math.pow(U.clamp((k - P.off) / (P.out - P.off)), 1.75), M = [cx + u[0] * go, cy + u[1] * go], dim = 0.66 * U.smooth(0.03, P.on, k) * (1 - U.smooth(P.off + 0.02, P.off + 0.17, k)), pale = Q.light * (1 - dim) < 0.40, ink = pale ? '#f2edda' : '#111314', open = k >= P.on;
  comeOut(S, k); shadeOn(home && Math.hypot(M[0] - cx, M[1] - cy) < R * 0.75);
  const arc = (r, b0, b1, back) => x.arc(cx * d, cy * d, Math.max(0, r * d), b0, b1, back), sector = (r0, r1, b0, b1) => { x.beginPath(); arc(r1, b0, b1); arc(r0, b1, b0, true); x.closePath(); };
  const turned = (g) => { x.translate(cx * d, cy * d); x.rotate(g); x.translate(-cx * d, -cy * d); };
  const state = Q.rings.map((r) => { const from = P.off + (P.out - P.off) * Math.pow(U.clamp((r.r0 - R * 0.55) / long), 1 / 1.75), t = U.clamp((k - from) / Math.min(0.40, 0.985 - from)), e = t * t * (3 - 2 * t); return { r, t, turn: r.dir * r.turn * e, b0: P.a + TAU * Math.pow(e, 1.25) * (r.dir > 0 ? 0.62 : 0.38), b1: P.a + TAU - TAU * Math.pow(e, 1.25) * (r.dir > 0 ? 0.38 : 0.62) }; });
  const whole = state.filter((s) => s.t <= 0), moving = state.filter((s) => s.t > 0 && s.t < 1).reverse();
  /* what still lies there as it lay */
  if (!open) { x.globalCompositeOperation = 'copy'; x.drawImage(a.old, 0, 0); } else { x.globalCompositeOperation = 'source-over'; x.clearRect(0, 0, W, H); if (whole.length) { x.save(); x.beginPath(); x.rect(0, 0, W, H); arc(whole[0].r.r0, 0, TAU, true); x.clip('evenodd'); x.drawImage(a.old, 0, 0); x.restore(); } }
  x.globalCompositeOperation = 'source-over';
  /* the discs that turn: the smaller lie on the larger, and each throws a thin shadow */
  moving.forEach((s) => { const b0 = s.b0 + s.turn, b1 = s.b1 + s.turn; if (b1 <= b0) return; const { r0, r1 } = s.r; [0, 1].forEach((i) => { x.save(); if (!i) x.translate(2.5 * d, 4 * d); sector(r0, r1, b0, b1); x.clip(); turned(s.turn); if (i) x.drawImage(a.old, 0, 0); else { x.fillStyle = 'rgba(8,10,18,.30)'; x.fillRect(0, 0, W, H); } x.restore(); }); });
  if (dim > 0.004) { x.globalCompositeOperation = 'source-atop'; x.fillStyle = 'rgba(7,11,28,' + dim.toFixed(3) + ')'; x.fillRect(0, 0, W, H); x.globalCompositeOperation = 'source-over'; }
  /* its corona, for a moment: it lies on the last world and never on the next */
  const cr = U.smooth(P.on - 0.03, P.on + 0.02, k) * (1 - U.smooth(P.off, P.off + 0.07, k)); if (cr > 0.01 && Q.crown) { const z = R / 118 * d, im = Q.crown; x.save(); x.beginPath(); x.rect(0, 0, W, H); arc(R, 0, TAU, true); x.clip('evenodd'); x.globalCompositeOperation = 'screen'; x.globalAlpha = cr * 0.92; x.drawImage(im, cx * d - im.width * z / 2, cy * d - im.height * z / 2, im.width * z, im.height * z); x.restore(); x.globalAlpha = 1; x.globalCompositeOperation = 'source-over'; }
  /* what is engraved on them: it is drawn outwards while it is dark, and turns with the discs */
  const eng = U.clamp((k - 0.05) / (P.off - 0.03)) * (Q.rings.length + 1.5); x.strokeStyle = x.fillStyle = ink; x.lineCap = 'butt';
  state.forEach((s, i) => {
    const e = U.clamp(eng - i * 0.9); if (e <= 0 || s.t >= 1) return; const { r0, r1, ticks: n, kind } = s.r, on = s.t > 0, b0 = on ? s.b0 + s.turn : P.a, b1 = on ? s.b1 + s.turn : P.a + TAU * e; if (b1 <= b0) return;
    /* nothing is engraved where the sheet ends */
    x.save(); if (on) { x.beginPath(); x.save(); turned(s.turn); x.rect(0, 0, W, H); x.restore(); x.clip(); }
    x.lineWidth = Math.max(1, 1.05 * d); x.beginPath(); arc(r1 - 0.5, b0, b1); if (on) { x.moveTo((cx + Math.cos(b1) * r1) * d, (cy + Math.sin(b1) * r1) * d); x.lineTo((cx + Math.cos(b1) * r0) * d, (cy + Math.sin(b1) * r0) * d); arc(r0 + 0.5, b1, b0, true); x.lineTo((cx + Math.cos(b0) * r1) * d, (cy + Math.sin(b0) * r1) * d); } x.stroke();
    x.lineWidth = Math.max(1, 0.8 * d); x.globalAlpha = 0.85; x.beginPath(); const at = r1 - 4, step = TAU / n, m0 = Math.ceil((b0 - s.turn) / step), m1 = Math.floor((b1 - s.turn) / step);
    for (let j = m0; j <= m1; j++) { const g = j * step + s.turn, l = j % 12 === 0 ? 11 : j % 6 === 0 ? 7 : 3.6; if (kind === 2 && j % 3) continue; const c = Math.cos(g), z = Math.sin(g); x.moveTo((cx + c * at) * d, (cy + z * at) * d); x.lineTo((cx + c * (at - l)) * d, (cy + z * (at - l)) * d); }
    if (kind !== 2) arc(at, b0, b1); x.stroke();
    if (r1 - r0 > 34 && kind !== 1) { x.save(); x.scale(d, d); x.lineWidth = 1.05; x.beginPath(); const N = 12 * Math.max(1, Math.round(r1 / 330)), sg = TAU / N; for (let j = Math.ceil((b0 - s.turn + 0.03) / sg); j <= (b1 - s.turn - 0.03) / sg; j++) { const g = j * sg + s.turn, v = r1 - 26; sign(x, ((j % N) + N) % N * (360 / N) + (i + 1) * 1000, cx + Math.cos(g) * v, cy + Math.sin(g) * v, 13, '', g - UP); } x.stroke(); x.restore(); }
    x.restore();
  });
  /* the way of the moon, ruled in before it comes */
  if (k < P.off + 0.04) { const e = U.clamp(k / 0.06); x.globalAlpha = 0.8; x.lineWidth = Math.max(1, 0.9 * d); x.beginPath(); [[-1, R * 1.06 + (long - R) * (1 - e), long], [1, R * 1.06, R * 1.06 + (long - R) * U.clamp(k / 0.12)]].forEach(([s, m, n]) => { x.moveTo((cx + s * u[0] * m) * d, (cy + s * u[1] * m) * d); x.lineTo((cx + s * u[0] * n) * d, (cy + s * u[1] * n) * d); }); x.stroke(); x.globalAlpha = 1; }
  /* the circle on the φ */
  { const e = U.clamp(k / 0.10), n = 240; x.lineWidth = 1.5 * d; x.beginPath(); arc(R + 1, UP, UP + TAU * e); x.stroke(); x.lineWidth = Math.max(1, 0.9 * d); x.beginPath(); arc(R * 1.05 + 1, UP, UP + TAU * e); for (let i = 0; i < n * e; i++) { const g = UP + i / n * TAU, l = i % 20 ? i % 4 ? 0.018 : 0.034 : 0.075; x.moveTo((cx + Math.cos(g) * R) * d, (cy + Math.sin(g) * R) * d); x.lineTo((cx + Math.cos(g) * R * (1 + l)) * d, (cy + Math.sin(g) * R * (1 + l)) * d); } if (k < P.off + 0.12) x.stroke(); }
  /* the moon itself, and what passes over it: a new thing every second drawing */
  if (k < P.out) {
    const p = Q.list, turnAt = open ? Math.floor((k - P.on) / (P.off - P.on) * 5) : 0, im = p.length ? p[open && k < P.off ? 1 + turnAt % (p.length - 1) : 0] : null; x.save(); x.beginPath(); x.arc(M[0] * d, M[1] * d, (R + 0.5) * d, 0, TAU); x.fillStyle = '#121830'; x.fill(); x.clip(); if (im) x.drawImage(im, (M[0] - R) * d, (M[1] - R) * d, 2 * R * d, 2 * R * d); x.restore();
    x.beginPath(); x.arc(M[0] * d, M[1] * d, R * d, 0, TAU); x.strokeStyle = '#0a0d18'; x.lineWidth = 1.4 * d; x.stroke();
  }
  /* the first of the light: one point on its edge */
  const f = U.smooth(P.off - 0.03, P.off + 0.015, k) * (1 - U.smooth(P.off + 0.05, P.off + 0.13, k)); if (f > 0.01) {
    const X = (M[0] - u[0] * R) * d, Y = (M[1] - u[1] * R) * d, s = R * d, g = x.createRadialGradient(X, Y, 0, X, Y, s * 0.55); g.addColorStop(0, 'rgba(255,250,228,' + f + ')'); g.addColorStop(0.10, 'rgba(255,236,176,' + 0.9 * f + ')'); g.addColorStop(0.34, 'rgba(240,178,62,' + 0.34 * f + ')'); g.addColorStop(1, 'rgba(240,178,62,0)'); x.globalCompositeOperation = 'lighter'; x.fillStyle = g; x.fillRect(X - s, Y - s, 2 * s, 2 * s);
    x.fillStyle = 'rgba(255,246,214,' + 0.85 * f + ')'; x.beginPath(); [[P.a, 0.95], [P.a + Math.PI / 2, 0.62]].forEach(([b, l]) => { const c = Math.cos(b), z = Math.sin(b), v = 0.012; x.moveTo(X + c * l * s, Y + z * l * s); x.lineTo(X - z * v * s, Y + c * v * s); x.lineTo(X - c * l * s, Y - z * l * s); x.lineTo(X + z * v * s, Y - c * v * s); x.closePath(); }); x.fill(); x.globalCompositeOperation = 'source-over';
  }
}
/* where nothing should move, the last world only pales */
function dissolve(x, a) { comeOut(a.S, a.k >= 1 ? null : a.k); x.setTransform(1, 0, 0, 1, 0, 0); x.globalCompositeOperation = 'copy'; x.globalAlpha = 1 - U.smooth(0, 1, a.k); x.drawImage(a.old, 0, 0); x.globalAlpha = 1; if (a.k >= 1) x.clearRect(0, 0, x.canvas.width, x.canvas.height); }
const arrive = (x, a) => (matchMedia('(prefers-reduced-motion: reduce)').matches ? dissolve : eclipse)(x, a);
