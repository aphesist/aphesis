/* ---------- the sound of the instrument ----------
   On the table, half a metre from the ear, stands a brass regulator; beside it lies a pair of headphones that hears what a very long wire hears at night; and behind them are the planets, each of them a body
   that is rubbed: glass for the inner ones, gut and wire for the outer ones.
   In 1619 Johannes Kepler wrote down what each planet sings (Harmonices mundi, book V): how quick it is at the far and at the near end of its path, as notes on a stave. They go from one end to the other "not by leaps
   and intervals but by a continuum of tunings", he says, and he only prints the notes between because he has no other way to write it. So here nobody steps from note to note. The voices slide, by his own second law, from
   where the planets are tonight, and a wire is plucked at the instant one of them goes through a note he printed, and at no other. */
const SOUND = (K) => {
  const { sin, cos, exp, sqrt, hypot, max, min, floor, abs, log2, PI } = Math, { clamp, some } = K, TAU = 2 * PI, G = 98, TIN = { ch: 1, rate: 16000 }, WHOLE = { loop: true, whole: true };

  /* a random line through n places that ends where it began, -1 to 1: what goes round has to be whole */
  const round = (r, n) => { const v = some(n = max(2, Math.round(n)), () => r() * 2 - 1); return (u) => { u = (u - floor(u)) * n; const i = u | 0, k = u - i; return v[i] + (v[(i + 1) % n] - v[i]) * k * k * (3 - 2 * k); }; };

  /* What is rubbed sticks and slips, once in every period, so its partials are whole multiples, whatever the body's own notes are. One period is drawn anew thirty times a second, and read round and round.
       n, amp   how many partials, and how strong each is: (number, place in the loop, the finger's turn) => strength
       quiver   how unsteady each of them is, and how often a second        stray   cents it wanders
       rough    how unlike one period is to the next                        split   now and then every other slip comes short, and the note growls an octave lower: bow and rosin do that
       hiss     the noise of the slipping: [how much, from, to]             twin    a second glass beside it, so many beats a second */
  const SIN = Float32Array.from({ length: 512 }, (_, i) => sin(TAU * i / 512));
  /* The loops in which the time goes stand by themselves: so the browser has to learn each of them once, and not anew for every body. sine: one partial into a period; slide: a thirtieth of a second, from one period (T0) to the next (T1).
     p: how many periods it has gone (counted from one length before the beginning, so that it is never below nothing); e, a, b: the noise, and what is left of it */
  const sine = (T, m, i, v) => { for (let j = 0; j < 512; j++, i += m) T[j] += v * SIN[i & 511]; };
  const slide = (D, w, jit, T0, T1, i, B, q) => {
    const n = D.length, N = jit.length, { p0, dp, g, dg, h, dh, lo, hi, loud, twin } = q; let { a, b } = q;
    for (let j = 0; i < n && j < B; i++, j++) {
      const p = p0 + dp * j, c = p | 0, x = (p - c) * 512, m = x | 0, z = x - m, m1 = (m + 1) & 511, y = T0[m] + (T0[m1] - T0[m]) * z, y1 = T1[m] + (T1[m1] - T1[m]) * z, s = max(0, SIN[(m + 128) & 511]), k = jit[c % N], e = w[i < 0 ? i + n : i];
      a += (e - a) * lo; b += (e - a - b) * hi; if (i < 0) continue;
      D[i] = (y + (y1 - y) * j / B + (h + dh * j) * SIN[(p + twin * i / n) * 512 & 511]) * (k + (jit[(c + 1) % N] - k) * (p - c)) + b * loud * (0.25 + 0.75 * s * s * s * s * s) * (g + dg * j);
    } q.a = a; q.b = b; return i;
  };
  const rubbed = (f, secs, o) => { const N = 2 * Math.round(f * secs / 2); f = N / secs; return K.draw(secs, function* (d, sr, r) {
    const D = d[0], n = D.length, B = Math.round(sr / 30), w = K.hiss(n, r), at = some(o.n, () => floor(r() * 512)), lone = at.map(() => round(r, secs * o.quiver[1])), [press, slow, fast, split] = [4, 0.6, 5, 1.5].map((q) => round(r, secs * q));
    const jit = Float64Array.from({ length: N }, (_, i) => 1 + (r() * 2 - 1) * o.rough - (i & 1) * (o.split || 0) * max(0, split(i / N))), P = (u) => N * (1 + u) + f * o.stray / 1731 * (slow(u) + 0.12 * fast(u)), two = (u) => (o.twin ? 0.17 * (1 + press(u + 0.4)) : 0);
    const [loud, lo, hi] = o.hiss.map((v, i) => (i ? 1 - exp(-TAU * v / sr) : v)), q = { p0: 0, dp: 0, g: 0, dg: 0, h: 0, dh: 0, lo, hi, loud, twin: Math.round((o.twin || 0) * secs), a: 0, b: 0 }; let T0 = new Float32Array(512), T1 = new Float32Array(512); yield;
    const draw = (u) => { const T = T0; T0 = T1; T1 = T.fill(0); for (let m = 1; m <= o.n; m++) sine(T1, m, at[m - 1], o.amp(m, u - floor(u), TAU * o.turns * u) * (1 + o.quiver[0] * lone[m - 1](u))); };
    /* it begins two blocks early, so that the noise has rung in as it will ring out */
    draw(-2 * B / n); for (let i = -2 * B; i < n;) {
      const u = i / n, v = (i + B) / n; q.p0 = P(u); q.dp = (P(v) - q.p0) / B; q.g = 1 + 0.65 * press(u); q.dg = 0.65 * (press(v) - press(u)) / B; q.h = two(u); q.dh = (two(v) - q.h) / B; draw(v); i = slide(D, w, jit, T0, T1, i, B, q); yield;
    }
  }, { ...WHOLE, f, ...o.as }); };
  /* A wet finger on the rim. The glass swells at four places between which it stands still, and they go round with the finger: four pulses to a turn for its lowest note, six for the next, eight. So the pulse is as quick as the
     finger, and the finger as quick as the planet; and the hand is heavier on one side than on the other */
  const glass = (f, secs, turns) => rubbed(f, secs, { n: 7, turns, stray: 5, rough: 0.04, quiver: [0.1, 4], hiss: [0.7, 1100, 4800], twin: 0.62,
    amp: (m, u, t) => [1, 0.1, 0.035, 0.018, 0.008, 0.0035, 0.0016][m - 1] * (1 - (m < 2 ? 0.25 : 0.35) * (1 - cos(min(8, 2 + 2 * m) * t))) * (1 + 0.42 * cos(t + 1) + 0.12 * cos(2 * t)) });
  /* A string: a saw's teeth, bent by the place where it is touched (a partial that stands still there is not heard) and by the box it is fixed to: [hertz, how wide, how much]... */
  const string = (f, secs, o) => rubbed(f, secs, { rough: 0.25, quiver: [0.8, 6], ...o, amp: (m, u) => { const h = m * f; let b = o.floor; for (const [q, w, a] of o.box) b += a / (1 + ((h - q) / w) ** 2); return sin(PI * m * o.where(u)) * m ** -o.slope * b / (1 + (h / o.dull) ** 4) / (1 + (o.thin / h) ** 2); } });

  /* Small hard things that meet. at: [when, how hard, how high]..., or (chance) => those; of: what they are fixed to, [hertz, strength, seconds until it is silent]...; dust: the blow itself */
  const knocks = (secs, at, of, dust, o) => K.draw(secs, (d, sr, r) => {
    const D = d[0]; for (const [t, v, k] of at.call ? at(r) : at) {
      const s = Math.round(t * sr); for (const [f, a, T] of of) K.ring(D, sr, f * (k || 1) * (0.994 + 0.012 * r()), a * v * (0.7 + 0.6 * r()), T * (0.8 + 0.4 * r()), 0, s);
      for (let i = 0, y = 0; i < sr * 0.0014 && s + i < D.length; i++) { const w = r() * 2 - 1; y += (w - y) * 0.5; D[s + i] += (w - y) * v * dust * (1 - i / sr / 0.0014); }
    }
  }, o);
  /* a wheel that goes round: n teeth in so many seconds, no two of them alike, each with the same few blows */
  const wheel = (secs, n, blows, of, loose, o) => knocks(secs, (r) => some(n, (i) => { const t = (i + loose * r()) / n * secs + 0.002, v = 0.6 + 0.5 * r(); return blows.map(([dt, a]) => [t + dt, a * v, i & 1 ? 0.95 : 1]); }).flat(), of, 0.2, { ...WHOLE, ...o });
  const PLATES = [[1480, 0.3, 0.05], [2310, 0.62, 0.036], [3090, 0.5, 0.03], [4170, 0.42, 0.022], [5480, 0.2, 0.016], [6900, 0.1, 0.012], [188, 0.5, 0.1], [327, 0.45, 0.075], [546, 0.3, 0.055], [873, 0.22, 0.04]];
  const PAWL = [[310, 0.4, 0.06], [640, 0.35, 0.04], [1240, 0.5, 0.04], [2140, 0.7, 0.03], [3350, 0.45, 0.02], [4800, 0.22, 0.013]];

  /* A flash of lightning is a click with everything in it. Some of it runs out along a line of the earth's field, over to the other hemisphere and down again, the high part first: t = D / sqrt(f), so f = (D / t) squared, and the
     phase is known exactly. The line is a bundle, of paths a little longer or shorter than each other. At 5 kHz the way takes 1.3 s (D = 92, between Siple and Roberval); an echo that has gone it three times falls three times as slowly */
  const fall = (D, i, k, off, Q, t0, sr) => { for (const e = min(D.length, i + 16); i < e; i++) D[i] += k * sin(TAU * (off - Q / (t0 + i / sr))); };
  const whistler = (D, wide, paths, hi, lo) => { const t0 = D / sqrt(hi), T = D / sqrt(lo) - t0; return K.draw(T + 0.05, function* (d, sr, r) {
    for (let j = 0; j < paths; j++) {
      const Q = (D * (1 + wide * (j && r() * 2 - 1))) ** 2, a = j ? 0.75 * r() : 1, fade = round(r, 9), off = r();
      for (let i = 0; i < d[0].length; i += 16) { const t = t0 + i / sr, f = Q / t / t; fall(d[0], i, a * (clamp((hi * 1.02 - f) / (hi * 0.3)) * clamp((f - lo) / (lo * 0.9))) ** 2 * (0.65 + 0.35 * fade((t - t0) / T)), off, Q, t0, sr); } yield;
    }
  }, TIN); };
  /* the flash itself, far away: three or four strokes, a twentieth of a second apart */
  const spark = () => K.draw(0.26, (d, sr, r) => { const D = d[0], f = 1100 + 2400 * r(); for (let t = 0.004, v = 1; t < 0.2; t += 0.02 + 0.07 * r(), v *= 0.35 + 0.5 * r()) { const s = floor(t * sr), T = sr * (0.0006 + 0.0012 * r()); for (let i = 0; i < T * 9 && s + i < D.length; i++) D[s + i] += v * exp(-i / T) * (cos(TAU * f * i / sr) + 0.5 * (r() - 0.5)); } }, TIN);

  /* What is drawn over a plate: a point that breaks its way through the grain of the metal, thousands of times a second, more of them the quicker it goes, and the plate, which lies on a bag of sand, gives back what it can, here this and there that. go: (seconds) => how quick, 0..1;
     low: nothing below that; grains, hiss: what breaks and what only slides; chatter, bite: how often a second the point jumps, and how deep */
  const scratch = (D, i, q, F, r) => {
    const { v, k, dp, de, hiss, grain, bite, hp } = q; let { ph, e, l, h, h2, x0, x1 } = q;
    for (const end = min(D.length, i + 16); i < end; i++) {
      ph += dp; e *= de; if (ph >= 1) { ph -= 1; e = 1; l = 1.2 + 1.4 * r(); }
      const W = ((r() * 2 - 1) * hiss * v + (r() < grain * v ? (r() * 2 - 1) * (0.5 + 1.2 * r() ** 3) : 0)) * (1 - bite + bite * e * l) * k, w = W / (1 + 1.5 * abs(W)); let y = w * 0.05;
      for (let j = 0; j < F.length; j++) { const m = F[j], z = w * m.q + m.p * m.y1 - m.R * m.R * m.y2; m.y2 = m.y1; m.y1 = z; y += z; }
      h = hp * (h + y - x0); x0 = y; h2 = hp * (h2 + h - x1); x1 = h; D[i] = h2;
    } q.ph = ph; q.e = e; q.l = l; q.h = h; q.h2 = h2; q.x0 = x0; q.x1 = x1;
  };
  const scrape = (secs, go, of, low, grains, hiss, chatter, bite) => K.draw(secs, function* (d, sr, r) {
    const D = d[0], F = of.map(([f, a, T]) => { const R = exp(-6.9 / (T * sr)), c = round(r, secs * 4), e = round(r, secs * 5); return { R, c, e, f, a: a * (1 - R) * sqrt(f), p: 0, q: 0, y1: 0, y2: 0 }; }), chat = round(r, secs * 7), press = round(r, secs * 11);
    const q = { v: 0, k: 0, dp: 0, de: 1, hiss, grain: grains / sr, bite, hp: exp(-TAU * low / sr), ph: 0, e: 1, l: 0, h: 0, h2: 0, x0: 0, x1: 0 };
    for (let i = 0; i < D.length; i += 16) {
      const t = i / sr, u = t / secs, v = q.v = max(0, go(t)); q.k = v ** 1.2 * (1 + 0.35 * press(u)); q.dp = chatter * (0.3 + 0.7 * v) * (1 + 0.3 * chat(u)) / sr; q.de = exp(-4 * q.dp);
      if (!(i & 127)) for (const m of F) { m.p = 2 * m.R * cos(TAU * m.f * (1 + 0.07 * m.c(u)) / sr); m.q = m.a * (1 + 0.8 * m.e(u)); } scratch(D, i, q, F, r); if (!(i & 8191)) yield;
    }
  });
  /* a line of the burin: set down, off, round the curves (it slows in each of them, and they come sooner: it is a spiral), and at the end the curl of copper is lifted out */
  const cut = (secs, turns, from) => scrape(secs, (t) => { const k = t / secs; return clamp(t / 0.12) * clamp((secs - t) / 0.05) * (0.36 + 0.5 * abs(cos(PI * (k ** 1.25 * turns + from))) ** 0.8 + (k > 0.94 && 0.5)); },
    [[1130, 0.5, 0.02], [1870, 0.8, 0.02], [2560, 1, 0.017], [3420, 0.8, 0.013], [4650, 0.5, 0.01], [6100, 0.25, 0.008]], 800, 3600, 0.12, 105, 0.96);
  /* the bird of the slope knows one song, all its life: three whistles, a quarter to half a second each, and the rattle that everybody in its valley has */
  const song = (t) => {
    for (const [a, l, f, g] of [[0, 0.33, 5150, 4920], [0.43, 0.36, 4380, 4400], [0.89, 0.3, 5480, 4650]]) if (t >= a && t < a + l) { const k = (t - a) / l; return [f + (g - f) * k * k, min(1, k * 9, (1 - k) * 6)]; }
    const u = (t - 1.27) / 0.064, k = (u - floor(u)) / 0.66; return u >= 0 && u < 15 && k < 1 ? [5300 - 2300 * k, sin(PI * k) * min(1, 0.4 + u * 0.12)] : [4000, 0];
  };

  const bakes = {
    glass: glass(392, 7.9, 9), high: glass(640, 6.7, 8),
    wire: string(98, 11.3, { n: 30, stray: 18, split: 1.8, hiss: [0.5, 700, 3000], slope: 0.3, dull: 1900, thin: 300, floor: 0.12, box: [[205, 60, 0.5], [430, 120, 1], [830, 190, 0.6], [1500, 300, 0.3]], where: (u) => 0.135 + 0.018 * sin(TAU * u) + 0.008 * sin(TAU * (3 * u + 0.3)), as: { rate: 24000 } }),
    gut: string(196, 9.3, { n: 20, stray: 20, split: 1.6, hiss: [0.5, 1000, 3600], slope: 0.55, dull: 2300, thin: 260, floor: 0.16, box: [[245, 45, 0.9], [410, 70, 1], [690, 110, 0.55], [1250, 260, 0.4], [2300, 420, 0.22]], where: (u) => 0.105 + 0.012 * sin(TAU * (2 * u + 0.1)) + 0.006 * sin(TAU * (5 * u + 0.6)) }),
    pluck: K.at([98, 174, 294, 470], (f) => K.struck({ f, parts: K.modes.string(22, 0.00009), amps: (i, q) => sin(PI * q * 0.13) / q ** 1.15, t: 4.6 * (200 / f) ** 0.35, damp: 0.55, hard: 0.62, knock: 0.12, pairs: 0.9 })),
    whistler: whistler(78, 0.02, 6, 4300, 480), swish: whistler(96, 0.05, 9, 3900, 520), echo: whistler(234, 0.03, 7, 3000, 760), flash: some(6, spark),
    /* the crackle: flashes near and far, and most of them are far */
    crackle: K.scatter(9.7, { ...TIN, n: 260, grain: some(5, spark), each: (r) => ({ gain: r() ** 3 * 0.4 + 0.02, rate: 0.7 + 0.9 * r() }) }),
    /* by night the lowest layer of the air above is a lid at 88 km, and a click from a few thousand kilometres away goes to and fro under it: a ricochet that comes to rest on 1.7 kHz. q: how far, in seconds of light */
    tweek: some(6, (i) => { const q = 0.007 + 0.0025 * i; return K.tone(0.12, { ...TIN, amps: [1, 0.45, 0.2], f: (t) => min(7400, (1640 + 38 * ((i * 3) % 5)) / sqrt(1 - (q / (q + t + 1e-6)) ** 2)), a: (t) => min(1, t / 0.0008) * exp(-t / 0.026) }); }),
    /* the chorus of the dawn: electrons that answer. Rising tones, one over another, 1 to 3.5 kHz, each a quarter of a second long and steeper at its end */
    chorus: K.scatter(8, { ...TIN, loop: false, n: 90, grain: some(6, (i) => K.tone(0.25, { f: (t) => 1150 + 110 * i + (900 + 160 * i) * (i % 3 ? 1.4 * t + 42 * t ** 3 : 24 * t * t - 0.35 * sin(4 * PI * t)), a: (t) => sin(PI * clamp(4 * t) ** 0.7) ** 2 })), each: (r) => ({ at: 0.96 * r(), gain: r() ** 2.2 + 0.03, rate: 0.8 + 0.7 * r() }) }),
    /* steel on hardened steel, two brass plates, a case of thin wood. Before a tooth falls the other pallet lets go of it; then it falls, bounces, and the train behind it takes up its play. The other pallet is lower, and falls twice */
    tick: some(3, () => knocks(0.2, [[0.004, 0.07], [0.0135, 1], [0.0163, 0.42], [0.0245, 0.2], [0.041, 0.1], [0.066, 0.035]], PLATES, 0.5)),
    tock: some(3, () => knocks(0.2, [[0.002, 0.05], [0.0115, 0.75], [0.0158, 0.6], [0.0205, 0.16], [0.0335, 0.2], [0.052, 0.06]], PLATES.map(([f, a, T]) => [f * 0.86, a, T]), 0.35)),
    pawl: some(5, (i) => knocks(0.13, [[0.002, 0.25], [0.0062 + 0.0006 * i, 1], [0.0125, 0.3], [0.024, 0.12]], PAWL, 0.4)),
    /* a watch: five blows a second; unlock, impulse, drop, all within eight thousandths of a second */
    watch: wheel(6, 30, [[0, 0.35], [0.0031, 0.5], [0.0078, 1]], [[1150, 0.5, 0.02], [2650, 0.8, 0.014], [4300, 0.5, 0.009], [6100, 0.25, 0.006]], 0.02, { rate: 24000 }),
    brass: K.struck({ f: 236, parts: [1, 2.83, 5.42, 8.77, 12.86], amps: [0.6, 1, 0.7, 0.4, 0.2], t: 1.5, damp: 0.45, hard: 0.55, knock: 0.1, pairs: 3 }),
    burin: [cut(2.9, 3.4, 0.1), cut(2.5, 4.3, 0.45)],
    /* the burnisher: polished steel and oil, a stroke at a time, no grain at all; and the finger, or the bow, that is set down: it squeaks before it sings */
    burnish: some(4, (i) => scrape(0.2 + 0.035 * i, (t) => sin(PI * clamp(t / (0.2 + 0.035 * i))) ** 1.3, [[420, 0.6, 0.012], [900, 1, 0.009], [1600, 0.8, 0.007], [2600, 0.4, 0.005]], 260, 0, 1, 60, 0.15)),
    touch: some(3, (i) => scrape(0.34, (t) => clamp(t / 0.03) * exp(-t * 9) * 1.2, [[910 + 60 * i, 0.8, 0.05], [1666 + 90 * i, 1, 0.04], [2600, 0.6, 0.02]], 500, 900, 0.5, 74 + 9 * i, 0.9)),
    /* laid paper drawn off an inked plate: it lets go in hundreds of small places, sooner and sooner. And sand: a slide begins at one place, and runs out */
    paper: some(2, (i) => K.scatter(1.1 - 0.2 * i, { ch: 1, loop: false, n: 620, grain: some(6, (j) => knocks(0.02, [[0, 1]], [[640 + 260 * j, 1, 0.006], [1700 + 420 * j, 0.8, 0.004], [3900 + 300 * j, 0.5, 0.002]], 1.4)), each: (r) => { const k = r() ** 0.45; return { at: 0.97 * k, gain: r() ** 4 * (0.3 + 0.7 * k), rate: 0.7 + 0.8 * r() }; } })),
    sand: some(3, (i) => K.scatter(2.4 + i, { ch: 1, rate: 24000, loop: false, n: 700 + 400 * i, grain: some(5, (j) => knocks(0.006, [[0, 1]], [[2300 + 700 * j, 1, 0.0026], [4300 + 660 * j, 0.7, 0.0018]], 0.5, { rate: 24000 })), each: (r) => ({ at: min(0.99, -0.13 * Math.log(r() * r() + 1e-3)), gain: r() ** 3 + 0.02, rate: 0.7 + 0.6 * r() }) })),
    sparrow: K.tone(2.3, { f: (t) => song(t)[0], a: (t) => song(t)[1], amps: [1, 0.03] }),
  };

  /* ---------- the six ---------- */
  /* What they are rubbed on. base: the pitch that is baked; say, rest, hush: seconds a line goes on, seconds until the next one, and the longer breath that is taken now and then; bow: seconds until it turns;
     rise, fall: how soon it speaks, how long it rings */
  const GLASS = { by: 'glass', base: 392, say: [3, 8], rest: [0.9, 3.2], hush: [6, 13], rise: 0.9, fall: 1.7, loud: 1 }, GUT = { by: 'gut', base: 196, bow: [2.5, 6], say: [8, 18], rest: [2, 6], hush: [7, 14], rise: 0.8, fall: 0.7, loud: 1.05 };
  /* o: mean longitude at the beginning of the year 2000, degrees a day, eccentricity, perihelion, as the picture has them.
     f, top: the lowest note of the song and the interval to its highest, which is what he found in the sky: 4:5, 5:6, 2:3, 15:16, 24:25, 5:12; up, down: what he printed in between; all in whole ratios over the g of Saturn.
       saturn g a b a g    jupiter g a bb a g    mars f g a bb c bb a g f    earth g ab g: mi fa mi, "so that you may infer even from the syllables that in this our domicile misery and famine obtain"    venus e e e    mercury a b c d e f g a b c, a e c a    the moon g a b c b a g */
  const SIX = {
    mercury: { ...GLASS, say: [2.2, 6], rest: [0.4, 1.8], hush: [2.5, 5], rise: 0.7, fall: 1.1, o: [252.251, 4.09233445, 0.2056, 77.456], f: G * 20 / 9, top: 12 / 5, up: [9 / 8, 6 / 5, 27 / 20, 3 / 2, 8 / 5, 9 / 5, 2, 9 / 4], down: [2, 3 / 2, 6 / 5] },
    venus: { ...GLASS, by: 'high', base: 640, loud: 0.8, o: [181.98, 1.60213034, 0.0068, 131.564], f: G * 20 / 3, top: 25 / 24, up: [], down: [] },
    earth: { ...GLASS, o: [100.464, 0.98560912, 0.0167, 102.937], f: G * 4, top: 16 / 15, up: [], down: [] },
    mars: { ...GUT, o: [355.447, 0.52402068, 0.0934, 336.06], f: G * 16 / 9, top: 3 / 2, up: [9 / 8, 5 / 4, 4 / 3], down: [4 / 3, 5 / 4, 9 / 8] },
    jupiter: { ...GUT, rise: 0.9, o: [34.396, 0.08308529, 0.0484, 14.728], f: G, top: 6 / 5, up: [10 / 9], down: [10 / 9] },
    saturn: { by: 'wire', base: G, bow: [6, 12], say: [12, 26], rest: [3, 8], hush: [9, 18], rise: 1.4, fall: 2.4, loud: 1.1, o: [49.954, 0.03344414, 0.0539, 92.599], f: G, top: 5 / 4, up: [9 / 8], down: [9 / 8] },
  }, NAMES = Object.keys(SIX), MOON = { o: [134.963, 13.064993, 0.0549, 0], f: G * 4, top: 4 / 3, up: [9 / 8, 5 / 4], down: [5 / 4, 9 / 8] };
  /* A minute here is a year of Mercury's, for all of them: Venus takes two and a half, the earth four, Mars eight, Jupiter fifty, Saturn two hours. Where a planet stands comes from Kepler's equation, and how quick it is there from
     his second law: 0 at the far end of its path, 1 at the near one, as the ear counts, by ratios */
  const DAYS = 87.969 / 60, swift = ([l, n, e, w], d) => { const M = ((l + n * d - w) % 360) * TAU / 360; let E = M; for (let i = 0; i < 5; i++) E -= (E - e * sin(E) - M) / (1 - e * cos(E)); return log2((1 + e * (cos(E) - e) / (1 - e * cos(E))) / (1 - e)) / log2((1 + e) / (1 - e)); };
  const pitch = (p, d) => p.f * p.top ** swift(p.o, d);
  /* a voice (q: where it was) has come to f: say(hertz, when) for the notes it went through, and for the place where it turned */
  const notes = (p, q, f, t, secs, say) => { const up = f > q.f; if (q.up !== undefined && up !== q.up) say(p.f * (up || p.top < 1.05 ? 1 : p.top), t); else for (const m of up ? p.up : p.down) { const h = m * p.f; if ((h - q.f) * (h - f) <= 0 && h !== q.f) say(h, t + secs * log2(h / q.f) / log2(f / q.f)); } q.up = up; q.f = f; };
  /* "That all six should be in concord has been fenced about by the longest intervals of time", he writes. At a year a minute four of them are, every twenty minutes or so, for a breath; five about twice a day; all six not once in
     three thousand hours. Who they are, or nothing */
  const PURE = [1, 6 / 5, 5 / 4, 4 / 3, 3 / 2, 8 / 5, 5 / 3, 2].map((q) => 1200 * log2(q)), SETS = some(64, (m) => NAMES.filter((_, i) => m >> i & 1)).filter((l) => l.length > 3).sort((a, b) => b.length - a.length);
  const agree = (d) => { const h = {}; for (const n of NAMES) h[n] = 1200 * log2(pitch(SIX[n], d)); return SETS.find((l) => l.every((a) => l.every((b) => h[a] < h[b] || PURE.some((q) => abs(q - (h[a] - h[b]) % 1200) < 12)))); };
  /* the second of the day at a moment of the context: the bead between the rings steps on it, and the tick is its step (a render has no clock on its wall: there it begins at twelve, on a day I chose) */
  const real = (s) => !s.x.startRendering, second = (s, t) => (real(s) ? Date.now() / 1000 + t - s.x.currentTime : t + 12);
  /* what lies on the table */
  const put = (s, n, at, gain, rate, pan, o) => s.shot(n, { at, gain, rate, pan, send: ['table', 0.35], ...o });

  /* What goes on whatever the screen is: the planets and the headphones. Nothing of it is heard by itself: a screen leans towards one voice (its `out`), and lets in the others from `far` and the radio from `ear`.
     near, off: who is near and who is silent there; talk: the two of them wait for each other */
  const always = (w) => {
    const day0 = real(w) ? Date.now() / 864e5 - 10957.5 : 9852.3, far = w.band(620, 0.8), ear = w.high(330), v = {}, a = { v, t0: w.t0, day: (t) => day0 + (t - w.t0) * DAYS, far: w.gain(1), ear: w.gain(1), near: [], off: [], hush: 0, long: 0 };
    far.connect(a.far); w.sway(far.frequency, 220, 0.11); w.sway(a.far.gain, 0.35, 0.07);
    /* a string is the brighter the harder it is bowed: over each hangs a lid that opens and closes with its own bow */
    for (const n of NAMES) { const g = w.gain(0), out = w.gain(1, far), p = SIX[n], lid = p.bow && w.low(900); if (lid) { g.connect(lid).connect(out); w.sway(lid.frequency, 240, 0.9); } else g.connect(out); v[n] = { p, g, out, lid, src: w.loop(p.by), next: w.t0 + w.rnd(4, 70), f: pitch(p, day0) }; }
    /* what is rubbed grows out of its own noise by itself, by so many decibels a second, until it can grow no more */
    const grow = (g, v, secs, t) => [0.03, 0.1, 0.32, 1].forEach((k, i) => w[i ? 'then' : 'to'](g, v * k, secs * (i < 3 ? 0.4 : 1), t + i * secs * 0.27));
    const bow = (q, t, first) => {
      const p = q.p, L = w.rnd(...p.bow), g = q.g.gain, lid = q.lid.frequency; q.bow = t + L; if (first) grow(g, p.loud * 1.15, p.rise, t); else { w.to(g, p.loud * 0.2, 0.14, t); w.then(g, p.loud * 1.15, p.rise, t + 0.16); } w.then(g, p.loud * 0.65, L, t + p.rise + L * 0.3);
      w.to(lid, 420, 0.14, t); w.then(lid, w.rnd(1800, 3800), p.rise * 1.5, t + 0.16); w.then(lid, 560, L * 1.2, t + p.rise + L * 0.25);
    };
    /* for a moment it is another note of the same body: a string its own octave or twelfth, when the finger is too light; a glass its next shape, a good ninth higher, when it is too heavy (where the
       browser cannot detune a buffer it stays what it is) */
    const slip = (q, t, k, cents) => q.src.detune && w.env(q.src.detune, t, [0, 0, 0.006, cents, k, cents, k + 0.01, 0]);
    const speak = (n, t) => {
      const q = v[n], p = q.p, g = q.g.gain; if (!q.in) q.src.connect(q.g); q.in = q.on = true; q.next = t + w.rnd(...p.say); if (p.bow) bow(q, t, true); else { grow(g, p.loud, p.rise, t); if (w.chance(0.2)) slip(q, t + p.rise * 0.6, w.rnd(0.05, 0.14), 1457); }
      if (a.near.includes(n)) w.shot('touch', { at: t + p.rise * 0.2, gain: p.bow ? 0.04 : 0.055, rate: p.bow ? 0.62 : q.f / 420, to: q.out });
    };
    /* it falls silent: the finger is lifted, and the glass goes on by itself for a while */
    const rest = (n, t) => { const q = v[n], p = q.p, i = a.near.indexOf(n), both = a.talk && i >= 0; q.on = false; q.gone = t + p.fall * 3; w.to(q.g.gain, 0, p.fall * 2, t); q.next = both ? 1e9 : t + (i < 0 ? 3 * w.rnd(...p.hush) : w.rnd(...(w.chance(0.3) ? p.hush : p.rest))); if (both) v[a.near[1 - i]].next = t + w.rnd(1, 3.4); };
    a.call = (n, t) => { const q = v[n]; if (q.on) q.next = max(q.next, t + 7); else if (n === 'mercury' && q.f < q.p.f * 1.05) q.next = t; else speak(n, max(t, w.now + 0.02)); }; a.still = (n, t) => { if (v[n].on) rest(n, t); };
    w.every(1, (t) => {
      /* when they agree, and all of them can be heard, the table holds its breath, for a quarter of a minute at the most: the clock goes under, the far ones come near, and who does not belong to it is silent */
      const one = a.open && agree(a.day(t + 2)), l = (a.long = one ? a.long + 1 : 0) && a.long < 15 && (a.one || String(agree(a.day(t + 4))) === String(one)) ? one : 0;
      if (!l !== !a.one) { a.hush = l ? 1 : 0; w.to(a.far.gain, l ? 1.7 : 1, 3, t); if (l) for (const n of NAMES) (l.includes(n) ? a.call : a.still)(n, t); } a.one = l;
      for (const n of NAMES) {
        const q = v[n], p = q.p, f = pitch(p, a.day(t + 1)), near = a.near.includes(n), lazy = n === 'mercury' && f < p.f * 1.05; w.env(q.src.playbackRate, t, [0, q.f / p.base, 1, f / p.base]);
        notes(p, q, f, t, 1, (h, at) => { if (q.on || w.chance(0.3)) w.shot('pluck', { at, f: h, gain: (near ? 0.14 : 0.08) * (h > 500 ? 0.7 : 1), to: q.out }); });
        /* of those that are far there is one at a time (by night two): what is heard is a line, and not a chord */
        if (l && l.includes(n)) q.next = max(q.next, t + 2); else if (q.on ? t >= q.next || lazy : t >= q.next && !lazy && !a.off.includes(n) && !l && (near || NAMES.filter((m) => v[m].on && !a.near.includes(m)).length < (a.dark ? 2 : 1))) (q.on ? rest : speak)(n, t);
        if (q.on && p.bow) { if (t >= q.bow) bow(q, t); if (w.chance(near ? 0.17 : 0.05)) slip(q, t + w.r() * 0.45, w.rnd(0.12, 0.5), w.chance(0.6) ? 1200 : 1902); }
        /* who is silent is unplugged, and costs nothing */
        if (q.in && !q.on && t > q.gone) { q.src.disconnect(); q.in = false; }
      } return 1;
    });
    /* the headphones: two small tin caps, nothing below 300 and little above 3500. By day the crackle; the sky is no lid then, unless the sun is dark */
    const fry = w.gain(0.12, ear), hear = (n, at, gain, rate) => w.shot(n, { at, gain, rate, to: ear }); ear.connect(w.peak(1250, 1.1, 7)).connect(w.low(3400)).connect(a.ear);
    w.loop('crackle').connect(fry); w.sway(fry.gain, 0.06, 0.17); w.night((k, secs) => { a.dark = k; w.to(fry.gain, k ? 0.22 : 0.12, secs); }); w.every(1.9, (t) => hear('flash', t, 0.02 + 0.16 * w.r() ** 5, w.rnd(0.7, 1.2)));
    w.every(5, (t) => { if (a.dark || a.sun) { hear('tweek', t, w.rnd(0.02, 0.085)); if (w.chance(0.3)) hear('tweek', t + w.rnd(0.09, 0.3), 0.03); } });
    /* a flash on the other side of the equator, a second and a bit of nothing, and then it comes down; the pure one twice more, three and five times as slow */
    a.whistle = (t, k) => { hear('flash', t, 0.12 * k); if (w.chance(0.55)) { hear('whistler', t + 1.19, 0.075 * k); hear('echo', t + 4.27, 0.05 * k); hear('echo', t + 11.9, 0.03 * k, 0.36); } else hear('swish', t + 1.54, 0.085 * k); };
    w.every(44, (t) => { if (a.dark || (a.sun && w.chance(0.4))) a.whistle(t, w.rnd(0.35, 1)); }, { first: 9 }); return a;
  };

  /* ---------- the table ---------- */
  /* What a screen leans to. near: { voice: how near }, the first of them begins with it, and if there are two they talk; far, ear: how much of the others and of the radio; off: who is silent here; sun: is the sun dark;
     air: how much of the top comes through. What it returns has reach(voice), the gain with which that voice is near. It pauses (`yield`) before and after the room, which is made when something is first sent there */
  const lean = function* (s, o) {
    const a = s.always, base = o.near || {}, l = Object.keys(base), me = { a, base }, gate = s.low(o.air || 4600), side = s.pan(o.pan || 0), taps = {}; Object.assign(a, { near: l, talk: l[1], off: o.off || [], sun: o.sun, open: o.far && !o.sun });
    for (const n of NAMES) { a.v[n].next = min(a.v[n].next, s.now + s.rnd(9, 50)); if (a.off.includes(n)) a.still(n, s.now + 0.1); } gate.connect(side).connect(s.out); yield; s.send(side, 'table', 0.3); yield;
    me.reach = (n) => { if (!taps[n]) { taps[n] = s.tap(a.v[n].out, base[n] || 0); taps[n].connect(gate); } return taps[n].gain; }; for (const n of l) s.sway(me.reach(n), base[n] * 0.35, 0.13);
    if (o.far) s.tap(a.far, o.far).connect(s.out); if (o.ear) { const q = s.pan(0.42); me.ear = s.tap(a.ear, o.ear); me.ear.connect(q).connect(s.out); s.send(q, 'table', 0.12); } if (l[0]) a.call(l[0], s.t0 + (o.wait || 0.8)); if (l[1]) a.v[l[1]].next = 1e9; return me;
  };
  /* The wheel of the escapement goes round once in a minute, so each of its beats has a face of its own: [late, how loud, how high]; and one of its thirty teeth is bent */
  const r = K.rng(1675), TEETH = some(69, (i) => { const bent = i === 50; return [(i & 1 ? 0 : 0.013) + (r() - 0.5) * 0.007 + bent * 0.02, (0.82 + 0.36 * r()) * (1 + bent * 0.3), 0.985 + 0.03 * r() - bent * 0.07]; }).slice(9), face = (n) => TEETH[n % 60];
  const beat = (s, n, t, gain, rate, pan, low, room) => { const [, loud, tune] = face(n); put(s, n & 1 ? 'tock' : 'tick', t, gain * loud * (1 - 0.88 * s.always.hush), rate * tune, pan, { low, send: ['table', room || 0.25] }); };
  /* The regulator strikes with the clock on the wall of whoever listens, and stands still until it has been wound. o: [gain, pitch, side, distance, room]; then: what else happens at each beat */
  const regulator = (s, o, then) => {
    const from = s.t0 - s.always.t0 < 1 ? s.t0 + 2.8 : 0, next = (t) => { const n = floor(second(s, t) + 0.5) + 1; return n + face(n)[0] - second(s, t); };
    s.every(1, (t) => { const n = Math.round(second(s, t)); if (t > from) { beat(s, n, t, ...o); if (then) then(n, t); } return next(t); }, { first: next(max(s.t0, s.now)) });
  };
  const wind = (s, k, f) => { const g = s.gain(k, s.out), b = s.band(f, 0.7), p = s.pan(-0.5); s.noise('pink').connect(b).connect(p).connect(g); s.sway(b.frequency, f * 0.45, 0.09); s.sway(g.gain, k * 0.75, 0.06); s.night((d, secs) => { s.to(p.pan, d ? 0.5 : -0.5, secs * 1.3); s.to(b.frequency, d ? f * 0.7 : f, secs); }); };

  /* A door that is reached for: the ruler goes over to it, falls into its notch, and that door's planet leans over the table (the sun's door: all of them, for from there they are all equally near). Let go, and it is far again */
  const DOORS = { book: ['mercury'], archive: ['saturn'], wall: ['venus'], forum: ['mars'], music: ['jupiter'], me: NAMES }, ORDER = ['book', 'descent', 'archive', 'wall', 'forum', 'music', 'me'];
  const reach = (s, me) => { let was = -1, old = []; s.watch((S) => {
    const i = S.focus === undefined || S.focus === null ? -1 : S.focus, t = s.now + 0.03; if (i === was) return; was = i; const l = DOORS[i < 0 ? '' : S.doors && S.doors[i] ? S.doors[i].id : ORDER[i]] || [];
    for (const n of old) s.to(me.reach(n), 0, 2.6); for (const n in me.base) s.to(me.reach(n), me.base[n] * (i < 0 ? 1 : 0.4), 1.6); for (const n of l) { me.a.call(n, t + 0.35); s.to(me.reach(n), l[1] ? 0.09 : 0.24, 1.2, t + 0.3); } old = l;
    if (i < 0) put(s, 'pawl', t, 0.014, 1.3, 0.2); else { put(s, 'burnish', t, 0.02, 0.62, 0.2, { low: 2600 }); put(s, 'pawl', t + 0.36, 0.05, 1.16, 0.2); put(s, 'brass', t + 0.365, 0.014, 1.9, 0.2); }
  }, 0.1); };

  /* each is made in a few steps (`yield`), so that the page has never to wait for it */
  const scenes = {
    /* everything is on the table: the earth, a glass, mi fa mi in four minutes */
    *home(s) {
      const me = yield* lean(s, { near: { earth: 0.24 }, far: 0.09, ear: 0.22, pan: -0.12 }); yield; reach(s, me); wind(s, 0.028, 330); yield;
      /* at the full minute the numbered ring takes a tooth: it is thrown too far, and comes back */
      regulator(s, [0.095, 1, 0.16], (n, t) => { if (n % 60 === 0) { put(s, 'brass', t + 0.06, 0.026, 1, 0.1); for (const [d, k, q] of [[0.05, 0.06, 0.8], [0.2, 0.026, 0.92], [0.38, 0.014, 0.87]]) put(s, 'pawl', t + d, k, q, 0.1); } });
      /* the bird: a few songs, one every six seconds, and not again for minutes. It is cut off where it is when the sun goes out */
      const slope = s.gain(1, s.out); s.night((k) => s.to(slope.gain, k ? 0 : 1, 0.05)); s.every(210, (t) => { for (let i = s.dark ? 0 : 3 + floor(s.rnd(0, 4)); i--;) s.shot('sparrow', { at: t + i * 5.8 + s.r(), gain: 0.01, low: 3800, pan: -0.6, to: slope }); }, { first: 38 });
      /* a hand that moves turns a wheel under the table: a notch for every tenth part of the way over it, however quick it goes */
      let way = 0, p = 0; s.pointer((q) => { if (p && q.v) { way += hypot(q.x - p.x, q.y - p.y); if (way > 0.1) { way %= 0.1; put(s, 'pawl', s.now, 0.03 + 0.05 * min(1, q.v), s.rnd(1.1, 1.16), q.x - 0.5, { low: 3200 }); } } p = q; }); return me;
    },
    /* the page is read: Mercury, a line for each of its years, in words; at the end of the line the finger is lifted. The clock stands in the next room */
    *book(s) { const me = yield* lean(s, { near: { mercury: 0.31 }, far: 0.05, ear: 0.1, off: ['saturn', 'jupiter', 'venus'], pan: 0.1 }); yield; regulator(s, [0.05, 1, -0.5, 620, 0.7]); me.leaf = 0; return me; },
    /* under the floor: a wire of many metres that is rubbed along. No clock: sand, and more of it when one digs */
    *archive(s) {
      const me = yield* lean(s, { near: { saturn: 0.26 }, far: 0.04, off: ['mercury', 'venus'], air: 2600 }), run = (t, k) => put(s, 'sand', t, k, s.rnd(0.8, 1.1), s.rnd(-0.6, 0.6), { low: 5200 }); yield; s.every(8, (t) => run(t, s.rnd(0.02, 0.07)));
      let was = 0, last = 0; s.watch((S) => { const k = S.scrollK || 0, d = abs(k - was); was = k; if (d > 0.002 && s.now > last + 0.5) { last = s.now; run(last + 0.02, min(0.12, 0.03 + d * 2)); } }, 0.2); return me;
    },
    /* at the window. Venus, and a wire that says what she should be: they beat, and stop, and beat. Two clocks, one for the sun and one for the stars, which gains a beat in 366: they strike together once in a year of seconds */
    *wall(s) {
      const me = yield* lean(s, { near: { venus: 0.3 }, far: 0.06, ear: 0.4, off: ['saturn', 'jupiter', 'mars'] }); let n = 0; yield; regulator(s, [0.07, 1, 0.4, 5000]); s.every(1, (t) => { beat(s, n++, t, 0.055, 1.22, -0.45, 5000); return 0.99727; }, { first: 0.35 }); yield; wind(s, 0.03, 260);
      s.every(19, (t) => put(s, 'pluck', t, 0.03, 1, -0.1, { f: G * 20 / 3 }), { even: 0.5, first: 6 }); s.every(170, (t) => { if (!s.dark) s.shot('chorus', { at: t, gain: 0.05, to: me.a.ear }); }, { first: 25 }); return me;
    },
    /* Two men look at the moon: Mars says something, Jupiter thinks and answers. Two clocks hang on one beam, as Huygens had them in 1665: each feels the other through the wood, and whatever they begin with they are one after some
       minutes. Then somebody leans on the beam */
    *forum(s) {
      const me = yield* lean(s, { near: { mars: 0.24, jupiter: 0.26 }, ear: 0.1, air: 3400 }); let off = 0.31, t0 = s.t0; yield; wind(s, 0.03, 300);
      regulator(s, [0.055, 1, -0.3, 3600], (n, t) => beat(s, n + 1, t + 0.02 + off * exp((t0 - t) / 40), 0.05, 0.84, 0.32, 3600)); s.every(300, (t) => { t0 = t; off = s.rnd(0.18, 0.4); put(s, 'pawl', t, 0.04, 0.5, 0, { low: 700 }); }, { first: 200, even: 0.4 }); return me;
    },
    /* somebody has stopped the clock, so that one can listen: Jupiter, through two doors. Now and then it is tried, a few beats, and stopped again */
    *music(s) {
      const go = (t, n) => { for (let i = 0; i < n; i++) beat(s, i, t + i + face(i)[0], 0.055, 1, 0.1); put(s, 'touch', t + n - 0.9, 0.025, 0.5, 0.1); }; go(s.t0 + 0.5, 2); s.every(130, (t) => go(t, 3 + floor(s.rnd(0, 4))), { first: 70, even: 0.4 });
      return yield* lean(s, { near: { jupiter: 0.32 }, ear: 0.08, off: NAMES.filter((n) => n !== 'jupiter'), air: 1300, pan: 0.25, wait: 4 });
    },
    /* The shadow. One string that goes down from chamber to chamber, the octave of mi, g f eb d c bb ab g, and its last step is fa mi. In each chamber one thing more is missing: the voices, in the order in which the shadow takes
       them, the crackle, the tock, the tick; in the ninth there is the string */
    *descent(s, o) {
      const LOW = [1, 1, 8 / 9, 4 / 5, 3 / 4, 2 / 3, 3 / 5, 8 / 15, 1 / 2, 1 / 2]; let c = o.chamber || 0, n = 0; const me = yield* lean(s, { far: 0.09, ear: 0.2, sun: true }), wire = s.loop('wire', { rate: LOW[c] }), g = s.gain(0.17), air = s.low(1500); yield;
      wire.connect(air).connect(g).connect(s.out); s.send(g, 'table', 0.3); s.sway(g.gain, 0.125, 0.12); s.sway(air.frequency, 500, 0.05); wind(s, 0.03, 220);
      me.go = (q, secs) => { c = q.chamber || 0; me.a.off = NAMES.slice(0, c); for (const n of me.a.off) me.a.still(n, s.now + 0.2); s.to(wire.playbackRate, LOW[c], max(2, secs * 2)); s.to(air.frequency, 1700 - 70 * c, 6); s.to(me.ear.gain, c < 7 ? 0.2 : 0, 5); }; me.go(o, 1);
      s.every(1, (t) => { if (c < 8 || (c < 9 && !(n & 1))) beat(s, n, t, 0.08 - 0.003 * c, 0.82 - 0.025 * c, 0.1, 2600, 0.5); n++; return 1 + 0.1 * c; }, { first: 0.6 }); return me;
    },
    /* The moon, who "hums her own line apart, sitting by the earth as by a cradle": a small glass, up a fourth and down again in nineteen seconds, over and over; but she is
       tired too, and some of the time she stays up there and forgets the way down, or only listens. And a watch under the pillow */
    *gate(s) {
      const me = yield* lean(s, { ear: 0.16, off: NAMES }), m = s.loop('glass', { rate: 1 }), g = s.gain(0), side = s.pan(0), out = s.gain(0.27, s.out), q = { f: pitch(MOON, me.a.day(s.t0)) }; let on = false, way = 0; m.connect(g).connect(s.low(4200)).connect(side).connect(out); s.send(out, 'table', 0.4); s.wave(side.pan, 0.22, 1 / 18.8); yield;
      s.every(0.5, (t) => {
        const e = me.a.day(t + 0.5), f = pitch(MOON, e), k = swift(MOON.o, e); s.env(m.playbackRate, t, [0, q.f / 392, 0.5, f / 392]); notes(MOON, q, f, t, 0.5, (h, at) => { if (way) s.shot('pluck', { at, f: h, gain: 0.03, to: side }); });
        if (!on && k > 0.06) { on = true; way = t > s.t0 + 30 ? s.pick([2, 2, 2, 1, 1, 0]) : 2; if (way) { s.to(g.gain, 0.15, 0.5, t); s.then(g.gain, s.rnd(0.75, 1.05), 1, t + 0.3); s.shot('touch', { at: t, gain: 0.02, rate: 1.1, to: side }); } }
        else if (on && (k < 0.05 || (way === 1 && k > 0.93))) { if (k < 0.05) on = false; way = 0; s.to(g.gain, 0, k < 0.05 ? 3 : 6, t); } return 0.5;
      }, { first: 0.2 }); s.loop('watch').connect(s.low(1300)).connect(s.pan(0.3)).connect(s.gain(0.13, s.out)); wind(s, 0.026, 240); return me;
    },
  };

  /* a few teeth, as a hand turns them: slow, quick, slow */
  const teeth = (e, t, n, secs, gain, rate, pan) => { for (let i = 0; i < n; i++) { const k = (i + 0.5) / n; put(e, 'pawl', t + secs * (k + 0.07 * sin(TAU * k)), gain * (0.4 + 0.6 * sin(PI * k)), rate + 0.03 * k, pan); } return t + secs; };
  const events = {
    /* the pointer falls into its notch, and what it points at is suddenly near */
    door(e) {
      const t = e.t0, w = e.loop('wire'), g = e.gain(0, e.out); put(e, 'burnish', t, 0.03, 0.55, 0, { low: 2600 }); put(e, 'pawl', t + 0.3, 0.1, 1, 0.1); put(e, 'brass', t + 0.305, 0.05, 1, 0); put(e, 'pawl', t + 0.42, 0.03, 0.94, 0.1);
      w.connect(e.low(2600)).connect(g); e.send(g, 'table', 0.3); e.env(g.gain, t + 0.32, [0, 0, 0.3, 0.26, 1.6, 0.2, 4.6, 0]);
    },
    /* a line is cut; in the book, where a leaf has just gone over, only its end is heard */
    coalesce(e, me) { const leaf = e.t0 - me.leaf < 0.5; put(e, 'burin', e.t0 + (leaf ? 1.5 : 0.05), leaf ? 0.045 : 0.115, e.rnd(0.94, 1.05), e.rnd(-0.3, 0.3), leaf ? { from: 0.9, dur: 1, att: 0.1, rel: 0.1 } : {}); },
    /* to and fro, with oil; in the book a leaf goes over as a wheel does, seventeen teeth */
    dissolve(e, me) {
      let t = e.t0; if (me.leaf !== undefined) { me.leaf = t; teeth(e, t, 17, 1.7, 0.06, 0.95, 0); put(e, 'paper', t + 0.2, 0.05, 0.9, 0.1); return; }
      for (let i = 0; i < 5; i++) { put(e, 'burnish', t, 0.085 * (1 - i * 0.13), e.rnd(0.85, 1.1), i & 1 ? 0.12 : -0.12); t += e.rnd(0.2, 0.3); }
    },
    impact(e) { put(e, 'brass', e.t0, 0.06, 0.7, 0); put(e, 'pawl', e.t0, 0.08, 0.6, 0); },
    turn(e) { put(e, 'paper', e.t0, 0.1, 1, 0); teeth(e, e.t0 + 1, 4, 0.5, 0.03, 1, 0.1); },
    swell(e) { const g = e.tap(e.always.far, 0); g.connect(e.out); e.env(g.gain, e.t0, [0, 0, 1, 0.14, 3.6, 0]); },
    /* the rings are set by hand to the next place */
    passage(e) { teeth(e, e.t0 + 0.05, 5 + floor(e.rnd(0, 5)), 0.85, 0.024, 1.05, 0.15); },
    /* The eclipse. The bird, the wind and the radio know of it by themselves; the voices are lifted one after the other, and one wire is left. By day it is the other way about: the chorus of the dawn, and they come back */
    shift(e, me, k) {
      const a = e.always, t = e.t0; put(e, 'pawl', t, 0.07, 0.6, 0); put(e, 'brass', t, 0.014, 0.8, 0); NAMES.forEach((n, i) => { a.still(n, t + i * 0.3); a.v[n].next = t + 7 + 2.5 * i * e.r(); }); if (!k) { e.shot('chorus', { at: t + 0.8, gain: 0.14, att: 1, to: a.ear }); return; }
      const w = e.loop('wire', { rate: 5 / 4 }), g = e.gain(0, e.out); w.connect(e.low(1800)).connect(g); e.send(g, 'table', 0.4); e.env(g.gain, t, [0, 0, 1.4, 0, 2.6, 0.26, 5, 0.2, 7.2, 0]); e.shot('tweek', { at: t + 3.4, gain: 0.07, to: a.ear }); e.shot('tweek', { at: t + 4.1, gain: 0.04, to: a.ear }); a.whistle(t + 5, 0.9);
    },
    /* it is wound: three half turns of a key, the pawl falls behind each tooth, and the spring is tighter each time */
    arrive(e) { let t = e.t0 + 0.12; for (let i = 0; i < 3; i++) t = teeth(e, t, 7 - i, 0.52, 0.09, 0.72 + 0.03 * i, 0.2) + 0.24 + 0.05 * i; },
  };

  return { bakes, rooms: { table: { size: 5, t: 0.42, tone: 2400, near: 0.5, low: 120 } }, always, scenes, events };
};
