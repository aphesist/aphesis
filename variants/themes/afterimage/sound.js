/* ---------- the sound of afterimage: what stays when the light has gone ----------
   Far away, behind two doors, is what happens: a machine that pulls film. Close, dry, in the middle of the head, is what is over. A flash takes one instant out of the Adagio of Schubert's string quintet (D. 956), with everybody in the middle
   of a bow, and the instant stays, and ages as the colours of the picture do: one flash, one instant, a bar of it in some minutes. By night the machine is beside one, and two doors away somebody plays the piece at the pace at which it is played.
   SOURCES.md says where the notes and the numbers are from. */
const SOUND = (K) => {
  const { hz, clamp, draw, some, at, ring } = K, TAU = 2 * Math.PI;

  /* ---------- the workshop ---------- */
  /* a Fourier transform of a power of two, in place */
  const wheel = {}, fft = (a, b) => {
    const n = a.length, w = wheel[n] || (wheel[n] = Float64Array.from({ length: n }, (_, i) => (i & 1 ? -Math.sin(TAU * (i >> 1) / n) : Math.cos(TAU * (i >> 1) / n))));
    for (let i = 1, j = 0; i < n; i++) { let k = n >> 1; for (; j & k; k >>= 1) j ^= k; j ^= k; if (i < j) { let t = a[i]; a[i] = a[j]; a[j] = t; t = b[i]; b[i] = b[j]; b[j] = t; } }
    for (let l = 2; l <= n; l <<= 1) { const h = l >> 1, q = 2 * n / l; for (let i = 0; i < n; i += l) for (let o = 0, k = 0; o < h; o++, k += q) { const p = i + o, j = p + h, x = w[k], y = w[k + 1], u = a[j] * x - b[j] * y, v = a[j] * y + b[j] * x; a[j] = a[p] - u; b[j] = b[p] - v; a[p] += u; b[p] += v; } }
  };
  /* a band of noise, sample by sample; a short puff of it (late: it swells towards its end); a small hard thing that is hit, as [hertz, how strong, seconds]; and a bubble, which climbs a little */
  const band = (sr, r, f, q, a) => { const R = Math.exp(-Math.PI * f / q / sr), c = 2 * R * Math.cos(TAU * f / sr), G = a * Math.sqrt(1 - R) * 1.2; let x1 = 0, x2 = 0, y1 = 0, y2 = 0; return () => { const x = r() * 2 - 1, y = G * (x - x2) + c * y1 - R * R * y2; x2 = x1; x1 = x; y2 = y1; y1 = y; return y; }; };
  const puff = (D, sr, r, t, secs, f, q, a, late) => { const s = Math.max(0, Math.round(t * sr)), n = Math.min(D.length - s, Math.round(secs * sr)), g = band(sr, r, f, q, a); for (let i = 0; i < n; i++) D[s + i] += g() * Math.sin(Math.PI * Math.pow((i + 0.5) / n, late || 1)); };
  const hit = (D, sr, r, t, k, l) => { for (const [f, a, T] of l) if (f < sr * 0.45) ring(D, sr, f * (0.985 + 0.03 * r()), a * k * (0.75 + 0.5 * r()), T * (0.85 + 0.3 * r()), 0, Math.max(0, Math.round(t * sr))); };
  const wet = (D, sr, t, f, a, T, up) => { const s = Math.round(t * sr), n = Math.min(D.length - s, Math.round(T * 3.4 * sr)); let p = 0; for (let i = 0; i < n; i++) { const u = i / sr; p += TAU * f * (1 + up * u / T) / sr; D[s + i] += a * Math.sin(p) * Math.exp(-u / T) * Math.min(1, u / 0.0006); } };
  /* what small metal does when it is stopped: noise, not a tone, each band of it louder than the one below, and sooner gone. So it is in recordings of two old cameras */
  const snap = (D, sr, r, t, k) => { const s = Math.max(0, Math.round(t * sr)); for (const [f, a, T] of [[750, 0.3, 0.16], [2100, 0.6, 0.1], [5200, 1, 0.034]]) { const g = band(sr, r, f, 0.7, a * k), n = Math.min(D.length - s, Math.round(T * sr)); for (let i = 0; i < n; i++) D[s + i] += g() * Math.exp(-6.9 * i / n) * (1 - i / n); } };
  /* a few alike, but never quite: blows [when, how hard, how much of it is a snap, partial, partial...], and puffs [when, seconds, hertz, width, how strong, late] */
  const thing = (n, secs, blows, puffs) => some(n, () => draw(secs, (d, sr, r) => { for (const [t, k, z, ...l] of blows) { const u = t * (0.93 + 0.14 * r()), g = k * (0.8 + 0.4 * r()); hit(d[0], sr, r, u, g, l); if (z) snap(d[0], sr, r, u, z * g); } for (const q of puffs || []) puff(d[0], sr, r, ...q); }, { rate: 24000 }));

  /* The wood a dry string is put on: the air in the box, two modes of the body, and n smaller ones, with the hill the bridge makes. size: 1 a violin, .37 a cello */
  function* wood(D, sr, r, size, n) {
    const m = [], hill = 2300 * Math.sqrt(size), put = (f, a, q) => { if (f > sr * 0.45) return; const R = Math.exp(-Math.PI * f / q / sr), w = TAU * f / sr; m.push([2 * R * Math.cos(w), -R * R, a * (1 - R) * 2 * Math.sin(w) * (m.length & 1 ? -1 : 1), 0, 0]); };
    put(280 * size, 1.1, 14); put(460 * size, 1, 26); put(540 * size, 1, 22);
    for (let i = 0; i < n; i++) { const f = 640 * size * Math.pow(9 / Math.sqrt(size), (i + r() * 0.8) / n), h = Math.exp(-Math.pow(Math.log2(f / hill) / 0.42, 2)); put(f, (0.3 + 0.75 * h) * (0.5 + r()) * Math.min(1, Math.pow(1.5 * hill / f, 2)), (22 + 20 * r()) * Math.min(1, n / 30)); }
    for (let i = 0; i < D.length;) { for (const e = Math.min(D.length, i + 4096); i < e; i++) { const x = D[i]; let y = x * 0.04; for (let k = 0; k < m.length; k++) { const q = m[k], v = x + q[0] * q[3] + q[1] * q[4]; q[4] = q[3]; q[3] = v; y += v * q[2]; } D[i] = y; } yield; }
  }
  /* A string and the bow on it: two delays that meet under the bow, and between them the friction, which holds and lets go once in every period. a: how fast the bow goes; tie: the same bow goes on */
  function* bowed(D, sr, r, notes, o) {
    o = { vib: 5.3, wide: 10, swell: 0.28, bite: 0, noise: 0.22, ...o };
    const M = 4095, A = new Float32Array(M + 1), B = new Float32Array(M + 1), pole = 0.55, lag = pole / (1 - pole) - 0.25, kv = 1 - Math.exp(-1 / (0.012 * sr)), kp = 1 - Math.exp(-1 / (0.008 * sr)); let w = 0, lp = 0, v = 0, P = sr / notes[0].f, ph = r() * 6, wob = 0, hand = 1, nz = 0, j = 0, aim = 0, per = P, bite = 0;
    for (let i = 0; i < D.length; i++) {
      if (!(i & 15)) {
        const t = i / sr; while (j < notes.length - 1 && t >= notes[j + 1].t) j++; const q = notes[j], u = t - q.t, z = q.t + q.d - t, on = notes[j + 1];
        if (z < -0.5 && on && on.t - t > 0.1) { i = Math.floor((on.t - 0.05) * sr) & ~15; A.fill(0); B.fill(0); lp = v = aim = 0; yield; continue; }   /* a rest */
        wob += (r() - 0.5) * 0.4 - wob * 0.02; hand += (r() - 0.5) * 0.05 + (1 - hand) * 0.012; ph += TAU * o.vib * 16 / sr * (1 + 0.08 * wob);
        per = sr / (q.f * Math.pow(2, (o.wide * clamp((u - 0.2) / 0.6) * Math.sin(ph) + wob * 1.6) / 1200)) - lag;
        aim = u < 0 || z < 0 ? 0 : q.a * hand * (1 - o.swell / 2 + o.swell * Math.sin(Math.PI * clamp(u / q.d))) * (q.tie ? 1 : clamp(u / 0.16 + 0.15)) * (on && on.tie ? 1 : clamp(z / 0.14 + (on ? 0.12 : 0)));
        bite = o.bite * Math.exp(-Math.max(0, u) / 0.05);
        if (!(i & 4095)) yield;
      }
      v += (aim - v) * kv; P += (per - P) * kp; nz += (r() * 2 - 1 - nz) * 0.6; let p = w - P * 0.14 + 8192, k = p | 0; const x = B[k & M] * (1 - p + k) + B[(k + 1) & M] * (p - k); p = w - P * 0.86 + 8192; k = p | 0; const y = A[k & M] * (1 - p + k) + A[(k + 1) & M] * (p - k); lp += (x * 0.96 - lp) * (1 - pole);
      const dv = v * (1 + (o.noise + bite) * nz) + lp + y, s = Math.abs(dv * 2.8) + 0.75, s2 = s * s, f = dv * Math.min(0.98, 1 / (s2 * s2)); A[w] = f - lp; B[w] = f - y; w = (w + 1) & M; D[i] += x;
    }
  }
  /* A string that is let go. It swings in two planes, which are not quite of one pitch and do not last equally long, so it beats as it dies away; and while it swings wide it is a little too high.
     stiff: how much its partials are too high; soft: what plucks it (hertz); at: where, as a part of its length; bend: how much too high it begins; slow: how much sooner the high partials are gone */
  const plucked = (D, sr, t, f, a, T, stiff, soft, at, bend, slow) => {
    const s = Math.round(t * sr), X = new Float32Array(Math.min(D.length - s, Math.round(T * 1.2 * sr)) + 200), G = bend * 0.16 * sr;
    for (let k = 1; k < 24; k++) { const h = f * k * Math.sqrt(1 + stiff * k * k), g = a * Math.sin(Math.PI * k * at + 0.02) / k / (1 + Math.pow(h / soft, 2)), q = T / (1 + slow * k); if (h > sr * 0.45) break; ring(X, sr, h, g, q * 0.3, 1.4 + 0.9 * k * k, 0); ring(X, sr, h + 0.9 * h / f / k, g * 0.8, q, 2.1 * k, 0); }
    for (let i = 0; i < X.length - 200; i++) { const p = i + G * (1 - Math.exp(-i / (0.16 * sr))), j = p | 0; D[s + i] += X[j] + (X[j + 1] - X[j]) * (p - j); }
  };

  /* ---------- what was played ---------- */
  /* the second movement, until the first violin stops plucking: the three in the middle all of it, the other two four bars. A beat is a quaver, twelve in a bar; e# is written f, b# c and c## d */
  const LINES = {
    vn2: 'g#4:10 f#4:1 e4:1 | f#4:9 f#4:2 g#4:1 | a4:12 | g#4:9 g#4:1 c#5:1 b4:1 | a#4:10 a#4:1 b4:1 | c#5:4 b4:1 a#4:1 c#5:4 f#5:1 d5:1 | d#5:10 b4:1 a#4:1 | g#4:10 a#4:1 b4:1 | a#4:10 a#4:1 b4:1 | c#5:4 b4:1 a#4:1 c#5:4 f#5:1 c#5:1 | d5:9 f#5:1 d5:1 c#5:1 | b4:10 c#5:1 d5:1 | c#5:10 a4:1 g#4:1 | f#4:10 g#4:1 a4:1 | g#4:10 f#4:1 e4:1 | f#4:10 f#4:1 g#4:1 | a4:10 g4:1 f#4:1 | a4:10 g4:1 f#4:1 | b4:12',
    va: 'e4:10 d#4:1 b3:1 | d#4:9 d#4:2 f4:1 | f#4:12 | f#4:4 f4:1 d#4:1 f4:5 g#4:1 | f#4:10 f#4:1 g#4:1 | a#4:4 g#4:1 f#4:1 a#4:6 | b4:10 f4:1 f#4:1 | f#4:9 f4:1 f#4:1 g#4:1 | f#4:10 f#4:1 g#4:1 | a#4:4 g#4:1 f#4:1 a#4:6 | b4:9 f#4:1 g#4:1 a4:1 | a4:9 g#4:1 a4:1 b4:1 | a4:9 c#4:1 d#4:1 e4:1 | e4:9 d#4:1 e4:1 f#4:1 | e4:10 d#4:1 b3:1 | d4:11 f4:1 | f#4:10 e4:1 d4:1 | f#4:10 e4:1 d4:1 | g4:12',
    vc1: 'b3:11 g#3:1 | b3:12 | c#4:6 d4:2 c#4:4 | c#4:12 | c#4:12 | c#4:11 e4:1 | d#4:5 f#4:3 d#4:1 b3:2 c#4:1 | c#4:6 c4:3 b3:1 a#3:1 f3:1 | f#3:3 c#4:9 | c#4:11 f#4:1 | f#4:9 d4:2 e4:1 | e4:6 d#4:3 d4:1 c#4:1 g#3:1 | a3:11 b3:1 | b3:6 a#3:3 a3:1 g#3:1 d#3:1 | e3:2 b3:9 g#3:1 | b3:12 | a3:12 | c4:12 | b3:10 d4:1 e4:1',
    vc2: 'e3:2 r:3 g#3:1 e3:2 r:3 e3:1 | b2:2 r:3 d#3:1 b2:2 r:2 b2:1 a2:.5 g#2:.5 | f#2:2 r:3 a2:1 f#2:2 r:3 a2:1 | c#3:2 r:3 c#2:1 c#3:2 r:3 c#3:1',
    vn1: 'r:2 b4:.75 b4:.25 b4:3 r:2 b4:.75 b4:.25 b4:.12 e5:.88 b4:1 r:1 | r:2 b4:.75 b4:.25 b4:3 r:2 b4:.75 b4:.25 c#5:1 b4:1 r:1 | r:2 c#5:.75 c#5:.25 c#5:3 r:2 c#5:.75 c#5:.25 c#5:.12 f#5:.88 c#5:1 r:1 | r:2 c#5:.75 c#5:.25 c#5:3 r:2 c#5:.75 c#5:.25 c#5:.12 c#6:.88 c#5:1 r:1',
  };
  /* bar by bar, the string that is plucked at the bottom and what the first violin repeats at the top */
  const BASS = 'e3 b2 f#2 c#3 f#2 f#2 b2 c#3 f#2 f#2 b2 e3 a2 b2 e2 b2 d3 d3 g2'.split(' '), TOP = 'b4 b4 c#5 c#5 f#5 f#5 f#5 c#6 f#5 f#5 f#5 e6 a5 b5 e5 f#5 f#5 a5 b5'.split(' ');
  /* its first four bars as five people play them: pp, a quaver a little under a second, never quite together. What is short and on another pitch is on the same bow */
  const BEAT = 0.92, BAR = 12 * BEAT, bars = draw(4 * BAR + 1.6, function* (d, sr, r) {
    const O = d[0], play = function* (R, size, k, name, o, also) {
      const T = new Float32Array(Math.ceil(O.length / sr * R)), v = []; let last = null;
      for (const q of K.line(LINES[name]).notes) {
        if (q.at >= 48) break; const n = q.dur > 5 ? 2 : 1, tie = last && q.dur <= 1 && last.n !== q.n && last.at + last.dur > q.at - 0.01; last = q;
        for (let i = 0; i < n; i++) v.push({ t: 0.1 + (q.at + i * q.dur / n) * BEAT + (r() - 0.5) * 0.05, d: q.dur / n * BEAT, f: hz(q.n) * Math.pow(2, (r() - 0.5) * 9 / 1200), a: 0.048 * (0.88 + 0.24 * r()), tie });
      }
      v.forEach((q, i) => { if (v[i + 1]) q.d = Math.min(q.d, v[i + 1].t - q.t); }); yield* bowed(T, R, r, v, o); if (also) also(T, R); yield; yield* wood(T, R, r, size, 24); for (let i = 0; i < O.length; i++) { const u = i * R / sr, j = u | 0, x = u - j; O[i] += k * ((T[j] || 0) * (1 - x) + (T[j + 1] || 0) * x); } yield;
    };
    const how = { swell: 0.8, bite: 0.8, noise: 0.42 }; yield* play(24000, 1, 0.9, 'vn1', { ...how, wide: 22 }); yield* play(16000, 1, 0.62, 'vn2', { ...how, wide: 15 }); yield* play(16000, 0.8, 0.8, 'va', { ...how, vib: 5, wide: 14 });
    yield* play(16000, 0.37, 1.2, 'vc1', { ...how, vib: 4.9, wide: 12 }, (T, R) => { for (const q of K.line(LINES.vc2).notes) plucked(T, R, 0.1 + q.at * BEAT, hz(q.n), 0.27, Math.min(q.dur * BEAT + 0.9, 2.4), 6e-5, 700, 1 / 6, 0.005, 0.28); });
    /* and it is on film: specks, each at its own place, so that they come round with the music */
    let top = 0; for (const v of O) top = Math.max(top, Math.abs(v)); for (let i = 0; i < 900; i++) { const j = Math.floor(r() * (O.length - 9)), a = top * 0.5 * Math.pow(r(), 7) * (r() < 0.5 ? -1 : 1), n = 1 + Math.floor(5 * r() * r()); for (let k = 0; k < n; k++) O[j + k] += a * Math.sin(Math.PI * (k + 0.7) / (n + 0.4)); }
  }, { rate: 16000 });

  /* Stills. A bow that goes on is looked at for a moment, and shown twelve times a second, each time from another place of the bow, with its partials beginning somewhere else and the grain between them brought up.
     It is heard as film is seen: it stands, and it flickers */
  const stills = (n, size) => ({ f: hz(n), ...draw(6.5, function* (d, sr, r) {
    const N = 4096, S = new Float32Array(sr * 6), L = d[0].length, F = Math.round(L / sr * 12), edge = Math.round(sr * 0.03), len = Math.ceil(L / F) + edge, re = new Float64Array(2 * N), im = new Float64Array(2 * N), a = new Float64Array(N), b = new Float64Array(N);
    yield* bowed(S, 2 * sr, r, [{ t: 0.02, d: 9, f: hz(n), a: 0.06 }], { wide: 2 }); yield* wood(S, 2 * sr, r, size, 34);
    for (let f = 0; f < F; f++) {
      const p = sr * 1.2 + r() * (S.length - sr * 1.3 - 2 * N), q = 1 + (r() - 0.5) * 0.009, g = 1 + (r() - 0.5) * 0.35; for (let i = 0; i < 2 * N; i++) { const u = p + i * q, j = u | 0; re[i] = (S[j] + (S[j + 1] - S[j]) * (u - j)) * (0.5 - 0.5 * Math.cos(Math.PI * i / N)); im[i] = 0; } yield; fft(re, im); yield;
      a.fill(0); b.fill(0); for (let k = 8; k < N / 2; k++) { const m = Math.pow(Math.hypot(re[k], im[k]), 0.6) * g * Math.pow(1 + Math.pow(k * sr / N / 2200, 2), -0.25), u = r() * TAU, v = r() * TAU, lr = m * Math.cos(u), li = m * Math.sin(u), rr = m * Math.cos(v), ri = m * Math.sin(v); a[k] = lr - ri; b[k] = li + rr; a[N - k] = lr + ri; b[N - k] = rr - li; } fft(a, b);
      const s = Math.round(f * L / F); for (let i = 0; i < len; i++) { const c = Math.min(i, len - i), w = c < edge ? 0.5 - 0.5 * Math.cos(Math.PI * c / edge) : 1, j = (s + i) % L; d[0][j] += a[i] * w; d[1][j] += b[i] * w; } yield;
    }
  }, { ch: 2, rate: 16000, loop: true, whole: true }) });

  /* ---------- the machine ---------- */
  /* one picture in a gate: the claw takes a hole (thin, high), pulls the film down (it hisses on the plate), stops it, and then the two loops of film above and under the gate slap their guides */
  const picture = (D, sr, r, t, k) => {
    const h = (ms, ...l) => hit(D, sr, r, t + (ms + 0.5 * (r() - 0.5)) / 1000, k, l), p = (ms, secs, f, q, a) => puff(D, sr, r, t + ms / 1000, secs, f, q, a * k);
    h(0, [2620, 0.03, 0.016], [3800, 0.015, 0.01]); p(0.5, 0.0085, 1150, 0.9, 0.1); h(9, [318, 0.1, 0.09], [442, 0.1, 0.08], [845, 0.4, 0.07], [1165, 0.24, 0.055], [1510, 0.09, 0.035], [2450, 0.05, 0.02], [3700, 0.02, 0.01]); p(9, 0.004, 1500, 0.7, 0.35);
    h(14, [335, 0.1, 0.07], [610, 0.08, 0.03]); p(14, 0.007, 850, 0.8, 0.22); h(25, [330, 0.05, 0.05], [860, 0.06, 0.03]);
  };
  /* eleven turns of the sprocket, eighteen pictures a second: one tooth of the twelve is worn. With them the motor, the wheels, and the case, which answers to them at some places and never stops */
  const run = draw(132 / 18, function* (d, sr, r) {
    const D = d[0], p = [r(), r(), r()].map((x) => x * TAU), B = [[165, 6, 0.09], [205, 14, 0.05], [320, 7, 0.2], [441, 8, 0.13], [850, 4, 0.015], [1700, 0.7, 0.012]].map((q) => band(sr, r, ...q)); let a = 0;
    for (let i = 0; i < 133; i++) { const w = i % 12 === 7; picture(D, sr, r, i / 18 + 0.0015 * (r() - 0.5) + (w ? 0.004 : 0), w ? 1.7 : i % 2 ? 0.92 : 1.06); if (i % 24 === 0) yield; }
    for (let i = 0; i < D.length; i++) { const t = i / sr; let y = 0; for (const q of B) y += q(); a += (r() - 0.5) * 0.02 - a * 0.002; const f = 1 + 0.12 * a; D[i] += y * (0.85 + 0.15 * Math.sin(TAU * 54 * t)) + f * (0.02 * Math.sin(TAU * 100 * t + p[0]) + 0.012 * Math.sin(TAU * 200 * t + p[1]) + 0.006 * Math.sin(TAU * 396 * t + p[2] + 0.6 * Math.sin(TAU * 1.5 * t))); if (!(i & 8191)) yield; }
  }, { rate: 16000, loop: true, seam: 1 / 18 });

  /* ---------- the flash, and what the ear makes of it ---------- */
  /* Noise with a gap in it, as steep as can be, from one pitch to half as much again. When it has gone on for some seconds and stops, the ear by itself makes a faint tone in the gap, for as long as it takes to forget (Zwicker, 1964).
     It is in no file. The noise is only turned until that tone is a note of what is to come */
  const EAR = hz('b6'), gap = { f: EAR, ...draw(131072 / 24000, function* (d, sr, r) {
    const N = d[0].length, a = new Float64Array(N), b = new Float64Array(N), lo = EAR / 1.17; for (let k = 1; k < N / 2; k++) { const f = k * sr / N, m = f < 110 || f > 8000 || (f > lo && f < lo * 1.5) ? 0 : Math.min(1, f / 500) / (1 + Math.pow(f / 4300, 2)), p = r() * TAU; a[k] = a[N - k] = m * Math.cos(p); b[k] = m * Math.sin(p); b[N - k] = -b[k]; } yield; fft(a, b); yield; d[0].set(a);
  }, { rate: 24000, loop: true, whole: true }) };

  /* ---------- the instants ---------- */
  /* every moment at which one of the three in the middle goes on to another note: what they hold then, what is under them and above. ear: the note of it that an ear can make by itself */
  const PLAYERS = [['violin', hz('b4'), -0.4], ['viola', hz('f#4'), 0.05], ['cello', hz('c#4'), 0.42]], INSTANTS = (() => {
    const P = ['vn2', 'va', 'vc1'].map((k) => K.line(LINES[k]).notes), at = [0, 0, 0], l = []; let t = 0, was = '';
    while (t < Infinity) {
      const n = P.map((v, k) => v[at[k]].n), b = Math.floor(t / 12), ear = n.map((v) => v + 12 * Math.round((95 - v) / 12)).reduce((x, y) => (Math.abs(y - 95) < Math.abs(x - 95) ? y : x));
      if (n.join() !== was) { was = n.join(); l.push({ n, ear: hz(ear), bass: hz(BASS[b]), top: hz(TOP[b]) }); }
      const go = P.map((v, k) => (v[at[k] + 1] ? v[at[k] + 1].at : Infinity)); t = Math.min(...go); go.forEach((g, k) => { if (g < t + 0.01) at[k]++; });
    } return l;
  })();
  /* the three of them, each a loop of stills. turn(q, t, down): brought to other notes, so many semitones lower, while nobody hears it. even: whoever asks moves the balance between them himself */
  const trio = (s, to, q, even) => {
    const w = even || s.walk(0.07), v = PLAYERS.map(([name, f, p], i) => { const n = s.loop(name, { rate: hz(q.n[i]) / f }), g = s.gain(0.17), a = s.pan(p); n.connect(g).connect(a).connect([].concat(to)[i] || to); if (!even) { s.lean(w, g.gain, [0.07, -0.06, 0.05][i]); s.lean(w, n.playbackRate, [0.004, -0.003, -0.004][i]); } return { n, g, f }; });
    return { v, turn(q, t, down) { v.forEach((c, i) => c.n.playbackRate.setValueAtTime(hz(q.n[i] - (down || 0)) / c.f, t)); } };
  };
  /* An instant comes up as a print does in its bath, light first, and what it loses first is its body. Its first pictures come one by one, with dark between them, until there are twelve in a second */
  const print = (s, to, q, o) => {
    o = { rise: 3.2, wait: 2.7, stay: 46, thin: 760, k: 1, ...o }; const film = s.gain(1, to), g = s.gain(0, film), gate = s.gain(1, g), hp = s.high(2400), lp = s.low(5200), T = trio(s, hp, q); hp.connect(lp).connect(gate); s.sway(film.gain, 0.14, 6);
    return { g, lp, T, up(q, t) {
      const l = [0, 0]; for (let i = 0; i < 44; i++) { const u = i / 12, v = Math.min(1, 0.02 * Math.pow(1.17, i)) * (s.r() < Math.pow(i / 40, 1.3) + 0.06 ? s.rnd(0.6, 1) : 0.25); l.push(u + 0.012, v, u + 0.07, v); } s.env(gate.gain, t + o.wait, l.concat(3.8, 1));
      s.to(g.gain, 0, 0.08, t - 0.1); T.turn(q, t + 0.25); s.to(hp.frequency, 2400, 0.05, t + 0.2); s.then(hp.frequency, 95, 5.4, t + o.wait); s.then(g.gain, o.k, o.rise, t + o.wait - 0.2); s.then(hp.frequency, o.thin, o.stay, t + o.wait + 8); s.then(g.gain, 0.07 * o.k, o.stay, t + o.wait + 7);
    } };
  };
  /* the lamp goes off: a pressure, and with it the string that is plucked under this instant */
  const report = (s, t, q, k) => { if (s.dark) k *= 0.4; s.shot('pop', { at: t, gain: 0.1 * k, low: 1100 }); s.shot('pluck', { at: t + 0.003, f: q.bass, gain: 0.09 * k, low: 420, dur: 1.2, rel: 0.9 }); };
  /* the first violin's one figure, long short long, so slowly that it is no figure any more */
  const figure = (s, t, q, k, to) => { [[0, 1.9, 1.2], [2.05, 0.62, 0.3], [2.72, 7.4, 0.5]].forEach(([at, d, a], i) => s.shot('glint', { at: t + at, dur: d + 0.5, att: a, rel: i > 1 ? 5.5 : 0.6, f: q.top * 2, gain: 0.1 * k, pan: -0.2, to })); };

  /* ---------- what stands in more than one room ---------- */
  /* by day one thing, by night the other */
  const two = (s) => { const day = s.gain(1, s.out), eve = s.gain(0, s.out); s.night((k, secs) => { s.to(day.gain, 1 - k, secs); s.to(eve.gain, k, secs); }); return [day, eve]; };
  /* The projector. Two doors leave it its lowest sounds, and the crack of them a little of its voice, once in a turn of the reel. near: it stands beside one */
  const machine = (s, far, near) => {
    const n = s.loop('run'), f = s.gain(far, s.out), b = s.gain(0, s.out), lo = s.low(360), c = s.gain(0.17); n.connect(lo).connect(f); n.connect(s.band(900, 0.7)).connect(c).connect(f); n.connect(s.shelf(2600, -7)).connect(b); s.sway(n.playbackRate, 0.004, 0.21); s.wave(c.gain, 0.08, 0.29);
    s.night((k, secs) => { s.to(f.gain, k ? 0 : far, secs); s.to(b.gain, k ? near : 0, secs); }); return { n, lo, f, b, far, near, sink(t, k, secs) { s.to(f.gain, s.dark ? 0 : far * k, secs, t); }, stop(T) { s.to(f.gain, 0.006, 0.05, T); s.then(f.gain, far, 7, T + 3.4); } };
  };
  /* two doors away somebody plays: four bars, again and again, sometimes only from the second or the third. A wall lets through the plucked bass and the middle */
  const quintet = (s, to, k) => { const lo = s.low(400), r = s.peak(210, 1.5, 3), g = s.gain(k || 0.3, to); lo.connect(r).connect(g); s.every(0, (t) => { const b = s.pick([0, 0, 1, 2]); if (s.dark) s.shot('bars', { at: t, from: b * BAR, dur: (4 - b) * BAR + 1.4, att: 2.2, gain: 0.5, to: lo }); return s.dark ? (4 - b) * BAR + s.rnd(5, 12) : 3; }, { first: 0.5 }); return { g, lo }; };
  /* the air of a room, with a slice of it missing. And, hardly at all, the lamp's converter, which climbs while it fills */
  const air = (s, to) => {
    const n = s.loop('gap'), g = s.gain(0, to), w = s.osc(2300), h = s.gain(0, to); n.connect(g); w.connect(h);
    return { before(T, q, d) { n.playbackRate.setValueAtTime(q.ear / EAR, Math.max(T - 12.4, s.now)); s.to(g.gain, 0.11, d * 0.6, T - d); s.env(w.frequency, T - 11, [0, 2300, 2, 4300, 5, 6300, 9.6, 7600]); s.to(h.gain, 0.0011, 5, T - 10.8); s.then(h.gain, 0, 0.6, T - 1.6); }, stop(T) { s.to(g.gain, 0, 0.04, T); }, off() { s.to(g.gain, 0, 2); s.to(h.gain, 0, 0.5); } };
  };
  /* a lamp and its transformer: a hundred hertz, and what rides on it */
  const lamp = (s, v, to, f) => { const g = s.gain(v, to || s.out), l = s.low(1400); s.osc(f || 100, [1, 0.5, 0.34, 0.12, 0.2, 0.05, 0.12]).connect(l).connect(g); return g; };

  return {
    level: 1,
    bakes: {
      cello: stills('c#4', 0.37), viola: stills('f#4', 0.8), violin: stills('b4', 1), glint: stills('f#5', 1), run, gap, bars,
      frame: some(4, () => draw(0.3, (d, sr, r) => { picture(d[0], sr, r, 0.002, 1); snap(d[0], sr, r, 0.011, 0.35); snap(d[0], sr, r, 0.016, 0.15); }, { rate: 24000 })),
      /* a splice: two layers and their cement go over a wheel: thicker, softer, twice */
      splice: thing(3, 0.4, [[0.012, 1, 0.12, [142, 0.5, 0.12], [268, 0.4, 0.09], [540, 0.3, 0.05], [1240, 0.14, 0.03]], [0.046, 0.6, 0.15, [168, 0.4, 0.1], [610, 0.25, 0.04], [1900, 0.08, 0.015]]], [[0.01, 0.012, 700, 0.7, 0.8], [0.043, 0.009, 1100, 0.7, 0.5]]),
      /* the lamp: gas that is suddenly hot pushes at the glass, and the dish behind it answers. A pressure, no bang */
      pop: some(3, () => draw(0.35, (d, sr, r) => { const D = d[0]; for (let i = 0; i < 0.12 * sr; i++) { const t = i / sr; D[i] += 0.9 * Math.sin(TAU * 105 * t) * Math.exp(-t / 0.012) * Math.min(1, t / 0.0012); } puff(D, sr, r, 0, 0.016, 480, 0.9, 0.9, 0.5); hit(D, sr, r, 0.0015, 1, [[640, 0.09, 0.07], [1130, 0.05, 0.05], [1890, 0.02, 0.03]]); }, { rate: 24000 })),
      /* the second cello's string, and a wire a wet film hangs on: stiffer, shorter of breath, and with a clip that rattles on it */
      pluck: at(['f#2', 'd3', 'g#3'], (f) => draw(2.4, function* (d, sr, r) { plucked(d[0], sr, 0.002, f, 1, 2.3, 6e-5, 620, 1 / 6, 0.005, 0.28); puff(d[0], sr, r, 0, 0.012, 420, 0.7, 0.5); yield; yield* wood(d[0], sr, r, 0.37, 20); }, { rate: 16000 })),
      wire: at(['b2', 'f#3', 'e4'], (f) => draw(4, function* (d, sr, r) {
        const D = d[0]; plucked(D, sr, 0.002, f, 1, 5, 1.2e-3, 4500, 0.07, 0.018, 0.08); yield; for (let i = 0, t = 0.004; i < 9; i++) { hit(D, sr, r, t, 0.1 * Math.exp(-i / 4), [[2900, 1, 0.012], [4300, 0.7, 0.008], [1700, 0.6, 0.016]]); t += (1 / f) * (1 + Math.floor(r() * 3)); }
        yield* wood(D, sr, r, 1.2, 14); for (let i = 0; i < D.length; i++) D[i] *= clamp((D.length - i) / sr / 1.6);
      }, { rate: 24000 })),
      /* water that runs through a bath all the time; a tray that is lifted at one side and let down; a drop that falls into one; and tongs laid on its rim */
      bath: draw(8.3, function* (d, sr, r) { const g = band(sr, r, 700, 0.5, 0.05), h = band(sr, r, 2100, 0.6, 0.02); for (let i = 0; i < d[0].length; i++) { d[0][i] = g() + h(); if (!(i & 16383)) yield; } for (let i = 0; i < 2600; i++) { const f = 380 * Math.pow(9, Math.pow(r(), 1.5)); wet(d[0], sr, r() * 8.6, f, Math.pow(r(), 3) * Math.pow(600 / f, 0.5), 0.003 + 7 / f, 0.02 + 0.07 * r()); if (!(i & 127)) yield; } }, { rate: 16000, loop: true }),
      rock: some(3, () => draw(2.9, function* (d, sr, r) {
        const D = d[0], a = 0.75 + 0.2 * r(), b = 1.75 + 0.3 * r(), e = (t) => Math.exp(-Math.pow((t - a) / 0.3, 2)) + 0.55 * Math.exp(-Math.pow((t - b) / 0.36, 2)), g = band(sr, r, 560, 1.2, 0.05), h = band(sr, r, 1700, 1, 0.012); for (let i = 0; i < D.length; i++) D[i] = (g() + h()) * e(i / sr); yield;
        for (let i = 0; i < 420; i++) { const t = r() * 2.6, k = e(t), big = Math.pow(r(), 2.5), f = 2300 * Math.pow(0.15, big) * (0.75 + 0.5 * r()); if (r() < k) wet(D, sr, t, f, (0.05 + 0.5 * big * r()) * k, 0.003 + 7 / f, 0.02 + 0.08 * r()); if (!(i & 63)) yield; }
      }, { rate: 16000 })),
      drop: some(5, (i) => draw(0.35, (d, sr, r) => { const D = d[0], f = 760 + 260 * i; puff(D, sr, r, 0, 0.0018, 2800, 0.8, 0.12); wet(D, sr, 0.011 + 0.009 * r(), f, 0.8, 0.016 + 6 / f, 0.09); if (i & 1) wet(D, sr, 0.07 + 0.03 * r(), f * 1.35, 0.3, 0.016, 0.06); }, { rate: 24000 })),
      tongs: thing(2, 0.4, [[0, 1, 0.2, [405, 0.5, 0.11], [735, 0.35, 0.08], [1180, 0.3, 0.12], [2870, 0.16, 0.07]], [0.095, 0.5, 0.2, [405, 0.5, 0.1], [735, 0.35, 0.07], [1180, 0.3, 0.1], [2870, 0.16, 0.05]]]),
      /* the clockwork of the enlarger, the lever that lights it, and the switch on its cord */
      tick: thing(3, 0.12, [[0, 1, 0.5, [1880, 0.2, 0.012], [735, 0.25, 0.022], [350, 0.15, 0.03]], [0.007, 0.4, 0.5, [1200, 0.2, 0.012]]]),
      clack: thing(2, 0.3, [[0, 0.3, 0.6], [0.021, 1, 0.5, [188, 0.5, 0.09], [420, 0.35, 0.07], [1230, 0.15, 0.035]], [0.03, 0.45, 0.6], [0.052, 0.3, 0.5, [260, 0.4, 0.06], [890, 0.2, 0.03]]], [[0.021, 0.006, 900, 0.7, 0.4]]),
      pull: thing(2, 0.3, [[0, 0.25, 1], [0.012, 0.14, 1], [0.041, 1, 1, [205, 0.1, 0.075], [392, 0.09, 0.06], [735, 0.05, 0.035]], [0.0475, 0.5, 1], [0.063, 0.3, 1, [392, 0.08, 0.05]]]),
      /* strips of film that touch as they hang: stiff, thin, dry */
      strip: some(3, () => draw(1.1, function* (d, sr, r) { const D = d[0], g = band(sr, r, 2500, 0.8, 0.03), e = (t) => Math.exp(-Math.pow((t - 0.35) / 0.26, 2)); let y = 0; for (let i = 0; i < D.length; i++) { y += (r() - 0.5) * 0.03 - y * 0.004; D[i] = g() * e(i / sr) * Math.max(0, 1 + 2 * y); } yield; for (let i = 0; i < 130; i++) { const t = r() * 1.05, a = e(t) * Math.pow(r(), 4) + 0.01, f = 700 * Math.pow(6, r()); hit(D, sr, r, t, a, [[f, 0.5, 0.012], [f * 1.7, 0.4, 0.007], [f * 2.9, 0.25, 0.004]]); puff(D, sr, r, t, 0.0015, f * 1.4, 0.9, a); } }, { rate: 24000 })),
      /* a curtain of rubbered cloth that runs across and is caught; and the train of wheels that holds the second one back */
      curtain: thing(3, 0.4, [[0.004, 0.3, 1], [0.036, 1, 1, [236, 0.05, 0.06], [410, 0.05, 0.05], [690, 0.04, 0.04]], [0.0415, 0.6, 1], [0.047, 0.45, 1, [1180, 0.04, 0.03]], [0.058, 0.35, 1], [0.071, 0.14, 1], [0.086, 0.2, 1]], [[0.004, 0.034, 2100, 0.45, 0.25, 2]]),
      gear: draw(3.7, function* (d, sr, r) { for (let t = 0, i = 0; t < 4; i++) { const k = (i % 2 ? 0.6 : 1) * (0.7 + 0.6 * r()); snap(d[0], sr, r, t, 0.5 * k); hit(d[0], sr, r, t, k, [[1420, 0.05, 0.01], [610, 0.05, 0.02], [365, 0.04, 0.03]]); t += (1 / 46) * (1 + 0.05 * Math.sin(TAU * i / 15) + 0.09 * (r() - 0.5)); if (!(i & 15)) yield; } }, { rate: 16000, loop: true, seam: 0.2 }),
      /* the emulsion: a blister that lifts and gives; and a sheet that falls flat on the glass, on a cushion of its own air */
      blister: some(5, (i) => draw(0.16, (d, sr, r) => { const f = 250 + 95 * i; puff(d[0], sr, r, 0, 0.002, 2300, 0.8, 0.12); wet(d[0], sr, 0.002, f, 1, 0.011, 0.3); wet(d[0], sr, 0.004, f * 2.3, 0.25, 0.006, 0.2); }, { rate: 24000 })),
      sheet: thing(2, 0.5, [[0.16, 1, 0.2, [118, 0.4, 0.09], [262, 0.42, 0.08], [470, 0.28, 0.06], [980, 0.1, 0.03]]], [[0, 0.17, 380, 0.5, 0.22, 2.4], [0.16, 0.014, 850, 0.6, 0.55, 0.6]]),
    },
    /* one clock for all screens: the picture's own, which says when it is dazzled next (without one it is every 44 to 64 seconds). A screen says what it does twelve seconds before, at the flash, and when it was called off */
    always(w) {
      const me = { i: w.pick([0, 0, 12, 27]), at: w.t0 + 52, armed: false, fired: false, on: [], get q() { return INSTANTS[me.i % INSTANTS.length]; }, get next() { return INSTANTS[(me.i + 1) % INSTANTS.length]; } };
      const tell = (f, ...a) => { me.on = me.on.filter(([s]) => !s.over); me.on.forEach(([s, h]) => { if (!s.until && h[f]) h[f](...a); }); };
      me.enter = (s, h) => { me.i++; me.at = s.t0 + w.rnd(46, 58); me.armed = me.fired = false; me.on.push([s, h]); return me.q; };
      w.watch((S) => {
        const now = w.now, st = K.V && K.V.world && K.V.world.st, b = st ? st.blink - S.t : NaN; if (b > 0.1 && b < 90) me.at = now + b; else if (me.at < now - 1) me.at = now + w.rnd(44, 64);
        const d = me.at - now; if (d > 14) { if (me.armed && !me.fired) tell('off'); me.armed = me.fired = false; }
        if (d < 13 && d > 3 && !me.armed) { me.armed = true; tell('before', me.at, me.next); } if (d < 1.3 && !me.fired) { me.fired = true; me.i++; tell('flash', me.at, me.q); }
      }, 0.25);
      return me;
    },
    scenes: {
      /* the dark room, and the machine two doors away. A door one reaches for opens it a little */
      home(s) {
        const C = s.always, [day, eve] = two(s), M = machine(s, 0.14, 0.13), A = air(s, day), P = print(s, day, C.next, { k: 1.15 }), Q = quintet(s, eve, 0.33); let turns = 0, still = 0;
        const q = C.enter(s, {
          /* the first time always, later sometimes shorter, and sometimes nothing warns */
          before(T, q) { const d = turns++ ? s.pick([11.5, 11.5, 9, 0]) : 11.5; if (s.dark || !d) return; A.before(T, q, d); M.sink(T - d - 0.5, 0.3, d * 0.6); s.to(P.g.gain, 0, d * 0.6, T - d - 1); },
          flash(T, q) {
            /* by night the claw misses, only the motor goes on, and for three seconds one hears who plays */
            if (s.dark) { s.to(M.b.gain, 0.025, 0.06, T); s.to(Q.lo.frequency, 1300, 0.5, T); s.then(M.b.gain, M.near, 1.1, T + 2.8); s.then(Q.lo.frequency, 400, 3, T + 3.4); } else { report(s, T, q, 0.6); A.stop(T); M.stop(T); if (s.chance(0.75)) figure(s, T + s.rnd(13, 19), q, 1, day); } P.up(q, T); still = T + 12;
          },
          off() { A.off(); M.sink(0, 1, 4); },
        });
        P.up(q, s.t0); figure(s, s.t0 + 14, q, 1, day); s.night((k) => { if (k) A.off(); });
        s.every(170, (t) => { if (t < still) return 13; [0, 0.41, 0.83].forEach((u, i) => s.shot('splice', { at: t + u, gain: 0.05 - 0.012 * i, low: s.dark ? 3000 : 500, pan: 0.1 * i })); }, { first: s.rnd(50, 140) });
        s.watch((S) => { const k = S.focus >= 0; if (k === M.k || s.dark) return; M.k = k; s.to(M.lo.frequency, k ? 1100 : 360, k ? 0.8 : 2.5); }, 0.3);
        s.pointer(({ v }) => s.to(P.lp.frequency, 5200 + 2600 * clamp(v), v ? 0.4 : 3));
      },
      /* the enlarger and its baths. The lamp burns for as long as the clockwork says; then the sheet slides into the tray, the tray is rocked, and the instant comes up under the water and moves with it. The hand stirs it */
      book(s) {
        const C = s.always, [day, eve] = two(s), W = s.gain(0.072, s.out), wl = s.low(1700), under = s.low(700, 2), L = lamp(s, 0), P = print(s, under, C.next, { k: 1.1, stay: 60, thin: 300 }), Q = quintet(s, eve, 0.34); wl.connect(W); under.connect(day); s.wave(under.frequency, 160, 0.19);
        [-0.6, 0.6].forEach((p, i) => s.loop('bath', { rate: i ? 0.91 : 1 }).connect(s.pan(p)).connect(wl)); s.sway(W.gain, 0.03, 0.08);
        let until = 0; const tick = s.every(0, (t) => { if (t < until || s.dark) s.shot('tick', { at: t, gain: s.dark ? 0.02 : 0.045, pan: 0.35, low: 2600 }); return s.dark ? 1 : 0.5; });
        const tray = (t, k) => { s.shot('rock', { at: t, gain: 0.09 * k, pan: s.rnd(-0.3, 0.3), low: 2400, rate: s.rnd(0.92, 1.06) }); s.to(under.frequency, 700 + 900 * k, 0.7, t + 0.5); s.then(under.frequency, 700, 2.4, t + 1.6); };
        const q = C.enter(s, {
          before(T) { if (s.dark) return; s.shot('clack', { at: T - 11, gain: 0.05, pan: 0.3, low: 2200 }); s.to(L.gain, 0.0075, 0.3, T - 11); until = T - 0.2; s.to(P.g.gain, 0, 8, T - 12); },
          flash(T, q) { if (s.dark) return; s.shot('clack', { at: T, gain: 0.07, pan: 0.3, low: 2200 }); report(s, T, q, 0.5); s.to(L.gain, 0, 0.08, T); P.up(q, T); tray(T + 1.2, 1); },
          off() { until = 0; s.to(L.gain, 0, 1); },
        });
        P.up(q, s.t0); s.every(5.4, (t) => tray(t, s.rnd(0.35, 0.7)), { first: 1.5, even: 0.12 }); s.every(9, (t) => { s.shot('drop', { at: t, gain: s.rnd(0.008, 0.03), pan: s.rnd(-0.5, 0.7), low: 3000 }); });
        s.night((k, secs) => { s.to(L.gain, k ? 0.003 : 0, secs); s.to(W.gain, k ? 0.036 : 0.072, secs); }); let last = 0;
        s.pointer(({ x, v }, t) => { if (v > 0.25 && t > last + 0.5) { last = t; s.shot('rock', { at: t, from: 0.55, dur: 0.9, att: 0.3, rel: 0.5, gain: 0.05 * clamp(v), pan: x * 1.4 - 0.7, rate: s.rnd(1, 1.25), low: 2600 }); } });
      },
      /* The drying lines, and the warm air that is blown over them. What is plucked in the score is plucked here, on a wire with clips and wet film on it, and the others hum with it. When the air swells the strips touch.
         By night the wires are not plucked but bowed. Scrolling pulls a strip over the edge, hole by hole */
      archive(s) {
        const C = s.always, [day, eve] = two(s), M = machine(s, 0.055, 0.036), warm = s.gain(0.27, s.out), wf = s.low(520); s.noise('pink', true).connect(s.high(140)).connect(wf).connect(warm); s.sway(warm.gain, 0.06, 0.06); s.sway(wf.frequency, 120, 0.05);
        let still = 0; C.enter(s, { flash(T, q) { still = T + 5; report(s, T, q, 0.45); M.stop(T); s.to(warm.gain, 0.03, 0.1, T); s.then(warm.gain, 0.27, 6, T + 2.5); [...q.n.map((n) => hz(n - 12)), q.top / 2].forEach((f, i) => s.shot('wire', { at: T + 0.05 + 0.09 * i, f, att: 0.25, gain: 0.06, pan: -0.6 + 0.4 * i, low: 1800 })); } });
        const wire = (t, f, k, l) => {
          const p = ((f * 7.3) % 1.6) - 0.8; if (s.dark) { s.shot(f > 260 ? 'violin' : 'cello', { at: t, f, dur: 5.6, att: 2.2, rel: 3, gain: 0.14 * k, pan: p, low: 1400, to: eve }); return; }
          s.shot('wire', { at: t, f, gain: 0.115 * k, pan: p, low: 4200, to: day }); (l || []).forEach((h, i) => s.shot('wire', { at: t + 0.05 + 0.1 * i, f: h, att: 0.8, gain: 0.21 * k, pan: 0.5 * i - 0.5, low: 1600, to: day }));
        };
        s.every(0, (t, i) => {
          const q = C.q, k = i % 4; if (t > still && s.chance(0.8)) { if (k === 1) wire(t, q.top / 2, 0.8, [q.top]); else if (k === 2) [hz(q.n[1]), hz(q.n[0]), q.top].forEach((f, j) => wire(t + 0.03 * j + 0.02 * s.r(), f, 0.55)); else wire(t, k ? q.bass * 2 : q.bass, 1, [hz(q.n[2]), hz(q.n[1])]); }
          return [2, 1, 2, 1][k] * s.rnd(2, 2.6);
        }, { first: 0.8 });
        s.every(5, (t) => { if (t > still) s.shot('drop', { at: t, gain: s.rnd(0.02, 0.07), pan: 0.45, low: 3200 }); });
        s.every(17, (t) => { if (t < still) return 6; s.to(warm.gain, 0.4, 1.2, t - 0.4); s.then(warm.gain, 0.27, 4, t + 1.4); s.shot('strip', { at: t + 0.5, gain: s.rnd(0.03, 0.09), pan: s.rnd(-0.8, 0.8), low: 3400, rate: s.rnd(0.8, 1.1) }); }, { first: 5 });
        let was; s.watch((S) => { const y = S.scroll || 0, n = was === undefined ? 0 : Math.min(3, Math.abs(y - was) / 60); was = y; for (let i = 0; i < n; i++) s.shot('frame', { at: s.now + 0.05 + 0.08 * i, gain: 0.03, rate: 1.4, low: 3000 }); }, 0.25);
      },
      /* One plate, exposed for as long as one looks. Three lamps, three players, three places, never quite in register. Now and then a hand goes by, and its shadow passes three times. By night only the hand is light */
      wall(s) {
        const C = s.always, on = [0, 1, 2].map(() => s.gain(0, s.out)), tint = [s.high(1100), s.band(900, 0.45), s.low(520)], T = trio(s, tint, C.next), L = [99.8, 100, 100.3].map((f, i) => { const p = s.pan(0.7 * (i - 1)); p.connect(s.out); return lamp(s, 0.004, p, f); }); tint.forEach((f, i) => f.connect(on[i])); quintet(s, two(s)[1], 0.3); const v = [0.66, 1.25, 0.88]; let held = 0;
        const all = (t, gap, secs) => { if (!s.dark) on.forEach((g, i) => s.to(g.gain, v[i], secs, t + gap * [1, 2, 0][i])); }, q = C.enter(s, { flash(at, q) { report(s, at, q, 0.8); on.forEach((g) => s.to(g.gain, 0, 0.06, at)); T.turn(q, at + 0.5); T.v.forEach((c) => c.n.detune && c.n.detune.setValueAtTime(s.rnd(-9, 9), at + 0.5)); held = at + 9; all(at + 1.5, 1.3, 1.2); } });
        T.turn(q, s.t0 + 0.01); all(s.t0 + 0.3, 0.9, 1.6); s.night((k, secs) => { on.forEach((g, i) => s.to(g.gain, k ? 0 : v[i], secs)); L.forEach((g) => s.to(g.gain, k ? 0.0025 : 0.004, secs)); });
        s.every(10, (t) => { if (t < held) return; const way = s.chance(0.5), d = s.rnd(0.35, 1.3), u = s.rnd(0.5, 2.6); [0, 1, 2].forEach((j) => { const i = way ? j : 2 - j; s.to(on[i].gain, s.dark ? v[i] : v[i] * 0.04, 0.7, t + d * j); s.then(on[i].gain, s.dark ? 0 : v[i], 1.3, t + d * j + u); }); }, { first: 11, even: 0.4 });
      },
      /* Six projectors, each with a reel of its own. At a flash they all stop, start again on the same picture, and part from there. By night they are behind the wall, and one hears what three of them carry: the same four bars,
         begun together, and never together again */
      forum(s) {
        const C = s.always, [, eve] = two(s), bus = s.gain(1, s.out), lo = s.low(3200), rows = [s.gain(0.06, lo), s.gain(0.035, lo)], six = [[24, 900, -0.7], [23.976, 1000, 0.7], [24.03, 780, 0.1], [25, 1300, -0.35], [18, 620, 0.4], [16, 520, -0.1]].map(([f, h, p], i) => { const b = s.peak(h, 1.2, 9); b.connect(s.pan(p)).connect(rows[i > 2 ? 1 : 0]); return { f, b, p }; }); lo.connect(bus); s.sway(rows[1].gain, 0.02, 0.05);
        const mid = s.gain(0.36, s.out), hp = s.high(260), T = trio(s, hp, C.next, 1); hp.connect(mid); T.v.forEach((c, i) => s.wave(c.g.gain, 0.09, six[i].f)); let on = [];
        const start = (t) => { on.forEach((n) => n.stop(t)); on = six.map(({ f, b }) => { const c = s.h.take('run', {}); if (!c) return null; const n = s.x.createBufferSource(), r = n.playbackRate; n.buffer = c.buf; n.loop = true; r.value = 0.2; r.setValueAtTime(0.2, t + 0.9); r.linearRampToValueAtTime(f / 18, t + 1.7); n.connect(b); n.start(t + 0.9); s.plays.add(n); n.onended = () => { n.disconnect(); s.plays.delete(n); }; return n; }).filter(Boolean); };
        const q = C.enter(s, { flash(at, q) { report(s, at, q, 0.65); start(at); s.to(mid.gain, 0, 0.05, at); T.turn(q, at + 0.4); s.then(mid.gain, s.dark ? 0 : 0.36, 5, at + 3); } }); T.turn(q, s.t0 + 0.01); s.get('run').then(() => { if (!s.over) start(s.now - 0.6); });
        s.night((k, secs) => { s.to(lo.frequency, k ? 380 : 3200, secs); s.to(bus.gain, k ? 0.54 : 1, secs); s.to(mid.gain, k ? 0 : 0.36, secs); });
        s.every(0, (t) => { if (!s.dark) return 2; const b = s.pick([0, 0, 1, 2]), D = (4 - b) * BAR; six.slice(0, 3).forEach(({ f, p }) => s.shot('bars', { at: t, from: b * BAR, dur: D + 1.2, rate: f / 24, att: 2.2, gain: 0.112, pan: p, low: 2600, to: eve })); return D + s.rnd(3, 7); }, { first: 0.4 });
      },
      /* The sound track itself, read by its lamp: one bar, a loop of film, narrow and dirty. It drifts once a second and trembles with the pictures, and its hiss comes and goes with the music, because the valve is closed when nobody plays.
         The splice goes by each time round, and there is a hole more each time; when enough has flaked off, the next bar is spliced in */
      music(s) {
        const C = s.always, [day, eve] = two(s), M = machine(s, 0.05, 0.072), film = s.gain(1), wow = s.delay(0.02), hp = s.high(110), sh = s.shape((x) => (Math.tanh(2.2 * x + 0.12) - 0.07) / 2.2), lp = s.low(4600), l2 = s.shelf(2600, -4), gate = s.gain(1), out = s.gain(0.5, day), wall = s.low(420);
        film.connect(wow).connect(hp).connect(sh).connect(lp).connect(l2).connect(gate).connect(out); gate.connect(wall).connect(s.gain(0.72, eve)); s.wave(wow.delayTime, 0.0009, 0.83); s.sway(wow.delayTime, 0.0012, 0.5); s.wave(wow.delayTime, 0.000014, 24);
        const hiss = s.gain(0.012), v = s.gain(0.9); s.noise('white').connect(hiss).connect(hp); film.connect(s.shape(Math.abs)).connect(s.low(3)).connect(v).connect(hiss.gain); s.wave(gate.gain, 0.05, 96); C.bar = C.bar || 0; let holes = [], n = 0; C.enter(s, { flash(T, q) { report(s, T, q, 0.4); n = 9; } });
        s.every(0, (t) => {
          const rate = 0.985 + 0.02 * s.r(), D = BAR / rate; if (n++ > 6) { n = 0; holes = []; C.bar = (C.bar + 1) % 4; } else holes.push([s.rnd(0.3, BAR - 0.4), 0.03 + 0.16 * Math.pow(s.r(), 2)]);
          s.shot('bars', { at: t, from: C.bar * BAR + 0.08, dur: BAR, rate, att: 0.006, rel: 0.006, gain: [0.34, 0.34, 0.225, 0.26][C.bar], to: film }); s.shot('splice', { at: t - 0.01, gain: 0.05, low: 1500, to: day });
          let z = 0; for (const [u, d] of holes.sort((a, b) => a[0] - b[0])) if (u > z) { s.env(gate.gain, t + u / rate, [0, 1, 0.008, 0.03, d, 0.03, d + 0.012, 1]); z = u + d + 0.05; } return D;
        }, { first: 0.3 });
      },
      /* The machine is slowed with each chamber, and all pitches go down with it, until one hears single pictures: claw, slap, and an instant for as long as the ring of the shutter says */
      descent(s, o) {
        const C = s.always, SPEED = [18, 14, 10.5, 7.5, 4.6, 2.9, 1.8, 1.05, 0.5, 0.17], n = s.loop('run'), mg = s.gain(0, s.out), ml = s.low(1500), lp = s.low(5000), seen = s.gain(0.8), g = s.gain(0.62, s.out), T = trio(s, lp, C.next); let c = o.chamber || 0, i = C.i, f = 0; const lit = s.gain(SPEED[c] > 4 ? 1 : 0); let q = C.enter(s, { flash(at, q) { report(s, at, q, 0.6); i = C.i; if (SPEED[c] > 4) { s.to(g.gain, 0, 0.05, at); T.turn(q, at + 0.3, 2.2 * c); s.then(g.gain, 0.62, 3, at + 2); } } });
        n.connect(ml).connect(mg); lp.connect(lit).connect(seen).connect(g); s.sway(n.playbackRate, 0.004, 0.2); const fan = s.gain(0, s.out), beat = s.osc(18), deep = s.gain(0.2); s.noise('pink').connect(s.low(420)).connect(fan); beat.connect(deep).connect(seen.gain);
        const set = (secs) => { const v = SPEED[c], k = c / 9; s.to(n.playbackRate, Math.max(0.3, v / 18), secs); s.to(mg.gain, v > 4 ? 0.11 : 0, secs); s.to(g.gain, v > 4 ? 0.62 : 1, secs); s.to(fan.gain, v > 4 ? 0 : 0.13, secs); s.to(beat.frequency, v, secs); s.to(deep.gain, v > 4 ? 0.2 + 0.06 * c : 0, secs); s.to(lp.frequency, 5000 * Math.pow(0.34, k), secs); if (v > 4) { T.turn(q = C.q, s.now + 0.05, 2.2 * c); s.env(lit.gain, s.now, [0, 1]); } };
        s.every(0, (t) => {
          const v = SPEED[c], P = (1 / v) * (c > 6 ? s.rnd(0.8, 1.25) : s.rnd(0.97, 1.05)); if (v > 4) return 0.3; const dark = 0.045 + 0.14 * P, open = (P - dark) * (s.dark ? 0.35 : c > 7 ? s.rnd(0.6, 1) : 1); if (++f % Math.max(1, Math.round(4.5 * v)) === 0) i++;
          s.shot('frame', { at: t, gain: 0.1 - 0.006 * c, rate: 0.9 - 0.03 * c, low: 2600 }); T.turn(INSTANTS[i % INSTANTS.length], t + 0.01, 2.2 * c); s.env(lit.gain, t, [0, 0, dark, 0, dark + 0.02 + 0.06 * P, 1, dark + open * 0.6, 0.6, dark + open * 0.97, 0.25, dark + open, 0]); return P;
        }, { first: 0.5 });
        s.night((k, secs) => { s.to(ml.frequency, k ? 3400 : 1500, secs); }); set(0.05); return { go(o, secs) { c = o.chamber || 0; set(secs); } };
      },
      /* The shutter is open for as long as one is there, and the light is added up, until the self-timer has run its ten seconds, both curtains go, and it begins again from the dark. The lids go over it now and then. By night they are closed, and it is red behind them */
      gate(s) {
        const C = s.always, lid = s.gain(1, s.out), red = s.low(900), light = s.gain(0.45), hp = s.high(170), T = trio(s, hp, C.next), sum = s.gain(0.72), G = s.loop('glint', { f: C.next.top }), gg = s.gain(0.07), w = s.gain(0, s.out); hp.connect(sum).connect(red).connect(light).connect(lid); G.connect(gg).connect(sum); s.sway(gg.gain, 0.05, 0.06); s.sway(sum.gain, 0.09, 6); s.loop('gear').connect(s.high(260)).connect(s.low(2200)).connect(w);
        const turn = (q, t) => { T.turn(q, t); G.playbackRate.setValueAtTime(q.top / hz('f#5'), t); s.to(light.gain, 0.45, 0.05, t); s.then(light.gain, 1.35, 90, t + 0.3); s.to(red.frequency, s.dark ? 250 : 900, 0.05, t); s.then(red.frequency, s.dark ? 480 : 6500, 110, t + 0.3); }, q = C.enter(s, { before(at) { s.to(w.gain, s.dark ? 0.04 : 0.06, 0.8, at - 10); }, off() { s.to(w.gain, 0, 0.3); }, flash(at, q) { s.to(w.gain, 0, 0.04, at - 0.04); s.shot('curtain', { at: at - 0.05, gain: 0.09, low: 2600 }); report(s, at, q, 0.7); s.env(lid.gain, at, [0, 1, 0.03, 0, 0.5, 0, 0.62, 1]); turn(q, at + 0.2); s.shot('curtain', { at: at + 0.5, gain: 0.07, rate: 0.93, low: 2600 }); } }); turn(q, s.t0 + 0.01);
        s.every(5.5, (t) => { if (Math.abs(t - C.at) < 2) return; const k = s.chance(0.2) ? 2 : 1; for (let j = 0; j < k; j++) s.env(lid.gain, t + 0.42 * j, [0, 1, 0.08, 0.14, 0.17, 0.14, 0.38, 1]); }, { even: 0.6 });
        s.night((k, secs) => { if (secs) { s.to(red.frequency, k ? 420 : 3000, secs); s.then(red.frequency, k ? 480 : 6500, 60, s.now + secs); } s.to(sum.gain, k ? 1 : 0.72, secs); });
      },
    },
    events: {
      /* the lamp's rheostat is turned up, and down again */
      swell(e) { const g = lamp(e, 0); e.env(g.gain, e.t0, [0, 0, 0.7, 0.03, 1.1, 0.03, 3, 0]); e.shot('glint', { at: e.t0 + 0.2, f: e.always.q.top, dur: 3.4, att: 0.9, rel: 2.2, gain: 0.035, low: 3000 }); },
      /* a splice runs through: three knocks, at the distances of the film's path */
      door(e) { [0, 0.41, 0.83].forEach((u, i) => e.shot('splice', { at: e.t0 + u, gain: [0.1, 0.14, 0.07][i], pan: -0.35 + 0.3 * i, low: 2400 })); },
      /* a sheet slides under, the tray is lifted and let down, tongs on the rim, and what is on it comes up */
      coalesce(e) { const q = e.always.q, t = e.t0; e.shot('rock', { at: t, gain: 0.12, low: 2600 }); e.shot('tongs', { at: t + 1.5, gain: 0.035, pan: 0.4, low: 3000 }); PLAYERS.forEach(([n, , p], i) => e.shot(n, { at: t + 0.7 + 0.25 * i, f: hz(q.n[i]), dur: 4.4, att: 1.6, rel: 2.4, gain: 0.09, pan: p, low: 2200 })); },
      /* the emulsion lets go of its base: blisters, one after another, faster, and then a skin that slides off */
      dissolve(e) { for (let i = 0; i < 15; i++) e.shot('blister', { at: e.t0 + 1.9 * Math.sqrt(i / 14) * (0.95 + 0.1 * e.r()), gain: e.rnd(0.02, 0.06), pan: e.rnd(-0.5, 0.5), rate: e.rnd(0.8, 1.4), low: 2600 }); e.shot('rock', { at: e.t0 + 1.2, gain: 0.08, rate: 0.72, low: 1100 }); },
      impact(e) { e.shot('sheet', { gain: 0.1, low: 2600 }); },
      /* first and second curtain, as far apart as the exposure is long */
      turn(e) { e.shot('curtain', { gain: 0.09, pan: -0.15, low: 6500 }); e.shot('gear', { at: e.t0 + 0.09, dur: 0.42, att: 0.05, gain: 0.025, low: 4000 }); e.shot('curtain', { at: e.t0 + 0.52, gain: 0.075, rate: 0.92, pan: 0.15, low: 6000 }); e.shot('curtain', { at: e.t0 + 0.545, gain: 0.045, rate: 1.12, pan: 0.1, low: 5000 }); },
      /* the switch on its cord, in and out, and the room goes over to its negative */
      shift(e, me, k) { e.shot('pull', { gain: 0.1, low: 6500 }); e.shot('pull', { at: e.t0 + 0.37, gain: 0.06, rate: 0.93, low: 6000 }); const g = e.gain(0, e.out), l = e.low(k ? 3000 : 300); e.noise('pink').connect(l).connect(g); e.env(g.gain, e.t0 + 0.3, [0, 0, 0.6, 0.12, 2.6, 0]); e.to(l.frequency, k ? 200 : 3000, 2.2, e.t0 + 0.4); },
      passage(e) { report(e, e.t0, e.always.q, 0.6); },
      /* the leader: picture after picture, faster, until it runs; and it stops, and the picture is there */
      arrive(e) {
        const g = e.gain(0, e.out), n = e.loop('run', { rate: 0.5 }); let t = e.t0; n.connect(e.low(4200)).connect(g); e.env(n.playbackRate, t, [0, 0.45, 0.9, 1, 2, 1, 2.5, 0.6]); const one = (k) => e.shot('frame', { at: t, gain: 0.09 * k, low: 5000 });
        for (let i = 0; i < 9; i++) { one(0.45 + 0.06 * i); t += 0.055 + 0.2 * Math.pow(1 - i / 9, 1.6); } e.env(g.gain, e.t0, [0, 0, 0.15, 0.06, t - e.t0, 0.15, t - e.t0 + 0.9, 0.15, t - e.t0 + 1.3, 0]); e.shot('splice', { at: t + 0.55, gain: 0.06, low: 2000 });
        t += 0.98; for (let i = 0; i < 4; i++) { one(0.9 - 0.12 * i); t += 0.07 + 0.045 * i; } e.shot('clack', { at: t + 0.12, gain: 0.04, low: 1500 });
      },
    },
  };
};
