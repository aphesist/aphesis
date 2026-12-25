/* What the page itself wears here: the hand its marks are drawn by, the seven plants, the φ once it has left the meadow
   for its corner, and the line of seeds the doors turn on. */

/* The hand. A stroke grows as a blade of grass does: narrow at its foot, widest a third of the way up, and out to a point */
function blade(pts, w, seed, taper, amp) {
  const n = pts.length; if (n < 2) return ''; const r = A.rng(seed || 1), L = [0]; for (let i = 1; i < n; i++) L.push(L[i - 1] + Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]));
  const T = L[n - 1] || 1, ring = Math.hypot(pts[0][0] - pts[n - 1][0], pts[0][1] - pts[n - 1][1]) < w * 0.6 && T > w * 6, q = [r() * 9, r() * 9], am = (amp === undefined ? 0.07 : amp) * 2.2, a = [], b = [];
  for (let i = 0; i < n; i++) {
    const p = pts[Math.max(0, i - 1)], s = pts[Math.min(n - 1, i + 1)], l = Math.hypot(s[0] - p[0], s[1] - p[1]) || 1, nx = -(s[1] - p[1]) / l, ny = (s[0] - p[0]) / l, t = L[i] / T;
    const body = ring ? 0.82 + 0.3 * Math.sin(t * Math.PI * 2 + q[0]) : 0.16 + 0.98 * Math.pow(Math.sin(Math.PI * Math.pow(t * 0.93 + 0.05, 0.74)), 0.72), h = w * 0.5 * body * (1 + (U.noise(t * 7 + q[0], seed || 1) - 0.5) * am * 2), d = (U.noise(t * 4 + q[1], 3.3) - 0.5) * w * am * 0.8;
    a.push([pts[i][0] + nx * (h + d), pts[i][1] + ny * (h + d)]); b.push([pts[i][0] - nx * (h - d), pts[i][1] - ny * (h - d)]);
  }
  return 'M' + a.concat(b.reverse()).map((p) => p[0].toFixed(2) + ' ' + p[1].toFixed(2)).join('L') + 'Z';
}
/* ... and a patch is filled with short ones, leaning together */
function patch(test, seed, count, size, box) {
  const r = A.rng(seed || 1), B = box || 24; let d = '', n = 0; const want = Math.max(8, Math.round((count || 200) * 0.42));
  for (let i = 0; i < want * 26 && n < want; i++) {
    const x = r() * B, y = r() * B; if (!test(x, y)) continue; n++; const a = -1.45 + (U.noise(x * 0.3 + seed, y * 0.3) - 0.5) * 1.5 + (r() - 0.5) * 0.5, l = size * (1.5 + r() * 1.5), c = Math.cos(a) * l, s = Math.sin(a) * l, w = size * (0.26 + r() * 0.2), nx = -Math.sin(a) * w, ny = Math.cos(a) * w;
    d += 'M' + (x - c / 2).toFixed(2) + ' ' + (y - s / 2).toFixed(2) + 'q' + (c * 0.36 + nx * 2).toFixed(2) + ' ' + (s * 0.36 + ny * 2).toFixed(2) + ' ' + c.toFixed(2) + ' ' + s.toFixed(2) + 'q' + (-c * 0.64 - nx * 2).toFixed(2) + ' ' + (-s * 0.64 - ny * 2).toFixed(2) + ' ' + (-c).toFixed(2) + ' ' + (-s).toFixed(2) + 'z';
  }
  return d;
}

/* The seven plants, painted (assets/doors.webp, tools/doors.py): a row each, eight moments of what it does when it is
   reached for. The fern unrolls, the paired seeds turn, the poppy has its flower again, the daisy looks up, the ladybird
   opens, the bells swing, the dandelion lets go */
const ROW = ['book', 'descent', 'archive', 'wall', 'forum', 'music', 'me'];
const PLANTS = Object.fromEntries(ROW.map((k, i) => [k, '<i class="fd fd-' + k + '" style="--r:' + i + '"></i>']));
function Doors() {
  const st = {}, leaf = U.held(12);
  return {
    /* wind: how far a plant leans of itself (radians), a spring takes it there. Written twelve times a second while there is only the
       swell, in which none goes a tenth of a pixel in that time, and on every frame when something more is going on (lively) */
    step(S, dt, now, lively, wind) {
      const turn = leaf(now); S.doors.forEach((d, i) => {
        const k = d.id, el = d.el || (d.el = d.a.querySelector('.fd')); if (!el || !el.isConnected) { d.el = null; return; } const q = st[k] || (st[k] = { f: 0, lean: 0, v: 0, F: 0, l: 0, el: null }); if (q.el !== el) { q.el = el; q.F = q.l = 0; }
        const want = wind(d, i); for (let t = dt; t > 1e-4; t -= 0.017) { const e = Math.min(t, 0.017); q.v += ((want - q.lean) * 54.4 - q.v * 3.29) * e; q.lean += q.v * e; }
        if (turn) { if (k === 'descent' || k === 'music') { if (d.on || q.f % 8) q.f = (q.f + 1) % 8; } else q.f = U.clamp(q.f + (d.on ? 0.8 : -1), 0, 7); const f = Math.round(q.f); if (f !== q.F) { q.F = f; el.style.setProperty('--f', f); } }
        if ((turn || lively) && Math.abs(q.lean - q.l) > 0.002) { q.l = q.lean; el.style.transform = 'rotate(' + q.l.toFixed(3) + 'rad)'; }
      });
    },
  };
}

/* The φ in its corner wears the same paint as the one in the meadow. Its edge trembles as long as it is to be seen: at home it is not */
const SKIN = {
  film: 6, boil: (S) => S.u > 0.01,
  defs: '<clipPath id="fd-c"><use href="#aph-ink"/></clipPath>',
  under: '<use href="#aph-ink" class="fd-rim"/>',
  over: '<g clip-path="url(#fd-c)"><image class="fd-paint" href="' + asset('phi.webp') + '" x="-45" y="-90" width="1090" height="1090" preserveAspectRatio="none"/></g>',
};

/* What grows on the φ while it stands in the meadow: moss along its outline, long where light and rain come from and thin
   underneath, and a few seeds that were caught in it and tremble there. It is sown once, for the φ as it stands open, and only
   seen where the φ is */
function Moss(m) {
  const { smooth, vn } = M, all = []; let sown = null;
  /* the outline is made of straight pieces: how far along it each begins, and a place anywhere on it */
  function outline(d) {
    const l = [], from = []; let len = 0; for (const s of d.split('M')) { const n = (s.match(/-?[\d.]+/g) || []).map(Number); for (let i = 0; i + 1 < n.length; i += 2) { const j = i + 3 < n.length ? i + 2 : 0, w = Math.hypot(n[j] - n[i], n[j + 1] - n[i + 1]); if (w > 0) { l.push([n[i], n[i + 1], n[j] - n[i], n[j + 1] - n[i + 1], w]); from.push(len); len += w; } } }
    return { len, at(s) { let a = 0, b = l.length; while (b - a > 1) { const c = (a + b) >> 1; if (from[c] <= s) a = c; else b = c; } const q = l[a], k = Math.min(1, (s - from[a]) / q[4]); return [q[0] + q[2] * k, q[1] + q[3] * k]; } };
  }
  return {
    *grow() {
      const d = V.phi.open, R = M.rng(61), N = 620, o = outline(d), P = new Path2D(d), x = U.ctx(U.canvas(2, 2)); yield; if (!o.len) return;
      for (let i = 0; i < N; i++) {
        const s = (i + R()) / N * o.len, r = R(), r2 = R(), ph = R() * 6.28, a = o.at(s), b = o.at((s + 3) % o.len), l = Math.hypot(b[0] - a[0], b[1] - a[1]); if (i % 40 === 39) yield; if (l < 1e-3 || l > 9 || a[1] > 640) continue;
        let nx = (b[1] - a[1]) / l, ny = (a[0] - b[0]) / l; if (x.isPointInPath(P, a[0] + nx * 6, a[1] + ny * 6)) { nx = -nx; ny = -ny; } all.push({ x: a[0], y: a[1], nx, ny, r, r2, ph, c: smooth(0.30, 0.62, vn(a[0] * 0.016 + 3, a[1] * 0.016)), seed: i % 131 === 58 });
      }
    },
    /* box: where the φ is on the picture, 1090 of its own units wide; k: how much of the moss is there; t: the time */
    draw(S, box, k, t, gust) {
      if (k < 0.02 || !all.length) return; if (sown !== S.phone) { sown = S.phone; m.moss(all.filter((_, i) => !sown || i % 2 === 0)); }   // on a phone every other one
      const n = S.night, q = box.s / 1090, X = box.x + 45 * q, Y = box.y + 90 * q, g = 32 * q;
      m.stand(1.0, (p) => {
        p.own({ kind: 'moss', x: X, y: Y, q, t, gust, w: Math.max(0.62, 2.5 * q), k, two: [two([58, 88, 42], [26, 56, 62], n), two([214, 226, 138], [178, 214, 206], n)], box: [box.x - g, box.y - g, box.x + box.s + g, Y + 660 * q] });
        for (const h of all) if (h.seed && h.y < 540) { const z = Math.max(3.2, 15 * q), a = Math.atan2(-h.nx, -h.ny - 0.35) + Math.sin(t * 2.3 + h.ph) * 0.10 + gust * 0.8; p.seed(X + (h.x + h.nx * 4) * q - Math.sin(a) * z * 0.9, Y + (h.y + h.ny * 4) * q - Math.cos(a) * z * 0.9, z, a, k, 0.55 * (1 - n)); }
      }, { dst: 'D', blur: 0 });
    },
  };
}

/* The line the doors turn on: seeds of the grass, one after another, and here and there a dandelion's that was caught. They are
   smaller than the meadow's own pixels, so they have a canvas of the screen's, as large as the ring. Each seed is a corner's worth of
   numbers that never change: its place on the ring, its dice; the wind, the light, the doors it keeps clear of and the name of the one
   that is reached for (which it would strike through) come with each drawing */
const LINE = {
  vs: `#version 300 es
precision highp float; layout(location=0) in vec4 aP; layout(location=1) in vec4 aQ;
uniform vec2 uView, uDoor[7]; uniform vec4 uHow, uInk[4], uName; uniform vec3 uAir; uniform float uNamed; out vec2 vL; flat out vec4 vS; flat out vec4 vC;   // uHow: how large a pixel is, how near a door none is, where the horizon is, how much of the line is there; uAir: the time, the gust, how large the caught ones are; uName: left, top, right, bottom
float sm(float a, float b, float v){ float t = clamp((v - a) / (b - a), 0., 1.); return t * t * (3. - 2. * t); }
void main(){
  vec2 q = vec2(float(gl_VertexID & 1), float(gl_VertexID >> 1)) * 2. - 1., p = aP.xy; float free = 1., g = sm(uHow.z - 6., uHow.z + 22., p.y), a; for (int i = 0; i < 7; i++) free = min(free, sm(uHow.y - 8., uHow.y + 6., distance(p, uDoor[i]))); free *= 1. - uNamed * (1. - sm(4., 24., length(max(max(uName.xy - p, p - uName.zw), 0.))));
  if (aQ.x < .5) {   // a seed of the grass: how it lies, how large, its dice, how far along it is
    a = .62 + .35 * aP.w; float w = (.7 + .5 * aP.w) * uHow.x; vec2 r = vec2(1.75, .86) * w, e = r + 1., u = vec2(cos(aP.z), sin(aP.z)); p.y += sin(uAir.x * 1.6 + aQ.y * .13) * .7;
    vL = q * e; vS = vec4(r, 0., 0.); p = p * uHow.x + u * q.x * e.x + vec2(-u.y, u.x) * q.y * e.y;
  } else {   // a line of one that was caught: from where to where along it, how wide, how it is turned
    a = .92; float rot = aP.z + sin(uAir.x * 1.9 + aP.w) * .16 + uAir.y * 1.1, s = aQ.y * uAir.z, i = aQ.x - 2., b = i < 1.5 ? rot : rot + 3.14159265 + (i - 6.) * .29; vec2 u = vec2(sin(b), cos(b)), f = i < .5 ? vec2(0., 1.05) : i < 1.5 ? vec2(.86, 1.12) : vec2(0., .78 - .03 * abs(i - 6.));
    float hw = (i < .5 ? 1. : i < 1.5 ? 2. : .7) * uHow.x * .5, l = (f.y - f.x) * s * uHow.x, e = max(hw, .5) + 1.; vL = vec2((q.x * .5 + .5) * (l + 2. * e) - e, q.y * e); vS = vec4(l, 0., hw, 1.); p = (p + u * f.x * s) * uHow.x + u * vL.x + vec2(-u.y, u.x) * vL.y;
  }
  vec4 c = mix(mix(uInk[0], uInk[1], g), mix(uInk[2], uInk[3], g), uInk[0].w); vC = vec4(c.rgb, a * free * mix(1., .72, uInk[0].w) * uHow.w); if (free < .02) p = vec2(-9e3);
  gl_Position = vec4(p.x / uView.x * 2. - 1., 1. - p.y / uView.y * 2., 0., 1.);
}`,
  fs: `#version 300 es
precision highp float; in vec2 vL; flat in vec4 vS; flat in vec4 vC; out vec4 o;
void main(){
  float a = 0.; if (vS.w > .5) { float d = length(vec2(max(max(-vL.x, vL.x - vS.x), 0.), vL.y)); a = clamp(min(vS.z + .5 - d, 2. * vS.z), 0., 1.); }
  else { vec2 dx = dFdx(vL), dy = dFdy(vL); for (int j = 0; j < 4; j++) for (int i = 0; i < 4; i++) { vec2 p = (vL + dx * (float(i) - 1.5) * .25 + dy * (float(j) - 1.5) * .25) / vS.xy; a += step(dot(p, p), 1.); } a /= 16.; }
  a *= vC.a; o = vec4(vC.rgb * a, a);
}`,
};
function SeedLine(box) {
  const R = A.rng(77), hung = Array.from({ length: 17 }, (_, i) => ({ a: (i + 0.15 + 0.7 * R()) / 17 * Math.PI * 2, s: 6.5 + 4.5 * R(), r: (R() - 0.5) * 0.7, p: R() * 9 }));
  const cv = document.createElement('canvas'); cv.style.display = 'none'; box.appendChild(cv); const G = V.gl(cv, { alpha: true }), gl = G.gl, q = G.prog(LINE.vs, LINE.fs), va = gl.createVertexArray(), vb = gl.createBuffer(), door = new Float32Array(14), put = { x: 0, y: 0, w: 0, h: 0 };
  let key = '', n = 0, k = 0, last = 0, on = false, how = null;
  function lay(e, S) {
    const cy = e.cy + S.oy, l = [], m = 60, at = (a) => [e.cx + e.Rx * Math.cos(a) - put.x, cy + e.Ry * Math.sin(a) - put.y]; put.x = Math.floor(Math.max(0, e.cx - e.Rx - m)); put.y = Math.floor(Math.max(0, cy - e.Ry - m)); put.w = Math.ceil(Math.min(S.w, e.cx + e.Rx + m)) - put.x; put.h = Math.ceil(Math.min(S.h, cy + e.Ry + m)) - put.y;
    n = Math.round(e.len / (S.phone ? 6.4 : 7.6)); for (let i = 0; i < n; i++) { const a = e.ang(i / n), h = M.hash(i, 7); l.push(...at(a), Math.atan2(e.Ry * Math.cos(a), -e.Rx * Math.sin(a)) + (h - 0.5) * 0.7, h, 0, i, 0, 0); }
    for (const c of hung) for (let i = 0; i < 11; i++) l.push(...at(c.a), c.r, c.p, 2 + i, c.s, 0, 0); n += hung.length * 11;
    gl.bindVertexArray(va); gl.bindBuffer(gl.ARRAY_BUFFER, vb); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(l), gl.STATIC_DRAW); for (const i of [0, 1]) { gl.enableVertexAttribArray(i); gl.vertexAttribPointer(i, 4, gl.FLOAT, false, 32, i * 16); gl.vertexAttribDivisor(i, 1); }
    cv.width = Math.round(put.w * S.px); cv.height = Math.round(put.h * S.px); Object.assign(cv.style, { left: put.x + 'px', top: put.y + 'px', width: put.w + 'px', height: put.h + 'px' });
  }
  const ink = [[58, 80, 54], [250, 252, 238], [176, 208, 206], [196, 226, 214]].map((c) => c.map((v) => v / 255));
  function paint() {
    const [S, t, gust, hz] = how, u = q.u, w = V.marks().find((o) => o.name === 'door'); gl.viewport(0, 0, cv.width, cv.height); gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT); q.use(); gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA); S.doors.forEach((d, i) => { door[i * 2] = d.x - put.x; door[i * 2 + 1] = d.y - put.y; });
    gl.uniform2f(u.uView, cv.width, cv.height); gl.uniform2fv(u.uDoor, door); gl.uniform1f(u.uNamed, w ? w.k : 0); if (w) gl.uniform4f(u.uName, w.left - put.x, w.top - put.y, w.left + w.width - put.x, w.top + w.height - put.y); gl.uniform4f(u.uHow, S.px, S.phone ? 31 : 52, hz - put.y, k); gl.uniform3f(u.uAir, t, gust, S.phone ? 0.8 : 1); gl.uniform4fv(u.uInk, ink.flatMap((c) => [...c, S.night])); gl.bindVertexArray(va); gl.drawArraysInstanced(gl.TRIANGLE_STRIP, 0, 4, n);
  }
  return {
    cv, put, get on() { return on; }, still: () => { if (on) paint(); }, end: () => G.end(), *ready() { yield G.compiled; },
    /* the line comes and goes with the doors. hz: where the horizon is, on the page; it is drawn again when `due` says so */
    step(S, t, gust, hz, due) {
      const want = S.ring && !S.route && !(V.chooser && V.chooser.on) ? 1 : 0; if (!want && k < 0.004) { if (on) { on = false; cv.style.display = 'none'; } last = S.t; return; } if (!due && Math.abs(want - k) < 0.004) return;
      const dt = Math.max(S.dt, Math.min(0.3, S.t - last)); last = S.t; k = atOnce() ? want : k + (want - k) * (1 - Math.exp(-dt * 3.2)); const e = V.ellipse(), now = [e.cx, e.cy, e.Rx, e.Ry, S.oy, S.w, S.h, S.px, S.phone].join(); if (now !== key) { key = now; lay(e, S); }
      if (!on) { on = true; cv.style.display = ''; } how = [S, t, gust, hz]; paint();
    },
  };
}
