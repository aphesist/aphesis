/* uses: ink, pen */
/* city: a structure that hangs over nothing, drawn with a pen. Black and paper; and the one colour that is always lit in
   a building, that of the sign over the way out. There is no way out here, but it is marked everywhere: on the φ, on the
   doors, along the line that runs through the whole of it. By day it is enamel, by night it is the only lamp. */
const EXIT = ['#00a457', '#19e58a'];
const cityLook = () => LOOK;
const LOOK = { paper: U.rgb('#fbfaf4'), tone: U.rgb('#8b8a86'), ink: U.rgb('#0d0c0e'), accent: U.rgb(EXIT[0]), nightPaper: U.rgb('#09090a'), nightInk: U.rgb('#efece2'), nightAccent: U.rgb(EXIT[1]), grey: 0.8, weight: 7, scratch: 1, fade: 0.97 };

/* the φ: a sign that has been up there a long time. Scratches run down it, and a register line crosses */
const wear = (() => {
  const r = A.rng(9); let b = '', w = '', p = '';
  for (let i = 0; i < 74; i++) { const x = 170 + r() * 660, y = 150 + r() * 800, l = 12 + Math.pow(r(), 3) * 150; b += 'M' + x.toFixed(1) + ' ' + y.toFixed(1) + 'l' + ((r() - 0.5) * 3).toFixed(1) + ' ' + l.toFixed(1); }
  for (let i = 0; i < 260; i++) { const x = 170 + r() * 660, y = 130 + r() * 850, h = 3 + r() * 13, k = 1.6 + r() * 3.4; w += 'M' + x.toFixed(1) + ' ' + y.toFixed(1) + 'h' + k.toFixed(1) + 'v' + h.toFixed(1) + 'h' + (-k).toFixed(1) + 'z'; }
  for (let i = 0; i < 120; i++) { const x = 170 + r() * 660, y = 130 + r() * 850, k = 2 + r() * 5; p += 'M' + x.toFixed(1) + ' ' + y.toFixed(1) + 'h' + k.toFixed(1) + 'v' + (k * r() + 1).toFixed(1) + 'h' + (-k).toFixed(1) + 'z'; }
  return { b, w, p };
})();
const RY = 462;   /* where the register line crosses, in the φ's own units */

/* the ring: seven drawn arcs, each with its measure marks and the pale dashes of a line that was corrected */
function ring(x, e, k) {
  const ph = S.phone ? 27 : 47, night = S.night > 0.5; x.lineCap = 'butt';
  V.stretches(ph).forEach((s, i) => {
    if (s.a1 <= s.a0) return; const cy = e.cy + S.oy, arc = (a, b, w, c) => { x.beginPath(); x.ellipse(e.cx, cy, e.Rx, e.Ry, 0, U.lerp(s.a0, s.a1, a), U.lerp(s.a0, s.a1, b)); x.lineWidth = w; x.strokeStyle = c; x.stroke(); };
    const r = A.rng(40 + s.i), pale = night ? '#f4f1e7' : '#fffdf4', mark = EXIT[night ? 1 : 0];
    arc(0, 1, 2.6, night ? 'rgba(9,9,10,.8)' : 'rgba(255,253,244,.55)'); arc(0, 1, 1.15, mark);
    for (let j = 0; j < 4; j++) { const a = r() * 0.94, b = a + (4 + r() * 13) / s.len; arc(a, Math.min(1, b), 1.7, pale); }
    arc(0, 7 / s.len, 2.2, pale); arc(1 - 7 / s.len, 1, 2.2, pale);
    [0.24 + r() * 0.1, 0.5, 0.7 + r() * 0.1].forEach((t, j) => { const [px, py, d] = s.at(t), l = j === 1 ? 6 : 3.5; x.lineWidth = 1; x.strokeStyle = j === 1 ? pale : mark; x.beginPath(); x.moveTo(px - Math.sin(d) * l, py + Math.cos(d) * l); x.lineTo(px + Math.sin(d) * l, py - Math.cos(d) * l); if (j === 1) { x.moveTo(px - Math.cos(d) * l, py - Math.sin(d) * l); x.lineTo(px + Math.cos(d) * l, py + Math.sin(d) * l); } x.stroke(); });
    [s.at(0), s.at(1)].forEach(([px, py]) => { x.fillStyle = mark; x.fillRect(px - 2, py - 2, 4, 4); });
  });
}

const rule = Pen.ruled({ tol: 0.55, w: 0.92, over: 0.35 }), shade = Pen.hatch({ gap: 1.12, ang: -0.7854, k: 0.9 });

V.define('city', {
  css: CSS, icons: ICONS, sound: SOUND, nightMs: 1900, brush: rule, stipple: shade,
  passages: (own) => [{ o: 'maybe on earth. maybe in the future.', l: 'en', t: '—', a: 'level unknown' }].concat(own),
  seal: {
    film: 6,
    defs: '<clipPath id="v-c"><use href="#aph-ink"/></clipPath>',
    under: '<g filter="url(#aph-boil)"><use href="#aph-ink" class="sh" transform="translate(13 15)"/><use href="#aph-ink" class="rim"/></g>',
    over: '<g clip-path="url(#v-c)"><path class="w" d="' + wear.w + '"/><path class="b" d="' + wear.b + '"/><path class="k" d="' + wear.p + '"/><path class="k" d="M100 ' + RY + 'h900v4.5h-900z"/><path class="w" style="opacity:1" d="M100 ' + (RY + 6.5) + 'h900v3h-900z"/></g><path class="reg" d="M88 ' + RY + 'h32M104 ' + (RY - 16) + 'v32M878 ' + RY + 'h32M894 ' + (RY - 16) + 'v32"/>',
  },
  /* the door of the descent: a bulkhead, its leaf drawn back from a stepped frame */
  door(st) {
    const L = (a, b, c, d, w) => rule([[a, b], [c, d]], w), R = (x, y, X, Y, w) => rule([[x, y], [X, y], [X, Y], [x, Y], [x, y]], w); let sq = '';
    if (st) for (let y = 7; y < 21; y += 0.62) for (let x = 7.4; x < 16.6; x += 0.62) { const k = (y - 7) / 14, s = 0.2 + 0.4 * k; sq += 'M' + x.toFixed(2) + ' ' + y.toFixed(2) + 'h' + s.toFixed(2) + 'v' + s.toFixed(2) + 'h' + (-s).toFixed(2) + 'z'; }
    return { strokes: R(2.6, 1.8, 21.4, 22.2, 1.5) + R(5.2, 4.6, 18.8, 22.2, 0.7) + R(7, 6.6, 17, 21.4, 1.2) + [4.2, 8.6, 13, 17.4].map((y) => L(2.6, y + 1, 5.2, y + 1, 0.6) + L(18.8, y + 1, 21.4, y + 1, 0.6)).join('') + L(2.6, 1.8, 7, 6.6, 0.5) + L(21.4, 1.8, 17, 6.6, 0.5) + L(9.4, 3.2, 14.6, 3.2, 1.1) + (st ? '' : L(12, 6.6, 12, 21.4, 0.8) + L(10.4, 12.6, 10.4, 15.6, 0.9) + L(13.6, 12.6, 13.6, 15.6, 0.9)), dots: sq };
  },
  /* pictures: see front.js. The large ones are part of the structure, those in the text are drawn on the page */
  takes: ['chamber', 'leaf', 'viewer'], pictureMs: { chamber: [3600, 1900], leaf: [2400, 1500], viewer: [3200, 1300] },
  plate: { fps: 9, dpr: 2, inMs: 1900, outMs: 1000, head: PAGE + FLOORS, glsl: PAGE_MAIN },
  veil: Bore,   /* the way in: see bore.js */
  world: function* (V, box) {
    const w = yield* Inking(box, { seed: 71, sets: SETS, poses: POSES, look: LOOK, sun: [-0.42, 0.5, 0.76], far: 330, moveMs: 2300, place: Front.place, cut: PARTS.cut, part: PARTS.glsl, partMs: PARTS.ms, busy: Shut.busy, pins: true, setup: Front.setup, stir: Front.stir, lay: Front.LAY, layUniforms: Front.laid, paper: () => V.words().filter((w) => w.k !== 'form' && w.k !== 'eye' && w.k !== 'line').map((w) => ({ ...w, pad: w.k === 'title' ? 4 : 12 })) }); if (!w) return null;
    const { frame, ready, later, destroy } = w, on = U.held(24), tick = U.held(12), r = A.rng(5), wide = 1000; let bad = 0, lit = -1, at = '';
    /* where there is a picture its wall is ready with the rest */
    w.ready = function* (st) { if (st.route === 'book' || st.route === 'descent' || V.pictures.length) yield* Front.later(w); yield* ready(st); };
    w.later = function* () { yield* later(); yield* Front.later(w); };
    /* by night the sign lights what is near it, and its tube is not a good one: it fails for a drawing or two, and it
       shivers with whatever is sounding. The light lies on the page round it, and the sign itself has a dark one of its own shape
       over it: nothing is painted again for either. (It hangs in the page before the page wears this world: it may not wait for the stylesheet to be out of sight) */
    const lamp = document.createElement('i'), dim = V.sealSvg.cloneNode(false); lamp.className = 'v-exit'; box.appendChild(lamp); dim.setAttribute('class', 'v-dim'); dim.style.cssText = 'position:absolute;opacity:0'; dim.innerHTML = '<use href="#aph-ink" transform="translate(13 15)"/><use href="#aph-ink"/>'; V.sealSvg.after(dim);
    w.frame = (st, dt, now) => {
      frame(st, dt, now); if (on(now)) V.lines(ring);
      const q = st.seal, is = [q.x, q.y, q.s].join(); if (is !== at) { at = is; const k = q.s * 1.18 / (wide / 2); lamp.style.transform = 'translate(' + (q.x + q.s / 2 - k * wide / 2).toFixed(1) + 'px,' + (q.y + q.s * 0.48 - k * wide / 2).toFixed(1) + 'px) scale(' + k.toFixed(4) + ')'; }
      if (!tick(now)) return; const loud = A.Sound ? A.Sound.level().rms : 0; if (bad > 0) bad--; else if (r() < 0.006) bad = 2 + Math.floor(r() * 7);
      const k = +(st.night < 0.02 ? 0 : st.night * (V.calm ? 1 : bad ? (r() < 0.55 ? 0.25 : 0.9) : 1 - Math.min(0.5, loud * 2.4) * r())).toFixed(2); if (k === lit) return; lit = k;
      lamp.style.opacity = k; dim.style.opacity = st.night > 0.5 && k < 0.98 ? (0.58 * (1 - k)).toFixed(3) : 0;
    };
    /* and the picture that is left of the page has that light on it, as the page had (.v-exit) */
    const still = w.still;
    w.still = (x, W, H, st) => {
      still.call(w, x, W, H, st); if (!(lit > 0)) return; const q = st.seal, a = W / st.w, b = H / st.h, X = (q.x + q.s / 2) * a, Y = (q.y + q.s * 0.48) * b, R = q.s * 1.18 * a, g = x.createRadialGradient(X, Y, 0, X, Y, R);
      [[0, '#19e58a'], [0.34, '#22e78f'], [0.66, '#8df0c4'], [1, '#fff']].forEach(([k, c]) => g.addColorStop(k, c)); x.save(); x.globalCompositeOperation = 'multiply'; x.globalAlpha = lit; x.fillStyle = g; x.fillRect(X - R, Y - R, 2 * R, 2 * R); x.restore();
    };
    w.destroy = () => { dim.remove(); lamp.remove(); destroy(); };
    return w;
  },
});
