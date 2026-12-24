/* ---------- the sound of the buffer ----------
   A machine that was left on, with nobody there. The picture stands on one grid of pixels; this stands on one grid of time, sixty frames to the second. */
const SOUND = (K) => {
  const SR = 15360, FRAME = SR / 60, TAU = 2 * Math.PI, { clamp, lerp } = K, STEP = 64 / 60;

  /* ================================================== what is stored ================================================== */
  const LINE = 'c4:8 d4:2 e4:4 d4:2 r:1 c4 b3 a3 d4 c4:2 b3:1 r c4 b3 a3 g3:4 d4:8 e4:2 c4:4 b3:2 a3:4 g3 a3:1 b3 c#4 d4:2 b3 c#4:1 d4:4 g3:1 b3:2 d4:1 c4:4 b3 c4:2 g3 c4:1 d4:2 e4 d4 c4:1 b3:4 a3:2 g3:4 b3:2 c4:1 e4:2 g4 f4:1 e4 d4 c4:4 d4 a3:8 b3:4 c4 d4 c4 e4:2 d4:4 c#4:2 d4:8 d4 e4:1 c4:2 b3 c4:1 b3 a3 c4:4 b3 a3 d4 c4 e4 d4:1 f4 e4 f4 g4 e4:2 c4:1 b3 c4:2 d4:1 c4:4 e4:1 d4 e4 d4:2 c4:1 b3 a3 g3:8 a3:1 b3 c4 d4:2 e4 c4:1 d4 e4 f4 e4:2 g4:1 f4 g4 d4:8 e4:2 f#4:4 e4 g4:2 f#4:1 g4:2 a4:1 g4 f#4 a4 g4:2 f#4:1 g4 e4 f#4:8 g4:2 e4:4 c4:2 d4:1 e4:2 f4:1 e4 d4 e4 c4 b3 a3:2 g3 a3 b3:1 c4:8',
    HALF = 'c3:8 g3:1 c3:2 c3:1 c3:2 g3 c3:4 g3:1 a3:2 g3:1 c3:8 d3:7 e3:1 c3:4 a3:2 g3 f#3:4 g3:1 c3:2 c3:1 c3:2 r d3 a3 d3:4 g3 c3 g3 f3:1 e3:2 d3:1 c3:4 e3:8 f3:1 g3:2 c3:1 e3:2 d3 c3:4 g3 c3 d3:1 e3 f3 g3 c3:8 g3:4 f3 d3 c3 d3:1 e3:2 g3:1 f3:2 e3 d3:8';
  const END = 320, back = (l) => l.map((q) => ({ ...q, at: END - q.at - q.dur })).reverse(), one = K.line(LINE).notes.map((q) => ({ ...q, n: q.n + (q.at < END / 2 ? 12 : 0) })), half = K.line(HALF).notes, VOICES = [one, back(one), [...half, ...back(half)]];

  /* ================================================== the machine ================================================== */
  /* a step of the line between two samples, without what no sample can hold: a short impulse at 32 places, which is summed up at the end */
  const TAPS = 16, H = new Float32Array(33 * TAPS); for (let p = 0; p <= 32; p++) { let s = 0; for (let k = 0; k < TAPS; k++) { const x = k - TAPS / 2 + 1 - p / 32, w = 0.42 + 0.5 * Math.cos(TAU * x / TAPS) + 0.08 * Math.cos(2 * TAU * x / TAPS), c = 0.7; s += H[p * TAPS + k] = (Math.abs(x) < 1e-6 ? c : Math.sin(Math.PI * c * x) / (Math.PI * x)) * Math.max(0, w); } for (let k = 0; k < TAPS; k++) H[p * TAPS + k] /= s; }
  function put(d, t, v) { const i = t | 0, p = ((t - i) * 32 | 0) * TAPS; for (let k = 0; k < TAPS; k++) d[i + k] += v * H[p + k]; }
  /* one channel for one frame, up to the sample `end`: its clock takes a step every `per` samples and reads the next place of its table */
  function tick(d, end, per, vol, tab, len, S) {
    let t = S[0], k = S[1], y = S[2], v = tab[k] * vol; if (v !== y) { put(d, end - FRAME, v - y); y = v; }
    while (t < end) { k = k + 1 >= len ? 0 : k + 1; v = tab[k] * vol; if (v !== y) { put(d, t, v - y); y = v; } t += per; } S[0] = t; S[1] = k; S[2] = y;
  }
  /* what the line is, and the condenser at the end of it, which lets nothing stand */
  function sum(d, a, b, S, k) { let y = S[0]; for (let i = a; i < b; i++) { y = y * k + d[i]; d[i] = y; } S[0] = y; }
  const level = (t) => { const m = t.reduce((a, b) => a + b, 0) / t.length; return Float32Array.from(t, (v) => v - m); };
  const DUTY = [1, 2, 4].map((n) => level(Array.from({ length: 8 }, (_, i) => (i < n ? 1 : 0))));
  /* the shift register: fifteen bits, or seven */
  const shift = (short) => { const n = short ? 127 : 32767, o = new Float32Array(n); let l = 0; for (let i = 0; i < n; i++) { const b = ((l ^ (l >> 1)) & 1) ^ 1; l = (l >> 1) | (b << 14); if (short) l = (l & ~64) | (b << 6); o[i] = (l & 1) - 0.5; } return o; };
  /* what the dividers can give: hertz -> samples from one step of the clock to the next */
  const pulse = (f, off) => (Math.round(131072 / f) + (off || 0)) * SR / 1048576, wave = (f, off) => (Math.round(65536 / f) + (off || 0)) * SR / 2097152, noise = (r, s) => SR * r * Math.pow(2, s) / 262144;

  /* channels: a list of say(i), each of which gives for frame i [samples to a step, volume 0..15, table] or nothing */
  const chip = (frames, make, o) => K.draw(frames / 60, function* (out, sr, r) {
    const n = Math.round(frames * FRAME), d = new Float32Array(n + TAPS), ch = make(r);
    for (const say of ch) { const S = new Float64Array([0, 0, 0]); let last = null; for (let i = 0; i < frames; i++) { const q = say(i); if (q) last = q; if (last) tick(d, (i + 1) * FRAME, last[0], q ? q[1] / 15 : 0, last[2], last[2].length, S); if (i % 90 === 89) yield; } }
    const S = new Float64Array(1), k = Math.exp(-TAU * 28 / SR); for (let i = 0; i < n; i += 8192) { sum(d, i, Math.min(n, i + 8192), S, k); yield; }
    K.sift(d, SR, 'high', 120, 0.6); K.sift(d, SR, 'low', 4200, 0.6); out[0].set(d.subarray(0, n));
  }, { rate: SR, ...o });

  /* ---------- three voices ---------- */
  const stairs = (l) => { const o = []; for (const [v, n] of l) for (let i = 0; i < n; i++) o.push(v); return o; };
  /* an echo is made by hand on such a machine: the note is struck again, every sixteen frames, each time softer */
  const ECHO = [11, 7, 5, 4, 3, 3, 2, 2, 2, 1, 1, 1], SHAPE = [1, 1, 0.85, 0.7, 0.56, 0.44, 0.33, 0.24, 0.16, 0.08, 0, 0, 0, 0, 0, 0], FIRST = [0.45, 0.85, 1, 0.82, 0.74, 0.66, 0.58, 0.5, 0.43, 0.36, 0.3, 0.24, 0.18, 0.12, 0.06, 0], FALL = ECHO.flatMap((v, e) => (e ? SHAPE : FIRST).map((q) => Math.round(v * q))), L = FALL.length;
  const sag = (i) => i >> 5;   /* two echoes, and the divider has slipped by one: the longer it goes on, the flatter it is */
  const falls = (n) => ({ f: K.hz(n), ...chip(L, () => [(i) => [pulse(K.hz(n), sag(i)), FALL[i], DUTY[i < 2 ? 1 : i < 5 ? 0 : i < 16 ? 1 : 0]]]) });
  const rises = (n) => ({ f: K.hz(n), ...chip(L, () => [(i) => { const j = L - 1 - i; return [pulse(K.hz(n), sag(j)), FALL[j], DUTY[j < 16 ? 1 : 0]]; }]) });
  /* the wave of 32 samples of four bits. One of its cells is written anew in every frame, round and round */
  const LONG = 512, cell = (j, k) => { const p = TAU * (j + 0.5) / 32; return Math.round(7.5 + 6.6 * (Math.sin(p) + k * (0.5 * Math.sin(2 * p + k) + 0.4 * Math.sin(3 * p) + 0.3 * Math.sin(5 * p + 2 * k))) / (1 + 0.75 * k)); };
  const deep = (n) => ({ f: K.hz(n), ...chip(LONG, () => { const t = new Float32Array(32), w = (i) => 1 - Math.abs(i - LONG / 2) / (LONG / 2); for (let j = 0; j < 32; j++) t[j] = cell(j, 0) / 15 - 0.5; return [(i) => { t[i & 31] = cell(i & 31, 0.55 * w(i) * w(i)) / 15 - 0.5; return [wave(K.hz(n)), clamp(Math.round(12 * Math.min(1, 1.6 * w(i))), 1, 12), t]; }]; }) });
  /* the same with fewer bits: neither what is stored nor how loud it is has more than that many steps. With one bit it is there or it is not */
  const SHORT = 384, poor = (n, bits) => ({ f: K.hz(n), ...chip(SHORT, () => { const m = (1 << bits) - 1, q = (v) => Math.round(v * m) / m, t = new Float32Array(32), w = (i) => 1 - Math.abs(i - SHORT / 2) / (SHORT / 2), put1 = (j, k) => { t[j] = q(cell(j, k) / 15) - 0.5; }; for (let j = 0; j < 32; j++) put1(j, 0); return [(i) => { put1(i & 31, 0.75 * w(i)); return [wave(K.hz(n)), 12 * (bits > 1 ? Math.max(1 / m, q(Math.min(1, 1.6 * w(i)))) : 1), t]; }]; }) });

  /* ---------- the room ---------- */
  /* The reverb of a 32-bit console, from the registers of its own presets: two walls that answer the same ear, two that answer the other, four echoes, two all-passes. dAPF1 dAPF2 vIIR vCOMB1-4 vWALL | vAPF1 vAPF2
     mLSAME mRSAME mLCOMB1 mRCOMB1 mLCOMB2 mRCOMB2 | dLSAME dRSAME mLDIFF mRDIFF mLCOMB3 mRCOMB3 mLCOMB4 mRCOMB4 | dLDIFF dRDIFF */
  const PRESET = {
    hall: '01A5 0139 6000 5000 4C00 B800 BC00 C000 6000 5C00 15BA 11BB 14C2 10BD 11BC 0DC1 11C0 0DC3 0DC0 09C1 0BC4 07C1 0A00 06CD 09C2 05C1',
    space: '033D 0231 7E00 5000 B400 B000 4C00 B000 6000 5400 1ED6 1A31 1D14 183B 1BC2 16B2 1A32 15EF 15EE 1055 1334 0F2D 11F6 0C5D 1056 0AE1',
    studio: '00E3 00A9 6F60 4FA8 BCE0 4510 BEF0 A680 5680 52C0 0DFB 0B58 0D09 0A3C 0BD9 0973 0B59 08DA 08D9 05E9 07EC 04B0 06EF 03D2 05EA 031D',
    booth: '00B1 007F 70F0 4FA8 BCE0 4510 BEF0 B4C0 5280 4EC0 0904 076B 0824 065F 07A2 0616 076C 05ED 05EC 042E 050F 0305 0462 02B7 042F 0265',
    half: '0017 0013 70F0 4FA8 BCE0 4510 BEF0 8500 5F80 54C0 0371 02AF 02E5 01DF 02B0 01D7 0358 026A 01D6 011E 012D 00B1 011F 0059 01A0 00E3',
  };
  const place = (s, name, gain, slow) => {
    const R = PRESET[name].split(' ').map((x) => parseInt(x, 16)), v = (i) => (R[i] > 32767 ? R[i] - 65536 : R[i]) / 32768, z = slow || 1, gap = (a, b) => (R[a] - R[b]) * 4 / 22050 * z, cut = Math.min(9000, -Math.log(1 - v(2)) * 22050 / TAU) / z, inp = s.gain(2), D = [], F = []; inp.channelCount = 1; inp.channelCountMode = 'explicit';   /* one ear in, both out: or how loud it is would hang on what is panned */
    const late = (from, secs) => { const n = s.delay(secs, 2 * secs + 0.01); D.push([n, secs]); from.connect(n); return n; }, wall = () => { const n = s.low(cut); F.push(n); inp.connect(n); return n; }, same = [wall(), wall()], other = [wall(), wall()];
    for (let e = 0; e < 2; e++) {
      const mix = s.gain(1); late(same[e], gap(10 + e, 16 + e)).connect(s.gain(v(7), same[e])); late(other[1 - e], gap(19 - e, 25 - e)).connect(s.gain(v(7), other[e]));
      [[same[e], 10, 12, 3], [same[e], 10, 14, 4], [other[e], 18, 20, 5], [other[e], 18, 22, 6]].forEach(([n, a, b, c]) => late(n, gap(a + e, b + e)).connect(s.gain(v(c), mix)));
      /* an all-pass is g * n + d, with n = x - g * d, and d is what n was. Some browsers take 128 samples more for whatever goes in a circle; then the two would not fit together, and the room be twice as loud. So d is asked once, and is (x - n) / g */
      let x = mix; for (const j of [0, 1]) { const n = s.gain(1), g = v(8 + j), y = s.gain(1); x.connect(n); late(n, R[j] * 4 / 22050 * z).connect(s.gain(-g, n)); x.connect(s.gain(1 / g, y)); n.connect(s.gain(g - 1 / g, y)); x = y; }
      const p = s.pan(e ? 1 : -1); x.connect(p).connect(s.gain(gain, s.out));
    }
    s.night((k, secs) => { D.forEach(([n, t]) => s.to(n.delayTime, t * (1 + k), secs)); F.forEach((n) => s.to(n.frequency, cut / (1 + k), secs)); });
    return inp;
  };

  /* ---------- a channel that is written to while it runs ---------- */
  /* One of the pulses, played by the browser's own oscillator with the partials of a pulse: it costs no memory, and it can say anything at once. A program for it is a list of [frame, hertz (0: as before), volume 0..15] */
  const kept = new WeakMap(), lines = (x, d) => { let l = kept.get(x); if (!l) kept.set(x, (l = [])); return l[d] || (l[d] = x.createPeriodicWave(Float32Array.from({ length: 257 }, (_, i) => (i ? Math.sin(Math.PI * i * (1 << d) / 8) * 2 / Math.PI / i : 0)), new Float32Array(257), { disableNormalization: true })); };
  const real = (f) => 131072 / Math.round(131072 / f), channel = (s, duty, to, o) => {
    o = o || {}; const n = s.osc(440), v = s.gain(0), f = s.low(o.low || 4200), p = s.pan(o.pan || 0), m = o.mouth ? s.peak(500, 3, 15) : null; n.setPeriodicWave(lines(s.x, duty)); n.connect(v); (m ? v.connect(m) : v).connect(f); f.connect(p); p.connect(to);
    return { pan: p.pan, air: f.frequency, mouth: m && m.frequency, busy: 0, write(t, prog, gain, k) {
      for (const p of [n.frequency, n.detune, v.gain]) p.cancelScheduledValues(t); n.detune.setValueAtTime(0, t); let end = t; for (const [i, hz, vol] of prog) { end = t + i * k / 60; if (hz) n.frequency.setValueAtTime(real(hz) / k, end); v.gain.setValueAtTime(vol / 15 * gain, end); }
      s.last = Math.max(s.last, end); return (this.busy = end);
    } };
  };
  /* a program from its end to its beginning */
  const mirror = (l) => { const end = l[l.length - 1][0], o = []; let hz = 0; const full = l.map((q) => [q[0], (hz = q[1] || hz), q[2]]); for (let i = full.length - 2; i >= 0; i--) o.push([end - full[i + 1][0], full[i][1], full[i][2]]); o.push([end, 0, 0]); return o; };
  /* a note, and after it the same echo by hand that home's voice has */
  const struck = (f, hz, vol, times) => { const o = []; for (let e = 0; e <= times; e++) [1, 0.62, 0.36, 0.18, 0].forEach((q, j) => o.push([f + 16 * e + 2 * j, e || j ? 0 : hz, Math.round(vol * q * [1, 0.5, 0.32, 0.2, 0.14][e])])); return o; };

  /* ================================================== reading ================================================== */
  const at = { i: 0, w: 0, room: '' }, grid = (t) => Math.ceil(t * 60 - 1e-6) / 60;
  /* where the machine waits at home: before these places, so many steps */
  const WAIT = { 32: 3, 52: 3, 64: 2, 104: 4, 120: 2, 144: 3, 160: 8 }; for (const k of Object.keys(WAIT)) WAIT[END - k] = WAIT[k];
  const STARTS = Array.from({ length: END }, () => []); VOICES.forEach((l, v) => l.forEach((q) => STARTS[q.at].push([v, q.n, q.dur])));
  /* The memory: what each voice has in each of its 320 cells. Every screen and everything that happens reads these cells and no others; what is quick runs over them at sixty in a second */
  const MEM = VOICES.map((l) => { const m = new Uint8Array(END); l.forEach((q) => m.fill(q.n, q.at, q.at + q.dur)); return m; }), note = (v, i) => MEM[v][((Math.floor(i) % END) + END) % END], tone = (v, i) => { const n = note(v, i); return n ? K.hz(n) : 0; };
  /* `frames` of it for one channel. where(i): the cell that is read in frame i; vol(i, j): how loud, j frames after the note began; clock(i): how fast the machine runs (as much lower is what it says) */
  const tape = (v, frames, where, vol, clock) => { const o = []; let n0 = 0, j = 0, f0 = 0, a0 = -1; for (let i = 0; i < frames; i++) { const n = note(v, where(i)); j = n === n0 ? j + 1 : 0; n0 = n; const f = n ? K.hz(n) * (clock ? clock(i) : 1) : f0, a = n ? Math.round(clamp(vol(i, j), 0, 15)) : 0; if (f !== f0 || a !== a0) o.push([i, f, a]); f0 = f; a0 = a; } o.push([frames, 0, 0]); return o; };

  /* a letter: its bits, then what is left of the last one */
  const poked = (b, p) => { const o = [], A = (tone(0, p) || tone(0, p + 1)) / 2, B = (tone(1, p) || tone(1, p + 1)) / 2; for (let i = 0; i < 8; i++) o.push([i, b >> i & 1 ? A : B, b >> i & 1 ? 10 : 6]); o.push([8, 0, 6], [10, 0, 4], [12, 0, 3], [14, 0, 1], [16, 0, 0]); return o; };

  /* where a mouth answers, from u to a */
  const VOWEL = [310, 390, 480, 600, 720, 860];
  /* where a screen's voices, or those of an event, go: straight out, and into the room. dark: how much louder they are by night, when the ear has less to go by */
  const both = (s, room, dry, wet, above, dark) => { const a = s.gain(1); if (dark) s.night((k, secs) => s.to(a.gain, k ? dark : 1, secs)); a.connect(s.gain(dry, s.out)); (above ? a.connect(s.high(above)) : a).connect(s.gain(wet, room)); return a; };
  /* one note of the canon for as long as it stands there: the voice that goes forwards, the one that goes backwards, and the one that does both */
  const sing = (s, v, n, t, dur, T, k, gain, to, low) => {
    const f = K.hz(n) / k, len = dur * T;
    if (v === 0) s.shot('falls', { at: t, f, dur: len, rel: 0.017, gain, pan: -0.35, to, low });
    else if (v === 1) { const D = L / 60 * k, l = Math.min(len, D); s.shot('rises', { at: t + len - l, f, from: (D - l) / k, dur: l, att: 0.017, rel: 0.017, gain, pan: 0.35, to, low }); }
    else { const D = LONG / 60 * k, l = Math.min(len, D); s.shot('deep', { at: t + (len - l) / 2, f, from: (D - l) / 2 / k, dur: l, att: 0.034, rel: 0.05, gain, to, low }); }
  };
  /* What begins in a cell: [voice, note, cells]. first: and what has begun before it and goes on, for as long as it still does */
  const due = (i, first) => (first ? VOICES.flatMap((l, v) => l.filter((q) => q.at <= i && i < q.at + q.dur).map((q) => [v, q.n, q.at + q.dur - i])) : STARTS[i]);
  /* The canon at its own speed, a cell in 64 frames. of: how loud each voice is; wait(i, t, T, k): seconds, when there is something else before the cell i; each(i, t, T, k, l): what goes with it.
     There is one head for all screens: when another one is there, that one reads on from the next cell, and the old one stops */
  const reads = (s, to, o) => {
    let on = false; return s.every(0, (t0) => {
      if (at.by !== s) return 1; const k = (s.dark ? 2 : 1) * (o.slow || 1), T = STEP * k, t = grid(t0), i = at.i, w = on && o.wait ? o.wait(i, t, T, k) : 0; at.next = t + (w || T); if (w) return w; at.w = 0; at.i = (i + 1) % END; const l = due(i, !on); on = true; if (o.each) o.each(i, t, T, k, l);
      for (const [v, n, dur] of l) if (o.of[v]) sing(s, v, n, t, dur, T, k, o.of[v], to, o.low); return T;
    }, { first: clamp(at.next - s.now || 0, 0.3, 2.2) });
  };
  /* Every screen ends with this. By night the clock of the machine is halved, and what sounds when the eye closes goes with it: what divides the clock counts from sixteen to thirty-two, eight frames to a step, and with each
     all of it is a little lower, until it is an octave. When the eye opens it counts back */
  const here = (s, name, room, level) => {
    at.room = at.room || name; at.by = s; s.night((k, secs) => {
      if (!secs) return; const t = grid(s.now + 0.02); for (const n of s.plays) if (!n.loop) { const p = n.playbackRate || n.detune, v = p.value; p.cancelScheduledValues(t); for (let i = 0; i <= 16; i++) { const q = k ? 16 / (16 + i) : 32 / (32 - i); p.setValueAtTime(n.playbackRate ? v * q : 1200 * Math.log2(q), t + i * 8 / 60); } }
    }); return { name, room, level };
  };
  const hums = (s, v) => s.loop('frame').connect(s.low(300)).connect(s.gain(v, s.out));

  /* ================================================== the doors ================================================== */
  /* Each door has an address in the memory, and what is found there are the steps of the scale from g to f. Whoever reaches for a door hears that cell, twice more and softer; on the way from another door the cursor
     goes through all that lie between, a frame for each */
  const ORDER = ['book', 'descent', 'archive', 'wall', 'forum', 'music', 'me'], ADDRESS = { book: 28, descent: 120, archive: 128, wall: 0, forum: 32, music: 40, me: 109, gate: 152 };
  const moved = (from, to) => { const o = []; let f = 0; if (from >= 0) { const d = ((to - from + 10) % 7) - 3; for (let i = 1; i < Math.abs(d); i++) o.push([f++, tone(0, ADDRESS[ORDER[(from + Math.sign(d) * i + 7) % 7]]), 5]); } return o.concat(struck(f, tone(0, ADDRESS[ORDER[to]]), 11, 2)); };
  /* Going in: that note hangs, as it does in a machine that is busy with something else, the same few frames again and again. Then the bank is switched, with a click, and it hangs an octave lower until it is gone.
     How many frames is different for every room: for a bit two, a slot three, a page four, a syllable five, a step down six, a number eight, and at the gate sixteen, in which it hangs all the time. */
  const HANGS = { book: [4, 13], descent: [6, 10], archive: [3, 17], wall: [2, 24], forum: [5, 11], music: [8, 6], me: [4, 8], gate: [16, 5] };
  const hung = (name) => { const [d, n] = HANGS[name] || HANGS.book, hz = tone(0, ADDRESS[name] || 0), low = Math.round(n * 0.36), o = []; for (let j = 0; j < n; j++) { const v = 10 * (1 - j / n) + 1; for (let q = 0; q < Math.min(d, 6); q++) o.push([d * j + q, j < low ? hz : hz / 2, Math.round(v * [1, 0.7, 0.42, 0.22, 0.1, 0][d < 3 ? 2 * q : q])]); } o.push([d * n, 0, 0]); return [o, d * low]; };

  const gather = (e, me, n, back) => {
    const l = [], N = n + 40, C = [0, 1, 2].map((v) => { const q = tone(v, at.i) || tone(v, at.i + 1); return q > 460 ? q / 2 : v > 1 ? 2 * q : q; }); for (let i = 0; i < N; i++) { const p = Math.pow(clamp(1 - i / n), 1.4), v = i % 3; l.push([i, e.r() < p ? (tone(v, END * e.r()) || C[v]) : C[v], Math.round(i < n ? 2 + 4 * i / n : 6 * (1 - (i - n) / 40))]); } l.push([N, 0, 0]);
    const k = e.dark ? 2 : 1; channel(e, 0, both(e, me.room || e.out, 0.45, 0.8, 120), { low: 2400, pan: 0.1 }).write(grid(e.t0), back ? mirror(l) : l, 0.045, k); return (N / 60 + 2) * k;
  };

  return {
    bakes: {
      frame: chip(128, () => [(i) => [FRAME / 2, 8 + ((i * 7) % 5), level([1, 0])]], { loop: true, whole: true }),
      foot: [0, 1].map((q) => chip(5, () => { const t = shift(false); return [(i) => [noise(q ? 7 : 6, i < 1 ? 5 : 7), [6, 9, 5, 2, 1][i], t]]; })),
      blink: chip(2, () => [(i) => [pulse(K.hz(84)), 8, DUTY[0]]]),
      /* the bank is switched: for eight frames the wave is read where there is no wave, and in every frame somewhere else */
      bank: chip(9, (r) => [(i) => [wave(K.hz(38)), [12, 10, 8, 6, 5, 3, 2, 1, 1][i], level(Array.from({ length: 32 }, () => Math.floor(16 * r()) / 15))]]),
      /* the clock of the machine while it is halved: a tick every four frames, and in the end every eight; and the other way round */
      ...Object.fromEntries(['slower', 'faster'].map((q, up) => [q, chip(144, () => { const t = shift(true), S = new Set(); for (let j = 0, f = 0; f < 140; j++) { S.add(Math.round(f)); f += 4 * (1 + Math.min(1, f / 128)); } return [(i) => { const q = up ? 143 - i : i; return [noise(3, 3), S.has(q) ? 9 : S.has(q - 1) ? 3 : 0, t]; }]; })])),
      /* a condenser is filled at once: the line goes up and stays, and what lets nothing stand brings it down again */
      power: K.draw(0.5, function* (d, sr) { const D = d[0]; let y = 0, z = 0; for (let i = 0; i < D.length; i++) { const x = i < 40 ? 0 : Math.exp(-(i - 40) / sr / 0.05); y += 0.09 * (x - y); z += 0.09 * (y - z); D[i] = z; } yield 0; }, { rate: SR }),
      falls: [55, 57, 59, 60, 62, 64, 65, 66, 67, 69, 71, 72, 73, 74, 76, 77, 79].map(falls),
      rises: [55, 57, 59, 60, 62, 64, 65, 66, 67, 69, 71, 72, 73, 74, 76, 77, 79].map(rises),
      deep: [48, 50, 52, 53, 54, 55, 57].map(deep),
      sea: chip(1024, (r) => { const t = shift(false); return [(i) => { const u = 0.5 - 0.5 * Math.cos(TAU * i / 1024); return [noise(4, 4 - Math.round(3 * u)), Math.round(1 + 6 * u), t]; }]; }, { loop: true }),
      /* what is left with fewer bits: two of each */
      three: [50, 57].map((n) => poor(n, 3)), two: [50, 57].map((n) => poor(n, 2)), one: [50, 57].map((n) => poor(n, 1)),
      /* the register of fifteen bits as it breathes; and that of seven, which comes round after 127 steps: a tone made of chance */
      gust: { f: K.hz(74), ...chip(384, () => { const t = shift(false), w = (i) => 1 - Math.abs(i - 192) / 192; return [(i) => [noise(4, 5 - (w(i) > 0.4) - (w(i) > 0.75)), Math.max(1, Math.round(10 * w(i) * w(i))), t]]; }) },
      round: { f: 262144 / 32 / 127, ...chip(512, () => { const t = shift(true), w = (i) => 1 - Math.abs(i - 256) / 256; return [(i) => [noise(4, 3), Math.max(1, Math.round(11 * Math.min(1, 1.5 * w(i)))), t]]; }) },
    },
    /* what is there in every room: the cursor. It answers whoever reaches for a door, and goes through all that lies between that door and the last */
    always(w) {
      const cur = channel(w, 0, w.out, { low: 3600 }); let on = -1;
      const reach = (i) => { if (i === undefined || i === null || i === on) return; const was = on; on = i; if (i >= 0 && i < 7) cur.write(grid(w.now + 0.005), moved(was, i), 0.085, w.dark ? 2 : 1); };
      w.reach(reach); w.pointer(() => reach(K.S && K.S.focus)); w.watch((S) => reach(S.focus), 0.1);
    },
    scenes: {
      /* the memory is read from its beginning to its end, and that is its beginning */
      home(s) {
        const room = place(s, 'space', 0.8), all = both(s, room, 0.8, 0.5); s.asks('deep', { f: K.hz(48) }, () => {}); hums(s, 0.006);
        const far2 = s.gain(1); far2.connect(s.gain(0.7, s.out)); far2.connect(s.gain(0.35, room));
        const sea = s.gain(0), far = s.low(1800); s.loop('sea').connect(far).connect(sea); sea.connect(s.gain(0.4, s.out)); sea.connect(room);
        const swell = (t, secs, v) => { const n = Math.round(secs * 6); for (let j = 0; j <= n; j++) sea.gain.setValueAtTime(v * Math.round(8 * Math.pow(Math.sin(Math.PI * j / n), 2)) / 8, grid(t + secs * j / n)); };
        reads(s, all, { of: [0.105, 0.18, 0.02], wait(i, t, T, k) {
          /* it waits: the cursor goes on and off, or the register runs like a sea, or somebody crosses the hall */
          if (!WAIT[i] || at.w >= WAIT[i]) return 0; const kind = [32, 144, 176, 288].includes(i) ? 'steps' : [52, 160, 268].includes(i) ? 'sea' : 'cursor', rate = 1 / k;
          if (kind === 'sea' && !at.w) swell(t, (WAIT[i] + 3) * T, 0.035);
          if (kind === 'steps') { if (!at.w) for (let j = 0; j < 7; j++) s.shot('foot', { at: t + (20 + 26 * j) / 60 * k, rate, gain: (j & 1 ? 0.05 : 0.065) * (0.5 + 0.09 * j), pan: -0.6 + 0.17 * j, low: 1600, to: far2 }); }
          else { s.shot('blink', { at: t, rate, gain: 0.03, to: all }); s.shot('blink', { at: t + T / 2, rate: rate * 0.75, gain: 0.018, to: all }); }
          at.w++; return T;
        } });
        /* the passage that is written in the corner of the page: a frame for every second or third of its letters, on the note the lowest voice has just now, and a fourth below it when a word is taken back */
        const put = channel(s, 1, s.out, { low: 3000, pan: 0.5 }); let len = 0, then = 0;
        s.typed((what, n) => { if (what !== 'passage') return; const more = n > len; len = n; if (more && n < then) return; then = n + s.pick([2, 3]); const hz = 2 * (tone(2, at.i) || 131); put.write(grid(s.now + 0.005), [[0, more ? hz : hz * 0.75, 6], [1, 0, 3], [2, 0, 0]], 0.03, s.dark ? 2 : 1); });
        return here(s, 'home', room);
      },
      /* by the leaf, and by one low voice that reads to itself. A leaf has sixteen cells; on its other side the piece is read from its end. When it is turned the bank is switched: a click, the leaf runs through somebody's fingers, a frame for a cell, and from then on the wave has fewer bits, or more */
      book(s) {
        const room = place(s, 'studio', 0.8), all = both(s, room, 0.8, 0.5), run = channel(s, 0, all, { low: 2200, pan: 0.25 }), lips = s.peak(500, 2.2, 13), air = s.low(3400), BANK = ['deep', 'three', 'two', 'three']; let leaf = -1, page = 0, breath = 0, y0, free = 0; lips.connect(air); air.connect(all); hums(s, 0.006); s.asks('deep', { f: K.hz(48) }, () => {});
        const turn = (t, k) => { leaf++; s.shot('bank', { at: t, rate: 1 / k, gain: 0.04, pan: 0.25, to: all }); const l = tape(leaf & 1, 64, (i) => page + (i < 16 ? i : i < 32 ? (i - 16) / 2 : 8 + (i - 32) / 4), (i, j) => (i < 32 ? 5 : 6 - (i >> 4)) - (j >> 2)).map(([i, f, v]) => [i, f / (leaf & 1 ? 1 : 2), v]); run.write(t + 5 * k / 60, leaf & 1 ? mirror(l) : l, 0.045, k); };
        reads(s, all, { of: [0, 0, 0], each(i, t, T, k, l0) {
          if (leaf < 0 || i % 16 === 0) { page = i - (i % 16); turn(t, k); breath = i; } const v = leaf & 1, n = note(v, i);
          /* as somebody reads who only moves his lips: a long note is as many syllables as there is time for, of one cell, or two, or three */
          if (i >= breath && n) { let g = s.pick([1, 1, 2, 2, 3]); while (g > 1 && (note(v, i + g - 1) !== n || (i + g - 1) % 16 === 0)) g--; breath = i + g; const b = BANK[leaf % 4], D = (b === 'deep' ? LONG : SHORT) / 60 * k, l = Math.min(g * T * 0.94, D); s.shot(b, { at: t, f: K.hz(n - (n > 69 ? 24 : 12)) / k, from: (0.3 + 0.12 * s.r()) * (D - l) / k, dur: l, att: 0.05, rel: 0.16, gain: (b === 'deep' ? 0.055 : 0.042) * s.rnd(0.75, 1), pan: -0.15, to: lips }); lips.frequency.setValueAtTime(s.pick(VOWEL), t); }
          for (const [w, q, dur] of l0) if (w < 2 && w !== v) sing(s, w, q, t, dur, T, k, w ? 0.08 : 0.045, all, 1800);
        } });
        s.watch((S) => { const y = S.scroll || 0; if (y0 !== undefined && Math.abs(y - y0) > 80 && s.now > free) { free = s.now + 2; turn(grid(s.now + 0.02), s.dark ? 2 : 1); } y0 = y; }, 0.1); return here(s, 'book', room);
      },
      /* wherever the cursor stops. There are 32 slots with ten cells in each. A key is held: one step, a while nothing, and then a step every six frames; what it passes over can be heard, and where it stops the slot is read */
      archive(s) {
        const room = place(s, 'hall', 0.8), all = both(s, room, 0.7, 0.6, 0, 1.22), cur = channel(s, 0, all, { low: 3600 }), OF = [0.105, 0.18, 0.022]; let slot = Math.floor(at.i / 10), left = 0; hums(s, 0.006); s.asks('falls', { f: K.hz(72) }, () => {});
        const over = channel(s, 1, s.out, { low: 3000, pan: 0.1 }); let row = -1, free = 0; s.pointer(({ y, v }, t) => { const q = Math.floor(16 * y); if (!v || q === row || t < free) return; row = q; free = t + 0.12; over.write(grid(t + 0.005), [[0, tone(0, 20 * q) || 440, 9], [1, 0, 5], [2, 0, 2], [3, 0, 0]], 0.045, s.dark ? 2 : 1); });
        const goes = (t, k) => {
          let x = slot % 8, y = slot >> 3, f = 0; const X = Math.floor(8 * s.r()), Y = Math.floor(4 * s.r()), way = []; while (x !== X) way.push(y * 8 + (x += Math.sign(X - x))); while (y !== Y) way.push((y += Math.sign(Y - y)) * 8 + x); if (!way.length) way.push((slot + 1) % 32);
          const o = []; way.forEach((q, i) => { slot = q; const hz = tone(0, q * 10) || tone(0, q * 10 + 1), end = i === way.length - 1; if (end) { o.push(...struck(f, hz, 11, 3)); return; } o.push([f, hz, 9], [f + 1, 0, 6], [f + 2, 0, 3], [f + 3, 0, 0]); f += i ? 6 : 16; }); cur.write(t, o, 0.06, k); return f;
        };
        s.every(0, (t0) => {
          if (at.by !== s) return 1; const k = s.dark ? 2 : 1, T = STEP * k, t = grid(t0); if (!left) { left = 10; return (goes(t, k) + 76) / 60 * k; }
          const i = slot * 10 + 10 - left, first = left === 10; left--; at.i = i;
          for (const [v, n, dur] of due(i, first)) sing(s, v, n, t, Math.min(dur, left + 1), T, k, OF[v], all);
          return left ? T : T * (1.5 + 2 * s.r());
        }, { first: 0.8 });
        return here(s, 'archive', room);
      },
      /* it is written over. The eight bits of every letter are put down in eight frames, and each says which of the two voices is heard, the one that goes forwards or the one that goes backwards; the next letter goes into the next cell */
      wall(s) {
        const room = place(s, 'booth', 0.8), all = both(s, room, 0.75, 0.55, 0, 1.12), pen = channel(s, 0, all, { low: 2600, pan: -0.25 }); let line = '', c = 0, p = at.i, rest = 0, busy = 0; hums(s, 0.006);
        const find = (q) => { try { return K.V.find(q); } catch (_) { return []; /* there is no page here */ } }, said = () => { const l = find('#lines li.line .line-text').map((e) => e.textContent.trim()).filter(Boolean); return s.pick(l.length ? l : ['ma fin est mon commencement', 'et mon commencement ma fin', 'et teneure vraiement', 'mes tiers chans trois fois seulement', 'se retrograde et einsi fin']).slice(0, 60); };
        s.every(0, (t0) => {
          const k = s.dark ? 2 : 1, t = grid(t0); if (t < busy) { line = ''; return 0.5; } if (c >= line.length) { if (line && rest++ < 4) { s.shot('blink', { at: t, rate: 1 / k, gain: 0.03, to: all }); s.shot('blink', { at: t + 32 / 60 * k, rate: 0.75 / k, gain: 0.018, to: all }); return 64 / 60 * k; } rest = 0; line = said(); c = 0; }
          const b = line.charCodeAt(c++) & 255; if (b === 32) { p++; return 16 / 60 * k; } pen.write(t, poked(b, p++), 0.1, k); return 16 / 60 * k;
        }, { first: 1.2 });
        /* whoever is there writes as well, near by, and as long as they do the machine does not */
        const mine = channel(s, 1, s.out, { low: 4000, pan: 0.1 }); let had = 0;
        s.typed((what, n) => {
          const b = find('#line')[0]; if (what !== 'line' || !b || b.value.length !== n) return; const k = s.dark ? 2 : 1, t = grid(s.now + 0.005), more = n > had; had = n; if (s.now > busy) pen.write(t, [[0, 0, 0]], 0, k); busy = s.now + 3;
          mine.write(t, more ? poked(b.value.charCodeAt(n - 1) & 255, p++) : [[0, (tone(1, --p) || 131) / 2, 8], [2, 0, 3], [4, 0, 0]], 0.09, k);
        });
        reads(s, all, { of: [0, 0.09, 0.024] }); return here(s, 'wall', room);
      },
      /* by seven heads at once, each at a place of its own, at its own speed, two of them backwards. What they read is a sentence for as long as they have breath; then another one does */
      forum(s) {
        const room = place(s, 'half', 0.8), all = both(s, room, 0.8, 0.3, 160), under = both(s, room, 0.8, 0.06, 160), C = [0, 1, 1].map((d) => channel(s, d, all, { mouth: true })); let last = null, busy = 0, had = 0, p = at.i; hums(s, 0.006);
        /* frames to a cell, the voice that is read, the lowest note of its register, its channel, where it sits, how near it is, how loud */
        const H = [[6, 0, 175, 0, -0.7, 2200, 1], [8, 1, 139, 1, 0.5, 1500, 1], [10, 0, 104, 2, 0.1, 1300, 0.9], [7, 1, 262, 0, 0.8, 1700, 0.7], [12, 0, 87, 1, -0.4, 1000, 1], [9, 1, 116, 2, -0.9, 1100, 0.8], [7, 0, 208, 2, 0.35, 2600, 0.7]].map(([per, v, from, ch, pan, low, g], i) => ({ per, v, from, ch, pan, low, g, dir: i % 3 === 2 ? -1 : 1, p: at.i + 46 * i })), own = (hz, from) => { while (hz >= 2 * from) hz /= 2; while (hz < from) hz *= 2; return hz; };
        s.every(0, (t0) => {
          const k = s.dark ? 2 : 1, t = grid(t0); if (t < busy) return 0.4; const free = H.filter((h) => h !== last && C[h.ch].busy < t); if (!free.length) return 0.3; const h = (last = s.pick(free)), c = C[h.ch], o = []; let f = 0;
          for (let n = 3 + Math.floor(9 * s.r()); n > 0; n--) { const q = note(h.v, h.p); let run = 1; while (run < 8 && note(h.v, h.p + run * h.dir) === q) run++; h.p += run * h.dir; const len = Math.max(5, Math.min(4, run) * h.per); if (q) { const hz = own(K.hz(q), h.from); o.push([f, hz, 6], [f + 1, 0, 10], [f + 3, 0, 8], [f + Math.round(len * 0.45), hz * 0.985, 6], [f + Math.round(len * 0.7), hz * 0.97, 3], [f + len - 2, 0, 1], [f + len - 1, 0, 0]); c.mouth.setValueAtTime(s.pick(VOWEL), t + f * k / 60); } f += q ? len : h.per * 2; }
          c.pan.setValueAtTime(h.pan, t); c.air.setValueAtTime(h.low / Math.sqrt(k), t); c.write(t, o, (s.dark ? 0.072 : 0.056) * h.g, k); return (s.chance(0.25) ? f * 0.6 : f + 14 + 90 * Math.pow(s.r(), 2) + (s.chance(0.18) ? 150 : 0)) / 60 * k;
        }, { first: 1 });
        /* whoever is there says something too, near by and in a register of their own, a syllable for a letter; and at the first one all the others stop and listen, until three seconds after the last */
        const mine = channel(s, 0, s.out, { mouth: true, low: 3400, pan: 0.1 });
        s.typed((what, n) => {
          if (what !== 'line') return; const k = s.dark ? 2 : 1, t = grid(s.now + 0.005), hz = own(tone(1, (p += n > had ? 1 : -1)) || 131, 156); had = n; if (s.now > busy) C.forEach((c) => c.write(t, [[0, 0, 0]], 0, k)); busy = s.now + 3;
          mine.mouth.setValueAtTime(s.pick(VOWEL), t); mine.write(t, [[0, hz, 10], [2, 0, 6], [3, hz * 0.97, 3], [4, 0, 1], [5, 0, 0]], 0.05, k);
        });
        reads(s, under, { of: [0, 0, 0.025] }); return here(s, 'forum', room);
      },
      /* the sound test: a number is changed, and one cell is heard. Otherwise nothing plays */
      music(s) {
        const room = place(s, 'booth', 0.8), all = both(s, room, 0.6, 0.7), c = channel(s, 0, all, { low: 2600, pan: 0.2 }); hums(s, 0.06); s.loop('sea').connect(s.low(900)).connect(s.gain(0.07, all));
        s.every(12, (t0, n) => { const k = s.dark ? 2 : 1, t = grid(t0), i = Math.floor(END * s.r()), q = note(0, i) || 72, z = note(1, i); c.write(t, [[0, K.hz(72), 8], [1, 0, 4], [2, 0, 0], [8, K.hz(74), 8], [9, 0, 4], [10, 0, 0]], 0.04, k); sing(s, n & 1, n & 1 ? z : q, t + 44 / 60 * k, 3, STEP * k, k, n & 1 ? 0.11 : 0.065, all, 2600); }, { even: 0.35, first: 2.5 }); return here(s, 'music', room);
      },
      /* level under level. With every one the clock of the machine is slower by a twelfth of an octave, and there is one thing less: first the register, then the wave; then the two that are left have to share a channel, frame by frame; then the wave alone, with four bits, three, two, one; then only chance, in fifteen bits, and at the end in seven: a register that runs in a ring of 127 steps */
      descent(s) {
        const d = clamp(Math.round(s.o.chamber || 0), 0, 9), slow = Math.pow(2, d / 12), room = place(s, d < 4 ? 'hall' : 'space', 0.8, slow), all = both(s, room, 0.75, 0.6, 0, 1.12), base = here(s, 'descent', room, d); hums(s, d > 7 ? 0.003 : 0.006);
        if (d < 1) { const g = s.gain(0.022); s.loop('sea', { rate: 0.5 }).connect(s.low(1200)).connect(g); g.connect(s.gain(0.3, s.out)); g.connect(room); }
        if (d === 1) at.i = END - 20;   /* the ring closes: here its end goes by, which is its beginning */
        if (d < 3) { reads(s, all, { slow, of: [[0.1, 0.17, 0.022], [0.105, 0.18, 0.024], [0.115, 0.2, 0]][d] }); return base; }
        if (d === 3) {   /* two hands on one instrument: whoever's turn it is has one frame */
          const c = channel(s, 0, all, { low: 3200 }); let age = [0, 0], was = [0, 0];
          reads(s, all, { slow, of: [0, 0, 0], each(i, t, T, k) { const n = [0, 1].map((v) => note(v, i)), run = [0, 1].map((v) => { let r = 1; while (r < 8 && note(v, i + r) === n[v]) r++; return r; }), o = []; n.forEach((q, v) => { age[v] = q === was[v] ? age[v] + 1 : 0; was[v] = q; }); for (let f = 0; f < 64; f++) { const v = f & 1, a = v ? FALL[Math.min(L - 1, Math.max(0, run[1] * 64 - f))] : FALL[Math.min(L - 1, age[0] * 64 + f)]; o.push([f, n[v] ? K.hz(n[v]) : 0, n[v] ? Math.max(1, a) : 0]); } o.push([64, 0, 0]); c.write(t, o, 0.32, k); } }); return base;
        }
        if (d < 8) {
          const b = ['deep', 'three', 'two', 'one'][d - 4], g = [0.05, 0.06, 0.058, 0.055][d - 4];
          reads(s, all, { slow, of: [0, 0, 0], each(i, t, T, k, l0) { for (const [v, n, dur] of l0) if (v === 0) { const low = n - (n > 69 ? 12 : 0), D = (d > 4 ? SHORT : LONG) / 60 * k, l = Math.min(dur * T * (d === 7 ? 0.8 : 0.96), D); s.shot(b, { at: t, f: K.hz(low) / k, from: 0.4 * (D - l) / k, dur: l, att: d === 7 ? 0.004 : 0.05, rel: d === 7 ? 0.004 : 0.15, gain: g, low: 3000, to: all }); } } }); return base;
        }
        /* what is left is chance. The notes are still there: they are how fast it is asked */
        s.every(0, (t0, i) => {
          const k = (s.dark ? 2 : 1) * slow, t = grid(t0);
          if (d === 8) { s.shot('gust', { at: t, f: K.hz(note(0, i * 5) || 67) / k, gain: s.rnd(0.06, 0.13), pan: s.rnd(-0.6, 0.6), low: 2400, to: all }); return (300 + 120 * s.r()) / 60 * k; }
          s.shot('round', { at: t, f: K.hz([48, 43, 48, 36][i % 4]) / (s.dark ? 2 : 1), gain: 0.13, low: 1100, to: all }); return (380 + 110 * (i % 4)) / 60 * k;
        }, { first: 0.8 }); return base;
      },
      /* the head stands still in the middle of the memory, between the last cell of the way there and the first of the way back. All voices have a d there, and it hangs, as a machine hangs: the same sixteen frames again and again. Now and then it goes on for a few cells, and is back. A word that is right lets it through */
      gate(s) {
        const room = place(s, 'studio', 0.8), all = both(s, room, 0.74, 0.58, 90, 1.25), A = channel(s, 0, all, { low: 1800, pan: -0.15 }), B = channel(s, 1, all, { low: 900, pan: 0.15 }), near = channel(s, 1, all, { low: 4800 }), g = s.gain(0.03), tries = s.gain(1, all); let step = 0, had = 0, bad = false, state = 'one', done = []; hums(s, 0.006);
        s.loop('sea', { rate: 0.75 }).connect(s.low(1500)).connect(g); g.connect(all); at.i = END / 2;
        const HANG = [1, 1, 2, 4, 7, 11, 7, 4, 2, 1, 1, 0, 0, 0, 0, 0], hang = (hz, o, times) => { const l = []; for (let e = 0; e < times; e++) { const a = Math.sin(Math.PI * (e + 0.5) / times); HANG.forEach((v, j) => l.push([16 * e + j + o, e || j ? 0 : hz, Math.round(v * a)])); } l.push([16 * times + o, 0, 0]); return l; };
        const hangs = s.every(0, (t0) => {
          if (at.by !== s) return 1; const k = s.dark ? 2 : 1, T = STEP * k, t = grid(t0); if (state === 'opening' || state === 'desk') { const i = at.i; at.i = (i + 1) % END; at.next = t + T; for (const [v, n, dur] of STARTS[i]) sing(s, v, n, t, dur, T, k, [0.08, 0.14, 0.02][v], all); return T; }
          if (step++ % 2 === 0) { const n = 14 + 2 * Math.floor(4 * s.r()); A.write(t, hang(K.hz(62), 0, n), 0.12, k); B.write(t, hang(K.hz(50), 8, n), 0.12, k); return (16 * n + 90) / 60 * k; }
          const n = 9 + (step >> 1) % 5 * 2; for (let i = 0; i < n; i++) for (const [v, q, dur] of STARTS[END / 2 + i]) sing(s, v, q, t + i * T / 2, Math.min(dur, n - i), T / 2, k, [0.085, 0.15, 0.02][v], tries); return n * T / 2 + s.rnd(1, 2.4) * k;
        }, { first: 0.6 });
        /* it comes loose: the sixteen frames are eight, then four, two, one, until what was a stutter is a tone; that stops, and the head goes on where it has always stood */
        const LOOSE = 152, loose = (hz) => { const o = []; let f = 0; [[16, 3], [8, 4], [4, 6], [2, 10], [1, 28]].forEach(([d, n], q) => { for (let j = 0; j < n; j++, f += d) { const v = 6 + q + j / n; for (let i = 0; i < Math.min(d, 4); i++) o.push([f + i, hz, Math.round(v * (d > 1 ? [1, 0.55, 0.25, 0.08][i] : 0.8 - 0.4 * (j & 1)))]); if (d > 4) o.push([f + 4, 0, 0]); } }); o.push([f, 0, 0]); return o; };
        /* the word: every letter is the next note of the way to the middle, whatever letter it is. A word that is wrong takes them all back, two frames for each, and there is no echo */
        const WAY = VOICES[0].filter((q) => q.at >= 96 && q.at < END / 2).map((q) => K.hz(q.n - 12)), typed = (n) => { const t = grid(s.now + 0.005), k = s.dark ? 2 : 1; if (n > had) { const hz = WAY[(n - 1) % WAY.length]; done.push(hz); near.write(t, struck(0, hz, 11, 2), 0.07, k); } else if (n < had) { done.length = Math.min(done.length, n); near.write(t, [[0, WAY[n % WAY.length], 5], [1, 0, 0]], 0.07, k); } had = n; };
        s.watch(() => {
          const G = K.V && K.V.gate; if (!G || !G.there()) return; const now = G.step(), k = s.dark ? 2 : 1, t = grid(s.now + 0.005), lids = G.lids(); s.to(g.gain, 0.03 * clamp(lids[0], 0.1, 1.2), 0.1);
          if (G.wrong() && !bad) { bad = true; const o = []; done.reverse().forEach((hz, i) => o.push([2 * i, hz, 9])); o.push([2 * done.length, 0, 0]); near.write(t, o, 0.08, k); s.shot('bank', { at: t + 2 * done.length * k / 60, rate: 0.7 / k, gain: 0.09, to: s.out }); done = []; had = 0; } else if (!G.wrong()) bad = false;
          if (now !== state) { if (now === 'opening') { s.to(tries.gain, 0, 0.1); [A, B].forEach((c, v) => c.write(t, loose(K.hz(v ? 50 : 62)), 0.13, k)); at.i = END / 2; hangs.next = t + LOOSE * k / 60; } state = now; had = 0; done = []; }
        }, 0.1); s.typed((what, n) => { const G = K.V && K.V.gate; if (what === 'line' && G && /one|two/.test(G.step()) && !bad) typed(n); }); return here(s, 'gate', room);
      },
    },
    events: {
      /* the machine comes on. A condenser is filled, and one hears the clock: sixteen ticks in a second, twice as many, four times, eight times, until they are a tone; and what it says is the third voice, read to the middle as fast as it can */
      arrive(e, me) {
        const t = grid(e.t0), k = e.dark ? 2 : 1, to = both(e, me.room || e.out, 0.9, 0.3, 90), P = [0], speed = (i) => (i < 48 ? 0.125 : i < 88 ? 0.25 : i < 120 ? 0.5 : 1), N = 250; for (let i = 0; i < N; i++) P.push(P[i] + speed(i));
        e.shot('power', { at: t, gain: 0.09, to: e.out }); channel(e, 0, to, { low: 2600 }).write(t, tape(2, N, (i) => P[i], (i) => 9 * Math.min(1, (N - i) / 130), speed), 0.09, k); return (N / 60 + 2) * k;
      },
      /* a door is a switch of banks: see `hung`. The way back is the way in, from its end to its beginning, and it stops on the note of the door one comes out of */
      passage(e, me) {
        const now = me.name || 'home', was = at.room || 'home'; at.room = now; if (now === was) return 0; const home = now === 'home', [l, click] = hung(home ? was : now), end = l[l.length - 1][0], t = grid(e.t0), k = e.dark ? 2 : 1, to = both(e, me.room || e.out, 0.9, 0.35, 90);
        channel(e, 0, to, { low: 2600 }).write(t, home ? mirror(l) : l, 0.1, k); e.shot('bank', { at: t + (home ? end - click : click) * k / 60, rate: 1 / k, gain: 0.045, to }); return (end / 60 + 1) * k;
      },
      /* the eye. What sounds sinks by itself (see `here`); this is the clock, which one can hear while it is halved: a tick every four frames, and in the end every eight */
      shift(e, me, k) { const t = grid(e.t0), to = both(e, me.room || e.out, 0.9, 0.2, 200); e.shot(k ? 'slower' : 'faster', { at: t, gain: 0.028, pan: 0.1, low: 3000, to }); e.shot('bank', { at: t + 136 / 60, rate: k ? 0.5 : 1, gain: 0.03, to }); return 4.5; },
      /* a picture comes together: cells from anywhere, a frame for each, and more and more of them are where they belong, until only what is being read just now is left. It goes as it came, from the end to the beginning */
      coalesce: (e, me) => gather(e, me, 132, false), dissolve: (e, me) => gather(e, me, 90, true),
      /* a level down: the clock falls through an octave in eight steps, and the wave opens under it, by a semitone lower at every level */
      door(e, me) {
        const t = grid(e.t0), k = e.dark ? 2 : 1, to = both(e, me.room || e.out, 0.9, 0.4, 90), N = 144, speed = (i) => 8 / (8 + Math.min(8, i / 12 | 0)), P = [at.i]; for (let i = 0; i < N; i++) P.push(P[i] - speed(i) * 0.5); e.shot('power', { at: t, gain: 0.08, rate: 0.8, to: e.out });
        channel(e, 1, to, { low: 1800 }).write(t, tape(2, N, (i) => P[i], (i, j) => 10 * Math.min(1, (N - i) / 90) * [1, 0.8, 0.6, 0.5][Math.min(3, j >> 1)], speed), 0.07, k); e.shot('gust', { at: t, gain: 0.016, rate: 1 / k, low: 1200, to }); e.shot('deep', { at: t + 1.6 * k, f: K.hz(50 - (me.level || 0)) / k, dur: 5 * k, rel: 1, gain: 0.024, to }); return 7 * k;
      },
      turn(e, me) { const t = grid(e.t0), k = e.dark ? 2 : 1, to = both(e, me.room || e.out, 0.7, 0.5, 120); e.shot('bank', { at: t, rate: 1 / k, gain: 0.05, to }); channel(e, 0, to, { low: 2200 }).write(t + 5 * k / 60, tape(1, 16, (i) => at.i + i, () => 5), 0.045, k); return 1; },
      impact(e, me) { e.shot('power', { at: grid(e.t0), gain: 0.16, rate: e.dark ? 0.5 : 0.8, to: both(e, me.room || e.out, 0.8, 0.6) }); return 2; },
      swell(e, me) { e.shot('gust', { at: grid(e.t0), f: K.hz(69) / (e.dark ? 2 : 1), gain: 0.05, low: 1800, to: both(e, me.room || e.out, 0.4, 0.8, 90) }); return 7; },
    },
  };
};
