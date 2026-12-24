/* ---------- the sound of the city ----------
   The building is an organ, and nobody plays it. Its ducts are pipes as wide as streets, and the wind in them takes half a minute to rise and to sink: so one hears everything a pipe does before it speaks.
   First only air, coloured by the length of the pipe; then its mouth finds one of the high partials, lets go of it and finds another; then the whole column holds. One such breath is one note of the ground
   of Bach's passacaglia in c minor (bwv 582), two octaves lower than he wrote it, and the fifteen notes take eight minutes: nobody hears a tune go by, only that the air has changed.
   Everything hangs on one wheel. A plant far below turns a hundred times a minute. Its ten cylinders fire 16.7 times a second, which is the lowest c of the ground; what it gives has fifty waves to the second,
   a g; the lamps hum at a hundred, and the sign over the way out sings the sixteenth part of that: a g again. The ground goes by under a dominant that never lets go.
   What is heavy is heard twice: through the steel, dull and at once, and then through the air, three seconds later for every kilometre. */
const SOUND = (K) => {
  const { clamp, lerp, some } = K, TAU = 2 * Math.PI, hz = K.tune({ a: 448.5, by: 'just', key: 'c' }), low = (n) => hz(n) / 4, ease = (u) => { u = clamp(u); return u * u * (3 - 2 * u); }, one = (h, sr) => 1 - Math.exp(-TAU * h / sr);

  /* ================================================== what is made once ================================================== */

  /* A pipe that is blown: a wave that goes to its end and back (loss: what is left of it each time; stretch: how much sooner the high ones are back), and a jet that takes a while to cross the mouth, the longer the
     weaker it is, and is thrown in or out by the wave that meets it there. p(t) is the pressure, jet how far across, noise what is rough in the wind, and flow how much of that passes the pipe by. air and dull say
     how high the noise and the whole of it reach; they are written for a pipe of 37.5 Hz and go up and down with the others */
  function pipe(secs, o) {
    o = { f: 37.5, rate: 8000, loss: 0.975, bright: 8, stretch: 0.6, jet: 0.2, gain: 6, bias: 0.6, noise: 0.25, flow: 0.018, wob: 2, near: 0.09, air: 150, dull: 300, cents: 22, ...o }; const { p: blown, loss, jet, gain, bias, flow, near } = o;
    return K.draw(secs, function* (d, sr, r) {
      const D = d[0], n = D.length, f = o.f * Math.pow(2, -o.cents / 1200), up = o.f / 37.5, M = 8191, B = new Float32Array(M + 1), J = new Float32Array(M + 1), P = sr / f, sa = o.stretch, kl = one(f * o.bright, sr), kj = one(f * 3, sr), kr = one(f * 9, sr), kn = one(o.air * up, sr), ko = one(o.dull * up, sr);
      const e = Math.pow(1 - kn, 2), hiss = o.noise / Math.sqrt(Math.pow(kn, 4) * (1 + e) / Math.pow(1 - e, 3) / 3), back = P - (1 - kl) / kl - 1 - (1 + sa) / (1 - sa); let lp = 0, ax = 0, ay = 0, jf = 0, rf = 0, dx = 0, dy = 0, q1 = 0, z = 0, z1 = 0, o1 = 0, wob = 0, wv = 0, p = 0, U = 0;
      for (let i = 0; i < n; i++) {
        if (!(i & 63)) { wv += (r() * 2 - 1) * 0.06 - wv * 0.05 - wob * 0.002; wob += wv; p = Math.max(0, blown(i / sr) * Math.max(0.3, 1 + o.wob * wob * 0.1)); U = Math.sqrt(p); if (!(i & 8191)) yield; }
        let x = i - back + 8 * (M + 1), a = x | 0, y = B[a & M]; y += (B[(a + 1) & M] - y) * (x - a); a = ax - sa * (y - ay); ax = y; ay = a; lp += (a - lp) * kl; y = lp * loss; dy = y - dx + 0.9985 * dy; dx = y; J[i & M] = dy;
        x = i - Math.min(M - 8, P * jet / Math.max(0.12, U)) + 8 * (M + 1); a = x | 0; y = J[a & M]; y += (J[(a + 1) & M] - y) * (x - a); jf += (y - jf) * kj; z1 += (r() * 2 - 1 - z1) * kn; z += (z1 - z) * kn;
        /* what leaves the pipe leaves it the more easily the higher it is */
        const q = U * Math.tanh(jf * gain / Math.max(0.2, U) + bias + z * hiss), v = dy + (q - q1) * P / 240 + z * hiss * p * flow; q1 = q; B[i & M] = v; rf += (v - rf) * kr; o1 += (v - rf + rf * near - o1) * ko; D[i] = o1;
      }
    }, { rate: o.rate, f: o.f, ...o.as });
  }
  const life = (secs, up, down) => (t) => 0.95 * ease(t / up) * (1 - ease((t - secs + down) / (down - 0.5)));

  /* A slab of steel (a by b metres, h thick) that is struck: all the ways it can bend, each as strong as the places of the blow and of the ear make it. What is high in it is there first, and gone first: soft is the
     time of the blow in thousandths, reach how far in it one stands, hum how long it can ring at all */
  function steel(secs, o) {
    o = { a: 6, b: 3, h: 0.012, soft: 5, eta: 0.006, reach: 20, from: 28, top: 1900, hum: 6, n: 260, rate: 8000, ...o };
    return K.draw(secs, function* (d, sr, r) {
      const C = 2358 * o.h, w = [0, 0, 0.45, 0.45].map((k) => 0.12 + k + 0.3 * r()), S = (k, i) => Math.sin(Math.PI * k * w[i]), l = [];
      for (let m = 1; m < 90; m++) for (let n = 1; n < 90; n++) { const f = C * (m * m / o.a / o.a + n * n / o.b / o.b); if (f > o.from && f < o.top) l.push([f, S(m, 0) * S(n, 1) * S(m, 2) * S(n, 3) / (1 + Math.pow(f * o.soft / 500, 2)) * f / (f + 260)]); }
      l.sort((p, q) => Math.abs(q[1]) - Math.abs(p[1])); for (const [f, g] of l.slice(0, o.n)) { K.ring(d[0], sr, f, g, Math.min(o.hum, 2.2 / o.eta / f) * (0.6 + 0.8 * r()), 0, o.reach / Math.sqrt(37440 * o.h * f) * sr | 0); if (r() < 0.12) yield; }
    }, { rate: o.rate });
  }

  /* One panel: it slides in its groove and stands; or (open) it comes loose and slides away. f is the lowest note of the slab, slide the seconds of its way, latch how much of the lock is heard, dull what the distance leaves */
  function panel(o) {
    o = { f: 180, slide: 0.12, latch: 0.3, dull: 0, rub: 0.24, open: false, ...o };
    return K.draw(o.slide + 0.24, (d, sr, r) => {
      const D = d[0], L = o.slide * sr, T = o.open ? 0 : L | 0, S = o.open ? 0.02 * sr | 0 : 0, weak = o.open ? 0.4 : 1, m = 0.011 * sr; let y1 = 0, y2 = 0, q = 0;
      for (let i = 0; i < L; i++) { const u = i / L, v = Math.sin(Math.PI * Math.pow(u, 0.7)) * (1 - 0.35 * u), f = (1.8 + 6 * v) * o.f, R = Math.exp(-2.83 * f / sr), y = (r() * 2 - 1) * (1 - R) * v * v * (0.75 + 0.5 * r()) + 2 * R * Math.cos(TAU * f / sr) * y1 - R * R * y2; y2 = y1; y1 = y; D[S + i] += y * o.rub; }
      for (let i = 0; i < m; i++) { q += (r() * 2 - 1 - q) * 0.3; D[T + i] += q * 0.5 * weak * Math.sin(Math.PI * i / m); }
      [[1, 0.45, 0.07], [1.52, 0.6, 0.06], [2.31, 0.9, 0.05], [3.9, 0.7, 0.04], [6.13, 0.45, 0.03], [9.7, 0.25, 0.02]].forEach(([k, a, t]) => K.ring(D, sr, o.f * k * (0.95 + 0.1 * r()), a * (0.7 + 0.5 * r()) * weak, t, 0, T + (r() * 30 | 0)));
      for (const w of o.open ? [0, 0.013] : [0.011 + 0.01 * r(), 0.03 + 0.02 * r()]) for (let j = 0; j < 4; j++) K.ring(D, sr, 1350 + 1900 * r(), o.latch * 0.3 * (0.4 + r()), 0.012 + 0.014 * r(), 0, T + (w * sr | 0));
      K.sift(D, sr, 'high', 80); if (o.dull) K.sift(D, sr, 'low', o.dull);
    }, { rate: 24000 });
  }
  /* Hundreds of them, in rows: one after the other at an even pace, each row somewhere else, ever closer and louder until all is shut, and four great ones at the end; or (open) from the thickest to the last */
  function wall(secs, n, open) {
    const near = some(4, (i) => panel({ f: 176 + 34 * i, slide: (open ? 0.2 : 0.1) + 0.03 * i, open, latch: open ? 0.4 : 0.3 })), away = some(3, (i) => panel({ f: 140 + 42 * i, latch: 0.05, dull: 800, open })), all = secs + 1; let q = null, row = 0;
    return K.scatter(all, { loop: false, n, rate: 24000, grain: [...near, ...away], each(r, i) {
      if (!open && i < 4) return { at: (secs * 0.96 + 0.1 * i + 0.05 * r()) / all, gain: 0.75 + 0.08 * i, pan: [-0.5, 0.35, -0.12, 0.1][i], rate: 0.64 - 0.03 * i, grain: i & 1 };
      if (!q || !q.left || i < 5) {
        const u = Math.pow((row++ * 7 % 19 + r()) / 19, open ? 0.8 : 0.5), left = 3 + ((open ? 9 : 16) * r() | 0), gap = 0.021 + 0.05 * r() * r(), p = r() < 0.3;
        q = { left, gap, at: open ? (1 - u) * (secs - 0.3) : Math.max(0, u * secs - left * gap), pan: r() * 1.7 - 0.85, dp: (r() - 0.5) * 0.14, gain: (p ? 0.16 + 0.34 * r() : 0.05 + 0.13 * r()) * (open ? 0.35 + 0.65 * u : 0.25 + 0.75 * u), rate: 0.7 + 0.8 * r(), grain: p ? r() * 4 | 0 : 4 + (r() * 3 | 0) };
      }
      q.left--; q.at += q.gap * (0.8 + 0.4 * r()); q.pan = clamp(q.pan + q.dp, -0.95, 0.95); return { ...q, at: Math.min(0.985 * secs, q.at) / all, gain: q.gain * (0.6 + 0.6 * r()), rate: q.rate * (0.97 + 0.06 * r()) };
    } });
  }
  /* a contactor: its armature falls, the contacts meet and jump, and the sheet steel of the cabinet answers */
  const relay = (i) => K.draw(0.5, ([D], sr, r) => {
    for (const [w, g] of [[0, 0.5], [0.0055 + 0.003 * r(), 1], [0.012 + 0.006 * r(), 0.4], [0.021 + 0.01 * r(), 0.16]]) {
      for (let j = 0; j < 9; j++) K.ring(D, sr, 700 * Math.pow(6.5, r()), g * (0.3 + 0.5 * r()), 0.01 + 0.02 * r(), 0, w * sr | 0);
      for (let j = 0; j < 16; j++) K.ring(D, sr, (150 + 22 * i) * Math.pow(9, Math.pow(r(), 1.3)), g * (0.15 + 0.4 * r()), 0.06 + 0.26 * r() * r(), 0, w * sr + 20 * r() | 0);
    }
  }, { rate: 24000 });
  /* two parts that hold one another until they cannot: small slips, slower and slower, through a plate */
  const groan = (secs, i) => K.draw(secs, function* ([D], sr, r) {
    const l = some(26, () => [120 * Math.pow(9, r()) * (1 + 0.15 * i), 0.3 + 0.7 * r(), 0.05 + 0.22 * r()]); let t = 0.02;
    while (t < secs - 0.4) { const u = t / secs, g = Math.sin(Math.PI * Math.pow(u, 0.6)) * (0.5 + 0.7 * r()); for (const [f, a, T] of l) K.ring(D, sr, f, a * g * (0.4 + 0.8 * r()), T, 0, t * sr | 0); t += (0.022 + 0.13 * u * u) * (0.75 + 0.6 * r() * (0.5 + u)); yield; }
  }, { rate: 16000 });
  /* A cable that begins to sing. The wind sheds from it the faster the harder it blows, and the cable, which has notes of its own less than a semitone apart, holds it on one of them until it must let go to the next */
  function wire(secs, i) {
    let w = 0, v = 0, k = 20, h = 134, a = 0.8, b = 0;
    return K.tone(secs, { rate: 8000, amps: [1, 0.07, 0.12, 0.02, 0.03], breath: 0.05, wide: 0.3,
      f(t, r) { if (r) v += (r() - 0.5) * 0.002 - v * 0.004 - w * 0.00001; w += v; const u = 20 + i + 5 * Math.sin(Math.PI * Math.pow(t / secs, 0.8)) + w; if (Math.abs(u - k) > 0.75) k = Math.round(u); return (h += (6.667 * k - h) * 0.03); },
      a(t, r) { b += (r() - 0.5) * 0.012 - b * 0.006 - (a - 0.8) * 0.00006; a = clamp(a + b * 0.05, 0.15, 1.4); return a * Math.pow(ease(t / 7), 1.5) * (1 - ease((t - secs + 9) / 9)); } });
  }
  /* Rails that sing: something moves on them a very long way off, and at first only what is high in it comes that far. It draws nearer for a while, and then it does not come */
  const rail = (secs) => K.scatter(secs, { loop: false, n: 1300, rate: 12000, grain: some(6, (i) => K.struck({ f: 1420 * Math.pow(0.79, i), parts: [1, 1.52, 2.41], t: 0.7 + 0.12 * i, hard: 0.7, knock: 0 })), each(r) {
    const u = Math.pow(r(), 0.7); return { at: 0.87 * u, gain: Math.pow(ease(u / 0.75), 2) * (1 - ease((u - 0.8) / 0.2)) * Math.pow(r(), 3), rate: 0.94 + 0.12 * r(), grain: r() * (1.5 + 4.5 * u) | 0 };
  } });
  /* The plant: ten slow cylinders, none quite like the next. What comes through a kilometre of steel is where the floors like to move */
  const plant = (secs) => K.draw(secs, function* ([D], sr, r) {
    const cyl = some(10, () => [0.7 + 0.6 * r(), 0.006 * r()]), M = [[25, 0.4, 0.5], [33.3, 0.5, 0.36], [41, 0.7, 0.26], [50, 1, 0.3], [66.7, 0.5, 0.18], [83, 0.36, 0.13], [117, 0.3, 0.1], [168, 0.27, 0.07], [231, 0.22, 0.05], [317, 0.13, 0.04]]; let load = 0;
    for (let j = 0; j * 0.06 < secs + 1.2; j++) { const [c, late] = cyl[j % 10]; load += (r() * 2 - 1) * 0.12 - load * 0.06; for (const [f, a, t] of M) K.ring(D, sr, f, a * c * (1 + load) * (0.9 + 0.2 * r()), t, 0, (j * 0.06 + late) * sr | 0); if (!(j & 7)) yield; }
  }, { rate: 8000, loop: true, seam: 1.2 });
  /* A knock between two walls of columns, w metres from one to the next, far metres away. Every edge gives it back, each a little later than the last; the steps grow until they are twice the distance from column to
     column, and so many equal steps are a note: a click comes back as a tone that falls, to the g, the c or the e flat that the columns were built to */
  const columns = (w, far) => K.draw(1.5, function* (d, sr, r) {
    for (let j = 0; j < 12; j++) {
      const D = d[j & 1], side = j >> 1 & 1, pass = j >> 2, off = w * r(), g = (side === (j & 1) ? 1 : 0.55) * Math.pow(0.42, pass);
      for (let n = 0; n < 240; n++) for (const way of n ? [-1, 1] : [1]) {
        const p = 2 * Math.hypot(far * (2 * pass + 1) + 1.4 * side, n * w + way * off), t = (p - 2 * far) / 343 + 0.004, m = (0.001 + 0.0006 * t + 0.0004 * pass) * sr, a = g * Math.pow(2 * far / p, n > 3 ? 1 : 2.5) * (0.75 + 0.5 * r()) * Math.min(1, (240 - n) / 90);
        for (let i = Math.max(0, Math.ceil(t * sr - m)); i < Math.min(D.length, t * sr + m); i++) { const u = (i - t * sr) / m; D[i] += a * (1 + Math.cos(Math.PI * u)) * (1 - 2.2 * u * u); }
      } yield;
    }
    for (const D of d) K.sift(D, sr, 'high', 170);
  }, { rate: 16000, ch: 2 });
  /* somebody says something: how high the voice is at each syllable, and on what vowel; it sinks, breathes, and begins again */
  function talk(secs, h) {
    const r = K.rng(582), l = [[0, h, 'n', 0]]; let t = 0.3, f = h * 1.2;
    while (t < secs - 0.8) {
      const d = 0.12 + 0.15 * r(); f *= 0.93 + 0.1 * r(); l.push([t, f, 'aeioua'[r() * 6 | 0], 0.5 + 0.5 * r()], [t + d * 0.7, f * 0.97, 'n', 0.12]); t += d;
      if (r() < 0.1 || f < h * 0.75) { l.push([t, f * 0.9, 'n', 0]); t += 0.35 + r() * r() * 1.6; f = h * (1.05 + 0.35 * r()); }
    } return l;
  }

  /* ================================================== what is written ================================================== */

  /* The ground as it stands in the pedal; over it the soprano of the first two variations, that says one thing in every bar: a note that is held over, one that passes, and one that gives way; and the eleventh, where the
     ground lies on top and one line runs under it. BAR: the notes of the ground on which a bar begins. DOWN: the chambers of the descent */
  const ground = K.line('c3:1 g3:2 eb3:1 f3:2 g3:1 ab3:2 f3:1 g3:2 d3:1 eb3:2 b2:1 c3:2 f2:1 g2:3 c2:2'), BAR = [1, 3, 5, 7, 9, 11, 13, 14], DOWN = 'c3 g3 f3 ab3 g3 eb3 c3 f2 g2 c2'.split(' ');
  const airs = K.line(`r:.5 c5:1.25 d5:.25 b4:1 r:.5 eb5:1.25 f5:.25 d5:1 r:.5 d5:1.25 eb5:.25 c5:1 r:.5 c5:1.25 d5:.25 b4:1 r:.5 ab5:1.25 bb5:.25 g5:1 r:.5 f5:1.25 g5:.25 eb5:1 r:.5 eb5:1.25 f5:.25 d5:1 r:.5 d5:1.25 eb5:.25 c5:1
    r:.5 c5:1.25 d5:.25 b4:1 r:.5 bb4:1.25 c5:.25 ab4:1 r:.5 g4:1.25 ab4:.25 f4:1 r:.5 ab4:1 g4:.5 g4:1 r:.5 f4:1.25 g4:.25 eb4:1 r:.5 d4:1.25 eb4:.25 c4:1 r:.5 c4:1.25 d4:.25 b3:1.5 b3:.5 c4:.5 r:1.5`);
  const eleventh = K.score({ top: 'c5:1 g5:2 eb5:1 f5:2 g5:1 ab5:2 f5:1 g5:2 d5:1 eb5:2 b4:1 c5:2 f4:1 g4:3 c4:2', run: `c4:.25 eb4 d4 c4 | b3 c4 b3 a3 g3 f3 eb3 d3 c3 bb4 ab4 g4 | ab4 bb4 ab4 g4 f4 eb4 d4 c4 b3 d4 c4 b3 | c4 d4 c4 bb3 ab3 g3 f3 eb3 d3 eb3 d3 c3 |
    b2 c3 b2 a2 g2 a2 b2 c3 b2 d3 c3 b2 | c3 d3 eb3 f3 g3 a3 b3 c4 d4 f4 eb4 d4 | eb4 g4 c5 bb4 ab4 g4 f4 eb4 d4 eb4 d4 c4 | b3 c4 d4 eb4 d4 c4 b3 a3 g3 ab3 g3 f3 | eb3 f3 g3 ab3 g3 f3 eb3 d3` });
  const later = (l, d, o) => l.notes.map((n) => ({ ...n, at: n.at + d, ...o })), keys = { beats: 72, notes: [...airs.notes, ...later(ground, 0, { voice: 'foot' }), ...later(ground, 24, { voice: 'foot' }), ...later(eleventh, 48)].sort((a, b) => a.at - b.at) };

  /* ================================================== how it is played ================================================== */

  const join = (...l) => l.reduce((a, b) => (a.connect(b), b));
  /* one thing that is heard once: when, how strong, how fast it is played, how much air is before it, where, and how much of it the room has (the hall, or what a screen says is its place) */
  const hit = (s, name, at, gain, rate, low, pan, wet, o) => s.shot(name, { at, gain, rate, low, pan, send: wet && [s.place || 'hall', wet], ...o });
  /* a blow, far metres away; by night there is less to hide it, and it is weaker */
  function blow(s, t, far, gain, o) {
    const { name, rate, pan, wet, to } = { name: 'plate', rate: s.rnd(0.7, 1.25), pan: s.rnd(-0.7, 0.7), wet: 0.9, ...o }; if (s.dark) gain *= 0.65;
    hit(s, name, t, gain * 0.5, rate * 0.8, 130, pan * 0.2, 0, { to }); hit(s, name, t + far / 343, gain, rate, 2600 * Math.pow(250 / far, 0.75), pan, 0, { to, send: wet && ['hall', wet] });
  }
  /* air that is let in: a wind that does not make its pipe speak */
  const draught = (s, t, gain, rate, dur, low, pan, wet) => hit(s, 'air', t, gain, rate, low, pan, wet, { from: s.rnd(0, 6), dur, att: dur * 0.33, rel: dur * 0.6 });
  /* A valve between two rooms, that stays open until their air is even: what goes through is the faster the more there is still to go, and the faster it goes the higher and the louder it is. high: how far it was opened */
  function valve(s) {
    const b = s.band(600, 0.9), g = s.gain(0, s.out), v = s.gain(0, s.out); join(s.noise('white'), b, g); join(s.noise('brown'), s.low(90), v); s.send(g, s.place || 'hall', 0.5); s.sway(b.frequency, 90, 0.6);
    return (t, secs, gain, high = 2600) => { for (const [p, k] of [[g.gain, gain], [v.gain, gain * 2.5]]) s.env(p, t, [0, 0, 0.05, 0.6 * k, 0.3, k, secs * 0.4, 0.42 * k, secs * 0.75, 0.1 * k, secs, 0]); s.env(b.frequency, t, [0, high, secs, high / 7]); };
  }
  /* Two winds that take turns: when the note changes, the one that is silent takes the length of the next pipe and rises, and the other sinks. Nothing glides, and before the next note it is nearly still */
  function winds(s, to) {
    let i = 0; const l = [-0.4, 0.4].map((p) => { const n = s.loop('air'), v = s.gain(1), g = s.gain(0); join(n, v, g, s.pan(p), to); s.sway(v.gain, 0.4, 0.05 + 0.02 * p); return [n.playbackRate, g.gain]; });
    return {
      turn(t, f, v, secs) { s.to(l[i][1], 0, 9, t); i = 1 - i; const [n, g] = l[i]; s.to(n, (f > 32 ? f / 2 : f) / 20, 0, t); s.to(g, v, secs * 0.6, t); s.then(g, v * 0.3, secs * 0.7, t + secs * 0.55); },
      level(v, secs) { s.to(l[i][1], v, secs); },
    };
  }
  /* What comes through to a screen: how much of the ducts, of the air in them, of what whistles in the gaps, and of the plant; how much of it the hall has; and how much of its height the walls leave.
     A screen is put together a piece at a time (yield), so that the page is never kept waiting for it */
  function* through(s, l, wet, tone) {
    const all = s.gain(1), out = tone ? s.low(tone) : s.gain(1); join(all, out, s.out); yield; if (wet) s.send(all, 'hall', wet); yield;
    for (const [i, k] of ['ducts', 'air', 'gaps', 'plant'].entries()) if (l[i]) { const g = s.tap(s.always[k], l[i]); g.connect(i > 2 ? out : all); if (i === 2) s.send(g, 'hall', 1); }
    yield;
  }
  /* The sign: one faint pitch, that goes under in the air at times and is there again. By night it is all the light there is, and now and then it fails */
  function lamp(s, pan, v) {
    const g = s.gain(v), f = s.gain(1); join(s.osc(100, [0.5, 0.2, 0.35, 0.1, 0.18, 0.06, 0.1, 0.05, 0.06, 0.03, 0.05, 0, 0.03, 0, 0, 1]), g, f, s.pan(pan), s.out); s.sway(g.gain, v * 0.6, 0.04); s.night((k, secs) => s.to(g.gain, k ? v * 1.8 : v, secs));
    s.every(45, (t) => {
      if (!s.dark) return; const l = [0, 1]; let u = 0;
      for (let n = 2 + (5 * s.r() | 0); n--;) { u += s.rnd(0.04, 0.3); l.push(u, 1, u + 0.006, 0.05); u += s.rnd(0.03, n ? 0.2 : 1.4); l.push(u, 0.05, u + 0.004, 1); hit(s, 'tick', t + u, 0.007, 1.7, 0, pan); }
      s.env(f.gain, t, l);
    });
  }

  return {
    bakes: {
      air: [[17.9, 0.85], [13.3, 0.74]].map(([n, loss], i) => pipe(n, { f: 20, p: () => 0.3, loss, gain: 2 - 0.5 * i, bias: 0.4, stretch: 0.9, air: 200, dull: 420, wob: 3, noise: 0.5, flow: 0.06, as: { loop: true, seam: 2 } })),
      duct: [[0.95, 0.2], [0.9, 0.14], [0.86, 0.16]].map(([loss, jet], i) => pipe(44, { p: life(44, 13 - i, 17 + i), loss, jet, gain: 5.6 - 0.5 * i, noise: 0.3 + 0.04 * i, flow: 0.04, wob: 3 })),
      brief: [[0.94, 0.2], [0.88, 0.15]].map(([loss, jet], i) => pipe(26, { p: life(26, 8 - i, 12), loss, jet, gain: 5.6 - 0.5 * i, noise: 0.31 + 0.05 * i, flow: 0.04, wob: 3 })),
      plant: plant(14.4),
      plate: [[7, 2.6, 0.014, 3, 20], [11, 1.9, 0.022, 2, 26], [5, 4.1, 0.008, 4, 14], [24, 0.9, 0.03, 2, 40], [9, 6, 0.03, 5, 30]].map(([a, b, h, soft, reach]) => steel(6, { a, b, h, soft, reach })),
      joint: some(3, (i) => steel(1.6, { a: 5 + i, b: 2.8, h: 0.05, soft: 2.4, eta: 0.045, reach: 3, from: 60, top: 2600, hum: 1.2, n: 130, rate: 16000 })),
      rank: [131, 262, 524].map((f, i) => pipe(5 - i / 2, { f, rate: 12000, p: life(5 - i / 2, 0.42 - 0.1 * i, 0.9), loss: 0.97, noise: 0.05, flow: 0.012, wob: 0.4, bright: 8, stretch: 0.4, near: 0.2, air: 120, dull: 500 / (1 + i) })),
      gap: some(4, (i) => pipe(9, { f: 600, rate: 16000, p: life(9, 2.6 + 0.5 * i, 5), jet: [0.2, 0.16, 0.2, 0.13][i], gain: 5, bias: 0.4, bright: 3, stretch: 0, near: 1, air: 240, dull: 200, wob: 1.6, noise: 0.3, cents: 60 })),
      panel: some(4, (i) => panel({ f: 170 + 30 * i, slide: 0.1 + 0.03 * i, rub: 0.3 })),
      close: some(2, () => wall(2.3, 210)),
      open: some(2, () => wall(1.9, 110, true)),
      relay: some(4, relay),
      slam: some(2, (i) => steel(5, { a: 5.5 + i, b: 3.1, h: 0.045, soft: 4.5, eta: 0.012, reach: 9, from: 50, hum: 3.5, n: 150 })),
      tick: some(5, (i) => steel(0.5, { a: 0.9 + 0.2 * i, b: 0.5, h: 0.0025, soft: 0.12, eta: 0.012, reach: 0.4, top: 6500, hum: 0.45, n: 110, rate: 24000 })),
      crumb: some(5, (i) => K.draw(0.09, ([D], sr, r) => { for (let j = 0; j < 7; j++) K.ring(D, sr, 800 + 3600 * r() * (0.5 + 0.12 * i), 0.4 + 0.6 * r(), 0.012 + 0.03 * r(), 0, r() * 8 | 0); }, { rate: 24000 })),
      groan: some(2, (i) => groan(2.6, i)),
      columns: [columns(0.8575, 13), columns(0.643, 16), columns(0.536, 19)],
      wire: some(2, (i) => wire(18, i)),
      rail: rail(12),
      voice: K.sung({ secs: 19.3, line: talk(19.3, 118), rate: 12000, size: 0.98, breath: 0.3, rough: 1, glide: 0.09, vib: [5, 0], tilt: 1700, loop: true }),
    },
    rooms: { hall: { size: 74, t: 12, tone: 850, low: 90, pre: 0.06, near: 0.12 }, slot: { size: 4.3, t: 1.2, tone: 2400, low: 60, near: 0.5 } },

    /* the building itself. It goes on whatever part of it one is in, and every screen only taps what comes through to it */
    always(w) {
      const A = { ducts: w.gain(1), air: w.gain(1), gaps: w.gain(1), plant: w.gain(0.1), heard: null }, air = winds(w, A.air), wind = () => (w.dark ? 0.2 : 0.25) * w.rnd(0.7, 1.1); w.loop('plant').connect(A.plant); w.sway(A.plant.gain, 0.045, 0.05);
      /* when the light has gone the steel cools: a tick twice in a second, then in ten, then in a minute */
      let cool = null, turn = 0; w.night((k, secs) => {
        if (secs) air.level(wind(), secs * 2); w.to(A.plant.gain, k ? 0.085 : 0.1, secs * 3); if (cool) cool.stop(); cool = null; if (!k) return; const t0 = w.now - (secs ? 0 : 200);
        cool = w.every(() => 0.5 + Math.pow((w.now - t0) / 16, 1.7), (t) => { const far = w.r(); hit(w, 'tick', t, 0.03 * Math.pow(1 - 0.8 * far, 2), w.rnd(0.45, 1.5), lerp(5000, 700, far), w.rnd(-0.9, 0.9), 0.5 + far); }, { first: 2.2 });
      });
      /* A beat lasts the longer the bigger the pipe. Two ranks, left and right and not quite in tune (by night only one of them), and for the lowest a third an octave higher.
         Over it, in some bars, the variation: air that finds its way through three gaps */
      w.read(ground, { mark: { i: w.pick([0, 0, 4, 8]) }, first: 0.6, beat: (i) => 690 / low(ground.notes[i].n), end() { turn = 24 - turn; }, play(n, t, secs) {
        const f = low(n.n), name = n.dur > 1 ? 'duct' : 'brief', g = 0.075, bar = BAR.indexOf(ground.notes.findIndex((q) => q.at === n.at)), deep = f < 30 ? 2 : 1, p = w.rnd(-0.8, 0.8);
        for (const k of w.dark ? [w.pick([-1, 1])] : [-1, 1]) hit(w, name, t + (k > 0 ? w.rnd(0.3, 1.6) : 0), g * w.rnd(w.dark ? 0.8 : 0.6, 1.2), f / 37.5 * (1 + k * w.rnd(0.0006, 0.0026)), 0, k * 0.45, 0, { to: A.ducts });
        if (deep > 1) hit(w, name, t + 3, g * 0.6, f / 18.75, 0, p / 3, 0, { to: A.ducts }); air.turn(t, f * deep, wind(), secs); if (A.heard) A.heard(t, f);
        if (bar >= 0 && w.chance(w.dark ? 0.2 : 0.4)) airs.notes.slice(turn + 3 * bar, turn + 3 * bar + 3).forEach((q, j) => hit(w, 'gap', t + secs * [0.14, 0.38, 0.47][j], [0.016, 0.01, 0.014][j] * w.rnd(0.8, 1.2), hz(q.n) / 600, 2400, clamp(p + [0, 0.5, -0.35][j], -0.9, 0.9), 0, { dur: j === 1 ? 5 : 11, rel: 2, to: A.gaps }));
      } });
      /* and once in some minutes it moves its walls, a kilometre away */
      w.every(300, (t) => blow(w, t, w.rnd(700, 1400), 0.25, { name: w.pick(['close', 'open', 'slam', 'groan']), rate: w.rnd(0.5, 0.8), wet: 0, to: A.gaps }), { first: 100 });
      return A;
    },

    scenes: {
      /* over the void: everything is open. The lift's cable, that holds nothing any more, is a pendulum of a hundred metres: it comes back every twenty seconds, and for a while it touches */
      *home(s) {
        yield* through(s, [1, 1, 0.6, 0.4], 0.3); lamp(s, 0.5, 0.0025); yield; s.every(38, (t) => blow(s, t, s.rnd(350, 1300), s.rnd(0.06, 0.14)), { first: 9 });
        let a = 0; s.every(20.1, (t) => { a = a > 0.16 ? a * 0.7 : s.chance(0.2) ? 1 : 0; if (a) { hit(s, 'joint', t, 0.06 * a, 1.35, 1500, -0.35, 0.5); hit(s, 'tick', t + 0.02, 0.015 * a, 0.7, 0, -0.35, 0.4); } }, { even: 0.01, first: 14 });
        /* a door that is reached for lets a draught in, on its side */
        let on = -1; s.watch((S) => { if (S.focus !== on && S.focus >= 0) draught(s, 0, 0.16, 1.3 + 0.12 * S.focus, 3.4, 1200, clamp(2 * S.ptr.x / (S.w || 1) - 1, -0.9, 0.9)); on = S.focus; }, 0.12);
      },
      /* a slot between two slabs fourteen metres thick: what is low comes through them, a small shaft breathes at the head of the stair, and sometimes a crumb goes down it */
      *book(s) {
        s.place = 'slot'; yield* through(s, [0.7, 2.4, 0, 0.7], 0, 130); yield* through(s, [0, 0.5], 0, 420);
        const g = s.gain(0.15, s.out), l = s.low(1300); join(s.noise('pink'), s.tube({ f: 88, shut: true, t: 0.08, tone: 1200 }, l)); yield; join(l, g); s.send(g, 'slot', 0.5); s.sway(g.gain, 0.09, 0.06); s.sway(l.frequency, 500, 0.045);
        s.every(150, (t) => {
          const p = s.rnd(-0.5, 0.5), k = s.rnd(0.7, 1.5), n = 5 + (12 * s.r() | 0);
          for (let i = 0; i < n; i++) { const d = i / n; hit(s, 'crumb', t, 0.05 * (1 - 0.75 * d) * s.rnd(0.5, 1), k * s.rnd(0.9, 1.1), lerp(5000, 1200, d), p * (1 - d), 0.4 + d); t += s.chance(0.25) ? s.rnd(0.06, 0.11) : s.rnd(0.25, 0.36); }
        }, { first: 25 });
        s.every(80, (t) => blow(s, t, s.rnd(200, 700), s.rnd(0.05, 0.09), { wet: 0.1 }), { first: 40 }); return s;
      },
      /* two walls of drawers, thirty metres apart and without a floor. Whatever is shut there is given back by every column. Once in a while the ladder goes by on its rail */
      *archive(s) {
        yield* through(s, [1, 1.1, 0.3, 0.4], 0.3, 900);
        s.every(17, (t) => {
          const p = s.rnd(-0.85, 0.85), n = s.chance(0.3) ? 2 + (3 * s.r() | 0) : 1;
          for (let i = 0; i < n; i++) { const g = s.rnd(0.03, 0.09) * (s.dark ? 0.7 : 1), q = clamp(p + 0.12 * i, -0.9, 0.9); hit(s, 'panel', t, g, s.rnd(0.9, 1.5), 3000, q); hit(s, 'columns', t + 0.2, g * 2.6, 1, 2600, -q * 0.4, 0.35); t += s.rnd(0.9, 2.2); }
        }, { first: 3 });
        s.every(200, (t) => { const d = s.pick([-1, 1]); for (let i = 0; i < 9; i++) hit(s, 'joint', t + i * 0.52 + 0.02 * s.r(), 0.03 * Math.sin(Math.PI * (i + 1) / 10), 2.1 + 0.1 * (i & 1), 1700, d * (0.9 - 0.2 * i), 0.3); }, { first: 70 });
        s.every(75, (t) => blow(s, t, s.rnd(300, 900), s.rnd(0.05, 0.12)), { first: 50 });
      },
      /* outside. Wind with height in it, in gusts of a quarter of a minute; two cables take it up, never quite the same; and once in some minutes the rails begin to sing */
      *wall(s) {
        yield* through(s, [0.5, 0.35, 0, 0.2], 0, 260);
        const slow = s.walk(0.07), quick = s.walk(0.6), wind = s.gain(1, s.out), l = s.low(380), g = s.gain(0.42, wind), b = s.band(520, 4), v = s.gain(0.16, wind); join(s.noise('brown', true), s.high(70), l, g); join(s.noise('pink'), b, v); yield; s.night((k, secs) => s.to(wind.gain, k ? 0.68 : 1, secs * 3));
        for (const [n, p, k] of [[slow, l.frequency, 240], [slow, g.gain, 0.24], [quick, g.gain, 0.07], [slow, b.frequency, 170], [slow, v.gain, 0.12], [quick, b.frequency, 40]]) s.lean(n, p, k);
        s.every(42, (t) => { const q = s.pick([0.75, 1, 1.125, 1.2, 1.5]), p = s.rnd(-0.6, 0.6), g = s.rnd(0.02, 0.045); for (const i of s.chance(0.3) ? [0] : [0, 1]) hit(s, 'wire', t + 4 * i * s.r(), g, q * (1 + 0.007 * i), 1500, p + 0.35 * i); }, { first: 6 });
        s.every(260, (t) => hit(s, 'rail', t, 0.055, s.rnd(0.85, 1.05), 3600, 0.15), { first: 55 }); s.every(110, (t) => blow(s, t, s.rnd(700, 1500), s.rnd(0.06, 0.12), { wet: 0.25 }), { first: 30 });
      },
      /* where steps and voices have been. Nothing of them is here but what the hall has kept */
      *forum(s) {
        yield* through(s, [0.7, 0.6, 0.3, 0.3], 0.5); const wet = s.gain(0.9); s.send(wet, 'hall', 1); s.night((k, secs) => s.to(wet.gain, k ? 0.6 : 0.9, secs * 2)); yield;
        [1, 0.81].forEach((rate, i) => { const g = s.gain(0.28, wet); join(s.loop('voice', { rate }), s.pan(i ? 0.6 : -0.6), g); s.sway(g.gain, 0.26, 0.05 + 0.02 * i); });
        s.every(60, (t) => {
          const d = s.pick([-1, 1]), n = 14 + (16 * s.r() | 0), pace = s.rnd(0.52, 0.72);
          for (let i = 0; i < n; i++) hit(s, 'panel', t + i * pace + 0.03 * s.r(), 0.24 * Math.sin(Math.PI * (i + 0.7) / n) * s.rnd(0.7, 1), 0.62 + 0.05 * (i & 1), 1100, d * (1.7 * i / n - 0.85), 0, { from: 0.1, to: wet });
        }, { first: 12 });
        s.every(95, (t) => hit(s, 'slam', t, 0.12, s.rnd(1, 1.4), 700, s.rnd(-0.8, 0.8), 0, { to: wet }), { first: 45 });
      },
      /* The machine room: a bellows fills and empties; trackers and pallets play the variations, whose pipes are not in this room; and when the ground goes on to its next note, the great pallet is drawn */
      *music(s) {
        s.place = 'slot'; yield* through(s, [1, 0.7, 0, 0.8], 0, 1200); const b = s.band(420, 0.9), g = s.gain(0, s.out), v = s.gain(0.018, s.out); join(s.noise('pink'), b, g); s.send(g, 'slot', 0.3); join(s.noise('white'), s.band(1500, 0.6), v); s.sway(v.gain, 0.01, 0.08); yield;
        s.every(11, (t) => {
          s.env(g.gain, t, [0, 0.01, 1.9, 0.2, 4.2, 0.13, 4.7, 0.015, 5.6, 0.02, 7.2, 0.12, 9.6, 0.09, 10.4, 0.01]); s.env(b.frequency, t, [0, 260, 2, 520, 4.6, 380, 5.4, 210, 7.5, 330, 10.3, 190]);
          hit(s, 'groan', t + 4.3, 0.04, 1.7, 1400, -0.5, 0.4); hit(s, 'panel', t + 4.75, 0.08, 0.5, 900, -0.45, 0.5);
        }, { even: 0.03, first: 1 });
        /* The pipes are elsewhere in the building. What comes in here is what the hall has kept of them, through a wall that lets more through at some times than at others */
        const far = s.gain(1), wall = s.low(700); join(far, wall); s.send(wall, 'hall', 1); s.sway(wall.frequency, 260, 0.05); s.night((k, secs) => s.to(far.gain, k ? 0.8 : 1, secs * 2)); yield;
        /* a key goes down, and lets go: three of them for every note of the first two variations, that go in chords, with the ground in the pedals; and one for each of the sixteenths of the eleventh, with the ground
           over it in the great pallets */
        s.read(keys, { beat: 1.55, loose: 0.02, drop: 0.05, first: 6, rest: 14, play(m, t, secs) {
          const run = m.voice === 'run', top = m.voice === 'top', foot = m.voice === 'foot', p = clamp((m.n - 72) / 14, -0.8, 0.8), k = Math.pow(2, (m.n - 74) / 36);
          s.shot('rank', { at: t + 0.12, f: hz(m.n), dur: Math.max(0.6, secs), att: 0.03, rel: 0.25, gain: (run ? 0.044 : top ? 0.056 : foot ? 0.037 : 0.036) * s.rnd(0.85, 1.1), to: far });
          if (foot) { hit(s, 'panel', t, 0.07 * s.rnd(0.6, 1), 0.5, 700, p, 0.5, { from: 0.09 }); return; }
          for (let i = run || top ? 2 : 0; i < 3; i++) hit(s, 'crumb', t + 0.017 * i + 0.01 * s.r(), (run ? 0.13 : 0.1) * s.rnd(0.4, 1), 0.45 * k, 2800, p + 0.1 * i, 0.4);
          if (!run) for (let i = top ? 2 : 0; i < 3; i++) hit(s, 'panel', t + (top ? 0 : secs) + 0.02 * i, 0.14 * s.rnd(0.4, 1), (top ? 0.9 : 1.7) * k, 1800, p - 0.1 * i, 0.4, { from: 0.09 });
        } });
        s.always.heard = (t, f) => { if (s.over) return; hit(s, 'slam', t, 0.07, 0.7 + f / 90, 400, 0.2, 0.4); hit(s, 'air', t + 0.05, 0.3, f / 20, 1500, 0.2, 0, { from: s.rnd(0, 6), dur: 3.4, att: 0.25, rel: 2.6 }); }; return s;
      },
      /* the floors below: each is the next note of the ground and a storey lower; less of the air moves, the walls are further off, and the plant is nearer */
      *descent(s, o) {
        const l = s.low(1500), pl = s.tap(s.always.plant, 0.4), up = s.tap(s.always.ducts, 0.2), air = winds(s, l); let k = 0, f = 0, now = null; join(up, l, s.out); s.send(l, 'hall', 0.5); pl.connect(s.out); yield;
        const task = s.every(0, (t) => {
          const g = s.gain(1, l), T = 1250 / f, deep = f < 30 ? 2 : 1; if (now) s.to(now.gain, 0, 9, t); now = g; air.turn(t, f * deep, lerp(0.22, 0.1, k), T);
          for (const i of [-1, 1]) hit(s, 'duct', t + (i > 0 ? s.rnd(0.2, 1.2) : 0), 0.075 * s.rnd(0.7, 1.1), f / 37.5 * (1 + 0.0017 * i), 0, i * 0.4, 0, { to: g }); if (deep > 1) hit(s, 'duct', t + 1.5, 0.04, f / 18.75, 0, 0, 0, { to: g }); return T;
        }, { first: 0.3 });
        const go = (o, secs) => { const c = o.chamber || 0; k = c / 9; f = low(DOWN[c]); s.to(l.frequency, lerp(1500, 330, k), secs); s.to(pl.gain, lerp(0.35, 1.1, k), secs); s.to(up.gain, 0.2 * (1 - k), secs); task.next = s.now + 0.4; }; go(o, 0.05);
        s.every(34, (t) => blow(s, t, s.rnd(200, 900) * (1.3 - k), s.rnd(0.08, 0.17), { rate: s.rnd(0.7, 1.1) * lerp(1, 0.6, k) }), { first: 13 }); return { go };
      },
      /* a lock. A valve opens, and falls silent when the air on both sides of the door is even, which it never is for long; bolts; and what is behind it. A letter is a tumbler, each one deeper in the wall */
      *gate(s) {
        s.place = 'slot'; yield* through(s, [0.6, 2, 0, 0.6], 0, 210); const open = valve(s);
        const bolt = (t, k, g) => { hit(s, 'relay', t, g, 0.62 - 0.03 * k, 3000 * Math.pow(0.8, k), 0.1, 0.5); hit(s, 'joint', t + 0.05 + 0.02 * k, g * 0.9, 1.1 - 0.05 * k, 1500 * Math.pow(0.82, k), 0, 0, { send: ['hall', 0.12 + 0.06 * k] }); };
        s.every(0, (t) => { const T = s.rnd(12, 24); bolt(t, 3, 0.045); open(t + 0.08, T, s.rnd(0.09, 0.16), s.rnd(1300, 3300)); bolt(t + T + 0.7, 6, 0.04); return T + s.rnd(9, 34); }, { first: 5 });
        let had = 0; s.watch(() => { const G = K.V && K.V.gate, n = G && G.there() ? G.letters() : 0; if (n > had) bolt(s.now + 0.03, Math.min(9, n), 0.09); had = n; }, 0.1); return s;
      },
    },

    events: {
      /* a wall of panels finds its places */
      coalesce(e, me) { e.place = me.place; hit(e, 'close', 0, 0.12, e.rnd(0.93, 1.05), 0, 0, 0.14); },
      /* it is undone, and there is a draught through the opening */
      dissolve(e, me) { e.place = me.place; hit(e, 'open', 0, 0.09, e.rnd(0.93, 1.05), 0, 0, 0.14); draught(e, e.t0 + 0.5, 0.3, e.rnd(1.5, 2.1), 4.4, 1500, e.rnd(-0.5, 0.5)); },
      /* some tons on a rail, far away: over two joints, against the stop; then the room behind it is there */
      door(e) {
        const t = e.t0, g = e.gain(0, e.out), r = e.wave(g.gain, 0, 5.3); join(e.noise('pink'), e.band(150, 0.7), g); e.send(g, 'hall', 0.12); e.env(g.gain, t, [0, 0, 0.25, 0.25, 0.6, 0.45, 1.7, 0.5, 1.98, 0.1, 2.05, 0]); e.env(r, t, [0, 0, 0.4, 0.15, 1.8, 0.15, 2, 0]);
        for (const [u, v] of [[0.02, 0.05], [0.52, 0.09], [0.66, 0.07], [1.32, 0.1], [1.46, 0.07]]) hit(e, 'joint', t + u, v, 1.1, 1500, 0.3 * u - 0.3, 0.2);
        hit(e, 'slam', t + 2, 0.17, 1.25, 1100, 0.2, 0.35); hit(e, 'relay', t + 2.03, 0.06, 0.6, 2200, 0.2, 0.3); draught(e, t + 1.7, 0.34, 1.333, 6.5, 700, 0, 0.4);
      },
      /* the light of the whole structure goes over: contactors, one storey after another; by night away from us, and the hum with them, by day towards us */
      shift(e, me, k) {
        const t = e.t0, N = 14, H = 0.013, g = e.gain(0, e.out), l = [0, k ? H : 0]; join(e.osc(100, [0.5, 0.4, 0.5, 0.2, 0.3, 0.12, 0.2, 0.1, 0.12]), g);
        for (let i = 0; i < N; i++) {
          const u = 0.05 + 2.3 * Math.pow(i / N, 0.9), j = k ? i : N - 1 - i, v = Math.pow(0.8, j); l.push(u + 0.02, H * v * (k ? 1.25 : 0.8), u + 0.04, H * v * (k ? 0.8 : 1));
          hit(e, 'relay', t + u + 0.03 * e.r(), 0.12 * v, e.rnd(0.85, 1.05), 5200 * Math.pow(0.82, j), (i & 1 ? 0.3 : -0.3) * (1 - j / N), 0.25 + 0.05 * j);
        } l.push(k ? 2.8 : 6, 0); e.env(g.gain, t, l);
      },
      /* A lock is opened. Two bolts, the seal lets go, and what was held on the other side comes over us, high and thin at first and then lower and lower, until it is even; then we are in it, and far away the walls are still moving */
      arrive(e) {
        const t = e.t0 + 0.55; for (const i of [0, 1]) { hit(e, 'relay', t + 0.21 * i, 0.09, 0.6, 2600, 0.2 - 0.4 * i, 0.3); hit(e, 'joint', t + 0.04 + 0.21 * i, 0.12, 0.9, 1400, 0.2 - 0.4 * i, 0.3); }
        valve(e)(t + 0.42, 6.5, 0.24); hit(e, 'slam', t + 0.4, 0.1, 1.1, 700, 0, 0.35); hit(e, 'close', t + 0.8, 0.08, 0.85, 1500, 0, 0.4); draught(e, t + 0.8, 0.3, 1.2, 8, 900, 0, 0.4);
      },
      turn(e, me) { e.place = me.place; hit(e, 'panel', 0, 0.14, e.rnd(0.72, 0.9), 3600, e.rnd(-0.3, 0.3), 0.3); },
      /* something heavy is set down, far below */
      impact(e) { const pan = e.rnd(-0.3, 0.3); for (const [name, gain, rate] of [['slam', 0.14, 0.95], ['joint', 0.09, 0.95], ['panel', 0.1, 0.6]]) blow(e, e.t0, 330, gain, { name, rate, pan, wet: 0.4 }); },
      /* one pipe takes a breath and does not speak */
      swell(e) { draught(e, 0, 0.34, e.pick([0.9, 1.2, 1.35]), 5.2, 900, e.rnd(-0.5, 0.5), 0.3); },
      /* from one part of the building into another: the pressure on the ears, nothing else */
      passage(e) { const g = e.gain(0, e.out), l = e.low(160); join(e.noise('brown'), l, g); e.env(g.gain, e.t0, [0, 0, 0.9, 0.26, 2.8, 0]); e.env(l.frequency, e.t0, [0, 160, 0.8, 480, 2.8, 140]); },
    },
  };
};
