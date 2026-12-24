/* ---------- the sound of the well ----------
   A drop falls, and the well says how large it is: first the drop, then the two walls throwing it to one another, each time a little duller, then nothing, and seconds later, when one has stopped waiting,
   the bottom gives it back. Every time in here is a length of the picture (sets.js) divided by the 343 metres that sound goes in a second, so that whoever stays can tell with closed eyes how deep they are.
   And somebody is down there and sings: one line, that the well sings after him.
   Where the numbers of the real things are from, and the notes of the line: SOURCES.md */
const SOUND = (K) => {
  const { lerp, clamp } = K, { PI, sin, cos, exp, pow, floor, sqrt } = Math, TAU = 2 * PI, AIR = 343, DEEP = 940;

  /* ---------- small things ---------- */
  const sheet = (secs, sr) => new Float32Array(floor(secs * sr)), dull = (x, sr, k) => { const f = 1 - exp(-TAU * k / sr); let y = 0; for (let i = 0; i < x.length; i++) x[i] = y += (x[i] - y) * f; return x; };
  /* What they are made of, written into D from t seconds on */
  const hand = (D, sr, r) => {
    const h = {
      /* noise from b to e hertz that dies away with l seconds */
      puff(t, l, b, e, a) { let x = 0, z = 0, y = 0, u = 0; const k = 1 - exp(-TAU * e / sr), q = 1 - exp(-TAU * b / sr), s = floor(t * sr), n = Math.min(D.length, floor(s + sr * l * 7)); for (let i = s; i < n; i++) { x += ((r() * 2 - 1) - x) * k; z += (x - z) * k; y += (z - y) * q; u += (z - y - u) * q; D[i] += (z - y - u) * a * exp((s - i) / sr / l) * Math.min(1, (i - s) / sr / 0.0006); } },
      /* a bubble of the note f: its radius is 3.26 / f, and from that how fast it dies, and how it climbs meanwhile (up). It is torn off, not blown: it begins at once */
      bubble(t, f, a, up) { const R = 3.26 / f, d = 0.13 / R + 0.0072 * pow(R, -1.5), s = floor(t * sr), n = Math.min(D.length, floor(s + sr * 7.5 / d)); let p = 0; for (let i = s, t = 0; i < n; i++, t += 1 / sr) { p += TAU * f * (1 + up * d * t) / sr; D[i] += a * (1 - exp(-t * f * 7)) * exp(-d * t) * cos(p); } },
      add(x, t, a) { const s = floor(t * sr); for (let j = 0; j < x.length && s + j < D.length; j++) D[s + j] += x[j] * a; },
      /* what many equal edges give back of something short: an echo from each, and because each is a little further than the last had been, a note that sinks. way(i): how much later the i-th comes */
      edges(x, n, way, a) { for (let i = 0; i < n; i++) h.add(x, way(i), a / (1.6 + i) * (i % 3 ? 1 : 0.7)); },
      /* a drop on wet stone: a flat little blow, and what it throws comes down round it */
      splat(f) { h.puff(0, 0.0026, f * 0.4, f * 1.5, 1.6); h.puff(0.0008, 0.008, 160, 620, 1.1); h.bubble(0.004, f * 0.9, 0.16, 0.04); for (let i = 0, t = 0.05; i < 6; i++) { t += 0.012 + 0.05 * r(); h.puff(t, 0.0014, f * 0.6, f * 1.8, 0.2 * r() * exp(-t * 4)); if (r() < 0.4) h.bubble(t, f * (1.2 + r()), 0.05 * r(), 0.1); } },
      /* a stone, into water: the slap, then the hole behind it closes, and that is the low note (f, a: how much of it), which climbs as what is left of it comes up; then smaller ones, and what was thrown up comes down again */
      plunge(f, a) {
        h.puff(0, 0.004, 220, 2600, 1.2); h.puff(0, 0.026, 110, 700, 1.5); h.bubble(0.15, f, a, 0.09); h.bubble(0.17, f * 1.37, 0.5 * a, 0.12); h.puff(0.15, 0.04, 160, 1300, 1); for (let i = 0, t = 0.2; i < 9; i++) { t += 0.02 + 0.07 * r(); h.bubble(t, f * (1.7 + 3.4 * r()), 0.34 * r() * exp(-t * 1.6), 0.12); }
        for (let i = 0; i < 26; i++) { const t = 0.3 + 0.8 * r(); h.puff(t, 0.002, 700, 3800, 0.24 * r() * exp(-t * 2)); if (r() < 0.4) h.bubble(t, 900 + 1500 * r(), 0.07 * r(), 0.1); }
      },
      /* a block that is set down on another: damped at once, so that one hears the blow, a few of its own notes, and that it was not quite level */
      block(t, f, a, l) { for (let k = 0; k < 2; k++) { h.puff(t, 0.0024, f * 0.9, f * 6, 1.5 * a); h.puff(t, 0.012, f * 0.3, f * 1.4, 0.9 * a); [1, 1.73, 2.61, 3.87, 5.3].forEach((q, i) => K.ring(D, sr, f * q * (0.97 + 0.06 * r()), a * [0.5, 0.42, 0.3, 0.2, 0.1][i] * (0.6 + 0.8 * r()), l / sqrt(q), 0, floor(t * sr))); t += 0.022 + 0.05 * r(); a *= 0.2 + 0.3 * r(); } },
      /* stone that is pushed over stone: hundreds of small blows, and more of them the faster it goes */
      grind(t, secs, a) { for (let u = 0; u < secs;) { const v = pow(sin(PI * clamp(u / secs)), 0.6); h.puff(t + u, 0.002 + 0.007 * r(), 90, 380 + 700 * r(), a * v * pow(r(), 2.4)); if (r() < 0.12) K.ring(D, sr, 70 + 130 * r(), a * v * 0.16 * r(), 0.16, 0, floor((t + u) * sr)); u += (0.004 + 0.014 * r()) / (0.25 + v); } },
    }; return h;
  };
  const make = (secs, f, o) => K.draw(secs, (d, sr, r) => f(hand(d[0], sr, r), r, sr), o);
  /* A drop on water. The blow itself is hardly heard. A twentieth of a second later the hole it has made closes over a bubble or two, with a snap, and they ring: that is the note. Then the last of it
     comes up (a small one, climbing), and half of them throw up a second drop that falls back */
  const drop = (f) => make(0.8, (h, r) => {
    const t = 0.034 + 0.024 * r(), fall = (t, f, a) => { h.puff(t, 0.0006, 700, 9000, 1.3 * a); h.puff(t, 0.011, f * 0.5, f * 1.7, 0.34 * a); for (let i = 0; i < 4; i++) h.bubble(t + (i ? 0.011 * r() : 0), f * (i ? 0.9 + 0.24 * r() : 1), a * (i ? 0.15 + 0.4 * r() : 1), 0.02 + 0.04 * r()); h.bubble(t + 0.05 + 0.05 * r(), f * (1.25 + 0.5 * r()), a * (0.06 + 0.12 * r()), 0.24); };
    h.puff(0, 0.0012, 1500, 7000, 0.12); fall(t, f, 1); if (r() < 0.45) fall(t + 0.12 + 0.1 * r(), f * (1.6 + 0.9 * r()), 0.25 + 0.3 * r()); for (let i = 0; i < 5; i++) h.puff(t + 0.05 + 0.4 * r(), 0.0009, 1800, 7000, 0.12 * r());
  });

  /* ---------- the stone ---------- */
  /* (what is done to every sample stands outside of the generators: inside of them the browser runs it at a thirtieth of the speed) */
  const thick = (m, v, c) => { for (let j = c; j < c + 3; j++) { const b = m.A[j], q = m.Q[j], w = b[q], u = v + 0.62 * w; b[q] = u; m.Q[j] = q + 1 === b.length ? 0 : q + 1; v = w - 0.62 * u; } return v; };
  const ways = (m, x, p, q, from, to) => {
    const { L, B, G, k, Y, P } = m; for (let i = from; i < to; i++) {
      const v = i < x.length ? x[i] : 0, l = thick(m, v, 0), z = thick(m, v, 3); let s = 0, a = 0, b = 0;
      for (let j = 0; j < 8; j++) { const y = Y[j] += (B[j][P[j]] * G[j] - Y[j]) * k; s += y; if (j & 1) b += j & 2 ? -y : y; else a += j & 2 ? -y : y; }
      s *= -0.25; for (let j = 0; j < 8; j++) { B[j][P[j]] = Y[j] + s + (j & 1 ? z : l); if (++P[j] === L[j]) P[j] = 0; } p[i] += a; q[i] += b;
    }
  };
  const even = (a, b) => { let p = 1e-12, q = 1e-12; for (let i = 0; i < a.length; i++) { p += a[i] * a[i]; q += b[i] * b[i]; } p = sqrt(p / q); for (let i = 0; i < b.length; i++) b[i] *= p; };
  /* What the stone gives back of x: eight ways that hear one another through a mirror that loses nothing (Householder's), four of them to each ear. t: seconds until it is silent,
     tone: what the walls still give back, in hertz, size: 1 is about sixty metres. Written into d, which is never told where x itself is */
  function* stone(x, d, sr, o) {
    const N = 8, L = [0.0973, 0.1249, 0.1517, 0.1813, 0.2207, 0.2659, 0.3191, 0.3769].map((v) => Math.round(v * o.size * sr)), m = { L: Int32Array.from(L), B: L.map((n) => new Float32Array(n)), G: Float64Array.from(L, (n) => pow(10, -3 * n / sr / o.t)), k: 1 - exp(-TAU * o.tone / sr), Y: new Float64Array(N), P: new Int32Array(N), Q: new Int32Array(6),
      A: [0.0113, 0.0191, 0.0277, 0.0149, 0.0223, 0.0331].map((v) => new Float32Array(Math.round(v * o.size * sr) + 1)) };
    for (let i = 0; i < d[0].length; i += 512) { ways(m, x, d[0], d[1], i, Math.min(i + 512, d[0].length)); if ((i & 8191) === 0) yield; }
    if (o.soft) for (const D of d) dull(dull(D, sr, o.soft), sr, o.soft); if (d[0] !== d[1]) even(d[0], d[1]);
  }
  /* a few samples of water that rises in something: small blows, what is left of the air in there (three of its notes, further apart and higher the less there is, k), and what is over one in the end */
  const rise = (D, y, sr, r, from, to) => {
    const t = from / sr, k = clamp(t / 1.35), C = [1, 3, 5].map((n) => { const f = 110 / (1.12 - k) * n, R = exp(-PI * (14 + f * 0.1) / sr); return [1 - R, 2 * R * cos(TAU * f / sr), R * R]; }), a = 1.3 * clamp(t / 0.5) * (1 - k * k * k), b = 0.06 * exp(-t / 1.1) * clamp(t * 1.4 - 0.7);
    for (let i = from; i < to; i++) { const w = (r() * 2 - 1) * (r() < 110 / sr ? 9 * pow(r(), 2) : 0.05); let v = 0; for (let j = 0; j < 3; j++) { const [g, p, q] = C[j], n = (w - y[7]) * g + p * y[2 * j] - q * y[2 * j + 1]; y[2 * j + 1] = y[2 * j]; y[2 * j] = n; v += n / (1 + j / 2); } y[7] = y[6]; y[6] = w; y[8] += ((r() * 2 - 1) - y[8]) * 0.05; y[9] += (y[8] - y[9]) * 0.02; D[i] += v * a + (y[8] - y[9]) * b; }
  };
  /* a stair that is laid, tread after tread, downwards: each one duller, softer and sooner after the last, as they stand closer together the further down one looks; and all that lie already throw the next one back */
  const stair = (n, secs) => K.draw(secs + 1.6, function* (d, sr, r) {
    for (let i = 0; i < n; i++) {
      const k = i / (n - 1), t = 0.03 + secs * (1.5 * k - 0.5 * k * k) + 0.02 * r(), x = sheet(0.34, sr), y = sheet(0.9, sr), h = hand(x, sr, r), q = hand(y, sr, r), p = lerp(-0.45, 0.5, k) + 0.2 * (r() - 0.5), a = lerp(1, 0.16, pow(k, 0.6)) * (0.75 + 0.4 * r());
      if (r() < 0.35) h.grind(0, 0.05, 0.5); h.block(0.03, lerp(230, 165, k) * (0.88 + 0.24 * r()), 1, 0.13); q.add(dull(x, sr, lerp(4600, 800, pow(k, 0.7))), 0, 1); q.edges(dull(x, sr, 1500), Math.min(40, 4 + 3 * i), (j) => 0.03 + j * 0.0062 + j * j * 0.00002, 0.8); [1 - p, 1 + p].forEach((g, c) => hand(d[c], sr).add(y, t, a * g)); yield;
    }
  }, { ch: 2, rate: 20000 });
  const lid = (on) => make(2.6, (h) => { if (!on) h.puff(0.01, 0.03, 70, 400, 1.6); h.grind(on ? 0 : 0.08, on ? 1.45 : 1.7, 2.4); if (on) { h.block(1.5, 74, 1, 0.4); h.puff(1.5, 0.04, 60, 420, 1.4); } }, { rate: 16000 });

  /* ---------- the line ---------- */
  /* How the offertory De profundis begins (second mode), a vowel to each syllable. Its lengths are not the singer's own: he waits, and holds what he holds, so that the well, which says everything again
     LATE beats after him, is a fourth or a fifth away from him or on his note (they were worked out beforehand). At the mouth a beat is three quarters of a second, and so the well needs as long as it really would, five and a half */
  const LATE = 7.31, HZ = K.tune({ a: 440, by: 'pythagorean' }), LINE = [
    'a2:.95=e c3:.51=o d3:.43=u f3:.95 d3:.42 f3:.52 f3:.52 f3:.49 d3:1.41=i c3:.95 d3:1.12 r:.85 c3:.78=a c3:2.23=a d3:.89 e3:.35 f3:1.85 d3:.63 f3:1.77=i e3:.42 f3:.42=a e3:.35 f3:.6 d3:.45 d3:.47=e e3:.35 c3:.82 b2:.34 c3:.72 d3:.57 c3:.8 d3:1.01',
    'd3:.66=o d3:.64=i e3:.38 d3:2.69 d3:1.65=e r:.9 f3:.53=o g3:1.17 e3:.38 f3:.52 d3:1.18 c3:.5=i d3:1.2 d3:1.11=e d3:2.8 f3:.52=e a3:1.2 g3:1.2 f3:1.2=a g3:1.18 e3:.43 f3:1.2=u d3:2.9=i'].map(K.line);
  /* hz: how far from its written pitch somebody really sings it (one bake played slower would be a tape that is slowed, and not a low voice), pace: how many beats in a second. He sets each note anew:
     a syllable with an n, the same note again with a push, another note of the same syllable with hardly anything */
  const psalm = (q, o) => K.draw(q.beats / o.pace + o.t + 1, function* (d, sr, r, get) {
    const x = new Float32Array(d[0].length), line = []; let v = 'e', end = 0;
    q.notes.forEach((n, i) => {
      const h = HZ(n.n) * o.hz, a = n.at / o.pace, l = n.dur / o.pace, m = q.notes[i - 1], top = 0.72 + 0.28 * sin(PI * Math.min(1, (n.at + 1) / q.beats)); if (a > end + 0.1) line.push([end, h, v, 0]); else if (i) line.push([a - (n.w ? 0.09 : 0.06), HZ(m.n) * o.hz, n.w ? 'n' : v, (n.w ? 0.3 : m.n === n.n ? 0.25 : 0.7) * top]);
      if (n.w) v = n.w; line.push([a, h, v, top * (l < 0.6 ? 0.85 : 1)]); end = a + l; if (l > 1.8) line.push([end - 0.6, h, v, top * 0.7]);
    }); line.push([end - 0.12, line[line.length - 1][1], v, 0]);
    yield* K.sung({ secs: q.beats / o.pace + 0.3, line, rate: sr, breath: 0.2, vib: [5, 12], rough: 0.35, glide: 0.085, open: 0.64, tilt: 2200 }).draw([x], sr, r, get); yield; yield* stone(x, d, sr, { size: 0.8, t: o.t, tone: 2600, soft: o.soft });
  }, { ch: 2, rate: o.rate }), HIGH = { hz: 1.1, pace: 1.1, t: 3, soft: 3800, rate: 12000 }, LOW = { hz: 0.7725, pace: 0.82, t: 3.4, soft: 3800, rate: 10000 };

  /* ---------- where one is ---------- */
  /* d how deep, in metres; step: of the scale, that the singer has come down to there, an octave from the mouth to the water; wall: seconds from one wall to the other and back, and back: how much each
     gives back; room: the rest of the stone, how long it goes on and up to which pitch; roll: how the plumb line leans in the picture */
  const at = (d, step, wall, back, size, t, tone, roll) => ({ d, step, wall, back, roll, room: { size, t, tone, near: 0.55, low: 60, gain: sqrt(t) } }), PLACE = {
    home: at(0, 1, 0.2, 0.42, 15, 1.8, 2400, 0.3), book: at(120, 8 / 9, 0.54, 0.5, 26, 3.4, 2100, 0.06), archive: at(250, 27 / 32, 0.222, 0.5, 18, 2.2, 1800, -0.09), wall: at(390, 3 / 4, 0.54, 0.4, 30, 3.8, 1800, -0.035),
    forum: at(520, 2 / 3, 0.33, 0.55, 34, 5, 1600, -0.05), music: at(660, 16 / 27, 0.4, 0.5, 36, 5.8, 1350, 0.08), descent: at(800, 9 / 16, 0.175, 0.6, 27, 7, 1150, 0.2), gate: at(880, 1 / 2, 0.175, 0.12, 12, 0.7, 900, 0),
  };
  /* where the singer is in his line, and when he began; where the pipes are in it; and when the hand last moved: the screens come and go, these stay */
  const song = { i: 0, at: -1e9 }, organ = { i: 0 }, moved = { at: 0 };
  /* how long after something was let go at the depth d it is heard in the water */
  const lands = (d) => sqrt((DEEP - d) / 4.905) + (DEEP - d) / AIR;

  /* What every screen stands in. near: what is close to one goes in there, and is heard as it is, then from wall to wall (each time from the other side, and duller), then from all the stone, and in a well that is most of it;
     far: only the last two, and of those nobody can say where they come from. The ear is the world's own, one for all screens, so that it can be shut (see passage). hush: until when nothing falls (see door) */
  const stand = function* (s, name) {
    const p = PLACE[name], far = s.low(p.room.tone * 1.8), me = { p, hush: 0, near: s.gain(1), far }, g = p.back + 0.1; far.channelCount = 1; far.channelCountMode = 'explicit'; s.out.disconnect(); s.out.connect(s.always.ear); me.near.connect(s.out); me.near.connect(far);
    yield; far.connect(s.room(p.room, s.out)); yield; const [a, b] = [0, 1].map(() => s.delay(p.wall / 2, 0.3)), l = s.low(p.room.tone * 1.8); far.connect(s.gain(p.back)).connect(a); a.connect(l); l.connect(s.pan(-0.6)).connect(s.out); l.connect(s.gain(g)).connect(b); b.connect(s.pan(0.6)).connect(s.out); b.connect(s.gain(g)).connect(a); return me;
  };
  /* Something small is heard where it is, and then from the bottom, as long after as the way there and back is; by night there is a lid, and it comes from the top as well. (By day the mouth is open, and what goes
     out of it does not come back.) What has a pitch is asked for by it (f), so that what comes back is the same drop; and a low drop rings longer, so it has to be softer to be as loud */
  const say = (s, me, name, o) => {
    const d = me.p.d, gain = 0.92 * o.gain * (/op$/.test(name) ? pow(o.f / 1000, 0.85) : 1), back = (way, g) => s.shot(name, { f: o.f, at: o.at + 2 * way / AIR, gain: gain * g, low: 1150, to: me.far }); s.shot(name, { ...o, gain, to: o.far ? me.far : me.near }); if (!o.mute) { back(DEEP - d, 0.34); if (s.dark && d > 60) back(d, 0.26); }
  };
  /* now and then, but not while one listens for something */
  const falls = (s, me, mean, fn, o) => s.every(mean, (t, i) => (t < me.hush ? me.hush - t + s.rnd(0.5, 4) : fn(t, i)), o);
  /* The air: wide, and hardly there. The column of it is shut by the water and open to the sky, and its notes are far below hearing: the lowest takes eleven seconds, the next ones a third and a fifth of that. They are
     how it breathes, each as much as it is felt at that depth. By night the column is shut at both ends, and has the even ones instead. (The browser needs some milliseconds to make a wave of so many partials: so
     each of the two is made in a piece of its own) */
  const air = function* (s, me, name, v, low, rate, to) {
    const g = s.gain(v, to || s.out), f = s.low(low), d = me.p.d / DEEP * PI / 2; s.loop(name, { rate: rate || 1 }).connect(f).connect(g); s.sway(f.frequency, low * 0.25, 0.05);
    const q = []; for (const k of [0, 1]) { yield; q.push(s.wave(g.gain, 0, AIR / 4 / DEEP, [1, 2, 3, 4, 5, 6].map((n) => (n % 2 === k ? 0 : Math.abs(k ? cos(n * d) : sin(n * d)) / Math.ceil(n / 2))))); } s.night((k, secs) => q.forEach((w, i) => s.to(w, i === k ? v * 0.3 : 0, secs)));
  };
  /* How wet it is. Twice the same, at two paces, so that it does not come round; and a little more of it by night, when the walls are colder than the air */
  const wet = (s, v, low, rate) => { const g = s.gain(v, s.out), f = s.low(low); f.connect(g); [1, 0.77].forEach((k, i) => s.loop('seep', { rate: k * (rate || 1) }).connect(s.pan(i ? 0.55 : -0.55)).connect(f)); s.night((n, secs) => s.to(g.gain, v * (n ? 1.22 : 1), secs)); return { gain: g.gain, full: () => v * (s.dark ? 1.22 : 1) }; };
  /* The singer. One never hears him, only stone that has been sung at; and then the same again, from the well. He begins his line anew on another screen, a step lower and slower; between two lines there are minutes */
  const sing = (s, me, v, low) => s.every(0, (t) => {
    if (t < me.hush) return me.hush - t + 6; const deep = me.p.d > 450, who = deep ? LOW : HIGH, k = me.p.step * 4 / 3 / who.hz, n = (deep ? 'low' : 'sung') + (song.i % 2), late = LATE / who.pace / k; if (!s.shot(n, { at: t, rate: k, gain: v, low })) return 3;
    s.shot(n, { at: t + late, rate: k, gain: v * 0.56, low: low * 0.72 }); song.at = t; song.i++; return s.rnd(120, 230) + 3.6 * late;
  }, { first: Math.max(s.rnd(16, 26), song.at + 75 - s.now) });
  /* The plumb line runs through the middle of every screen, rubbed with chalk. A hand that crosses it touches it; and the touch goes all the way down the cord (some 140 metres in a second), where a drop falls off the weight.
     And by night, if the hand has not moved for as long as it takes, somebody leans over the rim (theme.js), and a little grit comes down */
  const cord = (s, me) => {
    let side = 0, free = 0, seen = 0; const a = me.p.roll, w = DEEP - me.p.d; s.pointer(({ x, y, v }, t) => {
      moved.at = t; const now = (x - 0.5) * innerWidth * cos(a) + (y - 0.5) * innerHeight * sin(a) > 0 ? 1 : -1; if (side && now !== side && v > 0.02 && t > free) { free = t + 1.6; s.shot('rub', { at: t, gain: clamp(0.02 + 0.04 * v, 0, 0.06), rate: s.rnd(0.85, 1.15), pan: (x - 0.5) * 0.8, low: 1800, to: me.near }); s.shot('drop', { at: t + w / 140 + w / AIR, f: 700, gain: 0.022, low: 900, to: me.far }); } side = now;
    });
    s.every(5, (t) => { if (!s.dark || t < me.hush || t - Math.max(moved.at, s.t0) < 28 || seen > moved.at) return; seen = t; s.shot('grit', { at: t, gain: 0.05, low: 2600, pan: s.rnd(-0.4, 0.4), to: me.near }); s.shot('drop', { at: t + 1 + lands(me.p.d), f: 1500, gain: 0.022, low: 1000, to: me.far }); }, { even: 0.3 });
  };

  return {
    bakes: {
      drop: K.at([640, 655, 760, 780, 860, 930, 1090, 1110, 1240, 1420, 1580], drop),
      /* the air of the well: noise that has been through its stone, so that it has the well's own notes in it and not a machine's. Nothing below a hundred hertz: rumble is what caves have in films */
      air: K.draw(12.7, function* (d, sr, r) { const n = d[0].length, w = 5 * sr, x = new Float32Array(n + w), q = [new Float32Array(n + w), new Float32Array(n + w)]; let y = 0, z = 0; for (let i = 0; i < x.length; i++) { const v = r() * 2 - 1; y += (v - y) * 0.21; z += (v - z) * 0.75; x[i] = y + 0.3 * z; } yield* stone(x, q, sr, { size: 1.3, t: 4, tone: 3000 }); d.forEach((D, k) => { const Q = q[k]; let a = 0, b = 0; for (let i = 0; i < Q.length; i++) { a += (Q[i] - a) * 0.11; b += (Q[i] - a - b) * 0.11; if (i >= w) D[i - w] = Q[i] - a - b; } }); }, { ch: 2, rate: 8000, loop: true }),
      /* what is between the drops is other drops. It seeps everywhere, and all of it ends below: five in a second, most of them so small that one only hears that it is wet */
      seep: K.draw(31, function* (d, sr, r) { const n = d[0].length, w = sr, x = new Float32Array(n + w), y = new Float32Array(n + w), h = hand(x, sr, r); for (let t = 0; t < (n + w) / sr - 0.2; t -= Math.log(1 - r()) / 5.5) { const a = Math.min(0.6, pow(r(), 2.6)), f = 900 * pow(2, 2 * r()); h.bubble(t, f, a, 0.12 * r()); if (r() < 0.4) h.puff(t, 0.003, f * 0.6, f * 1.6, 0.5 * a); } yield* stone(x, [y, y], sr, { size: 0.8, t: 1, tone: 4800 }); d[0].set(y.subarray(w)); }, { rate: 10000, loop: true }),
      tick: K.at([1250, 1280, 1400, 1500, 1540, 1700, 1900, 2200], (f) => make(0.4, (h) => h.splat(f))),
      plop: K.at([300, 310, 355, 410, 420, 460, 520], drop),
      pop: K.some(2, () => make(0.12, (h, r) => { for (let i = 0, t = 0.002; i < 3; i++) { h.puff(t, 0.0011, 260, 1500, 1 - 0.3 * i); h.puff(t, 0.006, 60, 260, 0.8 - 0.3 * i); t += 0.012 + 0.03 * r(); } })),
      sung0: psalm(LINE[0], HIGH),
      /* the drop that goes down the stair: the treads, a metre and more each, throw every one of its blows back, one after the other */
      step: K.at([1300, 1330, 1500, 1520, 1700, 1720], (f) => make(0.7, (h, r, sr) => { const x = sheet(0.05, sr); hand(x, sr, r).splat(f); h.add(x, 0, 1); h.edges(dull(x, sr, 5000), 42, (i) => 0.012 + i * 0.00583 + i * i * 0.000013, 0.5); })),
      /* the same air in a niche: five metres deep and shut behind, as one holds a shell to the ear */
      shell: K.draw(9.1, function* (d, sr, r) { const T = Math.round(sr * 10 / AIR); for (const D of d) { const b = new Float32Array(T); let y = 0, p = 0; for (let i = -2 * sr; i < D.length; i++) { y += (b[p] - y) * 0.42; b[p] = (r() * 2 - 1) - 0.8 * y; if (++p === T) p = 0; if (i >= 0) D[i] = y; } dull(D, sr, 1500); let a = 0, c = 0; for (let i = 0; i < D.length; i++) { a += (D[i] - a) * 0.13; D[i] -= a; c += (D[i] - c) * 0.13; D[i] -= c; } yield; } }, { ch: 2, rate: 8000, loop: true }),
      /* a box that settles in its niche, and the wall of niches across from it */
      box: K.at([118, 134, 150, 176], (f) => make(1.5, (h, r, sr) => { const x = sheet(0.25, sr), q = hand(x, sr, r); if (r() < 0.6) q.grind(0, 0.07, 0.5); q.block(0.075, f, 1, 0.16); h.add(x, 0, 1); h.edges(dull(x, sr, 1500), 24, (n) => (Math.hypot(19, 4.1 * n) * 2 - 2) / AIR, 0.75); })),
      /* chalk on concrete: it sticks and slips, a hundred times in a stroke */
      stroke: K.some(6, () => make(0.5, (h, r) => { const T = 0.1 + 0.28 * r(), f = 900 + 500 * r(); h.puff(0, 0.0016, 500, 3200, 0.8); for (let t = 0.012; t < T;) { const v = pow(sin(PI * clamp(t / T)), 0.5); h.puff(t, 0.0011, f * (0.8 + 0.5 * v), f * 3.2, 0.75 * v * (0.3 + 0.7 * r())); t += (0.0022 + 0.0028 * r()) / (0.4 + v); } })),
      rub: K.some(3, () => make(0.3, (h, r) => { for (let t = 0; t < 0.16;) { h.puff(t, 0.003 + 0.004 * r(), 260, 1500, (0.3 + 0.7 * r()) * sin(PI * pow(t / 0.16, 0.6))); t += 0.0025 + 0.006 * r(); } h.puff(0, 0.012, 60, 380, 1.4); })),
      grit: K.some(2, () => make(2.6, (h, r, sr) => { for (let i = 0, t = 0.01, g = 0.34; i < 12 && t < 2.4; i++) { const x = sheet(0.06, sr), q = hand(x, sr, r); q.puff(0, 0.0014, 900, 3600 + 1400 * r(), 1.5); q.puff(0, 0.004, 300, 1200, 0.5); h.add(dull(x, sr, 5200 * pow(0.86, i)), t, pow(0.87, i) * (0.4 + 0.6 * r())); t += g * (0.6 + 0.8 * r()); g *= 0.9; } }, { rate: 24000 })),
      sung1: psalm(LINE[1], HIGH), low0: psalm(LINE[0], LOW), low1: psalm(LINE[1], LOW),

      /* ---- what happens ---- */
      laid0: stair(19, 2.3), laid1: stair(22, 2.6), lid1: lid(true), lid0: lid(false),
      /* the water comes up over it. It does not hiss, it gurgles: a hundred small blows in a second, and what is still air in there answers them, and grows shorter, so that its notes (odd ones: it is shut below) climb as in
         a jug that is filled; some bubbles; then one is under it */
      flood: K.draw(3.6, function* (d, sr, r) {
        for (const D of d) { const y = new Float64Array(10); for (let i = 0; i < D.length; i += 40) { rise(D, y, sr, r, i, Math.min(i + 40, D.length)); if (i % 8000 === 0) yield; } }
        for (let i = 0; i < 30; i++) { const t = 0.15 + 2.4 * pow(r(), 1.4), x = sheet(0.4, sr), p = r(); hand(x, sr, r).bubble(0, t < 1.3 ? 260 + 700 * r() : 130 + 260 * r(), 0.07 + 0.18 * r() * r(), 0.12); dull(x, sr, t < 1.2 ? 2400 : 420); d.forEach((D, c) => hand(D, sr).add(x, t, c ? p : 1 - p)); }
      }, { ch: 2, rate: 20000 }),
      gulp: K.some(2, (i) => make(1.4, (h) => h.plunge(134 + 34 * i, 0.8), { rate: 24000 })),
      /* the same, a long way down: only what the well makes of it */
      splash: K.draw(5.6, function* (d, sr, r) { const x = sheet(2, sr); hand(x, sr, r).plunge(112, 0.22); yield* stone(x, d, sr, { size: 1, t: 6, tone: 1800, soft: 1500 }); }, { ch: 2, rate: 12000 }),
      /* a stone is let go: a little of the edge goes with it, and then its air, which sinks as it draws away. It turns, four times in a second */
      loose: make(4, (h, r, sr) => { h.grind(0, 0.13, 0.9); h.puff(0.14, 0.003, 300, 2600, 0.9); let a = 0, b = 0, w1 = 0, w2 = 0; const x = sheet(3.8, sr); for (let i = 0; i < x.length; i++) { const t = i / sr, f = 760 * exp(-t * 0.26), R = exp(-PI * f * 0.16 / sr), w = r() * 2 - 1, v = (w - w2) * (1 - R) + 2 * R * cos(TAU * f / sr) * a - R * R * b; w2 = w1; w1 = w; b = a; a = v; x[i] = v * pow(clamp(t / 0.9), 2) * exp(-t / 0.85) * (1 + 0.4 * sin(TAU * 4.3 * t)); } h.add(x, 0.16, 2.4); }, { rate: 16000 }),
      slab: K.some(3, (i) => make(0.9, (h, r) => { const t = 0.16 + 0.12 * r(); h.grind(0, t, 1); h.block(t, 88 + 17 * i, 0.9, 0.3); for (let j = 0; j < 7; j++) h.puff(t + 0.04 + 0.4 * r(), 0.0016, 800, 4000, 0.2 * r()); }, { rate: 20000 })),
      /* a line that is snapped: the cord strikes the stone along its whole length, and leaves its chalk there */
      snap: K.draw(0.6, (d, sr, r) => { const h = hand(d[0], sr, r); h.puff(0, 0.0016, 700, 5200, 1.4); h.puff(0, 0.011, 160, 1100, 1.2); [1, 2.01, 3.03, 4.06].forEach((q, i) => K.ring(d[0], sr, 104 * q, [0.5, 0.4, 0.22, 0.12][i], 0.22 / q, 0, 0)); h.puff(0.012, 0.09, 900, 3600, 0.16); }),
      /* a wet page comes off the one it lay on: first not at all, then all at once */
      page: K.some(2, () => make(0.95, (h, r) => { for (let t = 0.02; t < 0.62;) { const v = pow(t / 0.62, 1.6); h.puff(t, 0.0014 + 0.003 * r(), 220 + 300 * v, 1300 + 1500 * v, (0.12 + 0.7 * v) * pow(r(), 1.5)); t += (0.004 + 0.022 * r()) * (1.5 - v); } h.puff(0.63, 0.024, 260, 1300, 1); h.puff(0.67, 0.06, 300, 1800, 0.3); }, { rate: 24000 })),
    },
    level: 1.33,
    always(w) { const ear = w.gain(1), hi = w.shelf(1100, 0), lo = w.shelf(220, 0); ear.connect(hi).connect(lo).connect(w.out); return { ear, hi, lo }; },
    scenes: {
      /* the mouth. The wind goes over the edge, and three and a half metres of wall stand over one's head: the only stretch of the well that is short enough to have a note. Shut below and open above it answers with its odd
         partials only, and the wind, as it rises, finds the next of them; by night, under the lid, with all of them, an octave higher. A door that is reached for: the note of its depth */
      *home(s) {
        const me = yield* stand(s, 'home'); yield; const T = 7 / AIR, q = 128 / s.sr, d = s.delay(T - q, 0.06), l = s.low(1100), g = s.gain(-0.72), wind = s.gain(1, s.out), gust = s.shape((x) => pow(clamp((x + 0.2) / 1.1), 1.5)), rag = s.gain(0.75, wind), edge = s.band(120, 7), hum = s.gain(0), sky = s.band(330, 0.8), wide = s.gain(0); let was = 1;
        s.walk(0.11).connect(gust); s.sway(rag.gain, 0.4, 0.9); s.sway(rag.gain, 0.25, 2.6); s.noise('pink').connect(d); d.connect(l); l.connect(g); g.connect(d); l.connect(edge).connect(hum).connect(rag); s.lean(gust, hum.gain, 1); s.lean(gust, edge.frequency, 260); s.sway(edge.frequency, 45, 0.6);
        s.noise('pink', true).connect(sky).connect(wide).connect(rag); s.lean(gust, wide.gain, 0.3); s.lean(gust, sky.frequency, 420); s.sway(sky.frequency, 80, 0.7); yield; yield* air(s, me, 'air', 0.042, 2000); yield; wet(s, 0.018, 1300, 0.8); yield;
        s.night((k, secs) => { s.to(g.gain, k ? 0.72 : -0.72, secs); s.to(wind.gain, k ? 0.3 : 1, secs); }); s.watch((S) => { const o = S.doors && S.doors[S.focus], k = ((o && PLACE[o.id]) || PLACE.home).step; if (k !== was) s.to(d.delayTime, T / (was = k) - q, 0.7); }, 0.2);
        falls(s, me, () => (s.dark ? 10 : 14), (t) => say(s, me, 'drop', { at: t, f: s.pick([650, 770, 930]), gain: s.rnd(0.04, 0.06) * (s.dark ? 0.7 : 1), pan: s.rnd(-0.7, 0.7), low: 3600 }), { first: 2.6, even: 0.4 });
        falls(s, me, 27, (t) => say(s, me, 'plop', { at: t, f: s.pick([410, 460, 520]), gain: s.rnd(0.045, 0.065), low: 850, far: true, mute: true }), { even: 0.5 }); sing(s, me, 0.05, 1700); cord(s, me); return me;
      },
      /* the stair. One drop goes down it, nine treads or six or four, always further off */
      *book(s) {
        const me = yield* stand(s, 'book'); yield; yield* air(s, me, 'air', 0.041, 1800); yield; wet(s, 0.03, 2600, 1.05); yield;
        falls(s, me, () => (s.dark ? 10 : 14), (t) => { const n = s.pick([9, 6, 4, 7, 3, 2]); for (let i = 0; i < n; i++) { const k = i / 9; say(s, me, 'step', { at: t, f: 1700 * (1 - 0.3 * k), gain: 0.12 * pow(0.84, i), pan: lerp(-0.6, 0.85, k), low: lerp(3800, 1300, k), mute: i > 0 }); t += s.rnd(0.37, 0.52); } }, { first: 2.4, even: 0.5 });
        falls(s, me, 41, (t) => say(s, me, 'plop', { at: t, f: 355, gain: 0.045, low: 700, far: true, mute: true })); sing(s, me, 0.055, 1600); cord(s, me); return me;
      },
      /* the niches. The driest place, and the stillest: now and then a box settles, and the wall across from it says so too, every niche a little later than the last */
      *archive(s) {
        const me = yield* stand(s, 'archive'); yield; yield* air(s, me, 'shell', 0.036, 1500); yield; yield* air(s, me, 'air', 0.03, 1700); yield;
        falls(s, me, 24, (t) => say(s, me, 'box', { at: t, f: s.pick([118, 134, 150, 176]) * s.rnd(0.9, 1.08), gain: s.rnd(0.04, 0.06), pan: s.pick([-0.8, -0.5, 0.6, 0.85]), low: 1900 }), { first: 3.2, even: 0.6 });
        falls(s, me, 6, (t) => { s.shot('tick', { at: t, rate: s.rnd(0.5, 0.8), gain: s.rnd(0.008, 0.03), pan: s.pick([-1, 1]) * s.rnd(0.5, 1), low: 1700, to: me.near }); });
        falls(s, me, () => (s.dark ? 24 : 50), (t) => say(s, me, 'drop', { at: t, f: 650, gain: 0.04, low: 900, far: true })); sing(s, me, 0.055, 1500); cord(s, me); return me;
      },
      /* the poured wall, forty-six metres off: one hard echo and hardly another. It sweats; and far along somebody writes in chalk, and stops to think */
      *wall(s) {
        const me = yield* stand(s, 'wall'); yield; yield* air(s, me, 'air', 0.037, 1700); yield; wet(s, 0.039, 2400); yield;
        falls(s, me, () => (s.dark ? 5 : 7), (t) => { const k = s.chance(0.7); say(s, me, k ? 'tick' : 'drop', { at: t, f: s.pick([1250, 1400, 1540]), gain: s.rnd(0.029, 0.042) * (k ? 1.1 : 1), pan: s.rnd(-0.6, 0.6), low: 3000 }); }, { first: 2.2, even: 0.6 });
        falls(s, me, 1.4, (t) => { s.shot('tick', { at: t, f: s.rnd(1900, 2900), gain: s.rnd(0.004, 0.018), pan: s.rnd(-1, 1), low: 3400, to: me.near }); });
        falls(s, me, 70, (t) => { let at = t, x = s.rnd(-0.2, 0.3); const line = (n) => { for (; n > 0; n--) { for (let j = s.pick([1, 2, 2, 3]); j > 0; j--) { s.shot('stroke', { at, gain: s.rnd(0.07, 0.125), rate: s.rnd(0.9, 1.15), low: 2700, pan: x, to: me.near }); at += s.rnd(0.2, 0.42); } x += 0.03; at += s.chance(0.25) ? s.rnd(0.5, 1) : s.rnd(0.06, 0.2); } }; line(s.pick([5, 6, 8])); at += s.rnd(1.8, 4); line(s.pick([1, 2, 3])); return at - t + s.rnd(40, 80); }, { first: 7 });
        sing(s, me, 0.058, 1450); cord(s, me); return me;
      },
      /* the galleries. They drip in six places, far from one another, and each has its own note and its own patience; now and then one begins to limp, long and short, and goes straight again. The nearest thing to talk in the well */
      *forum(s) {
        const me = yield* stand(s, 'forum'); yield; yield* air(s, me, 'air', 0.032, 1600); yield; wet(s, 0.042, 2100, 0.94); yield;
        [[-0.9, 760, 3.7, 0.05], [0.55, 1240, 5.3, 0.024], [-0.2, 460, 7.9, 0.054], [0.2, 930, 2.9, 0.033], [-0.55, 640, 6.1, 0.045], [0.9, 1580, 8.7, 0.02]].forEach(([x, f, T, v], i) => { let odd = 1; falls(s, me, 0, (t) => {
          const limp = 0.5 * clamp(1.5 * sin(t / (19 + 3 * i) + 2 * i) - 0.6) * (odd = -odd); say(s, me, i === 2 ? 'plop' : 'drop', { at: t, f: f * (1 - 0.08 * limp), gain: v * (1 + 0.4 * limp) * s.rnd(0.85, 1.15), pan: x, low: 2600 - 300 * i, mute: i % 3 > 0 }); return T * (1 + limp) * s.rnd(0.985, 1.015) * (s.dark ? 0.75 : 1);
        }, { first: 1.5 + s.rnd(0, T) }); }); sing(s, me, 0.06, 1350); cord(s, me); return me;
      },
      /* the pipes, from twenty-six to seventy-four metres. What such a pipe says is no note: its air flutters, four or five times in a second, and one hears each of them. Two of them play the line of the singer, five octaves down, as it was
         first sung in parts, a fourth or a fifth apart; and a fourth is four against three. Hardly anything else, so that a record can lie on it */
      *music(s) {
        const me = yield* stand(s, 'music'); yield; const Q = LINE[0].notes, [a, b] = [-0.5, 0.5].map((x) => { const o = s.osc(4.58, [1, 0.5, 0.2, 0.06]), g = s.gain(0.18), f = s.band(420, 1.5), k = s.gain(0.82), v = s.gain(0), p = s.pan(x); s.noise('pink').connect(f).connect(g).connect(v).connect(p).connect(s.out); p.connect(s.gain(0.15)).connect(me.far); o.connect(s.shape((y) => pow(clamp((y + 0.15) / 1.4), 1.3))).connect(k); k.connect(g.gain); s.lean(k, f.frequency, 420); return [o.frequency, v.gain]; });
        const speak = ([f, g], hz, t, secs, v) => { s.to(f, hz, 0.01, t); s.env(g, t, [0, 0, 0.6, v, secs - 0.8, v * 0.7, secs, 0]); }; yield; yield* air(s, me, 'air', 0.036, 1500); yield; wet(s, 0.042, 1900, 0.88); yield;
        s.every(0, (t) => { const q = Q[organ.i++ % Q.length], h = HZ(q.n) / 32, l = clamp(q.dur * 6, 2.6, 11); speak(a, h, t, l, 0.5); speak(b, h * (s.chance(0.65) ? 3 / 4 : 2 / 3), t + s.rnd(0.3, 0.9), l, 0.36); return l + s.rnd(1.6, 7); }, { first: 1.2 });
        falls(s, me, () => (s.dark ? 17 : 26), (t) => say(s, me, 'drop', { at: t, f: s.pick([650, 860]), gain: s.rnd(0.024, 0.033), low: 1500, pan: s.rnd(-0.6, 0.6) }), { first: 5, even: 0.5 }); sing(s, me, 0.055, 1250); cord(s, me); return me;
      },
      /* where the rings close. One is sinking: a ledge goes by, and for a moment there is less air; what falls beside one falls as fast as oneself, and strikes the ledge that has just passed. From chamber to chamber it is
         eight metres deeper, darker, and he who sings a little lower */
      *descent(s, o) {
        const me = yield* stand(s, 'descent'), ring = s.gain(1, s.out); yield; yield* air(s, me, 'air', 0.043, 1400, 1, ring); yield; const w = me.wet = wet(s, 0.049, 1800, 0.85); yield;
        me.go = (o, secs) => { const i = clamp(o.chamber || 0, 0, 9); me.p = { ...PLACE.descent, d: 800 + 8 * i, step: 9 / 16 * pow(8 / 9, i / 9) }; s.to(me.far.frequency, 1600 * pow(0.9, i), secs); }; me.go(o, 0.1);
        falls(s, me, 10, (t) => { [[ring.gain, 1], [w.gain, w.full()]].forEach(([p, v]) => { s.to(p, 0.5 * v, 0.6, t); s.then(p, v, 1.2, t + 0.65); }); if (s.chance(0.7)) say(s, me, 'tick', { at: t + s.rnd(2, 2.6), f: s.pick([1000, 1024]), gain: s.rnd(0.025, 0.038), low: 1600, pan: s.rnd(-0.8, 0.8) }); }, { first: 4, even: 0.3 });
        falls(s, me, () => (s.dark ? 8 : 12), (t) => say(s, me, 'plop', { at: t, f: s.pick([310, 410, 520, 620]), gain: s.rnd(0.033, 0.045), low: 1100, far: s.chance(0.5), pan: s.rnd(-0.5, 0.5) }), { first: 2.4, even: 0.5 }); sing(s, me, 0.056, 1150); cord(s, me); return me;
      },
      /* over the water. Nothing comes back any more, and one begins to hear oneself: the blood, and two nerves, one in each ear, that stop when a drop falls and need a while to come back. The drops are near for the first time.
         Each letter that is written runs down the plumb line and falls in, and is the next note of the line that is sung; a wrong word is a stone */
      *gate(s) {
        const me = yield* stand(s, 'gate'); yield; const beat = s.osc(0.92, [1, 0.55, 0.3, 0.16, 0.08]), push = s.shape((x) => pow(clamp(x / 1.2), 1.7)), veins = s.gain(0.014, s.out), n = s.noise('brown'); yield; yield* air(s, me, 'air', 0.026, 1300); yield; wet(s, 0.03, 3400, 1.15); yield;
        beat.connect(push); s.wave(beat.frequency, 0.06, 0.21, [1, 0, 0.3]); s.lean(push, veins.gain, 0.036); n.connect(s.band(120, 0.7)).connect(veins); n.connect(s.band(420, 0.6)).connect(s.gain(3)).connect(veins);
        const nerves = [[1270, -0.9], [1930, 0.9]].map(([f, x]) => { const g = s.gain(0.0006); s.osc(f).connect(g).connect(s.pan(x)).connect(s.out); return g.gain; }), deaf = (t) => nerves.forEach((p, i) => { s.to(p, 0, 0.05, t); s.then(p, 0.0006, 5, t + 1.5 + i); }), F = [650, 770, 860, 1100, 1240];
        const hits = (t, f, gain) => { say(s, me, 'drop', { at: t, f, gain, low: 5200, pan: s.rnd(-0.25, 0.25) }); deaf(t); }, own = () => typeof Pool !== 'undefined' && Pool.fell; let last = own() && own().i, had = 0, bad = false;
        falls(s, me, () => (s.dark ? 7 : 9), (t) => { if (!own()) hits(t, s.pick(F), s.rnd(0.036, 0.05)); }, { first: 2.4, even: 0.4 });
        falls(s, me, 1.7, (t) => { s.shot('drop', { at: t, f: 700 * pow(2, s.rnd(0, 1.2)), gain: 0.026 * pow(s.rnd(0.3, 1), 3), low: s.rnd(1200, 3600), pan: s.rnd(-1, 1), to: me.near }); });
        s.watch(() => {
          const f = own(), g = V.gate, l = g && g.letters ? g.letters() : 0, w = !!(g && g.wrong && g.wrong()); if (f && f.i !== last) { last = f.i; if (l <= had) hits(s.now + 0.03, s.pick(F), 0.05); }
          if (l > had) hits(s.now + 0.24, HZ(LINE[0].notes[(l - 1) % 32].n) * 6, 0.055); had = l; if (w && !bad) { s.shot('gulp', { at: s.now + 0.05, gain: 0.023, to: me.near }); deaf(s.now); } bad = w;
        }, 0.1); sing(s, me, 0.06, 1100); cord(s, me); return me;
      },
    },
    /* What happens is heard on the screen it happens on, so it goes where the near things of that screen go */
    events: {
      /* a stone is let go. Nothing else falls meanwhile, and one waits for it as long as it takes */
      door(e, me) { const t = e.t0 + 0.05, w = lands(me.p.d); me.hush = t + w + 3; if (me.wet) { e.to(me.wet.gain, 0.008, 1.2, t + 0.6); e.then(me.wet.gain, me.wet.full(), 3, t + w + 2); } e.shot('loose', { at: t, gain: 0.05, low: 2600, to: e.always.ear }); e.shot('splash', { at: t + w, gain: 0.09, low: 1300, to: e.always.ear }); },
      coalesce(e, me) { e.shot('laid' + e.pick([0, 1]), { at: e.t0, gain: 0.06, rate: e.rnd(0.94, 1.06), low: lerp(3800, 1700, me.p.d / DEEP), to: me.near }); },
      dissolve(e, me) { e.shot('flood', { at: e.t0, gain: 0.075, rate: e.rnd(0.94, 1.06), low: 1800, to: me.near }); },
      impact(e, me) { e.shot('gulp', { at: e.t0, gain: me.p.d > 850 ? 0.022 : 0.03, low: 2600, to: me.near }); },
      turn(e, me) { e.shot('page', { at: e.t0, gain: 0.06, rate: e.rnd(0.92, 1.1), low: 2600, pan: 0.2, to: me.near }); },
      /* the lid, as late as sound is from up there, and as dull */
      shift(e, me, k) { const d = me.p.d; e.shot('lid' + (k ? 1 : 0), { at: e.t0 + d / AIR, gain: 0.06 * exp(-d / 1500), low: lerp(2600, 500, sqrt(d / DEEP)), to: d > 60 ? me.far : me.near }); },
      swell(e, me) { const d = me.p.d, g = e.gain(0, me.near), f = e.band(240, 0.9), t = e.t0 + d / AIR; e.noise('pink').connect(f).connect(e.low(lerp(1500, 400, d / DEEP))).connect(g); e.env(g.gain, t, [0, 0, 1.6, 0.08, 2.2, 0.06, 4.6, 0]); e.to(f.frequency, 520, 1.6, t); e.then(f.frequency, 200, 3, t + 1.7); },
      /* from one depth to another. A hundred metres of air are a kilopascal more: the ears shut, and one's own blood is in them; then one swallows, and the well is open again */
      passage(e) {
        const { ear, hi, lo } = e.always, t = e.t0, w = t + e.rnd(2.3, 3.4), g = e.gain(0, e.out); [[hi.gain, -17, 0], [lo.gain, -8, 0], [ear.gain, 0.75, 1]].forEach(([p, v, z]) => { e.to(p, v, 0.6, t); e.then(p, z, 0.12, w); });
        e.noise('brown').connect(e.low(120)).connect(g); e.env(g.gain, t, [0, 0, 0.55, 0.01, 0.69, 0.085, 1.1, 0.02, 1.62, 0.02, 1.76, 0.085, 2.15, 0]); e.shot('pop', { at: w - 0.02, gain: 0.03, low: 1300 });
      },
      /* a chalk line is snapped, slabs are let go one after another, and the well is open; and whoever stays hears them arrive, one after another, at the bottom */
      arrive(e, me) { let t = e.t0 + 0.1; const w = lands(me.p.d); e.shot('snap', { at: t, gain: 0.07, low: 3600, to: me.near }); t += 0.5; for (let i = 0; i < 6; i++) { e.shot('slab', { at: t, gain: 0.1 * pow(0.85, i), rate: e.rnd(0.85, 1.1), pan: e.rnd(-0.8, 0.8), low: 2400 - 280 * i, to: me.near }); e.shot('splash', { at: t + w, gain: 0.02, rate: e.rnd(0.85, 1.15), low: 900, to: e.always.ear }); t += e.rnd(0.25, 0.6); } },
    },
  };
};
