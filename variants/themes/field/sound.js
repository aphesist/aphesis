/* ---------- what the meadow sounds like ----------
   Nothing here has walls: all one can hear of a thing is how far away it is. The wind comes in fronts, from the left to the right as in the picture, and a blade answers when the front has reached it: so a gust is thousands of small dry
   things, and not a noise. Between two of them there is what lives here, by day what rubs its legs and by night what rubs its wings, with the numbers their songs have been measured to have; a bee; something in the ditch; an owl, for
   those who stay; on the right a harp that nobody plays; and on the left, beyond all of it, a house where somebody does. Whoever comes too near makes them stop. (Where the numbers and the notes are from: SOURCES.md) */
const SOUND = (K) => {
  const { lerp, clamp, sift, hiss } = K, TAU = 2 * Math.PI, FINE = { rate: 24000 }, SOFT = { rate: 12000 };

  /* ---------- grass ---------- */
  /* One blade along another. The near ones (the first four; the last of them is a stalk, which is hollow) stick and slip on their way, some hundredths of a second long; the far ones have lost everything that is sharp in them, and there are many more */
  const blade = K.some(7, (i) => K.draw([0.02, 0.034, 0.05, 0.03, 0.03, 0.04, 0.05][i], (d, sr, r) => { const D = d[0], n = D.length, f = [2700, 2050, 3400, 980, 560, 900, 1500][i]; let g = 0, a = 1; for (let j = 0; j < n; j++) { if (i < 4 && r() < 420 / sr) a = 0.15 + 0.85 * r(); g += (a - g) * 0.03; D[j] = (r() * 2 - 1) * g * Math.pow(Math.sin(Math.PI * Math.pow(j / n, 0.6)), 2); } sift(D, sr, 'band', f, i === 3 ? 2.4 : 0.9); sift(D, sr, 'low', f * 1.7, 0.6); }, FINE));
  const near = (r) => Math.floor(r() * 4), far = (r) => 4 + Math.floor(r() * 3);
  /* a random line between 0 and 1, that turns about `hertz` times a second */
  const uneven = (r, hertz) => { const u = Array.from({ length: 97 }, r); return (t) => { const x = Math.max(0, t * hertz), a = Math.floor(x), k = x - a; return u[a % 97] + (u[(a + 1) % 97] - u[a % 97]) * k * k * (3 - 2 * k); }; };
  /* All the others. Whoever measures a meadow in the wind finds nothing in it but plain noise, that gets louder and softer and, as it gets louder, brighter: so many blades that none of them is heard. how(t, p): how strong the wind is at the
     moment t, at the place p (-1 on the left, 1 on the right); three places are enough for a front to be heard coming through. (What is done to every sample stands in a function of its own, here and below: that is what keeps it quick) */
  const third = (sr, f, q) => { const w = TAU * f / sr, a = Math.sin(w) / 2 / q, n = 1 + a; return [a / n, 2 * Math.cos(w) / n, (a - 1) / n]; };
  const reeds = (D, E, i, e, z, k, r, a1, b1, c1, L, R) => {
    let x1 = z[0], x2 = z[1], p1 = z[2], p2 = z[3], q1 = z[4], q2 = z[5], s1 = z[6], s2 = z[7], a = z[8], b = z[9], c = z[10], h = z[11]; const [p0, pa, pb, q0, qa, qb, s0, sa, sb] = k;
    for (; i < e; i++) { const x = r() * 2 - 1, d = x - x2, p = p0 * d + pa * p1 + pb * p2, q = q0 * d + qa * q1 + qb * q2, s = s0 * d + sa * s1 + sb * s2; x2 = x1; x1 = x; p2 = p1; p1 = p; q2 = q1; q1 = q; s2 = s1; s1 = s; a += (a1 - a) * 0.03; b += (b1 - b) * 0.03; c += (c1 - c) * 0.03; h += (q * b + s * c - h) * 0.54; const y = p * a + h; D[i] += y * L; E[i] += y * R; }
    z[0] = x1; z[1] = x2; z[2] = p1; z[3] = p2; z[4] = q1; z[5] = q2; z[6] = s1; z[7] = s2; z[8] = a; z[9] = b; z[10] = c; z[11] = h;
  };
  function* breath(d, sr, r, how, bright) {
    const n = d[0].length, k = [...third(sr, 190, 0.5), ...third(sr, 700, 0.5), ...third(sr, 2100, 0.5)]; for (const p of [-0.8, 0.05, 0.85]) {
      const L = Math.cos((p + 1) * Math.PI / 4), R = Math.sin((p + 1) * Math.PI / 4), z = new Float64Array(12); for (let i = 0; i < n; i += 64) { const g = how(i / sr, p); reeds(d[0], d[1], i, Math.min(n, i + 64), z, k, r, 3.1 * Math.pow(g, 0.9), 1.3 * Math.pow(g, 1.25), 0.36 * (bright || 1) * Math.pow(g, 2.1), L, R); if (i % 16384 === 0) yield; }
    }
  }
  const gust = (i) => { const secs = 8.5, v = [1, 0.8, 1.25][i], front = (p) => 1 + (p + 1) * 1.45 / v; return K.draw(secs, function* (d, sr, r, get) {
    const rough = uneven(r, 2.7), flut = uneven(r, 7.3), swell = (t) => { const u = clamp(t / 2.2); return u * u * (3 - 2 * u) * clamp((secs - t) / 2.5); }, here = (t, p) => { const x = t - front(p) - 0.45; return swell(t) * Math.exp(-Math.pow(x / (x < 0 ? 0.9 : 1.9 / v), 2)); };
    yield* breath(d, sr, r, (t, p) => Math.min(1.2, here(t, p) * (0.62 + 0.5 * rough(t + p * 0.35) + 0.2 * flut(t + p))));
    /* and the few that are near: dry, one by one, when the front has reached them */
    const l = d.map((D) => new Float32Array(D.length)); yield* K.scatter(secs, { grain: blade, n: 2600, each: (r) => { const p = r() * 2.4 - 1.2, t = secs * r(), a = here(t, p) * (0.4 + rough(t + p * 0.35)); return { at: t / secs, pan: clamp(p, -1, 1), gain: a > 0.05 ? a * Math.pow(r(), 5) : 0, rate: 0.6 + 0.5 * r(), grain: near(r) }; } }).draw(l, sr, r, get); d.forEach((D, k) => { for (let j = 0; j < D.length; j++) D[j] += l[k][j] * 4.2; });
  }, { ch: 2, rate: 16000 }); };
  /* what is left when there is no gust: it never stands quite still, and some blades are always moving (the nearest are not in here, or one would hear them come round: `weather` adds them) */
  const sward = K.draw(9, function* (d, sr, r, get) {
    const u = uneven(r, 0.45), q = uneven(r, 2.1); yield* breath(d, sr, r, (t, p) => 0.42 + 0.34 * u(t + p) + 0.12 * q(t + 2 * p), 0.9);
    const l = d.map((D) => new Float32Array(D.length)); yield* K.scatter(9, { grain: blade, n: 900, each: (r) => { const at = r(); return { at, gain: Math.pow(r(), 3) * (0.2 + 1.6 * q(at * 9)), rate: 0.6 + 0.5 * r(), grain: near(r) }; } }).draw(l, sr, r, get); d.forEach((D, k) => { for (let j = 0; j < D.length; j++) D[j] = D[j] * 0.3 + l[k][j] * 0.8; });
  }, { ch: 2, loop: true, rate: 16000 });
  /* two noises laid over what is there, each as strong as law(t) says; asked a thousand times a second */
  const under = (D, a, b, i, e, z, x, y) => { let g = z[0], h = z[1]; const dg = (x - g) / 24, dh = (y - h) / 24; for (; i < e; i++) { g += dg; h += dh; D[i] += a[i] * g + b[i] * h; } z[0] = g; z[1] = h; };
  const blend = (D, a, b, sr, keep, law) => { const z = [0, 0]; for (let i = 0; i < D.length; i++) D[i] *= keep; for (let i = 0; i < D.length; i += 24) { const [x, y] = law(i / sr); under(D, a, b, i, Math.min(D.length, i + 24), z, x, y); } };
  /* somebody goes through it: the grass gives way to both sides, and closes again behind. A few blades one hears, and the rest is one long torn breath */
  const part = (i) => K.draw(2, function* (d, sr, r, get) {
    const into = (t, a, m, z) => (t < a || t > z ? 0 : t < m ? Math.pow((t - a) / (m - a), 0.8) : Math.pow((z - t) / (z - m), 2)), env = (t) => into(t, 0.02, 0.22, 0.62) + 0.5 * into(t, 0.55 + 0.05 * i, 0.8, 1.9);
    yield* K.scatter(2, { grain: blade, n: 420, each: (r) => { const t = 2 * r(); return { at: t / 2, pan: (r() < 0.5 ? -1 : 1) * clamp(0.15 + t * 0.6 + 0.2 * r()), grain: near(r), gain: Math.pow(r(), 5) * env(t), rate: (0.6 + 0.5 * r()) * (1 - 0.06 * i) }; } }).draw(d, sr, r, get);
    for (const D of d) { const a = hiss(D.length, r), b = hiss(D.length, r), tear = uneven(r, 83), slow = uneven(r, 17); sift(a, sr, 'band', 2300, 0.5); sift(b, sr, 'band', 620, 0.6); yield; blend(D, a, b, sr, 0.8, (t) => { const e = env(t), w = slow(t); return [e * Math.pow(tear(t), 2.5) * (0.3 + w) * 1.1, e * w * 0.35]; }); yield; }
  }, { ch: 2, ...FINE });

  /* ---------- what has wings ---------- */
  /* Something that flies by: f beats a second, air: how much of it is only air; path: [seconds, metres to the right, metres in front, how hard it beats]... While it sits it does not beat at all. What one hears of a wing is a tooth
     for every beat, and none is like the last: the wing is bent another way, comes a little early or late, and tears at the air */
  const wing = (D, E, i, e, z, tab, r, w, k, hz, air, da, db) => {
    const N = 512; let ph = z[0], beat = z[1], soon = z[2], q = z[3], step = z[4], l1 = z[5], l2 = z[6], h1 = z[7], ga = z[8], gb = z[9], T = tab[z[10]], U = tab[z[11]];
    for (; i < e; i++) {
      ph += w * soon * N; if (ph >= N) { ph -= N; beat = 0.6 + 0.8 * r(); soon = 1 + 0.05 * (r() - 0.5); q += step; if (q >= 1) { q = 0; z[10] = z[11]; z[11] = Math.floor(r() * 6); T = U; U = tab[z[11]]; step = 0.2 + 0.5 * r(); } }
      const s = ph | 0, c = r() * 2 - 1, o = s < N / 2 ? Math.sin(TAU * s / N) : 0; h1 += (c - h1) * hz; l1 += ((T[s] + (U[s] - T[s]) * q) * beat + (c - h1) * o * o * air - l1) * k; l2 += (l1 - l2) * k; ga += da; gb += db; D[i] = l2 * ga; E[i] = l2 * gb;
    } z[0] = ph; z[1] = beat; z[2] = soon; z[3] = q; z[4] = step; z[5] = l1; z[6] = l2; z[7] = h1; z[8] = ga; z[9] = gb;
  };
  const flies = (secs, f, fall, air, path) => K.draw(secs, function* (d, sr, r) {
    const N = 512, tab = Array.from({ length: 6 }, () => { const t = new Float32Array(N + 1), m = Math.min(14, Math.floor(3400 / f)); for (let k = 1; k <= m; k++) { const a = Math.pow(k, -fall) * (0.15 + 1.5 * r() * r()) * (k === 2 ? 1.5 : 1), p = r() * TAU; for (let j = 0; j <= N; j++) t[j] += a * Math.sin(TAU * k * j / N + p); } return t; }), z = new Float64Array([0, 1, 1, 0, 0.3, 0, 0, 0, 0, 0, Math.floor(r() * 6), Math.floor(r() * 6)]);
    const near = uneven(r, 1.7), up = uneven(r, 2.3), flut = uneven(r, 11), n = d[0].length, B = 48, last = path.length - 2, hz = 1 - Math.exp(-TAU * 900 / sr); let j = 0, x = path[0][1], y = path[0][2], g = 0, far = Math.hypot(x, y) + 0.2;
    for (let i = 0; i < n;) {
      const t = i / sr; while (j < last && t > path[j + 1][0]) j++; const a = path[j], b = path[j + 1], u = clamp((t - a[0]) / (b[0] - a[0])), sits = a[3] === 0;
      x += (lerp(a[1], b[1], u) + (sits ? 0 : near(t) - 0.5) * 0.7 - x) * 0.012; y += (lerp(a[2], b[2], u) + (sits ? 0 : up(t) - 0.5) * 0.5 - y) * 0.012; g += (a[3] * (0.55 + 0.9 * flut(t)) - g) * 0.12; const D = Math.hypot(x, y) + 0.2, w = f * (1 + 0.09 * (up(t * 1.3 + 7) - 0.5) + 0.05 * (flut(t + 3) - 0.5)) * (1 - (D - far) * sr / B / 343) / sr, k = 1 - Math.exp(-TAU * 4200 / (1 + D * 0.4) / sr), p = clamp(x / D, -1, 1), v = g / Math.pow(D, 1.15), da = (v * Math.cos((p + 1) * Math.PI / 4) - z[8]) / B, db = (v * Math.sin((p + 1) * Math.PI / 4) - z[9]) / B; far = D;
      wing(d[0], d[1], i, Math.min(n, i + B), z, tab, r, w, k, hz, air, da, db); i += B; if (i % 9600 === 0) yield;
    }
    for (const D of d) for (let e = 0, m = Math.round(sr * 0.35); e < m; e++) { const k = e / m; D[e] *= k * k; D[n - 1 - e] *= k * k; }
  }, { ch: 2, rate: 16000 });

  /* ---------- what sings with its legs ---------- */
  /* A row of pegs on the thigh is drawn over the edge of the wing. strokes: [when, how strong]...; in each of them n short bursts, `gap` seconds apart */
  const legs = (secs, strokes, n, gap, dur) => K.draw(secs, function* (d, sr, r) {
    const D = d[0]; for (const [t, a] of strokes) for (let k = 0; k < n; k++) { const s = Math.round((t + k * gap + 0.0008 * r()) * sr), m = Math.round(dur * sr), g = a * (0.6 + 0.4 * r()) * (0.55 + 0.45 * (k + 1) / n); for (let j = 0; j < m && s + j < D.length; j++) D[s + j] += (r() * 2 - 1) * g * Math.pow(Math.sin(Math.PI * j / m), 0.8); } yield; sift(D, sr, 'band', 5200, 0.8); yield; sift(D, sr, 'high', 2300);
  }, FINE);
  /* one that sings in verses, louder and louder, and stops at once; and one that only says something short, and is answered */
  const verse = (i) => { const n = [31, 23][i]; return legs(n * 0.091 + 0.1, Array.from({ length: n }, (_, k) => [0.01 + k * 0.091, 0.12 + 0.88 * Math.pow(Math.min(1, k / n / 0.6), 1.4)]), 6, 0.0118, 0.0068); };
  const chirp = (i) => { const n = 9 + 2 * i; return legs(n * 0.0172 + 0.03, Array.from({ length: n }, (_, k) => [0.004 + k * 0.0172, 0.35 + 0.65 * Math.sin(Math.PI * (k + 1.5) / (n + 2))]), 2, 0.0074, 0.006); };

  /* ---------- the night ---------- */
  /* A tree cricket: twenty-one closings of the wings a second, each of them a little fall of a tone at two thousand hertz; the first ones are softer */
  const trill = (n) => { const T = 0.047; return K.tone(n * T + 0.02, { f: (t) => 2129 * (1.012 - 0.026 * ((t / T) % 1)), a: (t) => { const k = Math.floor(t / T), u = (t / T - k) / 0.6; return k < n && u < 1 ? Math.min(1, 0.3 + k * 0.14) * Math.pow(Math.sin(Math.PI * Math.pow(u, 0.7)), 0.8) : 0; }, amps: [1, 0.08], ...FINE }); };
  /* and the black one of the fields, at the mouth of its hole: four short pulses, all at one pitch, the first of them softer, and a pause that is not much longer */
  const four = (t) => { const k = Math.floor(t / 0.037), u = (t - k * 0.037) / 0.021; return t >= 0 && k < 4 && u < 1 ? [0.45, 0.8, 1, 0.95][k] * Math.pow(Math.sin(Math.PI * Math.pow(u, 0.8)), 0.7) : 0; }, black = K.tone(0.15, { f: () => 4700, a: four, ...SOFT }), row = K.tone(2.9, { f: (t) => 4700 - 60 * ((t / 0.037) % 1), a: (t) => { const k = Math.floor(t / 0.36); return k < 8 ? four(t - k * 0.36 - 0.012 * (k % 3)) * (0.85 + 0.15 * Math.cos(k * 2.1)) : 0; }, rate: 16000 });
  /* out of doors there is no echo, but everything that comes from far has gone round a few bushes: n of them, up to `most` seconds late. d goes round */
  const bushes = (d, sr, r, n, most, v) => { const c = d.map((D) => D.slice()), N = d[0].length; for (let i = 0; i < n; i++) { const t = most * Math.pow(r(), 1.6) + 0.007, s = Math.round(t * sr), a = v * Math.exp(-2.4 * t / most) * (r() < 0.5 ? -1 : 1), from = c[i % c.length], D = d[(i >> 1) % d.length]; for (let j = 0, k = N - s; j < N; j++, k++) { if (k === N) k = 0; D[j] += from[k] * a; } } };
  /* many of them, far off: each has its place, its pitch and its own idea of when to breathe */
  const choir = K.draw(19, function* (d, sr, r, get) { yield* K.scatter(19, { n: 324, grain: [trill(32), trill(20), black], ...SOFT, each: ((all) => (r, i) => { const k = i % 12; if (i >= 84) { const b = i % 5, q = all[20 + b] || (all[20 + b] = { t: r() * 19, rate: 0.96 + 0.08 * r(), pan: r() * 2 - 1, gain: 0.1 + 0.2 * r() }), at = q.t / 19; q.t += (0.35 + 0.02 * r()) / q.rate; return { at, rate: q.rate, pan: q.pan, gain: q.gain, grain: 2 }; } const short = r() < 0.4 ? 1 : 0, q = all[k] || (all[k] = { t: r() * 19, rate: 0.92 + 0.15 * r(), pan: r() * 2 - 1, gain: 0.3 + 0.6 * r() }), at = q.t / 19; q.t += ((short ? 0.94 : 1.5) + 0.45 + 0.4 * r()) / q.rate; return { at, rate: q.rate * (0.993 + 0.014 * r()), pan: q.pan, gain: q.gain, grain: short }; })({}) }).draw(d, sr, r, get); yield; bushes(d, sr, r, 12, 0.2, 0.5); }, { ch: 2, loop: true, whole: true, ...SOFT });
  /* the ditch: a toad that is not much larger than a thumb, and says one thing */
  const toad = K.at([1251, 1341, 1420], (f) => ({ ...K.scatter(0.6, { ch: 1, loop: false, whole: false, n: 12, ...SOFT, each: (r, i) => (i ? { at: 0.03 + 0.55 * Math.pow(r(), 1.5), gain: 0.2 * r() * r() * (r() < 0.5 ? -1 : 1) } : { at: 0, gain: 1 }), grain: K.tone(0.16, { f: (t) => f * (1 - 0.05 * t), a: (t) => Math.min(1, t / 0.014) * Math.pow(clamp(1 - t / 0.158), 0.55), amps: [1, 0.02], ...SOFT }) }), f }));
  /* an owl on the edge of the wood: a long one; a while later a very short one, as if by mistake, and then the long one that trembles */
  const hoot = K.tone(1.05, { f: (t) => (t < 0.3 ? 738 + 110 * Math.sin(Math.PI / 2 * t / 0.3) : 848 - 95 * Math.pow((t - 0.3) / 0.75, 1.5)), a: (t) => Math.pow(clamp(t / 0.16), 1.5) * Math.pow(clamp((1.05 - t) / 0.4), 1.2) * (0.75 + 0.25 * Math.sin(Math.PI * clamp(t))), amps: [1, 0.09, 0.02], breath: 0.05, ...SOFT });
  const quaver = K.tone(2.5, { f: (t) => { const u = clamp((t - 0.6) / 1.9); return t < 0.3 ? 770 + 30 * Math.sin(Math.PI * t / 0.14) : 790 + 70 * Math.sin(Math.PI * Math.pow(u, 0.7)) + 9 * Math.sin(TAU * 13.5 * t); }, a: (t) => { const u = clamp((t - 0.6) / 1.9); return t < 0.14 ? 0.35 * Math.sin(Math.PI * t / 0.14) : Math.pow(Math.sin(Math.PI * Math.pow(u, 0.75)), 1.3) * (1 - 0.55 * clamp((1.9 - t) / 0.6) * (0.5 + 0.5 * Math.sin(TAU * 13.5 * t))); }, amps: [1, 0.08, 0.02], breath: 0.05, ...SOFT });

  /* Those who stay out here all night. A snipe goes round very high over the wet end of the meadow and lets itself fall: the air plays on the outer feathers of its tail, and its wings cut the tone into eleven pieces a second. It is
     a goat in the sky, or a spirit, for whoever does not know. And in the high grass a corncrake, that is two strokes over a comb, and nobody has ever seen it */
  const snipe = (i) => K.tone(2.5, { f: (t) => (270 + 9 * i) * (1 + 0.19 * Math.pow(clamp(t / 2.1), 1.3)) * (1 + 0.045 * Math.sin(TAU * 11.3 * t - 0.6)), a: (t) => Math.pow(clamp(t / 1.9), 2) * Math.pow(clamp((2.28 - t) / 0.28), 1.2) * (0.6 + 0.4 * Math.sin(TAU * 11.3 * t)), amps: [1, 0.17, 0.12, 0.04, 0.13, 0.05], breath: 0.2, ...SOFT });
  const crake = K.draw(0.76, (d, sr, r) => { const D = d[0]; for (const [t0, n] of [[0.004, 21], [0.514, 23]]) for (let k = 0; k < n; k++) for (const [late, v] of [[0, 1], [0.0034, 0.55]]) { const s = Math.round((t0 + k * 0.0089 + late) * sr), a = v * (0.75 + 0.25 * r()) * Math.min(1, 0.45 + k * 0.2, 0.35 + (n - 1 - k) * 0.22); for (const [f, g] of [[1950, 1], [2600, 0.35], [4300, 0.8], [5700, 0.5]]) K.ring(D, sr, f * (0.97 + 0.06 * r()), a * g, 0.0062, 1, s); } }, { rate: 16000 });
  /* By day a quail, no more to be seen than that one: three whips, each through more than an octave in thirty thousandths of a second. And a pigeon at the edge of the wood, hoarse and slow */
  const quail = K.tone(0.45, { f: (t) => { const k = t < 0.24 ? 0 : t < 0.375 ? 1 : 2; return 1640 * Math.pow(2.5, Math.pow(clamp((t - [0.005, 0.25, 0.385][k]) / 0.034), 1.5)); }, a: (t) => [0.005, 0.25, 0.385].reduce((v, a, k) => { const u = (t - a) / 0.034; return u > 0 && u < 1 ? [0.75, 1, 0.9][k] * Math.pow(Math.sin(Math.PI * Math.pow(u, 0.8)), 0.8) : v; }, 0), rate: 16000 });
  const coo = K.some(2, (i) => K.tone([0.58, 0.36][i], { f: (t) => { const u = t / [0.58, 0.36][i]; return 448 + 46 * Math.sin(Math.PI * Math.pow(u, 0.75)) - 12 * i; }, a: (t) => { const u = t / [0.58, 0.36][i]; return Math.pow(Math.sin(Math.PI * Math.pow(u, 0.7)), 0.8) * (0.86 + 0.14 * Math.sin(TAU * 26 * t)); }, amps: [1, 0.07, 0.03], breath: 0.16, ...SOFT }));

  /* ---------- water ---------- */
  /* All one hears of water is the air in it: every bubble is a small bell, the smaller the higher, and it rises in pitch while it comes up. Under the path the ditch goes through a pipe, and now and then it swallows. And a frog that has
     heard somebody */
  const bubble = (D, sr, t, f, a, t60, up) => { const s = Math.round(t * sr), m = Math.round(t60 * 1.2 * sr), k = Math.pow(1e-3, 1 / (t60 * sr)), n = Math.min(m, 24); let g = a, p = 0; for (let j = 0; j < m; j++) { p += TAU * f * (1 + up * j / m) / sr; D[(s + j) % D.length] += Math.sin(p) * g * (j < n ? j / n : 1); g *= k; } };
  const rill = K.draw(13, function* (d, sr, r) {
    const D = d[0], swell = uneven(r, 0.7); for (let t = 0; t < 13; t += (0.005 + 0.028 * r()) / (0.35 + swell(t))) { const f = 660 * Math.pow(2, 2.1 * Math.pow(r(), 1.1)); bubble(D, sr, t, f, Math.pow(r(), 1.8) * Math.pow(660 / f, 0.4), 0.015 + 18 / f, 0.35 * r()); } yield; const h = hiss(D.length, r); sift(h, sr, 'band', 1300, 0.6); for (let i = 0; i < h.length; i++) D[i] += h[i] * 0.02;
  }, { loop: true, ...SOFT }), gulp = K.some(3, (n) => K.draw(0.4, (d, sr, r) => { for (let i = 0; i <= n; i++) bubble(d[0], sr, 0.004 + 0.09 * i + 0.03 * r(), 230 + 170 * r(), 1 - 0.25 * i, 0.09, 1.1); }, SOFT));
  const plop = K.draw(0.7, function* (d, sr, r) { const D = d[0], h = hiss(D.length, r); bubble(D, sr, 0.012, 210, 1, 0.12, 1.6); bubble(D, sr, 0.09, 420, 0.5, 0.08, 0.9); for (let k = 0; k < 16; k++) bubble(D, sr, 0.05 + 0.45 * Math.pow(r(), 1.5), 700 + 1700 * r(), 0.25 * r() * r(), 0.03, 0.4 * r()); yield; sift(h, sr, 'band', 900, 0.6); for (let i = 0; i < sr * 0.12; i++) D[i] += h[i] * 0.35 * Math.exp(-i / sr / 0.022); }, SOFT);

  /* ---------- the house ---------- */
  /* Beyond the meadow stands a house, and one of its windows is open. Somebody plays there who does not know that one can hear it: the first Gymnopédie, on an upright that nobody has tuned for years, down where pianos stood when it was
     written (a at 435). From the φ it is a good way off, and comes over now and then. But under the bells one sits near that window, and there it is what one listens to: the wind lies down for it. (A string falls fast at first and then goes on
     for long, the higher its overtones the sooner they are gone; and the lid is shut, so that it is never bright) */
  const hz = K.tune({ a: 435 }), key = K.at([38, 43, 57, 61, 66, 69, 73, 78, 81].map(hz), (f0) => K.draw(f0 < 130 ? 5 : 4.4, function* (d, sr, r) {
    const D = d[0], u = Math.log2(f0 / 261), B = 4.5e-4 * Math.pow(2, 1.2 * u) + 5e-5 * Math.pow(2, -1.3 * u), fall = 12 * Math.pow(2, 0.5 * u), up = Math.round(0.008 * sr), out = Math.round(0.6 * sr), N = Math.round(0.6 * sr), blow = [new Float32Array(N)], felt = hiss(N, r); let top = 0;
    for (let k = 1; k < 34; k++) {
      const f = k * f0 * Math.sqrt(1 + B * k * k), q = Math.pow(f / 150, 2.8), a = q / (1 + q) * Math.pow(k, -0.95) * (k < 3 ? 0.9 + 0.2 * r() : 0.6 + 0.9 * r()) / Math.sqrt(1 + Math.pow(f / 1300, 2.5)), quick = 60 / (fall * (k < 3 ? 0.95 + 0.15 * r() : 0.8 + 0.6 * r()) * (1 + 0.13 * (k - 1))), late = 60 / (3 + 4 * r()), c = (0.3 + 0.9 * r()) / 2400, ph = TAU * r(); if (f > 4200) break;
      K.ring(D, sr, f * Math.pow(2, -c), a * 0.6, quick, ph, 0); K.ring(D, sr, f * Math.pow(2, c), a * 0.4, quick, ph, 0); K.ring(D, sr, f * (1 + c / 3), a * 0.2, late, ph + 1.2, 0);
      /* the pedal is down, so all the other strings are free, and whichever of them has this tone in it takes it up: a little late, and never quite in tune */
      for (const x of [-1, 1]) K.ring(D, sr, f * (1 + x * (1 + 2 * r()) / 1000), a * 0.05 * (0.5 + r()), late * 0.8, TAU * r(), Math.round((0.05 + 0.15 * r()) * sr)); yield;
    }
    for (let i = 0; i < up; i++) D[i] *= 0.5 - 0.5 * Math.cos(Math.PI * i / up); for (let i = 0; i < out; i++) D[D.length - 1 - i] *= i / out; for (let i = 0; i < D.length; i++) top = Math.max(top, Math.abs(D[i]));
    /* and the blow: the key on its bed and the hammer, which the room answers. (Not the tone: a few echoes of a tone that stands make it twice as strong, or take it away) */
    sift(felt, sr, 'band', 900 * Math.pow(2, 0.4 * u), 0.5); for (let i = 0; i < N; i++) blow[0][i] = felt[i] * 0.4 * top * Math.exp(-i / sr / 0.011) * Math.min(1, i / sr / 0.004); for (const [f, a, t] of [[108, 0.1, 0.12], [187, 0.08, 0.09], [326, 0.06, 0.06], [610, 0.03, 0.03]]) K.ring(blow[0], sr, f * (0.95 + 0.1 * r()), a * top, t, 0, 0); bushes(blow, sr, r, 30, 0.35, 0.35); for (let i = 0; i < N; i++) D[i] += blow[0][i] * Math.min(1, (N - i) / 500);
  }, { rate: 9600 }));

  /* ---------- the harp ---------- */
  /* Its strings are all tuned to the same low d, and the wind only ever finds their overtones: these are the ones it is made to find, which are the home's own notes. A tone that comes from nothing, is not quite steady, and goes */
  const LOW = hz('d2'), FOUND = [4, 4.5, 6, 6.75, 8, 9, 12].map((k) => k * LOW), string = K.at([4.25, 6.4, 8.5, 12].map((k) => k * LOW), (f) => K.held({ f, parts: [1, 2.002, 3.005], amps: [1, 0.1, 0.025], secs: 8, att: 2.7, rel: 3.8, late: 0.1, loose: 0.32, breath: 0.14, rate: 8000 }));

  /* ---------- small things, near by ---------- */
  /* a beetle on paper: three feet, then the other three */
  const steps = (i) => K.draw(2.4, (d, sr, r) => { let t = 0.03, n = 0; while (t < 2.2) { const go = 0.6 + 0.4 * Math.sin(t * (2 + i) + i); for (let k = 0; k < 3; k++) { const s = Math.round((t + 0.007 * k * r()) * sr), a = (0.25 + 0.75 * r()) * go * (n % 2 ? 0.8 : 1); K.ring(d[0], sr, 1500 + 900 * r(), a, 0.006, 1, s); K.ring(d[0], sr, 520 + 60 * k, a * 0.7, 0.014, 0, s); } t += (0.062 + 0.012 * r()) / (0.7 + 0.5 * go); n++; if (r() < 0.05) t += 0.15 + 0.3 * r(); } }, FINE);
  /* a caterpillar at the edge of a leaf: it goes along it, bite by bite, and then back to where it began */
  const bites = (i) => K.draw(3, (d, sr, r) => { const D = d[0], n = 7 + 2 * i; for (let k = 0; k < n; k++) { const t = 0.03 + k * (0.29 + 0.02 * r()); for (let j = 0; j < 6; j++) { const s = Math.round((t + 0.045 * Math.pow(r(), 1.5)) * sr), a = Math.pow(r(), 1.6) * (0.6 + 0.4 * k / n); K.ring(D, sr, 1900 + 1900 * r(), a, 0.004, 1, s); K.ring(D, sr, 640 + 300 * r(), a * 0.6, 0.009, 0, s); } } }, FINE);
  /* the heads of the poppies, dry, with some hundred seeds in each; the wind moves them to and fro, and at each end the seeds arrive */
  const poppy = (i) => K.draw(4.2, (d, sr, r) => { const D = d[0], f = 1180 + 160 * i, sw = 1.55 + 0.2 * i; for (let k = 0; k < 900; k++) { const h = Math.floor(r() * 4 * sw * 2), t = (h + 0.5) / sw / 2 + (r() + r() + r() - 1.5) * 0.055, a = Math.pow(r(), 2.5) * Math.sin(Math.PI * clamp(t / 4.1)); if (t < 0 || t > 4.1) continue; const s = Math.round(t * sr); K.ring(D, sr, f * (0.97 + 0.06 * r()), a, 0.012, 1, s); K.ring(D, sr, f * 2.31, a * 0.5, 0.007, 1, s); } }, { rate: 16000 });
  /* a leaf that turns over, a drop on a petal, an apple */
  const leaf = (i) => K.draw(0.5, function* (d, sr, r) { const D = d[0], n = hiss(D.length, r), u = uneven(r, 40); sift(n, sr, 'band', 1500 + 300 * i, 0.6); for (let j = 0; j < D.length; j++) { const t = j / sr; D[j] = n[j] * Math.pow(u(t), 2) * Math.pow(Math.sin(Math.PI * Math.pow(t / 0.5, 0.55)), 1.5); } yield; for (let k = 0; k < 14; k++) K.ring(D, sr, 700 + 1900 * r(), 0.1 * r(), 0.01, 0, Math.round((0.05 + 0.3 * r()) * sr)); }, FINE);
  const drop = (i) => K.struck({ f: 205 + 52 * i, parts: K.modes.skin, amps: [1, 0.5, 0.3, 0.1, 0.1], t: 0.1, damp: 0.6, hard: 0.35, knock: 0.25, rate: 24000 });
  const apple = K.draw(1.5, function* (d, sr, r, get) { yield* K.scatter(1.5, { grain: blade, n: 1500, each: (r) => { const q = r(); return { at: 0.012 + Math.pow(q, 2.2) * 0.8, pan: (r() + r() - 1) * 0.9, gain: Math.pow(r(), 4) * 0.55 * Math.pow(1 - q, 1.3), rate: 0.6 + 0.5 * r() }; } }).draw(d, sr, r, get); for (const D of d) for (const [t, a] of [[0.02, 1], [0.29, 0.3], [0.44, 0.1]]) { const s = Math.round(t * sr); K.ring(D, sr, 88, a, 0.13, 0, s); K.ring(D, sr, 141, a * 0.7, 0.08, 0, s); K.ring(D, sr, 263, a * 0.35, 0.045, 0, s); } }, { ch: 2, ...FINE });
  /* a seed touches down: hardly anything, on something that is hollow */
  const touch = K.some(5, (i) => K.draw(0.02, (d, sr) => { K.ring(d[0], sr, 2100 + 520 * i, 1, 0.005, 1, 2); K.ring(d[0], sr, 610 + 130 * i, 0.5, 0.016, 0, 2); }, FINE));
  /* a dandelion is blown at: the breath, and then all of it lets go, one after the other */
  const blown = K.draw(3.2, function* (d, sr, r, get) { yield* K.scatter(3.2, { grain: touch, n: 620, each: (r) => { const t = 0.12 - 0.5 * Math.log(1 - 0.985 * r()); return { at: Math.min(0.97, t / 3.2), pan: clamp((r() - 0.4) * (0.4 + t * 0.7), -1, 1), gain: Math.pow(r(), 3) * 0.55, rate: 0.8 + 0.6 * r() }; } }).draw(d, sr, r, get); for (const D of d) { const n = hiss(D.length, r), m = hiss(D.length, r); sift(n, sr, 'band', 1150, 0.7); sift(m, sr, 'low', 420); yield; for (let j = 0; j < sr * 1.1; j++) { const t = j / sr, a = Math.pow(Math.sin(Math.PI * Math.pow(t / 1.1, 0.6)), 2); D[j] += (n[j] * 0.55 + m[j] * 0.5) * a; } } }, { ch: 2, ...FINE });
  /* and they settle: seldom, more often, all at once, and a last one */
  const settle = K.scatter(3, { loop: false, whole: false, grain: touch, n: 760, ...FINE, each: (r, i) => { if (!i) return { at: 0.93, gain: 0.5, pan: 0.2, rate: 0.8 }; const u = 1 - Math.pow(r(), 1.8); return { at: 0.02 + 0.78 * u, pan: (r() * 2 - 1) * (1 - 0.8 * u), gain: Math.pow(r(), 3) * (0.35 + 0.65 * u), rate: 0.75 + 0.6 * r() }; } });

  /* ---------- what a stem carries ---------- */
  /* Hoppers no longer than a grain of rice talk with each other through the plant they sit on, and nobody hears it who does not lay an ear to the stem: a whine that rises, and then some knocks; she answers with one low note */
  const calls = (f, whine, n, gap) => K.tone(whine + n * gap + 0.25, { f: (t) => (t < whine ? f * (0.93 + 0.12 * t / whine) : f * (1.16 - 0.5 * ((t - whine) % gap))), a: (t) => { if (t < whine) return 0.55 * Math.pow(t / whine, 1.6) * clamp((whine - t) / 0.03); const k = Math.floor((t - whine) / gap), u = t - whine - k * gap; return k < n ? (1 - 0.06 * k) * Math.min(1, u / 0.004) * Math.exp(-u * 34) : 0; }, amps: [1, 0.55, 0.6, 0.3, 0.2, 0.14, 0.08], breath: 0.12, ...SOFT });
  const answers = (f) => K.tone(1.15, { f: (t) => f * (1.05 - 0.12 * t), a: (t) => Math.pow(Math.sin(Math.PI * Math.pow(clamp(t / 1.15), 0.7)), 1.2) * (0.8 + 0.2 * Math.sin(TAU * 27 * t)), amps: [1, 0.9, 0.5, 0.45, 0.2, 0.12], breath: 0.1, ...SOFT });
  const rolls = K.tone(2.6, { f: () => 212, a: (t) => { const p = 15 * t - 2 * t * t, u = p % 1; return p < 25 ? Math.exp(-u * 5) * Math.min(1, u * 14) * (0.4 + 0.6 * t / 2.6) : 0; }, amps: [1, 0.5, 0.35, 0.2], breath: 0.3, ...SOFT });

  /* ---------- below ---------- */
  /* earth is never quite silent: worms, roots, crumbs that fall, each a crackle of a thousandth of a second in something damp */
  const soil = K.scatter(9, { n: 520, loop: false, whole: false, ...SOFT, grain: K.some(5, (i) => K.draw(0.03, (d, sr, r) => { K.ring(d[0], sr, 260 + 210 * i, 1, 0.012 + 0.01 * r(), 0.6, 2); K.ring(d[0], sr, 1300 + 420 * i, 0.4, 0.004, 1, 2); }, SOFT)), each: ((c) => (r) => { if (!c.n || r() < 0.12) { c.n = 1; c.t = r(); c.p = r() * 1.8 - 0.9; c.g = Math.pow(r(), 2); } c.t += Math.pow(r(), 3) * 0.012; return { at: c.t, pan: clamp(c.p + 0.2 * (r() - 0.5), -1, 1), gain: (0.25 + 0.75 * c.g) * Math.pow(r(), 2), rate: 0.7 + 0.6 * r() }; })({}) });
  /* a mole: left hand, right hand, and then it waits; and what it has thrown behind it comes down */
  const digs = (i) => K.draw(3.2, function* (d, sr, r) {
    const n = 5 + i; for (let k = 0; k < n; k++) {
      const w = 0.24 + 0.06 * r(), D = d[k % 2], E = d[1 - k % 2], m = Math.round(w * sr), q = hiss(m, r), s = Math.round((0.05 + k * (0.42 - 0.02 * i)) * sr), nails = uneven(r, 210), force = 0.7 + 0.3 * r(); sift(q, sr, 'band', 900, 0.5); let y = 0;
      for (let j = 0; j < m && s + j < D.length; j++) { const u = j / m, v = q[j] * Math.pow(nails(j / sr), 3) * 2.2 * Math.pow(Math.sin(Math.PI * Math.pow(u, 1.4)), 1.2) * force; y += (v - y) * 0.45; D[s + j] += y; E[s + j] += y * 0.4; }
      K.ring(D, sr, 96, 0.35 * force, 0.07, 0, s + Math.round(m * 0.5)); for (let j = 0; j < 26; j++) { const a = Math.pow(r(), 3) * 0.3, z = s + m + Math.round(0.3 * Math.pow(r(), 1.7) * sr); K.ring(r() < 0.6 ? D : E, sr, 380 + 1500 * r(), a, 0.006 + 0.01 * r(), 1, z); } yield;
    }
  }, { ch: 2, ...SOFT });
  /* and somebody small who sleeps the winter through, and has not heard that it is over: in, with a flap in the throat; and out, through the nose */
  const sleeper = (i) => K.draw(2.3, (d, sr, r) => {
    const D = d[0], b = hiss(D.length, r); let t = 0.04; while (t < 0.95) { const u = (t - 0.04) / 0.91, a = Math.pow(Math.sin(Math.PI * Math.pow(u, 0.8)), 1.3) * (0.7 + 0.3 * r()), s = Math.round(t * sr); K.ring(D, sr, 520 + 40 * i, a, 0.03, 0, s); K.ring(D, sr, 1180, a * 0.7, 0.018, 1, s); K.ring(D, sr, 2350, a * 0.35, 0.01, 1, s); t += (0.027 + 0.004 * i) * (1 + 0.16 * (r() - 0.5)) * (1.25 - 0.4 * u); }
    sift(b, sr, 'band', 1250, 1.1); for (let j = 0; j < D.length; j++) { const t = j / sr; if (t > 1.2) D[j] += b[j] * 0.7 * Math.pow(Math.sin(Math.PI * Math.min(1, Math.pow((t - 1.2) / 1.1, 0.6))), 1.4); }
  }, SOFT);
  /* a bee that has stayed in the flower for the night, and shivers to keep warm: the wings are still, only the muscle goes */
  const shiver = (i) => K.tone(1.5, { f: (t) => (205 + 14 * i) * (1 + 0.16 * Math.sin(Math.PI * t / 1.5)), a: (t) => Math.pow(Math.sin(Math.PI * clamp(t / 1.5)), 1.3) * (0.75 + 0.25 * Math.sin(TAU * 8.5 * t)), amps: [1, 0.5, 0.35, 0.14, 0.1], breath: 0.15, ...SOFT });

  /* ---------- who is where ---------- */
  /* how long it has been night, or day: `always` writes down when the eye turned, and whoever is new on a screen can read there what has begun already */
  const age = (s, t) => t - (s.dark ? s.always.dusk : s.always.dawn), at = (x, v, r) => ({ x, v, r, still: 0, end: 0 });
  /* The wind at a place: what never stands quite still, and the fronts. sward, gust: how loud; to: through what one hears it; hear(t, k): what else answers a front that begins at t and is k strong. If the picture counts its fronts these
     are the same ones, otherwise they come by themselves. While somebody plays in the house a front is weaker, and none begins under the tune. Gives back the hand that makes all of it lie down: (how strong it still is, seconds); and as it gets
     softer it gets darker, as in the table: lies: what is left of it then, in hertz */
  const weather = (s, o) => {
    const veil = o.lies ? s.low(16000) : 0, to = s.gain(1, veil || o.to || s.out), bed = s.gain(o.sward, to), one = s.gain(0.8, bed), two = s.gain(0.6, bed), w = s.walk(0.06), sky = s.always || {}; s.loop('sward').connect(one); s.loop('sward', { rate: 0.83 }).connect(two); s.lean(w, one.gain, 0.4); s.lean(w, two.gain, -0.4); if (veil) veil.connect(o.to || s.out);
    const blow = (t, k) => { if (sky.hold > t) return; if (s.dark) k *= 0.75; if (sky.plays > t) k *= 0.7; s.shot('gust', { at: t, gain: o.gust * k, rate: s.rnd(0.85, 1.05) + 0.12 * (k - 0.8), low: s.dark ? 5200 : 0, to }); if (o.hear) o.hear(t, k); };
    let seen, last = -1e9; s.watch((S) => { if (S.gusts === undefined || S.gusts === seen) return; if (seen !== undefined) { last = s.now; blow(last + 0.02, s.rnd(0.5, 1.15)); } seen = S.gusts; }, 0.2);
    s.every(0.8, (t) => { const v = s.r(); s.shot('blade', { at: t, from: s.rnd(0, 4.5), dur: s.rnd(0.05, 0.35), att: 0.015, rel: 0.05, gain: o.sward * 1.6 * v * v, rate: s.rnd(0.75, 1.2), pan: s.rnd(-0.95, 0.95), to }); });
    s.every(11.5, (t) => { if (t - last > 30) blow(t, s.rnd(0.55, 1.15)); return s.chance(s.dark ? 0.6 : 0.36) ? s.rnd(17, 32) : s.rnd(6.5, 12.5); }, { first: o.first || 1.2 }); return (k, secs) => { s.to(to.gain, k, secs); if (veil) s.to(veil.frequency, k < 1 ? o.lies : 16000, secs); };
  };
  /* The harp stands on the right, some way off. A front is there three seconds after one has begun to hear it, and the stronger it is the higher are the overtones it finds: so a chord climbs, holds and comes down again, never twice by the
     same steps. The seventh overtone, which no piano has, is only for the strongest. While somebody plays in the house it is silent: it would agree (both are in d), but one listens to one thing at a time */
  const harp = (s, v, o) => (t, k) => {
    if (s.chance(k < 0.75 ? 0.7 : 0.35) || (s.always && s.always.plays > t)) return; const { low, to, x } = { low: 3600, x: 0.5, ...o }, n = 1 + Math.floor(k * s.rnd(1, 3.7)), was = []; let i = s.pick([0, 0, 1, 2]), u = t + s.rnd(2, 2.7);
    const wake = (q, u, g) => s.shot('string', { at: u, f: q === 3 && k > 1 ? 7 * LOW : FOUND[q], gain: v * g * (0.5 + 0.5 * k) * s.rnd(0.7, 1) * Math.pow(0.92, q), pan: clamp(x + s.rnd(-0.2, 0.2), -1, 1), low, to });
    for (let j = 0; j < n && i < FOUND.length; j++) { wake(i, u, 1); was.push(i); u += s.rnd(0.6, 1.5); i += s.chance(0.3) ? 2 : 1; } if (n > 2 && s.chance(0.7)) wake(was[Math.floor(s.rnd(0, n - 1))] || 0, u + s.rnd(1.5, 3), 0.7);
  };
  /* By day, what rubs its legs: one of them sings a verse, or two of them cut each other short. When the eye closes they stop, one after the other */
  const hoppers = (s, o) => {
    const l = [at(-0.75, 1, 1), at(0.55, 0.6, 1.06), at(0.95, 0.35, 0.94), at(-0.25, 0.25, 1.03)], awake = (q, t) => { const i = l.indexOf(q), a = age(s, t); return t > q.still && (s.dark ? a < 1.5 + 2.4 * i : a > 5 + 4 * i); }; let left = 0, d = 1, A, B;
    const say = (q, t, name, k) => s.shot(name, { at: t, gain: o.hop * q.v * (k || 1), pan: q.x, rate: q.r * s.rnd(0.99, 1.01), low: Math.min(o.low || 9000, 3800 + 5000 * q.v), to: o.to }) || t + 0.2;
    s.every(5, (t) => {
      if (left > 0 && awake(A, t)) { const u = say(A, t, 'chirp', s.rnd(0.7, 1)); if (B !== A && awake(B, t) && s.chance(0.8)) say(B, t + d * s.rnd(0.36, 0.55), 'chirp', s.rnd(0.7, 1)); return --left ? d * s.rnd(0.9, 1.1) : u - t + s.rnd(2, 8); }
      A = s.pick(l); B = s.pick(l); left = 0; if (!awake(A, t)) return 1.3; if (s.chance(0.4) && age(s, t) > 25) return say(A, t, 'verse') - t + s.rnd(2, 9); left = Math.floor(s.rnd(3, 10)); d = s.rnd(1.1, 1.9); return 0.05;
    }, { first: s.rnd(1.5, 3) }); return l;
  };
  /* By night, what rubs its wings. All the far ones are one bed; before it, if one is near enough, two of the bushes' and one of the fields', each with its own idea of when to breathe. After a dusk the first of them tries three times before
     it dares. The colder it gets, the slower they are, and the lower */
  const crickets = (s, o) => {
    const far = s.gain(0, o.to || s.out), sways = s.gain(1, far), l = [at(-0.55, 1, 1), at(0.72, 0.6, 0.965), at(0.25, 0.5, 1)]; s.loop('choir').connect(s.low(Math.min(o.low || 5000, 5000))).connect(sways); s.sway(sways.gain, 0.3, 0.06);
    s.night((k, secs) => { if (secs) return s.to(far.gain, k ? o.choir : 0, k ? 40 : 7, s.now + (k ? 10 : 1)); const u = k ? clamp((age(s, s.now) - 8) / 40) : 0; far.gain.value = o.choir * u; if (k && u < 1) s.to(far.gain, o.choir, 40 * (1 - u)); });
    if (o.near) l.forEach((q, i) => { let tries = 3; s.every(1, (t) => {
      const a = age(s, t); if (!s.dark || a < 7 + 9 * i) { if (!i) tries = 0; return 0.8; } if (t < q.still) { q.end = 0; return 0.6; } if (a > 60) tries = 3;
      const sing = (dur) => s.shot(i > 1 ? 'row' : 'trill', { at: t, dur, rel: dur ? 0.02 : 0, gain: o.near * q.v, pan: q.x, rate: q.r * (1 - 0.1 * clamp(a / 1500)), low: o.low, to: o.to }) || t + 1; if (tries < 3) { sing([0.14, 0.32, 0.7][tries++]); return s.rnd(1.1, 2.4); }
      if (t > q.end) { const rest = q.end ? s.rnd(6, 30) : 0; q.end = t + rest + s.rnd(25, 80); if (rest) return rest; } return sing() - t + (i > 1 ? 0.2 : s.rnd(0.35, 0.75));
    }, { first: 0.5 + i }); }); return l;
  };
  /* In the ditch, by night: three that each say their one note, and leave room for the others */
  const ditch = (s, o) => [at(-0.5, 1, 1251), at(0.4, 0.8, 1341), at(0.8, 0.5, 1420)].forEach((q, i) => { s.every(1.44, (t) => {
    if (!s.dark || age(s, t) < 40 + 9 * i) return 2; if (t > q.end) { const rest = q.end ? s.rnd(15, 60) : s.rnd(0, 9); q.end = t + rest + s.rnd(30, 90); return Math.max(0.01, rest); } s.shot('toad', { at: t, f: q.r * s.rnd(0.997, 1.003), gain: o.toad * q.v * s.rnd(0.75, 1), pan: q.x, low: o.low || 3000, to: o.to });
  }, { even: 0.2 }); });
  const flowers = (s, o) => s.every(o.often || 38, (t) => { if (s.dark || age(s, t) < 12) return 5; s.shot(s.chance(o.big || 0.3) ? 'bumble' : 'bee', { at: t, gain: o.bee * s.rnd(0.5, 1), rate: s.rnd(0.93, 1.06), low: o.low, to: o.to }); }, { first: 6, even: 0.6 });
  /* everybody. What is not named is not heard here. Gives back who falls silent when somebody comes near */
  const life = (s, o) => { const l = (o.hop ? hoppers(s, o) : []).concat(o.choir ? crickets(s, o) : []); if (o.toad) ditch(s, o); if (o.bee) flowers(s, o); if (o.rill) { const right = s.pan(0.75); right.connect(o.to || s.out); const g = s.gain(o.rill * 0.75, right); for (const rate of [1, 0.87]) s.loop('rill', { rate }).connect(g); s.every(2.3, (t) => { s.shot('gulp', { at: t, gain: o.rill * s.rnd(0.2, 0.8), rate: s.rnd(0.8, 1.25), to: right }); }); } return l; };
  /* The visitor's hand goes through the grass, and one hears it for as long as it moves; where(x, y): how much grass there is. What sings close by keeps still for a while */
  const hands = (s, v, l, where) => { let free = 0, jump = 0; s.pointer((p, t) => {
    const k = Math.min(1, p.v) * (where ? where(p.x, p.y) : 1), x = p.x * 1.6 - 0.8; if (k < 0.04 || t < free) return; free = t + s.rnd(0.14, 0.26); s.shot('blade', { at: t, from: s.rnd(0, 4.3), dur: s.rnd(0.3, 0.55), att: 0.08, rel: 0.2, gain: v * (0.3 + 0.7 * k), rate: s.rnd(0.85, 1.15), pan: x });
    for (const q of l || []) if (k > 0.15 && Math.abs(q.x - x) < 0.4) q.still = t + s.rnd(5, 12);
    if (s.dark && x > 0.45 && k > 0.3 && t > jump) { jump = t + s.rnd(50, 200); s.shot('plop', { at: t + s.rnd(0.2, 0.7), gain: 0.05, pan: 0.75, low: 2600, rate: s.rnd(0.85, 1.15) }); }
  }); };
  /* a door that is reached for: a breath goes to it, and one of the seven strings begins */
  const reach = (s, v) => { let was = -1; s.watch((S) => { const f = S.focus === undefined ? -1 : S.focus; if (f !== was && f >= 0) { const x = S.ptr && S.w ? clamp(1.6 * S.ptr.x / S.w - 0.8, -0.8, 0.8) : 0, t = s.now + 0.02; s.shot('string', { at: t, f: FOUND[f % 7], from: 1.2, dur: 5, att: 0.8, rel: 3, gain: v, pan: x }); s.shot('blade', { at: t, from: s.rnd(0, 4), dur: 0.9, att: 0.35, rel: 0.5, gain: v, pan: x }); } was = f; }, 0.15); };

  /* Those one hardly ever hears. Each has its own time, and they never speak at once: who has something to say waits until the last one is done, and a while longer. begin() gives back how often it says it, and say(t, how often still):
     how long until the next time */
  const seldom = (w, sky, me) => {
    const open = () => (me().open === undefined ? 1 : me().open), far = (name, o) => w.shot(name, { ...o, gain: o.gain * open(), low: Math.min(o.low, me().low || 9000) });
    const who = (night, gap, first, begin) => { let left = 0, say; w.every(gap, (t) => {
      if (left > 0 && w.dark === night) { const d = say(t, --left); sky.busy = t + d + 9; return left ? d : gap * w.rnd(0.6, 1.5); } left = 0;
      if (w.dark !== night || t - sky[night ? 'dusk' : 'dawn'] < 40 || t < sky.busy || open() < 0.1) return w.rnd(3, 11); [left, say] = begin(); return 0.05;
    }, { first }); };
    who(false, 130, w.rnd(20, 50), () => { const pan = w.rnd(0.15, 0.9), gain = w.rnd(0.022, 0.042); return [Math.floor(w.rnd(3, 9)), (t) => { far('quail', { at: t, gain, pan, low: 3000 }); return w.rnd(0.96, 1.03); }]; });
    /* four notes, then five, two or three times; and one alone, as if it had begun again and thought better of it */
    who(false, 240, w.rnd(75, 150), () => { const n = Math.floor(w.rnd(4, 6)), gain = w.rnd(0.012, 0.019); return [n, (t, left) => { for (const [at, long] of left ? [[0, 1], [0.7, 1], [1.5, 0], [1.9, 0], [2.45, 0]].slice(left === n - 1 ? 1 : 0) : [[0, 0]]) far('coo', { at: t + at, gain: gain * (long ? 1 : 0.8), rate: long ? 1 : 1.03, dur: long ? 0.58 : 0.34, pan: -0.75, low: 1100, send: ['wood', 1] }); return 3; }]; });
    who(true, 190, w.rnd(80, 170), () => { const pan = w.rnd(0.2, 0.9), gain = w.rnd(0.01, 0.017), turns = uneven(w.r, 0.12); return [Math.floor(w.rnd(9, 34)), (t) => { far('crake', { at: t, gain: gain * (0.4 + 0.9 * turns(t - w.t0)), pan, low: 2400 }); return w.rnd(1.15, 1.23); }]; });
    /* it goes round, and one hears where it is each time it falls */
    who(true, 210, w.rnd(25, 60), () => { let a = w.rnd(0, TAU), n = Math.floor(w.rnd(3, 8)); const d = w.pick([-1, 1]); return [n, (t) => { a += d * w.rnd(0.5, 0.9); far('snipe', { at: t, gain: 0.03 * (0.65 + 0.35 * Math.sin(a)), pan: 0.9 * Math.cos(a), low: 1900, rate: w.rnd(0.97, 1.03), send: ['wood', 0.35] }); return w.rnd(6, 9.5); }]; });
    who(true, 1500, 200 + 400 * w.r(), () => [1, (t) => { const o = { gain: 0.032, pan: -0.7, low: 1300, send: ['wood', 1.2] }; return far('quaver', { at: far('hoot', { at: t, ...o }) + w.rnd(2.8, 4), ...o }) - t; }]);
    w.every(900, (t) => { if (!w.dark) far('apple', { at: t, gain: 0.03, pan: w.rnd(-0.9, 0.9), low: 700 }); }, { first: 300 + 300 * w.r() });
  };
  /* Whoever plays in the house. The tune, and under it for each bar a low note and a chord, the same two for so long that one stops counting; after the twenty-first bar comes a page that is not there. First the wind lies down, and then it
     begins; the first time one hears all of it, later it may stop after the first tune, or begin with it. The wind has a little to say in it, for each hand by itself: now the tune is nearer, and now the bass. A cold night carries it farther,
     because the air over the grass bends it down again. me().house: { v: how near, low: what the air leaves, x: where, keep: how much always arrives, wind: what weather gave back, lull: how strong the wind still is meanwhile, from: at which
     bars one may begin, stops: how often after the first tune, after: seconds on this screen, late: and in this world, pause: [least, most] } */
  const TUNE = K.line('r:13 f#5:1 a5 g5 f#5 c#5 b4 c#5 d5 a4:3 f#4:12 r:1 f#5:1 a5 g5 f#5 c#5 b4 c#5 d5 a4:3 c#5:3 f#5:3 e4:9').notes, LEFT = { g: ['g2', 'b3', 'd4', 'f#4'], d: ['d2', 'a3', 'c#4', 'f#4'], f: ['f#2', 'a3', 'c#4', 'f#4'], b: ['b1', 'b3', 'd4', 'f#4'], e: ['e2', 'g3', 'b3'], a: ['e2', 'b3', 'd4', 'g4'], z: ['d2', 'f3', 'a3', 'd4'] }, BARS = 'gdgdgdgdgdgdgdgdfbeaz';
  const player = (w, sky, me) => {
    const air = w.low(1400), out = w.gain(0, air), side = w.pan(-0.3), hands = [uneven(w.r, 0.13), uneven(w.r, 0.09)]; air.connect(side).connect(w.out); let i = -1, was = 0, pace = 1, wait = 0, ended = 0, whole = true, lull;
    w.watch(() => { const h = me().house, v = h ? h.v * (w.dark ? 1.1 : 1) : 0; if (v !== was) { was = v; w.to(out.gain, v, 3); if (h) { w.to(air.frequency, h.low * (w.dark ? 1.2 : 1), 3); w.to(side.pan, h.x, 3); } } }, 0.3);
    w.every(1, (t) => {
      const h = me().house; if (!h) { if (i >= 0) { i = -1; ended = t; wait = 20; } lull = 0; return 1; }
      /* the wind lies down first, and then one hears that somebody plays */
      if (i < 0) { if (t < w.h.cur.t0 + h.after || t < w.t0 + h.late || t < ended + wait || t < sky.busy) return 1; i = whole ? h.from[0] : w.pick(h.from); pace = w.rnd(0.94, 1.05); (lull = h.wind)(h.lull, 4); sky.plays = t + 9; return 4; }
      if (lull !== h.wind) (lull = h.wind)(h.lull, 3);
      const n = i++, beat = pace * w.rnd(0.985, 1.02) * ({ 3: 1.03, 7: 1.05, 11: 1.12, 15: 1.05, 19: 1.06, 20: 1.25 }[n] || 1), [low, ...chord] = LEFT[BARS[n]];
      /* the pedal is held for a bar, so whatever was struck in it goes on to its end */
      const put = (name, b, len, v, hand, late, low) => { const at = t + b * beat + late, m = K.num(name); w.shot('key', { at, f: hz(m) * (1 + 0.0012 * Math.sin(m * 12.9)), dur: Math.max(len, 3 - b) * beat + 0.45, rel: 0.4, gain: v * lerp(h.keep, 1, clamp(1.8 * hands[hand](at - w.t0) - 0.4)) * w.rnd(0.9, 1.08), low, to: out, send: ['parlour', 0.35 * was] }); };
      const loud = (n > 7 && n < 12) || n > 16 ? 1.2 : 1; put(low, 0, 3, 0.4 * loud, 1, 0); chord.forEach((q, j) => put(q, 1, 2, 0.225 * loud, 1, 0.025 + 0.013 * j + 0.012 * w.r(), w.rnd(1000, 1500))); for (const q of TUNE) if (q.at >= 3 * n && q.at < 3 * n + 3) put(q.n, q.at - 3 * n, q.dur, 0.58 * (1 + 0.02 * Math.max(-4, K.num(q.n) - 74)), 0, 0.02 * w.r());
      sky.plays = t + 3 * beat + 4; sky.busy = sky.plays + 12; sky.hold = (n > 0 && n < 8) || (n > 8 && n < 19) ? t + 3 * beat + 0.7 : 0; const end = n === 20 || (n === 11 && !whole && w.chance(h.stops)); if (end) { i = -1; whole = false; ended = t + 3 * beat; wait = w.rnd(...h.pause); lull(1, 14); } return 3 * beat + (n === 11 && !end && !whole ? w.rnd(0, 3) : 0);
    }, { first: 1 });
  };

  return {
    level: 1.25,
    bakes: { sward, gust: K.some(3, gust), blade: K.scatter(5, { grain: blade, n: 2600, rate: 16000, each: (r) => { const by = r() < 0.4; return { gain: by ? Math.pow(r(), 3) : 0.2 * r(), rate: 0.65 + 0.6 * r(), grain: by ? near(r) : far(r) }; } }), part: K.some(2, part), choir, trill: [trill(32), trill(20), trill(26)], row, chirp: K.some(3, chirp), verse: K.some(2, verse),
      bee: [flies(6.5, 232, 0.95, 1.6, [[0, -6, 3, 1], [2.6, -0.5, 1, 1], [3.4, 0.4, 0.9, 1], [6.4, 7, 2.6, 1], [6.5, 7, 2.6, 1]]), flies(7.6, 224, 0.95, 1.6, [[0, 7, 4, 1], [2.4, 1.1, 1.1, 1], [2.9, 0.8, 0.9, 0], [4.6, 0.8, 0.9, 1], [7.4, -6, 4, 1], [7.6, -7, 4, 1]])],
      bumble: [flies(8.4, 158, 0.8, 1.2, [[0, -4, 2, 1], [1.8, -0.6, 0.6, 1], [2.3, -0.5, 0.5, 0], [4.1, -0.5, 0.5, 1], [5, 0.5, 0.5, 1], [5.3, 0.5, 0.45, 0], [6.2, 0.5, 0.45, 1], [8.2, 5, 3, 1], [8.4, 5, 3, 1]])], beetle: [flies(2.2, 88, 0.55, 2.4, [[0, 0.2, 0.5, 1], [0.35, 0.3, 0.5, 1], [2.1, 3.5, 3.5, 1], [2.2, 4, 4, 1]])],
      toad, hoot, quaver, string, steps: K.some(2, steps), bites: K.some(2, bites), poppy: K.some(3, poppy), leaf: K.some(3, leaf), drop: K.some(4, drop), apple, blown, settle, calls: [calls(165, 1.15, 5, 0.17), calls(238, 0.8, 8, 0.11), calls(333, 0.95, 3, 0.21)], answers: K.at([131, 176], answers), rolls, snipe: K.some(2, snipe), crake, quail, coo, rill, gulp, plop, key, soil, digs: K.some(2, digs), sleeper: K.some(2, sleeper), shiver: K.some(3, shiver) },
    rooms: { wood: { size: 95, t: 1.9, tone: 820, near: 0, lines: 4 }, parlour: { size: 7, t: 0.75, tone: 1300, near: 0, lines: 4 } },

    /* When the eye turned, who is seldom heard, and until when somebody plays */
    always(w) {
      const sky = { dusk: -1e9, dawn: -1e9, busy: 0, plays: -1e9, hold: -1e9 }, me = () => (w.h.cur && w.h.cur.me) || {}; w.night((k, secs) => { if (secs) sky[k ? 'dusk' : 'dawn'] = w.now; }); seldom(w, sky, me); player(w, sky, me); return sky;
    },

    scenes: {
      /* At the height of the grass, with the φ before one. The fronts come from the left; a bee has something to do; who sings, sings to both sides; and the harp */
      home(s) {
        const wind = weather(s, { sward: 0.085, gust: 0.2, lies: 1900, hear: harp(s, 0.029) }); hands(s, 0.07, life(s, { hop: 0.1, choir: 0.046, near: 0.02, toad: 0.026, bee: 0.12, rill: 0.032 }), (x, y) => clamp((y - 0.4) / 0.2)); reach(s, 0.035); return { house: { v: 0.14, low: 1500, x: -0.35, keep: 0.75, wind, lull: 0.75, from: [4, 4, 12], stops: 0.7, after: 40, late: 240, pause: [480, 760] } };
      },
      /* Under the fern, with an ear on the paper: the meadow is somewhere above. A frond moves when a front goes over, small feet are on their way across the page, and at its edge somebody eats */
      book(s) {
        const over = s.low(700); over.connect(s.out); weather(s, { to: over, sward: 0.16, gust: 0.28, hear: (t, k) => { s.shot('leaf', { at: t + s.rnd(1.6, 2.4), gain: 0.05 * k, rate: s.rnd(0.6, 0.8), pan: -0.8, low: 3200 }); s.shot('leaf', { at: t + s.rnd(3, 3.8), gain: 0.06 * k, rate: s.rnd(0.6, 0.8), pan: 0.8, low: 3200 }); } });
        life(s, { to: over, choir: 0.15 });
        s.every(19, (t) => { const d = s.pick([-1, 1]), n = Math.floor(s.rnd(1, 4)); let u = t, x = s.rnd(0.1, 0.6) * -d; for (let i = 0; i < n; i++, x += 0.3 * d) u = (s.shot('steps', { at: u, gain: 0.05, rate: s.rnd(0.92, 1.1), pan: x }) || u) + s.rnd(0.1, 1.6); return u - t + s.rnd(6, 28); }, { first: 4 });
        s.every(27, (t) => { let u = t; for (let i = Math.floor(s.rnd(2, 5)); i > 0; i--) u = (s.shot('bites', { at: u, gain: 0.03, rate: s.rnd(0.94, 1.08), pan: 0.7, low: 5000 }) || u) + s.rnd(0.3, 1.2); return u - t + s.rnd(8, 40); }, { first: 11 });
        return { low: 2400, open: 0.6 };
      },
      /* Among the poppies: those that are over already rattle, and a front goes along the row from head to head. Who reads on walks on */
      archive(s) {
        const sing = harp(s, 0.021); weather(s, { sward: 0.1, gust: 0.18, hear: (t, k) => { [[-0.7, 1.3], [0.05, 2.5], [0.7, 3.6]].forEach(([x, late], i) => { if (s.chance(k)) s.shot('poppy', { at: t + late + s.rnd(0, 0.4), gain: 0.05 * k * s.rnd(0.6, 1), pan: x, rate: [1, 0.9, 1.08][i], low: 5000 }); }); sing(t, k); } });
        hands(s, 0.06, life(s, { hop: 0.06, choir: 0.048, near: 0.012, toad: 0.02, bee: 0.05, big: 0.8, rill: 0.022 })); let was = 0, free = 0; s.watch((S) => { const k = S.scrollK || 0, d = Math.abs(k - was); if (d < 0.004 || s.now < free) return; was = k; free = s.now + 0.5; s.shot('blade', { at: s.now + 0.02, from: s.rnd(0, 4), dur: 0.55, att: 0.12, rel: 0.35, gain: 0.05, rate: s.rnd(0.75, 0.9), pan: s.rnd(-0.3, 0.3) }); }, 0.15); return { open: 0.8 };
      },
      /* On one's back between the daisies, a blade at each ear, and nobody over one but the wind. What has wings sits down on a flower close by, and thinks about it */
      wall(s) {
        const above = s.high(420); above.connect(s.out); weather(s, { to: above, sward: 0.12, gust: 0.19, hear: (t, k) => { for (const x of [-0.95, 0.95]) s.shot('blade', { at: t + 1.7 + 1.1 * x, from: s.rnd(0, 1), dur: 3.2, att: 1.1, rel: 1.7, gain: 0.08 * k, rate: s.rnd(0.7, 0.85), pan: x }); } });
        hands(s, 0.08, life(s, { hop: 0.055, choir: 0.05, near: 0.02, bee: 0.09, often: 15, big: 0.45 })); return {};
      },
      /* As small as an insect: an ear against a stem. The wind is what the stem makes of it; and through the stem they talk with each other, a whine and some knocks, and after a moment somebody who answers. A ladybird takes off */
      forum(s) {
        const stem = s.high(90), way = [[190, 3, 9], [430, 4, 8], [840, 4, 7]].reduce((n, [f, q, d]) => n.connect(s.peak(f, q, d)), stem).connect(s.low(1500)); way.connect(s.out); weather(s, { to: stem, sward: 0.088, gust: 0.13 });
        s.every(16, (t) => { const n = s.rnd(1, 4), one = s.pick([165, 238, 333]); let u = t; for (let i = 0; i < n; i++) { const x = s.rnd(-0.4, 0.4), z = s.shot('calls', { at: u, f: one, gain: 0.05, pan: x, to: stem }); if (!z) return 2; if (s.chance(0.6)) s.shot('answers', { at: z - 0.1 + s.rnd(0, 0.2), f: s.rnd(125, 180), gain: 0.05, pan: -x, to: stem }); if (s.chance(0.25)) s.shot('rolls', { at: z + s.rnd(0.6, 1.4), gain: 0.035, pan: s.rnd(-0.8, 0.8), to: stem }); u = z + s.rnd(1.5, 4); } return u - t + s.rnd(3, 15); }, { first: 3 });
        s.every(55, (t) => { if (!s.dark) s.shot('beetle', { at: t, gain: s.rnd(0.05, 0.1), rate: s.rnd(0.9, 1.1), pan: s.rnd(-0.5, 0.3) }); }, { first: 20 }); life(s, { to: stem, choir: 0.04 }); return { low: 1500, open: 0.35 };
      },
      /* Under the stem of the bells, in the shade, with a wind that has not much to say. This is where one listens: here one is nearest to the open window, and may hear all of it, from the first bar to the last. In between there is the harp */
      music(s) { const wind = weather(s, { sward: 0.1, gust: 0.17, lies: 1400, hear: harp(s, 0.024, { x: 0.35, low: 2600 }) }); life(s, { choir: 0.036, low: 3000 }); return { open: 0.5, house: { v: 0.23, low: 3200, x: -0.15, keep: 0.75, wind, lull: 0.5, from: [0, 0, 4, 12], stops: 0.25, after: 1.5, late: 0, pause: [25, 80] } }; },
      /* The meadow from below. At the door one still hears it; with each chamber there is more earth over one, and the wind is only what it does with the mouth of the hole. Crumbs fall; a mole digs, and waits; and at the bottom somebody sleeps */
      descent(s, o) {
        const deep = (o) => clamp((o.chamber || 0) / 9), cut = (k) => 2600 * Math.pow(130 / 2600, Math.pow(k, 0.6)), me = { low: 0, open: 0 }; let k = deep(o); const earth = s.low(cut(k)), up = s.gain(lerp(1, 1.6, k), s.out); earth.connect(up);
        const hole = s.gain(0, s.gain(0.5, s.out)), air = s.noise('pink'); air.connect(s.gain(0.5, s.tube({ f: LOW, shut: true, t: 0.7, tone: 760 }, hole))); weather(s, { to: earth, sward: 0.09, gust: 0.2, hear: (t, v) => { s.to(hole.gain, v * lerp(0.4, 2.6, k), 1.6, t + 1.4); s.then(hole.gain, lerp(0.05, 0.6, k), 3, t + 3.6); } }); life(s, { to: earth, choir: 0.065 });
        s.every(1.3, (t) => { const v = s.r(); s.shot('soil', { at: t, from: s.rnd(0, 7), dur: s.rnd(0.25, 1.9), att: 0.01, rel: 0.1, gain: lerp(0.008, 0.045, k) * (0.25 + 0.75 * v * v), rate: s.rnd(0.7, 1.25), pan: s.rnd(-0.8, 0.8) }); });
        s.every(17, (t) => { if (k < 0.2 || k > 0.85) return 3; s.shot('digs', { at: t, gain: s.rnd(0.03, 0.12), rate: s.rnd(0.85, 1.05), pan: s.rnd(-0.7, 0.7), low: s.rnd(500, 1800) }); }, { first: 4 }); s.every(4.3, (t) => { if (k < 0.75) return 2; s.shot('sleeper', { at: t, gain: 0.09 * (k - 0.5), pan: 0.3, low: 1700 }); }, { even: 0.08, first: 2 });
        me.low = cut(k) + 500; me.open = 0.8 - k; me.go = (o, secs) => { k = deep(o); me.low = cut(k) + 500; me.open = 0.8 - k; s.to(earth.frequency, cut(k), secs); s.to(up.gain, lerp(1, 1.6, k), secs); }; return me;
      },
      /* Inside a daisy that has closed for the night: the meadow is on the other side of the petals. Dew falls on them. Somebody has stayed in here, and shivers to keep warm */
      gate(s) {
        const petals = s.low(850), thin = s.high(230); petals.connect(thin).connect(s.out); weather(s, { to: petals, sward: 0.158, gust: 0.29, hear: harp(s, 0.035, { to: petals }) }); life(s, { to: petals, choir: 0.15 });
        s.every(6, (t) => { s.shot('drop', { at: t, gain: s.rnd(0.03, 0.09), rate: s.rnd(0.85, 1.15), pan: s.rnd(-0.8, 0.8) }); return s.chance(0.25) ? s.rnd(0.2, 0.6) : undefined; }, { first: 1.5 }); s.every(15, (t) => { s.shot('shiver', { at: t, gain: s.rnd(0.03, 0.06), rate: s.rnd(0.92, 1.05), pan: 0.4, low: 1800 }); return s.chance(0.5) ? s.rnd(1.7, 2.6) : undefined; }, { first: 5 }); return { low: 1100, open: 0.5 };
      },
    },

    events: {
      /* The meadow grows through what was there, from the foot of the φ to both sides, and under it a string has begun */
      arrive(e) { for (let i = 0; i < 9; i++) e.shot('blade', { at: e.t0 + 0.05 + 0.3 * i, from: e.rnd(0, 3.5), dur: 1.2, att: 0.5, rel: 0.6, gain: 0.03 + 0.007 * i, pan: (i % 2 ? 1 : -1) * i / 9 }); e.shot('string', { at: e.t0, f: FOUND[0], gain: 0.05, pan: 0.3 }); },
      /* one goes through the grass */
      door(e, me) { e.shot('part', { at: e.t0, gain: 0.14, rate: e.rnd(0.9, 1.08), low: me.low }); },
      /* seeds come down, and it is a picture */
      coalesce(e, me) { e.shot('settle', { at: e.t0, gain: 0.2, low: me.low }); },
      /* somebody blows at a dandelion */
      dissolve(e, me) { e.shot('blown', { at: e.t0, gain: 0.14, low: me.low }); },
      impact(e, me) { e.shot('apple', { at: e.t0, gain: 0.12, low: me.low }); },
      turn(e, me) { e.shot('leaf', { at: e.t0, gain: 0.09, rate: e.rnd(0.85, 1.15), low: me.low && me.low * 2 }); },
      /* a front that comes at once, and everything the harp has */
      swell(e, me) { e.shot('gust', { at: e.t0, from: 0.8, att: 0.3, rate: 1.1, gain: 0.17, low: me.low }); harp(e, 0.045)(e.t0 - 1.6, 1.15); },
      passage(e, me) { e.shot('blade', { at: e.t0, from: e.rnd(0, 3.5), dur: 1.1, att: 0.4, rel: 0.6, gain: 0.05, pan: e.rnd(-0.4, 0.4), low: me.low }); },
      /* The eye. At dusk the wind lies down: one long breath that gets darker; and before the first cricket there is a moment in which nobody is there. In the morning it gets up again */
      shift(e, me, k) { e.shot('gust', { at: e.t0, rate: k ? 0.72 : 1.12, gain: k ? 0.12 : 0.16, low: Math.min(me.low || 9000, k ? 1500 : 9000) }); if (!k) e.shot('string', { at: e.t0 + 3, f: FOUND[4], gain: 0.03, pan: 0.5, low: 3000 }); },
    },
  };
};
