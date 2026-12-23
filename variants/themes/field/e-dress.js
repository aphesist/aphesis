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
  const st = {}; let held = U.held(12);
  return {
    /* wind: how far a plant leans of itself (radians); focus: the door that is reached for */
    step(S, dt, now, wind, night) {
      if (!held(now)) return;
      S.doors.forEach((d, i) => {
        const k = d.id, el = d.el || (d.el = d.a.querySelector('.fd')); if (!el || !el.isConnected) { d.el = null; return; } const q = st[k] || (st[k] = { f: 0, lean: 0, v: 0 });
        if (k === 'descent' || k === 'music') { if (d.on || q.f % 8) q.f = (q.f + (k === 'music' ? 1 : 1)) % 8; } else q.f = U.clamp(q.f + (d.on ? 0.8 : -1), 0, 7);
        const want = wind(d) + (d.on ? 0 : 0); q.v += (want - q.lean) * 0.32 - q.v * 0.24; q.lean += q.v;
        const f = Math.round(q.f), l = q.lean.toFixed(3); if (f !== q.F) { q.F = f; el.style.setProperty('--f', f); } if (l !== q.l) { q.l = l; el.style.transform = 'rotate(' + l + 'rad)'; }
      });
    },
  };
}

/* The φ in its corner wears the same paint as the one in the meadow */
const SKIN = {
  defs: '<clipPath id="fd-c"><use href="#aph-ink"/></clipPath>',
  under: '<use href="#aph-ink" class="fd-rim"/>',
  over: '<g clip-path="url(#fd-c)"><image class="fd-paint" href="' + asset('phi.webp') + '" x="-45" y="-90" width="1090" height="1090" preserveAspectRatio="none"/></g>',
};

/* What grows on the φ while it stands in the meadow: moss along its outline, long where light and rain come from and thin
   underneath, and a few seeds that were caught in it and tremble there */
function Moss(m) {
  let key = '', at = [], when = -1e9; const { mix, clamp, smooth, vn } = M;
  function grow(d) {
    key = d; at = []; const R = M.rng(61), N = 620; try {
      const p = document.createElementNS('http://www.w3.org/2000/svg', 'path'), P = new Path2D(d), x = U.canvas(2, 2).getContext('2d'); p.setAttribute('d', d); const L = p.getTotalLength();
      for (let i = 0; i < N; i++) { const s = (i + R()) / N * L, r = R(), r2 = R(), ph = R() * 6.28, a = p.getPointAtLength(s), b = p.getPointAtLength((s + 3) % L), l = Math.hypot(b.x - a.x, b.y - a.y); if (l < 1e-3 || l > 9 || a.y > 640) continue; let nx = (b.y - a.y) / l, ny = (a.x - b.x) / l; if (x.isPointInPath(P, a.x + nx * 6, a.y + ny * 6)) { nx = -nx; ny = -ny; } at.push({ x: a.x, y: a.y, nx, ny, r, r2, ph, c: smooth(0.30, 0.62, vn(a.x * 0.016 + 3, a.y * 0.016)), seed: i % 131 === 58 }); }
    } catch (_) { /* a browser that cannot measure a path shows the φ without moss */ }
  }
  return function (S, s, k, clk, gust) {
    const d = V.phi.path(), now = performance.now(); if (d !== key && now - when > 300) { when = now; grow(d); } if (k < 0.02 || !at.length) return;
    const n = S.night, q = s.s / 1090 * m.PR, X = (s.x + 45 * s.s / 1090) * m.PR, Y = (s.y + 90 * s.s / 1090) * m.PR, w = Math.max(0.62, 2.5 * q), dark = two([58, 88, 42], [26, 56, 62], n), lit = two([214, 226, 138], [178, 214, 206], n), sm = S.phone ? 2 : 1;
    m.stand(1.0, (p) => {
      for (let i = 0; i < at.length; i += sm) { const h = at[i], up = Math.max(0, -h.ny), len = (7 + 22 * h.r) * (0.30 + 0.85 * up + 0.25 * Math.max(0, -h.nx)) * (0.35 + 0.95 * h.c), t = Math.sin(clk * 1.5 + h.ph) * 0.10 + gust * 0.45 + (h.r2 - 0.5) * 1.1, ax = h.nx * 0.85 - h.ny * t, ay = h.ny * 0.85 + h.nx * t - 0.30, x0 = h.x - h.nx * 9, y0 = h.y - h.ny * 9, x1 = h.x + ax * len, y1 = h.y + ay * len + len * 0.10, l = clamp(0.30 + 0.62 * (h.nx * -0.80 + h.ny * -0.55) + (h.r2 - 0.5) * 0.45, 0, 1), c = [mix(dark[0], lit[0], l), mix(dark[1], lit[1], l), mix(dark[2], lit[2], l)], f = 1 - smooth(560, 640, h.y); p.ribbon(X + x0 * q, Y + y0 * q, X + (h.x + ax * len * 0.35) * q, Y + (h.y + ay * len * 0.5) * q, X + x1 * q, Y + y1 * q, w * (0.8 + 0.7 * h.r2), w * 0.5, c, c, k * f * 0.92, 0, -1, 0); }
      for (const h of at) if (h.seed && h.y < 540) { const z = Math.max(3.2, 15 * q), t = Math.atan2(-h.nx, -h.ny - 0.35) + Math.sin(clk * 2.3 + h.ph) * 0.10 + gust * 0.8; m.seedMark(p, X + (h.x + h.nx * 4) * q - Math.sin(t) * z * 0.9, Y + (h.y + h.ny * 4) * q - Math.cos(t) * z * 0.9, z, t, k, 0.55 * (1 - n)); }
    }, { dst: 'D', blur: 0 });
  };
}

/* The line the doors turn on: seeds of the grass, one after another, and here and there a dandelion's that was caught */
function SeedLine(m) {
  const R = A.rng(77), hung = Array.from({ length: 17 }, (_, i) => ({ a: (i + 0.15 + 0.7 * R()) / 17 * Math.PI * 2, s: 6.5 + 4.5 * R(), r: (R() - 0.5) * 0.7, p: R() * 9 }));
  const ink = (y, hz, a) => { const g = M.smooth(hz - 6, hz + 22, y), n = S.night, c = [U.lerp(U.lerp(58, 250, g), U.lerp(176, 196, g), n), U.lerp(U.lerp(80, 252, g), U.lerp(208, 226, g), n), U.lerp(U.lerp(54, 238, g), U.lerp(206, 214, g), n)]; return 'rgba(' + c.map(Math.round).join(',') + ',' + (a * U.lerp(1, 0.72, n)).toFixed(3) + ')'; };
  return function (x, e, clk, gust) {
    const gap = S.phone ? 31 : 52, cy = e.cy + S.oy, hz = m.horizon().y / m.PR, n = Math.round(e.len / (S.phone ? 6.4 : 7.6)), free = (X, Y) => { let k = 1; for (const d of S.doors) k = Math.min(k, M.smooth(gap - 8, gap + 6, Math.hypot(X - d.x, Y - d.y))); return k; };
    for (let i = 0; i < n; i++) {
      const a = e.ang(i / n), X = e.cx + e.Rx * Math.cos(a), Y = cy + e.Ry * Math.sin(a), k = free(X, Y); if (k < 0.02) continue; const h = M.hash(i, 7), t = Math.atan2(e.Ry * Math.cos(a), -e.Rx * Math.sin(a)) + (h - 0.5) * 0.7, w = 0.7 + 0.5 * h, dy = Math.sin(clk * 1.6 + i * 0.13) * 0.7;
      x.fillStyle = ink(Y, hz, k * (0.62 + 0.35 * h)); x.beginPath(); x.ellipse(X, Y + dy, w * 1.75, w * 0.86, t, 0, 7); x.fill();
    }
    x.lineCap = 'round';
    for (const q of hung) {
      const X = e.cx + e.Rx * Math.cos(q.a), Y = cy + e.Ry * Math.sin(q.a), k = free(X, Y); if (k < 0.02) continue; const s = q.s * (S.phone ? 0.8 : 1), rot = q.r + Math.sin(clk * 1.9 + q.p) * 0.16 + gust * 1.1, sx = Math.sin(rot), cs = Math.cos(rot);
      x.strokeStyle = ink(Y, hz, 0.92 * k); x.lineWidth = 1; x.beginPath(); x.moveTo(X, Y); x.lineTo(X + sx * s * 1.05, Y + cs * s * 1.05); x.stroke(); x.lineWidth = 2; x.beginPath(); x.moveTo(X + sx * s * 0.86, Y + cs * s * 0.86); x.lineTo(X + sx * s * 1.12, Y + cs * s * 1.12); x.stroke();
      x.lineWidth = 0.7; x.beginPath(); for (let i = 0; i < 9; i++) { const b = rot + Math.PI + (i - 4) * 0.29, l = s * (0.78 - 0.03 * Math.abs(i - 4)); x.moveTo(X, Y); x.lineTo(X + Math.sin(b) * l, Y + Math.cos(b) * l); } x.stroke();
    }
  };
}
