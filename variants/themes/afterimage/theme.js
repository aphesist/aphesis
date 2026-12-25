/* afterimage: a black film exposed too long. See film.js (the sheet), sheet.js (its use), sets.js (what stands before it),
   signs.js (what a gesture acts on in the descent), burn.js (the letter) */

/* the ring: a mark for each frame of one turn, and a few places that have just been lit, which jump by one at a time and
   leave the colours of the last few behind them. The marks are as bright as chance has it, in ten steps, so that all of a kind are
   one path. Where the name of a door stands there are none */
function ring(x) {
  const gap = S.phone ? 25 : 43, shut = S.night > 0.5, plain = shut ? '#1c0d06' : '#e9ecf2', n = CALM ? 0 : Math.floor(S.t * 6), hue = [0, 1, 2, 3, 4].map((k) => U.css(colourOf(clock.p + k * 0.7, 1, shut))), dots = Array.from({ length: 10 }, () => []), long = [], lit = [[], [], [], [], []], name = V.marks().find((q) => q.name === 'door'); let i = 0;
  V.stretches(gap).forEach((s) => {
    if (s.a1 <= s.a0) return; const m = Math.max(2, Math.round(s.len / (S.phone ? 5.2 : 7.6)));
    for (let k = 0; k <= m; k++, i++) {
      const at = s.at(k / m), run = [0, 1, 2].reduce((a, q) => { const at = (i * (q === 1 ? -1 : 1) - n + q * 47 + 99999) % 97; return at > 91 ? 96 - at : a; }, -1);
      if (name && at[0] > name.left - 8 && at[0] < name.left + name.width + 8 && at[1] > name.top - 4 && at[1] < name.top + name.height + 4) continue;
      (run >= 0 ? lit[run] : i % 12 === 0 ? long : dots[Math.floor(rnd(i * 1.7) * 10)]).push(at);
    }
  });
  const lines = (l, w, a, b) => { x.beginPath(); l.forEach(([px, py, dir]) => { const c = Math.cos(dir + a) * w, s = Math.sin(dir + a) * w; x.moveTo(px - c, py - s); x.lineTo(px + c, py + s); }); x.lineWidth = b; x.stroke(); };
  x.lineCap = 'butt'; x.globalAlpha = 1; lit.forEach((l, k) => { if (l.length) { x.strokeStyle = hue[k]; lines(l, 2.9, 0, 2.4); } }); x.strokeStyle = plain; x.globalAlpha = 0.85; lines(long, 4, Math.PI / 2, 1.2);
  x.fillStyle = plain; dots.forEach((l, k) => { const r = k > 7 ? 1.15 : 0.8; x.globalAlpha = 0.445 + 0.05 * k; x.beginPath(); l.forEach(([px, py]) => { x.moveTo(px + r, py); x.arc(px, py, r, 0, 7); }); x.fill(); }); x.globalAlpha = 1;
}
/* the drawings on the doors. What follows the first of them is in the page only while one reaches for the door: a change of the page as a whole
   goes through every shape in it, shown or not, and these are three of four. The horse on the door of the music runs as long as it is looked at,
   twelve drawings in a second, and stands in the first of them again when it is not */
function reachedFor(t) {
  clock.doors.forEach((d) => {
    const on = d.a.classList.contains('on'); if (on !== d.on) { const [first, ...rest] = d.drawings; d.on = on; d.from = t; if (on) first.after(...rest); else rest.forEach((e) => e.remove()); }
    if (d.a.dataset.icon !== 'music' || CALM) return;
    const n = on ? Math.floor((t - d.from) * 11.99) % 12 : 0; if (n !== d.n) { d.n = n; d.drawings.forEach((e, i) => { e.style.opacity = i === n ? 1 : 0; }); }
  });
}

Object.assign(SETS, { archive: ARCHIVE, book: BOOK, descent: DESCENT, forum: FORUM, gate: GATE, music: MUSIC, wall: WALL });

V.define('afterimage', {
  css: CSS, icons: ICONS, seal: SEAL, sound: SOUND, nightMs: 2200, turn: [0.22, 0.8], brush: Hand.brush, stipple: Hand.stipple,
  door: () => ({ strokes: '', dots: '' }), dressDoor: (a, name, i) => clock.door(a, i), takes: ['chamber', 'leaf', 'figure', 'cover', 'viewer'], pictureMs: { chamber: [3200, 1500], leaf: [2600, 1500], figure: [2400, 1200], cover: [1800, 1000], viewer: [1800, 900] },
  veil: { ms: Coming.ms, make: (G) => Coming.make(G) }, hint: { ink: '--accent-text', rim: '--dark', wide: 6 },
  * world(V, box) {
    const w = yield* Sheet(box); if (!w) return null; const f = w.frame, on = U.held(12);
    w.frame = (st, dt, now) => { f(st, dt, now); reachedFor(st.t); if (on(now)) V.lines(ring); };
    return w;
  },
});
