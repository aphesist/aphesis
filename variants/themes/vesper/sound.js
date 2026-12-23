/* ---------- the sound of vesper ----------
   Music from the other shore. An office is sung over there every evening, whether anybody listens or not: the hymn of the hour (ave maris stella, first mode) by men in unison, a stanza of it with two parts under it in fauxbourdon,
   and between them viols, who work out a grief of their own (four notes down a fourth, as Dowland's tears fall) by the rules of 1600: every evening another piece, made while it is played. Four hundred metres of water take the top off all of it,
   and the wind takes whole lines. Where the notes come from, and the numbers: SOURCES.md. */
const SOUND = (K) => {
  const { PI, abs, ceil, cos, exp, floor, log2, max, min, pow, round, sin, sqrt } = Math, run = (...l) => l.reduce((a, b) => (a.connect(b), b));   /* run: a cable through all of them, one after the other */
  const hz = K.tune({ a: 392, by: 'meantone' }), num = K.num, clamp = K.clamp, TAU = 2 * PI, ease = (u) => (u <= 0 ? 0 : u >= 1 ? 1 : u * u * (3 - 2 * u)), pole = (f, sr) => 1 - exp(-TAU * f / sr);
  const DARK = 16000;   /* samples a second: nothing here has much to say above seven thousand */

  /* ================================================== instruments ================================================== */

  /* one resonance of a body, added to d: at its own pitch it gives back what it gets. live(t): how much of that is heard just now */
  function mode(x, d, f, w, g, sr, live) { const R = exp(-PI * f / w / sr), c = 2 * R * cos(TAU * f / sr), q = R * R, a = g * (1 - q) / 2; let y1 = 0, y2 = 0, x1 = 0, x2 = 0, k = live ? 0 : 1, l = 1; for (let i = 0; i < x.length; i++) { if (live) { if (i % 64 === 0) l = live(i / sr); k += (l - k) * 0.04; } const v = x[i], y = a * (v - x2) + c * y1 - q * y2; y2 = y1; y1 = y; x2 = x1; x1 = v; d[i] += y * k; } }
  /* what is struck rings: a sine that dies, from sample i on. t: seconds until it is a thousandth */
  const ring = (d, sr, i, f, g, t) => { if (f < sr * 0.46) K.ring(d, sr, f, g, t, 0, max(0, floor(i))); };


  /* a thing that is never quite where it was: it wanders, smoothly, from -1 to 1, to another place about every s seconds */
  const drift = (r, s) => { const p = Array.from({ length: 24 }, () => 2 * r() - 1); return (t) => { const i = floor(t / s); return K.lerp(p[i % 24], p[(i + 1) % 24], ease(t / s - i)); }; };
  /* one stretch of a bowed string: two waves run from the bow to the bridge and from the bow to the fret, and come back turned over and a little duller. Where they meet the bow the string either sticks to the hair or slips under it
     (Friedlander's curve). q: the string, nb and nn: how long the two ways are just now; vb, P: how fast the bow goes and how heavy it is; what the bridge feels goes to out */
  function rub(q, out, i, e, vb, P, r) {
    const { B, N, gb, gn, ab } = q, M = 1023, b0 = q.nb | 0, b1 = q.nb - b0, n0 = q.nn | 0, n1 = q.nn - n0, V = max(0.004, vb * 0.33); let { lb, ln, stick, mu, nz } = q;
    for (; i < e; i++) {
      const j = i + 1024, x = B[(j - b0) & M] * (1 - b1) + B[(j - b0 - 1) & M] * b1; lb += (x - lb) * ab; ln += (N[(j - n0) & M] * (1 - n1) + N[(j - n0 - 1) & M] * n1 - ln) * 0.83; const b = -gb * lb, m = -gn * ln, Q = vb - b - m, a = Q < 0 ? -Q : Q; let dv = Q;
      if (!stick || a > P * 0.8 * mu) {
        nz += (r() * 2 - 1 - nz) * 0.6; const k = P * (1 + 0.12 * nz), A = a - k * 0.3, S = (A + V) * (A + V) - 2 * V * k, w = S <= 0 ? 0 : 0.5 * (A - V + sqrt(S));
        if (w <= 0) stick = true; else { if (stick) { stick = false; mu = 0.97 + r() * 0.06; } dv = Q < 0 ? Q + w : Q - w; }
      }
      B[j & M] = m + dv; N[j & M] = b + dv; out[i] = x;
    }
    q.lb = lb; q.ln = ln; q.stick = stick; q.mu = mu; q.nz = nz;
  }
  /* a bass viol's resonances: the air in it, its plates, and the bridge, which lifts what lies about one and two thousand */
  const BOX = [[102, 12, 0.9], [199, 16, 1], [316, 18, 0.8], [489, 20, 0.8], [590, 22, 0.7], [710, 22, 0.8], [860, 20, 0.6], [1010, 18, 0.7], [1240, 14, 0.8], [1500, 10, 0.8], [1850, 8, 0.7], [2300, 7, 0.5], [2900, 6, 0.3]];
  /* A viol: gut, hair and a box, one long stroke, led evenly (how it swells and gives way is up to whoever plays: bow). No hand keeps the hair at one distance from the bridge, and whatever has a node under it fades:
     so every partial comes and goes in its own time, and so does each resonance (own), because neither the box nor who holds it is ever quite still. Without that it would be a harmonium. z: the size, from a bass to a treble */
  const viol = (f) => K.draw(4.7, function* (d, sr, r) {
    const D = d[0], SR = 32000, n = ceil(D.length * SR / sr * 1.02) + 64, T = SR / f, out = new Float32Array(n), G = pow(10, -3 / (0.6 + 100 / f) / f), z = 1 + 0.9 * clamp((12 * log2(f / 98)) / 24), way = 0.112 + 0.02 * r(), heavy = 10 + 2.5 * clamp((90 - f) / 25), place = drift(r, 0.5), speed = drift(r, 0.3), weight = drift(r, 0.7);
    const q = { B: new Float32Array(1024), N: new Float32Array(1024), gb: sqrt(G) * 0.998, gn: sqrt(G), ab: pole(4400, SR), lb: 0, ln: 0, stick: true, mu: 1, nz: 0 };
    for (let i = 0; i < n;) { for (const e = min(n, i + 8192); i < e; i += 32) {
      const t = i / SR, vb = 0.12 * (0.04 + 0.96 * ease(t / 0.15)) * (1 + 0.08 * speed(t)); q.nb = max(3, T * (way + 0.02 * place(t))); q.nn = T - 1.6 - q.nb;
      rub(q, out, i, min(n, i + 32), vb, (heavy * (1 + 0.25 * weight(t)) * vb + 0.005) * min(1, t / 0.02), r);
    } yield; }
    /* how long a period really is, from the middle of the note; then the string is read at the pitch it should have, which is never quite still */
    let best = -1, L = 0; const mid = floor(n * 0.35), like = (l) => { let s = 0; for (let j = 0; j < 6000; j++) s += out[mid + j] * out[mid + j + l]; return s; }; for (let l = round(T) - 6; l < T + 9; l++) { const s = like(l); if (s > best) { best = s; L = l; } } const a = like(L - 1), c = like(L + 1); L += 0.5 * (a - c) / (a - 2 * best + c);
    const x = new Float32Array(D.length), st = SR / sr * L / T; let p = 1, h = 0; for (let i = 0; i < x.length; i++) {
      if (i % 64 === 0) h += (r() - 0.5) * 0.0004 - h * 0.02; p += st * (1 + h - 0.003 * exp(-i / sr / 0.05)); const j = p | 0, u = p - j, a = out[j - 1] || 0, b = out[j] || 0, c = out[j + 1] || 0, e = out[j + 2] || 0; x[i] = b + 0.5 * u * (c - a + u * (2 * a - 5 * b + 4 * c - e + u * (3 * (b - c) + e - a)));
    } yield;
    /* what is lower than the box can carry stays in the bridge */
    for (let k = 0, lo = pole(85 * z, sr); k < 2; k++) { let y = 0; for (let i = 0; i < x.length; i++) { y += (x[i] - y) * lo; x[i] -= y; } } yield;
    for (let i = 0; i < 13; i++) { const [F, Q, g] = BOX[i], w = F * pow(z, i ? 1 : 0.9) * (0.96 + 0.08 * r()), own = drift(r, 0.25 + 0.4 * r()), deep = 0.12 + 0.025 * i, late = 0.08 * r(), slow = 0.15 + 0.25 * r(); if (w < sr * 0.45) mode(x, D, w, Q, i % 3 === 1 ? -g : g, sr, (t) => ease((t - late) / slow) * (1 + deep * own(t))); if (i % 3 === 2) yield; }
    for (let k = 0, hi = pole(2900 * sqrt(z), sr); k < 2; k++) { let y = 0; for (let i = 0; i < D.length; i++) { y += (D[i] - y) * hi; D[i] = y; } }
    /* all notes equally loud to an ear, which hears little of what is lowest: levelled by their peaks, those that meet a resonance would stand out like a wolf */
    let y = 0, e = 0; const lo = pole(220, sr); for (let i = 0; i < D.length; i++) { y += (D[i] - y) * lo; e += (D[i] - y) * (D[i] - y); } const g = 0.16 / sqrt(e / D.length); for (let i = 0; i < D.length; i++) D[i] *= g;
  }, { rate: DARK, raw: true });

  /* the throat: five resonances for each vowel (a man's), and how wide they are; m is a hum */
  const FOLD = { a: [620, 1080, 2450, 2850, 3300], e: [430, 1700, 2450, 2900, 3350], i: [290, 1950, 2550, 3000, 3400], o: [430, 800, 2400, 2800, 3250], u: [330, 700, 2300, 2750, 3200], m: [260, 1050, 2150, 2700, 3200] }, WIDE = [70, 90, 120, 150, 200];
  /* One singer, added to D. notes: [{ t, f, v, c }]: when, how high, on which vowel (or none: the same goes on), after which consonants. o: size (of the throat), off (cents), late (seconds), g, top (how near his mouth is) */
  function singer(D, sr, r, notes, end, o) {
    const B = 32, F = FOLD[notes[0].v].slice(), y = new Float64Array(15), k = 1 - exp(-B / sr / (0.035 + 0.02 * r())), kf = 1 - exp(-B / sr / 0.03), s = { p: 0, jit: 1, shim: 1, lp: 0 }, tl = pole(2100, sr), vr = 4.6 + r(), ca = [], cb = [], cc = []; let j = -1, f = notes[0].f * 0.95, V = notes[0].v, C = '', on = 0, amp = 0, w1 = 0, w2 = 0, w3 = 0, vp = r() * 6, last = 0, how = 1, lag = 0;
    for (let i = 0; i < D.length; i += B) {
      const t = i / sr - o.late; while (j < notes.length - 1 && t >= notes[j + 1].t + lag - (notes[j + 1].c ? 0.07 : 0)) { j++; last = t; how = 0.82 + 0.36 * r(); lag = (r() - 0.4) * 0.05; if (notes[j].v) { V = notes[j].v; C = notes[j].c || ''; on = t; } }
      if (j < 0) continue; const q = notes[j], u = t - on, dur = (notes[j + 1] ? notes[j + 1].t : end) - q.t;
      /* consonants are hollows in the tone: a hum through the nose, a tongue that beats twice, a gap */
      let a = 1, nose = 0, hiss = 0; if (C && u < 0.17) { const c = C[C.length - 1], m = u < 0.1 ? 1 : 1 - (u - 0.1) / 0.07; if (/[mnl]/.test(c)) { nose = m; a = 1 - 0.62 * m; } else if (c === 'r') a = 1 - 0.75 * m * (0.5 + 0.5 * cos(TAU * 24 * u)); else if (/[vdg]/.test(c)) { nose = m * 0.7; a = 1 - 0.8 * m; } else a = 1 - m; if (/[sfc]/.test(C) && u < 0.13) hiss = sin(PI * u / 0.13); }
      w1 += (r() - 0.5) * 0.9 - w1 * 0.012; w2 += (r() - 0.5) * 0.02 - w2 * 0.004; w3 += (r() - 0.5) * 0.05 - w3 * 0.01; f += (q.f - f) * k; vp += TAU * vr * (1 + 0.1 * w2) * B / sr;
      const arch = min(1, 0.66 + 0.5 * sin(PI * clamp((t - q.t) / dur))), aim = a * how * arch * clamp((end - t) / 0.24) * (1 + 0.1 * w2 + 0.12 * w3); amp += (aim - amp) * (aim < amp ? 0.12 : 0.06);
      const dp = f * pow(2, (o.off + w1 * 3 + w2 * 14 + 7 * clamp((t - last - 0.4) * 1.3) * sin(vp)) / 1200) / sr, G = FOLD[V];
      for (let n = 0; n < 5; n++) { F[n] += ((G[n] + (FOLD.m[n] - G[n]) * nose) * (1 + 0.04 * w2 * (n % 2 ? 1 : -1)) - F[n]) * kf; const R = exp(-PI * WIDE[n] * (1 + 0.5 * nose) / sr); cc[n] = -R * R; cb[n] = 2 * R * cos(TAU * min(sr * 0.47, n ? F[n] * o.size : max(F[0] * o.size, f * 1.02)) / sr); ca[n] = 1 - cb[n] - cc[n]; }
      voiced(D, i, min(D.length, i + B), y, ca, cb, cc, dp, amp * o.g, hiss * (o.top || 0) * o.g, tl, 0.6 + 0.06 * w3, o.top || 0, s, r);
    }
  }
  /* what the folds give: they open slowly and shut at once (the corner is rounded off by hand, or it would fold back as whistling), and the air between them. Above the fifth resonance a throat still lets a little through */
  function voiced(D, i, e, y, A, B, C, dp, g, hiss, tl, open, top, s, r) {
    let { p, jit, shim, lp } = s, h1 = y[10], h2 = y[11]; const up = 0.12 + 5 * top;
    for (; i < e; i++) {
      const d = dp * jit; p += d; if (p >= 1) { p -= 1; jit = 1 + (r() - 0.5) * 0.016; shim = 1 + (r() - 0.5) * 0.16; }
      const u = p / open; let x = u < 1 ? 2 * u - 3 * u * u : 0; const c = (p - open) / d; if (c >= 0 && c < 1) x -= 0.5 * (1 - c) * (1 - c); else if (c < 0 && c > -1) x += 0.5 * (1 + c) * (1 + c);
      const n = r() * 2 - 1; lp += (x * shim - lp) * tl; x = (lp + n * 0.07 * (u < 1 ? 0.2 + u * (1 - u) * 3 : 0.1)) * g;
      const src = x - y[12]; y[12] = x; for (let k = 0; k < 5; k++) { const v = A[k] * x + B[k] * y[k] + C[k] * y[k + 5]; y[k + 5] = y[k]; y[k] = v; x = v; } x += src * up;
      if (hiss) { const v = n * hiss - 0.9 * h1 - 0.5 * h2; h2 = h1; h1 = v; x += v; } D[i] += x;
    }
    y[10] = h1; y[11] = h2; s.p = p; s.jit = jit; s.shim = shim; s.lp = lp;
  }
  /* a line as it is written: words stand on their first note, consonants and one vowel. Then so many of them sing it, parts [[text, singers]...] */
  const words = (text, beat) => { const l = typeof text === 'string' ? K.line(text) : text; return { secs: l.beats * beat, notes: l.notes.map((n) => { const m = /^([^aeiou]*)([aeiou])/.exec(n.w || ''); return { t: n.at * beat, f: hz(n.n), v: m && m[2], c: m && m[1] }; }) }; };
  const sing = (parts, beat, o) => K.draw(K.line(parts[0][0]).beats * beat + 0.45, function* (d, sr, r) {
    /* the words stand in the top part; the others take the vowel that is sung when they move */
    const top = words(parts[0][0], beat).notes.filter((q) => q.v), end = K.line(parts[0][0]).beats * beat - 0.05;
    for (const [text, n, g] of parts) { const w = words(text, beat).notes; if (!w[0].v) { let was = null; for (const q of w) { const v = top.filter((k) => k.t <= q.t + 0.3).pop() || top[0]; if (v !== was) { q.v = v.v; q.c = v.c; was = v; } } } for (let i = 0; i < n; i++) { singer(d[0], sr, r, w, end, { size: 0.94 + 0.13 * r(), off: n > 1 ? (r() - 0.5) * 16 : 0, late: 0.02 + 0.06 * r(), g: g * (0.8 + 0.4 * r()), ...o }); yield; } }
  }, { rate: (o && o.top) ? DARK : 12000 });

  /* A bell cast by somebody who tuned it with a chisel: hum, prime, tierce, quint, nominal and what is above, [ratio, strength, seconds]. The hum stands a little high, the prime a little low, and each is two that disagree slightly, because no bell is round */
  const BELL = [[0.508, 0.6, 27], [0.988, 0.5, 13], [1.195, 1, 14], [1.51, 0.14, 7], [2, 0.8, 7], [2.52, 0.12, 3.4], [2.67, 0.2, 3], [3.01, 0.42, 3.4], [3.35, 0.1, 2], [4.17, 0.3, 1.9], [5.44, 0.2, 1.1], [6.81, 0.12, 0.6]];
  const bell = (f) => K.draw(14, function* (d, sr, r) {
    const D = d[0], m = 5 * sr; for (const [k, g, t] of BELL) { const w = 0.12 + 0.5 * r(); ring(D, sr, 0, f * k - w / 2, g * 0.7, t); ring(D, sr, 0, f * k + w / 2, g * 0.3, t * 0.9); yield; }
    for (let i = 0; i < sr * 0.03; i++) D[i] = D[i] * ease(i / sr / 0.004) + (r() - 0.5) * 0.7 * exp(-i / sr / 0.006); for (let i = 0; i < m; i++) D[D.length - 1 - i] *= ease(i / m);
  }, { rate: 12000 });
  /* a stopped pipe of wood: hardly any even partials; the third speaks first, with a spit of wind, and the lowest comes after it. And a gut string that is only touched with the thumb, a fifth of the way along */
  const pipe = (f) => K.held({ f, parts: [1, 2, 3, 4, 5, 7], amps: [1, 0.022, 0.2, 0.008, 0.055, 0.016], secs: 6.5, att: 0.08 * sqrt(200 / f), late: -0.45, rel: 0.1, loose: 0.05, breath: 0.022, chiff: 0.5, rate: DARK });
  const pluck = (f) => K.struck({ f, parts: K.modes.string(16, 0.00005), amps: (i) => sin((i + 1) * 0.6) / pow(i + 1, 1.15), t: 0.35 + 150 / f, damp: 0.75, hard: 0.62, knock: 0.12, rate: DARK });
  /* a lap of water on stone: it arrives (some twice), it shuts some air in, and it goes back between the pebbles, each in its own time */
  const lap = (i) => K.draw(3.4, function* (d, sr, r) {
    const D = d[0], a = 0.28 + 0.09 * i + 0.2 * r(), big = 0.5 + 0.5 * r(), more = i % 2 ? a + 0.35 + 0.5 * r() : 9, die = 1.5 + 1.6 * r(), come = (t, a) => (t < 0 ? 0 : ease(t / a) * exp(-max(0, t - a) * die)); let x = 0, y = 0;
    for (let i = 0; i < D.length; i++) { const t = i / sr, e = come(t, a) + 0.6 * come(t - more, 0.3), n = r() * 2 - 1, k = pole(240 + 1300 * e, sr); x += (n - x) * k; y += (x - y) * k; D[i] = (y + 0.05 * n * e) * e * 0.5 * big * min(1, (3.4 - t) * 2); } yield;
    for (let n = 60 + 110 * big; n > 0; n--) {   /* bubbles: each a small tone that rises as it comes up; those of the water that goes back are smaller */
      const late = r() < 0.45, t = late ? a + 0.3 + 2 * pow(r(), 1.4) : a * 0.5 + 0.8 * pow(r(), 1.5) + (more < 9 && r() < 0.35 ? more : 0), f = late ? 900 * pow(2, 1.8 * r()) : 380 * pow(2, 2.6 * r() * r()), l = late ? 0.004 + 0.01 * r() : 0.03 + 6 / f, g = (late ? 0.06 : 0.2) * r() * r() * exp(-max(0, t - a) * 0.8), s = floor(t * sr);
      let p = 0; for (let i = 0; i < l * sr * 4 && s + i < D.length; i++) { const u = i / sr; p += f * (1 + u * 3.5) / sr; D[s + i] += g * min(1, u / 0.0015) * exp(-u / l) * sin(TAU * p); }
    }
  }, { rate: DARK });
  /* what strikes once or twice: hits [[seconds, strength]...] on what rings so [[hertz, strength, seconds]...], and how much of the stroke itself is heard */
  const hit = (secs, hits, body, tap) => K.draw(secs, (d, sr, r) => { for (const [t, g] of hits) { const i = floor(t * sr); for (const [f, a, l] of body) ring(d[0], sr, i, f * (0.985 + 0.03 * r()), g * a * (0.6 + 0.8 * r()), l * (0.8 + 0.4 * r())); for (let j = 0, y = 0; j < sr * 0.02; j++) { y += (r() * 2 - 1 - y) * 0.4; d[0][i + j] += y * g * tap * exp(-j / sr / 0.003); } } }, { rate: DARK });
  /* what sticks and slips slowly: a peg in its hole, a rope, a hinge. a to b: how often a second */
  const creak = (secs, a, b, body) => K.draw(secs, (d, sr, r) => { for (let t = 0.02; t < secs - 0.1;) { const u = t / secs, g = sin(PI * pow(u, 0.7)) * (0.35 + 0.65 * r()); for (const [f, k, l] of body) ring(d[0], sr, t * sr, f * (0.98 + 0.04 * r()) * (1 + 0.12 * u), g * k, l); t += (0.75 + 0.5 * r()) / K.lerp(a, b, u + 0.15 * (r() - 0.5)); } }, { rate: DARK });
  /* a leaf of skin, that has lain for five hundred years and does not want to: it is lifted, it bends with a crackle, it falls */
  const leaf = () => K.draw(1.9, (d, sr, r) => {
    const D = d[0], bump = (t, a, w) => exp(-pow((t - a) / w, 2)), how = (t) => 0.5 * bump(t, 0.2, 0.13) + bump(t, 0.75, 0.22), over = 1.15 + 0.15 * r(), x = K.sift(K.hiss(D.length, r), sr, 'band', 1200, 0.45); let z = 0;
    for (let i = 0; i < D.length; i++) { if (i % 40 === 0) z += (r() - z) * 0.3; const t = i / sr; D[i] = x[i] * (how(t) * z * 0.13 + (t > over ? 0.16 * exp((over - t) / 0.03) : 0)); }
    for (let n = 0; n < 260; n++) { const t = r() * 1.3; if (r() < how(t)) ring(D, sr, t * sr, 240 * pow(2, 3 * r()), 0.22 * pow(r(), 3), 0.01 + 0.035 * r()); } for (const [f, g] of [[96, 0.1], [171, 0.09], [262, 0.07], [540, 0.04]]) ring(D, sr, over * sr, f, g, 0.09);
  }, { rate: DARK });
  /* the varnish gives: a snap, sometimes two, and the panel under it */
  const tick = () => K.draw(0.09, (d, sr, r) => { for (let n = r() < 0.35 ? 2 : 1, t = 0.001; n--; t += 0.004 + 0.03 * r()) { const g = n ? 0.5 : 1; for (let k = 0; k < 3; k++) ring(d[0], sr, t * sr, 1700 + 3600 * r(), g * (0.3 + 0.5 * r()), 0.004 + 0.007 * r()); ring(d[0], sr, t * sr, 430 + 420 * r(), g * 0.22, 0.03); } });
  /* somebody draws breath before he sings; a drop falls into still water in a high room */
  const breath = () => K.draw(0.55, (d, sr, r) => { const x = K.hiss(d[0].length, r).map((v, i) => v * ease(i / sr / 0.3) * ease((0.5 - i / sr) / 0.12)); for (const [f, g] of [[620, 0.5], [1180, 1], [2300, 0.6], [3400, 0.45], [5200, 0.25]]) mode(x, d[0], f * (0.95 + 0.1 * r()), 4, g, sr); }, { rate: DARK });
  const drip = (i) => K.tone(0.22, { f: (t) => 520 + 170 * i + 2600 * t * (1 - t), a: (t) => min(1, t / 0.002) * exp(-t * 26) });

  /* ================================================== what is played ================================================== */

  /* The hymn, line by line, in the shape it has where Dufay's setting stands beside it. PLAIN: its first stanza, one voice (the unit is a note of the chant). DUFAY: the second, his top part, which is the hymn with its hair down, and his tenor; between them somebody
     sings the top part a fourth lower, as the rule was, and nobody wrote it down. TWO: organum, the tune in long notes, and a second voice that goes against it and meets it where a word ends */
  const PLAIN = ['d3:1.3=a a3:1=ve b3:1 g3:1.1=ma a3:.9=ri b3:1 c4:.9=ste d4:1.2 c4:.9=la b3:.9 a3:1 g3:2.3', 'a3:1.1=de a3:1=i d3:1=ma e3:1 g3:1=te f3:1 e3:1.2=a d3:2.3=ma', 'f3:1.1=a e3:1=qe g3:1.1=se a3:1.3=pe a3:1.1=vi d3:.9=go f3:.9 e3:.9 d3:1 c3:2.3', 'e3:1.1=fe g3:1.2=li e3:1=ce f3:1=li e3:1.4=po d3:3=ta'];
  const DUFAY = [
    ['d4:2=su f4:.5 g4 a4:1.5=me g4:.5 a4:1 b4:2 a4:1 g4:1=i a4:.5=lu c5 b4 a4 c5:1 r b4:1=a c5 d5:2 c5:1=ve a4:.5 b4:1 c5:.5 a4:1 g4:1.4', 'd3:2 a3:.5 b3 a3 c4:1 b3:.5 a3:1 d4:2 c4:1 b3 a3 d4 c4:2 d4:1 e4 d4 f4 e4:.5 c4:1 b3:.5 d4 e4 c4:1 b3:1.4'],
    ['a4:2=ga a4:1=bri d4=e e4:1.5 f4:.5 g4:2=li f4:.5 g4 e4:1=o d4:.25 e4 d4:.5 c#4 b3 d4:2.4=re', 'a3:2 a3:.5 g3 f3:1 e3:2 b3:1.5 c4:.5 a3 g3:1 a3:.5 f3 d3 e3:1 d3:2.4'],
    ['f4:2=fu e4:1=da a4=no g4:1.5 f4:.5 a4:2=i a4:1=pa d4=ce e4 f4 e4:.5 d4:.75 c4:.25 c4:.5 b3 a3 c4:1.6', 'a3:2 g3:1 c4 b3:2 a3:1.5 a3:1 g3:.5 f3:1 e3 a3 g3:.5 d3 f3 e3 d3:1 c3:1.6'],
    ['e4:.5=mu f4 g4:2=ta e4:1=e f4=ve e4:.5=no a4 g4 f4:.25 e4 d4:1.5 e4:.5 c#4 b3 d4:3=me', 'g3:.5 a3 g3 b3:1 a3:.5 g3:1 f3:.5 a3 g3 e3:1 g3:.5 f3 d3 f3 g3 e3:1 d3:3']];
  const TWO = [
    ['d3:2=a a3:1=ve b3 g3:2=ma a3:1=ri b3 c4=ste d4 c4=la b3 a3 g3:3', 'd4:1=a e4:.5 d4 e4:1=ve d4:.5 b3 d4:1=ma c4:.5 b3 e4=ri d4 b3:1 g4=ste f4:.5 d4 f4:1=la e4 e4:.5 f4 g4:3'],
    ['a3:2=de a3:1=i d3=ma e3 g3=te f3 e3:2=a d3:3=ma', 'e4:1=de d4 a3=i d4=ma b3 c4:.5=te b3 c4:1 c4=a b3:.5 c4 d4:3=ma'],
    ['f3:1=a e3=qe g3=se a3:2=pe a3:1=vi d3=go f3 e3 d3 c3:3', 'c4:1=a e4=qe d4:.5=se b3 a3:2=pe e4:1=vi d4=go c4:.5 a3 b3:1 d4:.5 b3 c4:3'],
    ['e3:2=fe g3:1=li e3=ce f3=li e3:2=po d3:4=ta', 'b3:1.5=fe a3:.5 g3:1=li b3=ce a3=li c4=po b3:.5 c4 d4:4=ta']];
  /* the middle voice of a fauxbourdon: a fourth under the top one; only under a b that is held it keeps to f, because f sharp would be another country */
  const burden = (text) => { const l = K.line(text); return { beats: l.beats, notes: l.notes.map((q) => ({ at: q.at, dur: q.dur, n: q.n - (q.n === 71 && q.dur >= 1 ? 6 : 5) })) }; };
  /* what the tears come from: Lachrimae antiquae, 1604, the first strain, all five parts (a crotchet is one) */
  const LACHRIMAE = { 0: 'a2:8 f3:4 e3 a2:3 a2:1 c3:4 d3:2 f3 e3:4 a2:3 a3:1 g3:2 e3 f3:4 e3:2 c3 d3 f3 e3:4 a2:8', 4: 'e3:4 c4:3 b3:1 a3:2 f3 g#3 e3 e3:4 e3:3 e3:1 f3:4 g3:2 e3 e3:1 e4:1.5 d4:.5 c4:1 b3:2 r:1 e4 c4:2 d4 b3:1 e3:2 e3:1 f3:2 a3 e4 e3 e3:8', 1: 'a3:6 a3:2 a3:4 b3 c4:2 c4:3 c4:1 e4:2 d4:1 c4 b3 a3 b3:4 a3:2 e4 g4:1 g3 b3:2 a3:4 b3:2 e4 d4:1 c4 b3 a3 b3:4 a3:8',
    2: 'c4:3 b3:1 c4 d4 e4:3 d4:.5 c4 d4:2 e4 e4:3 e4:1 a4:2 g4:.5 f4 e4 d4 c4:1 b3:2 a3:1 a3:4 g#3:2 a3 c4 d4 e4:4 d4:2 e4 g4 f4 d4 e4:3 d4:1 c#4:8', 3: 'a4:3 g4:.5 f4 e4:2 c5:4 b4:1 a4 g#4:4 a4:2 e4:3 e4:1 g4 g4 f4:2 d4 e4 b4 c5 a4 b4 g#4 a4:1 c5:1.5 b4:.5 a4:1 g#4:2 c5 b4:1 a4 a4:4 g#4:2 a4:8' };

  /* ================================================== the composer ================================================== */

  /* Four voices, counted from the bass, one chord to a minim. First the bones: they are looked for among the moves of a table, with a way back when they get stuck. Then the flesh: what hangs over, passes, or fills a leap; and every step is
     only kept if it breaks no rule. A pitch is a number, and because the tuning has only c# eb f# g# bb, each number is one spelled note. (A script outside judges what comes out: no fifths, no octaves, nothing that rubs unprepared) */
  const LET = [0, 0, 1, 2, 2, 3, 3, 4, 4, 5, 6, 6], step = (n) => 7 * floor(n / 12) + LET[n % 12], pc = (n) => ((n % 12) + 12) % 12, SHARP = [1, 6, 8], VS = [0, 1, 2, 3];
  /* the chords of an evening in the first mode: root, third, fifth. e0 c0 b0 g0 are the diminished ones, S is e flat; a 6 has its third in the bass. And where each may go: what stands there twice is twice as likely */
  const CH = { dm: [2, 5, 9], D: [2, 6, 9], gm: [7, 10, 2], G: [7, 11, 2], A: [9, 1, 4], am: [9, 0, 4], F: [5, 9, 0], C: [0, 4, 7], B: [10, 2, 5], E: [4, 8, 11], e0: [4, 7, 10], c0: [1, 4, 7], b0: [11, 2, 5], g0: [8, 11, 2], S: [3, 7, 10] };
  const WAY = {
    dm: 'A A A6 gm gm gm6 C C6 F F F6 B B6 am am6 e06 E6 g06 c06 dm6 G6', D: 'gm gm gm6 G G6', gm: 'A A A6 dm dm6 D D6 C C6 F F6 B B6 e06 gm6 S', G: 'C C C6 am am6 dm6 b06 G6 G', A: 'dm dm dm6 D B B gm6 A6', am: 'dm dm6 F F F6 E E E6 C C6 B6 am6 gm6 g06 G G6',
    F: 'B B B6 C C C6 dm dm6 gm gm6 am am6 F6 e06 G', C: 'F F F6 dm dm6 am am6 gm gm6 B G C6 b06', B: 'F F6 gm gm6 A C C6 dm dm6 e06 B6', E: 'A A am am am6 F E6', e06: 'A A A A6 dm', c06: 'dm dm dm6', b06: 'C C C6 am', g06: 'am am am6', S: 'D D6 gm gm6 B' };
  const LOW = [38, 48, 53, 62], TOP = [57, 65, 70, 77], name = (k) => k.replace('6', ''), low = (k) => CH[name(k)][k.includes('6') ? 1 : 0], perfect = (n) => n % 12 === 0 || n % 12 === 7;
  const shuffle = (l, r) => { l = l.slice(); for (let i = l.length - 1; i > 0; i--) { const j = floor(r() * (i + 1)); [l[i], l[j]] = [l[j], l[i]]; } return l; };
  /* one voice goes by steps, thirds, fourths, fifths, an octave, or up a small sixth: nothing augmented, nothing diminished */
  const goes = (a, b) => ([[0], [1, 2], [3, 4], [5], [7], b > a ? [8] : [], [], [12]][abs(step(b) - step(a))] || []).includes(abs(b - a));
  const near = (a, b) => CH[name(a)].every((x) => CH[name(b)].every((y) => x === y || LET[x] !== LET[y]));   /* no f right after an f sharp in another voice */
  /* two voices go from a b to c d: the same fifth or octave twice, never; one that both reach from the same side, only by a step, and between the outer voices only if the upper one steps */
  const pair = (a, b, c, d, out) => { if (a === c || b === d || !perfect(d - c)) return true; if ((b - a) % 12 === (d - c) % 12) return false; const x = c - a, y = d - b; return x * y < 0 || !((out && abs(y) > 2) || (abs(x) > 2 && abs(y) > 2)); };
  const outer = (Y) => { const l = VS.filter((v) => Y[v] !== null); return [l[0], l[l.length - 1]]; };   /* the two that everybody hears are those who play, whoever they are */
  const legal = (X, Y, cx, cy, r, out = outer(Y)) => VS.every((i) => {
    if (Y[i] === null || X[i] === null) return true;
    /* what is sharp wants to go up; only inside may it fall to the fifth. The flat over a diminished chord goes down */
    if (SHARP.includes(pc(X[i])) && Y[i] !== X[i] + 1 && Y[i] !== X[i] && !(cx !== cy && !out.includes(i) && X[i] - Y[i] === 4 && r() < 0.3)) return false; if (cx === 'e06' && pc(X[i]) === 10 && Y[i] !== X[i] - 1) return false;
    for (let j = i + 1; j < 4; j++) if (Y[j] !== null && X[j] !== null && (!pair(X[i], X[j], Y[i], Y[j], i === out[0] && j === out[1]) || (j === i + 1 && (Y[i] > X[j] || Y[j] < X[i])))) return false; return true;
  });
  /* all ways to lay out a chord near where the voices are, the best first. X: where they are, Z: where they were before */
  function lay(X, k, fix, cx, aim, Z, r) {
    const C = CH[name(k)], b = low(k), under = VS.find((i) => fix[i] !== null), out = [], opt = VS.map((i) => { if (fix[i] === null) return [null]; const ok = (n) => (i > under ? C.includes(pc(n)) : pc(n) === b) && (!X || X[i] === null || goes(X[i], n)); if (fix[i] !== undefined) return ok(fix[i]) ? [fix[i]] : []; const l = [], c = X && X[i] !== null ? X[i] : [45, 57, 62, 69][i]; for (let n = max(LOW[i], c - 12); n <= min(TOP[i], c + 12); n++) if (ok(n)) l.push(n); return l; });
    const apart = (Y, i) => { if (Y[i] === null) return true; let l = i - 1; while (l >= 0 && Y[l] === null) l--; return l < 0 || (Y[i] >= Y[l] && Y[i] - Y[l] <= (l > under ? (i - l < 2 ? 12 : 19) : [0, 19, 26, 36][i - l])); };
    for (const b0 of opt[0]) for (const t of opt[1]) if (apart([b0, t], 1)) for (const a of opt[2]) if (apart([b0, t, a], 2)) for (const s of opt[3]) {
      const Y = [b0, t, a, s]; if (!apart(Y, 3)) continue; const on = Y.filter((v) => v !== null), cnt = C.map((q) => on.filter((v) => pc(v) === q).length);
      if (on.length > 2 ? !cnt[0] || !cnt[1] || (/[60]/.test(k) && !cnt[2]) : on.length > 1 && [1, 2, 5, 6, 10, 11].includes(pc(on[1] - on[0]))) continue; if (C.some((q, i) => cnt[i] > 1 && (SHARP.includes(q) || q === 11)) || (X && !legal(X, Y, cx, k, r))) continue;
      let c = r() * 5 + (on.length > 3 && !cnt[2] ? 1 : 0) + (cnt[1] > 1 ? (/[A-Z]/.test(k) ? 2.5 : 0.5) : 0), up = 0, dn = 0; for (let i = 1; i < on.length; i++) if (on[i] === on[i - 1]) c += 3; if (s !== null) c += 0.22 * abs(s - aim);
      if (X) Y.forEach((y, i) => { if (y === null || X[i] === null) return; const d = y - X[i], m = abs(d); if (d > 0) up++; if (d < 0) dn++; if (i) c += (m < 3 ? 0.4 * m : m < 5 ? 1.5 : 3.5) + (d ? 0 : Z && Z[i] === y ? (i > 2 ? 5 : 3.2) : i > 2 ? 1.2 : 0); }); out.push([up > 3 || dn > 3 ? c + 6 : c, Y]);
    } return out.sort((p, q) => p[0] - q[0]).slice(0, 5).map((p) => p[1]);
  }
  /* o: { n minims, fix(i): what each voice must sing there (null: it is silent), chord(i): from which, if it is not free, held(i): as before, hang: { i: the note into which something must hang there } } */
  function* bones(o, r) {
    const out = []; let left = 500;
    const go = function* (i) {
      if (i === o.n) return true; const P = out[i - 1], still = i > 0 && o.held(i), given = still ? P.c : o.chord(i), fx = o.fix(i), under = VS.find((v) => fx[v] !== null);
      for (const k of new Set([...shuffle((given || WAY[P.c] || WAY[name(P.c)]).split(' '), r), ...(given ? [] : [P.c])])) {
        if ((P && !near(P.c, k)) || (!given && k === P.c && i > 1 && out[i - 2].c === k) || fx.some((x, v) => typeof x === 'number' && (v > under ? !CH[name(k)].includes(pc(x)) : pc(x) !== low(k)))) continue; if (--left < 0) return false; yield;
        for (const Y of still ? [P.v] : lay(P && P.v, k, fx, P && P.c, i < o.n * 0.4 ? 72 : i < o.n * 0.6 ? 74 : 71, i > 1 && out[i - 2].v, r)) { if (o.hang[i] !== undefined && !Y.some((n, v) => n !== null && P.v[v] !== null && step(P.v[v]) - step(n) === 1 && pc(n) === o.hang[i])) continue; out.push({ c: k, v: Y }); if (yield* go(i + 1)) return true; out.pop(); if (left < 0) return false; }
      } return false;
    }; return (yield* go(0)) ? out : null;
  }
  /* what stands between two notes: b is flat on the way down and natural on the way up, c f and g are sharp only where the chord has them so */
  const between = (a, b, c) => { const l = [], d = b > a ? 1 : -1; for (let n = step(a) + d; n !== step(b); n += d) { const L = n % 7, own = CH[name(c)].find((x) => LET[x] === L); l.push(12 * floor(n / 7) + (own !== undefined ? own : [0, 2, 4, 5, 7, 9, d < 0 ? 10 : 11][L])); } return l; };
  /* four quavers to a minim: S what each voice sings in each of them, W why (' ' it belongs there, 's' it hangs over, 'p' it passes), H where it begins anew */
  function flesh(B, o, r) {
    const n = B.length, S = VS.map((v) => Array.from({ length: 4 * n }, (_, q) => B[q >> 2].v[v])), W = S.map((l) => l.map(() => ' ')), H = S.map((l) => l.map((x, q) => q % 4 === 0 && x !== null && (q === 0 || l[q - 1] !== x)));
    const fine = (a, b) => {
      for (let q = max(0, a), out; q < min(4 * n, b); q++) for (const i of VS) for (let j = i + 1; j < 4; j++) {
        if (!i && j === 1) out = outer(S.map((l) => l[q]));
        const x = S[i][q], y = S[j][q]; if (x === null || y === null) continue; if (y < x) return false; const C = CH[name(B[q >> 2].c)], bad = [1, 2, 10, 11, ...(i === 0 || S[0][q] === null ? [5, 6] : [])].includes(pc(y - x)); if (bad && W[i][q] === ' ' && W[j][q] === ' ' && !(C.includes(pc(x)) && C.includes(pc(y)))) return false;
        /* from one quaver, crotchet, minim to the next: fifths and octaves do not go away because something passes in between */
        for (const h of [1, 2, 4]) if (q >= h && q % h === 0) { const a = S[i][q - h], b = S[j][q - h]; if (a === null || b === null || a === x || b === y) continue; if (h > 1 ? perfect(y - x) && (b - a) % 12 === (y - x) % 12 : !pair(a, b, x, y, i === out[0] && j === out[1]) || (bad && (W[i][q] === 'p' || W[j][q] === 'p' || (W[i][q] !== ' ' && W[j][q] !== ' ')))) return false; }
      } return true;
    };
    const put = (v, at, l, why) => { const end = at + l.length, was = [S, W, H].map((x) => x[v].slice(at, end + 1)); l.forEach((x, k) => { S[v][at + k] = x; W[v][at + k] = why[k]; H[v][at + k] = x !== S[v][at + k - 1] || (H[v][at + k] && why[k] === ' '); }); if (end < 4 * n) H[v][end] = H[v][end] || S[v][end] !== l[l.length - 1]; if (fine(at - 4, end + 5)) return true; [S, W, H].forEach((x, k) => was[k].forEach((y, m) => { x[v][at + m] = y; })); return false; };
    let good = r(), hung = 0, ran = 0;
    for (let i = 0; i + 1 < n; i++) {
      let moving = 0; const z = 4 * (i + 1), N = B[i + 1], long = i + 2 < n && B[i + 2].c === N.c;
      for (const v of shuffle(VS, r)) {   /* what may hang over from this chord into the next, and give way there */
        const p = S[v][z - 1], q = N.v[v], must = o.hang[i + 1] === pc(q); if (p === null || q === null || o.lock(v, i + 1) || o.lock(v, i) || W[v][z - 1] !== ' ' || S[v][z - 2] !== p || step(p) - step(q) !== 1 || (!must && (moving || r() < 0.35 || pc(q) === 1))) continue; if (N.v.some((x, u) => u && u !== v && x !== null && pc(x) === pc(q)) || (v && N.v[0] !== null && pc(N.v[0]) === pc(q) && r() < 0.5)) continue;
        const wait = long && B[i + 2].v[v] === q && (must || r() < 0.3); if ((wait && must && r() < 0.55 && put(v, z, [p, p, p, p, q, q - 2, q, q], 'ssss p  ')) || put(v, z, wait ? [p, p, p, p] : [p, p], 'ssss')) { moving++; hung++; }
      }
      for (const v of shuffle(VS, r)) {   /* what may pass, or fill a leap, in the second half of the beat */
        const at = 4 * i, p = S[v][at + 3], q = S[v][z], f = o.lock(v, i), d = p === null || q === null ? 0 : abs(step(q) - step(p)); if (d < 2 || d > 3 || S[v][at + 2] !== p || W[v][at + 3] !== ' ' || SHARP.includes(pc(p)) || f === '-' || (f !== '*' && (moving > 1 || r() < 0.3 || (d === 3 && r() < 0.5)))) continue;
        const m = between(p, q, B[i].c), late = W[v][at + 1] !== ' '; if ((late && d > 2) || [p, ...m].some((x, k) => !goes(x, [...m, q][k]))) continue; if (d > 2 ? put(v, at + 2, m, 'pp') : late || r() < 0.35 ? put(v, at + 3, m, 'p') : put(v, at + 2, [m[0], m[0]], 'pp')) { moving++; ran++; }
      }
    }
    /* a note that has lasted four minims is bowed again; what stands still too long is dull */
    const notes = []; for (const v of VS) for (let q = 0, a = -1; q <= 4 * n; q++) { const x = q < 4 * n ? S[v][q] : null; if (a >= 0 && (x === null || H[v][q] || q - a >= 16)) { good -= max(0, (q - a) / 2 - (v > 2 ? 4 : 6)); notes.push({ at: a / 4, dur: (q - a) / 4, n: S[v][a], voice: v, hang: W[v][a] === ' ' && W[v].slice(a, q).includes('s'), pass: W[v][a] === 'p' }); a = -1; } if (x !== null && a < 0) a = q; }
    for (let i = 1; i < n - 1; i++) if (!notes.some((x) => x.at === i)) good -= 3;
    return { notes: notes.sort((a, b) => a.at - b.at || a.voice - b.voice), beats: n, good: good + min(7, hung) + 0.5 * min(12, ran) };
  }
  /* how it may end: the chords before the last two, the one in which something hangs, what it gives way to, and the last. e is the phrygian close, which stays a question */
  const END = { d: ['gm gm6 B dm6 dm', 'A', 1, 'D D dm'], a: ['dm dm6 F am6', 'E', 8, 'A am'], f: ['B dm dm6 F', 'C', 4, 'F'], c: ['F F6 am C6', 'G', 11, 'C'], e: ['dm dm6 F F6 am6', 'gm6', 7, 'A'] };
  /* What is worked out: so many minims, and what is given in cantus, altus, tenor and bass, minim by minim: '-' is silent ('6-' six of them, '--' for good), '.' free, and a '*' runs down to the next. PLANS: the tear as Dowland has it, the tear in canon, as a ground, and against the hymn.
     RICER: the first notes of the hymn, entering in every voice, now on d and now on a, as one answers in the first mode. GROUND: four notes down, twice */
  const PLANS = ['15|d5 d5* a4|||', '15|a4 a4* e4 c5|||', '15|||a3 a3* e3|', '16|d5 c5 bb4 a4|2- g4 f4 e4 d4||', '16|a4 g4 f4 e4|2- d4 c4 bb3 a3||', '16|d5 c5 bb4 a4|- a4 g4 f4 e4||', '16|e5 d5 c5 b4|2- a4 g4 f4 e4||', '16|2-|a4 g4 f4 e4|2- d4 c4 bb3 a3|',
    '16|-|||d3 d3 c3 c3 bb2 bb2 a2 a2', '17|d4 d4 a4 b4 g4 g4 a4 b4 c5 d5|||', '17|4-||d3 d3 a3 b3 g3 g3 a3 b3 c4 d4|', '17|3-|||d2 d2 a2 b2 g2 g2 a2 b2 c3 d3'];
  const RICER = ['30|6- a4 a4 d5 e5 c5 c5 d5|d4 d4 a4 b4 g4 g4 a4|12- d3 d3 a3 b3 g3 g3 a3|18- a2 a2 d3 e3 c3 c3 d3', '30|18- a4 a4 d5 e5 c5 c5 d5|6- a3 a3 d4 e4 c4 c4 d4|d3 d3 a3 b3 g3 g3 a3|12- d2 d2 a2 b2 g2 g2 a2', '30|12- d5 d5 a4 b4 g4 g4 a4|18- a3 a3 d4 e4 c4 c4 d4|6- a3 a3 d4 e4 c4 c4 d4|d3 d3 a2 b2 g2 g2 a2', '22|--|d4 d4 a4 b4 g4 g4 a4|6- a3 a3 d4 e4 c4 c4 d4|--'];
  const GROUND = [4, 3, 2].map((v) => '16||' + (v < 4 ? '--' : '') + '|' + (v < 3 ? '--' : '') + '|d3 d3 c3 c3 bb2 bb2 a2 a2 d3 d3 c3 c3 bb2 bb2 a2 a2');
  /* a generator, so that it can be done a little at a time: three attempts, and the liveliest is kept */
  function* strain(plan, close, r) {
    const [n0, ...given] = plan.split('|'), n = +n0, T = given.reverse().map((l) => l.replace(/(\d+)-/g, (_, k) => '- '.repeat(k)).trim().split(/\s+/)), note = (x) => /^[a-g]/.test(x), end = END[close], hang = { [n - 4]: end[2] }, mid = n < 16 && r() < 0.6 ? 7 : 0, m = mid && END['afc'[floor(r() * 3)]], rest = m && r() < 0.7 ? 1 + floor(r() * 2) : 9; if (m) hang[mid] = m[2];
    const fix = (i) => T.map((l, v) => { const x = l[0] === '--' ? '-' : l[i] || ''; return x === '-' || (v === rest && i === mid + 1) ? null : note(x) ? num(x.replace('*', '')) : undefined; }), chords = { 0: 'dm dm dm F am A C', [n - 5]: end[0], [n - 4]: end[1], [n - 2]: end[3], ...(m && { [mid - 1]: m[0], [mid]: m[1] }) };
    const o = { n, hang, fix, lock: (v, i) => { const x = T[v][i] || ''; return x.includes('*') ? '*' : note(x) || i >= n - 2 ? '-' : ''; }, held: (i) => i === n - 1 || i === n - 3, chord: (i) => chords[i] };
    let best = null; for (let t = 0, got = 0; t < 12 && got < 3; t++) { const B = yield* bones(o, r); if (!B) continue; got++; const F = flesh(B, o, r); if (!best || F.good > best.good) best = F; yield; } return best;
  }

  /* ================================================== who plays it ================================================== */

  const SINK = 0.8909, tone = (s) => (s.dark ? SINK : 1);   /* by night nobody holds them any more, and they have sunk by a whole tone */
  const at = (s, t, f) => s.after(max(0, t - s.now), f);
  /* The lake. What stands over there is in a chapel with its door open (far) or on the quay (open); the water gives it a second time, a moment later, and never quite the same moment. The wind has the rest: now and then it takes a line and leaves the reeds,
     and it turns this way for as long as somebody holds a door. One for all screens, because there is one lake */
  function shore(w) {
    const out = w.gain(1, w.out), gust = w.gain(1, out), open = w.gain(1), air = w.low(1500), side = w.own(w.x.createChannelMerger(2)), wind = w.walk(0.047), far = w.gain(1); let held = 0;
    open.connect(air); air.connect(gust); [0.0027, 0.0043].forEach((t, i) => { const d = w.delay(t, 0.02); air.connect(d); d.connect(side, 0, i); w.sway(d.delayTime, 0.0011, 0.06 + 0.03 * i); }); side.connect(w.gain(0.6, gust)); w.lean(wind, out.gain, 0.3); w.lean(wind, air.frequency, 350);
    far.connect(w.gain(0.3, open)); far.connect(w.room({ size: 16, t: 2.3, tone: 1700, near: 0.7, low: 110, pre: 0.012, gain: 1.15 }, open)); w.h.halls.far = far; w.h.halls.open = open;
    const near = (k, secs) => { w.to(out.gain, 1 + 0.6 * k, secs); w.to(air.frequency, 1500 + 1300 * k, secs); }, me = () => (w.h.cur && w.h.cur.me) || {};
    w.every(48, (t) => { const l = w.rnd(7, 12); w.to(gust.gain, 0.22, 3.5, t); w.then(gust.gain, 1, 5, t + l); if (me().reeds) me().reeds(t, l); }, { first: 46, even: 0.35 });
    w.watch((S) => { const k = S.focus >= 0 && w.h.cur.o.name === 'home' ? 1 : 0; if (k !== held) near(held = k, k ? 1.6 : 4); }, 0.3); return { near };
  }
  /* The music of a room: v how loud, to where it goes, bus where whoever plays sends to. It can be broken off (the eye closes, or one goes a chamber deeper): they die away, and another part begins. For a part m is the bench, only that what it has planned and
     what it plays is forgotten with it. begin: now, and anew when the eye has turned; what comes back is what an event may ask for, that they are quiet for so many seconds */
  const stage = (s, v, to) => {
    const out = s.gain(v, to), bus = s.gain(1, out); let m = null;
    const go = (part, wait, secs) => {
      const was = m, n = m = Object.create(s), on = n.on = new Set(); n.plays = { add(q) { on.add(q); s.plays.add(q); }, delete(q) { on.delete(q); s.plays.delete(q); } }; n.every = (mean, f, o) => s.every(mean, (t, i) => (n.off ? Infinity : f(t, i)), o);
      if (was) { was.off = true; s.to(bus.gain, 0, secs); s.after(wait - 0.1, (t) => { was.on.forEach((q) => q.stop(t)); s.to(bus.gain, 1, 0.03, t); }); } n.after(wait, (t) => part(n, t));
    };
    return { out, bus, go, begin(part, first) { go(first || part, 0.4); s.night((k, secs) => { if (secs) go(part, 3.6, 1.6); }); return { still(secs) { s.to(out.gain, v * 0.18, 0.5); s.after(secs, (t) => s.to(out.gain, v, 2.5, t)); } }; } };
  };
  /* One stroke of the bow, or two if the note is longer than an arm. It swells and gives way again, and when the hair has left the string the box still rings for a moment.
     a: how gently it is begun; way: a note that is looked for while it sounds, [[seconds, cents]...], straight from one to the next */
  const bow = (s, to, f, t, secs, gain, a, way) => {
    if (secs > 3.9 && !way) { const k = secs * s.rnd(0.42, 0.56); bow(s, to, f, t, k + 0.04, gain, a); bow(s, to, f, t + k, secs - k, gain * 0.92, 0.05); return; }
    const q = s.h.take('viol', { f: f * s.rnd(0.998, 1.002) }); if (!q) return; const x = s.x, n = x.createBufferSource(), g = x.createGain(), top = min(secs * s.rnd(0.3, 0.5), 1.3), flat = secs < 1.2 ? 0.72 : 0.5, k = f / q.f, end = secs + 0.3;
    const line = (p, k, pts) => pts.forEach(([u, v], i) => p[i ? 'linearRampToValueAtTime' : 'setValueAtTime'](v * k, t + u));
    n.buffer = q.buf; line(n.playbackRate, k, (way || [[0, s.rnd(-1.5, 1.5)]]).map(([u, c]) => [u, pow(2, c / 1200)]));
    line(g.gain, gain * 1.3, [[0, a ? 0 : flat], [a || 0.01, flat], [top, 1], [secs - 0.1, flat * 0.9], [secs + 0.05, 0.25], [end, 0]]); run(n, g, to); n.onended = () => { g.disconnect(); s.plays.delete(n); }; n.start(t); n.stop(t + end + 0.02); s.plays.add(n); s.last = max(s.last, t + end);
  };
  /* the viols: bass, tenor, alto, cantus, and the fifth man, who only plays what was printed. Each has his chair, his own idea of the beat and, unless he is too far away for that (wide: how far apart they sit), his own box */
  const consort = (s, to, wide) => {
    const P = [[-0.3, 230, 1], [0.25, 420, 0.72], [-0.08, 610, 0.72], [0.34, 930, 0.95], [0.05, 340, 0.7]].map(([p, f, g]) => { const b = wide < 0.7 ? s.gain(1) : s.peak(f, 1.4, 4), c = s.pan(p * wide); b.connect(c); c.connect(to); return { b, g, late: s.rnd(-0.012, 0.03) }; });
    return (m, q, t, secs, gain) => { const p = P[q.voice]; bow(m, p.b, (q.f || hz(q.n)) * tone(m), t + p.late + s.r() * 0.025, secs, gain * p.g * (q.hang ? 1.2 : q.pass ? 0.78 : 1) * s.rnd(0.9, 1.1), q.pass ? 0.05 : 0); };
  };
  /* A piece is played from beat `from` on (what already sounds there comes in with it), from the time t on. beat: how long one is; last(t): the last chord begins; then(t): it is over. Its last three beats take their time, unless it is a ground, which has none (even) */
  const perform = (s, q, t0, o) => {
    const from = o.from || 0, G = []; for (const n of q.notes) { const at = max(from, n.at), dur = n.at + n.dur - at; if (dur <= 0) continue; const g = G.find((g) => g.at === at); if (g) g.l.push({ ...n, dur }); else G.push({ at, l: [{ ...n, dur }] }); } G.sort((a, b) => a.at - b.at);
    const beat = (i) => o.beat * (s.dark ? 1.14 : 1) * (1 + 0.035 * sin(i * 1.3 + from)) * (o.even ? 1 : [1.3, 1.16, 1.07][q.beats - 1 - floor(i)] || 1); let i = 0;
    s.every(0, (t) => { const g = G[i++]; if (!g) { if (o.then) o.then(t); return Infinity; } const b = beat(g.at); if (g.at === q.beats - 2 && o.last) o.last(t); for (const n of g.l) o.play(n, t, n.dur * b); return ((G[i] ? G[i].at : q.beats) - g.at) * b; }, { first: max(0, t0 - s.now) });
  };
  /* the composer at work: a few moves at a time, while something else is played. ready(piece) */
  const work = (s, plan, close, ready) => { const g = strain(plan, close, s.r); s.every(0.3, () => { for (let i = 0; i < 7; i++) { const q = g.next(); if (q.done) { if (q.value) ready(q.value); else work(s, plan, close, ready); return Infinity; } } }, { even: 0, first: 0 }); };
  function* compose(s, plan, close) { let q; do { const g = strain(plan, close, s.r); while (!(q = g.next()).done) yield; } while (!q.value); return q.value; }
  /* line after line, as a hymn is sung. line(i, t) sings one and gives back when it is over (0: it is not there yet); gap(i): seconds from there to the next */
  const verses = (s, t, n, line, gap, then, i = 0) => at(s, t, (t) => { const e = line(i, t); if (!e) verses(s, t + 1, n, line, gap, then, i); else if (i + 1 < n) verses(s, e + gap(i), n, line, gap, then, i + 1); else then(e); });

  /* ================================================== the rooms of the evening ================================================== */

  const E = { bell: 0, turn: 0, last: null };   /* where the evening is; it does not begin again when one goes from room to room */
  /* small things that happen about every so many seconds, never quite alike; low: how much air is in between. And what is always there: a noise from f down, in both ears, that comes and goes a little */
  const some = (s, mean, name, gain, rate, low, o) => s.every(mean, (t) => { s.shot(name, { at: t, gain: gain * s.rnd(0.35, 1), pan: s.rnd(-0.7, 0.7), rate: rate * s.rnd(0.82, 1.18), low: low * s.rnd(0.7, 1.3), ...o }); });
  const hush = (s, kind, f, gain) => { const g = s.gain(gain, s.out); run(s.noise(kind, true), s.low(f), g); s.sway(g.gain, gain * 0.6, 0.09); return g; };

  /* the shore: the office goes its way over there. Plain, in three parts, the viols, as the stanzas of a hymn were shared out; between them they listen to the stones, and so does one here */
  function* home(s) {
    s.always.lake(); const T = stage(s, 0.1), play = consort(s, T.bus, 0.6), reeds = s.gain(0.005, s.out); let next = null; s.send(T.out, 'far', 1); hush(s, 'pink', 420, 0.09); run(s.noise('pink'), s.band(1700, 0.8), reeds); some(s, 5.5, 'lap', 0.06, 1, 3200);
    const plan = (m) => { next = null; work(m, PLANS[m.dark ? m.pick([0, 1, 3, 4]) : floor(m.r() * PLANS.length)], m.dark || m.chance(0.3) ? 'e' : 'd', (q) => { next = q; }); };
    /* by night the alto has gone home */
    const viols = (m, q, t, o) => perform(m, q, t, { beat: 2.05, play: (n, t, l) => { if (!m.dark || n.voice % 3 === 0 || n.voice === 1) play(m, n, t, l, 0.55); }, then: (t) => turn(m, t + m.rnd(5, 9)), ...o });
    const turn = (m, t) => at(m, t, (t) => {
      const n = E.turn++, k = n % 3, on = (t) => turn(m, t + m.rnd(4, 8)); if (k < 2) return verses(m, t, 4, (i, t) => m.shot((k ? 'dufay' : 'plain') + i, { at: t, gain: k ? 0.9 : 1, att: 0.6, rate: tone(m) * m.rnd(0.997, 1.003), to: T.bus }), () => m.rnd(0.4, 1), on);
      /* what all of this comes from, once in half an hour: the tears as they were printed */
      if (n % 33 === 20 && !m.dark) return viols(m, K.score(LACHRIMAE), t, { beat: 1.03 }); if (!next) return on(t); const q = E.last = next; plan(m); viols(m, q, t);
    });
    /* one never hears the beginning: they are at the last chords of something */
    const q = E.last = yield* compose(s, PLANS[s.pick([0, 1, 3, 5])], s.dark ? 'e' : 'd'); yield; return { ...T.begin((m, t) => { plan(m); E.turn += (3 - E.turn % 3) % 3; turn(m, t); }, (m, t) => { plan(m); viols(m, q, t, { from: q.beats - 7 }); }), reeds(t, l) { s.to(reeds.gain, 0.02, 3, t); s.then(reeds.gain, 0.005, 5, t + l); } };
  }

  /* the chapel: two men, close by. The tune lies below, the second voice goes against it, and where they are one voice the room has the last word. By night one of them does not come every time */
  function book(s) {
    const T = stage(s, 0.085), air = s.shelf(2000, -6), wet = s.gain(0.3), P = [-0.22, 0.24].map((x) => { const p = s.pan(x); p.connect(T.bus); return p; }); let n = 0; run(T.out, air, s.out); air.connect(wet); s.send(wet, 'cell', 1); hush(s, 'pink', 500, 0.07);
    const office = (m, t) => { const men = m.dark && n++ % 2 === 0 ? ['one'] : ['one', 'two'], k = tone(m); verses(m, t, 4, (i, t) => {
      let e = 0; men.forEach((who, j) => { e = m.shot(who + i, { at: t + 0.6, att: 0.5, rate: k, gain: 1 - 0.15 * j, to: P[j] }); m.shot('breath', { at: t + 0.09 * j, gain: 0.07, rate: k, to: P[j] }); }); if (e) { s.to(wet.gain, 0.9, 0.5, e - 2.9 / k); s.then(wet.gain, 0.3, 1.5, e + 1); } return e;
    }, () => m.rnd(1, 2), (t) => { if (m.chance(0.6)) m.shot('leaf', { at: t + 4, gain: 0.05, pan: 0.1, send: ['cell', 0.3] }); office(m, t + m.rnd(9, 14)); }); }; return T.begin(office);
  }

  /* the organ: a small one of wood, in a church far too large for it. All pipes hang on one wind, and sag together when many are asked for; somebody treads the bellows */
  function* archive(s) {
    const T = stage(s, 0.032), wind = s.delay(0.03, 0.05), air = s.low(2600), far = { pan: 0.5, send: ['nave', 0.4] }; let next = null, was = 0, keys = 0; run(T.out, wind, air, s.gain(0.55, s.out)); s.send(air, 'nave', 0.8); s.sway(wind.delayTime, 0.00012, 0.9); run(s.noise('pink'), s.band(500, 0.6), s.gain(0.03, s.out));
    const plan = (m) => { next = null; const c = m.r(); work(m, RICER[m.dark ? 3 : floor(m.r() * 3)], c < 0.6 ? 'd' : c < 0.8 ? 'a' : 'e', (q) => { next = q; q.open = c < 0.6; }); };
    const play = (m) => (n, t, secs) => {
      if (t !== was) { was = t; keys = 0; } if (++keys === 3) { s.to(wind.delayTime, 0.0305, 0.16, t); s.then(wind.delayTime, 0.03, 0.9, t + 0.18); }
      m.shot('pipe', { at: t + m.r() * 0.02, f: hz(n.n) * tone(m), dur: secs * (n.dur < 1 ? 0.93 : 0.975), rel: 0.09, gain: n.voice > 2 ? 0.8 : 1, pan: n.n % 2 ? 0.35 : -0.35, to: T.bus }); if (m.chance(0.7)) m.shot('knock', { at: t - 0.03, gain: m.rnd(0.02, 0.06), rate: m.rnd(2.2, 2.9), to: T.bus });
    };
    /* no close is a rest: over the last chord somebody begins again */
    const piece = (m, t) => { const q = next; if (!q) return at(m, t + 0.6, (t) => piece(m, t)); plan(m); perform(m, q, t, { beat: 1.55, play: play(m), last: (t) => piece(m, t + (q.open && m.chance(0.75) ? 2 : m.rnd(7, 11))) }); };
    s.every(9.5, (t) => { s.shot('rope', { at: t, gain: 0.02, rate: 0.62, low: 600, ...far }); s.shot('knock', { at: t + 1.9, gain: 0.02, rate: 0.55, low: 400, ...far }); }, { even: 0.12 });
    next = yield* compose(s, RICER[s.dark ? 3 : 0], 'd'); next.open = true; return T.begin((m, t) => { plan(m); piece(m, t); }, piece);
  }

  /* The wall: somebody practises behind it, alone: one of the parts that was heard over the lake, up to the place that does not go. Again from before it, slower; the note is felt for, found, and played once more for certain; then the whole line. On this side three candles do nothing */
  function* wall(s) {
    const T = stage(s, 0.6), out = s.gain(0.8, s.out); run(T.out, s.low(800), s.low(1500), s.peak(180, 3, 5), s.peak(320, 4, 4), out); s.send(out, 'cell', 0.35); s.sway(hush(s, 'pink', 340, 0.1).gain, 0.04, 2.3); some(s, 19, 'tick', 0.016, 0.5, 2600);
    const q = E.last || (E.last = yield* compose(s, PLANS[3], 'd')); return T.begin((m, t) => {
      const l = q.notes.filter((n) => n.voice === (m.dark ? 1 : 3)), hard = (j) => abs(l[j].n - l[j - 1].n) > 4 || SHARP.includes(pc(l[j].n)); let i = floor(m.r() * l.length * 0.6);
      const phrase = (t) => {
        /* [note, beats, how it is out of tune, seconds until he goes on] */
        const L = [], b = min(l.length, i + 4 + floor(m.r() * 4)), say = (x, y, slow) => { for (let j = x; j < y; j++) L.push([l[j].n, min(2.2, l[j].dur) * slow, 0, 0]); }; let k = i + 1, j = 0, rest = 1; while (k < b && !hard(k)) k++;
        if (k < b) { say(i, k, 1); L.push([l[k].n, 0.45, [[0, m.pick([-90, 70, -60])]], m.rnd(1, 2.5)]); say(max(i, k - 2), k, 1.3); L.push([l[k].n, 1.7, [[0, -45], [0.5, -38], [1.1, 0]], m.rnd(0.4, 0.9)], [l[k].n, 1.1, 0, m.rnd(0.8, 1.6)]); } say(i, b, 1.08); i = b > l.length - 3 ? 0 : b;
        m.every(0, (t) => { const q = L[j++]; if (!q) { if (m.chance(0.4)) m.shot('peg', { at: t + 2, gain: 0.05, to: T.bus }); at(m, t + m.rnd(5, 9), phrase); return Infinity; } const secs = q[1] * 1.75; bow(m, T.bus, hz(q[0]) * tone(m), t, secs, 0.3 * m.rnd(0.85, 1.1), rest ? 0.3 : 0, q[2]); return secs + (rest = q[3]); }, { first: max(0, t - m.now) });
      }; phrase(t);
    });
  }

  /* the basin at dusk, a choir on either shore: one sings the line, the other gives it back with two parts to it, and both come once more off the houses. In between wood knocks on wood, and ropes take the weight. By night an answer does not always come */
  function forum(s) {
    s.always.lake(); const T = stage(s, 0.18), l = s.pan(-0.6), r = s.low(1300); s.send(T.out, 'open', 1); l.connect(T.bus); run(r, s.pan(0.62), T.bus); run(T.out, s.delay(0.52), s.low(800), s.gain(0.22, s.out)); hush(s, 'pink', 380, 0.11);
    some(s, 7, 'knock', 0.07, 1, 1400); some(s, 9, 'rope', 0.04, 0.85, 1300); some(s, 3.6, 'lap', 0.07, 0.8, 1200);
    const office = (m, t) => verses(m, t, 8, (i, t) => (i % 2 && m.dark && m.chance(0.4) ? t + 7 : m.shot((i % 2 ? 'dufay' : 'plain') + (i >> 1), { at: t, gain: 0.9, att: 0.5, rate: tone(m), to: i % 2 ? r : l })), (i) => (i % 2 ? m.rnd(1, 2.4) : -0.3), (t) => office(m, t + m.rnd(9, 15))); return T.begin(office);
  }

  /* They tune. Somebody gives an a. A string creeps up to it, or to the next below it, and what beats between them goes slower, and slower, and stands; pure fourths, as a viol is tuned, though they will not play them so. One plucks to hear where he is. A peg slips. Then nobody plays anything, and there is only the sea */
  function music(s) {
    const T = stage(s, 0.56), air = s.low(2400), P = [-0.4, 0.36, 0.08].map((x) => { const p = s.pan(x); p.connect(T.bus); return p; }), S = [4 / 3, 3 / 4, 3 / 5, 9 / 20, 27 / 80]; run(T.out, air, s.out); s.send(air, 'cell', 0.3); hush(s, 'pink', 380, 0.1); some(s, 9, 'lap', 0.05, 0.55, 800);
    const session = (m, t) => {
      const a = hz('a3') * tone(m); let i = -1, ref = a, f = a;
      /* two strings together, as often as it takes: c, how many cents away the one still is. It is turned while it sounds, a little too far now and then; on the other the bow goes there and back */
      const near = (t, c) => {
        const secs = m.rnd(2.8, 4), d = abs(c) < 4 ? 0 : c * m.rnd(0.2, 0.5) * (m.chance(0.2) ? -1 : 1), u = m.rnd(0.9, 1.5), h = (c + d) / 2, back = secs * m.rnd(0.35, 0.6); bow(m, P[1], ref, t, back + 0.04, 0.2, 0.1); bow(m, P[1], ref, t + back, secs - back, 0.2, 0.03); bow(m, P[0], f, t + 0.05, secs, 0.22, 0.12, [[0, c], [u, c], [u + 0.12, h], [u + 0.7, h], [u + 0.8, d]]);
        if (c) m.shot('peg', { at: t + u, gain: 0.05, rate: m.rnd(0.8, 1.1), to: P[0] }); at(m, t + secs + m.rnd(0.3, 1), (t) => (c ? near(t, d) : next(t)));
      };
      const next = (t) => {
        /* all that has been tuned, once, together; and then nothing for a while */
        if (++i > 4 || (i > 2 && m.chance(0.25))) { if (m.chance(0.6)) for (const q of [9 / 20, 3 / 5, 3 / 4, 1]) bow(m, P[0], a * q, t + 1 + 0.35 * m.r(), 4.4, 0.13, 0.2); return at(m, t + m.rnd(12, 20), (t) => session(m, t)); }
        const c = m.pick([-38, -30, -22, 26]), slip = m.chance(0.14); f = a * S[i]; ref = i > 1 ? a * S[i - 1] : a; if (m.chance(0.55)) for (let j = 0, u = t; j < 3; j++, u += m.rnd(0.9, 1.6)) m.shot('pluck', { at: u, f: f * pow(2, c * [1, 0.6, 0.4][j] / 1200), gain: 0.12, to: P[2] });
        if (slip) { bow(m, P[0], f, t + 5, 2.6, 0.2, 0.1, [[0, 0], [1.2, 0], [1.35, -390], [2.6, -430]]); m.shot('peg', { at: t + 6.2, gain: 0.12, rate: 1.5, to: P[0] }); } at(m, t + (slip ? m.rnd(10, 13) : m.rnd(4.5, 6)), (t) => near(t, c));
      };
      bow(m, P[1], a, t, 4.5, 0.22, 0.2); at(m, t + 4.6, (t) => near(t, m.pick([-34, 28, -24])));
    }; return T.begin(session);
  }

  /* The flooded church: a ground that goes down four notes, and down, and down. Each chamber begins on the note where the last one ended, and has fewer to play it; as the tuning was made for few keys, it is purer above than below. It is played alone, and by then the others have found something to say, and then it is alone again */
  const DOWN = [0, -5, 2, -3, -8, -1, -6, -11, -4, -9], MEN = [4, 4, 3, 3, 3, 2, 2, 2, 1, 1];
  function descent(s, o) {
    const T = stage(s, 0.25), air = s.low(2400), dry = s.gain(0.5, s.out), play = consort(s, T.bus, 0.9), low = hush(s, 'brown', 170, 0.12), four = K.score({ 0: 'd3:2 c3 bb2 a2' }); let c = 0, next = null; run(T.out, air, dry); s.send(air, 'nave', 0.8); some(s, 6, 'drip', 0.045, 0.85, 6000, { send: ['nave', 0.9] });
    const again = (m, t) => { const q = next || four, men = max(1, MEN[c] - (m.dark ? 1 : 0)); next = null; if (q === four && men > 1) work(m, GROUND[4 - men], 'e', (q) => { next = q; }); perform(m, q, t, { beat: 1.8 + 0.07 * c, even: true, play: (n, t, l) => play(m, { ...n, f: hz(n.n + DOWN[c]) }, t, l, 0.24), then: (t) => again(m, t) }); };
    const deep = (o, secs) => { c = o.chamber || 0; s.to(air.frequency, K.lerp(2400, 1300, c / 9), secs); s.to(low.gain, K.lerp(0.07, 0.12, c / 9), secs); }, from = (m, t) => { next = null; again(m, t); }; deep(o, 0.1);
    return { ...T.begin(from), near(k, secs) { s.to(dry.gain, 0.5 + 0.6 * k, secs); }, go(o, secs) { if (o.chamber !== c) { deep(o, secs); T.go(from, 2.4, 1.6); } } };
  }

  /* the back of the picture: canvas on oak, and the bell. Three strokes, three, and three, as it is rung when the day is over; what is left turns over slowly in the cloth */
  function gate(s) {
    const V = s.gain(0.62), c = s.low(900); run(V, c, s.peak(133, 6, 5), s.peak(82, 4, 6), s.out); s.sway(c.frequency, 260, 0.08); run(s.noise('pink', true), s.low(600), s.gain(0.19, V)); some(s, 70, 'rope', 0.016, 0.55, 700);
    s.every(0, (t, i) => { s.shot('bell', { at: t, att: 0.2, gain: 0.27 * s.rnd(0.85, 1.05), to: V }); return i % 9 === 8 ? s.rnd(30, 38) : i % 3 === 2 ? s.rnd(16, 23) : s.rnd(8, 11.5); }, { first: 0.5 });
  }

  /* ================================================== what happens ================================================== */

  /* a few notes of the viols over the lake, for as long as something lasts: l the parts, beat its seconds */
  const chord = (e, g, beat, l) => { e.always.lake(); const V = e.gain(1), play = consort(e, V, 0.6); e.send(V, 'far', 1); for (const n of K.score(l).notes) play(e, n, e.t0 + n.at * beat, n.dur * beat, g); return V; };
  const events = {
    /* a picture comes together: a note that had been hanging is prepared, rubs, and gives way when the last flake is in its place */
    coalesce(e, me) { if (me.still) me.still(4.6); chord(e, 0.075, 0.97, { 0: 'd3 a2:4', 1: 'f3 e3:4', 2: 'a3:5', 3: 'd4:3 c#4:2' }); },
    /* it goes: everything leads home, and the bass goes one step up instead */
    dissolve(e, me) { if (me.still) me.still(3.4); chord(e, 0.075, 1.2, { 0: 'a2 bb2:2.2', 1: 'e3 d3:2.2', 2: 'a3 f3:2.2', 3: 'c#4 d4:2.2' }); },
    /* a latch is lifted and let go, and for a moment one is where they play */
    door(e, me) { e.shot('lift', { at: e.t0, gain: 0.09, pan: 0.1 }); e.shot('drop', { at: e.t0 + 0.37, gain: 0.13, pan: 0.12, low: 3400 }); if (me.near) { me.near(1, 0.9); e.after(3.6, () => me.near(0, 3)); } return 5; },
    turn(e) { e.shot('leaf', { at: e.t0, gain: 0.12 }); },
    /* a taper goes from lamp to lamp, and with the light the final itself goes down by a tone, or comes up again */
    shift(e, me, k) {
      for (let i = 0; i < 6; i++) { const t = e.t0 + 0.2 + i * 0.42 + e.rnd(0, 0.1), pan = -0.75 + 0.3 * i; if (k) e.shot('breath', { at: t, gain: 0.02, rate: 1.7, pan, low: 2400 }); else for (let j = 0; j < 2; j++) e.shot('tick', { at: t + 0.07 * j, gain: 0.03, rate: 0.6, pan, low: 3000 }); }
      const V = chord(e, 0, 1, {}); for (const [n, g] of [['d3', 0.075], ['a3', 0.05], ['d4', 0.035]]) { const way = k ? [0, 0, -200] : [-200, -200, 0]; bow(e, V, hz(n), e.t0 + 0.3, 4.2, g, 0.3, [[0, way[0]], [1.2, way[1]], [2.8, way[2]]]); }
    },
    /* the wings of an altarpiece are opened. The bell has nearly done, and they are at the last chords of something (which the shore plays itself) */
    arrive(e) { e.always.lake(); e.shot('hinge', { at: e.t0 + 0.1, gain: 0.022, pan: -0.6, low: 2200 }); e.shot('hinge', { at: e.t0 + 0.5, gain: 0.018, rate: 0.93, pan: 0.6, low: 2200 }); for (const t of [0.4, 5]) e.shot('bell', { at: e.t0 + t, gain: 0.4, to: e.h.halls.far }); },
    passage(e) { const g = e.gain(0, e.out); run(e.noise('pink'), e.low(520), g); e.env(g.gain, e.t0, [0, 0, 0.7, 0.09, 2.2, 0]); },
    /* a boat is let against the stone */
    impact(e) { e.shot('knock', { at: e.t0, gain: 0.12, rate: 0.8 }); e.shot('lap', { at: e.t0 + 0.12, gain: 0.07, low: 1800 }); },
    /* somebody over there tries a string */
    swell(e) { chord(e, 0.12, 3.4, { 2: e.pick(['a3', 'd3', 'e3']) }); },
  };

  const IRON = [[611, 0.5, 0.16], [1432, 0.6, 0.12], [1725, 0.45, 0.2], [2610, 0.4, 0.09], [3350, 0.3, 0.06], [92, 0.7, 0.13], [148, 0.6, 0.1], [214, 0.4, 0.08]];
  const V12 = [38, 41, 45, 48, 52, 55, 59, 62, 65, 69, 72, 76].map(hz), lines = (name, l, f) => Object.fromEntries(l.map((q, i) => [name + i, f(q)]));
  return {
    bakes: {   /* in the order in which they are wanted */
      viol: K.at(V12.flatMap((f) => [f * 0.9995, f * 1.0005]), viol), lap: K.some(6, lap), tick: K.some(6, tick), bell: bell(hz('d4') * 1.006),
      ...lines('plain', PLAIN, (l) => sing([[l, 3, 1]], 0.78)), ...lines('dufay', DUFAY, ([c, t]) => sing([[c, 2, 1], [burden(c), 2, 0.7], [t, 2, 0.9]], 0.94)),
      ...lines('one', TWO, (l) => sing([[l[0], 1, 1]], 0.84, { top: 0.03 })), ...lines('two', TWO, (l) => sing([[l[1], 1, 1]], 0.84, { top: 0.03 })), breath: K.some(2, breath),
      pipe: K.at([38, 45, 52, 59, 65, 72].map(hz), pipe), knock: K.some(4, (i) => hit(0.6, i % 2 ? [[0.004, 1]] : [[0.004, 1], [0.13 + 0.03 * i, 0.4]], [[84 + 7 * i, 1, 0.3], [139, 0.8, 0.22], [207 + 9 * i, 0.6, 0.16], [330, 0.4, 0.1], [586, 0.2, 0.06]], 0.5)), rope: K.some(3, (i) => creak(1.1, 13 + 3 * i, 24, [[210, 1, 0.03], [390, 0.7, 0.022], [720, 0.35, 0.013]])),
      pluck: K.at([50, 57, 64].map(hz), pluck), peg: K.some(3, (i) => creak(0.5, 24, 70 + 20 * i, [[640, 1, 0.02], [1180, 0.6, 0.014], [1900, 0.3, 0.009]])), leaf: K.some(2, leaf), drip: K.some(4, drip), lift: hit(0.6, [[0.01, 0.6], [0.09, 1]], IRON, 0.5), drop: hit(0.7, [[0.004, 1], [0.061, 0.42], [0.1, 0.16]], IRON, 0.6), hinge: creak(1.7, 34, 21, [[480, 1, 0.05], [1105, 0.6, 0.04], [1630, 0.3, 0.03]]),
    },
    rooms: { cell: { size: 6, t: 1.5, tone: 2200, near: 0.5, low: 120 }, nave: { size: 26, t: 4.2, tone: 1500, low: 80 } },
    score: { strain, burden, PLANS, RICER, GROUND, DUFAY, TWO, PLAIN, LACHRIMAE },   /* for whoever wants to check the counterpoint */
    /* through all rooms: the bell of the village, which rings the end of the day as it always has, three, three, three, and then nine; and the varnish, which gives now and then, and where the lamp comes near it (but not at the back of the picture) */
    always(w) {
      let L = null, last = 0; const lake = () => L || (L = shore(w)), back = () => !w.h.cur || w.h.cur.o.name === 'gate', crack = (t, gain, pan) => { if (!back()) w.shot('tick', { at: t, gain, pan, rate: w.rnd(0.7, 1.15) }); };
      w.every(200, (t) => { if (back()) return; const n = ++E.bell % 4 ? 3 : 9; for (let i = 0; i < n; i++) w.shot('bell', { at: t + i * 4.8, gain: 0.085, att: 0.03, to: lake() && w.h.halls.far }); }, { first: 78, even: 0.3 }); w.every(19, (t) => crack(t, w.rnd(0.012, 0.05), w.rnd(-0.6, 0.6)));
      w.pointer((p, t) => { if (p.v > 0.12 && t > last && w.chance(0.4)) { last = t + w.rnd(1.2, 3); crack(t + 0.05, 0.035, (p.x - 0.5) * 1.5); } }); return { lake };
    },
    scenes: { home, book, archive, wall, forum, music, descent, gate }, events,
  };
};
