/* the ring: seven lengths of cable hanging between the doors. They have weight and slack, the pointer plucks them, and
   now and then something is sent round. A door that is reached for throws a bundle of leads at the φ and plugs in.
   All of it is lines and boxes that the card draws on a canvas of its own over the street, only as large as the ring. How it hangs
   is worked out on every frame; it is drawn when any of it has moved by a tenth of a pixel */
const STILL = V.hold || V.calm;
const BLACK = '#1a1514', RED = '#8d0f1c', PAPER = '#fbf7f3', LIT = '#bfe3dc', LITRED = '#d2263a', DEEP = '#04171c';

function* Ring(box) {
  const cv = document.createElement('canvas'), G = V.gl(cv, { alpha: true }); if (!G) return null; const gl = G.gl; cv.style.display = 'none'; box.appendChild(cv);
  /* A line is a strip along its way, a box four corners. q: where in it a point lies, across and (only at the round ends of a line) beyond it;
     h: half its size, for a line less than nothing and half its width. P: the canvas, on the page */
  const prog = G.prog(`#version 300 es
layout(location=0) in vec4 A;layout(location=1) in vec2 H;layout(location=2) in vec4 C;uniform vec4 P;out vec2 q;flat out vec2 h;flat out vec4 c;
void main(){q=A.zw;h=H;c=C;gl_Position=vec4((A.xy-P.xy)/P.zw*vec2(2.,-2.)+vec2(-1.,1.),0.,1.);}`, `#version 300 es
precision highp float;in vec2 q;flat in vec2 h;flat in vec4 c;uniform float D;out vec4 O;
void main(){vec2 a=clamp((h-abs(q))*D+.5,0.,1.);O=vec4(c.rgb,1.)*c.a*(h.x<0.?clamp((h.y-length(q))*D+.5,0.,1.):a.x*a.y);}`);
  const buf = gl.createBuffer(), F = new Float32Array(7 * 6000), I = new Uint32Array(F.buffer), X = new Float32Array(64), Y = new Float32Array(64); let n = 0, open = false, wide = 0;
  const colour = (c, a) => { const [r, g, b] = U.rgb(c); return (Math.round((a === undefined ? 1 : a) * 255) << 24 | Math.round(b * 255) << 16 | Math.round(g * 255) << 8 | Math.round(r * 255)) >>> 0; };
  gl.bindBuffer(gl.ARRAY_BUFFER, buf); [[4, gl.FLOAT, 0], [2, gl.FLOAT, 16], [4, gl.UNSIGNED_BYTE, 24]].forEach(([k, t, o], i) => { gl.enableVertexAttribArray(i); gl.vertexAttribPointer(i, k, t, t !== gl.FLOAT, 28, o); });
  /* one corner more; everything is one strip, so that the first one of a thing is said twice, and before it the last one of the thing before */
  function put(x, y, u, v, hx, hy, c) {
    if (n > 5990) return; if (!open) { open = true; if (n) { F.copyWithin(n * 7, n * 7 - 7, n * 7); n++; put(x, y, u, v, hx, hy, c); } }
    const o = n++ * 7; F[o] = x; F[o + 1] = y; F[o + 2] = u; F[o + 3] = v; F[o + 4] = hx; F[o + 5] = hy; I[o + 6] = c;
  }
  /* the line through the first m points of X and Y */
  function stroke(m, w, c) {
    const r = w / 2, e = r + 1; open = false;
    for (let i = 0; i < m; i++) {
      const a = Math.max(0, i - 1), b = Math.min(m - 1, i + 1), dx = X[b] - X[a], dy = Y[b] - Y[a], l = Math.hypot(dx, dy) || 1, tx = dx / l * e, ty = dy / l * e, x = X[i], y = Y[i];
      if (!i) { put(x - tx - ty, y - ty + tx, e, e, -1, r, c); put(x - tx + ty, y - ty - tx, e, -e, -1, r, c); } put(x - ty, y + tx, 0, e, -1, r, c); put(x + ty, y - tx, 0, -e, -1, r, c); if (i === m - 1) { put(x + tx - ty, y + ty + tx, e, e, -1, r, c); put(x + tx + ty, y + ty - tx, e, -e, -1, r, c); }
    }
  }
  /* a box from x0 y0 to x1 y1, about the point x y and turned by the angle whose cosine and sine are k and s */
  function rect(x, y, k, s, x0, y0, x1, y1, c) { const u = (x0 + x1) / 2, v = (y0 + y1) / 2, p = (x1 - x0) / 2, q = (y1 - y0) / 2; open = false; for (let i = 0; i < 4; i++) { const a = (i & 1 ? 1 : -1) * (p + 1), b = (i & 2 ? 1 : -1) * (q + 1); put(x + (u + a) * k - (v + b) * s, y + (u + a) * s + (v + b) * k, a, b, p, q, c); } }

  /* ---------- the cables ---------- */
  /* the strands of each stretch, counted from the door it leaves: [red?, width, slack, a connector at] */
  const SETS7 = [[[0, 2.1, 0.022, 0.62]], [[0, 2.1, 0.014, 0.7], [1, 1.2, 0.022]], [[0, 2.1, 0.03, 0.42]], [[0, 2.1, 0.034, 0.6], [0, 1, 0.028]], [[0, 2.1, 0.014, 0.6], [1, 1.2, 0.008]], [[0, 2.1, 0.026, 0.55]], [[0, 1, 0.006], [0, 2.1, 0.013], [1, 1.2, 0.021]]];
  /* p: where its joints are, q: where they were a step earlier, s: where they were drawn last, v: where they are on this frame */
  const N = 15, H = 1 / 60, cords = SETS7.map((l, i) => l.map(([red, w, slack, at], j) => ({ red, w, slack, at, sway: Array.from({ length: N }, (_, k) => Math.sin(k * 0.9 + i * 7 + j * 3)), p: null, q: null, s: new Float32Array(N * 2).fill(-1e9), v: new Float32Array(N * 2) })));
  function hang(c, a, b) { c.p = new Float32Array(N * 2); const L = Math.hypot(b[0] - a[0], b[1] - a[1]), d = L * Math.sqrt(c.slack * 0.375); for (let k = 0; k < N; k++) { const t = k / (N - 1); c.p[k * 2] = lerp(a[0], b[0], t); c.p[k * 2 + 1] = lerp(a[1], b[1], t) + d * 4 * t * (1 - t); } c.q = c.p.slice(); for (let k = 0; k < 90; k++) step(c, a, b, 0); }
  /* one step of the cable, a sixtieth of a second: it falls, it is held at both ends, it does not stretch */
  function step(c, a, b, w) {
    const p = c.p, q = c.q, L = Math.hypot(b[0] - a[0], b[1] - a[1]) * (1 + c.slack) / (N - 1), g = 1900 * H * H, dm = 0.988; w *= H * H;
    for (let k = 1; k < N - 1; k++) { const i = k * 2, x = p[i], y = p[i + 1]; p[i] += (x - q[i]) * dm + w * c.sway[k]; p[i + 1] += (y - q[i + 1]) * dm + g; q[i] = x; q[i + 1] = y; }
    for (let r = 0; r < 9; r++) { ends(p, a, b);
      for (let k = 0; k < N - 1; k++) { const i = k * 2, dx = p[i + 2] - p[i], dy = p[i + 3] - p[i + 1], d = Math.sqrt(dx * dx + dy * dy) || 1e-6, f = (d - L) / d * 0.5, e0 = k === 0 ? 0 : k === N - 2 ? 2 : 1, e1 = k === N - 2 ? 0 : k === 0 ? 2 : 1; p[i] += dx * f * e0; p[i + 1] += dy * f * e0; p[i + 2] -= dx * f * e1; p[i + 3] -= dy * f * e1; } }
    ends(p, a, b);
  }
  function ends(p, a, b) { p[0] = a[0]; p[1] = a[1]; p[N * 2 - 2] = b[0]; p[N * 2 - 1] = b[1]; }
  /* The pointer goes through it like a finger over strings: from x y by vx vy, in dt. A quick one takes each joint only so far along,
     as far on a screen that is quick itself as on one that is not */
  function pluck(c, x, y, vx, vy, dt) {
    const v = Math.hypot(vx, vy), V1 = v / dt, most = 16 * (V1 + 720) / (V1 + 30 / dt);
    for (let k = 1; k < N - 1; k++) { const i = k * 2, X = c.p[i], Y = c.p[i + 1], t = clamp(((X - x) * vx + (Y - y) * vy) / (v * v)), d = Math.hypot(X - x - vx * t, Y - y - vy * t); if (d < 15) { const f = (1 - d / 15) * Math.min(1, most / v) * 0.9; c.p[i] += vx * f; c.p[i + 1] += vy * f; } }
  }
  /* round over its joints */
  function cable(p, w, c) {
    let m = 0; X[m] = p[0]; Y[m++] = p[1]; let x0 = p[0], y0 = p[1];
    for (let k = 1; k < N - 1; k++) { const i = k * 2, last = k === N - 2, x1 = last ? p[i + 2] : (p[i] + p[i + 2]) / 2, y1 = last ? p[i + 3] : (p[i + 1] + p[i + 3]) / 2; for (let j = 1; j < 5; j++) { const t = j / 4, u = 1 - t; X[m] = u * u * x0 + 2 * u * t * p[i] + t * t * x1; Y[m++] = u * u * y0 + 2 * u * t * p[i + 1] + t * t * y1; } x0 = x1; y0 = y1; }
    stroke(m, w, c);
  }
  const AT = [0, 0, 1, 0], on = (p, t) => { const f = clamp(t, 0, 0.9999) * (N - 1), k = Math.floor(f), i = k * 2, dx = p[i + 2] - p[i], dy = p[i + 3] - p[i + 1], l = Math.hypot(dx, dy) || 1; AT[0] = p[i] + dx * (f - k); AT[1] = p[i + 1] + dy * (f - k); AT[2] = dx / l; AT[3] = dy / l; return AT; };

  /* ---------- the leads ---------- */
  /* the outline of the φ, in its own units */
  const OUT = new Float32Array(1040), way = document.createElementNS('http://www.w3.org/2000/svg', 'path'); way.setAttribute('d', V.phi.open || V.phi.path()); const round = way.getTotalLength();
  for (let i = 0; i < 520; i++) { const q = way.getPointAtLength(i / 520 * round); OUT[i * 2] = q.x; OUT[i * 2 + 1] = q.y; if (i % 8 === 7) yield; }
  /* the leads of a door: k is how far they are out */
  function leads(d, k, i, jit) {
    const c = S.center, m = c.s / 1090, ph = S.phone, dark = S.night > 0.5, x0 = c.x + 45 * m, y0 = c.y + 90 * m, cx = c.x + c.s / 2, cy = c.y + c.s / 2, u0 = (d.x - x0) / m, v0 = (d.y - y0) / m, M = OUT.length / 2; let b0 = 0, bd = 1e12;
    for (let j = 0; j < M; j++) { const a = OUT[j * 2] - u0, b = OUT[j * 2 + 1] - v0, v = a * a + b * b; if (v < bd) { bd = v; b0 = j; } }
    const far = Math.hypot(cx - d.x, cy - d.y) || 1, ux = (cx - d.x) / far, uy = (cy - d.y) / far, n = ph ? 4 : 6, r = A.rng(i * 31 + 5), gap = ph ? 3 : 4, spots = [], lit = dark ? LIT : BLACK, red = dark ? LITRED : RED;
    for (let j = 0; j < n; j++) { let q = b0, walked = 0; const want = Math.abs(j - (n - 1) / 2) * (ph ? 11 : 17) / m, s = Math.sign(j - (n - 1) / 2); while (walked < want) { const z = (q + s + M) % M; walked += Math.hypot(OUT[z * 2] - OUT[q * 2], OUT[z * 2 + 1] - OUT[q * 2 + 1]); q = z; } spots.push([x0 + OUT[q * 2] * m, y0 + OUT[q * 2 + 1] * m]); }
    spots.sort((a, b) => (a[0] * -uy + a[1] * ux) - (b[0] * -uy + b[1] * ux));
    for (let j = 0; j < n; j++) {
      const t = spots[j], o = (j - (n - 1) / 2) * gap, sx = d.x + ux * (ph ? 20 : 30) - uy * o, sy = d.y + uy * (ph ? 20 : 30) + ux * o, u = clamp(k * 1.7 - r() * 0.55), D = Math.hypot(t[0] - sx, t[1] - sy); if (u <= 0.01) continue;
      const w = [3.2, 2, 1.2, 2.6, 1.6, 3][j], hot = j === 1 || j === 4, sag = D * (0.1 + r() * 0.2), e = U.MJ(Math.min(1, u * 1.02)), ex = lerp(sx, t[0], e), ey = lerp(sy, t[1], e), ax = sx + ux * D * 0.3 * e, ay = sy + uy * D * 0.3 * e + sag * e, zx = ex - ux * D * 0.32 * e, zy = ey - uy * D * 0.32 * e + sag * 0.7 * e;
      for (let q = 0; q < 25; q++) { const b = q / 24, a = 1 - b, A = a * a * a, B = 3 * a * a * b, C = 3 * a * b * b, E = b * b * b; X[q] = A * sx + B * ax + C * zx + E * ex; Y[q] = A * sy + B * ay + C * zy + E * ey; } stroke(25, w * (ph ? 0.8 : 1), colour(hot ? red : lit));
      const an = Math.atan2(ey - zy, ex - zx), co = Math.cos(an), si = Math.sin(an), l = ph ? 8 : 12, h = (w + 3.4) * (ph ? 0.8 : 1); rect(ex, ey, co, si, -l, -h / 2, 0, h / 2, colour(lit)); rect(ex, ey, co, si, -l * 0.66, -h / 2, -l * 0.46, h / 2, colour(hot ? red : dark ? DEEP : PAPER)); if (e < 0.98) { rect(ex, ey, co, si, 0, -h / 2 + 1, l * 0.34, -h / 2 + 2.4, colour(lit)); rect(ex, ey, co, si, 0, h / 2 - 2.4, l * 0.34, h / 2 - 1, colour(lit)); }
    }
    /* what the pointer is looking through */
    const q = (ph ? 32 : 47) + (1 - U.MJ(k)) * 26, l = ph ? 8 : 12, h = ph ? 0.9 : 1.3, c0 = colour(red, clamp(k * 2)), bar = (x, y, a, b) => rect(x, y, 1, 0, Math.min(0, a) - h, Math.min(0, b) - h, Math.max(0, a) + h, Math.max(0, b) + h, c0);
    for (let j = 0; j < 4; j++) { const a = j === 1 || j === 2 ? 1 : -1, b = j > 1 ? 1 : -1, x = d.x + a * q + jit, y = d.y + b * q; bar(x, y, 0, -b * (l - h)); bar(x - 2 * a * h, y, -a * (l - 3 * h), 0); }
  }

  /* ---------- frame by frame ---------- */
  const reach = new Float32Array(7), was = new Float32Array(14), at = { x: 0, y: 0, w: 0, h: 0 }; let s7 = [], gap0 = 0, lag = 0, px = 0, py = 0, sent = [], nextSent = 3, seen = 0, shown = '', night = false, jit = 0;
  /* the canvas: round the doors' ellipse, with room for what hangs out of it, from one of the screen's own points to another */
  function fit() {
    const e = V.ellipse(), d = S.px, m = 82, x = Math.max(0, Math.floor((e.cx - e.Rx - m) * d)), y = Math.max(0, Math.floor((e.cy + S.oy - e.Ry - m) * d)), w = Math.min(Math.round(S.w * d), Math.ceil((e.cx + e.Rx + m) * d)) - x, h = Math.min(Math.round(S.h * d), Math.ceil((e.cy + S.oy + e.Ry + m) * d)) - y;
    if (wide === d && at.x === x / d && at.y === y / d && cv.width === w && cv.height === h) return false; wide = d; cv.width = w; cv.height = h; Object.assign(at, { x: x / d, y: y / d, w: w / d, h: h / d }); Object.assign(cv.style, { left: at.x + 'px', top: at.y + 'px', width: at.w + 'px', height: at.h + 'px' }); return true;
  }
  /* the stretches between the doors, when these have moved */
  function doors() {
    const gap = S.phone ? 25 : 37; let same = gap === gap0; S.doors.forEach((d, i) => { if (d.x !== was[i * 2] || d.y !== was[i * 2 + 1]) { same = false; was[i * 2] = d.x; was[i * 2 + 1] = d.y; } }); if (same) return;
    gap0 = gap; s7 = V.stretches(gap).filter((s) => s.a1 > s.a0); s7.forEach((s) => { s.a = s.at(0); s.b = s.at(1); });
  }
  function draw() {
    const dark = S.night > 0.5, ph = S.phone, line = colour(dark ? LIT : BLACK), red = colour(dark ? LITRED : RED), back = colour(dark ? DEEP : PAPER); n = 0;
    for (const s of s7) for (const c of cords[s.i % 7]) { cable(c.v, c.w * (ph ? 0.8 : 1), c.red ? red : line); c.s.set(c.v); if (c.at) { const [x, y, k, z] = on(c.v, c.at), l = ph ? 9 : 13, h = ph ? 4.4 : 6; rect(x, y, k, z, -l / 2, -h / 2, l / 2, h / 2, line); rect(x, y, k, z, -l * 0.1, -h / 2, l * 0.08, h / 2, back); } }
    for (const o of sent) { const p = cords[o.i % 7][0].v; let m = 0; for (let k = 0; k < 6; k++) { const t = o.t - k * 0.012; if (t <= 0 && m) break; on(p, o.back ? 1 - clamp(t) : t); X[m] = AT[0]; Y[m++] = AT[1]; } stroke(m, ph ? 2.6 : 3.6, dark ? 0xffffffff : red); }
    S.doors.forEach((d, i) => { if (reach[i] > 0.004) leads(d, reach[i], i, jit); });
    gl.viewport(0, 0, cv.width, cv.height); gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT); gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA); const u = prog.use().u; gl.uniform4f(u.P, at.x, at.y, at.w, at.h); gl.uniform1f(u.D, wide); gl.bufferData(gl.ARRAY_BUFFER, F.subarray(0, n * 7), gl.STREAM_DRAW); gl.drawArrays(gl.TRIANGLE_STRIP, 0, n);
  }
  yield G.compiled;
  return {
    frame(dt) {
      const now = S.t, k = S.ring && !S.route && !(V.chooser && V.chooser.on) ? 1 : 0, vx = S.ptr.x - px, vy = S.ptr.y - py, x0 = px, y0 = py, v = Math.hypot(vx, vy); px = S.ptr.x; py = S.ptr.y; seen += (k - seen) * (1 - Math.exp(-dt * 3.2));
      const o = seen < 0.004 ? '' : seen > 0.996 ? '1' : seen.toFixed(3); if (o !== shown) { shown = o; cv.style.display = o ? 'block' : 'none'; cv.style.opacity = o; } if (!o) { if (!k) seen = 0; wide = 0; return; }
      let go = fit(); doors(); lag = Math.min(lag + dt, 0.1); const m = STILL ? 2 : Math.floor(lag / H), f = STILL ? 1 : lag / H - m, finger = !STILL && S.ptr.seen && v > 48 * dt && v < 9600 * dt; lag -= m * H; if (STILL) lag = 0;
      for (const s of s7) {
        const w = STILL ? 0 : 90 * Math.sin(now * 0.8 + s.i * 1.7) + 50 * Math.sin(now * 2.3 + s.i);
        for (const c of cords[s.i % 7]) { if (!c.p) hang(c, s.a, s.b); if (finger) pluck(c, x0, y0, vx, vy, dt); for (let i = 0; i < m; i++) step(c, s.a, s.b, w); const { p, q, v: e } = c; for (let i = 0; i < N * 2; i++) e[i] = q[i] + (p[i] - q[i]) * f; ends(e, s.a, s.b); for (let i = 0; i < N * 2 && !go; i++) go = Math.abs(e[i] - c.s[i]) > 0.08; }
      }
      /* something is sent: it runs from door to door, and may go on from there */
      if (!STILL && now > nextSent && s7.length) { nextSent = now + 2.4 + Math.random() * 5; sent.push({ i: s7[Math.floor(Math.random() * s7.length)].i, t: 0, back: Math.random() < 0.4, hops: 1 + Math.floor(Math.random() * 4) }); }
      if (sent.length) { go = true; sent = sent.filter((o) => { const s = s7.find((q) => q.i === o.i); if (!s) return false; o.t += dt * 420 / Math.max(60, s.len); if (o.t < 1) return true; if (--o.hops <= 0) return false; const q = s7.find((q) => (o.back ? q.j === o.i : q.i === s.j)); if (!q) return false; o.i = q.i; o.t = 0; return true; }); }
      let out = false; S.doors.forEach((d, i) => { const t = d.on ? 1 : 0, r = STILL ? t : clamp(reach[i] + (t ? dt / 0.46 : -dt / 0.3)); if (r !== reach[i]) { reach[i] = r; go = true; } out = out || r > 0.004; });
      const j = out && Math.floor(now * 9) % 7 === 0 ? 1 : 0, dark = S.night > 0.5; if (go || j !== jit || dark !== night) { jit = j; night = dark; draw(); }
    },
    still(x, w, h) { if (!shown) return; draw(); x.globalAlpha = seen; x.drawImage(cv, at.x / S.w * w, at.y / S.h * h, at.w / S.w * w, at.h / S.h * h); x.globalAlpha = 1; },
    end() { G.end(); },
  };
}

/* the φ: crimson that has dried on something dark and come off it again, torn across by a bad signal, its black printed a
   little off. By night only its lines are left */
const TEARS = [[217, 5.4], [273, 2.6], [286, 2.2], [333, 1.8], [457, 5.4], [543, 2.2], [572, 2.8], [613, 3.2], [664, 2], [736, 1.8], [806, 2.4]];
/* It is made while the world is, in slices; whoever asks for it before that has it at once. The site's own φ is not seen here, so that its
   edge does not have to boil */
const SEAL = (() => {
  function* material() {
    const r = A.rng(77); let t = '', k = '', w = '', n = '', c = '';
    TEARS.forEach(([y, h]) => { let d = 'M60 ' + y; for (let x = 60; x < 960; x += 45) d += 'L' + (x + 45) + ' ' + (y + (r() - 0.5) * 1.4).toFixed(1); d += 'L960 ' + (y + h); for (let x = 960; x > 60; x -= 45) d += 'L' + (x - 45) + ' ' + (y + h * (0.7 + r() * 0.6)).toFixed(1); t += d + 'Z'; });
    const blot = (x, y, q) => { let d = ''; for (let i = 0; i < 8; i++) { const a = i / 8 * 6.283, z = q * (0.7 + r() * 0.5); d += (i ? 'L' : 'M') + (x + Math.cos(a) * z).toFixed(1) + ' ' + (y + Math.sin(a) * z).toFixed(1); } return d + 'Z'; };
    for (let i = 0; i < 120; i++) k += blot(180 + r() * 640, 130 + r() * 840, 1.6 + Math.pow(r(), 3) * 7); for (let i = 0; i < 90; i++) w += blot(180 + r() * 640, 130 + r() * 840, 1.4 + Math.pow(r(), 3) * 5.4);
    /* Where it has come off, or dried black: a field cut at a height. Each cell of a grid says where the edge goes through it, from one of
       its sides to another (a side is named by its first corner, and whether it goes down), and the edges are followed until they close:
       only outlines, for the φ is painted again whenever its form changes */
    const field = (x, y) => U.fbm(x * 0.0065 + 3, y * 0.0042 + 9) + 0.32 * U.noise(x * 0.034, y * 0.013) - 0.16, cut = function* (t, up) {
      const q = 9, W = 128, F = new Float64Array(W * 116).fill(-1e9), next = new Map(), where = new Map(); let o = '';
      for (let j = 10; j < 114; j++) { for (let i = 15; i < 99; i++) F[j * W + i] = (field(i * q, j * q) - t) * (up ? 1 : -1); if (j % 6 === 0) yield; }
      for (let j = 9; j < 114; j++) { if (j % 12 === 0) yield; for (let i = 14; i < 99; i++) {
        const v0 = F[j * W + i], v1 = F[j * W + i + 1], v2 = F[(j + 1) * W + i + 1], v3 = F[(j + 1) * W + i], in0 = v0 > 0; if ((v1 > 0) === in0 && (v2 > 0) === in0 && (v3 > 0) === in0) continue;
        const v = [v0, v1, v2, v3], P = [[i, j], [i + 1, j], [i + 1, j + 1], [i, j + 1]], K = [(j * W + i) * 2, (j * W + i + 1) * 2 + 1, ((j + 1) * W + i) * 2, (j * W + i) * 2 + 1]; let first = -1, last = -1;
        for (let e = 0; e < 4; e++) { const n = (e + 1) % 4; if ((v[e] > 0) === (v[n] > 0)) continue; const m = v[e] / (v[e] - v[n]); where.set(K[e], [lerp(P[e][0], P[n][0], m) * q, lerp(P[e][1], P[n][1], m) * q]); if (v[e] > 0) last = K[e]; else if (last >= 0) { next.set(last, K[e]); last = -1; } else first = K[e]; }
        if (last >= 0) next.set(last, first);
      } }
      yield; while (next.size) { let [k] = next.keys(), c = 'M'; while (next.has(k)) { const [x, y] = where.get(k), n = next.get(k); o += c + x.toFixed(1) + ' ' + y.toFixed(1); c = 'L'; next.delete(k); k = n; } o += 'Z'; } return o;
    };
    const dried = yield* cut(0.62, true); yield; const fresh = yield* cut(0.4, false); yield;
    for (let y = 60; y < 1010; y += 8.6) n += 'M60 ' + y.toFixed(1) + 'h900v6.1h-900z';
    const strips = [[-90, 217, 0], [217, 286, 7], [286, 457, 0], [457, 543, -6], [543, 613, 3], [613, 1100, 0]];
    strips.forEach(([a, b], i) => { c += '<clipPath id="v-s' + i + '"><path d="M-300 ' + a + 'h1700v' + (b - a) + 'h-1700z"/></clipPath>'; });
    return {
      defs: '<clipPath id="v-c"><use href="#aph-ink"/></clipPath>' + c,
      under: '<g class="day"><use href="#aph-ink" class="sh" transform="translate(9 8)"/></g><g class="ngt"><use href="#aph-ink" class="gw"/><use href="#aph-ink" class="fr" transform="translate(7 1)"/><use href="#aph-ink" class="fb" transform="translate(-7 -1)"/></g>',
      over: '<g class="day">' + strips.map(([, , d], i) => '<g clip-path="url(#v-s' + i + ')"><use href="#aph-ink" class="ph s' + i + '" transform="translate(' + d + ' 0)"/></g>').join('') + '<g clip-path="url(#v-c)"><path class="fre" d="' + fresh + '"/><path class="dri" d="' + dried + '"/><path class="k" d="' + k + '"/><path class="w" d="' + w + '"/><path class="t" d="' + t + '"/></g></g><g class="ngt" clip-path="url(#v-c)"><use href="#aph-ink" class="bd"/><path class="sc" d="' + n + '"/><path class="rd" d="M0 402h1000v14h-1000z"/><path class="bk" d="M0 420h1000v5h-1000zM0 214h1000v7h-1000zM0 512h1000v9h-1000zM0 640h1000v4h-1000zM0 742h1000v4h-1000zM0 800h1000v3h-1000z"/></g>',
    };
  }
  const run = material(); let made = null; const go = () => { const n = run.next(); if (n.done) made = n.value; }, all = () => { while (!made) go(); return made; };
  return { boil: false, get defs() { return all().defs; }, get under() { return all().under; }, get over() { return all().over; }, *ahead() { while (!made) { go(); yield; } } };
})();
