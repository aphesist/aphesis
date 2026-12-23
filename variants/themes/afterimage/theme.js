/* afterimage: a black film exposed too long. See film.js (the sheet), sheet.js (its use), sets.js (what stands before it),
   burn.js (the letter) */

/* the ring: a mark for each frame of one turn, and a few places that have just been lit, which jump by one at a time and
   leave the colours of the last few behind them */
function ring(x, e) {
  const gap = S.phone ? 25 : 43, shut = S.night > 0.5, plain = shut ? '#1c0d06' : '#e9ecf2', n = CALM ? 0 : Math.floor(S.t * 6), hue = [0, 1, 2, 3, 4].map((k) => U.css(colourOf(clock.p + k * 0.7, 1, shut))); let i = 0; x.lineCap = 'butt';
  V.stretches(gap).forEach((s) => {
    if (s.a1 <= s.a0) return; const m = Math.max(2, Math.round(s.len / (S.phone ? 5.2 : 7.6)));
    for (let k = 0; k <= m; k++, i++) {
      const [px, py, dir] = s.at(k / m), r = rnd(i * 1.7), big = i % 12 === 0, run = [0, 1, 2].reduce((a, q) => { const at = (i * (q === 1 ? -1 : 1) - n + q * 47 + 99999) % 97; return at > 91 ? 96 - at : a; }, -1);
      if (run >= 0) { x.strokeStyle = hue[run]; x.globalAlpha = 1; x.lineWidth = 2.4; const w = 2.9; x.beginPath(); x.moveTo(px - Math.cos(dir) * w, py - Math.sin(dir) * w); x.lineTo(px + Math.cos(dir) * w, py + Math.sin(dir) * w); x.stroke(); }
      else if (big) { x.strokeStyle = plain; x.globalAlpha = 0.85; x.lineWidth = 1.2; x.beginPath(); x.moveTo(px - Math.sin(dir) * 4, py + Math.cos(dir) * 4); x.lineTo(px + Math.sin(dir) * 4, py - Math.cos(dir) * 4); x.stroke(); }
      else { x.fillStyle = plain; x.globalAlpha = 0.42 + 0.5 * r; x.beginPath(); x.arc(px, py, r > 0.8 ? 1.15 : 0.8, 0, 7); x.fill(); }
    }
  });
  x.globalAlpha = 1;
}

Object.assign(SETS, { archive: ARCHIVE, book: BOOK, descent: DESCENT, forum: FORUM, gate: GATE, music: MUSIC, wall: WALL });

V.define('afterimage', {
  css: CSS, icons: ICONS, seal: SEAL, sound: SOUND, nightMs: 2200, brush: Hand.brush, stipple: Hand.stipple,
  door: () => ({ strokes: '', dots: '' }), takes: ['chamber', 'leaf', 'figure', 'cover', 'viewer'], pictureMs: { chamber: [3200, 1500], leaf: [2600, 1500], figure: [2400, 1200], cover: [1800, 1000], viewer: [1800, 900] },
  arriveMs: 3200, arriveFps: 12, arrive: (x, a) => Coming.arrive(x, a),
  world(V, box) {
    const w = Sheet(box); if (!w) return null; const f = w.frame, on = U.held(12);
    w.frame = (st, dt, now) => { f(st, dt, now); if (on(now)) V.lines(ring); };
    return w;
  },
});
