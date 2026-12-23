/* ---------- the music: where the loudspeakers of the neighbourhood are fed ----------
   A cabinet of the street stands open. In it is the exchange (every record on the shelf is a strip with a jack beside it; the
   one that plays has a lead in it) and beside that the amplifier the lead goes to. What is played goes up the leads over it,
   and what one sees in them is its sleeve; from there it goes to the horns on the pole, and everybody has to hear it. */
/* how loud the record is. It is listened to from the side: its own sound goes its own way and is not touched */
const Loud = (() => {
  let ctx = null, an = null, src = null, of = '', no = false, buf = null, was = 0;
  const player = () => (window.AphesisMusic && window.AphesisMusic.player) || null;
  return {
    player, get now() { return was; }, get on() { const p = player(), a = p && p.audio; return !!(a && !a.paused && p.playing); },
    hear() {
      const p = player(), a = p && p.audio, on = !!(a && !a.paused && a.currentTime > 0); let v = -1;
      if (on && !no && a.captureStream) try {
        if (of !== a.currentSrc) { const st = a.captureStream(); if (st.getAudioTracks().length) { if (src) src.disconnect(); ctx = ctx || new (window.AudioContext || window.webkitAudioContext)(); an = an || ctx.createAnalyser(); an.fftSize = 512; buf = buf || new Float32Array(512); src = ctx.createMediaStreamSource(st); src.connect(an); of = a.currentSrc; if (ctx.state === 'suspended') ctx.resume(); } }
        if (an && of === a.currentSrc) { an.getFloatTimeDomainData(buf); let s = 0; for (let i = 0; i < buf.length; i++) s += buf[i] * buf[i]; v = Math.min(1, Math.sqrt(s / buf.length) * 3.2); }
      } catch (_) { no = true; }
      /* where it cannot be listened to, it is guessed */
      if (on && v < 0.02) v = 0.3 + 0.24 * U.noise(a.currentTime * 5.3, 2) + (v < 0 ? 0.1 : 0);
      was = Math.max(was * 0.7, on ? v : 0); if (was < 0.01) was = 0; return was;
    },
    end() { try { if (src) src.disconnect(); if (ctx) ctx.close(); } catch (_) { /* gone already */ } ctx = an = src = null; of = ''; was = 0; },
  };
})();
const TONE = { d: 22, hz: 0.8 };
/* the parts of the page that lie on something, as rectangles */
function desk(S) {
  const oy = S.oy || 0, q = (s) => { const e = V.find(s)[0], r = e && e.getBoundingClientRect(); return r && r.width > 4 && r.height > 4 ? { x0: r.left, y0: r.top + oy, x1: r.right, y1: r.bottom + oy, el: e } : null; };
  const bar = q('.m-bar'), pane = q('.m-pane'), deck = q('.m-deck'), cover = q('.m-cover'), now = q('.m-now'), ctl = q('.m-ctl'), find = q('.m-search'), list = q('.m-list'); if (!bar || !pane || !deck || !now) return null;
  const on = pane.el.querySelector('.row.on'), r = on && on.getBoundingClientRect(); return { bar, pane, deck, cover, now, ctl, find, list, top: pane.el.scrollTop || 0, on: r ? r.top + oy + r.height / 2 : null };
}
/* how far to the right the words of a part of the page go */
const endOf = (s) => { const e = V.find(s)[0]; if (!e) return 0; const r = document.createRange(); r.selectNodeContents(e); return Math.max(0, ...[...r.getClientRects()].filter((q) => q.width > 1).map((q) => q.right)); };
/* a horn whose mouth is at P and looks along m; D across the mouth */
function horn(b, P, m, D, mat) {
  const v = nrm(m), l = D * 0.92, c = add3(P, v, -l / 2), q = b.onto(v.map((e) => -e)), e = add3(P, v, -l * 0.98); b.put('horn', ...c, D, l, D, mat, q);
  b.pipe(e, add3(e, v, -D * 0.2), D * 0.17, 1).pipe(add3(e, v, -D * 0.2), add3(e, v, -D * 0.26), D * 0.12, 0); return { P, v, D, back: add3(e, v, -D * 0.26), throat: add3(P, v, -l * 0.6) };
}
function station(b, wide) {
  const E = Eye(b, eyeOf('music'), S.w, S.h), s = S.h / 900, X = (x) => S.w / 2 + (x - 720) * clamp(S.w / 1440, s * 0.8, s * 1.2), Y = (y) => y * s, hz = TONE.hz * S.h;
  const out = { bounds: { c: [0, 20, -120], r: 150 }, sun: [-0.52, 0.55, 0.66], far: 1500, haze: 1.25, lean: 0.4, off: [0, (TONE.hz - 0.5) * S.h] };
  /* the street behind it */
  b.box(0, -3, -3400, 12000, 6, 6720, 19);
  for (let i = 0; i < 70; i++) { const d = b.R(900, 3600), q = E.at(b.R(-60, S.w + 60), hz, d); house(on(b, [q[0], 0, q[2]], RY(b.R(-0.9, 0.9))), { w: b.R(40, 100), d: b.R(50, 76), h: b.R(16, 26), rise: b.R(9, 15), wall: b.chance(0.4) ? 1 : 9, ribs: 0, over: 7, far: 1 }); }
  (wide ? [[-30, 150, 0.5, 78, 46, 28, 9], [1466, 170, -0.5, 80, 50, 29, 9], [120, 260, -0.4, 84, 52, 28, 1]] : [[330, 220, -0.5, 80, 50, 27, 9]]).forEach(([x, d, a, w, dd, h, wall]) => { const q = E.at(wide ? X(x) : x, hz, d), g = on(b, [q[0], 0, q[2]], RY(a)); house(g, { w, d: dd, h, rise: 15, wall, side: 4, over: 5, rows: 5 }); slats(g.on(w * 0.1, 15, dd / 2 + 0.3), 13, 12, 10, 1); });
  if (!wide) {
    /* on a tall page there is room for two of them, up on the right */
    const v1 = S.w / 390, t1 = S.h / 844, dp = 33, at = (x, y, d) => E.at(S.w - (390 - x) * v1, y * t1, d), u = (v, d) => v * v1 * E.u(d), horns = [], px = 354, a1 = arcs(6, (t) => at(lerp(226, 430, t), lerp(33, 24, t), dp - 1));
    b.pipe(at(px, -40, dp), at(px + 1, 340, dp), u(11, dp), 3, 0.31).pipe(a1[0], a1[6], u(3.8, dp), 1).pipe(at(316, 29, dp - 1), at(px, 74, dp), u(2.4, dp), 1); [16, 128, 214].forEach((y) => b.pipe(at(px, y - 4, dp), at(px, y + 4, dp), u(12.6, dp), 0)); for (let i = 0; i < 4; i++) b.box(...at(px + (i % 2 ? 17 : -17), 4 + i * 52, dp - 0.3), u(18, dp), u(2.6, dp), u(2.6, dp), 1);
    [[306, 88, 28, 122, -0.55, 0.16, 0], [338, 182, 29, 60, -0.95, 0.02, 3], [388, 118, 30, 70, 0.7, 0.2, 1]].forEach(([x, y, d, D, yw, pt, m], i) => { const h = horn(b, at(x, y, d), [Math.sin(yw) * Math.cos(pt), -Math.sin(pt), Math.cos(yw) * Math.cos(pt)], u(D, d), m), hk = i ? at(px, y - 16, dp) : at(316, 30, dp - 1); b.pipe(h.back, hk, u(3, d), 1); cable(b, curve([h.back, add3(add3(h.back, [0, -u(16, d), 0]), h.v, -u(12, d)), at(px - 4, y + 34, dp - 0.6)], 7), u(1.9, d), i === 1 ? 3 : 2); horns.push(h); });
    const far = [[[226, 33, dp - 1], [112, 40, 50], [-30, 6, 80]], [[226, 33, dp - 1], [120, 58, 50], [-30, 40, 80]]].map((l) => { const q = E.path(l.map(([x, y, d]) => [S.w - (390 - x) * v1, y * t1, d]), 10); cable(b, q, (t) => 0.9 * E.u(lerp(l[0][2], l[2][2], t))); return q; }), seat = (l, t, a, k) => ({ P: add3(along(l).at(t), [0, u(2, dp), 0]), a, k });
    out.live = exchange(b, { horns, spots: [seat(a1, 0.06, 1, 0.3), seat(a1, 0.27, -1.1, 0.28), seat(far[1], 0.3, 1.1, 0.34), seat(far[1], 0.36, -1, 0.34)], E, u }, wide); return out;
  }
  [[60, 60, 26, 460, 0.9], [-10, 44, 15, 320, 0.8], [112, 52, 13, 260, 0.8], [1420, 50, 20, 420, 0.9], [1390, 64, 16, 260, 0.9]].forEach(([x, d, r, n, z], i) => { const q = E.at(X(x), hz + 30 * s, d); bush(b, [q[0], [6, 11, 3, 7, 13][i], q[2]], r * d / 60 * 0.62, n, z, 0.9); });
  /* the pole and its horns; they stand behind the cabinet. On a smaller page they are hung further to the right and higher, clear of what is said there */
  const nar = clamp((1200 - S.w) / 176), XH = (x) => X(x) + 44 * nar * clamp((x + 60) / 600), up = 34 * nar, horns = [], dp = 33, at = (x, y, d) => E.at(XH(x), Y(y), d), u = (v, d) => v * s * E.u(d);
  b.pipe(at(752, -40, dp), at(754, 420, dp), u(15, dp), 3, 0.31); [[34, 8], [150, 6], [240, 8]].forEach(([y, h]) => b.pipe(at(752, y - h, dp), at(752, y + h, dp), u(17, dp), 0)); for (let i = 0; i < 4; i++) b.box(...at(752 + (i % 2 ? 24 : -24), -10 + i * 66, dp - 0.3), u(26, dp), u(3.4, dp), u(3.4, dp), 1);
  const arm = (x0, y0, x1, y1, r) => { b.pipe(at(x0, y0, dp - 1), at(x1, y1, dp - 1), u(r, dp), 1); return arcs(8, (t) => at(lerp(x0, x1, t), lerp(y0, y1, t), dp - 1)); }, a1 = arm(576, 60, 924, 50, 5), a2 = arm(628, 176, 888, 170, 4.4); b.pipe(at(688, 57, dp - 1), at(752, 118, dp), u(3, dp), 1).pipe(at(824, 54, dp - 1), at(752, 118, dp), u(3, dp), 1);
  [[628, 116, 28, 178, -0.5, 0.2], [862, 104, 28.6, 146, 0.52, 0.16], [712, 224 - up, 29, 104 - up * 0.3, -0.16, 0.34], [812, 214 - up, 29.4, 92 - up * 0.3, 0.95, 0.26]].forEach(([x, y, d, D, yw, pt], i) => {
    const P = at(x, y, d), m = [Math.sin(yw) * Math.cos(pt), -Math.sin(pt), Math.cos(yw) * Math.cos(pt)], h = horn(b, P, m, u(D, d), i === 2 ? 3 : 0), k = i < 2 ? a1 : a2, hk = along(k).at(clamp((x - (i < 2 ? 576 : 628)) / (i < 2 ? 348 : 260), 0.06, 0.94)); b.pipe(h.back, hk, u(4, d), 1);
    cable(b, curve([h.back, add3(add3(h.back, [0, -u(26, d), 0]), h.v, -u(20, d)), mix3(h.back, at(752, 150 + i * 30, dp - 0.6), 0.55).map((v, j) => (j === 1 ? v - u(26, d) : v)), at(752, 140 + i * 34, dp - 0.55)], 7), u(2.4, d), i === 1 ? 3 : 2); horns.push(h);
  });
  aerial(b, E, at(752, -10, dp), 0.6, 1, 0.3, 1);
  /* wires that go from here to every other pole there is */
  const far = [[[576, 60, dp - 1], [408, 62, 50], [190, 22, 74], [-60, -48, 96]], [[576, 60, dp - 1], [390, 88, 50], [180, 70, 74], [-60, 8, 90]], [[628, 176, dp - 1], [548, 40, 40], [458, -30, 50]], [[924, 50, dp - 1], [978, 40, 34], [1030, 4, 30]], [[888, 170, dp - 1], [938, 150, 31], [998, 30, 27], [1028, 6, 26]]].map((l, i) => { const q = E.path(l.map(([x, y, d]) => [XH(x), Y(y), d]), 10); cable(b, q, (t) => (i < 2 ? 1.1 : 1.5) * s * E.u(lerp(l[0][2], l[l.length - 1][2], t)), i === 4 ? 3 : 2); return q; });
  const seat = (l, t, a, k) => ({ P: add3(along(l).at(t), [0, u(4, dp), 0]), a, k }), spots = [seat(a1, 0.03, 1, 0.36), seat(a1, 0.36, -1.1, 0.36), seat(a1, 0.43, 0.9, 0.33), seat(a1, 0.97, -1, 0.35), seat(far[0], 0.3, 1.1, 0.42), seat(far[1], 0.42, -1.2, 0.5), seat(far[1], 0.46, 1, 0.5)];
  out.live = exchange(b, { horns, spots, E, u }, wide); return out;
}
/* what carries words, and what moves. It is laid by where the page's own parts are */
function exchange(b0, H, wide) {
  const flock = H ? Flock(H.spots, 77, 0.5) : null; const seen = [0, 0, 0, -9]; let needle = 0;
  return (g, t, S, p) => {
    const E = Eye(g, p, S.w, S.h), Q = desk(S), ph = SLIM(S), D = TONE.d, z = ph ? 0.8 : 1, loud = Loud.now, on1 = Loud.on, u = E.u(D);
    const sl = (x0, y0, x1, y1, k, th, m, sd) => { const d = D - k, c = E.at((x0 + x1) / 2, (y0 + y1) / 2, d); if (y1 < -60 || y0 > S.h + 60) return; g.box(c[0], c[1], c[2] - th / 2, (x1 - x0) * E.u(d), (y1 - y0) * E.u(d), th, m, null, sd === undefined ? 0.4 : sd); }, disc = (x, y, r, k, th, m, sd) => { const c = E.at(x, y, D - k); g.cyl(c[0], c[1], c[2], r * u, th, m, RX(Math.PI / 2), sd === undefined ? 0.4 : sd); };
    if (H) {
      /* the horns: red comes up in their throats, and what comes out can be seen */
      H.horns.forEach((h, i) => {
        const w = on1 ? 0.3 + loud * 0.75 : 0; g.pipe(h.throat, add3(h.throat, h.v, h.D * 0.02), h.D * (on1 ? 0.12 + 0.05 * w : 0.115), on1 ? 8 : 24, 0.5); if (!on1 || STILL) return;
        const X1 = nrm(crs([0, 1, 0], h.v)), Y1 = crs(h.v, X1), f = Math.floor(t * 9); for (let j = 0; j < 9; j++) { const r = U.hash(j + i * 9, f), a = (j + U.hash(j, f + 3)) / 9 * 6.283, o = add3(add3([0, 0, 0], X1, Math.cos(a)), Y1, Math.sin(a)), l = h.D * (0.1 + r * 0.42) * w; if (r < 0.3) continue; const s0 = add3(add3(h.P, o, h.D * 0.58), h.v, h.D * 0.06); g.pipe(s0, add3(add3(s0, o, l), h.v, l * 0.5), h.D * 0.011, 8); }
      });
      const vx = S.ptr.x - seen[0], vy = S.ptr.y - seen[1]; seen[0] = S.ptr.x; seen[1] = S.ptr.y; if (!STILL) flock.scare((o) => { const q = H.E.see(o.P); return (S.ptr.seen && Math.hypot(vx, vy) > 3 && Math.hypot(q[0] - S.ptr.x, q[1] - S.ptr.y) < 80) || (on1 && loud > 0.55 && U.hash(Math.floor(t * 9), o.s) > 0.9); }); flock.draw(g, t, STILL);
    }
    if (!Q) return; const mg = ph ? 12 : 26, F = { x0: Q.bar.x0 - mg, y0: Q.bar.y0 - (ph ? 14 : 17), x1: Q.bar.x1 + mg, y1: Q.pane.y1 + (ph ? 26 : 56) }, A1 = { x0: Q.deck.x0 - (ph ? 12 : 22), y0: ph ? Q.deck.y0 - 14 : Q.now.y0 - 14, x1: Q.deck.x1 + (ph ? 12 : 22), y1: ph ? Q.deck.y1 + 14 : Q.pane.y1 + 56 };
    const screw = (x, y) => { disc(x, y, 4.2 * z, 0.1, 0.2, 1); const c = E.at(x, y, D - 0.22); g.box(c[0], c[1], c[2], 6 * u, 1.2 * u, 0.04, 0, RZ(x * 0.7 + y), 0.4); };
    /* ---- the exchange ---- */
    sl(F.x0, F.y0, F.x1, F.y1, 0, 5, 23, 0.21); sl(F.x0 - 6 * z, F.y0 - 9 * z, F.x1 + 6 * z, F.y0, 0.4, 7, 0, 0.6); sl(F.x0 + 8, F.y1, F.x1 - 8, F.y1 + 14 * z, -0.6, 4, 1, 0.3); [[F.x0 + 11 * z, F.y0 + 11 * z], [F.x1 - 11 * z, F.y0 + 11 * z], [F.x0 + 11 * z, F.y1 - 11 * z], [F.x1 - 11 * z, F.y1 - 11 * z]].forEach((v) => screw(...v));
    sl(Q.pane.x0 - 8 * z, Q.pane.y0 - 6, Q.pane.x1 + 8 * z, Q.pane.y1 + 6, 0.05, 0.1, 29); if (Q.find) { const f = Q.find; sl(f.x0 - 11, f.y0 - 4, f.x1 + 11, f.y1 - 1, 0.04, 0.1, 0, 0.44); sl(f.x0 - 8, f.y0 - 1, f.x1 + 8, f.y1 - 4, 0.1, 0.1, 29); }
    /* there are more places on it than records */
    if (Q.list) { const h = ph ? 48 : 40; let y = Math.max(Q.list.y1, Q.pane.y0); for (let i = 0; y + h <= Q.pane.y1 + 4 && i < 12; i++, y += h) { sl(Q.pane.x0, y + 3, Q.pane.x1 - 40, y + h - 3, 0.12, 0.08, 35, 0.2 + 0.1 * (i % 3)); disc(Q.pane.x1 - 19, y + h / 2, 10.5, 0.14, 0.12, 0, 0.5); disc(Q.pane.x1 - 19, y + h / 2, 5, 0.2, 0.12, 29); } }
    /* the shelf below it: leads that nobody uses now stand there, and hang down behind it */
    if (F.y1 > -60 && F.y1 < S.h + 90) {
      const y = F.y1 - (ph ? 14 : 20), n = ph ? clamp(Math.round((F.x1 - F.x0) / 41), 9, 19) : 19, d = D - 1.5, v = E.u(d); sl(F.x0 + 6, y, F.x1 - 6, y + 13 * z, 1.7, 2.2, 0, 0.62); sl(F.x0 + 6, y + 13 * z, F.x1 - 6, y + 19 * z, 1.5, 1.8, 1, 0.3);
      for (let i = 0; i < n; i++) { const x = lerp(F.x0 + 30 * z, F.x1 - (ph ? 26 : 44), i / (n - 1)), r = U.hash(i, 3), q = E.at(x, y, d), red = i % 6 === 4; if (r > 0.93) { g.cyl(q[0], q[1] + 0.6 * v, q[2], 5 * z * v, 1.4 * v, 29); continue; } const f = on(g, q, b0.turn(RZ((r - 0.5) * 0.12), RX(0.1)), z * v); f.cyl(0, 3, 0, 7, 6, 1).cyl(0, 15, 0, 5.4, 20, red ? 3 : 2, null, 0.4).cyl(0, 26, 0, 6, 3, 0).cyl(0, 32, 0, 3, 11, 0).put('ball', 0, 38, 0, 5.4, 6, 5.4, 0); }
      for (let i = 0; i < n - 1; i++) { const x = lerp(F.x0 + 30 * z, F.x1 - (ph ? 26 : 44), i / (n - 1)), r = U.hash(i, 9), w = (24 + r * 46) * z, h = (20 + U.hash(i, 4) * 40) * z; cable(g, arcs(9, (e) => E.at(x + w * e, y + 18 * z + h * 4 * e * (1 - e) * (0.8 + 0.3 * e) + (STILL ? 0 : 1.4 * Math.sin(t * 0.9 + i) * Math.sin(e * 3.14)), D - 0.9 - r * 0.5)), 2.1 * z * v, i % 6 === 4 ? 3 : 2); }
    }
    /* its two doors stand open. Inside the one is the plan of everything that is connected here, as far as anybody knows */
    if (!ph) [[F.x0 - 5, -1], [A1.x1 + 5, 1]].forEach(([x, v]) => {
      const y0 = v < 0 ? F.y0 : A1.y0, h = (F.y1 - y0) * u, w = 118 * u, f = on(g, E.at(x, (y0 + F.y1) / 2, D - 0.2), RY(-v * 1.02)), P = (a, c, k) => f.P(v * w * a, h * (0.5 - c), k); f.box(v * w / 2, 0, 0, w, h, 0.24, 0, null, 0.52).box(v * w / 2, 0, 0.16, w * 0.88, h * 0.96, 0.12, 23, null, 0.33).box(v * w * 0.94, 0, 0.3, 3 * u, h * 0.98, 0.4, 0, null, 0.4).box(v * w * 0.86, h * 0.02, 0.5, 9 * u, 40 * u, 0.4, 1, null, 0.4); for (let i = 0; i < 3; i++) { const yy = h * (0.42 - i * 0.42); g.pipe(f.P(0, yy - 12 * u, 0), f.P(0, yy + 12 * u, 0), 5 * u, 1, 0.4); }
      if (v < 0) { f.box(-w * 0.48, h * 0.21, 0.24, w * 0.66, h * 0.4, 0.04, 9, null, 0.71); for (let i = 0; i < 11; i++) { const r = U.hash(i, 21), y = 0.12 + 0.034 * i, x0 = 0.2 + 0.1 * Math.floor(r * 3), x1 = 0.48 + 0.1 * Math.floor(U.hash(i, 22) * 4); g.pipe(P(x0, y, 0.3), P(x1, y, 0.3), 0.8 * u, i === 4 ? 8 : 29); if (i) g.pipe(P(x1, y, 0.3), P(x1, y - 0.034 * (1 + Math.floor(U.hash(i, 23) * 2)), 0.3), 0.8 * u, i === 4 ? 8 : 29); if (r > 0.4) f.box(-w * x0, h * (0.5 - y), 0.3, 6 * u, 6 * u, 0.05, 29); } }
      else for (let i = 0; i < 5; i++) { f.box(w * 0.44, h * (0.36 - i * 0.17), 0.36, w * 0.5, 16 * u, 0.4, 1, null, 0.3); for (let j = 0; j < 7; j++) f.cyl(w * (0.24 + j * 0.067), h * (0.36 - i * 0.17), 0.6, 2.6 * u, 0.2, 0, RX(Math.PI / 2)); }
      const n = arcs(18, (e) => P(v < 0 ? 0.28 + 0.3 * e + 0.1 * Math.sin(e * 9) : 0.5 + 0.24 * Math.sin(e * 6 + 1), v < 0 ? 0.52 + e * 0.46 : 0.04 + e * 0.95, 0.5 + 0.2 * Math.sin(e * 9))); cable(g, n, 3 * u, 2); cable(g, n.map((c, i) => add3(c, [0.12 * Math.sin(i), 0.06, 0.1])), 2 * u, 3); if (v < 0) cable(g, n.map((c, i) => add3(c, [-0.2 - 0.1 * Math.cos(i), 0.02 * i, 0.06])), 1.6 * u, 2);
    });
    /* somebody walks about up there, only not before anything that is written. Where that leaves no room, the corner of the amplifier will do */
    if (!ph) { const w = Math.floor((STILL ? 0.3 : t * 0.05) * 9) / 9, f = U.hash(Math.floor(t * 0.8), 6), lo = Math.max(lerp(F.x0, F.x1, 0.46), endOf('.m-stats') + 36), hi = F.x1 - 64, walk = hi - lo > 60, x = walk ? lerp(lo, hi, 0.5 + 0.5 * Math.sin(w * 2.1) * Math.cos(w * 0.7)) : A1.x0 + 15; bird(g, E.at(x, walk ? F.y0 - 9 : A1.y0 - 8, D - 3), [walk && Math.cos(w * 2.1) <= 0 ? -1 : 1, 0, 0.35], 0.4, true, 0, (f - 0.5) * 2.4); }
    /* ---- the amplifier ---- */
    sl(A1.x0, A1.y0, A1.x1, A1.y1, 0.3, 5, 35, 0.77); sl(A1.x0 - 5 * z, A1.y0 - 8 * z, A1.x1 + 5 * z, A1.y0, 0.7, 6, 0, 0.31); sl(A1.x0 + 6, A1.y1, A1.x1 - 6, A1.y1 + 14 * z, -0.4, 4, 1, 0.3); [[A1.x0 + 10 * z, A1.y0 + 10 * z], [A1.x1 - 10 * z, A1.y0 + 10 * z], [A1.x0 + 10 * z, A1.y1 - 10 * z], [A1.x1 - 10 * z, A1.y1 - 10 * z]].forEach((v) => screw(...v));
    { const n = Q.now, e = ph ? 5 : 8; sl(n.x0 - e, n.y0 - e, n.x1 + e, n.y1 + e, 0.38, 0.12, 0, 0.44); sl(n.x0 - 2, n.y0 - 2, n.x1 + 2, n.y1 + 2, 0.44, 0.12, 29); }
    /* on a narrow page the leads with the sleeve in them are strung in a window of it */
    if (ph && Q.cover) { const c = Q.cover, v = E.at((c.x0 + c.x1) / 2, (c.y0 + c.y1) / 2, D - 0.5); sl(c.x0 - 9, c.y0 - 9, c.x1 + 9, c.y1 + 9, 0.38, 0.12, 0, 0.44); g.put('glass', ...v, (c.x1 - c.x0 + 10) * E.u(D - 0.5), (c.y1 - c.y0 + 10) * E.u(D - 0.5), 0.3, 7, null, 0.4); for (let i = 0; i < 9; i++) { const x = lerp(c.x0 + 4, c.x1 - 4, i / 8); sl(x - 3, c.y1 - 1, x + 3, c.y1 + 7, 0.9, 0.3, i === 5 ? 3 : 0, 0.3 + i * 0.05); g.put('pin', ...E.at(x, c.y0 + 1, D - 1), 9 * u, 13 * u, 9 * u, 6, RX(Math.PI), 0.4); } }
    /* a needle that shows how loud it is */
    needle += ((on1 ? 0.16 + loud * 0.8 : 0) - needle) * 0.6; if (!ph && Q.ctl) {
      const x0 = Q.deck.x1 - 142, x1 = Q.deck.x1, y0 = Q.ctl.y0 + 1, y1 = Q.ctl.y1 + 9, cx = (x0 + x1) / 2, cy = y1 + 16, a = lerp(-0.92, 0.92, clamp(needle)), P = (r, v, k) => E.at(cx + Math.sin(v) * r, cy - Math.cos(v) * r, D - k); sl(x0 - 5, y0 - 5, x1 + 5, y1 + 5, 0.4, 0.12, 0, 0.44); sl(x0, y0, x1, y1, 0.46, 0.12, 36);
      for (let i = 0; i <= 12; i++) { const v = lerp(-0.95, 0.95, i / 12), b1 = i > 8; g.pipe(P(54, v, 0.6), P(i % 4 ? 59 : 64, v, 0.6), (b1 ? 1.5 : 0.9) * u, b1 ? 8 : 29); } g.pipe(P(20, a, 0.7), P(58, a, 0.7), 1.1 * u, 29); sl(x0, y1 - 13, x1, y1, 0.8, 0.1, 29);
    }
    /* fins, to let its heat out */
    if (!ph) { const y0 = A1.y1 - 25, n = Math.floor((A1.x1 - A1.x0 - 60) / 12); for (let i = 0; i < n; i++) sl(A1.x0 + 32 + i * 12, y0, A1.x0 + 36 + i * 12, y0 + 16, 0.36, 0.1, on1 ? 24 : 29); }
    /* ---- the leads over it: what they hang from, and what they go into ---- */
    if (!ph && Q.cover) {
      const x0 = Q.cover.x0 - 40, x1 = Q.cover.x1 + 40, y = 9, n = 15, d = D + 0.6, v = E.u(d); g.pipe(E.at(x0 - 16, y - 4, d), E.at(x1 + 80, y - 7, d), 6 * v, 1).pipe(E.at(x0 - 16, y - 4, d), E.at(x0 - 6, y - 4, d), 8.4 * v, 0);
      for (let i = 0; i < n; i++) g.put('pin', ...E.at(lerp(x0, x1, (i + 0.5) / n), y + 12, d - 0.2), 21 * v, 27 * v, 21 * v, 6, RX(Math.PI), 0.4); for (let i = 0; i < 16; i++) { const x = lerp(x0 + 30, x1 - 30, i / 15); sl(x - 5, A1.y0 - 22, x + 5, A1.y0 - 6, 0.6, 0.5, i % 5 === 2 ? 3 : 0, 0.2 + i * 0.04); }
    }
    /* ---- the lead that is in use ---- */
    const P0 = Loud.player(), cur = P0 && P0.current; if (cur) {
      const y = Q.on === null ? Q.pane.y1 - 6 : clamp(Q.on, Q.pane.y0 + 8, Q.pane.y1 - 6), x = Q.pane.x1 - (ph ? 2 : 1), tr = (e) => (on1 && !STILL ? loud * 5 * Math.sin(t * 61 + e * 17) * Math.sin(e * 3.14) : 0), to = ph ? [A1.x1 - 16, A1.y1 - 10] : [A1.x0 + 11, Math.max(A1.y0 + 170, Math.min(A1.y1 - 60, 640))];
      const l = ph ? [[x, y, D - 0.6], [x + 9, y - 26, D - 1.4], [x + 13, (y + to[1]) / 2, D - 1.5], [to[0] + 6, to[1] + 30, D - 1.4], [to[0], to[1], D - 0.9]] : [[x, y, D - 0.8], [x + 12, y + 3, D - 1.5], [x + 22, y + 44, D - 2], [lerp(x, to[0], 0.6), Math.max(y, to[1]) + 82, D - 2.2], [to[0] - 7, to[1] + 38, D - 1.8], [to[0], to[1], D - 0.9]], q = curve(l, 9).map(([a, c, d], i, m) => E.at(a + tr(i / m.length), c, d)); cable(g, q, (ph ? 2.6 : 3.8) * u, on1 ? 8 : 3);
      [[x + 2, y], to].forEach(([a, c], i) => { if (!i) return; const v = E.at(a, c, D - 0.5); g.cyl(v[0], v[1], v[2], 8.4 * z * u, 0.5, 0, RX(Math.PI / 2), 0.4).cyl(v[0], v[1], v[2] + 0.4, 6.2 * z * u, 0.9, 1, RX(Math.PI / 2), 0.4); });
    }
    if (Q.top !== seen[2]) { seen[3] = t; seen[2] = Q.top; } sky.busy = !STILL && (on1 || t - (seen[3] || -9) < 0.4);
  };
}
