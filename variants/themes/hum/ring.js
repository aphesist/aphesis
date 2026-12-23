/* the ring: seven lengths of cable hanging between the doors. They have weight and slack, the pointer plucks them, and
   now and then something is sent round. A door that is reached for throws a bundle of leads at the φ and plugs in. */
const STILL = V.hold || matchMedia('(prefers-reduced-motion: reduce)').matches;
const BLACK = '#1a1514', RED = '#8d0f1c', PAPER = '#fbf7f3', LIT = '#bfe3dc', LITRED = '#d2263a', DEEP = '#04171c';

function Ring() {
  /* the strands of each stretch, counted from the door it leaves: [red?, width, slack, a connector at] */
  const SETS7 = [[[0, 2.1, 0.022, 0.62]], [[0, 2.1, 0.014, 0.7], [1, 1.2, 0.022]], [[0, 2.1, 0.03, 0.42]], [[0, 2.1, 0.034, 0.6], [0, 1, 0.028]], [[0, 2.1, 0.014, 0.6], [1, 1.2, 0.008]], [[0, 2.1, 0.026, 0.55]], [[0, 1, 0.006], [0, 2.1, 0.013], [1, 1.2, 0.021]]];
  const N = 15, cords = new Map(), OUT = [];
  let last = 0, px = 0, py = 0, sent = [], nextSent = 3;
  const cord = (i, j, slack) => { const k = i + '-' + j; let c = cords.get(k); if (!c) { c = { p: null, q: null, slack, seed: i * 7 + j * 3 }; cords.set(k, c); } return c; };
  function lay(c, a, b) { c.p = new Float32Array(N * 2); const L = Math.hypot(b[0] - a[0], b[1] - a[1]), d = L * Math.sqrt(c.slack * 0.375) * 1.0; for (let n = 0; n < N; n++) { const t = n / (N - 1); c.p[n * 2] = lerp(a[0], b[0], t); c.p[n * 2 + 1] = lerp(a[1], b[1], t) + d * 4 * t * (1 - t); } c.q = c.p.slice(); }
  /* one step of the cable: it falls, it is held at both ends, it does not stretch */
  function step(c, a, b, h, w) {
    const p = c.p, q = c.q, L = Math.hypot(b[0] - a[0], b[1] - a[1]) * (1 + c.slack) / (N - 1), g = 1900 * h * h, dm = 0.988;
    for (let n = 1; n < N - 1; n++) { const i = n * 2, x = p[i], y = p[i + 1]; p[i] += (x - q[i]) * dm + w * h * h * Math.sin(n * 0.9 + c.seed); p[i + 1] += (y - q[i + 1]) * dm + g; q[i] = x; q[i + 1] = y; }
    for (let r = 0; r < 9; r++) { p[0] = a[0]; p[1] = a[1]; p[N * 2 - 2] = b[0]; p[N * 2 - 1] = b[1];
      for (let n = 0; n < N - 1; n++) { const i = n * 2, dx = p[i + 2] - p[i], dy = p[i + 3] - p[i + 1], d = Math.hypot(dx, dy) || 1e-6, f = (d - L) / d * 0.5, e0 = n === 0 ? 0 : n === N - 2 ? 2 : 1, e1 = n === N - 2 ? 0 : n === 0 ? 2 : 1; p[i] += dx * f * e0; p[i + 1] += dy * f * e0; p[i + 2] -= dx * f * e1; p[i + 3] -= dy * f * e1; } }
    p[0] = a[0]; p[1] = a[1]; p[N * 2 - 2] = b[0]; p[N * 2 - 1] = b[1];
  }
  /* the pointer goes through it like a finger over strings */
  function pluck(c, x0, y0, x1, y1) {
    const vx = x1 - x0, vy = y1 - y0, v = Math.hypot(vx, vy); if (v < 2 || v > 400) return; let hit = 0;
    for (let n = 1; n < N - 1; n++) { const X = c.p[n * 2], Y = c.p[n * 2 + 1], t = clamp(((X - x0) * vx + (Y - y0) * vy) / (v * v)), d = Math.hypot(X - x0 - vx * t, Y - y0 - vy * t); if (d < 15) { const k = (1 - d / 15) * Math.min(1, 16 / v) * 0.9; c.p[n * 2] += vx * k; c.p[n * 2 + 1] += vy * k; hit = Math.max(hit, k * v); } }
    if (hit > 3 && V.world && V.world.string) V.world.string(c.seed, hit);
  }
  const line = (x, p) => { x.beginPath(); x.moveTo(p[0], p[1]); for (let n = 1; n < N - 2; n++) { const i = n * 2; x.quadraticCurveTo(p[i], p[i + 1], (p[i] + p[i + 2]) / 2, (p[i + 1] + p[i + 3]) / 2); } x.quadraticCurveTo(p[N * 2 - 4], p[N * 2 - 3], p[N * 2 - 2], p[N * 2 - 1]); };
  const on = (p, t) => { const f = clamp(t, 0, 0.9999) * (N - 1), n = Math.floor(f), k = f - n, i = n * 2; return [lerp(p[i], p[i + 2], k), lerp(p[i + 1], p[i + 3], k), Math.atan2(p[i + 3] - p[i + 1], p[i + 2] - p[i])]; };
  function outline() {
    const e = document.createElementNS('http://www.w3.org/2000/svg', 'path'); e.setAttribute('d', V.phi.open || V.phi.path()); const L = e.getTotalLength(); if (!L) return; OUT.length = 0;
    for (let i = 0; i < 520; i++) { const q = e.getPointAtLength(i / 520 * L); OUT.push([q.x, q.y]); }
  }
  /* the leads of a door: k is how far they are out */
  function leads(x, d, k, i) {
    const c = S.center, m = c.s / 1090, ph = S.phone, dark = S.night > 0.5; if (!OUT.length) outline(); if (!OUT.length) return;
    const P = OUT.map(([a, b]) => [c.x + (a + 45) * m, c.y + (b + 90) * m]), cx = c.x + c.s / 2, cy = c.y + c.s / 2; let b0 = 0, bd = 1e9;
    P.forEach(([a, b], j) => { const v = Math.hypot(a - d.x, b - d.y); if (v < bd) { bd = v; b0 = j; } });
    const far = Math.hypot(cx - d.x, cy - d.y) || 1, ux = (cx - d.x) / far, uy = (cy - d.y) / far, n = ph ? 4 : 6, r = A.rng(i * 31 + 5), gap = ph ? 3 : 4;
    const spots = []; for (let j = 0; j < n; j++) { let q = b0, walked = 0; const want = (j - (n - 1) / 2) * (ph ? 11 : 17), s = Math.sign(want); while (Math.abs(walked) < Math.abs(want)) { const z = (q + s + P.length) % P.length; walked += Math.hypot(P[z][0] - P[q][0], P[z][1] - P[q][1]); q = z; } spots.push(P[q]); }
    spots.sort((a, b) => (a[0] * -uy + a[1] * ux) - (b[0] * -uy + b[1] * ux));
    for (let j = 0; j < n; j++) {
      const t = spots[j], o = (j - (n - 1) / 2) * gap, s = [d.x + ux * (ph ? 20 : 30) - uy * o, d.y + uy * (ph ? 20 : 30) + ux * o], u = clamp(k * 1.7 - r() * 0.55), D = Math.hypot(t[0] - s[0], t[1] - s[1]); if (u <= 0.01) continue;
      const w = [3.2, 2, 1.2, 2.6, 1.6, 3][j], red = j === 1 || j === 4, sag = D * (0.1 + r() * 0.2), e = U.MJ(Math.min(1, u * 1.02)), end = [lerp(s[0], t[0], e), lerp(s[1], t[1], e)];
      const a = [s[0] + ux * D * 0.3 * e, s[1] + uy * D * 0.3 * e + sag * e], z = [end[0] - ux * D * 0.32 * e, end[1] - uy * D * 0.32 * e + sag * 0.7 * e], col = red ? (dark ? LITRED : RED) : dark ? LIT : BLACK;
      x.lineWidth = w * (ph ? 0.8 : 1); x.strokeStyle = col; x.beginPath(); x.moveTo(...s); x.bezierCurveTo(...a, ...z, ...end); x.stroke();
      const an = Math.atan2(end[1] - z[1], end[0] - z[0]), l = ph ? 8 : 12, h = (w + 3.4) * (ph ? 0.8 : 1); x.save(); x.translate(...end); x.rotate(an); x.fillStyle = dark ? LIT : BLACK; x.fillRect(-l, -h / 2, l, h); x.fillStyle = red ? col : dark ? DEEP : PAPER; x.fillRect(-l * 0.66, -h / 2, l * 0.2, h); x.fillStyle = dark ? LIT : BLACK; if (e < 0.98) { x.fillRect(0, -h / 2 + 1, l * 0.34, 1.4); x.fillRect(0, h / 2 - 2.4, l * 0.34, 1.4); } x.restore();
    }
    /* what the pointer is looking through */
    const q = (ph ? 32 : 47) + (1 - U.MJ(k)) * 26, l = ph ? 8 : 12, jit = Math.floor(S.t * 9) % 7 === 0 ? 1 : 0; x.strokeStyle = dark ? LITRED : RED; x.lineWidth = ph ? 1.8 : 2.6; x.lineCap = 'butt'; x.beginPath();
    [[-1, -1], [1, -1], [1, 1], [-1, 1]].forEach(([a, b]) => { const X = d.x + a * q + jit, Y = d.y + b * q; x.moveTo(X, Y - b * l); x.lineTo(X, Y); x.lineTo(X - a * l, Y); }); x.globalAlpha *= clamp(k * 2); x.stroke();
  }
  const reach = new Float32Array(7);
  return function (x, e, alpha) {
    const now = S.t, dt = clamp(now - last, 0, 0.1), dark = S.night > 0.5, ph = S.phone, s7 = V.stretches(ph ? 25 : 37); last = now;
    const x0 = px, y0 = py; px = S.ptr.x; py = S.ptr.y; x.lineCap = 'round'; x.lineJoin = 'round';
    x.clearRect(0, 0, S.w, S.h);
    s7.forEach((s) => {
      if (s.a1 <= s.a0) return; const a = s.at(0), b = s.at(1);
      SETS7[s.i % 7].forEach(([red, w, slack, at], j) => {
        const c = cord(s.i, j, slack); if (!c.p) { lay(c, a, b); for (let n = 0; n < 90; n++) step(c, a, b, 1 / 60, 0); }
        if (STILL) for (let n = 0; n < 2; n++) step(c, a, b, 1 / 60, 0); else { if (S.ptr.seen) pluck(c, x0, y0, px, py); const m = Math.max(1, Math.round(dt * 60)); for (let n = 0; n < m; n++) step(c, a, b, 1 / 60, 90 * Math.sin(now * 0.8 + s.i * 1.7) + 50 * Math.sin(now * 2.3 + s.i)); }
        x.lineWidth = w * (ph ? 0.8 : 1); x.strokeStyle = red ? (dark ? LITRED : RED) : dark ? LIT : BLACK; line(x, c.p); x.stroke();
        if (at) { const [X, Y, q] = on(c.p, at), l = ph ? 9 : 13, h = ph ? 4.4 : 6; x.save(); x.translate(X, Y); x.rotate(q); x.fillStyle = dark ? LIT : BLACK; x.fillRect(-l / 2, -h / 2, l, h); x.fillStyle = dark ? DEEP : PAPER; x.fillRect(-l * 0.1, -h / 2, l * 0.18, h); x.restore(); }
      });
    });
    /* something is sent: it runs from door to door, and may go on from there */
    if (!STILL && now > nextSent) { nextSent = now + 2.4 + Math.random() * 5; const k = Math.floor(Math.random() * s7.length); sent.push({ i: s7[k].i, t: 0, back: Math.random() < 0.4, hops: 1 + Math.floor(Math.random() * 4) }); }
    sent = sent.filter((o) => {
      const s = s7.find((q) => q.i === o.i); if (!s) return false; o.t += dt * 420 / Math.max(60, s.len); const c = cord(o.i, 0, 0); if (!c.p) return false;
      if (o.t >= 1) { if (--o.hops <= 0) return false; const n = o.back ? s7.find((q) => q.j === o.i) : s7.find((q) => q.i === s.j); if (!n) return false; o.i = n.i; o.t = 0; return true; }
      x.strokeStyle = dark ? '#fff' : RED; x.lineWidth = ph ? 2.6 : 3.6; x.beginPath(); for (let n = 0; n <= 5; n++) { const t = clamp(o.t - n * 0.012), q = on(c.p, o.back ? 1 - t : t); x[n ? 'lineTo' : 'moveTo'](q[0], q[1]); } x.stroke(); return true;
    });
    S.doors.forEach((d, i) => { const t = d.on ? 1 : 0; reach[i] = STILL ? t : clamp(reach[i] + (t ? dt / 0.46 : -dt / 0.3)); if (reach[i] > 0.004) { x.save(); leads(x, d, reach[i], i); x.restore(); } });
  };
}

/* the φ: crimson that has dried on something dark and come off it again, torn across by a bad signal, its black printed a
   little off. By night only its lines are left */
const TEARS = [[217, 5.4], [273, 2.6], [286, 2.2], [333, 1.8], [457, 5.4], [543, 2.2], [572, 2.8], [613, 3.2], [664, 2], [736, 1.8], [806, 2.4]];
const SEAL = (() => {
  const r = A.rng(77); let t = '', k = '', w = '', n = '', c = '';
  TEARS.forEach(([y, h]) => { let d = 'M60 ' + y; for (let x = 60; x < 960; x += 45) d += 'L' + (x + 45) + ' ' + (y + (r() - 0.5) * 1.4).toFixed(1); d += 'L960 ' + (y + h); for (let x = 960; x > 60; x -= 45) d += 'L' + (x - 45) + ' ' + (y + h * (0.7 + r() * 0.6)).toFixed(1); t += d + 'Z'; });
  const blot = (x, y, q) => { let d = ''; for (let i = 0; i < 8; i++) { const a = i / 8 * 6.283, z = q * (0.7 + r() * 0.5); d += (i ? 'L' : 'M') + (x + Math.cos(a) * z).toFixed(1) + ' ' + (y + Math.sin(a) * z).toFixed(1); } return d + 'Z'; };
  for (let i = 0; i < 120; i++) k += blot(180 + r() * 640, 130 + r() * 840, 1.6 + Math.pow(r(), 3) * 7); for (let i = 0; i < 90; i++) w += blot(180 + r() * 640, 130 + r() * 840, 1.4 + Math.pow(r(), 3) * 5.4);
  /* where it has come off, or dried black: a field cut at a height, as shapes */
  const field = (x, y) => U.fbm(x * 0.0065 + 3, y * 0.0042 + 9) + 0.32 * U.noise(x * 0.034, y * 0.013) - 0.16, cut = (t, up) => {
    const q = 9, o = [], F = new Map(), at = (i, j) => { const k = i * 1000 + j; let v = F.get(k); if (v === undefined) F.set(k, v = (field(i * q, j * q) - t) * (up ? 1 : -1)); return v; };
    for (let j = 10; j < 113; j++) { let run = -1; for (let i = 15; i <= 98; i++) {
      const v = [at(i, j), at(i + 1, j), at(i + 1, j + 1), at(i, j + 1)], full = i < 98 && v.every((z) => z > 0); if (full) { if (run < 0) run = i; continue; } if (run >= 0) { o.push('M' + run * q + ' ' + j * q + 'H' + i * q + 'V' + (j + 1) * q + 'H' + run * q + 'Z'); run = -1; }
      if (i === 98 || v.every((z) => z <= 0)) continue; const P = [[i, j], [i + 1, j], [i + 1, j + 1], [i, j + 1]], l = []; for (let e = 0; e < 4; e++) { const n = (e + 1) % 4; if (v[e] > 0) l.push(P[e]); if ((v[e] > 0) !== (v[n] > 0)) { const m = v[e] / (v[e] - v[n]); l.push([lerp(P[e][0], P[n][0], m), lerp(P[e][1], P[n][1], m)]); } } o.push('M' + l.map(([a, b]) => (a * q).toFixed(1) + ' ' + (b * q).toFixed(1)).join('L') + 'Z');
    } } return o.join('');
  };
  const dried = cut(0.62, true), fresh = cut(0.4, false);
  for (let y = 60; y < 1010; y += 8.6) n += 'M60 ' + y.toFixed(1) + 'h900v6.1h-900z';
  const strips = [[-90, 217, 0], [217, 286, 7], [286, 457, 0], [457, 543, -6], [543, 613, 3], [613, 1100, 0]];
  strips.forEach(([a, b], i) => { c += '<clipPath id="v-s' + i + '"><path d="M-300 ' + a + 'h1700v' + (b - a) + 'h-1700z"/></clipPath>'; });
  return {
    defs: '<clipPath id="v-c"><use href="#aph-ink"/></clipPath>' + c,
    under: '<g class="day"><use href="#aph-ink" class="sh" transform="translate(9 8)"/></g><g class="ngt"><use href="#aph-ink" class="gw"/><use href="#aph-ink" class="fr" transform="translate(7 1)"/><use href="#aph-ink" class="fb" transform="translate(-7 -1)"/></g>',
    over: '<g class="day">' + strips.map(([, , d], i) => '<g clip-path="url(#v-s' + i + ')"><use href="#aph-ink" class="ph s' + i + '" transform="translate(' + d + ' 0)"/></g>').join('') + '<g clip-path="url(#v-c)"><path class="fre" d="' + fresh + '"/><path class="dri" d="' + dried + '"/><path class="k" d="' + k + '"/><path class="w" d="' + w + '"/><path class="t" d="' + t + '"/></g></g><g class="ngt" clip-path="url(#v-c)"><use href="#aph-ink" class="bd"/><path class="sc" d="' + n + '"/><path class="rd" d="M0 402h1000v14h-1000z"/><path class="bk" d="M0 420h1000v5h-1000zM0 214h1000v7h-1000zM0 512h1000v9h-1000zM0 640h1000v4h-1000zM0 742h1000v4h-1000zM0 800h1000v3h-1000z"/></g>',
  };
})();
