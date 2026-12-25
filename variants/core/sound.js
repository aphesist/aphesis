/* The sound of the worlds. A world may bring its own (themes/<id>/sound.js, the field `sound` of its V.define); the fog keeps
   the site's, and so does a world that brings none.

   Three parts. The workshop, K: everything a world makes its sound of. What is heard again and again is made once, in slices, and
   played from memory (`bakes`); what goes on without end is made of a few nodes, moved by very slow ones. The house: one world's
   sound on one context, with its rooms, its screens and its events. And the door: while such a world is on, Aphesis.Sound.scene,
   event, duck and level are answered here. The site's own engine keeps what it is good at (the context, the ear, the browser's
   rule that nothing sounds before a gesture, a telephone call in the middle) and is unplugged meanwhile: it is not cheap.

     const SOUND = (K) => ({
       bakes:  { knock: K.struck({ f: 220, parts: K.modes.bar, t: 1.2 }) },     what is made once
       rooms:  { hall: { size: 30, t: 3 } },                                    where it is heard
       always(w) { },                                                           what goes on whatever the screen is
       scenes: { home(s) { }, book(s) { } },       home book archive wall forum music descent gate; one that is missing is the home's
       events: { door(e, me) { e.shot('knock'); } },   swell door coalesce dissolve impact turn shift passage, and arrive
       level: 1, top: -16,                                                      how loud all of it is, and what no peak goes over, in dBFS
       cut: [.1, .25],                                                          for a world whose screens do not fade into one another:
     });                                                                        seconds of nothing between them (only `always` is heard)

   s, e and w are benches (class Bench): where nodes are made, moved and planned ahead, and from which all of it is cleared away. */
(function () {
  'use strict';
  const V = window.APHV, A = V.A, S = V.S, O = A.Sound; if (!O || V.hold) return;
  const { clamp, lerp } = V.u, OAC = window.OfflineAudioContext || window.webkitOfflineAudioContext;
  const said = new Set(), safe = (f, ...a) => { try { return f(...a); } catch (err) { if (!said.has(String(err))) { said.add(String(err)); console.error(err); } } };

  /* ================================================== the workshop ================================================== */

  /* Everything a world makes its sound of. This function knows nothing of the page, because it is also read as text by a thread of its own, where nearly all of the baking is done
     (see the oven); `page` is what only the page can give */
  function workshop(page) {
    const TAU = 2 * Math.PI, clamp = (v, a, b) => Math.min(b === undefined ? 1 : b, Math.max(a || 0, v)), lerp = (a, b, k) => a + (b - a) * k, db = (v) => Math.pow(10, v / 20);
    const rng = (seed) => { let a = seed >>> 0; return () => { a = (a + 0x6D2B79F5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; };
    const hash = (s) => { let h = 2166136261; for (let i = 0; i < s.length; i++) h = Math.imul(h ^ s.charCodeAt(i), 16777619); return h >>> 0; };

    /* ---------- pitches ---------- */
    const NOTE = { c: 0, d: 2, e: 4, f: 5, g: 7, a: 9, b: 11 };
    /* a note's number, as MIDI counts them (a4 is 69): 'd3', 'eb2', 'f#4', or the number itself */
    const num = (n) => { if (typeof n !== 'string') return n; const m = /^([a-g])([#bn]?)(-?\d)$/.exec(n); if (!m) throw new Error('sound: no note ' + n); return NOTE[m[1]] + (m[2] === '#' ? 1 : m[2] === 'b' ? -1 : 0) + 12 * (+m[3] + 1); };
    /* tunings: how far each of the twelve stands from equal temperament, in cents, from c up; a is left where it is */
    const TUNE = {
      equal: [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0],
      pythagorean: [-5.9, 7.8, -2, -11.7, 2, -7.8, 5.9, -3.9, 9.8, 0, -9.8, 3.9],       /* fifths that are pure, thirds that are not: plainchant */
      meantone: [10.3, -13.7, 3.4, 20.5, -3.4, 13.7, -10.3, 6.8, -17.1, 0, 17.1, -6.8],  /* thirds that are pure, fifths that give a little: about 1600 */
    };
    /* just intonation over a key: the ratios of a scale of twelve from its first note */
    const JUST = [1, 16 / 15, 9 / 8, 6 / 5, 5 / 4, 4 / 3, 45 / 32, 3 / 2, 8 / 5, 5 / 3, 9 / 5, 15 / 8];
    /* tune({ a: 415, by: 'meantone' }) or tune({ by: 'just', key: 'd' }) -> (note) => hertz */
    function tune(o) {
      o = { a: 440, by: 'equal', key: 'c', ...o }; const eq = (n) => o.a * Math.pow(2, (n - 69) / 12);
      if (o.by === 'just') { const k = num(o.key + '0') % 12; return (n) => { n = num(n); const d = (((n - k) % 12) + 12) % 12, w = Math.floor(d); return eq(n - d) * JUST[w] * Math.pow(2, (d - w) / 12); }; }
      const c = TUNE[o.by] || TUNE.equal; return (n) => { n = num(n); return eq(n + c[((Math.round(n) % 12) + 12) % 12] / 100); };
    }
    const hz = tune();

    /* ---------- music that was written down ---------- */
    /* One voice as text: notes with their length in beats after a colon (it holds until another is given), r for a rest, ~ ties a note to
       the next one, [c3 eb3 g3] at once, = puts a word to a note (a vowel to sing it on), | is only for the eye.
         line('c2:2 g2:4 eb2:2 | f2:4~ f2:2 r:1 [c3 g3]:3=a')  ->  { beats, notes: [{ at, dur, n, w }] } */
    function line(text) {
      const notes = [], q = /\[([^\]]*)\]|[^\s:=~|[\]]+/y; let at = 0, len = 1, i = 0, tied = null;
      while (i < text.length) {
        if (/[\s|]/.test(text[i])) { i++; continue; }
        q.lastIndex = i; const m = q.exec(text); if (!m) throw new Error('sound: cannot read "' + text.slice(i, i + 12) + '"'); i = q.lastIndex;
        const L = /:([\d.]+)(?:\/([\d.]+))?/y; L.lastIndex = i; const l = L.exec(text); if (l) { len = +l[1] / (+l[2] || 1); i = L.lastIndex; }
        const W = /=([^\s~|]+)/y; W.lastIndex = i; const w = W.exec(text); if (w) i = W.lastIndex; const tie = text[i] === '~'; if (tie) i++;
        if (m[0] !== 'r') {
          const now = (m[1] !== undefined ? m[1].trim().split(/\s+/) : [m[0]]).map(num), on = [];
          for (const n of now) { const t = tied && tied.find((k) => k.n === n); if (t) { t.dur += len; on.push(t); } else { const k = { at, dur: len, n }; if (w) k.w = w[1]; notes.push(k); on.push(k); } }
          tied = tie ? on : null;
        } else tied = null;
        at += len;
      }
      return { beats: at, notes };
    }
    /* several voices that keep time with one another: { cantus: '...', tenor: '...' } -> { beats, notes }, each note with the name of its voice */
    function score(v) {
      const l = Object.keys(v).map((k) => { const q = typeof v[k] === 'string' ? line(v[k]) : v[k]; return { beats: q.beats, notes: q.notes.map((n) => ({ ...n, voice: k })) }; });
      return { beats: Math.max(...l.map((q) => q.beats)), notes: l.flatMap((q) => q.notes).sort((a, b) => a.at - b.at) };
    }

    /* ---------- what is made once: recipes ---------- */
    /* A recipe is { secs, ch, rate, loop, f } and one of
         draw(d, sr, r, get)   writes the samples itself (d: a Float32Array for each channel), as a function or a generator that yields now and then
         make(b)               builds a graph on a bench, which the browser then plays into memory, away from the page's thread
       What comes out is brought to a known strength: the peak of a sound is 1, and what goes round (loop) has an rms of .1, its end joined to
       its beginning. 32 kHz is enough for everything a world says (little of it is above 6), and is a quarter less to keep. */
    const RATE = 32000, draw = (secs, f, o) => ({ ch: 1, rate: RATE, ...o, secs, draw: f }), bake = (secs, f, o) => ({ ch: 1, rate: RATE, ...o, secs, make: f });
    /* where samples are kept: the browser's own buffer, or where there is none (in the thread that bakes) something that looks like it */
    const blank = page.blank || ((ch, n, rate) => { const d = Array.from({ length: ch }, () => new Float32Array(Math.max(1, n))); return { numberOfChannels: ch, length: d[0].length, sampleRate: rate, duration: d[0].length / rate, getChannelData: (i) => d[i] }; });
    const each = (b) => Array.from({ length: b.numberOfChannels }, (_, i) => b.getChannelData(i));
    /* the same thing n times, never quite alike (one of them is taken each time), and the same thing at several pitches (the nearest is taken) */
    const some = (n, f) => Array.from({ length: n }, (_, i) => f(i)), at = (list, f) => list.map((n) => { const h = typeof n === 'string' ? hz(n) : n; return { f: h, ...f(h) }; });
    const file = (url, o) => ({ ch: 1, rate: RATE, ...o, file: url });   /* a recording: asset('name.m4a'), free of rights, and small */

    /* What is done to every single sample stands in functions of its own, that see nothing but numbers and samples. Only such a one stays quick: a loop inside a recipe is thrown back to the beginning (and is thirty times slower there)
       whenever the next recipe is made of something else */
    const quick = {
      sum(d, i, e, q) { let sum = q[0], top = q[1]; for (; i < e; i++) { const v = d[i]; sum += v * v; if (v > top) top = v; else if (-v > top) top = -v; } q[0] = sum; q[1] = top; },
      times(d, i, e, k) { for (; i < e; i++) d[i] *= k; },
      seam(d, s, n, m) { for (let j = 0; j < m; j++) { const k = j / m * Math.PI / 2; d[j] = s[j] * Math.sin(k) + s[n + j] * Math.cos(k); } },
      sift(d, b0, b1, b2, a1, a2) { let x1 = 0, x2 = 0, y1 = 0, y2 = 0; for (let i = 0; i < d.length; i++) { const x = d[i], y = b0 * x + b1 * x1 + b2 * x2 + a1 * y1 + a2 * y2; x2 = x1; x1 = x; y2 = y1; y1 = y; d[i] = y; } },
      /* a grain g is laid down from s on, read k times as fast; round and round */
      lay(D, g, s, m, k, l) { const N = D.length; for (let j = 0; j < m; j++) { const u = j * k, w = u | 0; D[s] += (g[w] + (g[w + 1] - g[w]) * (u - w)) * l; if (++s === N) s = 0; } },
      lay2(D, E, g, s, m, k, l, z) { const N = D.length; for (let j = 0; j < m; j++) { const u = j * k, w = u | 0, v = g[w] + (g[w + 1] - g[w]) * (u - w); D[s] += v * l; E[s] += v * z; if (++s === N) s = 0; } },
      /* a wheel that turns: its sine, louder by dg at each step. q: where it stands */
      turn(D, i, e, q, cw, sw, g, dg) { let c = q[0], s = q[1]; for (; i < e; i++) { const t = c * cw - s * sw; s = s * cw + c * sw; c = t; g += dg; D[i] += s * g; } q[0] = c; q[1] = s; },
      turn2(D, E, i, e, q, cw, sw, g, dg, gl, gr) { let c = q[0], s = q[1]; for (; i < e; i++) { const t = c * cw - s * sw; s = s * cw + c * sw; c = t; g += dg; D[i] += s * g * gl; E[i] += s * g * gr; } q[0] = c; q[1] = s; },
      /* noise through a narrow band */
      blow(D, i, e, q, g, c, R2, r) { let y1 = q[0], y2 = q[1]; for (; i < e; i++) { const y = (r() * 2 - 1) * g + c * y1 - R2 * y2; y2 = y1; y1 = y; D[i] += y; } q[0] = y1; q[1] = y2; },
      /* partials whose pitch and strength are on their way somewhere, and the noise that goes with them. q: phase, pitch, strength, and two for the noise */
      glide(D, i, e, q, df, da, H, sr, G, c, R, r) { let ph = q[0], f = q[1], a = q[2], y1 = q[3], y2 = q[4]; for (; i < e; i++) { f += df; a += da; ph += TAU * f / sr; let y = 0; if (a > 1e-5) for (let k = 0; k < H.length; k++) if (H[k] && f * (k + 1) < sr * 0.46) y += H[k] * Math.sin(ph * (k + 1)); if (G) { const v = (r() * 2 - 1) * G + c * y1 - R * R * y2; y2 = y1; y1 = v; y += v; } D[i] = y * a; } q[0] = ph; q[1] = f; q[2] = a; q[3] = y1; q[4] = y2; },
      /* the folds of a throat and its five resonances. q: where the folds are, how long and how strong this beat of theirs is, and what is left of the last sample */
      throat(D, i, e, q, fn, sr, rough, open, tl, breath, g, even, ca, cb, cc, y1, y2, r) {
        let p = q[0], jit = q[1], shim = q[2], lp = q[3]; for (; i < e; i++) {
          p += fn * jit / sr; if (p >= 1) { p -= 1; jit = 1 + (r() - 0.5) * 0.012 * rough; shim = 1 + (r() - 0.5) * 0.12 * rough; }
          const u = p / open, w = r() * 2 - 1; let x = u < 1 ? (2 * u - 3 * u * u) * shim : 0; lp += (x - lp) * tl; x = lp + w * breath * (u < 1 ? 0.4 * u * (1 - u) * 4 : 0.06); x *= g;
          for (let q = 0; q < 5; q++) { const y = ca[q] * x + cb[q] * y1[q] + cc[q] * y2[q]; y2[q] = y1[q]; y1[q] = y; x = y; } D[i] = x * even;
        } q[0] = p; q[1] = jit; q[2] = shim; q[3] = lp;
      },
      /* a moment is cut out of x round c; its partials forget when they began; and it is laid down where it belongs */
      cut(x, c, q, N, w, re, im) { for (let i = 0; i < N; i++) { const p = c + (i - N / 2) * q, j = Math.floor(p); re[i] = j >= 0 && j < x.length - 1 ? (x[j] + (x[j + 1] - x[j]) * (p - j)) * w[i] : 0; im[i] = 0; } },
      forget(re, im, N, k2, r) { for (let k = 1; k < N / 2; k++) { const m = Math.hypot(re[k], im[k]), a = r() * TAU, b = k2 ? r() * TAU : 0, lr = m * Math.cos(a), li = m * Math.sin(a), rr = k2 * m * Math.cos(b), ri = k2 * m * Math.sin(b); re[k] = lr - ri; im[k] = li + rr; re[N - k] = lr + ri; im[N - k] = rr - li; } re[0] = im[0] = re[N / 2] = im[N / 2] = 0; },
      add(D, v, w, s) { const n = D.length; for (let i = 0; i < v.length; i++) { D[s] += v[i] * w[i]; if (++s >= n) s -= n; } },
      /* q: what the colour of the noise remembers */
      noise(d, i, e, kind, q, r) { let a = q[0], b = q[1], c = q[2], y = q[3], s = q[4]; for (; i < e; i++) { const w = r() * 2 - 1; if (kind === 0) y = w; else if (kind === 1) { a = 0.99765 * a + w * 0.099046; b = 0.963 * b + w * 0.2965164; c = 0.57 * c + w * 1.0526913; y = a + b + c + w * 0.1848; } else { y = 0.998 * y + w * 0.05; a += (y - a) * 0.003; c = y - a; } s += (d[i] = kind === 2 ? c : y) ** 2; } q[0] = a; q[1] = b; q[2] = c; q[3] = y; q[4] = s; },
    };
    function* made(rec, seed, get) {
      let b; const seam = rec.loop && !rec.whole ? Math.min(rec.seam || 0.4, rec.secs / 2) : 0, n = Math.round(rec.secs * rec.rate), m = Math.round(seam * rec.rate), r = rng(seed); for (let i = 0; i < 8; i++) r();
      if (!rec.draw) { if (!page.other) throw new Error('sound: only the page can make this'); b = yield* page.other(rec, n + m, r, get, seam);
      } else { b = blank(rec.ch, n + m, rec.rate); yield; const g = rec.draw(each(b), rec.rate, r, get); if (g && g.next) yield* g; }
      if (m) { const n = b.length - m, c = blank(rec.ch, n, rec.rate); each(c).forEach((d, i) => { const s = b.getChannelData(i); d.set(s.subarray(0, n)); quick.seam(d, s, n, m); }); b = c; yield; }
      const C = each(b), q = new Float64Array(2), all = C.length * b.length;
      for (const d of C) for (let i = 0; i < d.length; i += 65536) { quick.sum(d, i, Math.min(d.length, i + 65536), q); yield; } const [sum, top] = q;
      if (!isFinite(sum)) throw new Error('sound: a bake with a hole in it (NaN)');   /* one of these in a filter, and nothing is heard any more */
      const k = rec.raw ? 1 : rec.loop ? 0.1 / Math.sqrt(sum / all + 1e-20) : 1 / (top + 1e-9);
      if (k !== 1 && isFinite(k)) for (const d of C) for (let i = 0; i < d.length; i += 131072) { quick.times(d, i, Math.min(d.length, i + 131072), k); yield; }
      return { buf: b, f: typeof rec.f === 'number' ? rec.f : 0 };   /* a tone's is a law, and that no thread can give away */
    }

    /* ---------- noises, and the slow walk ---------- */
    /* three colours of noise, six seconds each with their ends joined, at an rms of .1; and a random line through 512 places, which is what makes
       everything here move: read very slowly it costs the page nothing. Made when the first world with a sound comes, and kept (2.5 MB) */
    const stock = {}, PLACES = 512, STEP = 64;
    function* stocking() {
      if (stock.walk) return; const n = RATE * 6, m = 3200, r = rng(1618);
      for (const kind of ['white', 'pink', 'brown']) {
        const d = new Float32Array(n + m), z = new Float64Array(5), kd = kind === 'white' ? 0 : kind === 'pink' ? 1 : 2; for (let i = 0; i < n + m; i += 8192) { quick.noise(d, i, Math.min(n + m, i + 8192), kd, z, r); yield; }
        const k = 0.1 / Math.sqrt(z[4] / (n + m)); for (let i = 0; i < m; i++) { const u = i / m * Math.PI / 2; d[i] = d[i] * Math.sin(u) + d[n + i] * Math.cos(u); } for (let i = 0; i < n; i++) d[i] *= k;
        const q = blank(1, n, RATE); q.getChannelData(0).set(d.subarray(0, n)); stock[kind] = q; yield;
      }
      const v = Array.from({ length: PLACES }, () => r() * 2 - 1), q = blank(1, PLACES * STEP, 8000), d = q.getChannelData(0);
      for (let i = 0; i < PLACES; i++) { const p = v[(i + PLACES - 1) % PLACES], a = v[i], b = v[(i + 1) % PLACES], c = v[(i + 2) % PLACES]; for (let j = 0; j < STEP; j++) { const t = j / STEP, t2 = t * t; d[i * STEP + j] = 0.5 * (2 * a + (b - p) * t + (2 * p - 5 * a + 4 * b - c) * t2 + (3 * a - p - 3 * b + c) * t2 * t); } }
      stock.walk = q;
    }

    /* ---------- things that sound ---------- */
    /* the partials of some bodies, as ratios to the lowest */
    const modes = {
      bar: [1, 2.756, 5.404, 8.933, 13.34, 18.64], tine: [1, 6.267, 17.55, 34.39], skin: [1, 1.594, 2.136, 2.296, 2.653, 2.918, 3.156, 3.501, 3.6, 4.06],
      disc: [1, 1.73, 2.328, 3.91, 4.11, 6.3, 6.71, 7.34, 8.92, 10.1, 12.2], glass: [1, 2.32, 4.25, 6.63, 9.38], bell: [0.5, 1, 1.2, 1.5, 2, 2.5, 2.61, 3, 4.17, 5.43, 6.79],
      string: (n, stiff) => Array.from({ length: n }, (_, i) => (i + 1) * Math.sqrt(1 + (stiff || 0) * (i + 1) * (i + 1))), odd: (n) => Array.from({ length: n }, (_, i) => 2 * i + 1),
    };
    const share = (a, i, q) => (a === undefined ? 1 : typeof a === 'function' ? a(i, q) : a[i] === undefined ? 0 : a[i]);
    /* noise to begin with, and a filter for what is drawn by hand: 'low', 'high' or 'band' at f, as narrow as q */
    const hiss = (n, r) => { const d = new Float32Array(n); for (let i = 0; i < n; i++) d[i] = r() * 2 - 1; return d; };
    function sift(d, sr, kind, f, q) {
      const w = TAU * Math.min(f, sr * 0.49) / sr, c = Math.cos(w), a = Math.sin(w) / 2 / (q || 0.7), n = 1 + a, b0 = (kind === 'low' ? (1 - c) / 2 : kind === 'high' ? (1 + c) / 2 : a) / n, b1 = (kind === 'low' ? 1 - c : kind === 'high' ? -1 - c : 0) / n, b2 = (kind === 'band' ? -a : b0 * n) / n, a1 = 2 * c / n, a2 = (a - 1) / n;
      quick.sift(d, b0, b1, b2, a1, a2); return d;
    }
    /* adds to d a sine that dies away (t: seconds until it is 60 dB down), from sample s on */
    function ring(d, sr, f, a, t, ph, s) {
      const k = Math.exp(-6.91 / (t * sr)), w = TAU * f / sr, c = 2 * k * Math.cos(w), q = k * k, e = Math.min(d.length, s + Math.ceil(t * sr * 1.15)); let y1 = a * Math.sin(ph - w) / k, y2 = a * Math.sin(ph - 2 * w) / q;
      for (let i = s; i < e; i++) { const y = c * y1 - q * y2; d[i] += y; y2 = y1; y1 = y; }
    }
    /* A body that is struck once: metal, wood, glass, a bell, a hammered string.
         f      its lowest partial, in hertz              parts   the others as ratios (K.modes, or your own)
         amps   how strong each is: a list or (i, ratio) => 0..1
         t      seconds until the lowest is silent        damp    how much sooner the high ones are: 0 all alike, 1 in proportion to their pitch
         hard   0 felt .. 1 a nail: how far up the blow reaches                       knock   how much of the blow itself is heard
         pairs  cents between the two halves of each partial: what is not quite round beats
         after  [share, times]: a second, slower way of dying (a piano's: [.15, 4])   ch: 2   its partials stand apart from left to right */
    function struck(o) {
      o = { f: 440, parts: [1], t: 1, damp: 0.7, hard: 0.4, knock: 0.3, pairs: 0, ...o };
      return draw(o.secs || o.t * (o.after ? o.after[1] : 1) * 0.9 + 0.03, function* (d, sr, r) {
        const tc = 0.005 * Math.pow(0.02, o.hard);
        for (let i = 0; i < o.parts.length; i++) {
          const q = o.parts[i], a0 = share(o.amps, i, q) / (1 + Math.pow(o.f * q * tc * 1.6, 2)), T = o.t * Math.pow(o.parts[0] / q, o.damp) * (0.8 + 0.4 * r()), p = r(); if (a0 < 2e-4) continue;
          for (let h = o.pairs ? 0 : 1; h < 2; h++) {
            const f = o.f * q * Math.pow(2, (h ? 0.5 : -0.5) * o.pairs * (0.5 + r()) / 1200); if (f > sr * 0.46) break; const a = a0 * (o.pairs ? (h ? 0.58 : 0.42) : 1);
            d.forEach((c, k) => { const g = d.length < 2 ? 1 : Math.sqrt(k ? p : 1 - p); ring(c, sr, f, a * g, T, 0, 0); if (o.after) ring(c, sr, f * 1.0003, a * g * o.after[0], T * o.after[1], 0, 0); });
          } yield;
        }
        const n = Math.ceil(tc * 5 * sr), k = 1 - Math.exp(-1 / (tc * 0.35 * sr + 0.3)); let y = 0; for (let i = 0; i < n; i++) { y += ((r() * 2 - 1) - y) * k; const v = y * o.knock * 1.5 * Math.pow(1 - i / n, 2); for (const c of d) c[i] += v; }
      }, o);
    }
    /* A body that is kept sounding: a pipe that is blown, a glass that is rubbed, a long string that is bowed.
         f, parts, amps   as above                        secs, att, rel   its length, and its two ends within it
         late    how the partials come: each octave higher that many times att later (below 0 the high ones speak first, as in a pipe)
         loose   how unsteady they are, 0..1              vib     [hertz, cents, seconds before it begins]
         breath  the noise of what moves it, round its first partials        chiff   how much more of that there is while it begins */
    function held(o) {
      o = { f: 220, parts: [1], secs: 4, att: 0.3, rel: 0.6, late: 0.3, loose: 0.3, breath: 0.05, chiff: 0, ...o };
      return draw(o.secs, function* (d, sr, r) {
        const n = d[0].length, B = 64, env = (i, a, z) => { const u = clamp(i / a), v = clamp((n - i) / z); return u * u * (3 - 2 * u) * v * v * (3 - 2 * v); }, walk = (s) => { let y = 0, v = 0; return () => { v += (r() * 2 - 1) * s - v * 0.06 - y * 0.004; y += v; return y; }; };
        const all = walk(0.05), P = new Float32Array(Math.ceil(n / B) + 2), vb = o.vib; let ph = r() * TAU;
        for (let i = 0; i < P.length; i++) { const t = i * B / sr; if (vb) ph += TAU * vb[0] * (1 + 0.15 * all()) * B / sr; P[i] = Math.pow(2, ((vb ? vb[1] * clamp((t - (vb[2] || 0)) / 0.8) * Math.sin(ph) : 0) + all() * 3 * o.loose) / 1200); }
        for (let k = 0; k < o.parts.length; k++) {
          const q = o.parts[k], f = o.f * q, a = share(o.amps, k, q); if (f > sr * 0.45 || a < 2e-4) continue;
          const oct = Math.log2(q / o.parts[0]), A0 = Math.max(0.004, o.att * Math.max(0.15, 1 + o.late * oct)) * sr, w = walk(0.05), p = d.length < 2 ? 0.5 : 0.5 + (r() - 0.5) * 0.8, gl = d.length < 2 ? 1 : Math.sqrt(1 - p), gr = Math.sqrt(p);
          const z = new Float64Array([Math.cos(k), Math.sin(k)]); let g = 0;
          for (let i = 0, j = 0; i < n; j++) {
            const e = Math.min(n, i + B), W = TAU * f * P[j] / sr, cw = Math.cos(W), sw = Math.sin(W), g1 = a * env(e, A0, o.rel * sr) * Math.max(0, 1 + o.loose * w()), dg = (g1 - g) / B, l = 1 / Math.hypot(z[0], z[1]); z[0] *= l; z[1] *= l;
            if (d.length < 2) quick.turn(d[0], i, e, z, cw, sw, g, dg); else quick.turn2(d[0], d[1], i, e, z, cw, sw, g, dg, gl, gr); i = e;
            g = g1; if (j % 128 === 127) yield;
          } yield;
        }
        if (o.breath || o.chiff) for (const D of d) for (let k = 0; k < Math.min(3, o.parts.length); k++) {   /* noise through a narrow band at each of the first partials, and wider where it is blown at */
          const f = Math.min(o.f * o.parts[k] * (k ? 1 : 1.5), sr * 0.4), R = Math.exp(-Math.PI * f * 0.25 / sr), c = 2 * R * Math.cos(TAU * f / sr), R2 = R * R, G = (1 - R) * 2.2 * (k ? 0.6 : 1), z = new Float64Array(2);
          for (let i = 0; i < n;) { const e = Math.min(n, i + 512), g = G * env(i, o.att * sr * 0.4, o.rel * sr) * (o.breath + o.chiff * Math.exp(-i / sr / Math.max(0.02, o.att * 0.7))); quick.blow(D, i, e, z, g, c, R2, r); i = e; if (i % 16384 === 0) yield; }
        }
      }, o);
    }
    /* A tone whose pitch and strength are laws: f(t) in hertz and a(t) from 0 to 1, t in seconds. For what glides and what calls: a drop, a whistler, an owl,
       a toad, a cricket's wing. amps: its partials, 1 2 3... (a list, or (t) => a list) ; breath: noise that goes with it, as wide as `wide` times its pitch */
    function tone(secs, o) {
      o = { amps: [1], breath: 0, wide: 0.2, ...o };
      return draw(secs, function* (d, sr, r) {
        const D = d[0], n = D.length, B = 32, q = new Float64Array(5); let f = q[1] = o.f(0), a = 0;
        for (let i = 0; i < n;) {
          const e = Math.min(n, i + B), t = e / sr, f1 = Math.max(0, o.f(t, r)), a1 = o.a(t, r), df = (f1 - f) / B, da = (a1 - a) / B, H = typeof o.amps === 'function' ? o.amps(t) : o.amps, R = Math.exp(-Math.PI * Math.max(20, f * o.wide) / sr), c = 2 * R * Math.cos(TAU * Math.min(f, sr * 0.45) / sr), G = (1 - R) * 3 * o.breath;
          quick.glide(D, i, e, q, df, da, H, sr, G, c, R, r); i = e;
          q[1] = f = f1; q[2] = a = a1; if (q[0] > 6e4) q[0] %= TAU; if ((i & 8191) < B) yield;
        }
        for (let i = 1; i < d.length; i++) d[i].set(D);
      }, o);
    }
    /* A voice: what the folds give, through the five resonances of a throat. line: [[t, hertz, vowel, strength]...], what it is on its way to at each moment;
       size: 1 a low man's throat, .85 longer still, 1.17 a boy's; breath, vib: [hertz, cents], rough: how unsteady the folds are; glide: seconds from note to note */
    const VOWEL = { a: [600, 1040, 2250, 2450, 2750], e: [400, 1620, 2400, 2800, 3100], i: [250, 1750, 2600, 3050, 3340], o: [400, 750, 2400, 2600, 2900], u: [350, 600, 2400, 2675, 2950], n: [260, 1000, 2100, 2600, 2900] }, WIDTH = [60, 80, 110, 130, 150];
    function sung(o) {
      o = { size: 1, breath: 0.12, rough: 0.3, glide: 0.14, vib: [5.1, 22], open: 0.62, tilt: 2600, ...o };
      return draw(o.secs, function* (d, sr, r) {
        const D = d[0], n = D.length, B = 64, L = o.line, k = 1 - Math.exp(-B / sr / (o.glide / 3)), F = VOWEL[L[0][2]].slice(), y1 = new Float64Array(5), y2 = new Float64Array(5), ca = new Float64Array(5), cb = new Float64Array(5), cc = new Float64Array(5);
        const z = new Float64Array([0, 1, 1, 0]); let j = 0, f = L[0][1], g = 0, wob = 0, vp = r() * 6, since = 0, even = 1; const tl = 1 - Math.exp(-TAU * o.tilt / sr);
        for (let i = 0; i < n;) {
          const t = i / sr; while (j < L.length - 1 && t >= L[j + 1][0]) { j++; since = t; } const [, F0, vow, st] = L[j], aim = VOWEL[vow] || VOWEL.a;
          f += (F0 - f) * k; g += ((st === undefined ? 1 : st) - g) * k * 0.7; wob += (r() - 0.5) * 0.4 - wob * 0.05; vp += TAU * o.vib[0] * B / sr;
          const fn = f * Math.pow(2, (o.vib[1] * clamp((t - since) * 1.4 - 0.2) * Math.sin(vp) + wob * 6 * o.rough) / 1200);
          for (let q = 0; q < 5; q++) { F[q] += (aim[q] - F[q]) * k * 0.6; const R = Math.exp(-Math.PI * WIDTH[q] * (1 + o.breath) / sr), h = q ? F[q] * o.size : Math.max(F[q] * o.size, fn * 1.03); cc[q] = -R * R; cb[q] = 2 * R * Math.cos(TAU * h / sr); ca[q] = 1 - cb[q] - cc[q]; }
          /* who sings above the lowest resonance of a vowel opens the mouth until it is as high as the note, and hears to it that no note jumps out only because one of its partials meets a resonance */
          let all = 0; for (let h = 1; h < 7; h++) { let m = 1 / h; const w = TAU * fn * h / sr, c = Math.cos(w), z = Math.sin(w), c2 = 2 * c * c - 1, z2 = 2 * z * c; for (let q = 0; q < 5; q++) m *= ca[q] / Math.hypot(1 - cb[q] * c - cc[q] * c2, cb[q] * z + cc[q] * z2); all += m * m; } even += (Math.pow(all, -0.36) - even) * (i ? 0.3 : 1);
          { const e = Math.min(n, i + B); quick.throat(D, i, e, z, fn, sr, o.rough, o.open, tl, o.breath, g, even, ca, cb, cc, y1, y2, r); i = e; } if (i % 8192 === 0) yield;
        }
        const m = Math.round(sr * 0.03); for (let i = 0; i < m; i++) { D[i] *= i / m; D[n - 1 - i] *= i / m; } for (let i = 1; i < d.length; i++) d[i].set(D);
      }, o);
    }
    /* Thousands of small things thrown into one buffer that goes round without a seam: grass, gravel, sparks, a crowd of insects, hundreds of panels.
         grain   the small thing: a recipe or a list of them        n   how many
         each    (r, i) => ({ at, gain, pan, rate, grain }): at 0..1 of the way round, pan -1..1 (what is left out is drawn by chance) */
    function scatter(secs, o) {
      o = { ch: 2, n: 1000, each: () => ({}), ...o };
      return draw(secs, function* (d, sr, r, get) {
        const G = []; for (const g of [].concat(o.grain)) G.push((yield* made({ ...g, rate: sr }, hash('grain' + G.length) ^ Math.floor(r() * 1e9), get)).buf.getChannelData(0)); const N = d[0].length; let work = 0;
        for (let i = 0; i < o.n; i++) {
          const q = o.each(r, i), g = G[q.grain === undefined ? Math.floor(r() * G.length) : q.grain % G.length], a = q.gain === undefined ? r() : q.gain, k = q.rate || 1, m = Math.floor((g.length - 1) / k), p = q.pan === undefined ? r() * 2 - 1 : q.pan, s = Math.floor((((q.at === undefined ? r() : q.at) % 1) + 1) % 1 * N);
          if (a < 1e-5) continue; if (d.length < 2) quick.lay(d[0], g, s, m, k, a); else quick.lay2(d[0], d[1], g, s, m, k, a * Math.cos((p + 1) * Math.PI / 4), a * Math.sin((p + 1) * Math.PI / 4));
          work += m; if (work > 1e5) { work = 0; yield; }
        }
      }, { loop: true, whole: true, ...o });
    }
    /* A sound that has been stretched until only its colour is left: every moment of it is taken apart into its partials, and put together again with all their
       beginnings forgotten. of: the name of a bake, or a recipe; from, to: which part of it (0..1); win: how long the moments are, in seconds (long: smooth and
       still; short: grainy). It goes round without a seam, in two channels that have nothing to do with each other */
    const TW = {}; function fft(re, im) {
      const n = re.length; let T = TW[n]; if (!T) { const c = new Float64Array(n / 2), s = new Float64Array(n / 2), v = new Uint32Array(n), b = Math.log2(n); for (let i = 0; i < n / 2; i++) { c[i] = Math.cos(TAU * i / n); s[i] = -Math.sin(TAU * i / n); } for (let i = 0; i < n; i++) { let q = 0; for (let j = 0; j < b; j++) if (i & (1 << j)) q |= 1 << (b - 1 - j); v[i] = q; } T = TW[n] = { c, s, v }; }
      for (let i = 0; i < n; i++) { const j = T.v[i]; if (j > i) { let t = re[i]; re[i] = re[j]; re[j] = t; t = im[i]; im[i] = im[j]; im[j] = t; } }
      for (let L = 2; L <= n; L <<= 1) { const h = L >> 1, q = n / L; for (let i = 0; i < n; i += L) for (let j = 0, k = 0; j < h; j++, k += q) { const a = i + j, b = a + h, c = T.c[k], s = T.s[k], x = re[b] * c - im[b] * s, y = re[b] * s + im[b] * c; re[b] = re[a] - x; im[b] = im[a] - y; re[a] += x; im[a] += y; } }
    }
    function smear(secs, o) {
      o = { ch: 2, win: 0.4, from: 0, to: 1, ...o };
      return draw(secs, function* (d, sr, r, get) {
        const src = typeof o.of === 'string' ? get(o.of).buf : (yield* made(o.of, hash('smear'), get)).buf, x = src.getChannelData(0), q = src.sampleRate / sr, N = 1 << Math.round(Math.log2(o.win * sr)), H = N >> 2, n = d[0].length, F = Math.max(4, Math.round(n / H)), w = new Float32Array(N), re = new Float64Array(N), im = new Float64Array(N); for (let i = 0; i < N; i++) w[i] = 0.5 - 0.5 * Math.cos(TAU * i / N);
        for (let f = 0; f < F; f++) {
          const c = (o.from + (o.to - o.from) * f / F) * x.length; quick.cut(x, c, q, N, w, re, im); yield; fft(re, im); yield;
          /* one transform makes both channels: the left is its real part and the right its imaginary one */
          quick.forget(re, im, N, d.length > 1 ? 1 : 0, r); yield; fft(re, im);
          const s = Math.floor(f * n / F); quick.add(d[0], re, w, s); if (d[1]) quick.add(d[1], im, w, s); yield;
        }
      }, { loop: true, whole: true, needs: typeof o.of === 'string' ? [o.of] : [], ...o });
    }
    /* keep(v): what a world wants to find again when it comes back, such as its place in a piece: numbers in an object, one for each world. Here it is only handed back; the door remembers it (rise) */
    const keep = (v) => v;
    const K = { V: page.V, S: page.S || {}, keep, db, lerp, clamp, rng, num, hz, tune, just: JUST, line, score, draw, bake, some, at, file, modes, ring, hiss, sift, struck, held, tone, sung, scatter, smear, vowels: Object.keys(VOWEL) };
    return { K, made, stock, stocking, PLACES, STEP, hash, blank, each, rng, hz };
  }

  /* the workshop as the page has it, with a browser's own two ways to come by a sound: a graph on a bench that is played into memory, away from the page's thread, and a recording */
  const { K, made, stock, stocking, PLACES, STEP, hash, rng, blank } = workshop({ V, S, blank: window.AudioBuffer && ((ch, n, rate) => new AudioBuffer({ numberOfChannels: ch, length: Math.max(1, n), sampleRate: rate })), other });
  function* other(rec, n, r, get, seam) {
    if (rec.file) { const x = new OAC(1, 1, rec.rate), f = yield fetch(rec.file).then((q) => q.arrayBuffer()); return yield x.decodeAudioData(f); }
    const x = new OAC(rec.ch, n, rec.rate), k = new Bench({ r, dark: false, take: get, baking: true }, x, x.destination), g = rec.make(k); if (g && g.next) yield* g;
    k.plan(0, rec.secs + seam); yield; const b = yield x.startRendering(); k.end(); return b;
  }

  /* ---------- the oven ---------- */
  /* What stands in the thread that bakes: it is told the names in the order they are wanted, makes one after the other (the noises are the first, their name is ''), and hands each over without keeping it,
     unless another is made of it. It is only ever read as text */
  function oven(W, id, l) {
    const done = {}, kept = new Set([].concat(...Object.values(l)).flatMap((q) => q.needs || [])), run = (g) => { let r; do r = g.next(); while (!r.done); return r.value; }; let todo = [], going = false;
    const make = (n) => done[n] || (done[n] = [].concat(l[n]).map((q, i) => { (q.needs || []).forEach(make); return run(W.made(q, W.hash(id + n + i), (k) => done[k][0])); }));
    const pack = (n, q, all) => ({ f: q.f || 0, rate: q.buf.sampleRate, d: W.each(q.buf).map((d) => { const c = kept.has(n) ? d.slice() : d; all.push(c.buffer); return c; }) });
    const step = () => {
      const n = todo.shift(), all = []; if (n === undefined) { going = false; return; }
      try { if (n === '') { run(W.stocking()); postMessage({ n, s: Object.keys(W.stock).map((k) => [k, pack(n, { buf: W.stock[k] }, all)]) }, all); } else { const q = make(n).map((r) => pack(n, r, all)); if (!kept.has(n)) done[n] = []; postMessage({ n, l: q }, all); } } catch (err) { postMessage({ n, no: String(err) }); }
      setTimeout(step, 0);
    };
    onmessage = (e) => { const q = e.data; if (q.all) todo = q.all; else if (todo.includes(q.first)) todo = [q.first, ...todo.filter((n) => n !== q.first)]; if (!going) { going = true; step(); } };
  }
  const drawn = (l, n) => !!l[n] && [].concat(l[n]).every((q) => q.draw && (q.needs || []).every((k) => drawn(l, k)));
  /* The thread itself, one for each world: the text of the workshop and that of the world's sound (which is why that has to be one function that needs nothing from outside), and it is let go when all is baked.
     Where there can be none (a sandbox), and for what only the page can make, the page bakes in slices. got(name, buffers or null) */
  function light(id, sound, names, got) {
    let w, url; const end = () => { if (w) w.terminate(); w = null; URL.revokeObjectURL(url); }, fail = () => { end(); [''].concat(names).forEach((n) => got(n, null)); };
    try {
      url = URL.createObjectURL(new Blob(["'use strict'; const W = (" + workshop + ')({}); (' + oven + ')(W, ' + JSON.stringify(id) + ', ((' + sound + ')(W.K) || {}).bakes || {});'], { type: 'text/javascript' })); w = new Worker(url);
      const buf = (q) => { const b = blank(q.d.length, q.d[0].length, q.rate); q.d.forEach((d, i) => b.copyToChannel(d, i)); return { buf: b, f: q.f }; };
      w.onmessage = (e) => { const q = e.data; if (q.s) { if (!stock.walk) q.s.forEach(([k, r]) => { stock[k] = buf(r).buf; }); got('', true); } else got(q.n, q.l ? q.l.map(buf) : null); }; w.onerror = (e) => { e.preventDefault(); fail(); };
      w.postMessage({ all: (stock.walk ? [] : ['']).concat(names) });
    } catch (_) { url && URL.revokeObjectURL(url); return null; }
    return { end, first(n) { if (w) w.postMessage({ first: n }); } };
  }

  /* ---------- a value that is on its way ---------- */
  /* Every value is only ever moved from what it is at that moment, which is worked out here, so any move can interrupt another without a step (the site's
     engine does the same, and for the same reason: not every browser can hold a value where it is). A move of `secs` has arrived after `secs` */
  const lanes = new WeakMap(), laneOf = (p) => { let l = lanes.get(p); if (!l) lanes.set(p, l = [{ t: -1, a: p.value, b: p.value, k: 0 }]); return l; };
  const heldAt = (l, t) => { let q = l[0]; for (let i = l.length - 1; i >= 0; i--) if (l[i].t <= t) { q = l[i]; break; } return q.k ? q.b + (q.a - q.b) * Math.exp(-(t - q.t) / q.k) : q.b; };
  function push(p, l, v, secs, t) { const a = heldAt(l, t), k = Math.max(0.002, secs / 4); p.setTargetAtTime(v, t, k); while (l.length && l[l.length - 1].t >= t) l.pop(); if (l.length > 6) l.splice(0, l.length - 6); l.push({ t, a, b: v, k }); }
  function cut(p, t) { p.cancelScheduledValues(t); p.setValueAtTime(0, t); lanes.set(p, [{ t: -1, a: 0, b: 0, k: 0 }]); }
  function go(p, v, secs, t) { const l = laneOf(p); p.cancelScheduledValues(t); p.setValueAtTime(heldAt(l, t), t); push(p, l, v, secs, t); }
  /* what moves slowly is worked out once for every 128 samples, not for each of them: a third of the cost, and nobody hears it */
  const slow = (p) => { try { p.automationRate = 'k-rate'; } catch (_) { /* it always is, or the browser has no choice to offer */ } };
  const waves = new WeakMap(); function wave(x, a) { let m = waves.get(x); if (!m) waves.set(x, m = new Map()); const k = a.join(); let w = m.get(k); if (!w) { const im = new Float32Array(a.length + 1); im.set(a, 1); w = x.createPeriodicWave(new Float32Array(a.length + 1), im, { disableNormalization: true }); m.set(k, w); } return w; }

  /* What goes round in a circle of delays comes back a block of 128 samples late in most browsers, and in time in others; and a tube that is so much too long stands about a fourth too low. So the first house measures it:
     one tick in a small circle, and when it is heard again. (The rooms are circles too, but there it only sets the walls half a metre back) */
  let late = -1; function* circle() {
    try {
      const x = new OAC(1, 1024, 48000), q = x.createBufferSource(), b = x.createBuffer(1, 1, 48000), d = x.createDelay(1), g = x.createGain(); b.getChannelData(0)[0] = 1; q.buffer = b; d.delayTime.value = 256 / 48000; g.gain.value = 0.5; q.connect(d); d.connect(g); g.connect(d); d.connect(x.destination); q.start(0);
      const l = (yield x.startRendering()).getChannelData(0); let i = 512; while (i < 1024 && Math.abs(l[i]) < 0.1) i++; late = i % 512;
    } catch (_) { late = 0; }
  }

  /* ---------- the bench ---------- */
  /* Where a screen, an event or a bake is built. What is made on it is stopped and unplugged with it; times are the context's, in seconds.
       s.x the context, s.out where everything goes, s.t0 when it begins, s.now, s.o what it was asked with (a chamber), s.S the page's state */
  class Bench {
    constructor(h, x, to, o) {
      Object.assign(this, { h, x, o: o || {}, r: h.r, S: h.S, sr: x.sampleRate, nodes: [], plays: new Set(), tasks: [], asked: [], nights: [], looks: [], hands: [], doors: [], keys: [], ways: {}, taps: [], over: false, until: 0, k: 1, lvl: 1, me: null, t0: x.currentTime + (h.baking ? 0 : 0.04) });
      this.last = this.t0; this.out = this.gain(1, to);
    }
    get now() { return this.x.currentTime; } get dark() { return this.h.dark; } get always() { return this.h.base && this.h.base.me; }   /* always: what the world's own `always` gave back */
    /* chance */
    rnd(a, b) { return a + (b - a) * this.r(); } pick(l) { return l[Math.floor(this.r() * l.length)]; } chance(p) { return this.r() < p; }
    /* nodes. They are the browser's own: a.connect(b).connect(s.out). q of low and high is in dB (-3 has no bump), of band and peak a width */
    own(n) { this.nodes.push(n); return n; }
    gain(v, to) { const n = this.own(this.x.createGain()); n.gain.value = v === undefined ? 1 : v; if (to) n.connect(to); return n; }
    filter(type, f, q, d) { const n = this.own(this.x.createBiquadFilter()); n.type = type; n.frequency.value = f; if (q !== undefined) n.Q.value = q; if (d !== undefined) n.gain.value = d; return n; }
    low(f, q) { return this.filter('lowpass', f, q === undefined ? -3 : q); } high(f, q) { return this.filter('highpass', f, q === undefined ? -3 : q); } band(f, q) { return this.filter('bandpass', f, q === undefined ? 1 : q); }
    peak(f, q, d) { return this.filter('peaking', f, q, d); } notch(f, q) { return this.filter('notch', f, q); } shelf(f, d) { return this.filter(f < 600 ? 'lowshelf' : 'highshelf', f, undefined, d); }
    pan(v) { if (!this.x.createStereoPanner) return this.gain(1); const n = this.own(this.x.createStereoPanner()); n.pan.value = v || 0; return n; }
    delay(t, max) { const n = this.own(this.x.createDelay(max || Math.max(0.01, t * 1.5))); n.delayTime.value = t; return n; }
    /* a sine, 'triangle'..., or a list: the strengths of its partials 1 2 3... All that begin together keep their phases (at: when) */
    osc(f, kind, at) { const n = this.own(this.x.createOscillator()); if (Array.isArray(kind)) n.setPeriodicWave(wave(this.x, kind)); else if (kind) n.type = kind; n.frequency.value = f; n.start(at === undefined ? this.t0 : at); this.plays.add(n); return n; }
    /* 'white' 'pink' 'brown', at an rms of .1; wide: two of them, left and right */
    noise(kind, wide) {
      if (wide) { const m = this.own(this.x.createChannelMerger(2)); this.noise(kind).connect(m, 0, 0); this.noise(kind).connect(m, 0, 1); return m; }
      const n = this.own(this.x.createBufferSource()); n.buffer = stock[kind || 'pink']; n.loop = true; n.start(this.t0, this.r() * 5.9); this.plays.add(n); return n;
    }
    /* a baked buffer that goes round and round (it begins somewhere in it, when it is there); rate, or f as in shot */
    loop(name, o) {
      o = o || {}; const n = this.own(this.x.createBufferSource()); n.loop = true;
      this.asks(name, o, (q) => { if (this.over) return; n.buffer = q.buf; n.playbackRate.value = (o.rate || 1) * (o.f && q.f ? o.f / q.f : 1); n.start(Math.max(this.t0, this.now), o.from === undefined ? this.r() * q.buf.duration * 0.98 : o.from); this.plays.add(n); }); return n;
    }
    /* a curve that bends what goes through it: (x) => y, for x from -1 to 1 */
    shape(f, over) { const n = this.own(this.x.createWaveShaper()), c = new Float32Array(1025); for (let i = 0; i < 1025; i++) c[i] = f(i / 512 - 1); n.curve = c; if (over) n.oversample = over; return n; }
    /* the body something is heard through: a baked impulse, short (a third of a second is already dear) */
    body(name) { const n = this.own(this.x.createConvolver()); this.asks(name, {}, (q) => { if (!this.over) n.buffer = q.buf; }); return n; }
    /* a node of another bench (w's, for all screens), taken in here and given back when this one is cleared away */
    tap(node, v) { const g = this.gain(v); node.connect(g); this.taps.push([node, g]); return g; }

    /* moves. to: from what it is now to v, in secs, from `at` on (it lets go of what was planned after that); then: one more after it; env: straight lines,
       [seconds, value, seconds, value...] from `at` */
    to(p, v, secs, at) { go(p, v, secs === undefined ? 0.05 : secs, Math.max(at || 0, this.now)); return this; }
    then(p, v, secs, at) { push(p, laneOf(p), v, secs, Math.max(at, this.now)); this.last = Math.max(this.last, at + secs); return this; }
    env(p, at, l) { at = Math.max(at, this.now); p.setValueAtTime(l[1], at + l[0]); for (let i = 2; i < l.length; i += 2) p.linearRampToValueAtTime(l[i + 1], at + l[i]); this.last = Math.max(this.last, at + l[l.length - 2]); return this; }
    /* what never sits still. sway: a random walk of +-depth round the value of a parameter, that takes about 1/hertz to come back; walk: such a walk by itself, from -1 to 1, for several things
       that are moved by the same wind: lean(walk, param, depth). wave: a plain one. None of it costs the page anything; what they give back is how deep they go */
    walk(hertz) { const n = this.own(this.x.createBufferSource()); n.buffer = stock.walk; n.loop = true; n.playbackRate.value = hertz * 2 * STEP / 8000; n.start(this.t0, this.r() * PLACES * STEP / 8000); this.plays.add(n); return n; }
    lean(n, p, depth) { const g = this.gain(depth); n.connect(g); g.connect(p); slow(p); return g.gain; }
    sway(p, depth, hertz) { return this.lean(this.walk(hertz), p, depth); }
    wave(p, depth, hertz, kind) { const g = this.gain(depth), n = this.osc(hertz, kind); n.connect(g); g.connect(p); if (hertz < 12) slow(p); return g.gain; }

    /* one sound out of memory. at: when; gain; rate, or f: the pitch it is brought to (of a set the nearest is taken); pan; from, dur: a part of it, in its own seconds; att, rel: its ends;
       low: how much air is in between (a lowpass, in hertz); to: where it goes, send: ['hall', .3]. Returns when it will be over; nothing happens while it is not made yet */
    shot(name, o) {
      o = o || {}; const q = this.h.take(name, o); if (!q) return 0;
      const x = this.x, t = Math.max(o.at || 0, x.currentTime + 0.004), k = (o.rate || 1) * (o.f && q.f ? o.f / q.f : 1), from = o.from || 0, len = Math.min(o.dur || 1e9, (q.buf.duration - from) / k), n = x.createBufferSource(), g = x.createGain(), v = o.gain === undefined ? 1 : o.gain, l = [n];
      n.buffer = q.buf; n.playbackRate.value = k; if (o.low) { const f = x.createBiquadFilter(); f.frequency.value = o.low; f.Q.value = -3; l.push(f); } l.push(g);
      if (o.pan && x.createStereoPanner) { const p = x.createStereoPanner(); p.pan.value = clamp(o.pan, -1, 1); l.push(p); } for (let i = 1; i < l.length; i++) l[i - 1].connect(l[i]); const z = l[l.length - 1]; z.connect(o.to || this.out); if (o.send) this.send(z, o.send[0], o.send[1], l, t + len);
      /* a gain stands at 1 until it is told otherwise, and one sample of that would be a click */
      const p = g.gain; p.value = o.att ? 0 : v; if (o.att) { p.setValueAtTime(0, t); p.linearRampToValueAtTime(v, t + Math.min(o.att, len)); } else p.setValueAtTime(v, t); const rel = o.rel || (o.dur ? 0.02 : 0); if (rel) { const u = Math.max(t + (o.att || 0), t + len - rel); p.setValueAtTime(v, u); p.linearRampToValueAtTime(0, Math.max(u + 0.002, t + len)); }
      n.onended = () => { l.forEach((e) => e.disconnect()); this.plays.delete(n); }; n.start(t, from); n.stop(t + len + 0.01); this.plays.add(n); this.last = Math.max(this.last, t + len); return t + len;
    }
    /* a cloud of grains out of one buffer: one about every `every` seconds, each `dur` long with soft ends, read where a finger stands that goes through it in `through` seconds
       (0: it stands still), `loose` seconds to either side; gain, pan, rate may be functions of the time. For more than a few a second, scatter them into a bake */
    cloud(name, o) {
      o = { every: 0.5, dur: 0.6, through: 0, loose: 0.1, from: 0, ...o }; const t0 = this.now, say = (v, t) => (typeof v === 'function' ? v(t) : v);
      return this.every(o.every, (t) => { const q = this.h.take(name, {}); if (!q) return; const D = q.buf.duration - o.dur * 1.1, p = o.through ? ((o.from + (t - t0) / o.through) % 1) * D : o.from * D; this.shot(name, { at: t, from: clamp(p + this.rnd(-o.loose, o.loose), 0, Math.max(0, D)), dur: o.dur, att: o.dur * 0.45, rel: o.dur * 0.45, gain: say(o.gain, t), pan: say(o.pan, t), rate: say(o.rate, t), to: o.to, send: o.send, low: o.low }); }, { even: 0.4 });
    }

    /* what happens now and then: fn(t, i) is called more than a third of a second before t, about every `mean` seconds (a number or a function), by chance; even: 0..1 for what is
       more regular than that; first: seconds until the first. It may return how long it is to the next one (Infinity: never again) */
    every(mean, fn, o) { o = o || {}; const q = { mean, fn, o, n: 0, stop() { q.next = Infinity; } }; q.next = Math.max(this.t0, this.now) + (o.first === undefined ? this.gap(q) * this.r() : o.first); this.tasks.push(q); return q; }
    gap(q) { const m = typeof q.mean === 'function' ? q.mean() : q.mean, e = q.o.even; return e === undefined ? m * (0.25 - 0.8 * Math.log(1 - 0.98 * this.r())) : m * (1 + e * (2 * this.r() - 1)); }
    after(secs, fn) { return this.every(0, (t) => { fn(t); return Infinity; }, { first: secs }); }
    plan(now, far) {
      const max = this.h.baking ? 1e6 : 200; for (const q of this.tasks) for (let i = 0; q.next < far && i < max; i++) { const t = Math.max(q.next, now + 0.01); q.next = t + Math.max(0.004, this.gap(q)); const v = safe(q.fn, t, q.n++); if (typeof v === 'number') q.next = t + Math.max(0.004, v); }
      if (this.tasks.some((q) => q.next === Infinity)) this.tasks = this.tasks.filter((q) => q.next < Infinity);
    }
    /* Reads a score (K.line, K.score) aloud, for ever: play(note, t, secs) is called for each note, note.n its number, note.voice, note.w, secs how long it lasts.
         beat    seconds, or a function: as slow as you like
         mark    { i }: where one is in it. Keep it outside the screen, and the piece goes on when the screen changes
         drop    the chance that a note is not heard          loose   how late one may come, in beats
         again   the chance that a place is read twice        skip    the chance that the reading jumps: over a few places, or back
         wrong   the chance that a note is misread; mis(n, r) says as what (its neighbour, if left out)
         rest    beats of silence before it begins again      end()   called there */
    read(sc, o) {
      const G = []; for (const n of sc.notes) { const g = G[G.length - 1]; if (g && Math.abs(g.at - n.at) < 1e-6) g.l.push(n); else G.push({ at: n.at, l: [n] }); } G.forEach((g, i) => { g.wait = (i + 1 < G.length ? G[i + 1].at : sc.beats + (o.rest || 0)) - g.at; });
      const m = o.mark || { i: 0 }, odds = (p) => p && this.r() < p; if (!G.length) return null; m.i = (m.i || 0) % G.length;
      return this.every(0, (t) => {
        const g = G[m.i], b = typeof o.beat === 'function' ? o.beat(m.i) : o.beat;
        for (const q of g.l) { if (odds(o.drop)) continue; const n = odds(o.wrong) ? (o.mis ? o.mis(q.n, this.r) : q.n + this.pick([-1, 1, -2, 2])) : q.n; o.play({ ...q, n }, t + (o.loose ? this.r() * o.loose * b : 0), q.dur * b); }
        if (!odds(o.again)) m.i += odds(o.skip) ? this.pick([2, 3, -1, -2]) : 1; if (m.i >= G.length) { m.i = 0; if (o.end) o.end(); } if (m.i < 0) m.i = 0; return g.wait * b;
      }, { first: o.first === undefined ? 0.5 : o.first });
    }

    /* the page. night: fn(k, secs) now and whenever the eye turns, k 1 by night; watch: fn(S) a few times a second at most, for what the page does slowly; pointer: fn({ x, y, v }, t), v how
       fast it goes (about 1 is quick), a few times a second while it moves and once with v 0 when it rests. reach: fn(i, was) in the very frame in which another door is reached for: its place
       in the ring, or -1. typed: fn(what, n) when a letter lands or is taken back: 'passage' is the one that writes itself on home, 'line' is whoever writes; n how many stand there now */
    night(fn) { this.nights.push(fn); safe(fn, this.dark ? 1 : 0, 0); return this; }
    watch(fn, secs) { this.looks.push({ fn, gap: secs || 0.4, next: 0 }); return this; }
    pointer(fn) { this.hands.push(fn); return this; }
    reach(fn) { this.doors.push(fn); return this; }
    /* the letters are only looked at while somebody listens for them, and never what they are; in a render the tools say when one lands */
    typed(fn) {
      if (this.keys.push(fn) > 1 || !this.h.live) return this; const el = document.getElementById('aph-ptext'), say = (what, n) => { if (this.h.heeds && this.x.state === 'running') for (const f of this.keys) safe(f, what, n); };
      if (el) { let n = el.textContent.length; this.own(new MutationObserver(() => { const m = el.textContent.length; if (m !== n) say('passage', (n = m)); })).observe(el, { childList: true, characterData: true, subtree: true }); }
      const put = (e) => { const v = e.target && e.target.value; if (typeof v === 'string') say('line', v.length); }; document.addEventListener('input', put, true); this.own({ disconnect() { document.removeEventListener('input', put, true); } }); return this;
    }

    /* places. send: also into a room of the world's (its `rooms`), as loud as k; what is sent fades with the bench */
    send(node, name, k, l, till) {
      const to = this.h.hall(name), q = this.h.sleep[name]; let w = this.ways[name]; if (!w) w = this.ways[name] = this.gain(this.k * this.lvl, to); if (q) q.wake(l ? till : this); const g = this.x.createGain(); g.gain.value = k; node.connect(g); g.connect(w); if (l) l.push(g); else this.own(g); return node;
    }
    /* A room made of delays that hear one another, through a mirror that loses nothing (Householder's), and thickened by a short burst of noise. A long impulse would sound no better, and costs
       five times as much and a frame of the page's when it is put in. Returns where to send to.
         size  how far its walls are, in metres     t     seconds until it is silent       tone   what its walls still give back, in hertz
         pre   seconds before it answers            near  how much of its first answer     low    what is too low for it          gain */
    room(o, to) {
      o = { size: 14, t: 2.2, tone: 2600, low: 90, pre: 0, near: 0.4, gain: 1, lines: 4, ...o }; const x = this.x, N = o.lines, base = o.size / 343 * 1.6, R = [1, 1.2733, 1.5497, 1.8711, 1.1319, 1.4127], inp = this.gain(1), first = this.high(o.low); inp.channelCount = 1; inp.channelCountMode = 'explicit';
      /* the burst is the dearest part of it, and one ear's worth is enough: the delays set the two ears apart */
      const thick = this.own(x.createConvolver()), ln = Math.round(clamp(base * 1.1, 0.012, 0.14) * x.sampleRate), ir = x.createBuffer(1, ln, x.sampleRate), q = rng(hash('room' + o.size)), d0 = ir.getChannelData(0); let e = 0, qs = 0; for (let i = 0; i < ln; i++) { const v = q() < 0.16 ? (q() < 0.5 ? -1 : 1) * Math.exp(-2.6 * i / ln) : 0; d0[i] = v; e += v * v; } for (let i = 0; i < ln; i++) d0[i] /= Math.sqrt(e);
      thick.normalize = false; thick.buffer = ir; let from = inp.connect(first); if (o.pre) from = from.connect(this.delay(o.pre)); from.connect(thick);
      const join = this.own(x.createChannelMerger(2)), sum = this.gain(-2 / N), wet = this.gain(1);
      const L = Array.from({ length: N }, (_, i) => { const T = Math.max(0.004, base * R[i]), g = Math.pow(10, -3 * T / o.t), d = this.delay(T), l = this.low(o.tone, -6), k = this.gain(g); qs += g * g / N; thick.connect(d); d.connect(l); l.connect(k); k.connect(d); k.connect(sum); k.connect(join, 0, i % 2); return d; }); L.forEach((d) => sum.connect(d));
      wet.gain.value = o.gain * Math.sqrt((1 - qs) / qs) * Math.sqrt(2 / N) * 1.4; join.connect(wet); wet.connect(to || this.out); if (o.near) { const e = this.gain(o.near * o.gain), m = this.own(x.createChannelMerger(2)); thick.connect(e); e.connect(m, 0, 0); e.connect(this.delay(0.0113)).connect(m, 0, 1); m.connect(to || this.out); } return inp;
    }
    /* A column of air: a delay that hears itself. f: its lowest note; shut: closed at one end (only the odd partials answer); t: seconds it rings; tone: how far up it answers */
    tube(o, to) {
      o = { f: 60, shut: false, t: 1, tone: 900, gain: 1, ...o }; const T = (o.shut ? 0.5 : 1) / o.f, g = Math.pow(10, -3 * T / o.t), inp = this.gain(1), d = this.delay(Math.max(0, Math.max(0.003, T - 1 / (Math.PI * o.tone)) - Math.max(0, late) / this.sr)), l = this.low(o.tone, -6), k = this.gain(o.shut ? -g : g), out = this.gain(o.gain * Math.sqrt(1 - g * g), to || this.out);
      inp.connect(d); d.connect(l); l.connect(k); k.connect(d); l.connect(out); return inp;
    }

    /* a baked buffer: s.get('name') -> a promise of it. A screen that is a generator can wait: const b = yield s.get('name') */
    get(name) { const c = this.h.ask(name); this.asked.push(c.done); return c.done.then(() => c.list[0] && c.list[0].buf); }
    asks(name, o, f) { const q = this.h.take(name, o); if (q) f(q); else { const c = this.h.ask(name); if (!c) return; this.asked.push(c.done); c.done.then(() => { const z = this.h.take(name, o); if (z) f(z); }); } }
    level(v) { this.lvl = v; if (this.k) this.fade(this.k, 0.5); return this; }
    fade(v, secs, at) { this.k = v; const t = Math.max(at || 0, this.now); go(this.out.gain, v * this.lvl, secs, t); for (const k in this.ways) go(this.ways[k].gain, v * this.lvl, secs, t); }
    end() {
      if (this.over) return; this.over = true; for (const n of this.plays) { n.onended = null; try { n.stop(); } catch (_) { /* it never began */ } n.disconnect(); } for (const [a, b] of this.taps) try { a.disconnect(b); } catch (_) { /* it went first */ }
      for (const k in this.ways) if (this.h.sleep[k]) this.h.sleep[k].leave(this); for (const n of this.nodes) n.disconnect(); this.nodes = []; this.plays.clear(); this.tasks = []; this.nights = this.looks = this.hands = this.doors = this.keys = this.taps = [];
    }
  }

  /* ================================================== the house ================================================== */

  /* one world's sound on one context */
  const AHEAD = 1.2, MOST = 24 * 1048576 /* bytes a world may bake: a telephone has to hold them */, run = (gen, o) => V.work(sliced(gen), o);
  /* never more than three milliseconds of a frame, and half of that while something is moving */
  function* sliced(gen) {
    let t = performance.now(), v, err, bad = false;
    try {
      for (;;) {
        const r = bad ? gen.throw(err) : gen.next(v); v = undefined; bad = false; if (r.done) return r.value;
        if (r.value !== undefined && r.value !== null) { try { v = yield r.value; } catch (e) { bad = true; err = e; } t = performance.now(); } else if (performance.now() - t > (V.moving || V.turning ? 1.4 : 2.6)) { yield 0; t = performance.now(); } else yield;
      }
    } finally { gen.return(); }
  }
  class House {
    constructor(id, def, x, o) {
      Object.assign(this, { id, def, x, r: o.r || Math.random, S: o.S || S, live: !o.S, heeds: false, dark: !!o.dark, run: o.run || run, bufs: o.bufs || new Map(), benches: new Set(), halls: {}, sleep: {}, fired: {}, first: [], oven: null, stocked() {}, cur: null, next: null, job: null, baker: null, heard: { rms: 0, peak: 0 }, heardAt: -1e9, wave: new Float32Array(512), over: false });
      /* everything goes through this: what is too low to be anything but heat, a hand on what is suddenly loud, a little less air at the top, and a lid (-16 dBFS) that is hardly ever reached.
         The hand's own make-up gain is taken out again: what is put in at -30 dBFS comes out at -30 */
      const g = (v) => { const n = x.createGain(); n.gain.value = v; return n; }, f = (t, h, d) => { const n = x.createBiquadFilter(); n.type = t; n.frequency.value = h; if (d) n.gain.value = d; return n; };
      const c = x.createDynamicsCompressor(); c.threshold.value = -24; c.knee.value = 8; c.ratio.value = 4; c.attack.value = 0.006; c.release.value = 0.25;
      const lid = x.createWaveShaper(), cv = new Float32Array(1025), a = 0.1, b = 0.16, up = K.db((def.top || -16) + 16) /* a world with a higher lid goes through all this smaller, and comes out of the curve as large as it was */; for (let i = 0; i < 1025; i++) { const v = i / 512 - 1, m = Math.abs(v); cv[i] = Math.sign(v) * (m < a ? m : a + (b - a) * Math.tanh((m - a) / (b - a))) * up; } lid.curve = cv;
      /* always two ears wide: the panner after it takes three decibels from what is mono, so everything would jump whenever something panned came or went */
      this.mix = g((def.level || 1) / up); this.mix.channelCount = 2; this.mix.channelCountMode = 'explicit'; this.lean = x.createStereoPanner ? x.createStereoPanner() : g(1); this.gate = g(0); this.ducks = g(1); this.an = x.createAnalyser(); this.an.fftSize = 512;
      this.chain = [this.mix, this.lean, f('highpass', 24), c, g(MAKEUP), f('highshelf', 4800, -7), lid, this.gate, this.ducks]; this.chain.reduce((p, q) => (p.connect(q), q)); plug.call(this.ducks, x.destination); this.ducks.connect(this.an);
    }
    /* what is baked: take gives it if it is there, ask has it made before the others. c.out: the thread is at it, and not the page */
    slot(name) { let c = this.bufs.get(name); if (!c) { const rec = (this.def.bakes || {})[name]; if (!rec) { safe(() => { throw new Error('sound: ' + this.id + ' bakes no ' + name); }); return null; } c = { list: [], recs: [].concat(rec), full: false, out: false, last: null }; c.done = new Promise((ok) => { c.ok = ok; }); this.bufs.set(name, c); } return c; }
    ask(name) { const c = this.slot(name); if (!c) return { done: Promise.resolve(), list: [] }; if (!c.full && !this.first.includes(name)) { this.first.push(name); if (c.out && this.oven) this.oven.first(name); else if (this.baker) this.baker.o.calm = false; } return c; }
    take(name, o) {
      if (typeof name !== 'string') return name && { buf: name, f: 0 }; const c = this.bufs.get(name); if (!c || !c.list.length) { this.ask(name); return null; } const l = c.list; if (l.length < 2) return l[0];
      if (o.f && l[0].f) return l.reduce((a, b) => (Math.abs(Math.log(b.f / o.f)) < Math.abs(Math.log(a.f / o.f)) ? b : a)); let q; do q = l[Math.floor(this.r() * l.length)]; while (q === c.last); return (c.last = q);
    }
    weight() { let n = 0; for (const c of this.bufs.values()) for (const q of c.list) n += q.buf.length * q.buf.numberOfChannels * 4; return n; }
    full(c, name) { c.full = true; c.out = false; if (this.weight() > MOST) { safe(() => { throw new Error('sound: ' + this.id + ' has baked more than 24 MB: ' + name + ' is left out, and what comes after it'); }); c.list = []; } c.ok(); }
    /* the thread is lit for all it can make; what is left is baked here, by a job that ends when there is nothing more to do and is begun again when there is */
    bake(alone) {
      const l = this.def.bakes || {}, names = Object.keys(l).filter((n) => !this.slot(n).full && drawn(l, n)); if (alone || (stock.walk && !names.length)) return this.knead(); names.forEach((n) => { this.slot(n).out = true; }); let left = names.length;
      this.oven = light(this.id, this.def.text, names, (n, q) => {
        if (n === '') { this.stocked(); return; } const c = this.slot(n); if (this.over || !c.out) return; if (q) { c.list = q; this.full(c, n); } else c.out = false; if (!--left && this.oven) this.oven.end(); if (!q) this.knead();
      }); if (!this.oven) { names.forEach((n) => { this.slot(n).out = false; }); this.stocked(); } this.knead();
    }
    knead() { if (this.baker && this.baker.on) { if (this.first.length) this.baker.o.calm = false; return; } const j = this.baker = this.run(this.baking(), { calm: !this.first.length }); j.on = true; const end = () => { j.on = false; }; j.done.then(end, end); }
    *baking() {
      yield; const all = Object.keys(this.def.bakes || {}), get = (n) => this.take(n, {}), mine = (n) => { const c = this.slot(n); return c && !c.full && !c.out; };
      for (;;) {
        this.first = this.first.filter((n) => { const c = this.slot(n); return c && !c.full; }); const asked = this.first.find(mine), name = asked || all.find(mine); if (!name) return; if (this.baker) this.baker.o.calm = !asked;
        const c = this.slot(name), need = [].concat(...c.recs.map((q) => q.needs || [])).filter((n) => !(this.bufs.get(n) || {}).full); if (need.length) { for (const n of need) if (this.slot(n).out) yield this.ask(n).done; else this.first.unshift(n); continue; }
        for (let i = c.list.length; i < c.recs.length; i++) try { c.list.push(yield* made(c.recs[i], hash(this.id + name + i), get)); } catch (err) { safe(() => { throw err; }); c.recs.splice(i--, 1); } this.full(c, name); yield 0;
      }
    }
    *open(place, secs, alone) {
      if (late < 0) yield* circle(); if (!stock.walk) { const there = new Promise((ok) => { this.stocked = ok; }); this.bake(alone); if (!alone) yield there; yield* stocking(); } else this.bake(alone); if (this.over) return;
      this.base = new Bench(this, this.x, this.mix); this.benches.add(this.base); if (this.def.always) this.base.me = safe(() => this.def.always(this.base));
      for (const n in this.def.rooms) { yield 0; this.hall(n); }   /* put up beforehand, each in a frame of its own: they cost the page two milliseconds, and nothing at all while they sleep */
      yield 0; const p = place(); this.go(p.name, p.o, secs);
    }
    /* A room of the world's. A loop of delays never ends for the browser, which would work it out for ever; so it is unplugged when nothing has been said in it for longer than it rings, and plugged in again for the next thing.
       wake(till): something sounds in it until then, or for as long as a bench stands */
    hall(name) {
      if (this.halls[name]) return this.halls[name]; const o = { t: 2.2, ...(this.def.rooms || {})[name] }, x = this.x, out = this.base.gain(1), of = new Set(), tail = o.t * 1.3 + 0.3; let on = false, end = 0;
      this.sleep[name] = { wake: (till) => { if (typeof till === 'number') end = Math.max(end, till + tail); else of.add(till); if (!on) { on = true; out.connect(this.mix); } }, leave(b) { if (of.delete(b)) end = Math.max(end, x.currentTime + tail); }, tick(now) { if (on && !of.size && now > end) { on = false; out.disconnect(); } } };
      return (this.halls[name] = this.base.room(o, out));
    }

    /* to a screen: it is built, what it asked for is waited for (not for ever), and then the last one gives way to it */
    find(name) { const l = this.def.scenes; let f = l[name === 'experimental' ? 'descent' : name]; for (let i = 0; typeof f === 'string' && i < 4; i++) f = l[f]; return f || l.home; }
    go(name, o, secs) {
      const f = this.find(name), c = this.cur; o = { ...o, name }; if (typeof o.chamber === 'string') o.chamber = isNaN(o.chamber) ? Math.max(0, O.chambers.indexOf(o.chamber)) : +o.chamber;
      if (this.next) { this.next.end(); this.next = null; if (this.job) this.job.stop(); } if (c && c.f === f && c.o.name === name) { if (c.me && c.me.go) { c.o = o; safe(() => c.me.go(o, secs)); return; } if (c.o.chamber === o.chamber) return; }
      const b = this.next = new Bench(this, this.x, this.mix, o); b.f = f; b.k = 0; b.out.gain.value = 0; this.job = this.run(this.entering(b, f, o, secs), { now: true });
    }
    *entering(b, f, o, secs) {
      try { let me = f.call(this.def.scenes, b, o); if (me && me.next) me = yield* me; b.me = me || {}; } catch (err) { safe(() => { throw err; }); b.me = b.me || {}; }
      yield; if (b.asked.length) yield Promise.race([Promise.all(b.asked), new Promise((ok) => setTimeout(ok, 3000))]); if (b.over || this.over) return;
      const now = this.x.currentTime, was = this.cur, cut = was && this.def.cut, off = now + 0.04; this.next = null; this.cur = b; this.benches.add(b); if (cut) b.fade(1, 0.012, off + lerp(cut[0], cut[1], this.r())); else b.fade(1, was ? secs * 0.9 : 0.05); if (!was && this.ready) this.ready();
      for (const q of this.benches) if (q.f && q !== b && !(q.until && q.until < now + 0.6)) { const s = cut ? 0.02 : q === was ? secs : 0.5; q.fade(0, s, off); q.until = now + 0.1 + s * 1.7; } if (was && this.def.events) this.fire('passage');
    }
    /* what happens on the page. The same thing twice in a third of a second is one thing, and there are never more than three of a kind at once */
    fire(kind, k) {
      const l = this.def.events || {}, f = l[kind] || (kind === 'arrive' || kind === 'shift' || kind === 'passage' ? null : l.swell); if (!f || !this.cur) return; const now = this.x.currentTime, on = this.fired[kind] = (this.fired[kind] || []).filter((b) => !b.over); if (on.length > 2 || (on.length && now - on[on.length - 1].t0 < 0.33)) return;
      const e = new Bench(this, this.x, this.mix, { kind }), v = safe(() => f.call(l, e, this.cur.me, k)); on.push(e); e.plan(now, now + AHEAD); e.until = Math.max(e.last, typeof v === 'number' ? e.t0 + v : 0) + 0.3; this.benches.add(e);
    }
    eye(dark, secs) { this.dark = dark; for (const b of [...this.benches].concat(this.next || [])) for (const f of b.nights) safe(f, dark ? 1 : 0, secs); }
    hand(p) { const t = this.x.currentTime; if (this.lean.pan) go(this.lean.pan, (p.x - 0.5) * 0.24, 0.9, t); for (const b of this.benches) for (const f of b.hands) safe(f, p, t); }
    /* what is said at once, to whoever listens for it: who is 'doors' or 'keys' */
    tell(who, a, b) { for (const q of this.benches) for (const f of q[who]) safe(f, a, b); }
    /* a few times a second: what is due soon is planned, what is over is cleared away */
    tick() {
      const now = this.x.currentTime; for (const b of this.benches) {
        b.plan(now, now + AHEAD); for (const q of b.looks) if (now >= q.next) { q.next = now + q.gap; safe(q.fn, this.S); }
        if (b.until && !b.f && b.last + 0.3 > b.until) b.until = b.last + 0.3; if (b.until && now > b.until) { b.end(); this.benches.delete(b); }
      } for (const k in this.sleep) this.sleep[k].tick(now);
    }
    level() { const n = performance.now(); if (n - this.heardAt < 40) return this.heard; this.heardAt = n; const d = this.wave; this.an.getFloatTimeDomainData(d); let s = 0, p = 0; for (let i = 0; i < d.length; i++) { const v = d[i]; s += v * v; if (v > p) p = v; else if (-v > p) p = -v; } return (this.heard = { rms: Math.sqrt(s / d.length), peak: p }); }
    rest() { if (this.job) this.job.stop(); if (this.baker) this.baker.stop(); if (this.oven) this.oven.end(); }
    end() { if (this.over) return; this.over = true; this.rest(); if (this.next) this.next.end(); for (const b of this.benches) b.end(); this.benches.clear(); this.chain.forEach((n) => n.disconnect()); this.an.disconnect(); this.halls = this.sleep = {}; }
  }

  /* ================================================== the door ================================================== */

  /* The site's engine gives nobody its last node, so that is noted when it is plugged in (the only thing here that stands in anybody's way, and it only looks):
     silenced it would still be worked out, sample by sample, and it takes more than a whole world does */
  const plug = window.AudioNode ? AudioNode.prototype.connect : null, outs = new WeakMap(), MAKEUP = 0.4737;
  if (plug) AudioNode.prototype.connect = function (to) { const c = this.context, o = outs.get(c); if (!o && to === c.destination && this.gain) { outs.set(c, { n: this, to: [to], on: true }); setTimeout(look, 0); } else if (o && o.n === this && o.on) o.to.push(to); return plug.apply(this, arguments); };
  const engine = (on) => { const o = outs.get(O.context); if (!o || o.on === on) return; o.on = on; if (on) o.to.forEach((t) => plug.call(o.n, t)); else o.n.disconnect(); };

  const was = { start: O.start, scene: O.scene, event: O.event, duck: O.duck, mute: O.mute, level: O.level }, HUSH = 1.2, PAGE = 2.4, SCREEN = 3.6;
  /* where the page is, what it has asked for, and the house that stands, if one does. bufs: what the world that is on has baked, kept while it is on (a context may be made again) */
  const kept = {};   /* what a world has asked to find again (K.keep) */
  let place = { name: 'home', o: {} }, duck = 1, fade = PAGE, id = 'fog', house = null, old = null, dawn = null, bufs = null, timer = 0, ctx = null, open = 0, quiet = 0, lvl = '';
  const mine = () => id !== 'fog' && V.defs[id] && V.defs[id].sound, runs = () => !!ctx && ctx.state === 'running';
  /* the site's engine is put away once it is silent, on its stillest voice (it plans nothing then), and taken out again as it was */
  function away(ms) { clearTimeout(quiet); was.duck(0, Math.max(1, ms)); quiet = setTimeout(() => { if (mine()) { was.scene('music', { transition: 0 }); engine(false); } }, ms + 400); }
  function back(ms) { clearTimeout(quiet); engine(true); was.scene(place.name, { ...place.o, transition: 0 }); was.duck(duck, ms); }
  const gate = (h, v, secs) => { h.heeds = v > 0; go(h.gate.gain, v, secs, h.x.currentTime); };
  function leave(h, secs) { if (old && old !== h) old.end(); gate(h, 0, secs); h.rest(); old = h; setTimeout(() => { h.end(); if (old === h) old = null; }, secs * 1500 + 200); }
  const rests = () => { clearTimeout(timer); timer = 0; };
  /* everything that may have changed comes here (the world, the ear, the page, the state of the context, the context itself), and here it is seen what is to be done about it */
  function look() {
    const c = O.context; if (c !== ctx) { if (ctx) ctx.removeEventListener('statechange', look); ctx = c; if (c) c.addEventListener('statechange', look); for (const h of [house, old]) if (h) h.end(); if (dawn) dawn.stop(); house = old = dawn = null; open = 0; if (c && mine()) away(0); }
    const m = mine(); if (house && (!m || house.id !== id)) { leave(house, PAGE); house = null; open = 0; } if (!m) { bufs = null; return rests(); }
    /* a context that was stopped in the middle of a sound begins again from silence */
    if (!runs()) { if (house && open) { open = 0; cut(house.gate.gain, ctx.currentTime); } return rests(); }
    const want = !O.muted && !document.hidden ? 1 : 0; if (dawn && (!want || dawn.id !== id)) { dawn.stop(); dawn = null; }
    if (want && !house) { if (!dawn) { dawn = run(rise(m), { now: true }); if (dawn) dawn.id = id; }
    } else if (house && house.cur && want !== open) { open = want; gate(house, want, want ? fade : O.muted ? HUSH : 1.6); if (want) fade = PAGE; }
    if (!timer) timer = setTimeout(beat, 60);
  }
  /* a world's sound is read, and in the next frame its house is built */
  function* rise(m) {
    const w = id, def = safe(() => ({ ...m({ ...K, keep: (v) => kept[w] || (kept[w] = v) }), text: String(m) })); if (!def) return; yield 0; dawn = null; if (house || !mine()) return; if (!bufs || bufs.id !== id) { bufs = new Map(); bufs.id = id; } const h = house = new House(id, def, ctx, { dark: V.isDark(), bufs }); h.ducks.gain.value = duck; yield 0;
    h.ready = () => { if (house !== h) return; away(PAGE * 1000); if (h.def.cut && fade === PAGE) fade = 0.02; look(); if (open) h.fire('arrive'); }; if (house === h) h.job = h.run(h.open(() => place, SCREEN), { now: true });
  }
  function beat() {
    timer = 0; if (!house || !runs() || O.context !== ctx) return look(); timer = setTimeout(beat, 280); safe(() => house.tick()); if (old && !old.over) safe(() => old.tick());
    const d = V.isDark(); if (d !== house.dark && !V.turning) house.eye(d, 2.4);
    /* the ear breathes with what is heard; the site's engine only does that for itself */
    const v = (O.muted || document.hidden ? 0 : Math.round(clamp(house.level().rms * 18) * 20) / 20).toFixed(2); if (v !== lvl) { lvl = v; document.querySelectorAll('.aph-ear').forEach((e) => e.style.setProperty('--aph-lvl', v)); }
  }
  O.start = function (o) { o = o || {}; if (o.scene) place = { name: o.scene, o }; if (o.fade && mine()) fade = o.fade / 1000; if (mine()) { was.duck(0, 50); was.start({ ...o, scene: 'music', chamber: undefined }); } else was.start(o); look(); return O; };
  O.mute = function (m) { was.mute(m); if (!O.muted) fade = HUSH; look(); return O; };
  O.scene = function (name, o) { place = { name: name || 'home', o: o || {} }; if (!mine()) return was.scene(name, o); if (house && house.base) house.go(place.name, place.o, Math.max(0.05, (place.o.transition === undefined ? SCREEN * 1000 : place.o.transition) / 1000)); return O; };
  O.event = function (kind) {
    if (!mine() || (!house && outs.get(ctx) && outs.get(ctx).on)) return was.event(kind); if (!house || !open || !runs()) return O;
    if (kind === 'shift') { if (!V.turning) return O; const d = V.isDark(); house.eye(d, Math.max(1.6, (V.T.nightMs || 2200) / 1000)); house.fire('shift', d ? 1 : 0); } else house.fire(kind); return O;
  };
  O.duck = function (v, ms) { duck = clamp(v === undefined ? 0.2 : v); if (!mine()) return was.duck(v, ms); if (house) go(house.ducks.gain, duck, (ms || 1500) / 1000, house.x.currentTime); return O; };
  O.level = function () { return mine() && house ? (open && runs() ? house.level() : { rms: 0, peak: 0 }) : was.level(); };
  /* the core says in every frame which door is reached for (S.focus, -1: none) */
  let door = -1; O.reach = function (i) { const was = door; if (i === was) return O; door = i; if (house && open && runs()) house.tell('doors', i, was); return O; };
  addEventListener('aph:world', (e) => { const n = e.detail.id; if (n === id) return; const m = mine(); id = n; look(); if (m && !mine()) back(PAGE * 1000); else if (mine() && !runs()) away(0); });
  document.addEventListener('visibilitychange', () => { if (mine()) look(); });
  let hx = 0, hy = 0, ht = 0, rest = 0; addEventListener('pointermove', (e) => {
    if (!house || !open) return; const n = performance.now(), d = n - ht; if (d < 130) return; const w = Math.max(1, innerWidth), h = Math.max(1, innerHeight), p = { x: clamp(e.clientX / w), y: clamp(e.clientY / h), v: d > 600 ? 0.2 : clamp(Math.hypot(e.clientX - hx, e.clientY - hy) / Math.min(w, h) / d * 700, 0, 2) };
    hx = e.clientX; hy = e.clientY; ht = n; clearTimeout(rest); house.hand(p); rest = setTimeout(() => { if (house) house.hand({ ...p, v: 0 }); }, 200);
  }, { passive: true });

  /* ---------- for the tools ---------- */
  /* the same house on a context that plays faster than time: render('hum', 60, { scene, chamber, night, seed, timeline }) -> an AudioBuffer. timeline: [{ at, scene, chamber, transition } | { at, event } | { at, night } | { at, duck, ms } |
     { at, pointer: { x, y, v } } | { at, set: { focus: 2 } } | { at, typed: ['passage', 5] }]; alone: the screen itself is not heard, only what happens on it */
  async function drive(gen) { let v, bad = false, err; for (;;) { const r = bad ? gen.throw(err) : gen.next(v); v = undefined; bad = false; if (r.done) return r.value; if (r.value && typeof r.value.then === 'function') try { v = await r.value; } catch (e) { bad = true; err = e; } } }
  const quick = (gen) => { const j = { o: {}, stop() {} }; j.done = drive(gen); j.done.catch((e) => console.error(e)); return j; };
  async function render(world, secs, o) {
    o = o || {}; const rate = o.rate || 48000, x = new OAC(2, Math.ceil(secs * rate), rate), r = rng(o.seed || 7), T = V.defs[world].sound(K), st = { route: '', night: o.night ? 1 : 0, dark: !!o.night, focus: -1, focusK: 0, gesture: 0, scrollK: 0, chamber: '', ptr: { x: 0, y: 0 }, ...o.set };
    const h = new House(world, T, x, { dark: !!o.night, S: st, run: quick, r }), t0 = performance.now(); gate(h, 1, 0.01); await drive(h.open(() => ({ name: o.scene || 'home', o }), 0.05, true)); await h.baker.done; await h.job.done; if (o.alone) for (const b of [h.cur, h.base]) if (b) { b.lvl = 0; b.fade(1, 0.01); } h.tick(); const spent = performance.now() - t0;
    const tl = (o.timeline || []).slice().sort((a, b) => a.at - b.at), step = Math.round(0.25 * rate / 128) * 128 / rate;
    for (let t = step; t < secs - step; t += step) x.suspend(t).then(async () => {
      while (tl.length && tl[0].at <= t + 1e-6) { const a = tl.shift(); if (a.scene) { h.go(a.scene, a, (a.transition === undefined ? 3600 : a.transition) / 1000); await h.job.done; } if (a.event) h.fire(a.event, a.k === undefined ? (h.dark ? 1 : 0) : a.k); if (a.night !== undefined) { st.dark = !!a.night; st.night = a.night; h.eye(!!a.night, 2.4); h.fire('shift', a.night ? 1 : 0); } if (a.duck !== undefined) go(h.ducks.gain, a.duck, (a.ms || 1500) / 1000, x.currentTime); if (a.pointer) h.hand(a.pointer); if (a.set) { const f = st.focus; Object.assign(st, a.set); if (st.focus !== f) h.tell('doors', st.focus, f); } if (a.typed) h.tell('keys', ...a.typed); }
      h.tick(); x.resume();
    });
    const t1 = performance.now(), b = await x.startRendering(); b.spent = spent; b.took = performance.now() - t1; b.weight = h.weight(); h.end(); return b;
  }
  /* one bake alone, to look at it: a list of buffers (what is drawn by hand needs no browser for this) */
  async function only(world, name) {
    const l = V.defs[world].sound(K).bakes || {}, done = {}; await drive(stocking());
    const make = async (n) => { if (done[n]) return; if (!l[n]) throw new Error(world + ' bakes no ' + n); const recs = [].concat(l[n]); for (const q of recs) for (const k of q.needs || []) await make(k); const o = []; for (let i = 0; i < recs.length; i++) o.push(await drive(made(recs[i], hash(world + n + i), (k) => done[k][0]))); done[n] = o; };
    await make(name); return done[name].map((q) => q.buf);
  }
  V.sound = { K, render, only, Bench, get house() { return house; }, get on() { return !!(house && open); } };
})();
