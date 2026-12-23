/* ---------- what the street sounds like ----------
   The mains is the subject, and it is not behind the pictures, it is what they are of: every screen is another thing that hangs on it, close, steady, and is cut off dead when the picture changes. The iron on the pole, a tube light,
   machines asleep, television sets that have their own idea of how long a fiftieth of a second is, all the lines at once, the loop of hum in an amplifier, what stands under the street, a house phone that somebody has picked up.
   What is not electric is only the wind in the wires and the air; so when the current goes away for a moment, that is what is left. (Where the numbers are from: SOURCES.md) */
const SOUND = (K) => {
  const { lerp, clamp, db, sift, hiss } = K, TAU = 2 * Math.PI;

  /* ---------- drawn by hand ---------- */
  /* what a line does to a voice that is too loud for it: v is how loud it is on the average */
  const level = (d, v) => { let s = 0, n = 0; for (const x of d) if (Math.abs(x) > 1e-4) { s += x * x; n++; } const k = v / Math.sqrt(s / (n || 1)); for (let i = 0; i < d.length; i++) d[i] = Math.tanh(d[i] * k * 12) / 12; };
  /* a line between 0 and 1 that goes up and down by chance, about `hertz` times a second, and ends where it began */
  const drift = (r, hertz, secs) => { const n = Math.max(3, Math.round(hertz * secs)), u = Array.from({ length: n }, r); return (t) => { const x = t / secs * n, a = Math.floor(x), k = x - a; return u[a % n] + (u[(a + 1) % n] - u[a % n]) * k * k * (3 - 2 * k); }; };
  /* noise that is as strong in every octave */
  const pink = (D, r) => { let a = 0, b = 0, c = 0; for (let i = 0; i < D.length; i++) { const w = r() * 2 - 1; a = 0.99765 * a + w * 0.099; b = 0.963 * b + w * 0.2965; c = 0.57 * c + w * 1.0527; D[i] = a + b + c + w * 0.18; } };
  /* how much of the air at an edge gives way in each hundredth part of a second: most of it where the wave is at its height */
  const edge = (sr, low, high, sharp) => Float32Array.from({ length: sr / 100 }, (_, i) => low + high * Math.pow(0.5 + 0.5 * Math.cos(TAU * i / (sr / 100)), sharp));
  /* THE HUM. The iron of a transformer grows and shrinks a hundred times a second, and whatever it is screwed to has its say in it: so it is not a tone but a wall, the hundred and all its overtones, and which of them are strong is
     what tells one from another. of: how strong each multiple of f is, in decibels, as it was measured beside real ones; c, q: where the low ones begin (so that they do not all stand up at once); the high ones do stand up at
     once, and that is the edge on it, a hundred times a second. Each has a small slow life of its own, as what comes through moving air has; the whole never gets louder or softer. damp: the air that gives way at each peak;
     horn: [from, to, how hard it is driven], where it comes out of something small. Every twentieth of a second one round of the wave is drawn, as it is then, and between two of them one goes over into the other */
  const mains = (secs, of, o) => K.draw(secs, function* (d, sr, r) {
    const F = o.f || 100, P = sr / F, n = d[0].length, H = sr / 20, N = n / H, round = (P) => Float32Array.from({ length: P }, (_, i) => Math.cos(TAU * i / P)), C = round(P), odd = round(sr / 50), T = d.map(() => new Float32Array(N * P)), y = hiss(n, r), e = edge(sr, 0.4, 1.6, 4), half = sr / 100;
    for (let k = 1; k <= of.length && F * k < sr * 0.47; k++) {
      const h = F * k / 100, a = db(of[k - 1]), far = Math.min(1, 0.2 + h * 0.05), loud = drift(r, 0.15 + 0.03 * h, secs), turn = drift(r, 0.1 + 0.02 * h, secs), p = h < 8 ? o.q * h * h + o.c * h : o.at || 0, x = d[1] ? 0.5 + (r() - 0.5) * 0.7 * Math.min(1, h / 4) : 0, side = [Math.sqrt(1 - x), Math.sqrt(x)]; if (a < 0.002) continue;
      for (let q = 0; q < N; q++) { const g = a * db(8 * far * (loud(q / 20) - 0.5)), u = p + 1.6 * far * (turn(q / 20) - 0.5); T.forEach((t, c) => { const v = g * side[c] * Math.cos(u), w = g * side[c] * Math.sin(u); for (let j = q * P, z = j + P, m = 0, l = P / 4; j < z; j++) { t[j] += v * C[m] + w * C[l]; m += k; if (m >= P) m -= P; l += k; if (l >= P) l -= P; } }); } if (k % 4 === 0) yield;
    }
    for (let c = 0; c < d.length; c++) {
      const D = d[c], t = T[c]; if (c) y.set(hiss(n, r)); sift(y, sr, 'high', 160, 0.5); yield; sift(y, sr, 'low', 2300, 0.5); yield; let v = 1;
      for (let q = 0, i = 0; q < N; q++) for (let j = 0, a = q * P, b = (q + 1) % N * P; j < H; j++, i++) { const m = i % P, u = i % half; if (u === 0) v = (0.5 + r()) * o.damp; D[i] = (t[a + m] + (t[b + m] - t[a + m]) * j / H + y[i] * v * e[u]) * (1 + 0.02 * odd[i % (2 * half)]); } yield;
      if (o.horn) { const [lo, hi, v] = o.horn; for (let i = 0; i < n; i++) D[i] = Math.tanh(D[i] * v) / v; sift(D, sr, 'high', lo, 0.9); yield; sift(D, sr, 'low', hi, 0.8); yield; }
    }
  }, { loop: true, whole: true, rate: 16000, ch: o.ch || 1 });
  /* and when it is damp, much more of that: the same in every octave, from seven hundred hertz up */
  const fry = K.draw(5.3, function* (d, sr, r) { const e = edge(sr, 0.3, 1.7, 5), half = sr / 100; for (const D of d) { pink(D, r); yield; let v = 1; for (let i = 0; i < D.length; i++) { const u = i % half; if (u === 0) v = 0.35 + 1.3 * r() * r(); D[i] *= v * e[u]; } yield; sift(D, sr, 'high', 700, 0.6); yield; } }, { ch: 2, loop: true, whole: true, rate: 16000 });
  /* Three wires in the wind, behind it. [hertz, a step, where, how loud]: the stronger the wind the higher, but when the whirls come near one of the tones a wire has anyway they stay there for a while, so the pitch goes in steps */
  const sing = K.draw(13, function* (d, sr, r) {
    const wind = drift(r, 0.1, 14), gust = drift(r, 0.34, 14), k = 1 - Math.exp(-TAU * 2.6 / 200), B = sr / 200; for (const [f, step, x, v] of [[171, 6.3, -0.15, 0.5], [236, 7.9, 0.3, 0.8], [322, 11, 0.65, 0.35]]) {
      const L = Math.cos((x + 1) * Math.PI / 4), R = Math.sin((x + 1) * Math.PI / 4), [D, E] = d; let a = 0, b = 0, c = 0, e = 0, C = 1, Z = 0; for (let i = 0; i < D.length; i += B) {
        const t = i / sr, u = (wind(t) * 2 - 1) * 6, m = Math.round(u), z = u - m, w = TAU * (f + step * (m + Math.sign(z) * 0.5 * Math.pow(Math.abs(2 * z), 5))) / sr, g = v * (0.35 + 0.65 * wind(t)) * (0.5 + gust(t + 0.3 + x * 0.3)), cw = Math.cos(w), sw = Math.sin(w), c0 = c, e0 = e;
        a += (r() * 2 - 1 - a) * k; b += (r() * 2 - 1 - b) * k; c += (a - c) * k; e += (b - e) * k; for (let j = 0; j < B; j++) { const p = c0 + (c - c0) * j / B, q = e0 + (e - e0) * j / B, y = (p * C - q * Z + 1.4 * ((p * p - q * q) * (C * C - Z * Z) - 4 * p * q * C * Z)) * g, h = C * cw - Z * sw; D[i + j] += y * L; E[i + j] += y * R; Z = Z * cw + C * sw; C = h; }
      } yield; }
  }, { ch: 2, loop: true, rate: 8000 });
  /* Where the voltage is near its peak the air at an insulator gives way: on one half of the wave seldom and loudly, on the other often and small */
  const snap = (i) => K.draw(0.006, (d, sr, r) => { K.ring(d[0], sr, 1500 + 520 * i, 1, 0.0022 + 0.0012 * r(), 0, 4); K.ring(d[0], sr, 3300 + 300 * i, 0.5, 0.0012, 0, 4); sift(d[0], sr, 'high', 700); });
  const spark = K.scatter(7.7, { ch: 1, rate: 24000, n: 200, grain: K.some(5, snap), each: (r) => { const h = Math.floor(r() * 770), up = h % 2; return { at: (h + 0.5 + (r() + r() - 1) * (up ? 0.16 : 0.3)) / 770, gain: (up ? 1 : 0.4) * Math.pow(r(), 3), rate: 0.75 + 0.5 * r() }; } });
  const still = K.draw(7, function* (d, sr, r) { for (const D of d) { pink(D, r); yield; sift(D, sr, 'low', 420); yield; sift(D, sr, 'high', 85); yield; } }, { ch: 2, loop: true, rate: 8000 });
  /* Laminations that are not quite tight: each half wave is a blow, and none is quite like the last. modes: what it is screwed to; air: what sizzles with it */
  const buzz = (secs, hz, modes, loose, air) => K.draw(secs, function* (d, sr, r) {
    const D = d[0], N = Math.round(secs * hz), P = Math.round(6 / hz * sr), t = new Float32Array(D.length + P), f = Array.from({ length: N }, () => 1 + loose * (r() - 0.5) - (r() < loose * 0.1 ? 0.5 : 0)), late = Array.from({ length: N }, () => (r() - 0.5) * loose * 0.0006);
    for (let h = -6; h < N; h++) { const k = (h + N) % N, s = Math.round((h / hz + late[k]) * sr) + P; if (s < 0) continue; for (const [q, a, T] of modes) K.ring(t, sr, q, a * f[k], T, 0.2, s); if (h % 40 === 0) yield; }
    if (air) { const n = hiss(t.length, r); for (let i = 0; i < n.length; i++) n[i] *= Math.pow(Math.abs(Math.sin(Math.PI * hz * (i - P) / sr)), 3); sift(n, sr, 'high', 1800); yield; sift(n, sr, 'low', 5200); yield; for (let i = 0; i < n.length; i++) t[i] += n[i] * air; }
    sift(t, sr, 'high', 50); D.set(t.subarray(P, P + D.length));
  }, { loop: true, whole: true, rate: 16000 });
  /* contacts: a reed that hits and bounces, in a small box */
  const relay = (i) => K.draw(0.09, (d, sr, r) => {
    let t = 0.001, a = 1; for (let k = 0; k < 4; k++) { const s = Math.round(t * sr); K.ring(d[0], sr, 1650 + 170 * i + 200 * r(), a, 0.016, 0, s); K.ring(d[0], sr, 2900 + 260 * r(), a * 0.45, 0.007, 0, s); K.ring(d[0], sr, 640 + 60 * i, a * 0.55, 0.035, 0, s); t += (0.0016 + 0.0022 * r()) * (1 + k * 0.4); a *= 0.42 + 0.2 * r(); }
    K.ring(d[0], sr, 270 + 14 * i, 0.5, 0.06, 0, 30); sift(d[0], sr, 'high', 180);
  });
  /* A selector in the exchange, stepping: ten steps a second, as many as somebody has dialled, and then it falls back */
  const digit = (n) => K.draw(n * 0.1 + 0.5, (d, sr, r) => {
    const D = d[0]; for (let k = 0; k < n; k++) { const s = Math.round((0.004 + k * 0.1 + (r() - 0.5) * 0.004) * sr), a = 0.6 + 0.2 * r(); K.ring(D, sr, 930 + 40 * r(), a, 0.02, 0, s); K.ring(D, sr, 410, a * 0.8, 0.045, 0, s); K.ring(D, sr, 2050 + 90 * r(), a * 0.35, 0.009, 0, s); K.ring(D, sr, 1400, a * 0.3, 0.012, 0, s + Math.round(0.034 * sr)); }
    const s = Math.round((n * 0.1 + 0.2 + 0.1 * r()) * sr); K.ring(D, sr, 230, 1, 0.09, 0, s); K.ring(D, sr, 760, 0.6, 0.04, 0, s); K.ring(D, sr, 1500, 0.3, 0.02, 0, s + 60); K.ring(D, sr, 310, 0.5, 0.07, 0, s + Math.round(0.018 * sr)); sift(D, sr, 'high', 140);
  }, { rate: 16000 });
  /* A television set, tuned to nothing: the picture is swept sixty times a second (59.94, to be exact, where the mains has fifty), and each time the beam flies back the cabinet gets a knock. One round of it, for the box number i */
  const sweep = (i, r) => { const box = [[190 + 40 * i, 2], [430 + 70 * i, 3.5], [780 + 90 * i, 4]], N = 1024, t = new Float32Array(N + 1); for (let k = 1; k <= 40; k++) { const f = 60 * k, a = box.reduce((s, [b, q]) => s + 1 / Math.hypot(1, q * (f / b - b / f)), 0.12) / Math.hypot(1, f / 1500), p = 0.4 * r() - 0.5 * k; for (let j = 0; j <= N; j++) t[j] += a * Math.sin(TAU * k * j / N + p); } return t; };
  const set = (i) => K.draw(1, (d, sr, r) => { const D = d[0], t = sweep(i, r); for (let j = 0; j < D.length; j++) D[j] = t[Math.floor(j * 60 / sr * 1024) % 1024]; }, { loop: true, whole: true, rate: 16000 });
  /* a heap of them: each sweeps a little faster or slower than the next, and they drift through one another and through the mains they all hang on. list: [turns too many in thirteen seconds, where, how loud] */
  const heap = (list) => K.draw(13, function* (d, sr, r) {
    for (let i = 0; i < list.length; i++) { const [k, x, v] = list[i], t = sweep(i % 3, r), w = (779 + k) / 13 / sr * 1024, l = v * Math.cos((x + 1) * Math.PI / 4), z = v * Math.sin((x + 1) * Math.PI / 4), life = drift(r, 0.2, 13); let p = r() * 1024, g = 1; for (let j = 0; j < d[0].length; j++) { if (j % 160 === 0) g = 0.75 + 0.5 * life(j / sr); const a = p | 0, y = (t[a] + (t[a + 1] - t[a]) * (p - a)) * g; d[0][j] += y * l; d[1][j] += y * z; p += w; if (p >= 1024) p -= 1024; } yield; }
    const h = Float32Array.from({ length: 160 }, (_, j) => [2.2, 0.5, 1.6, 0.4, 0.9, 0.7, 0.5].reduce((s, a, k) => s + a * Math.sin(TAU * (k + 1) * j / 160 + k), 0)); for (const D of d) for (let j = 0; j < D.length; j++) D[j] += h[j % 160];
  }, { ch: 2, loop: true, whole: true, rate: 16000 });
  /* and their snow: noise, with a dark bar in it that is the sweep again */
  const snow = K.draw(5, function* (d, sr, r) { const n = Math.round(sr / 10), t = hiss(d[0].length + n, r); for (let i = 0; i < t.length; i++) { const p = (i * 60 / sr) % 1; t[i] *= p < 0.08 ? 0.25 : 0.75 + 0.25 * p; } yield; sift(t, sr, 'high', 520, 0.6); yield; sift(t, sr, 'low', 3300, 0.6); yield; d[0].set(t.subarray(n)); }, { loop: true, whole: true, rate: 16000 });
  /* A fan: its blades as a tone with overtones, one of them bent so that the turn itself is heard, and the air it moves; then everything that is too regular in it is taken away. list: [speed, how loud] of those that turn together */
  const fan = (secs, ch, list) => K.smear(secs, { ch, win: 0.7, of: K.draw(2.6, function* (d, sr, r) {
    const D = d[0], a = hiss(D.length, r); sift(a, sr, 'low', 700); yield; for (const [q, v] of list) for (let i = 0; i < D.length; i++) { const t = i / sr * q, turn = 1 + 0.35 * Math.cos(TAU * 200 / 7 * t); D[i] += v * ((Math.sin(TAU * 200 * t) + 0.42 * Math.sin(TAU * 400 * t + 1) + 0.16 * Math.sin(TAU * 600 * t) + 0.12 * Math.sin(TAU * 1000 * t)) * 0.2 * turn + a[i] * 0.7 * (1 + 0.4 * Math.sin(TAU * 200 * t))); } sift(D, sr, 'high', 90); }, { rate: 8000 }), rate: 8000 });
  /* the arm of a disk that looks for something, inside a cabinet */
  const seek = (i) => K.draw(0.3 + 0.16 * i, (d, sr, r) => { const D = d[0]; let t = 0.004, n = 0; while (t < 0.24 + 0.16 * i) { const s = Math.round(t * sr), a = 0.35 + 0.65 * r(); K.ring(D, sr, 1180 + 60 * i, a * 0.5, 0.008, 0, s); K.ring(D, sr, 520, a, 0.02, 0, s); K.ring(D, sr, 205, a * 0.8, 0.045, 0, s); t += r() < 0.16 ? 0.05 + 0.07 * r() : 0.011 + 0.007 * (n % 3) * r(); n++; } }, { rate: 16000 });
  /* Two people on another line. They have pitch, breath and turns, and no words: where a word would be there are only its vowels, by chance */
  const chat = (r, secs) => {
    const line = [[0, 120, 'e', 0]]; let t = 0.3, who = 0; while (t < secs - 1.2) {
      const low = who % 2 ? 196 : 112, end = Math.min(secs - 0.8, t + 0.5 + 2.1 * r()), t0 = t, up = r() < 0.25; while (t < end) { const u = (t - t0) / (end - t0), l = 0.09 + 0.15 * r() * (r() < 0.2 ? 2 : 1), f = low * (1.16 - 0.24 * u + (up && u > 0.8 ? 0.3 : 0) + 0.2 * (r() - 0.4)); line.push([t, f, 'n', 0.12 * r()], [t + 0.035, f, 'aeiou'[Math.floor(r() * 5)], 0.55 + 0.45 * r()]); t += l; }
      line.push([t, low * 0.9, 'e', 0]); t += r() < 0.3 ? 1 + 1.6 * r() : 0.25 + 0.4 * r(); who += r() < 0.7 ? 1 : 0;
    } return line; };
  /* On a carrier line the neighbour's speech comes through upside down: what was low is high, and what was high is low. This is what makes it so that nobody can ever understand it */
  const chatter = K.draw(13, function* (d, sr, r) {
    const D = d[0], q = K.sung({ secs: 13, line: chat(r, 13), glide: 0.05, vib: [5, 0], rough: 0.8, breath: 0.2, tilt: 3400 }); yield* q.draw(d, sr, r); sift(D, sr, 'high', 1100, 0.6); yield; sift(D, sr, 'high', 420); yield;
    for (let i = 0; i < D.length; i++) D[i] *= Math.cos(TAU * 3500 * i / sr); yield; sift(D, sr, 'low', 2500, 0.54); yield; sift(D, sr, 'low', 2500, 1.3); yield; sift(D, sr, 'high', 350, 0.8); level(D, 0.05);
  }, { loop: true, rate: 16000 });
  /* THE EVENING CHIME. At dusk the town plays a few bars over its loudspeakers, to see that they still work and that the children go home. They stand on poles, one here, one there, and what they play is a slow movement by a
     foreigner. A switch, the carrier with its hiss, bells that are none, through a horn that has only the middle of them; a tape that has done this every evening for thirty years; and the air, that takes it away and brings it back */
  const largo = K.line('f5:3/4 ab5:1/4 ab5:1 f5:3/4 eb5:1/4 db5:1 | eb5:3/4 f5:1/4 ab5:3/4 f5:1/4 eb5:2 | f5:3/4 ab5:1/4 ab5:1 f5:3/4 eb5:1/4 db5:1 | eb5:1/2 f5 eb5:3/4 db5:1/4 db5:2');
  const chime = K.draw(22, function* (d, sr, r) {
    const D = d[0], n = D.length, t = new Float32Array(n + 64), y = hiss(n, r), air = drift(r, 0.35, 22), bell = [[1, 1, 2.4], [2, 0.5, 1.3], [3.01, 0.3, 0.7], [4.2, 0.12, 0.3]]; for (const q of largo.notes) for (const [k, a, T] of bell) K.ring(t, sr, K.hz(q.n) * 0.992 * k, a * (0.85 + 0.3 * r()), T, 0, Math.round((1.5 + q.at * 1.06) * sr)); yield;
    for (let i = 0; i < n; i++) { const u = i / sr, x = Math.max(0, i - sr * (0.0013 + 0.0012 * Math.sin(TAU * 0.55 * u) + 0.00004 * Math.sin(TAU * 6.1 * u))), a = x | 0; D[i] = Math.tanh((t[a] + (t[a + 1] - t[a]) * (x - a)) * 0.9) + y[i] * 0.02; } yield;
    K.ring(D, sr, 900, 0.5, 0.012, 0, Math.round(0.2 * sr)); K.ring(D, sr, 700, 0.6, 0.015, 0, Math.round(21.5 * sr)); for (let i = 0; i < n; i++) if (i < 0.2 * sr || i > 21.52 * sr) D[i] = 0;
    sift(D, sr, 'high', 480, 0.9); yield; sift(D, sr, 'low', 2500, 0.8); yield; const b = sift(D.slice(), sr, 'band', 1150, 2.5); for (let i = 0; i < n; i++) D[i] = (D[i] + b[i] * 0.9) * (0.35 + 0.65 * air(i / sr));
  }, { rate: 8000 });
  const breath = (i) => K.draw(3.6, (d, sr, r) => {
    const D = d[0], n = hiss(D.length, r), m = hiss(D.length, r), a = 1.15 + 0.15 * i, b = a + 0.25; sift(n, sr, 'band', 1500 + 120 * i, 0.8); sift(m, sr, 'band', 620 + 40 * i, 1.1); let w = 0;
    for (let k = 0; k < D.length; k++) { const t = k / sr, x = t < a ? Math.sin(Math.PI * Math.pow(t / a, 1.3)) : 0, y = t > b ? Math.exp(-(t - b) * 1.5) * Math.min(1, (t - b) / 0.12) : 0; w += (r() - 0.5) * 0.02 - w * 0.002; D[k] = (n[k] * x * 0.8 + m[k] * y * 1.6 + n[k] * y * 0.35) * (1 + w) * Math.min(1, (3.6 - t) * 3); }
  }, { rate: 16000 });
  /* a moth that wants to be where the light is: some forty beats a second, and now and then the glass */
  const moth = (i) => K.draw(1.5, (d, sr, r) => { const D = d[0]; let t = 0.02; while (t < 1.4) { const s = Math.round(t * sr), a = Math.sin(Math.PI * t / 1.45) * (0.35 + 0.65 * r()); K.ring(D, sr, 190 + 80 * r(), a, 0.016, 0, s); K.ring(D, sr, 1100 + 900 * r(), a * 0.2, 0.004, 0, s); t += (1 + 0.3 * (r() - 0.5)) / (34 + 6 * i); if (r() < 0.08) { K.ring(D, sr, 1840 + 90 * i, 0.3 + 0.4 * r(), 0.022, 0, s + 90); K.ring(D, sr, 3110, 0.2, 0.012, 0, s + 90); t += 0.02 + 0.09 * r(); } } sift(D, sr, 'high', 130); }, { rate: 16000 });
  /* one of the crows leaves the cable */
  const wings = (i) => K.draw(2.6, function* (d, sr, r) {
    const D = d[0], lo = sift(hiss(D.length, r), sr, 'band', 330 + 40 * i, 0.7), hi = sift(hiss(D.length, r), sr, 'band', 1900, 0.7), e = new Float32Array(D.length); yield; let t = 0.05; for (let n = 0; t < 2.2; n++) { const a = Math.exp(-t * 1.3) * (0.7 + 0.3 * r()), w = 0.045 + 0.01 * r(); for (let j = Math.max(0, Math.floor((t - 3 * w) * sr)); j < Math.min(D.length, (t + 3 * w) * sr); j++) e[j] += a * Math.exp(-Math.pow((j / sr - t) / w * (j / sr > t ? 1 : 1.6), 2)); t += 0.15 + 0.012 * n + 0.02 * r(); } yield;
    for (let j = 0; j < D.length; j++) D[j] = lo[j] * e[j] * 2 + hi[j] * e[j] * e[j] * 0.7;
  }, { rate: 16000 });
  /* a coil that shakes what is round it: the pull goes with the square of the current, so twice for each wave; cur(t) is the current, modes what is shaken */
  const pull = (secs, cur, modes, body) => K.draw(secs, function* (d, sr) {
    const D = d[0]; for (let h = 0; h < secs * 100; h++) { const t = h / 100, a = Math.pow(cur(t), 2); if (a > 1e-4) for (const [f, g, T] of modes) K.ring(D, sr, f, a * g, T, 0, Math.round((t + 0.0025) * sr)); if (h % 30 === 29) yield; }
    for (let i = 0; i < D.length; i++) { const t = i / sr, a = Math.pow(cur(t), 2); D[i] = (D[i] + body * a * (-Math.cos(TAU * 100 * t) + 0.4 * Math.cos(TAU * 200 * t + 1) + 0.22 * Math.cos(TAU * 300 * t))) * Math.min(1, (secs - t) * 6); }
  }, { rate: 16000 });

  /* ---------- the things themselves ---------- */
  /* one of the walls on the screen's bench: [the bake, how loud, where, its speed]. Returns its strength */
  const wall = (s, to, name, v, x, rate) => { const g = s.gain(v), l = s.loop(name, { rate: rate || 1 }); l.connect(g); if (x) g.connect(s.pan(x)).connect(to); else g.connect(to); g.loop = l; g.full = v; return g; };
  /* The mains goes, from t on for as long as `gap`: what hangs on it is still, what turns runs down a little, and it comes back with a jolt. What is left is what was there before there was any */
  const drop = (s, me, t, gap, k) => { if (!me || !me.on) return; const u = t + gap; s.to(me.on.gain, 0, 0.02, t); s.then(me.on.gain, 1.2, 0.03, u); s.then(me.on.gain, 1, 1.4, u + 0.12); for (const q of me.coast || []) { const r = q.k * (k ? 0.93 : 1); s.to(q.n.playbackRate, r * 0.86, 0.5, t); s.then(q.n.playbackRate, r, 3.5, u + 0.02); } };
  /* and it does so of itself, if one stays long enough */
  const falter = (s, me) => { s.every(560, (t) => { const gap = s.rnd(0.12, 0.45); s.shot('relay', { at: t, gain: 0.03, low: 1800, pan: s.rnd(-0.5, 0.5) }); drop(s, me, t, gap, s.dark); s.shot('inrush', { at: t + gap, gain: 0.05 }); }, { first: 190 + 300 * s.r() }); return me; };
  /* a tube light that tries: a few times the starter lets go (tink), the choke kicks and the gas lights up for an instant; and then it holds, or it does not. Returns when it is over */
  const strike = (s, t, o) => {
    const q = { pan: o.pan, low: o.low, send: o.send }; for (let i = 0; i < o.n; i++) { s.shot('tink', { ...q, at: t, gain: o.gain * s.rnd(0.35, 0.8) }); s.shot('ballast', { ...q, at: t + 0.012, from: s.rnd(0, 3), dur: s.rnd(0.03, 0.11), att: 0.002, rel: 0.02, gain: o.gain * s.rnd(1.2, 2.6) }); t += s.rnd(0.14, 0.62) * (s.chance(0.2) ? 2 : 1); }
    if (o.stay) { s.shot('tink', { ...q, at: t, gain: o.gain * 0.6 }); return s.shot('ballast', { ...q, at: t + 0.01, from: 0, dur: Math.min(3.6, o.stay), att: 0.03, rel: Math.min(1.8, o.stay * 0.6), gain: o.gain * 1.5 }); } return t;
  };

  /* The chime comes from three poles at three distances: later the farther, duller, and none of them quite as fast as the others. In a room one hears it through the wall, on a telephone before all others, because somewhere on the
     line somebody has a window open. Not oftener than once in five minutes, however often the eye is closed */
  let rung = -1e9; const chimes = (s, me, t) => {
    if (t - rung < 300 || me.deep) return; rung = t; const q = me.inside ? 0.4 : 1, far = me.inside || 2600; if (me.phone) s.shot('chime', { at: t, gain: 0.05, pan: -0.25 });
    [[0.4, -0.55, 0.9985, 0.085, 2400], [1.05, 0.7, 1.004, 0.05, 1500], [1.7, 0.15, 0.995, 0.035, 950]].forEach(([late, pan, rate, v, low]) => s.shot('chime', { at: t + late, pan, rate, gain: v * q, low: Math.min(low, far), send: ['street', 0.5] }));
  };

  return {
    /* the screens do not fade into one another: what hummed is switched off, and after a moment the next thing hums */
    top: -14, cut: [0.1, 0.25],
    always(w) { w.loop('air').connect(w.gain(0.045, w.out)); w.every(1700, (t) => chimes(w, (w.h.cur && w.h.cur.me) || {}, t), { first: 900 + 900 * w.r() }); },
    /* The strengths, in decibels, from the first multiple up. pole: what is common to the transformers that were measured; over: one that has nearly nothing at its hundred and all of it at three to five; rack: many small ones,
       which are all bolted to sheet iron; lines: what the mains leaves in a telephone wire, every third overtone; amp: fifty and a hundred, and the horn's own favourites; phone: a pole again, but through a hole in a door */
    bakes: {
      pole: mains(11, [-2, -5, 0, -6, -3, -12, -4, -13, -11, -15, -17, -20, -19, -22, -23, -24, -24, -25, -26, -26, -27, -27, -28, -29, -30, -32, -34, -36, -38, -40], { q: 0.5, c: 1, damp: 0.12 }), over: mains(7, [-20, -14, 0, -2, -6, -14, -22, -20, -26, -26, -26, -29, -30, -34], { q: 0.5, c: 1, at: 1, damp: 0.12 }), fry, sing,
      rack: mains(8, [-3, -9, -4, -13, 0, -8, -10, -6, -14, -12, -9, -17, -16, -20, -18, -24, -22, -27, -26, -30], { q: 0.7, c: 1, damp: 0.1, ch: 2 }), lines: mains(9, [-16, -20, 0, -24, -22, -13, -26, -28, -4, -30, -26, -17, -30, -30, -9, -32, -30, -20, -30, -34, -13, -34, -32, -24, -34, -36, -17, -36, -36, -28, -36, -38, -22, -38, -38, -32, -40, -40, -27], { f: 50, q: 0.3, c: 1, damp: 0.09 }),
      amp: mains(9, [-7, 0, -11, -7, -12, -5, -14, -4, -13, -8, -16, -12, -19, -15, -22, -17, -24, -18, -26, -19, -28, -18, -30, -20, -32, -23, -34, -26, -36, -30], { f: 50, q: 0.6, c: 2, damp: 0.3, ch: 2 }), phone: mains(7, [-6, -8, -2, -7, 0, -9, -3, -6, -4, -8, -5, -10, -8, -13, -11, -15, -13, -17, -16, -19, -18, -22, -22, -25, -26], { q: 0.5, c: 1, damp: 0.5, horn: [420, 2500, 0.5] }),
      ballast: buzz(3.7, 100, [[100, 0.5, 0.05], [297, 1, 0.03], [512, 0.8, 0.022], [838, 0.8, 0.017], [1290, 0.45, 0.012], [1870, 0.3, 0.008], [2600, 0.12, 0.005]], 0.35, 0.05), heap: heap([[-2, -0.85, 0.7], [0, -0.5, 1], [-3, -0.15, 0.85], [-1, 0.2, 1], [3, 0.55, 0.7], [-6, 0.85, 0.65]]), set: K.some(3, set), snow, fans: fan(9, 2, [[0.58, 1], [0.829, 0.8], [0.8335, 0.8]]), fan: fan(7, 1, [[1, 1]]),
      spark, air: still, one: K.at([150, 350, 650], (f) => K.held({ f, parts: [1, 2, 3], amps: [1, 0.3, 0.15], secs: 3, att: 0.2, rel: 0.3, loose: 0.6, breath: 0.02, rate: 8000 })),
      relay: K.some(4, relay), digit: K.some(5, (i) => digit([3, 5, 2, 8, 6][i])), seek: K.some(4, seek), chatter, chime, breath: K.some(3, breath), moth: K.some(3, moth), wings: K.some(2, wings),
      ring: K.tone(1.02, { f: () => 400, a: (t) => (0.55 + 0.45 * Math.cos(TAU * 16 * t)) * Math.min(1, t / 0.01, (1.02 - t) / 0.01), rate: 8000 }),
      degauss: pull(2.4, (t) => Math.min(1, t / 0.012) * (0.2 + 0.8 * Math.exp(-t * 0.9)) * Math.exp(-t * 1.15), [[187, 0.5, 0.35], [263, 0.6, 0.5], [391, 0.5, 0.42], [544, 0.4, 0.3], [717, 0.3, 0.26], [986, 0.16, 0.2], [1330, 0.08, 0.12]], 2.2),
      inrush: pull(1.5, (t) => Math.min(1, t / 0.008) * Math.exp(-t * 1.6), [[150, 0.8, 0.05], [310, 0.5, 0.03], [610, 0.3, 0.018], [940, 0.14, 0.01]], 1.6),
      drain: K.scatter(3.4, { loop: false, whole: false, n: 420, grain: K.some(5, snap), each: (r) => ({ at: Math.min(0.96, -Math.log(1 - r() * 0.98) * 0.24), gain: Math.pow(r(), 3), rate: 0.6 + 0.6 * r() }) }),
      tink: K.some(3, (i) => K.struck({ f: 2040 + 160 * i, parts: K.modes.glass, amps: [1, 0.35, 0.1], t: 0.11, hard: 0.9, knock: 0.35 })),
      breaker: K.struck({ f: 71, parts: K.modes.disc, t: 0.55, damp: 0.5, hard: 0.55, knock: 1.2 }),
    },
    /* where it is heard: between two rows of houses, in a room, in a long corridor, under the street */
    rooms: { street: { size: 34, t: 1.1, tone: 1500, pre: 0.02, near: 0.2 }, room: { size: 5, t: 0.45, tone: 2300, near: 0.5 }, hall: { size: 24, t: 2.4, tone: 1100, low: 70 }, vault: { size: 52, t: 5, tone: 520, low: 40, near: 0.2 } },

    scenes: {
      /* The iron on the pole at the left, close, and the one across the street, which hangs on the same mains and is nearly in step with it: what lies between the two goes round very slowly. This is not behind anything, it is
         what there is. Now and then somebody in one of the houses puts something on, and the iron has to carry it */
      home(s) {
        const on = s.gain(1, s.out), A = wall(s, on, 'pole', 0.5, -0.3), damp = wall(s, on, 'fry', 0.05), w = wall(s, s.out, 'sing', 0.03); wall(s, on, 'over', 0.3, 0.5, 1.00025); let wet = 0;
        s.every(41, (t) => { const up = s.chance(0.5), x = s.rnd(-0.7, 0.9); s.shot('relay', { at: t, gain: s.rnd(0.04, 0.08), pan: x, low: 1900, send: ['street', 0.8] }); s.to(A.gain, up ? s.rnd(0.54, 0.58) : s.rnd(0.44, 0.5), up ? 0.12 : 1.4, t + 0.03); }, { first: 17 });
        s.night((k, secs) => { s.to(damp.gain, k ? 0.17 : 0.05, secs); wet = k; s.to(w.gain, k ? 0.02 : 0.03, secs); });
        s.every(() => (wet ? 3.5 : 9), (t) => { s.shot('spark', { at: t, from: s.rnd(0, 6), dur: s.rnd(0.08, wet ? 1.4 : 0.5), att: 0.01, rel: 0.06, gain: s.rnd(0.04, wet ? 0.13 : 0.08), pan: s.rnd(-0.7, 0.8), low: s.rnd(2200, 5000) }); });
        /* by day the crows, by night the moths at the lamp */
        s.every(140, (t) => { if (!wet) s.shot('wings', { at: t, gain: s.rnd(0.05, 0.09), pan: s.rnd(-0.2, 0.7), low: 2600 }); }, { first: 34 }); s.every(17, (t) => { if (wet) s.shot('moth', { at: t, gain: s.rnd(0.03, 0.07), rate: s.rnd(0.85, 1.15), pan: s.rnd(-0.75, -0.45) }); });
        /* the odd multiples of fifty are missing in a good transformer. Seven doors, seven of them: the one that is reached for is let in */
        let was = -1; s.watch((S) => { const f = S.focus === undefined ? -1 : S.focus; if (f !== was && f >= 0) s.shot('one', { f: 150 + 100 * f, gain: 0.05, dur: 2.8, att: 0.5, rel: 1.2, pan: f / 4 - 0.75 }); was = f; }, 0.2);
        return falter(s, { on, load: A });
      },
      /* A tube light over the table, close: its choke, and the sheet it is screwed to. The set one reads from. And down the corridor another tube that cannot make up its mind */
      book(s) {
        const on = s.gain(1, s.out), lit = wall(s, on, 'ballast', 0.42), b = wall(s, on, 'set', 0.08, 0.35, 0.999), n = wall(s, on, 'snow', 0.012, 0.35);
        s.every(33, (q) => { strike(s, q, { n: Math.floor(s.rnd(1, 6)), stay: s.chance(0.4) ? s.rnd(1.2, 3.5) : 0, gain: 0.07, pan: -0.55, low: 1500, send: ['hall', 0.5] }); }, { first: 12 });
        /* sometimes the one over the table goes out as well, for as long as it likes; only then one hears what else is in the room */
        s.every(85, (q) => { const back = q + s.rnd(5, 14); s.shot('tink', { at: q, gain: 0.04 }); s.to(lit.gain, 0, 0.03, q); s.after(back - q - 1.6, (u) => { const v = strike(s, u, { n: Math.floor(s.rnd(2, 5)), gain: 0.05, send: ['room', 0.4] }); s.shot('tink', { at: v, gain: 0.03 }); s.to(lit.gain, lit.full, 0.08, v + 0.012); }); }, { first: 48 });
        s.night((k, secs) => { s.to(b.gain, k ? 0.15 : 0.08, secs); s.to(n.gain, k ? 0.03 : 0.012, secs); });
        return falter(s, { on, inside: 900 });
      },
      /* Machines asleep: a cabinet full of small transformers, and four fans, two of them nearly in step; one turns over in its sleep; a disk dreams */
      archive(s) {
        const on = s.gain(1, s.out), F = [[wall(s, on, 'fans', 0.18), 1], [wall(s, on, 'fan', 0.07, 0.6, 1.19), 1.19]].map(([g, k]) => ({ n: g.loop, k })), h = wall(s, on, 'rack', 0.38); let slow = 1;
        s.every(52, (t) => { const q = F[1], k = q.k * slow; s.to(q.n.playbackRate, k * s.rnd(1.05, 1.12), 7, t); s.then(q.n.playbackRate, k, 11, t + s.rnd(9, 16)); }, { first: 20 });
        s.every(11, (t) => { s.shot('seek', { at: t, gain: s.rnd(0.09, 0.2), rate: s.rnd(0.9, 1.08), pan: s.rnd(-0.9, 0.9), low: 2400, send: ['hall', 0.5] }); return s.chance(0.35) ? s.rnd(0.5, 1.3) : undefined; });
        s.every(75, (t) => { s.shot('relay', { at: t, gain: 0.05, pan: s.rnd(-0.6, 0.6), low: 1500, send: ['hall', 0.9] }); });
        s.night((k, secs) => { slow = k ? 0.93 : 1; F.forEach((q) => s.to(q.n.playbackRate, q.k * slow, secs * 3)); });
        return falter(s, { on, coast: F, load: h, inside: 700 });
      },
      /* A heap of television sets, tuned to nothing. They sweep sixty times a second and the mains has fifty, and no two of them agree: what one hears is how they drift through each other. On the glass there is something that jumps to a hand */
      wall(s) {
        const on = s.gain(1, s.out), g = wall(s, on, 'heap', 0.5), n = wall(s, on, 'snow', 0.045), q = wall(s, on, 'set', 0.06, 0.4, 1.0043); let wet = 0; s.every(() => (wet ? 2.5 : 6), (t) => { s.shot('spark', { at: t, from: s.rnd(0, 6), dur: s.rnd(0.06, 0.7), att: 0.01, rel: 0.06, gain: s.rnd(0.03, wet ? 0.08 : 0.05), pan: s.rnd(-0.9, 0.9), low: 4200 }); });
        /* one of them loses its hold: the picture rolls, and is caught again */
        s.every(23, (t) => { const p = q.loop.playbackRate; s.to(p, s.rnd(0.9, 0.955), 0.9, t); s.to(q.gain, 0.15, 0.5, t); s.then(p, s.rnd(0.995, 1.005), 0.16, t + s.rnd(1.6, 3.4)); s.then(q.gain, q.full, 2, t + 3.5); }, { first: 9 });
        s.pointer((p, t) => { const v = Math.min(1, p.v); if (v > 0.06) s.shot('spark', { at: t, from: s.rnd(0, 7), dur: 0.16, att: 0.01, rel: 0.05, gain: 0.07 + 0.13 * v, pan: p.x * 1.6 - 0.8 }); });
        s.night((k, secs) => { s.to(n.gain, k ? 0.08 : 0.045, secs); wet = k; });
        return falter(s, { on, load: g, inside: 900 });
      },
      /* All the lines at once: what the mains leaves in them, on the left, and the street they hang over, on the right. The exchange steps. Somebody is being rung who is not at home. And the neighbour's talk, upside down */
      forum(s) {
        const on = s.gain(1, s.out), h = wall(s, on, 'lines', 0.38, -0.35), damp = wall(s, on, 'fry', 0.05), w = wall(s, s.out, 'sing', 0.04), talk = wall(s, on, 'chatter', 0, -0.3, 0.97); wall(s, on, 'over', 0.2, 0.55, 0.9997);
        /* they come and go as the damp gets at the wires */
        s.every(34, (t) => { const v = s.rnd(0.06, 0.15); s.to(talk.gain, v, 5, t); s.then(talk.gain, v * 0.3, 3, t + s.rnd(6, 11)); s.then(talk.gain, 0, 6, t + 14); }, { first: 5, even: 0.4 });
        s.every(24, (t) => { let u = t; const n = Math.floor(s.rnd(2, 6)), x = s.rnd(-0.8, 0.8), v = s.rnd(0.03, 0.07); for (let i = 0; i < n; i++) { u += Math.max(0.4, (s.shot('digit', { at: u, gain: v, pan: x, low: 1500, send: ['street', 0.4] }) || u) - u) + s.rnd(0.25, 0.7); } return Math.max(12, (u - t) + 24 * s.r() * 1.6); }, { first: 11 });
        s.every(83, (t) => { const n = Math.floor(s.rnd(2, 5)), v = s.rnd(0.025, 0.05), x = s.rnd(-0.5, 0.5); for (let i = 0; i < n; i++) s.shot('ring', { at: t + i * 3, gain: v, pan: x, rate: 0.995 }); }, { first: 28 });
        s.night((k, secs) => { s.to(damp.gain, k ? 0.14 : 0.05, secs); s.to(w.gain, k ? 0.025 : 0.04, secs); });
        return falter(s, { on, load: h, phone: 1 });
      },
      /* The loop of hum between two sockets, four horns that are on, and nobody who speaks. Nothing more: this is where one listens to something else */
      music(s) {
        const on = s.gain(1, s.out), h = wall(s, on, 'amp', 0.34);
        s.every(47, (t) => { s.shot('spark', { at: t, from: s.rnd(0, 7), dur: 0.22, att: 0.003, rel: 0.08, gain: 0.08, low: 2400 }); s.to(h.gain, 0.46, 0.03, t + 0.02); s.then(h.gain, h.full, 0.05, t + s.rnd(0.6, 2.4)); }, { first: 21 });
        return { on, inside: 900 };
      },
      /* What stands under the street. Two machines that are not quite in step: at the door one hears them shudder against each other twenty-seven times a second, and with each chamber they agree a little more, until at the bottom it is a breath */
      descent(s, o) {
        const at = (o) => clamp((o.chamber || 0) / 9), beat = (k) => 27 * Math.pow(0.55 / 27, k), tone = (k) => lerp(1500, 420, k), on = s.gain(1, s.out), k = at(o), low = s.low(tone(k)), P = [0.3, 1, 0.12, 0.7, 0.1, 0.75, 0.08, 0.4, 0.06, 0.45, 0.04, 0.2, 0.03, 0.22, 0.02, 0.1, 0.02, 0.1], a = s.osc(50, P), b = s.osc(50 + beat(k) / 2, P), g = s.gain(0.038), m = s.gain(0.038 * lerp(0.65, 0.95, k));
        a.connect(g).connect(s.pan(-0.3)).connect(low); b.connect(m).connect(s.pan(0.3)).connect(low); low.connect(on); const f = wall(s, low, 'fans', lerp(0.13, 0.08, k), 0, lerp(0.6, 0.35, k));
        s.every(38, (t) => { s.shot('breaker', { at: t, gain: s.rnd(0.05, 0.11), rate: s.rnd(0.8, 1.1), low: 420, pan: s.rnd(-0.5, 0.5), send: ['vault', 1.6] }); if (s.chance(0.4)) s.shot('relay', { at: t + s.rnd(0.3, 0.9), gain: 0.03, low: 900, send: ['vault', 1.4] }); }, { first: 15 });
        return { on, deep: 1, go(o, secs) { const k = at(o); s.to(b.frequency, 50 + beat(k) / 2, secs * 1.6); s.to(low.frequency, tone(k), secs); s.to(m.gain, 0.038 * lerp(0.65, 0.95, k), secs); s.to(f.gain, lerp(0.13, 0.08, k), secs); s.to(f.loop.playbackRate, lerp(0.6, 0.35, k), secs); } };
      },
      /* A house phone. Somebody has picked up inside, and says nothing. One hears the street one stands in, through the little microphone, and that somebody breathes. They hold their breath while one moves */
      gate(s) {
        const on = s.gain(1, s.out), a = wall(s, on, 'phone', 0.36); wall(s, on, 'over', 0.1, 0.5); const damp = wall(s, on, 'fry', 0.03), w = wall(s, s.out, 'sing', 0.03); let hold = 0;
        s.pointer((p, t) => { if (p.v > 0.05) hold = t + 4; }); s.every(5.4, (t) => { if (t < hold) return 1; s.shot('breath', { at: t, gain: s.rnd(0.07, 0.13), rate: s.rnd(0.86, 1.02), low: 2200 }); return s.rnd(4.2, 6.4) + (s.chance(0.16) ? s.rnd(6, 15) : 0); }, { first: 6 });
        s.night((k, secs) => { s.to(damp.gain, k ? 0.1 : 0.03, secs); s.to(w.gain, k ? 0.02 : 0.03, secs); });
        return falter(s, { on, load: a, phone: 1 });
      },
    },

    events: {
      /* it comes on */
      arrive(e) { e.shot('relay', { at: e.t0, gain: 0.1, send: ['street', 0.6] }); e.shot('inrush', { at: e.t0 + 0.012, gain: 0.12 }); },
      /* a relay, then a tube that catches */
      door(e) { e.shot('relay', { at: e.t0, gain: 0.1, send: ['room', 0.5] }); strike(e, e.t0 + 0.2, { n: 3, stay: 2.6, gain: 0.05, pan: 0.1, send: ['room', 0.4] }); },
      /* a picture tube is rid of its magnetism: the coil round it is given everything at once, and then less and less */
      coalesce(e) { e.shot('relay', { at: e.t0, gain: 0.07, rate: 0.9 }); e.shot('degauss', { at: e.t0 + 0.02, gain: 0.13, send: ['room', 0.3] }); e.shot('relay', { at: e.t0 + 2.1, gain: 0.03, rate: 1.1 }); },
      /* it is switched off: the street has less to carry for a moment, and the high tension runs away over the glass */
      dissolve(e, me) { e.shot('relay', { at: e.t0, gain: 0.06, rate: 0.75 }); e.shot('drain', { at: e.t0 + 0.03, gain: 0.13, send: ['room', 0.2] }); if (me.on) { e.to(me.on.gain, 0.45, 0.06, e.t0 + 0.01); e.then(me.on.gain, 1, 3, e.t0 + 1.1); } },
      impact(e) { e.shot('breaker', { at: e.t0, gain: 0.13, send: ['street', 0.7] }); e.shot('relay', { at: e.t0 + 0.035, gain: 0.05, rate: 0.7, send: ['street', 0.5] }); },
      /* a channel is changed */
      turn(e) { e.shot('relay', { at: e.t0, gain: 0.06, rate: 0.72 }); e.shot('snow', { at: e.t0 + 0.03, from: e.rnd(0, 4), dur: 0.13, att: 0.004, rel: 0.05, gain: 0.12, low: 2600 }); e.shot('relay', { at: e.t0 + 0.1, gain: 0.035, rate: 0.8 }); },
      swell(e, me) { const q = me.load; if (q) { e.to(q.gain, q.full * 1.25, 0.5, e.t0); e.then(q.gain, q.full, 3, e.t0 + 1.3); } else e.shot('inrush', { at: e.t0, gain: 0.08, att: 0.15 }); },
      /* from one screen to the next: the relay that switches the one off and the other on */
      passage(e) { e.shot('relay', { at: e.t0, gain: 0.11, rate: e.rnd(0.85, 1.05), pan: e.rnd(-0.3, 0.3) }); },
      /* the mains goes for a third of a second, and then one relay after the other comes back */
      shift(e, me, k) {
        const t = e.t0 + 0.03, u = t + 0.34; e.shot('relay', { at: t, gain: 0.06, rate: 0.85, pan: -0.3, send: ['street', 0.5] }); drop(e, me, t, 0.34, k);
        e.shot('inrush', { at: u, gain: 0.11 }); [0, 0.07, 0.19, 0.5, 1.1, 1.9].forEach((d, i) => { if (i < 3 || e.chance(0.6)) e.shot('relay', { at: u + d + e.rnd(0, 0.04), gain: 0.055 / (1 + i * 0.5), pan: e.rnd(-0.8, 0.8), low: 2600 - 250 * i, send: ['street', 0.4] }); });
        if (k) { strike(e, u + 0.7, { n: 3, stay: 2.2, gain: 0.03, pan: 0.5, low: 1700, send: ['street', 0.5] }); chimes(e, me, u + e.rnd(4, 7)); }
      },
    },
  };
};
