/* ---------- the sound of the memory ----------
   One line that is on or off. The picture has two inks and its greys are the density of dots; here a loud note is a crowd of pulses and a soft one a few, every pulse as
   high as every other, and a note does not die into silence but into single ticks. Nothing sounds that did not go through this line (bits, below).

   What is stored is a piano piece somebody heard once: Satie's first Gnossienne, on felt, small and dry: no room anywhere. It lies in a memory of 128 cells, one beat each,
   seven address lines: the four strains end to end (23 bars), and behind them nine bars of nothing. A beat is 1.024 s, sixteen refreshes of 64 ms. The rows of a real memory
   are refreshed every 7.8 us, that is 128 kHz; nine octaves below stands 250 Hz, a b, and that b is the very note the tune comes to rest on and that does not belong to its
   key. So everything is tuned to the clock, and the memory hums the b when nobody reads. By night the tune throws a shadow: its own notes turned over about that b, far
   below, so that one of them goes up as the other goes down. The two places the tune comes to rest on, the b and the f, are their own images there: that is where the two
   meet. */
const SOUND = (K) => {
  const RATE = 10000, BEAT = 1.024, LEAD = 0.09, TAU = 2 * Math.PI, { clamp, db } = K, hz = K.tune({ a: 250 * Math.pow(2, 10 / 12) }), over = (n) => 118 - n;

  /* ================================================== what is stored ================================================== */
  /* the notes, from the edition of 1913: the tune (a word after = is the little note before it), and under each bar its harmony: f minor, c minor, b flat minor */
  const A = 'r:1 c5:.5 eb5 d5:1 c5 | ', END = 'g4:1=ab4 f4:7=g4', STRAIN = [
    [A + 'b4:2=c5 b4=c5 | ' + A + 'f5:2=e5 f5=e5 | ' + A + 'b4:2=c5 g4=ab4 | g4:1=f4 g4:2.5=f4 r:.5 | ' + END, 'ffffffcff'],
    ['bb4:2=ab4 g4=ab4 | bb4=ab4 g4=ab4 | ' + END, 'bbff'],
    ['r:.5 c5 d5 e5 f5 g5 b5 g5 | f5:1 f5:3=g5 | f5:2=g5 e5=f5 | c5=db5 b4=c5 | ' + END, 'ffffff'],
    [A + 'b4:4=c5 | ' + A + 'f5:4=e5', 'ffff'],
  ].map(([air, ground]) => ({ notes: K.line(air).notes, ground, bars: ground.length })), GROUND = { f: ['f2', 'ab3', 'c4', 'f4'], c: ['c3', 'eb3', 'g3', 'c4'], b: ['bb1', 'f3', 'bb3', 'db4'] };
  const ORDER = [0, 1, 2, 1, 3, 1, 2, 1], FIRST = [0, 9, 13, 19], BARS = 23;
  /* where a cell lies: address (in beats) -> [strain, beat in it], or null where nothing was ever written */
  const lies = (a) => { const b = a >> 2; if (b >= BARS || a < 0) return null; let k = 3; while (FIRST[k] > b) k--; return [k, a - 4 * FIRST[k]]; };

  /* ---------- the line ---------- */
  /* one pulse, `wide` hertz short, at eight places between two samples: up at once, and down more slowly */
  const P = 8, dot = (sr, wide) => { const tau = sr / (TAU * wide), T = Math.ceil(tau * 11) + 1, h = new Float32Array(P * T); for (let p = 0; p < P; p++) { let s = 0; for (let i = 0; i < T; i++) { const t = (i + 1 - (p + 0.5) / P) / tau; s += h[p * T + i] = t * t * Math.exp(-t); } for (let i = 0; i < T; i++) h[p * T + i] /= s; } return { h, T }; };
  /* x, from -1 to 1, becomes pulses that are all alike. Each equal share of ink gets one dot, somewhere within that share: as in the picture's own dither the dots keep away
     from one another, no pattern is heard, and the grain lies above the notes. How dark it is follows how loud it is, a little ahead of it (the writer knows what comes).
       full   pulses in a second when it is quite black    wide   how short a pulse is, in hertz: 1400 a tap, 400 a thumb     floor   what is fainter is not written at all
       under  how much ink stands under the waves: 1 all of them, .7 only their upper parts
     The top is raised before writing, since the width of a pulse takes it away again; and what is very loud is held back */
  function* bits(x, sr, r, o) {
    const { full, wide, under, floor } = { full: 96000, wide: 1400, under: 0.75, floor: 0.018, ...o }, n = x.length, B = 24, m = Math.ceil(n / B) + 3, E = new Float32Array(m), F = new Float32Array(m);
    for (let k = 0; k < 2; k++) { const a = Math.exp(-TAU * wide / sr); let p = 0; for (let i = 0; i < n;) { for (const e = Math.min(n, i + 60000); i < e; i++) { const v = x[i]; x[i] = (v - a * p) / (1 - a); p = v; } yield; } }
    for (let i = 0; i < n;) { for (const e = Math.min(n, i + 60000); i < e; i++) { const v = Math.abs(x[i]), j = (i / B) | 0; if (v > E[j]) E[j] = v; } yield; }
    const up = Math.exp(-B / sr / 0.004), dn = Math.exp(-B / sr / 0.07); for (let j = 1; j < m; j++) E[j] = Math.max(E[j], E[j - 1] * dn); for (let j = m - 2; j >= 0; j--) E[j] = Math.max(E[j], E[j + 1] * up); for (let j = 2; j < m - 2; j++) F[j] = (E[j - 2] + 2 * E[j - 1] + 3 * E[j] + 2 * E[j + 1] + E[j + 2]) / 9; yield;
    const { h, T } = dot(sr, wide), y = new Float32Array(n + T), g = full / sr / 2; let a = 0, th = r();
    for (let i = 0; i < n;) {
      for (const e = Math.min(n, i + 9000); i < e; i++) {
        const q = i / B, j = q | 0, f = F[j] + (F[j + 1] - F[j]) * (q - j), l = f > 0.4 ? (0.26 + f * 0.35) / f : 1, b = Math.max(0, f * l * under - floor), v = b > 0 ? Math.max(0, (b + x[i] * l) * g) : 0; let z = a + v;
        while (z >= th) { const c = Math.max(0, Math.min(P - 1, ((th - a) / v * P) | 0)) * T; for (let t = 0; t < T; t++) y[i + t] += h[c + t]; z -= 1; a -= 1; th = r(); } a = z;
        y[i] -= b * g;   /* the ink that lies under the waves would be a thump at every blow */
      } yield;
    }
    return y.subarray(0, n);
  }

  /* ---------- the piano ---------- */
  /* one string of it, softly struck through felt. Measured on a grand: such a note falls by 20 to 35 dB in its first second and by 3 to 5 in each one after that, it takes ten
     milliseconds to rise, and no two of its partials agree. The stiffness is that of Bensa and others (2003) */
  function* string(n, sr, r) {
    const f0 = hz(n), u = (n - 60) / 12, B = 3.6e-4 * Math.pow(2, 1.1 * u), fall = 28 * Math.pow(2, 0.5 * u), felt = 520 * Math.pow(2, 0.45 * u), steep = 9 + 4 * clamp((n - 42) / 30), d = new Float32Array(Math.round(sr * 5)), up = Math.round(sr * (n < 48 ? 0.014 : 0.009)); let top = 0;
    for (let k = 1; k < 30; k++) {
      const f = k * f0 * Math.sqrt(1 + B * k * k), q = Math.pow(f / 128, 2.6), a = db(-steep * Math.log2(k) + (k > 1 ? 11 * (r() - 0.62) : 0)) / Math.sqrt(1 + Math.pow(f / felt, 2)) * q / (1 + q), quick = 60 / (fall * (0.6 + 0.9 * r()) * (1 + 0.04 * k)), late = 60 / (2.5 + 4 * r()), left = 0.07 * (0.5 + r()), c = (0.25 + 0.9 * r()) / 2400;
      if (f > 4200) break; if (a < 2e-4) continue; K.ring(d, sr, f * Math.pow(2, -c), a * 0.62, quick, 0, 0); K.ring(d, sr, f * Math.pow(2, c), a * 0.38, quick, 0, 0); K.ring(d, sr, f * (1 + 2e-4 * (r() - 0.5)), a * left, late, 1.2, 0); yield;
    }
    for (let i = 0; i < up; i++) d[i] *= 0.5 - 0.5 * Math.cos(Math.PI * i / up); for (let i = 0; i < d.length; i++) top = Math.max(top, Math.abs(d[i])); for (let i = 0; i < d.length; i++) d[i] /= top; return d;
  }
  /* the blow itself: the key on its bed, heard through the board (whose lowest mode is near 90 Hz), and the felt */
  function blow(sr, r) {
    const d = new Float32Array(Math.round(sr * 0.26)); for (const [f, a, t] of [[92, 0.4, 0.2], [148, 0.34, 0.15], [226, 0.3, 0.12], [318, 0.24, 0.1], [455, 0.15, 0.07], [612, 0.08, 0.05]]) K.ring(d, sr, f * (0.94 + 0.12 * r()), a * (0.6 + 0.8 * r()), t, 0, 0);
    let y = 0, z = 0; for (let i = 0; i < sr * 0.06; i++) { y += (r() * 2 - 1 - y) * 0.28; z += (y - z) * 0.28; d[i] += z * 0.9 * Math.exp(-i / sr / 0.011) * Math.min(1, i / sr / 0.002); } return d;
  }
  /* puts notes [number, seconds, how long, how loud] into x. It is the same piano every time, so each of its strings is made once; a finger that leaves lets its damper fall */
  const STRINGS = {};
  function* play(x, list, sr, r) {
    for (const [n, at, len, v] of list) {
      const s = STRINGS[n] || (STRINGS[n] = yield* string(n, sr, K.rng(n * 977))), b = blow(sr, r), i0 = Math.round(at * sr), off = (len + 0.12) * sr, w = 1 / (sr * (n < 50 ? 0.13 : 0.085)); let e = 1;
      for (let i = 0; i < s.length && i0 + i < x.length; i++) { if (i > off) { e -= e * w; if (e < 1e-3) break; } x[i0 + i] += s[i] * v * e; } for (let i = 0; i < b.length && i0 + i < x.length; i++) x[i0 + i] += b[i] * v * 0.2; yield;
    }
  }
  /* bars [from, to) of a strain, as it is played: the little note on the beat and the great one just after it, the chord from the bottom up and never quite together. few: 1 without the bass, and the
     chords half as loud; 2 the tune alone */
  function* bars(k, from, to, dark, sr, r, few) {
    const { notes, ground } = STRAIN[k], x = new Float32Array(Math.round((LEAD + (to - from) * 4 * BEAT + 1.1) * sr)), l = [], put = (n, at, len, v, late) => l.push([dark ? over(K.num(n)) : K.num(n), LEAD + (at - from * 4) * BEAT + late, len * BEAT, v]);
    for (const n of notes) { if (n.at < from * 4 || n.at >= to * 4) continue; const v = (0.62 + 0.1 * r()) * (n.dur < 1 ? 0.9 : 1); if (n.w) put(n.w, n.at, 0.4, v * 0.5, 0); put(n.n, n.at, n.dur, v, n.w ? 0.085 + 0.02 * r() : 0.012 * r()); }
    for (let i = from; i < to; i++) { const [low, ...on] = GROUND[ground[i]]; if (!few) put(low, 4 * i, 4, 0.52, 0); if (few < 2) for (const [b, len, v] of [[1, 2, 0.3], [3, 1, 0.24]]) on.forEach((n, j) => put(n, 4 * i + b, len + 0.1, v * (few ? 0.5 : 1) * (0.85 + 0.3 * r()), 0.012 + 0.017 * j + 0.012 * r())); }
    yield* play(x, l, sr, r); let top = 0; for (let i = 0; i < x.length;) { for (const e = Math.min(x.length, i + 60000); i < e; i++) top = Math.max(top, Math.abs(x[i])); yield; } for (let i = 0; i < x.length;) { for (const e = Math.min(x.length, i + 60000); i < e; i++) x[i] /= top; yield; } return x;
  }
  const kept = (secs, f, o) => K.draw(secs, function* (d, sr, r) { const y = yield* f(sr, r, Math.round(secs * sr)); d[0].set(y.subarray(0, d[0].length)); }, { rate: RATE, ...o });
  /* a strain, both hands; and its shadow, which is that of the tune alone */
  const strain = (k, low) => kept(LEAD + STRAIN[k].bars * 4 * BEAT + 1.1, function* (sr, r) { return yield* bits(yield* bars(k, 0, STRAIN[k].bars, low, sr, r, low ? 2 : 0), sr, r); });
  /* The way down is a way nearer: the fourth strain, which has the fewest notes, at a quarter of the clock, at a sixteenth, and so on, while a pulse stays a pulse. At first it is the tune, lower and slower; then a purr as fast as
     the tune is high; then one note alone, the b, of which one hears every single wave, and the little note before it is a slow beat; and at last a few pulses on each crest. [where it begins, which voices, how many pulses, how wide] */
  const near = (i, dark) => kept(33.6, function* (sr, r, m) {
    const [t0, few, full, wide] = [[LEAD + 0.97 * BEAT, 1, 20000, 1000], [LEAD + 0.97 * BEAT, 2, 2600, 900], [LEAD + 3.98 * BEAT, 2, 340, 800], [LEAD + 4.3 * BEAT, 2, 76, 760]][i - 1], x = yield* bars(3, 0, 2, dark, RATE, r, few), y = new Float32Array(m), k = RATE / sr / Math.pow(4, i); let p = t0 * RATE, top = 0;
    for (let j = 0; j < m; j++) { const q = p | 0; y[j] = q + 1 < x.length ? x[q] + (x[q + 1] - x[q]) * (p - q) : 0; top = Math.max(top, Math.abs(y[j])); p += k; if (j % 40000 === 0) yield; } for (let j = 0; j < m; j++) { y[j] *= (i > 3 ? 1 - 0.85 * j / m : 1) / top; if (j % 40000 === 0) yield; } return yield* bits(y, sr, r, { full, wide, under: 0.6, floor: 0.02 });
  }, { rate: [5000, 4000, 4000, 3000][i - 1] });
  /* one note alone, with few pulses: one can count the last of them */
  const note = (n) => ({ f: hz(n), ...kept(4.6, function* (sr, r, m) { const x = new Float32Array(m); yield* play(x, [[n, 0, 4.4, 0.8]], sr, r); return yield* bits(x, sr, r, { full: 40000, floor: 0.035 }); }) });
  /* a tone that is kept up: partials that beat so slowly that all of them come round after `secs` */
  function* stay(f, secs, sr, m, law) { const x = new Float32Array(m), a = [1, 0.34, 0.2, 0.05, 0.07]; for (let i = 0; i < 5; i++) for (const e of [0, 1 + (i & 1)]) { const w = TAU * (f * (i + 1) + e / secs) / sr, g = a[i] * (e ? 0.4 : 0.6) * 0.42; let p = i * 1.3 + e; for (let j = 0; j < m;) { for (const z = Math.min(m, j + 12000); j < z; j++) { x[j] += Math.sin(p) * g * (law ? law[1][j] : 1); p += w * (law ? law[0][j] : 1); } yield; } } return x; }
  const core = (n) => ({ f: hz(n), ...kept(4.096, function* (sr, r, m) { return yield* bits(yield* stay(hz(n), 4.096, sr, m), sr, r, { full: 26000, wide: 1100, under: 1, floor: 0 }); }, { rate: 8000, loop: true, whole: true }) });
  /* a cell that was not refreshed in time: it holds, sinks by a quarter of a tone, and then goes, slowly, fast, and slowly again, as such cells do */
  const stuck = (n) => ({ f: hz(n), ...kept(7, function* (sr, r, m) { const p = new Float32Array(m), a = new Float32Array(m); for (let i = 0; i < m; i++) { const t = i / sr; p[i] = Math.pow(2, -50 / 1200 * Math.pow(t / 6, 2)); a[i] = Math.min(1, t / 0.5) / (1 + Math.exp((t - 4.6) / 0.42)); if (i % 9000 === 0) yield; } return yield* bits(yield* stay(hz(n), 7, sr, m, [p, a]), sr, r, { full: 30000, wide: 1100, under: 1, floor: 0.004 }); }, { rate: 8000 }) });
  /* pulses at the moments that are given, in seconds */
  const taps = (secs, wide, f, o) => kept(secs, function* (sr, r, m) { const { h, T } = dot(sr, wide), y = new Float32Array(m); let i = 0; for (const t of f(r)) { const q = Math.floor(t * sr * P), s = Math.floor(q / P), c = (q - s * P) * T; if (s >= 0 && s < m) for (let j = 0; j < T; j++) if (s + j < m) y[s + j] += h[c + j]; else if (o && o.loop) y[s + j - m] += h[c + j]; if (++i % 4000 === 0) yield; }
    const k = Math.exp(-TAU * 60 / sr); let a = 0, b = 0; for (let q = o && o.loop ? 0 : 1; q < 2; q++) { if (q) yield; for (let j = 0; j < m; j++) { const v = y[j]; b = k * (b + v - a); a = v; if (q) y[j] = b; } } return y; }, o);
  /* the rows as they are refreshed: like a clock, but for one now and then that has to wait. c: how many times slower by half */
  const rows = (c) => taps(4.096, 620 - 40 * c, function* (r) { const n = 1024 >> c; for (let i = 0; i < n; i++) yield (i + 0.5 + (r() - 0.5) * 0.05 + (r() < 0.03 ? 0.3 * r() : 0)) * 4.096 / n; }, { rate: 8000, loop: true, whole: true });
  /* as many pulses as before, but anyhow, and more and more evenly: a noise becomes a tone. law(t) -> [how far each is from its place, in places; how many there are, 0..1] */
  const drift = (secs, law) => taps(secs, 900, function* (r) { const n = secs * 250; for (let i = 0; i < n; i++) { const [j, k] = law(i / n); if (r() < k) yield (i + 0.5 + (r() - 0.5) * j) / 250; } });
  const ease = (k) => k * k * (3 - 2 * k), PHI = (1 + Math.sqrt(5)) / 2;
  /* the metal: one wave that bends another, and they stand as 1 to the number that has this letter; the reflections move the ratio a little, and every partial slides against the others */
  const metal = (i) => kept(6.6, function* (sr, r, m) { const x = new Float32Array(m), f = hz([59, 55, 63, 67][i]), q = r() * 6; let a = 0, b = 0; for (let j = 0; j < m; j++) { const t = j / sr, e = Math.max(0, Math.min(1, t / 0.18, (6.5 - t) / 0.9)) * Math.exp(-t / 1.7), bend = PHI * (1 + 0.014 * Math.sin(TAU * 0.21 * t + q) * ease(clamp(t / 2))); a += TAU * f / sr; b += TAU * f * bend / sr; x[j] = 0.7 * e * Math.sin(a + (0.35 + 2.1 * ease(clamp(t / 0.9)) * Math.exp(-t / 2.3)) * Math.sin(b)); if (j % 12000 === 0) yield; } return yield* bits(x, sr, r, { full: 64000, wide: 1300, under: 0.9, floor: 0.008 }); });

  /* ================================================== reading ================================================== */
  /* The piece bar by bar, its strains in their order and each of them once (only the music says them twice, as they are printed): [bar, which of the eight, whether it ends there].
     at: where one is in it. That is one place for all rooms: who walks through the house walks through the piece; and it is kept while another world is on: who comes back finds the next strain.
       i, c   the bar, and the beat in it    ill, left   which address line is bad just now, -1 none, and for how many bars it stays so    step   the same as i, for the deep chambers
       low    whether the shadow has been there first    again   whether this strain is being said for the second time */
  const TAPE = ORDER.flatMap((k, j) => Array.from({ length: STRAIN[k].bars }, (_, i) => [FIRST[k] + i, j, i === STRAIN[k].bars - 1])), at = K.keep({ i: 0, c: 0, ill: -1, left: 14, low: false, again: false, step: 0 });
  const on = (beats) => { at.c += beats; while (at.c > 3) { at.c -= 4; if (++at.i === TAPE.length) { at.i = 0; at.low = false; } } }, opens = () => !at.i || TAPE[at.i - 1][1] !== TAPE[at.i][1], next = () => { while (!TAPE[at.i][2]) at.i++; at.c = 0; at.again = false; on(4); };
  /* as many bars as are read in one breath: two, or three where one would be left over */
  const page = () => { let n = 1; while (!TAPE[at.i + n - 1][2]) n++; return n === 3 ? 3 : Math.min(2, n); };
  /* the reader is in one room at a time (who), and the bar that was begun in the last one is over at a certain moment (due); fresh: nothing has been read yet, the memory has to be written first */
  let who = null, due = 0, lost = 0, fresh = true; if (at.again || at.c || !opens()) next();
  /* what the tune holds at an address; and how high one pulse stands, everywhere: a tick of the head is one, a chord is ten thousand of them */
  const sings = (a) => { const p = lies(a); if (!p) return 59; let n = 60; for (const q of STRAIN[p[0]].notes) if (q.at < p[1] + 1) n = q.n; return n; }, BIT = 0.0106, turned = (s, n) => (s.dark ? over(n) : n);
  /* n beats from an address on, or their shadow. The joint lies just before the beat: one cell goes while the next one comes */
  const read = (s, a, n, t, o, low) => { const p = lies(a), k = o.rate || 1; return p ? s.shot((low ? 'n' : 'd') + p[0], { rel: LEAD, ...o, at: t - LEAD / k, from: p[1] * BEAT, dur: (n * BEAT + LEAD) / k, att: LEAD }) : 0; };

  /* What a screen reads from: the tune lies in one bank and its shadow in the other, and by day the shadow's is shut. By night the refresh has stopped: the bits leak away until the row of light comes by again, every `pass` seconds, as in the
     picture; it sets out when the screen does. What is written the right way up is strong and only gets thinner; the shadow is seen while the light goes by, and then it is gone. first: what the screen waits for, if that is not the piece */
  const DEEP = 0.5, memory = (s, gain, first, pass, top) => {
    const out = s.gain(gain, s.out), high = top || 4800, air = s.low(high), tune = s.gain(1), few = s.gain(0), dusk = s.low(Math.min(high, 1200)), low = s.gain(0), all = s.gain(0); let l = null, light = null; pass = pass || 9.54; if (at.again) next(); const k0 = ORDER[TAPE[at.i][1]];
    tune.connect(air).connect(out); few.connect(tune.gain); low.connect(dusk).connect(out); all.connect(low.gain);
    for (const n of (first ? [(s.dark ? 'n' : 'd') + first] : s.dark ? ['n' + k0, 'd' + k0] : ['d' + k0]).concat(s.dark ? 'light' : [], fresh ? 'write' : [])) s.asks(n, {}, () => {});
    light = s.every(0, (t) => { if (!s.dark) return 3600; s.shot('light', { at: t, gain: BIT * 1.1 }); return pass; }, { first: 0 });
    s.night((k, secs) => {
      s.to(tune.gain, k ? 0.66 : 1, secs); s.to(few.gain, 0.34 * k, secs); s.to(all.gain, DEEP * k, secs); s.to(air.frequency, k ? Math.min(high, 2200) : high, secs); light.next = s.now + 0.05;
      if (k) { if (l) l.disconnect(); l = s.loop('leak', { from: 0, rate: 9.54 / pass }); l.connect(few); l.connect(all); }
    });
    return {
      out, low: (a, n, t, o) => read(s, a, n, t, { ...o, to: low }, true), read: (a, n, t, o) => { read(s, a, n, t, { ...o, to: low }, true); return read(s, a, n, t, { ...o, to: tune }); },
      shot: (name, o) => s.shot(name, s.dark ? { ...o, gain: 1.35 / DEEP, to: low } : { ...o, to: tune }),
      /* reads for ever: fn(t) says how long it takes, or 0 if what it wants has not been made yet. Who comes from another room goes on when the bar that was begun there is over */
      go: (fn, first) => {
        const wait = fresh ? 3.7 : Math.max(first === undefined ? 0.4 : first, Math.min(due - s.t0, 4.5)); who = s; fresh = false;
        return s.every(0, (t) => { if (who !== s) { if (!who.over) return 0.4; who = s; } let n = fn(t); if (n) lost = 0; else { n = BEAT; if (++lost > 30) { lost = 0; on(4); } } due = t + n; return n; }, { first: wait });
      },
    };
  };
  /* The refresh, which is the b. Where memories have been listened to it is faintest while they are read, since every reading makes it wait, and stands clear when nobody asks anything. By night it is not there */
  const hum = (s, v, c) => { const g = s.gain(1), n = s.gain(v, s.out); s.loop('rows' + (c || 0)).connect(g).connect(n); s.sway(g.gain, 0.1, 0.09); s.night((k, secs) => s.to(n.gain, k ? 0 : v, secs)); return { busy: (t, secs) => { s.to(g.gain, 0.14, 0.6, t); s.then(g.gain, 1, 3, t + secs); } }; };
  const tick = (s, t, pan, v) => s.shot('tap', { at: t, gain: BIT * (v || 1) * (pan ? 1.41 : 1), pan });   /* to one side it is as strong as it is in the middle */

  return {
    bakes: {
      tap: [1400, 1400, 1250].map((w, i) => taps(0.03, w, () => [0.002 + 0.0004 * i])),
      /* the memory written row by row, until the rows are a tone: the first thing that is heard */
      write: taps(4.2, 900, function* (r) { for (let i = 0; i < 1050; i++) { const t = i / 250; if (r() < 0.012 + 0.988 * Math.pow(clamp(t / 3), 3.2)) yield t + 0.002 + 0.0003 * r(); } }),
      d0: strain(0), rows0: rows(0), note: [41, 46, 51, 56, 61, 66, 71, 76].map(note), d1: strain(1), d2: strain(2), d3: strain(3),
      n0: strain(0, true), n1: strain(1, true), n2: strain(2, true), n3: strain(3, true),
      stuck: [41, 47, 53, 66, 72, 78].map(stuck), metal: K.some(4, metal), core: [47, 59, 71].map(core),
      /* loose bits; the picture that comes, and that goes */
      dust: taps(7.3, 1150, function* (r) { for (let t = 0; t < 7.3;) { t -= Math.log(1 - r()) / (70 + 60 * Math.sin(t * 2.6)); yield t % 7.3; } }, { loop: true, whole: true }),
      order: drift(3, (k) => [5 * Math.pow(1 - ease(clamp(k / 0.6)), 2), ease(clamp(k / 0.3))]),
      loss: drift(2.6, (k) => [5 * Math.pow(ease(clamp(k / 0.7)), 1.5), Math.pow(1 - k, 1.7)]),
      /* thirty-two rows run through; the arm that sets out, hurries and arrives */
      bank: K.some(4, (i) => taps(0.42, 1000, function* (r) { for (let j = 0; j < 32; j++) yield 0.004 + (0.2 + 0.03 * i) * Math.pow(j / 31, 1.7) + 0.007 * r(); yield 0.31 + 0.02 * i; })),
      seek: K.some(4, (i) => taps(1.2, 900, function* (r) { const n = 9 + 5 * i; for (let j = 0; j < n; j++) yield 0.01 + 1.12 * (0.5 - Math.asin(1 - 2 * (j + 0.5) / n) / Math.PI) + 0.004 * r(); })),
      /* the eye: two lines a tritone above and below the b change places */
      cross: kept(3, function* (sr, r, m) { const x = new Float32Array(m); for (const q of [6, -6]) { let p = 0; for (let j = 0; j < m; j++) { const t = j / sr; p += TAU * hz(59 + q * Math.cos(Math.PI * ease(clamp((t - 0.25) / 2.2)))) / sr; x[j] += 0.4 * Math.sin(Math.PI * clamp(t / 3)) * (Math.sin(p) + 0.25 * Math.sin(2 * p)); if (j % 4000 === 0) yield; } } return yield* bits(x, sr, r, { full: 40000, wide: 1100, under: 1, floor: 0.01 }); }),
      /* by night: which bits are still there. A row of light comes down in 2.6 s and writes them again; then they go, a few, then many */
      leak: K.draw(9.54, function* (d, sr, r) { const D = d[0]; for (let i = 0; i < D.length; i++) { const t = i / sr, k = t < 2.6 ? 0.1 + 0.88 * ease(t / 2.6) : 0.98 - 0.88 * ease(clamp((t - 2.9) / 6.4)); D[i] = r() < k ? 1 : 0; if (i % 12000 === 0) yield; } }, { rate: 8000, raw: true, loop: true, whole: true }),
      light: taps(2.7, 700, function* (r) { for (let i = 0; i < 338; i++) { const k = i / 338, e = Math.sin(Math.PI * k); if (r() < e * e) yield (i + 0.5 + (r() - 0.5) * 2.4 * (1 - e)) / 125; } }),
      ...Object.fromEntries([1, 2, 3, 4, 5, 6].map((c) => ['rows' + c, rows(c)])), ...Object.fromEntries([1, 2, 3, 4].flatMap((i) => [['d_' + i, near(i)], ['n_' + i, near(i, true)]])),
    },
    /* the hand: loose bits while it moves; and a door that is reached for says the note of its letter: seven of them, and the scale has seven */
    always(w) {
      let on = -1; w.pointer(({ x, v }, t) => { if (v > 0.06 && w.chance(0.4 + 0.4 * v)) w.shot('dust', { at: t, from: w.rnd(0, 6.8), dur: 0.12 + 0.2 * v, att: 0.02, rel: 0.09, gain: BIT * (2.1 + 2.1 * v), pan: (x - 0.5) * 1.2 }); });
      w.watch((S) => { const f = S.focus; if (f === on) return; on = f; if (f >= 0 && f < 7) w.shot('note', { f: hz(turned(w, [65, 67, 68, 71, 72, 74, 75][f])), gain: 0.039 }); }, 0.1);
    },

    scenes: {
      /* The piece, and now and then it is read wrong. That is not chance: one address line is bad, and for two or three bars it changes the beats within a bar, or the bars in pairs or in fours, or sends the reader to where nothing is; or the
         counter stays where it is, and one cell is held until it has leaked away. Then it is well again, and for a minute it is only music. By night the piece begins with the first bar of its shadow alone, and comes up out of it */
      home(s) {
        const m = memory(s, 0.13), h = hum(s, 0.045); let struck = -9, soft = 0.7; at.c = 0;
        const metal = (t, v) => { if (t - struck > 8) { struck = t; s.shot('metal', { at: t, gain: v, rate: s.dark ? 0.75 : 1 }); } };
        m.go((t) => {
          const [bar, , end] = TAPE[at.i], a = 4 * bar; if (s.dark && !at.i && !at.low) { at.low = m.low(a, 4, t, { gain: 1.6 }) > 0; return at.low ? 4 * BEAT : 0; }
          if (--at.left < 0) { at.ill = at.ill < 0 ? s.pick([0, 1, 2, 2, 3, 4, 6]) : -1; at.left = at.ill < 0 ? s.pick([12, 15, 18]) : s.pick([2, 3]); }
          const bad = at.ill >= 0 && s.chance(0.75) ? 1 << at.ill : 0, one = bad > 0 && bad < 4, to = one ? a : a ^ bad, rest = end ? (at.i === TAPE.length - 1 ? 4 : +s.chance(0.4)) : 0, o = { gain: soft }; let ok = 1;
          if (one) for (let i = 0; i < 4; i++) ok = m.read(a + (i ^ bad), 1, t + i * BEAT, o); else ok = m.read(to, rest && to === a ? 5 : 4, t, rest ? { ...o, rel: 0.9 } : o);   /* before a rest it is left to ring */
          if (!ok && lies(to)) { at.left++; return 0; } on(4); if (!ok) { soft = 0.7; return 4 * BEAT; } soft = 1; for (let i = 0; i < 4; i++) tick(s, t + i * BEAT - 0.064); h.busy(t, 4 * BEAT);
          if (rest) { if (s.chance(0.7)) metal(t + 6 * BEAT, 0.035); soft = 0.7; return 4 * (1 + rest) * BEAT; }
          if (at.ill < 0) return 4 * BEAT; if (s.chance(0.3)) { s.shot('stuck', { f: hz(turned(s, sings(to + 3))), at: t + 3.2 * BEAT, gain: 0.024 }); soft = 0.7; return 9 * BEAT; } if (at.i > 1 && s.chance(0.2)) at.i -= 2; return 4 * BEAT;
        }, 0.9);
        s.every(53, (t) => metal(t, 0.024), { even: 0.4, first: 26 }); s.pointer(({ x, y, v }, t) => { if (v > 0.15 && Math.hypot(x - 0.5, y - 0.5) < 0.17) metal(t, 0.02); });
      },
      /* a page is two bars, whole and right; then the bank is switched. Some pages were never written */
      book(s) {
        const m = memory(s, 0.132), h = hum(s, 0.045); at.c = 0;
        m.go((t) => {
          const n = page(), len = 4 * n * BEAT; if (s.chance(0.1)) { s.shot('bank', { at: t + 6 * BEAT, gain: BIT * 1.6 }); return 7 * BEAT; }
          if (!m.read(4 * TAPE[at.i][0], 4 * n, t, { rel: 0.8 })) return 0; on(4 * n); h.busy(t, len); s.shot('bank', { at: t + len + 2 * BEAT, gain: BIT * 2.2, pan: 0.25 }); return len + s.pick([3, 3, 4, 5]) * BEAT;
        });
      },
      /* rows and columns: a tick on the left says the row, one on the right the column, as many sixty-fourths of a second later as it has number, and what lies where they cross is heard for a beat or two. So it goes on cell by cell, and now and then something
         is looked up far off: the arm has to travel, and comes back. Under it the platter turns */
      archive(s) {
        const m = memory(s, 0.17, 0, 5.24, 3000), h = hum(s, 0.035), g = s.gain(0.042, s.out), U = 0.064; s.loop('dust').connect(s.low(420)).connect(g); s.wave(g.gain, 0.032, 1 / 4.096);
        m.go((t) => {
          const far = s.chance(0.24), a = far ? Math.floor(s.r() * 4 * BARS) : 4 * TAPE[at.i][0] + at.c, c = 1 + (a & 7), n = s.pick([1, 1, 2]); let w = t; if (far) { s.shot('seek', { at: w, gain: BIT * 1.8, pan: s.rnd(-0.4, 0.4) }); w += 20 * U; }
          tick(s, w, -0.85, 2); tick(s, w + c * U, 0.85, 2); w += (c + 2) * U; if (!m.read(a, n, w, { rel: 0.55 })) return 0; h.busy(w, n * BEAT); if (!far) on(n); return w - t + (16 * n + s.pick([6, 10, 14, 22])) * U;
        });
      },
      /* Ferrite cores on two wires each: a word of five bits, and each bit is a note or its neighbour. All ones are f, a flat, c and e flat, all noughts e, g, b and d, and between them lie thirty others. Half a current in one wire
         does nothing (a tick on one side); where two meet, a core is read, and that empties it; then it is written again, the same or the other. What nobody reads sinks. Never more than three are kept at once */
      wall(s) {
        hum(s, 0.021); const NET = [40, 52, 59, 67, 74], net = NET.map((n, i) => {
          const v = [0.093, 0.17, 0.187, 0.148, 0.086][i], g = s.gain(i % 2 ? 0 : v, s.out), l = s.loop('core', { f: hz(n + 1) }), from = [47, 59, 71].reduce((a, b) => (Math.abs(b - n - 1) < Math.abs(a - n - 1) ? b : a)), c = { v, g, l, up: 1, on: !(i % 2) }; l.connect(g); s.sway(g.gain, v * 0.25, 0.05 + 0.017 * i);
          c.rate = () => hz(s.dark ? over(NET[4 - i] + c.up) : n + c.up) / hz(from); return c;   /* by night the word is turned over: each core takes what the one opposite held, seen in the mirror */
        });
        s.night((k, secs) => { for (const c of net) s.to(c.l.playbackRate, c.rate(), secs); });
        s.every(3.7, (t) => {
          const on = net.filter((c) => c.on).length, c = s.pick(net.filter((q) => (on > 2 ? q.on : on < 2 ? !q.on : 1))); if (s.chance(0.6)) tick(s, t - s.rnd(0.3, 0.7), s.pick([-0.9, 0.9]), 1.4); tick(s, t, -0.9, 1.8); tick(s, t, 0.9, 1.8);
          if (s.chance(0.62)) c.up ^= 1; c.on = c.on ? on < 3 && s.chance(0.6) : true; s.to(c.g.gain, 0, 0.04, t); s.to(c.l.playbackRate, c.rate(), 0.01, t + 0.06); if (c.on) s.then(c.g.gain, c.v, 0.12, t + 0.09); s.then(c.l.playbackRate, c.rate() * Math.pow(2, -28 / 1200), 14, t + 0.4);
        }, { even: 0.3, first: 1 });
      },
      /* one closed tape that goes past eight heads, each in another place and at another distance; they have the time in common */
      forum(s) {
        const m = memory(s, 0.17, 0, 5.24), ALL = 4 * TAPE.length, HEADS = Array.from({ length: 8 }, (_, i) => ({ late: Math.round(i * 4.5), pan: [-0.8, 0.45, -0.3, 0.85, 0.1, -0.6, 0.65, -0.05][i], low: [900, 1500, 2600, 700, 3200, 1200, 1900, 600][i], v: [0.5, 0.6, 0.7, 0.42, 0.8, 0.5, 0.6, 0.45][i] })); let i = 0, b = 0; hum(s, 0.024);
        m.go((t) => {
          const p = HEADS[i % 8]; if (s.chance(0.52 + 0.42 * Math.sin(b * 0.21))) { let q = (4 * at.i + at.c - p.late + ALL) % ALL, u = t, n = s.pick([2, 3, 4, 6]); while (n > 0) { let e = q >> 2; const bar = TAPE[e][0]; while (!TAPE[e][2]) e++; const k = Math.min(n, 4 * (e + 1) - q); m.read(4 * bar + (q & 3), k, u, { pan: p.pan, low: p.low, gain: p.v, rel: 0.25 }); u += k * BEAT; n -= k; q = (q + k) % ALL; } }
          on(1); i += s.pick([1, 3, 3, 5]); b++; return BEAT;
        }, 0.6);
      },
      /* all of it, in its order, and right: for once. Every strain is said twice, the second time softer */
      music(s) {
        const m = memory(s, 0.135); at.c = 0;
        m.go((t) => { const [bar, j, end] = TAPE[at.i], v = at.again ? 0.74 : 1; if (!m.read(4 * bar, end ? 5 : 4, t, end ? { gain: v, rel: 1 } : { gain: v })) return 0; if (!end) on(4); else if ((at.again = !at.again)) while (!opens()) at.i--; else on(4); return (end && !at.again && j === ORDER.length - 1 ? 14 : 4) * BEAT; });
      },
      /* the way down. The rows are refreshed half as often in each chamber: a tone, a flutter, single taps; and after the first two, where the piece still goes on, two bars of it are left to fewer and fewer pulses, and to longer silences */
      descent(s, o) {
        const c = o.chamber || 0, i = c >> 1, k = c & 1 ? 0.5 : 1, m = memory(s, [0.12, 0.11, 0.088, 0.113, 0.127][i], i ? '_' + i : 0, 9.54, 4800 * Math.pow(2, -c / 6)), h = c < 7 ? hum(s, 0.035 + 0.0057 * c, c) : null; at.c = 0; if (!h) s.every(0.256 * Math.pow(2, c - 6), (t) => { if (!s.dark) s.shot('tap', { at: t, gain: BIT * 4, rate: 0.35 }); }, { even: 0 });
        m.go((t) => {
          if (!i) { const n = page(), z = m.read(4 * TAPE[at.i][0], 4 * n, t, { rate: k, rel: 0.7 }); if (!z) return 0; on(4 * n); if (h) h.busy(t, z - t - 1); return z - t + s.rnd(2, 5 + c); }
          const n = at.step++, from = [0, 0, i > 1 ? 16.4 : 12.3, 8.2][(n + (n >> 2)) % 4], z = m.shot((s.dark ? 'n' : 'd') + '_' + i, { at: t - LEAD, from, dur: Math.min(s.pick([16.5, 25, 33.4]), 33.6 - from) / k, rate: k, att: LEAD, rel: 1.5 }) || t + 8; if (h) h.busy(t, z - t - 1); return z - t + s.rnd(2, 5 + c);
        }, 1.2);
        /* while the visitor's gesture goes on, loose bits gather; when it is done they are gone, and `coalesce` has made a tone of them */
        const g = s.gain(0, s.out); s.loop('dust', { rate: k }).connect(s.low(1300)).connect(g); s.watch((S) => { const q = clamp(S.gesture || 0); s.to(g.gain, 0.255 * q * (1 - q), 0.5); }, 0.25);
      },
      /* a comparison. On the left what is stored, on the right what is given: it looks for the place, and as it comes near the two beat more and more slowly; when they are one they stand in the middle of the head, and the noise holds its breath */
      gate(s) {
        const side = (p) => { const n = s.pan(p); n.connect(s.out); return s.gain(0.17, n); }, one = s.loop('core', { f: hz(59) }), two = s.loop('core', { f: hz(59) }), low = s.loop('core', { f: hz(47) }), noise = s.gain(0.09, s.out), air = s.low(900); one.connect(side(-0.8)); two.connect(side(0.8)); low.connect(s.gain(0.08, s.out));
        s.loop('dust').connect(air).connect(noise); s.loop('dust', { rate: 0.83 }).connect(air); s.sway(air.frequency, 320, 0.13); s.night((k, secs) => { for (const q of [one, low]) s.to(q.playbackRate, k ? 0.5 : 1, secs); });
        s.every(0, (t) => {
          const b = s.dark ? 0.5 : 1, right = s.chance(0.4), from = s.pick([-2, -1, 1, 2]), near = right ? 0 : s.pick([-0.35, 0.22, 0.4]); tick(s, t, 0.9, 2); s.to(two.playbackRate, b * Math.pow(2, from / 12), 0.02, t); s.then(two.playbackRate, b * Math.pow(2, near / 12), 3.4, t + 0.9);
          s.to(noise.gain, 0.09, 1, t); if (right) { tick(s, t + 5.12, -0.9, 2); tick(s, t + 5.12, 0.9, 2); s.then(noise.gain, 0.011, 0.4, t + 5.12); } else { tick(s, t + 5.12, -0.9, 2); tick(s, t + 5.18, 0.9, 2); } return right ? 9.216 : 7.168;
        }, { first: 0.8 });
      },
    },

    events: {
      /* an address is set, seven lines, a one is a tick and a nought is none; it takes the time it takes; and the cell answers */
      door(e) { const f = e.S.focus >= 0 ? e.S.focus : 7 * e.r() | 0, a = [73, 22, 45, 6, 57, 89, 38][f % 7]; for (let i = 0; i < 7; i++) if (a >> (6 - i) & 1) tick(e, e.t0 + i * 0.064, -0.6 + 0.2 * i, 5); read(e, a, 1, e.t0 + 0.64, { gain: 0.12, rel: 0.6 }); if (e.dark) read(e, a, 1, e.t0 + 0.64, { gain: 0.07, rel: 0.6, low: 1200 }, true); },
      /* a picture comes: anyhow, then evenly; it goes: evenly, anyhow, fewer, none */
      coalesce(e) { e.shot('order', { at: e.t0, gain: 0.035, rel: 0.9, rate: e.pick(e.dark ? [0.841, 0.707, 0.63] : [1, 1.06, 0.841]) }); },
      dissolve(e) { e.shot('loss', { at: e.t0, gain: 0.035, rate: e.pick(e.dark ? [0.841, 0.707] : [1, 1.06, 0.841]) }); },
      impact(e) { e.shot('note', { at: e.t0, f: hz(e.dark ? 46 : 41), gain: 0.113 }); tick(e, e.t0, 0, 5); },
      turn(e) { e.shot('bank', { at: e.t0, gain: BIT * 4.5 }); },
      swell(e) { e.shot('note', { at: e.t0 + 0.1, f: hz(turned(e, e.pick([65, 68, 72]))), gain: 0.05 }); tick(e, e.t0, 0, 3); },
      shift(e) { e.shot('cross', { at: e.t0, gain: 0.039 }); },
      passage(e) { tick(e, e.t0, -0.5, 2); tick(e, e.t0 + 0.128, 0.5, 2); },
      arrive(e) { e.shot('write', { at: e.t0, gain: 0.032, rel: 1 }); },
    },
  };
};
