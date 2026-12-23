/* uses: ink, pen */
/* shaft: the same hand as the city's, on toned paper, with white let in where the light falls. There is one place, and
   everything in it is above or below everything else. The one colour is that of the pencil a drawing is planned with, the pale
   blue that no press can see: it is meant to vanish and here it was left in, under the ink. What measures is in it, and a
   picture is in it before it is a picture. */
const PENCIL = ['#2f8fd6', '#8ccdf4'];
const LOOK = { paper: U.rgb('#e9e8e3'), tone: U.rgb('#6f6e6b'), ink: U.rgb('#0b0a0c'), accent: U.rgb(PENCIL[0]), nightPaper: U.rgb('#070708'), nightInk: U.rgb('#dedbd1'), nightAccent: U.rgb(PENCIL[1]), grey: 0.6, weight: 6.2, scratch: 1.1, gouache: 1, wash: 1 };

const wear = (() => {
  const r = A.rng(23); let b = '', w = '';
  for (let i = 0; i < 40; i++) { const x = 170 + r() * 660, y = 150 + r() * 800, l = 14 + Math.pow(r(), 2.4) * 170; b += 'M' + x.toFixed(1) + ' ' + y.toFixed(1) + 'l' + ((r() - 0.5) * 3).toFixed(1) + ' ' + l.toFixed(1); }
  for (let i = 0; i < 300; i++) { const x = 170 + r() * 660, y = 130 + r() * 850, h = 2 + r() * 13, k = 1 + r() * 2; w += 'M' + x.toFixed(1) + ' ' + y.toFixed(1) + 'h' + k.toFixed(1) + 'v' + h.toFixed(1) + 'h' + (-k).toFixed(1) + 'z'; }
  return { b, w };
})();
const RY = 462;

function ring(x, e) {
  const gap = S.phone ? 27 : 45, night = S.night > 0.5, ink = night ? '#dedbd1' : '#0d0c0e', blue = PENCIL[night ? 1 : 0]; x.lineCap = 'butt';
  V.stretches(gap).forEach((s) => {
    if (s.a1 <= s.a0) return; const cy = e.cy + S.oy, arc = (a, b, w, c) => { x.beginPath(); x.ellipse(e.cx, cy, e.Rx, e.Ry, 0, U.lerp(s.a0, s.a1, a), U.lerp(s.a0, s.a1, b)); x.lineWidth = w; x.strokeStyle = c; x.stroke(); }, r = A.rng(90 + s.i);
    arc(0, 1, 0.9, ink); arc(0, 11 / s.len, 2.4, blue); arc(1 - 11 / s.len, 1, 2.4, blue); [0.26, 0.71].forEach((t) => { const a = t + r() * 0.06; arc(a, a + 4 / s.len, 2, blue); });
    const [px, py] = s.at(0.46 + r() * 0.1); x.lineWidth = 1; x.strokeStyle = ink; x.beginPath(); x.moveTo(px - 7, py); x.lineTo(px + 7, py); x.moveTo(px, py - 7); x.lineTo(px, py + 7); x.stroke();
  });
}

/* the depth: a scale on the edge of the sheet that runs past while one falls */
function gauge(box) {
  const c = document.createElement('canvas'), x = U.ctx(c); c.style.cssText = 'left:auto;right:0;width:74px'; box.appendChild(c); let h = 0, d = 1, was = null;
  return (y, st) => {
    const H = st.h; if (H !== h || d !== st.dpr) { h = H; d = st.dpr; c.width = 74 * d; c.height = H * d; was = null; }
    const tight = st.phone && st.route && st.route !== 'descent', k = Math.round(y * 4) / 4 + (st.night > 0.5 ? 1e6 : 0) + (tight ? 2e6 : 0); if (k === was) return; was = k;
    const ink = st.night > 0.5 ? '#dedbd1' : '#0d0c0e', blue = PENCIL[st.night > 0.5 ? 1 : 0], px = 7; x.setTransform(d, 0, 0, d, 0, 0); x.clearRect(0, 0, 74, H); x.font = '9px "v-text",monospace'; x.textAlign = 'right';
    const mid = H / 2, y0 = Math.floor(y - mid / px) - 1, y1 = y + mid / px + 1; x.fillStyle = ink; for (let v = y0; v < y1; v++) { const Y = mid + (v - y) * px * 1; const t = v % 10 === 0, f = v % 5 === 0, a = 0.75 - Math.abs(Y / H - 0.5) * 0.9; x.globalAlpha = Math.max(0, a); const q = (t ? 16 : f ? 10 : 5) * (tight ? 0.5 : 1); x.fillRect(74 - q, Y, q, t ? 1.3 : 0.8); if (v % 20 === 0 && !tight) x.fillText(String(Math.abs(v)).padStart(3, '0'), 54, Y + 3); }
    x.globalAlpha = 1; x.fillStyle = blue; x.fillRect(74 - (tight ? 12 : 26), mid - 0.8, tight ? 12 : 26, 1.8);
  };
}

const rule = Pen.ruled({ tol: 0.4, w: 0.8, over: 0.2 }), shade = Pen.hatch({ gap: 1.05, ang: Math.PI / 2, k: 0.85, loose: 0.5 });

V.define('shaft', {
  css: CSS, icons: ICONS, nightMs: 1900, brush: rule, stipple: shade,
  passages: (own) => [{ o: 'the bottom was moved while we were falling.', l: 'en', t: '—', a: 'scratched on a ledge' }].concat(own),
  seal: {
    defs: '<clipPath id="v-c"><use href="#aph-ink"/></clipPath>',
    /* the plan of it: the ovals it was built on, its axis, and the outline tried three times before it was inked */
    under: '<g filter="url(#aph-boil)" class="plan"><ellipse cx="496" cy="452" rx="352" ry="318"/><ellipse cx="499" cy="449" rx="341" ry="326" transform="rotate(-5 499 449)"/><ellipse cx="496" cy="456" rx="214" ry="262"/><path d="M499 62L503 1012M96 ' + (RY + 1) + 'L906 ' + (RY - 3) + 'M214 128L782 792M786 122L210 800"/><use href="#aph-ink" transform="translate(13 9)"/><use href="#aph-ink" transform="rotate(1.3 500 520) translate(-9 -5)"/><use href="#aph-ink" transform="translate(-14 -10) scale(1.024 1.014)"/></g>',
    over: '<g clip-path="url(#v-c)"><path class="w" d="' + wear.w + '"/><path class="b" d="' + wear.b + '"/><path class="r" d="M100 ' + RY + 'h900v3.6h-900z"/><path class="p" d="M100 ' + (RY + 7) + 'h900v2.4h-900z"/></g><path class="reg" d="M86 ' + RY + 'h36M104 ' + (RY - 18) + 'v36M876 ' + RY + 'h36M894 ' + (RY - 18) + 'v36"/>',
  },
  door(st) {
    const L = (a, b, c, d, w) => rule([[a, b], [c, d]], w), C = (r, w, a, b) => rule(A.arc(12, 12, r, a === undefined ? -90 : a, b === undefined ? 270 : b, 60), w); let sq = '';
    if (st) for (let y = 4.4; y < 19.8; y += 0.62) for (let x = 4.4; x < 19.8; x += 0.62) { const q = Math.hypot(x - 12, y - 12); if (q > 7.2) continue; const s = 0.62 - 0.05 * q; sq += 'M' + x.toFixed(2) + ' ' + y.toFixed(2) + 'h' + s.toFixed(2) + 'v' + s.toFixed(2) + 'h' + (-s).toFixed(2) + 'z'; }
    let s = C(10.4, 1.7) + C(7.7, 0.9); for (let i = 0; i < 16; i++) { const a = i / 16 * Math.PI * 2; s += L(12 + Math.cos(a) * 8.1, 12 + Math.sin(a) * 8.1, 12 + Math.cos(a) * 9.7, 12 + Math.sin(a) * 9.7, 0.55); }
    return { strokes: s + (st ? '' : C(4.9, 0.6) + C(2.2, 0.8) + L(12, 4.3, 12, 7.1, 0.6) + L(12, 16.9, 12, 19.7, 0.6) + L(4.3, 12, 7.1, 12, 0.6) + L(16.9, 12, 19.7, 12, 0.6)), dots: sq };
  },
  /* pictures: see stair.js. The large ones are in the well, those in the text are drawn on the page */
  takes: ['chamber', 'leaf'], pictureMs: { chamber: [3200, 1700], leaf: [2300, 1400] },
  plate: { fps: 9, dpr: 2, inMs: 1900, outMs: 1000, head: PAGE + STAIR, glsl: PAGE_MAIN },
  arriveMs: 2800, arriveFps: 16,
  /* the last world is measured in blue pencil, parted along the lines, and its slabs drop down the well one after another */
  arrive(x, a) {
    const r = A.rng(77), W = x.canvas.width, H = x.canvas.height, d = a.dpr, n = Math.round(U.clamp(a.w / 58, 8, 26)), cx = a.box.x + a.box.s / 2, ws = Array.from({ length: n }, () => 0.4 + r()), sum = ws.reduce((p, q) => p + q, 0);
    let X = 0; const slabs = ws.map((v) => {
      const x0 = Math.round(X); X += v / sum * W; const w = Math.round(X) - x0, late = Math.abs((x0 + w / 2) / d - cx) / a.w * 0.5 + r() * 0.13, t = U.clamp((a.k - 0.27 - late * 0.72) / 0.33);
      return { x0, w, t, y: Math.round(t * t * H * 1.12), line: U.clamp((a.k - late * 0.4) / 0.13), lean: (r() - 0.5) * 9 * d, teeth: Array.from({ length: 6 }, () => r() * r() * 34 * d) };
    });
    x.setTransform(1, 0, 0, 1, 0, 0); x.globalCompositeOperation = 'copy'; x.drawImage(a.old, 0, 0); x.globalCompositeOperation = 'source-over';
    slabs.forEach((s) => { if (s.t) x.clearRect(s.x0, 0, s.w, H); });
    slabs.forEach((s) => {
      if (!s.t || s.y >= H) return; x.drawImage(a.old, s.x0, 0, s.w, H - s.y, s.x0, s.y, s.w, H - s.y); const q = s.w / 6;
      s.teeth.forEach((h, i) => { const tx = s.x0 + Math.round(q * i), tw = Math.round(q * (i + 1)) - Math.round(q * i); x.clearRect(tx, s.y, tw, h); x.fillStyle = '#0b0b0b'; x.fillRect(tx, s.y + h, tw, 7 * d); });
      x.fillRect(s.x0 + s.w - 2 * d, s.y + s.teeth[5], 2 * d, H);
    });
    x.strokeStyle = PENCIL[a.S.night > 0.5 ? 1 : 0]; x.lineCap = 'round'; x.beginPath();
    slabs.forEach((s, i) => { const b = slabs[i - 1]; if (!s.line || !i || (s.t > 0.12 && b.t > 0.12)) return; for (let q = 0; q < 2; q++) { x.moveTo(s.x0 + (q ? s.lean : 0), 0); x.lineTo(s.x0 + (q ? -s.lean * 0.4 : 0), H * U.clamp(s.line * (q ? 0.86 : 1.02))); } });
    x.lineWidth = 1.3 * d; x.stroke(); if (a.k >= 1) x.clearRect(0, 0, W, H);
  },
  world(V, box) {
    const w = Ink(box, { seed: 113, sets: SETS, poses: POSES, look: LOOK, sun: [-0.62, 0.56, 0.55], far: 118, place: Well.place, busy: Well.busy, after: Well.draw, moveMs: 2500, moveFps: 20, ease: (t) => (t < 0.62 ? 0.5 * Math.pow(t / 0.62, 2.6) : 1 - 0.5 * Math.pow((1 - t) / 0.38, 2.2)), paper: () => V.words().map((q) => ({ ...q, pad: q.k === 'title' ? 14 : 24 })), marks: () => V.marks().map((q) => ({ ...q, pad: q.name === 'seal' ? 6 : 8 })) }); if (!w) return null;
    const f = w.frame, on = U.held(24), g = gauge(box); w.frame = (st, dt, now) => { Well.step(st, dt); f(st, dt, now); g(st.route === 'descent' && Well.place(st) ? Math.max(-w.depth(), Well.fallen()) : -w.depth(), st); if (on(now)) V.lines(ring); };
    return w;
  },
});
