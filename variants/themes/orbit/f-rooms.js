/* the rooms: for each screen where its picture lies, what in it can change, and the instrument that is drawn over it */

const one = (sel) => V.find(sel)[0] || null;
/* a round face of ticks: n of them, every m-th long */
const ticks = (x, X, Y, r, n, m, l0, l1, a = 0) => { for (let i = 0; i < n; i++) { const g = a + i / n * TAU, l = i % m ? l0 : l1; x.moveTo(X + Math.cos(g) * r, Y + Math.sin(g) * r); x.lineTo(X + Math.cos(g) * (r + l), Y + Math.sin(g) * (r + l)); } };
const dot = (x, X, Y, r) => { x.moveTo(X + r, Y); x.arc(X, Y, r, 0, TAU); };
/* a small picture of colours for the lines: one everywhere, another inside a shape */
const twoTone = (S, out, inn, path) => { const c = U.canvas(Math.ceil(S.w / 6), Math.ceil(S.h / 6)), x = U.ctx(c); x.fillStyle = rgb(out); x.fillRect(0, 0, c.width, c.height); x.scale(1 / 6, 1 / 6); x.fillStyle = rgb(inn); x.beginPath(); path(x); x.fill(); return c; };
/* where a line across the whole sheet would run through words, from here to there: it stops before them and goes on behind, as a rule does at a caption */
function gaps(y, pad) {
  const out = []; V.words().forEach((q) => { if (q.top > y + pad || q.top + q.height < y - pad) return; const w = document.createTreeWalker(q.el, NodeFilter.SHOW_TEXT); let t, n = 0; while ((t = w.nextNode()) && n < 400) { n++; if (!t.data.trim()) continue; const b = t.parentElement.getBoundingClientRect(); if (b.width < 2 || b.top + S.oy > y + pad || b.bottom + S.oy < y - pad) continue; const g = document.createRange(); g.selectNodeContents(t); for (const r of g.getClientRects()) if (r.width > 1 && r.top + S.oy < y + pad && r.bottom + S.oy > y - pad) out.push([Math.round(r.left) - 13, Math.round(r.right) + 13]); } });
  out.sort((a, b) => a[0] - b[0]); const l = []; out.forEach((g) => { const e = l[l.length - 1]; if (e && g[0] <= e[1]) e[1] = Math.max(e[1], g[1]); else l.push(g); }); return l;
}

/* what stands on every screen behind a door: a graduated ring round the φ in its corner, whose hand says how far the page has been read, and two signs in the margins, the hour on the left and the age of the moon on the right */
function margins(L, S, q) {
  const c = S.corner, X = c.x + c.s / 2, Y = c.y + c.s / 2, r = c.s * 0.60, k = q.k, D = q.clock, g = UP + S.scrollK * TAU, small = S.tall || S.w < 900; if (k < 0.01) return;
  L.pen(1, k, (x) => { x.arc(X, Y, r, UP, UP + TAU * k); }); L.pen(0.8, k * 0.9, (x) => ticks(x, X, Y, r, 48, 4, 2.4, 4.8, UP));
  L.pen(1.2, k, (x) => { x.moveTo(X + Math.cos(g) * (r - 2.5), Y + Math.sin(g) * (r - 2.5)); x.lineTo(X + Math.cos(g) * (r + 9), Y + Math.sin(g) * (r + 9)); }); L.fill(k, (x) => dot(x, X + Math.cos(g) * (r + 11), Y + Math.sin(g) * (r + 11), 2.1));
  if (small) return; const m = SKY.moon(q.d), y = S.oy + S.vh * 0.5;
  L.pen(1.15, k * 0.95, (x) => { if (!q.noLeft) sign(x, D.getHours() * 100 + D.getMinutes(), 34, y, 26, 'hour'); if (!q.noRight) sign(x, Math.floor(m.days) + 1, S.w - 34, y, 26, 'moon'); });
  L.pen(0.9, k * 0.55, (x) => { if (!q.noLeft) { x.moveTo(34, y - 128); x.lineTo(34, y - 28); x.moveTo(34, y + 22); x.lineTo(34, y + 128); } if (!q.noRight) { x.moveTo(S.w - 34, y - 128); x.lineTo(S.w - 34, y - 28); x.moveTo(S.w - 34, y + 22); x.lineTo(S.w - 34, y + 128); } });
  L.fill(k, (x) => { [[34, q.noLeft], [S.w - 34, q.noRight]].forEach(([u, no]) => { if (!no) { dot(x, u, y - 130, 1.8); dot(x, u, y + 130, 1.8); } }); });
}

const landRect = (S, x, y, w) => [x - CRATER[0] * w, y - CRATER[1] * w * LAND, w, w * LAND];
const farthest = (c, b) => Math.max(...[[b.x, b.y], [b.x + b.w, b.y], [b.x, b.y + b.h], [b.x + b.w, b.y + b.h]].map(([x, y]) => Math.hypot(x - c[0], y - c[1])));
/* the first turns lie as close as the screen can still show them apart */
const close = (S) => (S.dpr >= 1.5 ? 1 : 1.22);

const ROOMS = {
  /* ---------- descent: the moment in which the moon stands before the sun, and then the light that comes back ---------- */
  descent: {
    place: 'eclipse', fps: 8,
    plan(S) { const w = Math.max(128, Math.min(232, 0.3 * Math.min(S.w, S.vh))), R = w / 2 * 1.017, x = S.w / 2, y = S.oy + S.vh / 2, tall = S.tall; return { x, y, R, land: tall ? landRect(S, x, y + R * 2.2, Math.max(S.h * 1.22, S.w * 1.5)) : landRect(S, x, y + R * 1.61, Math.max(S.w * 1.18, S.h * 1.7)) }; },
    u(P, S, m, t) {
      const lit = m.door, a = Math.atan2(S.ptr.sy - P.y, S.ptr.sx - P.x), key = S.ptr.seen && S.now - S.ptr.at < 60000 ? a : -0.9;
      return { t: m.here > 0.004 ? +t.toFixed(3) : 0, u: { LA: P.land, LT: +m.light.toFixed(3), DK: [P.x, P.y, P.R, 0], DH: [m.here > 0.004 ? +(m.held === undefined ? key : m.held).toFixed(2) : 0, +lit.toFixed(3), +m.here.toFixed(3), +m.here.toFixed(3)], TN: [+m.fall.toFixed(3), 0, m.falling ? 1 : 0, 0], K0: roundK(m.f0), K1: roundK(m.f1), K2: roundK(m.f2) }, rounds: { B0: m.f0, B1: m.f1, B2: m.f2 } };
    },
    field: (S, P, im, m) => [m.lit ? LINE.ink : LINE.cream, LINE.pale],
    lines(L, S, P, q, m) {
      const { x: X, y: Y, R } = P, k = q.k * (0.55 + 0.45 * Math.max(m.here, m.lit ? 0.7 : 0)), tall = S.tall, a = -0.36, co = Math.cos(a), si = Math.sin(a), at = (u, v = 0) => [X + u * co - v * si, Y + u * si + v * co];
      const r1 = R * (tall ? 1.46 : 2.5); L.pen(0.9, k * 0.8, (x) => { x.arc(X, Y, r1, 0, TAU); }); L.pen(0.8, k * 0.7, (x) => ticks(x, X, Y, r1, 180, 5, 3, 7, a)); L.pen(1, k * 0.9, (x) => ticks(x, X, Y, r1, 12, 3, 9, 14, a));
      /* the way of the moon across the sun, and where it touches */
      const far = Math.hypot(S.w, S.h); L.pen(0.9, k * 0.5, (x) => { x.moveTo(...at(-far)); x.lineTo(...at(-r1 - 16)); x.moveTo(...at(r1 + 16)); x.lineTo(...at(far)); });
      const n = tall ? 1 : 3; for (let i = 1; i <= n; i++) [-1, 1].forEach((s) => { const c = at(s * (r1 + R * (0.35 + 1.0 * i))); L.pen(0.9, k * (0.62 - i * 0.13), (x) => { x.moveTo(c[0] + R * 0.42, c[1]); x.arc(...c, R * 0.42, 0, TAU); }); L.fill(k * 0.9, (x) => dot(x, ...c, 1.8)); });
      if (!tall) L.pen(1.1, k * 0.9, (x) => { [0, 1, 2, 3].forEach((i) => { const g = a + [Math.PI * 0.86, Math.PI * 1.14, -0.14 * Math.PI, 0.14 * Math.PI][i], c = [X + Math.cos(g) * (r1 + 30), Y + Math.sin(g) * (r1 + 30)]; sign(x, [1147, 1239, 1241, 1333][i], ...c, 19, ''); }); });
      /* nine rooms, nine phases: how far down one is */
      const next = +(document.documentElement.dataset.next || 0), st = tall ? 17 : 25, y = S.oy + S.vh - (tall ? 82 : 41), r = tall ? 4.6 : 6.4; L.stages = { X, y, st, r, next, k: q.k, paper: m.lit };
    },
    after(x, L, night) { const o = L.stages; if (!o || o.k < 0.02) return; const day = o.paper && !night, lit = rgb(night ? LINE.pale : LINE.cream), rim = day ? rgb(LINE.ink) : lit; x.globalAlpha = o.k; for (let i = 0; i < 9; i++) { const X = o.X + (i - 4) * o.st; moonFace(x, X, o.y, o.r, 22 + i * 19.6, lit, day ? rgb(LINE.ink) : 'rgba(10,14,30,.85)', rim); if (i === o.next) { x.beginPath(); x.arc(X, o.y + o.r + 6, 1.7, 0, TAU); x.fillStyle = rim; x.fill(); } } x.globalAlpha = 1; },
    pic(p, P, S, m) {
      const over = p.over && S.chamber === 'ouroboros', z = p.box.w / (p.img.naturalWidth || p.img.width || 640);
      if (over) return { c: [p.box.x + 227 * z, p.box.y + 43 * z], b: (S.tall ? 2.1 : 2.9) * Math.min(1, close(S)), far: 230 * z, day: [...LINE.ink, 1], night: [...LINE.pale, 0.95], paper: [2, 0], accent: SUN, k: U.smooth(0.1, 1, p.k), along: [p.box.x + 227 * z, p.box.y + 43 * z, 184 * z, 33 * z, -0.04] };
      const g = S.gesture || 0, lead = p.over ? V.pictures.find((q) => q.kind === 'chamber' && !q.over) || p : p, f = wound.from(lead), b = lead.box, end = S.chamber === 'ending', c = end || S.chamber === 'hands' ? [P.x, P.y] : [b.x + f[0] * b.w, b.y + f[1] * b.h];
      return { c, b: (S.tall ? 2.7 : 3.3) * close(S) * (1 - 0.18 * g) * (end ? 1.5 : 1), grow: (S.tall ? 0.0062 : 0.0054) * (1 - 0.25 * g), far: end ? Math.hypot(S.w, S.h) * 0.62 : Math.min(Math.hypot(S.w, S.h), farthest(c, b) * 1.05), day: [...LINE.ink, 1], night: [...LINE.pale, 0.95], paper: end || DRAWN[S.chamber] ? [2, 0] : [1, 0], thin: 0.075, accent: SUN, soft: end ? 0.01 : 0.17, k: U.smooth(0.1, 1, p.k), turn: g * 0.6, round: 0.66 };
    },
  },

  /* ---------- archive: the canyon, and the neck of the glass ---------- */
  archive: {
    place: 'canyon', fps: 12,
    plan(S) {
      const tall = S.tall, x = S.w / 2, W = Math.max(S.w, S.h * 1914 / 1074) * 1.02, H = W * 1074 / 1914;
      return tall ? { x, y: S.oy + S.vh * 0.60, half: S.w * 0.478, reach: S.vh * 0.66, land: [S.w * 0.30 - W * 0.42, (S.h - H) / 2, W, H] } : { x, y: S.oy + S.vh * 0.622, half: Math.min(372, S.w * 0.44), reach: S.vh * 0.62, land: [(S.w - W) / 2, (S.h - H) / 2, W, H] };
    },
    waist: (P, y) => P.half * (1 + 0.60 * ((y - P.y) / P.reach) ** 2),
    u(P, S, m, t) { const run = m.sand; return { t: run > 0.01 ? +t.toFixed(3) : 0, u: { LA: P.land, HG: [P.x, P.y, P.half, P.reach], SD: [+m.read.toFixed(4), +run.toFixed(2), S.oy, S.oy + S.vh] } }; },
    field(S, P) { const w = (y) => this.waist(P, y), inside = (x) => { for (let y = 0; y <= S.h; y += 12) x[y ? 'lineTo' : 'moveTo'](P.x - w(y), y); for (let y = S.h; y >= 0; y -= 12) x.lineTo(P.x + w(y), y); x.closePath(); }; return [twoTone(S, LINE.cream, LINE.ink, inside), LINE.pale]; },
    lines(L, S, P, q, m) {
      const w = (y) => this.waist(P, y), k = q.k, tall = S.tall;
      [-1, 1].forEach((s) => { const p = []; for (let y = -10; y <= S.h + 10; y += 14) p.push([P.x + s * (w(y) + 1.2), y]); L.fill(k, (x) => swell(x, p, (i) => 1.1 + 1.5 * Math.exp(-(((p[i][1] - P.y) / (S.vh * 0.22)) ** 2)))); if (!tall) L.pen(0.8, k * 0.75, (x) => p.forEach((c, i) => x[i ? 'lineTo' : 'moveTo'](c[0] + s * 8, c[1]))); });
      if (tall) return;
      /* the layers of the page, as a geologist draws them: each post its own rock; the bracket is what is on the screen */
      const X = 34, wd = 26, y0 = S.oy + 150, y1 = S.oy + S.vh - 150, H = y1 - y0, l = m.layers || []; L.pen(1.1, k, (x) => { x.rect(X - wd / 2, y0, wd, H * k); });
      l.forEach(([a, b], i) => { const Y0 = y0 + a * H, Y1 = y0 + b * H; if (Y1 - Y0 < 2) return; const x0 = X - wd / 2, x1 = X + wd / 2;
        L.pen(1.1, k, (x) => { x.moveTo(x0, Y1); for (let u = 0; u <= wd; u += 3) x.lineTo(x0 + u, Y1 + Math.sin(u * 0.5 + i * 2.1) * 1.1); });
        L.pen(0.8, k * 0.95, (x) => { const kind = i % 6, h = Y1 - Y0; for (let y = Y0 + 4, r = 0; y < Y1 - 2; y += [4, 5, 7, 4, 5, 6][kind], r++) { if (kind === 0) { x.moveTo(x0 + 2, y); x.lineTo(x1 - 2, y); } else if (kind === 1) for (let u = r % 2 ? 4 : 7; u < wd - 2; u += 6) { x.moveTo(x0 + u, y); x.lineTo(x0 + u + 1.4, y); } else if (kind === 2) { x.moveTo(x0, y); x.lineTo(x1, y); for (let u = r % 2 ? 5 : 11; u < wd; u += 12) { x.moveTo(x0 + u, y); x.lineTo(x0 + u, Math.min(Y1, y + 7)); } } else if (kind === 3) for (let u = r % 2 ? 2 : 6; u < wd - 5; u += 9) { x.moveTo(x0 + u, y); x.lineTo(x0 + u + 5, y); } else if (kind === 4) for (let u = 2; u < wd - 3; u += 5) { x.moveTo(x0 + u, y + 2); x.lineTo(x0 + u + 3, y - 1); } else { x.moveTo(x0 + 2, y); for (let u = 2; u <= wd - 2; u += 2) x.lineTo(x0 + u, y + Math.sin(u * 0.8 + r) * 1.4); } } }); });
      const a = y0 + m.view[0] * H, b = y0 + m.view[1] * H; L.pen(1.2, k, (x) => { x.moveTo(X + wd / 2 + 11, a); x.lineTo(X + wd / 2 + 5, a); x.lineTo(X + wd / 2 + 5, b); x.lineTo(X + wd / 2 + 11, b); });
      L.sun = { X: X + wd / 2 + 5, Y: a + (b - a) * S.scrollK, r: 4.6 };
    },
    noLeft: true,
    pic(p, P, S) { const b = p.box, f = wound.from(p), c = [b.x + f[0] * b.w, b.y + f[1] * b.h]; return { c, b: (S.tall ? 2.6 : 2.9) * close(S), grow: 0.0052, far: Math.min(farthest(c, b), P.half * 1.25), day: [...LINE.ink, 1], night: [...LINE.pale, 0.95], paper: [1, 0], thin: 0.05, soft: 0.13, k: p.k, round: 0.6 }; },
  },

  /* ---------- wall: the inside of the sky ---------- */
  wall: {
    place: 'sky', fps: 6,
    /* two mountains, one the other's image, and the valley between them open under the line that is being written */
    plan(S) { const tall = S.tall, e = one('#composer .baseline'), r = e && e.getBoundingClientRect(), hz = r && r.width > 10 ? r.top + S.oy + 5 : S.oy + S.vh - (tall ? 108 : 98), w = tall ? S.h * 0.86 : S.w * 1.08, to = r ? r.right : S.w * 0.7, u = (to + 14 - S.w / 2) / w; return { hz, x: S.w / 2, y: S.oy + S.vh * (tall ? 0.42 : 0.46), R: tall ? S.vh * 0.50 : Math.max(S.w * 0.43, S.vh * 0.62), land: [S.w / 2, tall ? hz + 30 - skyline(0.02) * w * LAND : hz + 34 - skyline(u) * w * LAND, w, w * LAND], from: r ? r.left : S.w * 0.3, to }; },
    u(P, S, m) { return { u: { LA: P.land, WH: [P.x, P.y, P.R, +m.wheel.toFixed(5)], HZ: [P.hz, 0] } }; },
    field: (S, P, im) => landField(im, P.land, S.w, S.h, INK.land),
    lines(L, S, P, q, m) {
      const k = q.k, tall = S.tall, c = S.w / 2, step = tall ? 13 : 16; L.pen(1.3, k, (x) => { x.moveTo(c - c * k, P.hz); x.lineTo(c + c * k, P.hz); });
      L.pen(0.9, k * 0.95, (x) => { for (let i = 0; i * step < c; i++) [-1, 1].forEach((s) => { const X = c + s * i * step; if (X > P.from - 8 && X < P.to + 8) return; x.moveTo(X, P.hz); x.lineTo(X, P.hz - (i % 10 ? i % 5 ? 4 : 7 : 12)); }); });
      if (!tall) L.pen(1.1, k, (x) => { [-3, -2, 2, 3].forEach((i) => { const X = c + i * step * 15; if (X > 60 && X < S.w - 60) sign(x, 180 + i * 30, X, P.hz - 30, 17, ''); }); });
      /* a line that is pointed at draws its constellation: the stars that stand nearest to it */
      const f = m.figure; if (f && f.k > 0.01) { const n = f.pts.length - 1, e = f.k * n; L.pen(1.3, 1, (x) => { for (let i = 0; i < n; i++) { const t = Math.min(1, e - i); if (t <= 0) break; const a = f.pts[i], b = f.pts[i + 1], l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, g = Math.min(9, l * 0.3) / l; if (t < g) continue; x.moveTo(a[0] + (b[0] - a[0]) * g, a[1] + (b[1] - a[1]) * g); x.lineTo(a[0] + (b[0] - a[0]) * Math.min(t, 1 - g), a[1] + (b[1] - a[1]) * Math.min(t, 1 - g)); } });
        L.fill(1, (x) => f.pts.forEach((p, i) => { if (e < i - 0.1 || p[2] === null) return; const r = p[2]; for (let j = 0; j < 12; j++) { const g = UP + j * Math.PI / 6, w = j % 2 ? r * 0.34 : r; x[j ? 'lineTo' : 'moveTo'](p[0] + Math.cos(g) * w, p[1] + Math.sin(g) * w); } x.closePath(); })); }
      /* the sun comes up as a line is written: when it is wholly out, the line is full */
      const w = m.wrote; L.sun = { X: P.from + (P.to - P.from) * (0.02 + 0.96 * w), Y: P.hz - 9 * Math.min(1, w * 2.2), r: tall ? 6 : 8, clip: P.hz };
    },
    noLeft: true, noRight: true,
  },

  /* ---------- forum: two who look at the same thing ---------- */
  forum: {
    place: 'men', fps: 4,
    plan(S) { const tall = S.tall, k = S.vh / 900, x = S.w / 2, half = tall ? S.w * 0.56 : Math.min(404, S.w * 0.46), w = tall ? 1180 * k : Math.max(2082 * k, S.w * 1.3), h = w * 0.707, w2 = 1900 * k, h2 = w2 * 0.707, side = Math.max(120, (x - half) * 0.5); return tall ? { x, y: S.oy + S.vh * 0.98, half, R: S.vh * 0.90, land: [S.w * 0.22 - 0.294 * w, S.oy + 150 * k - 0.488 * h, w, h], tree: [S.w * 0.22 - 0.294 * w, S.oy + 150 * k - 0.488 * h, w, h], sun: [S.w * 0.62, S.oy + S.vh * 0.2] } : { x, y: S.oy + S.vh / 2, half, R: 3000 * Math.max(1, k), land: [side - 0.2715 * w2, S.oy + 852 * k - 0.681 * h2, w2, h2], tree: [side - 0.294 * w, S.oy + 560 * k - 0.488 * h, w, h], sun: [x - 20, S.oy + S.vh * 0.50] }; },
    u(P) { return { u: { LA: P.land, LB: P.tree, LN: [P.x, P.y, P.half, P.R], SO: [P.sun[0], P.sun[1], 0, 0] } }; },
    lens(P) { const o = P.R - P.half, h = Math.acos(o / P.R); return { a: [P.x + o, P.y, P.R, Math.PI - h, Math.PI + h], b: [P.x - o, P.y, P.R, -h, h] }; },
    field(S, P) { const { a, b } = this.lens(P); return [twoTone(S, LINE.cream, LINE.ink, (x) => { x.arc(...a); x.arc(...b); x.closePath(); }), LINE.pale]; },
    lines(L, S, P, q) {
      const k = q.k, { a, b } = this.lens(P); [[a, -1], [b, 1]].forEach(([c, s]) => { const p = [], n = 60; for (let i = 0; i <= n; i++) { const g = c[3] + (c[4] - c[3]) * i / n; p.push([c[0] + Math.cos(g) * (c[2] + 1), c[1] + Math.sin(g) * (c[2] + 1)]); } L.fill(k, (x) => swell(x, p, (i) => 0.9 + 1.5 * Math.pow(Math.sin(i / n * Math.PI), 6)));
        if (!S.tall) { L.pen(0.8, k * 0.8, (x) => x.arc(c[0], c[1], c[2] + 8, c[3], c[4])); L.pen(0.9, k * 0.9, (x) => { const m = 0.34 / 180 * Math.PI, g0 = s < 0 ? Math.PI : 0; for (let i = -40; i <= 40; i++) { const g = g0 + i * m, l = i % 5 ? 4 : 9; x.moveTo(c[0] + Math.cos(g) * (c[2] + 8), c[1] + Math.sin(g) * (c[2] + 8)); x.lineTo(c[0] + Math.cos(g) * (c[2] + 8 + l), c[1] + Math.sin(g) * (c[2] + 8 + l)); } }); } });
    },
    pic(p, P, S) { const b = p.box, f = wound.from(p), c = [b.x + f[0] * b.w, b.y + f[1] * b.h]; return { c, b: (S.tall ? 2.7 : 3.2) * close(S), grow: 0.0052, far: farthest(c, b) * 1.03, day: [...LINE.ink, 1], night: [...LINE.pale, 0.95], paper: [1, 0], thin: 0.06, soft: 0.14, k: p.k, round: 0.6 }; },
  },

  /* ---------- music: one string, from one edge of the world to the other ---------- */
  music: {
    place: 'sea', fps: 8,
    plan(S) {
      const tall = S.tall, e = one('.m-cover'), r = e && e.getBoundingClientRect(), ok = r && r.width > 20, x = ok ? r.left + r.width / 2 : tall ? 72 : S.w / 2 + 425, y = ok ? r.top + r.height / 2 + S.oy : S.oy + (tall ? 120 : 256), rad = ok ? r.width / 2 : tall ? 56 : 160;
      const hz = tall ? S.oy + 150 : S.oy + 278, w = Math.max(S.w * 1.16, S.h * 1.5), h = w * 1281 / 1800, wn = Math.max(S.w * 1.3, S.h * 1.7), hn = wn * 930 / 1700; return { x, y, r: rad, hz, land: [(S.w - w) / 2, hz - 0.252 * h, w, h], at: [x - 0.578 * wn, hz - 0.571 * hn, wn, hn] };
    },
    u(P, S, m, t) { return { t: +t.toFixed(3), u: { LA: P.land, LB: P.at, SU: [+P.x.toFixed(1), +P.y.toFixed(1), +P.r.toFixed(1), +(0.55 + 0.45 * m.tone).toFixed(2)], HZ: P.hz, SUN: SUN.map((v) => v / 255) } }; },
    live: true,
    field: () => [LINE.ink, LINE.pale],
    lines(L, S, P, q, m) {
      const k = q.k, amp = m.tone, tall = S.tall, t = q.t, g = m.gaps || []; const f = (u) => { let s = 0; [[2, 1], [3, 0.7], [5, 0.45], [8, 0.3]].forEach(([h, a], i) => { s += a * Math.sin(u * Math.PI * h) * Math.sin(t * (7 + i * 3.1) + i); }); return s; };
      /* it is held on both sides of the words, and swings where there is room */
      const parts = []; let from = 0; g.concat([[S.w + 1, 0]]).forEach(([a, b]) => { if (a - from > 26) parts.push([from, Math.min(a, S.w)]); from = Math.max(from, b); });
      const y = (X) => { const s = parts.find(([a, b]) => X >= a && X <= b); if (!s) return null; const l = s[1] - s[0], e = Math.sin(U.clamp((X - s[0]) / l) * Math.PI), open = s[0] <= 0 || s[1] >= S.w ? Math.max(e, X < 60 || X > S.w - 60 ? 0.5 : 0) : e; return P.hz + f(X / S.w) * amp * (tall ? 6 : 15) * open * Math.min(1, l / 420); };
      parts.forEach(([a, b]) => { const e = Math.min(b, S.w * k * 1.001), n = Math.max(4, Math.ceil((e - a) / 9)), p = []; if (e <= a) return; for (let i = 0; i <= n; i++) { const X = a + (e - a) * i / n; p.push([X, y(X)]); } L.fill(1, (x) => swell(x, p, () => 1.5)); if (amp > 0.02) L.pen(0.7, 0.5, (x) => p.forEach(([X, Y], i) => x[i ? 'lineTo' : 'moveTo'](X, 2 * P.hz - Y))); L.pen(1.1, 1, (x) => { if (a > 0) { x.moveTo(a, P.hz - 4); x.lineTo(a, P.hz + 4); } if (b < S.w && e >= b) { x.moveTo(b, P.hz - 4); x.lineTo(b, P.hz + 4); } }); });
      /* the planets stand where the string is divided: octave, fifth, fourth, sixth, third... */
      const D = [1 / 9, 1 / 6, 1 / 5, 1 / 4, 1 / 3, 1 / 2, 3 / 5, 2 / 3, 3 / 4, 5 / 6, 8 / 9].map((v) => v * S.w); D.forEach((X, i) => { const Y = y(X); if (Y === null || X > S.w * k || Math.abs(X - P.x) < P.r + 14 || parts.some(([a, b]) => (a > 0 && X - a < 12 && X >= a) || (b < S.w && b - X < 12 && X <= b))) return; const r = [2.2, 3, 2.4, 3.6, 2.8, 5, 2.4, 4, 3, 2.6, 2.2][i] * (tall ? 0.7 : 1); L.wipe((x) => x.arc(X, Y, r + 3, 0, TAU)); L[i % 3 === 1 ? 'pen' : 'fill'](...(i % 3 === 1 ? [1.1, 1, (x) => dot(x, X, Y, r)] : [1, (x) => dot(x, X, Y, r)])); });
      /* the rim the disc turns in */
      L.pen(1.1, k, (x) => x.arc(P.x, P.y, P.r + 7, 0, TAU)); L.pen(0.8, k * 0.9, (x) => ticks(x, P.x, P.y, P.r + 7, tall ? 60 : 144, 12, tall ? 2 : 3.5, tall ? 4 : 8, m.spin));
    },
    pic(p, P, S, m) { return { c: [P.x, P.y], box: p.box, b: (S.tall ? 2.6 : 3.6) * close(S), grow: 0, far: P.r * 0.985, day: [...LINE.ink, 0.95], night: [...LINE.deep, 0.92], paper: [1, 1], thin: 0.12, soft: 0.02, k: p.k, turn: m.spin / TAU }; },
  },

  /* ---------- book: a table of the sky with paper discs that turn ---------- */
  book: {
    place: 'folio', fps: 12,
    /* x, y, r the window and the picture in it, R the big wheel; two small discs of their own hold the title and the three signs */
    plan(S) {
      const tall = S.tall, k = Math.min(S.vh / 900, S.w / 1440); if (!tall) return { x: S.w * 0.2722, y: S.oy + S.vh * 0.553, r: 296 * k, R: 548 * k, sheet: S.w / 2, flat: 0, t1: [126, S.oy, Math.max(236, 262 * k)], t2: [62, S.oy + S.vh, 122] };
      const e = one('#leaf'), q = e && e.getBoundingClientRect(), top = q && q.top > 100 ? q.top + S.oy - 6 : S.oy + S.vh * 0.5, h = top - S.oy - 92, r = Math.min(S.w * 0.345, h / 2 / 1.17); return { x: S.w * 0.55, y: S.oy + 92 + h / 2 + 4, r, R: r * 1.86, sheet: top, flat: 1, t1: [106, S.oy, 140], t2: [0, 0, 0] };
    },
    u(P, S, m) { return { u: { WH: [P.x, P.y, P.R, +m.turn.toFixed(4)], WI: [P.r, +(-m.turn * 1.7).toFixed(4), P.sheet, P.flat], T1: [...P.t1, 0], T2: [...P.t2, 0] } }; },
    field: () => [LINE.ink, LINE.pale],
    lines(L, S, P, q, m) {
      const k = q.k, tall = S.tall, { x: X, y: Y, r } = P, a = -m.turn * 1.7, o = r * 1.17, x = L.x, n = Math.max(1, m.leaves || 6);
      /* everything on the big page lies under the sheet with the words and under the two small discs */
      x.save(); x.beginPath(); if (P.flat) x.rect(0, 0, S.w, P.sheet); else x.rect(0, 0, P.sheet, S.h); x.clip(); x.beginPath(); x.rect(0, 0, S.w, S.h); [P.t1, P.t2].forEach((d) => { if (d[2]) { x.moveTo(d[0] + d[2] + 1, d[1]); x.arc(d[0], d[1], d[2] + 1, 0, TAU, true); } }); x.clip('evenodd');
      L.pen(1, k, (y) => { y.arc(X, Y, r + 3, 0, TAU); y.moveTo(X + o - 3, Y); y.arc(X, Y, o - 3, 0, TAU); y.moveTo(X + r + (tall ? 6 : 12), Y); y.arc(X, Y, r + (tall ? 6 : 12), 0, TAU); }); L.pen(1.1, k, (y) => y.arc(X, Y, P.R, 0, TAU)); L.pen(0.8, k * 0.9, (y) => ticks(y, X, Y, P.R + 5, 360, 10, 3.5, 9, m.turn)); L.pen(0.7, k * 0.8, (y) => y.arc(X, Y, P.R + 5, 0, TAU));
      L.pen(0.85, k, (y) => ticks(y, X, Y, r + 3, tall ? 90 : 180, 5, tall ? 2 : 5, tall ? 3 : 9, a));
      L.pen(tall ? 0.8 : 1.15, k, (y) => { for (let i = 0; i < 24; i++) { const g = a + i / 24 * TAU + UP, c = r + (o - r) * 0.60; sign(y, i % 4 ? i * 15 : i / 4 + 1, X + Math.cos(g) * c, Y + Math.sin(g) * c, i % 4 ? (tall ? 6 : 12) : (tall ? 11 : 21), '', g - UP); } });
      /* the rule that lies across the wheel, and on it the sun: which leaf this is, and how far it has been read */
      const g = UP + (m.leaf + 0.94 * S.scrollK) / n * TAU, w = tall ? 1.6 : 2.6, B = (l, v) => [X + Math.cos(g) * l - Math.sin(g) * v, Y + Math.sin(g) * l + Math.cos(g) * v], c = r + (o - r) * 0.60; L.wipe((y) => { y.moveTo(...B(r + 1, -w - 1)); y.lineTo(...B(P.R, -w - 1)); y.lineTo(...B(P.R, w + 1)); y.lineTo(...B(r + 1, w + 1)); }); L.wipe((y) => y.arc(...B(c, 0), tall ? 8 : 13, 0, TAU));
      L.pen(1, k, (y) => { [-w, w].forEach((v) => { y.moveTo(...B(r + 3, v)); y.lineTo(...B(P.R - 4, v * 0.4)); }); y.moveTo(...B(P.R - 4, 0)); y.lineTo(...B(P.R + 12, 0)); }); L.fill(k, (y) => dot(y, ...B(P.R + 14, 0), 2.4)); L.wipe((y) => y.arc(...B(c, 0), tall ? 6 : 10, 0, TAU)); x.restore();
      const s = B(c, 0), out = [P.t1, P.t2].some((d) => d[2] && Math.hypot(s[0] - d[0], s[1] - d[1]) < d[2] + 8) || (P.flat ? s[1] > P.sheet - 8 : s[0] > P.sheet - 8); if (!out) L.sun = { X: s[0], Y: s[1], r: tall ? 4 : 6.5 };
      [P.t1, P.t2].forEach((d, i) => { if (!d[2]) return; L.pen(1.1, k, (y) => y.arc(d[0], d[1], d[2] - 3, 0, TAU)); L.pen(0.7, k * 0.9, (y) => { y.arc(d[0], d[1], d[2] - 13, 0, TAU); }); L.pen(0.8, k * 0.9, (y) => ticks(y, d[0], d[1], d[2] - 13, i ? 120 : 240, i ? 10 : 5, 3.5, 9, 0)); });
    },
    noLeft: true, noRight: true,
    /* the whole figure is in the window, and the line goes on to the ring on every side */
    pic(p, P, S) { const { box, c } = wound.round(p, P.x, P.y, P.r), one = reads1(p); return { c, box, b: (S.tall ? 2.2 : 2.9) * close(S), grow: S.tall ? 0.0052 : 0.0040, far: Math.hypot(c[0] - P.x, c[1] - P.y) + P.r * 1.17, day: [...LINE.ink, 1], night: [...LINE.pale, 0.95], paper: [1, 0], thin: 0.085, soft: one ? 0.10 : 0.16, k: p.k, clip: [P.x, P.y, P.r - 1], round: 0.62, fade: 0 }; },
  },

  /* ---------- the gate: the land, and nothing done to it ---------- */
  gate: { place: 'land', fps: 6, plan(S) { const r = ring(S); return { land: null, r }; }, u: null, field: null, lines() {} },
};
const reads1 = (p) => wound.reads(p).drawn;
let wound = null;   /* set by the world, for as long as it is on */
