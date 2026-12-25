/* the rooms: for each screen where its picture lies, what in it can change, and the instrument that is drawn over it */

const one = (sel) => V.find(sel)[0] || null;
/* a round face of ticks: n of them, every m-th long */
const ticks = (x, X, Y, r, n, m, l0, l1, a = 0) => { for (let i = 0; i < n; i++) { const g = a + i / n * TAU, l = i % m ? l0 : l1; x.moveTo(X + Math.cos(g) * r, Y + Math.sin(g) * r); x.lineTo(X + Math.cos(g) * (r + l), Y + Math.sin(g) * (r + l)); } };
const dot = (x, X, Y, r) => x.arc(X, Y, r, 0, TAU);
/* where a line across the whole sheet would run through words, from here to there: it stops before them and goes on behind, as a rule does at a caption */
function gaps(y, pad) {
  const out = []; V.words().forEach((q) => { if (q.top > y + pad || q.top + q.height < y - pad) return; const w = document.createTreeWalker(q.el, NodeFilter.SHOW_TEXT); let t, n = 0; while ((t = w.nextNode()) && n < 400) { n++; if (!t.data.trim()) continue; const b = t.parentElement.getBoundingClientRect(); if (b.width < 2 || b.top + S.oy > y + pad || b.bottom + S.oy < y - pad) continue; const g = document.createRange(); g.selectNodeContents(t); for (const r of g.getClientRects()) if (r.width > 1 && r.top + S.oy < y + pad && r.bottom + S.oy > y - pad) out.push([Math.round(r.left) - 13, Math.round(r.right) + 13]); } });
  out.sort((a, b) => a[0] - b[0]); const l = []; out.forEach((g) => { const e = l[l.length - 1]; if (e && g[0] <= e[1]) e[1] = Math.max(e[1], g[1]); else l.push(g); }); return l;
}

/* what stands on every screen behind a door: a graduated ring round the φ in its corner, whose hand says how far the page has been read, and two signs in the margins, the hour on the left and the age of the moon on the right */
function margins(L, S, q) {
  const c = S.corner, X = c.x + c.s / 2, Y = c.y + c.s / 2, r = c.s * 0.60, k = q.k, D = q.clock; if (k < 0.01) return;
  L.put('edge', [k, r], (L) => { L.pen(1, k, (x) => { x.arc(0, 0, r, UP, UP + TAU * k); }); L.pen(0.8, k * 0.9, (x) => ticks(x, 0, 0, r, 48, 4, 2.4, 4.8, UP)); }, X, Y);
  L.put('hand', [k, r], (L) => { L.pen(1.2, k, (x) => { x.moveTo(r - 2.5, 0); x.lineTo(r + 9, 0); }); L.fill(k, (x) => dot(x, r + 11, 0, 2.1)); }, X, Y, 1, UP + S.scrollK * TAU);
  if (S.tall || S.w < 900) return; const y = S.oy + S.vh * 0.5, hour = D.getHours() * 100 + D.getMinutes(), moon = Math.floor(SKY.moon(q.d).days) + 1, sides = [[34, q.noLeft], [S.w - 34, q.noRight]];
  L.put('margins', [k, hour, moon, !!q.noLeft, !!q.noRight], (L) => {
    L.pen(1.15, k * 0.95, (x) => { if (!q.noLeft) sign(x, hour, 34, y, 26, 'hour'); if (!q.noRight) sign(x, moon, S.w - 34, y, 26, 'moon'); });
    L.pen(0.9, k * 0.55, (x) => sides.forEach(([u, no]) => { if (!no) { x.moveTo(u, y - 128); x.lineTo(u, y - 28); x.moveTo(u, y + 22); x.lineTo(u, y + 128); } }));
    L.fill(k, (x) => sides.forEach(([u, no]) => { if (!no) { dot(x, u, y - 130, 1.8); dot(x, u, y + 130, 1.8); } }));
  });
}

const landRect = (S, x, y, w) => [x - CRATER[0] * w, y - CRATER[1] * w * LAND, w, w * LAND];
const farthest = (c, b) => Math.max(...[[b.x, b.y], [b.x + b.w, b.y], [b.x, b.y + b.h], [b.x + b.w, b.y + b.h]].map(([x, y]) => Math.hypot(x - c[0], y - c[1])));
/* the first turns lie as close as the screen can still show them apart */
const close = (S) => (S.dpr >= 1.5 ? 1 : 1.22);

/* a window so narrow that a standing glass would come into its corners: there it lies across the page, with a strip of the land over it and one under it */
const slim = (S) => S.w < 1240 || S.vh >= S.w;
/* the strips of land over and under it: the φ has the upper one, the passage with its three lines the lower */
const over = (S) => S.corner.y + S.corner.s * 1.1 + 11, under = (S) => S.oy + S.vh - 98 - (parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--o-sb')) || 0);

/* what the tablet in the pavement at Siena says (Lactantius, after the Asclepius), in capitals of one stroke, as they are set out on a stone before they are cut: [how wide, the
   way of the hand], as high as one; M and L go to a place, E round a middle x, y with two radii, from one angle to another. A narrow stone has only its first words */
const CAPITALS = Object.entries({
  A: [0.8, 'M0 1L.4 0L.8 1M.14 .66L.66 .66'], B: [0.58, 'M0 0L0 1L.3 1E.3 .745 .28 .255 90 -90L0 .49L.27 .49E.27 .245 .23 .245 90 -90L0 0'], C: [0.84, 'E.48 .5 .48 .5 -48 -312'], D: [0.8, 'M0 0L0 1L.28 1E.28 .5 .52 .5 90 -90L0 0'], E: [0.54, 'M.54 0L0 0L0 1L.56 1M0 .48L.42 .48'], F: [0.5, 'M.52 0L0 0L0 1M0 .48L.4 .48'],
  H: [0.74, 'M0 0L0 1M.74 0L.74 1M0 .48L.74 .48'], I: [0.02, 'M0 0L0 1'], L: [0.5, 'M0 0L0 1L.5 1'], M: [0.96, 'M0 1L.12 0L.48 .84L.84 0L.96 1'], N: [0.76, 'M0 1L0 0L.76 1L.76 0'], O: [1, 'E.5 .5 .5 .5 0 360'], P: [0.54, 'M0 1L0 0L.26 0E.26 .27 .28 .27 -90 90L0 .54'], Q: [1, 'E.5 .5 .5 .5 0 360M.58 .92L1.02 1.16'],
  R: [0.62, 'M0 1L0 0L.26 0E.26 .27 .27 .27 -90 90L0 .54M.22 .54L.64 1'], S: [0.56, 'E.29 .25 .25 .25 -22 -270E.27 .75 .29 .25 -90 158'], T: [0.74, 'M0 0L.74 0M.37 0L.37 1'], V: [0.78, 'M0 0L.39 1L.78 0'],
}).reduce((o, [k, [w, d]]) => { o[k] = [w, [...d.matchAll(/([MLE])([^MLE]+)/g)].map((q) => [q[1], q[2].split(' ').map(Number)])]; return o; }, {});
const capital = (x, c, X, Y, h) => CAPITALS[c][1].forEach(([k, n], i) => { if (k === 'E') { if (!i) x.moveTo(X + (n[0] + n[2] * Math.cos(n[4] * SKY.G)) * h, Y + (n[1] + n[3] * Math.sin(n[4] * SKY.G)) * h); x.ellipse(X + n[0] * h, Y + n[1] * h, n[2] * h, n[3] * h, 0, n[4] * SKY.G, n[5] * SKY.G, n[5] < n[4]); } else x[k === 'M' ? 'moveTo' : 'lineTo'](X + n[0] * h, Y + n[1] * h); });
const SAID = [['DEVS OMNIVM CREATOR', 'SECVM DEVM FECIT', 'VISIBILEM ET HVNC', 'FECIT PRIMVM ET SOLVM', 'QVO OBLECTATVS EST ET', 'VALDE AMAVIT PROPRIVM', 'FILIVM QVI APPELLATVR', 'SANCTVM VERBVM'], ['DEVS OMNIVM', 'CREATOR', 'SECVM DEVM', 'FECIT']];
/* where it lies in the picture, and its letters: [which, x, y], each line as wide as the stone if that does not pull it apart */
const tablet = (b) => ({ x: b.x + b.w * 0.832, y: b.y + b.h * 0.6185, w: b.w * 0.122, h: b.h * 0.091 });
function letters(w, h) {
  const l = SAID[w < 62 ? 1 : 0], pitch = 2 * h / (l.length + 0.4), z = pitch * 0.64, all = [];
  l.forEach((t, i) => { const c = [...t], wide = c.reduce((n, k) => n + (k === ' ' ? 0.34 : CAPITALS[k][0]) * z, 0), gap = Math.min(z * 0.62, (2 * w * 0.9 - wide) / (c.length - 1)); let X = -(wide + gap * (c.length - 1)) / 2; for (const k of c) { if (k !== ' ') all.push([k, X, -h + pitch * (i + 0.2) + (pitch - z) / 2]); X += (k === ' ' ? 0.34 : CAPITALS[k][0]) * z + gap; } });
  return { all, z, pitch, n: l.length };
}
/* The one thing down there that is written on. The instrument has ruled it and points at it; every blow cuts a sixth of what it says, and goes out from it as a ring. The sign over it counts the blows that are wanted yet */
function stone(L, S, p, m) {
  const T = tablet(p.box), g = m.gesture, k = p.going < 0 ? p.k : U.smooth(0.55, 1, p.k), { x: X, y: Y, w, h } = T, n = Math.max(0, 6 - Math.ceil(g * 6 - 0.03)), age = (S.now - (m.blow || -1e9)) / 900, key = Math.round(w * 9);
  L.put('stone', [k, n, key, S.tall], (L) => {
    L.pen(1.3, k, (x) => x.rect(-w, -h, 2 * w, 2 * h)); L.pen(0.8, k * 0.8, (x) => x.rect(-w - 4, -h - 4, 2 * w + 8, 2 * h + 8)); const { pitch, z, n: rows } = letters(w, h);
    L.pen(0.6, k * 0.42, (x) => { for (let i = 0; i < rows; i++) for (const v of [0, z]) { const y = -h + pitch * (i + 0.2) + (pitch - z) / 2 + v; x.moveTo(-w + 3, y); x.lineTo(w - 3, y); } });
    /* it is aimed at from the free air over it */
    const up = -h - (S.tall ? 58 : 84); L.pen(0.9, k * 0.85, (x) => { x.moveTo(0, -h - 9); x.lineTo(0, up + 20); [-1, 1].forEach((s) => { x.moveTo(s * 5, -h - 17); x.lineTo(0, -h - 9); }); }); if (n) L.pen(1.5, k, (x) => sign(x, n, 0, up, 26, '')); else L.fill(k, (x) => dot(x, 0, up + 15, 3));
  }, X, Y);
  const { all, z } = letters(w, h), front = g * (all.length + 5), cut = Math.min(all.length, Math.floor(front)); if (cut > 0) L.put('cut', [k, front, key], (L) => { const one = (a, b, ink) => L.pen(Math.max(1, Math.min(1.5, z * 0.13)), k, (x) => { x.ink(ink); for (let i = a; i < b; i++) capital(x, all[i][0], all[i][1], all[i][2], z); }); const hot = g < 0.999 ? Math.max(0, cut - 5) : cut; one(0, hot, null); if (hot < cut) one(hot, cut, S.dark ? null : SUN); }, X, Y);
  if (age < 1) L.put('blow', age, (L) => { const e = 1 - (1 - age) ** 3; [0, 0.3].forEach((late) => { const r = (e - late * (1 - age)) * Math.min(S.w, S.vh) * 0.42; if (r > h) L.pen(1.4, k * (1 - age) ** 1.4 * (1 - late), (x) => x.arc(0, 0, r, 0, TAU)); }); }, X, Y);
}

const ROOMS = {
  /* ---------- descent: the moment in which the moon stands before the sun, and then the light that comes back ---------- */
  descent: {
    place: 'eclipse', fps: 8,
    deep: (P, x, y, S, m) => !m.lit,
    plan(S) { const w = Math.max(128, Math.min(232, 0.3 * Math.min(S.w, S.vh))), R = w / 2 * 1.017, x = S.w / 2, y = S.oy + S.vh / 2, tall = S.tall; return { x, y, R, land: tall ? landRect(S, x, y + R * 2.2, Math.max(S.h * 1.22, S.w * 1.5)) : landRect(S, x, y + R * 1.61, Math.max(S.w * 1.18, S.h * 1.7)) }; },
    u(P, S, m, t) {
      const lit = m.door, a = Math.atan2(S.ptr.sy - P.y, S.ptr.sx - P.x), key = S.ptr.seen && S.now - S.ptr.at < 60000 ? a : -0.9;
      return { t: m.here > 0.004 ? +t.toFixed(3) : 0, u: { LA: P.land, LT: +m.light.toFixed(4), DK: [P.x, P.y, P.R, 0], DH: [lit > 0.001 ? +(m.held === undefined ? key : m.held).toFixed(4) : 0, +lit.toFixed(3), +m.here.toFixed(4), +m.here.toFixed(4)], TN: m.falling ? m.fall : 0, K0: roundK(m.f0), K1: roundK(m.f1), K2: roundK(m.f2) }, rounds: { B0: m.f0, B1: m.f1, B2: m.f2 }, more: m.falling ? 'FALL' : '' };
    },
    field: (S, P, m) => [m.lit ? LINE.ink : LINE.cream, LINE.pale],
    lines(L, S, P, q, m) {
      const next = +(document.documentElement.dataset.next || 0); L.put('room', [q.k, m.here, m.lit, next, q.dark], (L) => {
      const { x: X, y: Y, R } = P, k = q.k * (0.55 + 0.45 * Math.max(m.here, m.lit ? 0.7 : 0)), tall = S.tall, a = -0.36, co = Math.cos(a), si = Math.sin(a), at = (u, v = 0) => [X + u * co - v * si, Y + u * si + v * co];
      /* where nothing can be printed the corona is ruled, and the first of the light is the sun of this screen */
      if (bare && m.here > 0.01) { L.pen(0.9, q.k * m.here, (x) => { x.arc(X, Y, R, 0, TAU); for (let i = 0; i < 300; i++) { const g = i / 300 * TAU, c = Math.cos(g), s = Math.sin(g), l = R * (1.05 + 0.10 * U.noise(i * 0.9, 4) + 1.5 * Math.pow(U.noise(c * 2.1 + 7, s * 2.1 + 3), 3) * (0.5 + 0.5 * U.noise(i * 0.7, 9))); x.moveTo(X + c * R * 1.04, Y + s * R * 1.04); x.lineTo(X + c * l, Y + s * l); } }); }
      const r1 = R * (tall ? 1.46 : 2.5); L.pen(0.9, k * 0.8, (x) => { x.arc(X, Y, r1, 0, TAU); }); L.pen(0.8, k * 0.7, (x) => ticks(x, X, Y, r1, 180, 5, 3, 7, a)); L.pen(1, k * 0.9, (x) => ticks(x, X, Y, r1, 12, 3, 9, 14, a));
      /* the way of the moon across the sun, and where it touches */
      const far = Math.hypot(S.w, S.h); L.pen(0.9, k * 0.5, (x) => { x.moveTo(...at(-far)); x.lineTo(...at(-r1 - 16)); x.moveTo(...at(r1 + 16)); x.lineTo(...at(far)); });
      const n = tall ? 1 : 3; for (let i = 1; i <= n; i++) [-1, 1].forEach((s) => { const c = at(s * (r1 + R * (0.35 + 1.0 * i))); L.pen(0.9, k * (0.62 - i * 0.13), (x) => dot(x, ...c, R * 0.42)); L.fill(k * 0.9, (x) => dot(x, ...c, 1.8)); });
      if (!tall) L.pen(1.1, k * 0.9, (x) => { [0, 1, 2, 3].forEach((i) => { const g = a + [Math.PI * 0.86, Math.PI * 1.14, -0.14 * Math.PI, 0.14 * Math.PI][i], c = [X + Math.cos(g) * (r1 + 30), Y + Math.sin(g) * (r1 + 30)]; sign(x, [1147, 1239, 1241, 1333][i], ...c, 19, ''); }); });
      /* nine rooms, nine phases: how far down one is */
      const st = tall ? 17 : 25, y = S.oy + S.vh - (tall ? 112 : 41), r = tall ? 4.6 : 6.4, day = m.lit && !q.dark, lit = q.dark ? LINE.pale : LINE.cream, rim = day ? LINE.ink : lit; if (q.k < 0.02) return;
      for (let i = 0; i < 9; i++) { const x0 = X + (i - 4) * st; phase(L, x0, y, r, 22 + i * 19.6, lit, day ? LINE.ink : [10, 14, 30], rim, false, q.k, q.k * (day ? 1 : 0.85)); if (i === next) L.fill(q.k, (x) => { x.ink(rim); dot(x, x0, y + r + 6, 1.7); }); }
      });
      if (m.chamber === 'tablet') { const p = V.pictures.find((p) => p.kind === 'chamber' && !p.over && p.k > 0); if (p) stone(L, S, p, m); }
      return bare && m.here > 0.5 ? { X: P.x + Math.cos(-0.9) * P.R, Y: P.y + Math.sin(-0.9) * P.R, r: 6 } : null;
    },
    pic(p, P, S, m) {
      const over = p.over && m.chamber === 'ouroboros', z = p.box.w / (p.img.naturalWidth || p.img.width || 640);
      if (over) return { c: [p.box.x + 227 * z, p.box.y + 43 * z], b: (S.tall ? 2.1 : 2.9) * Math.min(1, close(S)), far: 230 * z, day: [...LINE.ink, 1], night: [...LINE.pale, 0.95], paper: [2, 0], accent: SUN, k: U.smooth(0.1, 1, p.k), along: [p.box.x + 227 * z, p.box.y + 43 * z, 184 * z, 33 * z, -0.04] };
      const g = m.gesture, slab = m.chamber === 'tablet', lead = p.over ? V.pictures.find((q) => q.kind === 'chamber' && !q.over) || p : p, f = wound.from(lead, m.chamber), b = lead.box, end = m.chamber === 'ending', dim = m.chamber === 'alchemist' || m.chamber === 'scholar', sb = S.seal, c = end || m.chamber === 'hands' ? [P.x, P.y] : [b.x + f[0] * b.w, b.y + f[1] * b.h];
      return { c, b: (S.tall ? 2.7 : 3.3) * close(S) * (1 - 0.18 * g) * (end ? 1.5 : 1), grow: (S.tall ? 0.0062 : 0.0054) * (slab ? 0.45 : 1 - 0.25 * g), far: end ? Math.hypot(S.w, S.h) * 0.62 : Math.min(Math.hypot(S.w, S.h), farthest(c, b) * 1.05), day: [...LINE.ink, 1], night: end ? [5, 8, 20, 0.97] : [...LINE.pale, 0.95], paper: end || DRAWN[m.chamber] ? [2, 0] : [1, 0], thin: 0.075, accent: SUN, soft: end ? 0.01 : 0.17, k: U.smooth(0.1, 1, p.k), turn: g * 0.6, round: dim ? 1 : slab ? 0.9 : 0.66, fine: dim || slab ? 1 : 0.7, heal: 0.6 * g, steep: m.chamber === 'alchemist' ? 1.7 : slab ? 1.45 : 0.85, words: V.words()[0], slab: slab ? tablet(b) : null, told: m.told && m.told.k > 0 ? m.told : null, clip2: end ? [sb.x + sb.s / 2, sb.y + sb.s / 2, sb.s * 0.6 + 1, -1] : null };
    },
  },

  /* ---------- archive: the canyon, and the neck of the glass ---------- */
  archive: {
    place: 'canyon', fps: 12,
    plan(S) {
      const tall = slim(S), x = S.w / 2, W = Math.max(S.w, S.h * 1914 / 1074) * 1.02, H = W * 1074 / 1914;
      return tall ? { x, y: S.oy + S.vh * 0.60, half: S.w / 2 - 15, reach: S.vh * 0.60, land: [S.w * 0.64 - 0.70 * S.w * 1.64, S.oy - 22, S.w * 1.64, S.w * 1.64 * 1074 / 1914], foot: [-0.19 * S.w, S.h + 4 - S.w * 1.92 * 1074 / 1914, S.w * 1.92, S.w * 1.92 * 1074 / 1914], far: [Math.max(S.w - W, S.w * 0.30 - W * 0.42), (S.h - H) / 2, W, H], from: over(S), to: under(S) } : { x, y: S.oy + S.vh * 0.622, half: 372, reach: S.vh * 0.62, flare: [Math.min(0.6, ((x - 108) / 372 - 1) / 0.835), Math.min(0.6, ((x - 236) / 372 - 1) / 0.31)], land: [(S.w - W) / 2, (S.h - H) / 2, W, H] };
    },
    /* is it dark there by day */
    deep(P, x, y) { return P.from ? y < P.from || y > P.to : Math.abs(x - P.x) > this.waist(P, y); },
    waist: (P, y) => P.half * (1 + (P.flare ? P.flare[y > P.y ? 1 : 0] : 0.60) * ((y - P.y) / P.reach) ** 2),
    u(P, S, m, t) { const run = m.sand; return { t: run > 0.01 ? +t.toFixed(3) : 0, u: { LA: P.land, LB: P.foot || P.land, LC: P.far || P.land, BD: [P.from || 0, P.to || 0], HG: [P.x, P.y, P.half, P.reach], FL: P.flare || [0.60, 0.60], SB: [S.oy, S.oy + S.vh], SD: [+m.read.toFixed(5), +run.toFixed(2)] } }; },
    field(S, P) { return [twoTone(S, LINE.cream, LINE.ink, P.from ? (x, y) => Math.min(y - P.from, P.to - y) : (x, y) => this.waist(P, y) - Math.abs(x - P.x), undefined, 3), LINE.pale]; },
    lines(L, S, P, q, m) {
      const X = 34, wd = 26, y0 = S.oy + 150, H = S.vh - 300, tall = !!P.from, k = q.k, a = y0 + m.view[0] * H, b = y0 + m.view[1] * H;
      L.put('room', k, (L) => {
        const w = (y) => this.waist(P, y);
      [-1, 1].forEach((s) => { const p = []; for (let y = tall ? P.from + 14 : -10; y <= (tall ? P.to - 10 : S.h + 10); y += 14) p.push([P.x + s * (w(y) + 1.2), y]); L.fill(k, (x) => x.band(p, (i) => 1.1 + 1.5 * Math.exp(-(((p[i][1] - P.y) / (S.vh * 0.22)) ** 2)))); if (!tall) L.pen(0.8, k * 0.75, (x) => p.forEach((c, i) => x[i ? 'lineTo' : 'moveTo'](c[0] + s * 8, c[1]))); });
      });
      if (tall) return null;
      /* the layers of the page, as a geologist draws them: each post its own rock; the bracket is what is on the screen */
      L.put('layers', [k, m.layers], (L) => { L.pen(1.1, k, (x) => { x.rect(X - wd / 2, y0, wd, H * k); });
      (m.layers || []).forEach(([a, b], i) => { const Y0 = y0 + a * H, Y1 = y0 + b * H; if (Y1 - Y0 < 2) return; const x0 = X - wd / 2, x1 = X + wd / 2;
        L.pen(1.1, k, (x) => { x.moveTo(x0, Y1); for (let u = 0; u <= wd; u += 3) x.lineTo(x0 + u, Y1 + Math.sin(u * 0.5 + i * 2.1) * 1.1); });
        L.pen(0.8, k * 0.95, (x) => { const kind = i % 6, h = Y1 - Y0; for (let y = Y0 + 4, r = 0; y < Y1 - 2; y += [4, 5, 7, 4, 5, 6][kind], r++) { if (kind === 0) { x.moveTo(x0 + 2, y); x.lineTo(x1 - 2, y); } else if (kind === 1) for (let u = r % 2 ? 4 : 7; u < wd - 2; u += 6) { x.moveTo(x0 + u, y); x.lineTo(x0 + u + 1.4, y); } else if (kind === 2) { x.moveTo(x0, y); x.lineTo(x1, y); for (let u = r % 2 ? 5 : 11; u < wd; u += 12) { x.moveTo(x0 + u, y); x.lineTo(x0 + u, Math.min(Y1, y + 7)); } } else if (kind === 3) for (let u = r % 2 ? 2 : 6; u < wd - 5; u += 9) { x.moveTo(x0 + u, y); x.lineTo(x0 + u + 5, y); } else if (kind === 4) for (let u = 2; u < wd - 3; u += 5) { x.moveTo(x0 + u, y + 2); x.lineTo(x0 + u + 3, y - 1); } else { x.moveTo(x0 + 2, y); for (let u = 2; u <= wd - 2; u += 2) x.lineTo(x0 + u, y + Math.sin(u * 0.8 + r) * 1.4); } } }); }); });
      L.put('seen', [k, b - a], (L) => L.pen(1.2, k, (x) => { x.moveTo(11, 0); x.lineTo(5, 0); x.lineTo(5, b - a); x.lineTo(11, b - a); }), X + wd / 2, a);
      return { X: X + wd / 2 + 5, Y: a + (b - a) * S.scrollK, r: 4.6 };
    },
    noLeft: true,
    /* on a narrow page it fades with the words, before the land over and under the paper (two circles so large that their edge is straight) */
    pic(p, P, S) { const b = p.box, f = wound.from(p), c = [b.x + f[0] * b.w, b.y + f[1] * b.h], e = S.vh > 520 ? 34 : 14; return { c, clip: P.from && [P.x, P.from + 1e5, 1e5, e], clip2: P.from && [P.x, P.to - 1e5, 1e5, e], b: (S.tall ? 2.6 : 2.9) * close(S), grow: 0.0052, far: Math.min(farthest(c, b), P.half * 1.25), day: [...LINE.ink, 1], night: [...LINE.pale, 0.95], paper: [1, 0], thin: 0.05, soft: 0.13, k: p.k, round: 0.6 }; },
  },

  /* ---------- wall: the inside of the sky ---------- */
  wall: {
    place: 'sky', fps: 6,
    /* how far the sky's first ring is from the pole */
    far: (S) => (S.tall ? S.vh * 0.50 : Math.max(S.w * 0.43, S.vh * 0.62)),
    /* two mountains, one the other's image, and the valley between them open under the line that is being written */
    plan(S) { const tall = S.tall, e = one('#composer .baseline'), r = e && e.getBoundingClientRect(), rises = r ? new DOMMatrixReadOnly(getComputedStyle(one('#composer')).transform).m42 : 0,   /* (it is still rising when it is first asked for) */
      hz = r && r.width > 10 ? r.top - rises + S.oy + 5 : S.oy + S.vh - (tall ? 108 : 98), w = tall ? S.h * 1.6 : S.w * 1.08, to = r ? r.right : S.w * 0.7, u = (to + 14 - S.w / 2) / w; return { hz, x: S.w / 2, y: S.oy + S.vh * (tall ? 0.42 : 0.46), R: this.far(S), land: [S.w / 2, tall ? hz + 60 - skyline(0.02) * w * LAND : hz + 34 - skyline(u) * w * LAND, w, w * LAND], from: r ? r.left : S.w * 0.3, to }; },
    u(P, S, m) { return { u: { LA: P.land, WH: [P.x, P.y, P.R], TU: +m.wheel.toFixed(5), HZ: P.hz } }; },
    field: (S, P) => landField(S, P.land, INK.land),
    lines(L, S, P, q, m) {
      const k = q.k, tall = S.tall; L.put('room', [k, P.from, P.to], (L) => { const c = S.w / 2, step = tall ? 13 : 16; L.pen(1.3, k, (x) => { x.moveTo(c - c * k, P.hz); x.lineTo(c + c * k, P.hz); });
      L.pen(0.9, k * 0.95, (x) => { for (let i = 0; i * step < c; i++) [-1, 1].forEach((s) => { const X = c + s * i * step; if (X > P.from - 8 && X < P.to + 8) return; x.moveTo(X, P.hz); x.lineTo(X, P.hz - (i % 10 ? i % 5 ? 4 : 7 : 12)); }); });
      if (!tall) L.pen(1.1, k, (x) => { [-3, -2, 2, 3].forEach((i) => { const X = c + i * step * 15; if (X > 60 && X < S.w - 60) sign(x, 180 + i * 30, X, P.hz - 30, 17, ''); }); }); });
      /* a line that is pointed at draws its constellation: the stars that stand nearest to it */
      const f = m.figure; if (f && f.k > 0.01) L.put('figure', [f, f.k], (L) => { const n = f.pts.length - 1, e = f.k * n; L.pen(1.3, 1, (x) => { for (let i = 0; i < n; i++) { const t = Math.min(1, e - i); if (t <= 0) break; const a = f.pts[i], b = f.pts[i + 1], l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, g = Math.min(9, l * 0.3) / l; if (t < g) continue; x.moveTo(a[0] + (b[0] - a[0]) * g, a[1] + (b[1] - a[1]) * g); x.lineTo(a[0] + (b[0] - a[0]) * Math.min(t, 1 - g), a[1] + (b[1] - a[1]) * Math.min(t, 1 - g)); } });
        L.fill(1, (x) => f.pts.forEach((p, i) => { if (e < i - 0.1 || p[2] === null) return; x.star(p[0], p[1], p[2], 6, 0.34); })); });
      /* the sun comes up as a line is written: when it is wholly out, the line is full */
      const w = m.wrote; return { X: P.from + (P.to - P.from) * (0.02 + 0.96 * w), Y: P.hz - 9 * Math.min(1, w * 2.2), r: tall ? 6 : 8, clip: P.hz };
    },
    noLeft: true, noRight: true,
  },

  /* ---------- forum: two who look at the same thing ---------- */
  forum: {
    place: 'men', fps: 4,
    plan(S) {
      const tall = slim(S), up = S.tall, k = S.vh / 900, x = S.w / 2;
      if (tall) { const yt = over(S) - 24, yb = under(S) + 1, sag = 38, R = (x * x + sag * sag) / 2 / sag, h = (yb - yt) / 2, w = S.w * (up ? 2.9 : 1.72), w2 = S.w * (up ? 2.3 : 1.5), h2 = w2 * 0.707, w3 = Math.max(S.h * 1.42, S.w * 1.1), w4 = (S.h - S.oy - 6) / 0.715 / 0.707; return { x, y: (yt + yb) / 2, yt, yb, half: Math.sqrt(R * R - (R - h) ** 2), h0: h, R, lie: 1, land: [S.w * (up ? 0.55 : 0.42) - 0.25 * w, S.oy + 12 - 0.285 * w * 0.707, w, w * 0.707], tree: [-0.10 * S.w, S.h + 26 - h2, w2, h2], far: [x - 0.482 * w3, (S.h - w3 * 0.707) / 2, w3, w3 * 0.707], sun: [S.w * 0.74, S.oy + 84], near: up ? [S.w * 0.5 - 0.25 * w4, S.oy + 14 - 0.285 * w4 * 0.707, w4, w4 * 0.707] : null }; }
      const half = Math.min(404, S.w * 0.46), w = Math.max(2082 * k, S.w * 1.3), h = w * 0.707, w2 = 1900 * k, h2 = w2 * 0.707, side = Math.max(120, (x - half) * 0.5), tree = [side - 0.294 * w, S.oy + 560 * k - 0.488 * h, w, h];
      return { x, y: S.oy + S.vh / 2, half, R: 3000 * Math.max(1, k), land: [side - 0.2715 * w2, S.oy + 852 * k - 0.681 * h2, w2, h2], tree, far: tree, sun: [x - 20, S.oy + S.vh * 0.50] };
    },
    /* the glass is what two circles have in common. Over the words it stands, tall and nearly flat; when a picture is opened it bends until it
       has the picture's shape, round, or lying down like an eye if the picture is wide; and the two are looking at that */
    glass(P, S, m) {
      const e = m.open || 0, a = U.clamp(m.aspect || 1, 0.62, 2), W = S.tall ? S.w / 2 - 9 : Math.min(S.w / 2 - 130, S.vh), H = S.tall ? S.vh * 0.36 : S.vh / 2 - 44, h1 = Math.min(H, W / a), w1 = h1 * a, h0 = P.h0 || Math.sqrt(P.R * P.R - (P.R - P.half) ** 2), go = (u, v) => u * Math.pow(v / u, e), w = go(P.half, w1), h = go(h0, h1), R = (w * w + h * h) / 2 / Math.min(w, h), y1 = S.oy + S.vh * (S.tall ? 0.45 : 0.5);
      return { x: P.x, y: U.lerp(P.y, y1, e), w, h, w1, h1, y1, R, ox: h >= w ? R - w : 0, oy: h >= w ? 0 : R - h };
    },
    deep(P, x, y, S, m) { const G = this.glass(P, S, m); return Math.max(Math.hypot(x - G.x - G.ox, y - G.y - G.oy), Math.hypot(x - G.x + G.ox, y - G.y + G.oy)) > G.R; },
    arcs(G) { const h = Math.acos(Math.hypot(G.ox, G.oy) / G.R), g = G.oy ? UP : Math.PI; return [[G.x + G.ox, G.y + G.oy, G.R, g - h, g + h], [G.x - G.ox, G.y - G.oy, G.R, g + Math.PI - h, g + Math.PI + h]]; },
    u(P, S, m) { const G = this.glass(P, S, m), e = m.open || 0, to = (a, k) => (P.near && e > 0 ? a.map((v, i) => U.lerp(v, P.near[i], k)) : a); return { u: { LA: to(P.land, e), LB: to(P.tree, U.smooth(0, 0.6, e)), LC: P.far, LN: [G.x, G.y, G.w, G.R], LO: [G.ox, G.oy], LY: [P.lie || 0, P.near ? e : 0], MI: [G.x, P.lie ? G.y : 0], SO: P.sun } }; },
    field(S, P, m, was) { const G = this.glass(P, S, m); return [twoTone(S, LINE.cream, LINE.ink, (x, y) => { const u = x - G.x, v = y - G.y, a = (u - G.ox) * (u - G.ox) + (v - G.oy) * (v - G.oy), b = (u + G.ox) * (u + G.ox) + (v + G.oy) * (v + G.oy); return G.R - Math.sqrt(a > b ? a : b); }, was && was[0]), LINE.pale]; },
    lines(L, S, P, q, m) {
      const k = q.k, e = m.open || 0; L.put('room', [k, e, e && m.aspect], (L) => this.arcs(this.glass(P, S, m)).forEach((c) => { const p = [], n = 72; for (let i = 0; i <= n; i++) { const g = c[3] + (c[4] - c[3]) * i / n; p.push([c[0] + Math.cos(g) * (c[2] + 1), c[1] + Math.sin(g) * (c[2] + 1)]); } L.fill(k, (x) => x.band(p, (i) => 0.9 + 1.5 * Math.pow(Math.sin(i / n * Math.PI), 6 - 5 * e)));
        const r = c[2] + (S.tall ? 5 : 8), st = (S.tall ? 11 : 17.8) / r, h = (c[4] - c[3]) / 2, g0 = (c[3] + c[4]) / 2, l = S.tall ? [2.5, 5.5] : [4, 9]; L.pen(0.8, k * 0.8, (x) => x.arc(c[0], c[1], r, c[3], c[4])); L.pen(0.9, k * 0.9, (x) => { for (let N = Math.floor(h / st), i = -N; i <= N; i++) { const g = g0 + i * st, t = r + (i % 5 ? l[0] : l[1]); x.moveTo(c[0] + Math.cos(g) * r, c[1] + Math.sin(g) * r); x.lineTo(c[0] + Math.cos(g) * t, c[1] + Math.sin(g) * t); } }); }));
    },
    pic(p, P, S, m) {
      if (p.kind === 'viewer') { const G = this.glass(P, S, m), f = wound.from(p), a = m.aspect || 1, h = 2 * Math.max(G.h1, G.w1 / a), w = h * a, box = { x: G.x - G.w1 - U.clamp(f[0] * w - G.w1, 0, w - 2 * G.w1), y: G.y1 - G.h1 - U.clamp(f[1] * h - G.h1, 0, h - 2 * G.h1), w, h }, c = [box.x + f[0] * w, box.y + f[1] * h]; return { c, box, clip: [G.x + G.ox, G.y + G.oy, G.R - 4], clip2: [G.x - G.ox, G.y - G.oy, G.R - 4], b: (S.tall ? 2.5 : 3.0) * close(S), grow: 0.0026, far: farthest(c, box) * 1.01, day: [...LINE.ink, 1], night: [...LINE.pale, 0.95], paper: [1, 0], thin: 0.06, soft: 0.01, fade: 0.3, k: p.going < 0 ? U.smooth(0.35, 1, p.k) : U.smooth(0.3, 1, p.k), round: 0.6 }; }
      const b = p.box, f = wound.from(p), c = [b.x + f[0] * b.w, b.y + f[1] * b.h], G = P.lie && this.glass(P, S, m); return { c, clip: G && [G.x + G.ox, G.y + G.oy, G.R - 10, 30], clip2: G && [G.x - G.ox, G.y - G.oy, G.R - 10, 30], b: (S.tall ? 2.7 : 3.2) * close(S), grow: 0.0052, far: farthest(c, b) * 1.03, day: [...LINE.ink, 1], night: [...LINE.pale, 0.95], paper: [1, 0], thin: 0.06, soft: 0.14, k: p.k, round: 0.6 };
    },
  },

  /* ---------- music: one string, from one edge of the world to the other ---------- */
  music: {
    place: 'sea', fps: 8,
    /* (the disc is the cover; until that is on the page it stands where the page will have it: in the column beside the list, and on a narrow page over it) */
    plan(S) {
      const tall = S.tall, slim = S.w < 900, e = one('.m-cover'), r = e && e.getBoundingClientRect(), ok = r && r.width > 20, rad = ok ? r.width / 2 : slim ? 56 : U.clamp(S.vh - 580, 200, 330) / 2, x = ok ? r.left + r.width / 2 : slim ? 76 : Math.min(S.w / 2 + 425, S.w - 217), y = ok ? r.top + r.height / 2 + S.oy : S.oy + (slim ? 344 : 96 + rad);
      const hz = tall ? S.oy + 150 : S.oy + 278, w = Math.max(S.w * 1.16, S.h * 1.5), h = w * 1281 / 1800, wn = Math.max(S.w * 1.3, S.h * 1.7), hn = wn * 930 / 1700; return { x, y, r: rad, hz, land: [(S.w - w) / 2, hz - 0.252 * h, w, h], at: [x - 0.578 * wn, hz - 0.571 * hn, wn, hn] };
    },
    u(P, S, m, t) { return { t: +t.toFixed(3), u: { LA: P.land, LB: P.at, SU: [+P.x.toFixed(1), +P.y.toFixed(1), +P.r.toFixed(1)], LI: +(0.55 + 0.45 * m.tone).toFixed(2), HZ: P.hz, WQ: S.tall ? 0.74 : 1, SUN: SUN.map((v) => v / 255) } }; },
    live: true,
    field: () => [LINE.ink, LINE.pale],
    lines(L, S, P, q, m) {
      const k = q.k, amp = m.tone, tall = S.tall, t = q.t, g = m.gaps; L.put('room', [k, amp, amp > 0 ? t : 0, g, P.x, P.r, P.hz], (L) => { const f = (u) => { let s = 0; [[2, 1], [3, 0.7], [5, 0.45], [8, 0.3]].forEach(([h, a], i) => { s += a * Math.sin(u * Math.PI * h) * Math.sin(t * (7 + i * 3.1) + i); }); return s; };
      /* it is held on both sides of the words, and swings where there is room */
      const parts = []; let from = 0; g.concat([[S.w + 1, 0]]).forEach(([a, b]) => { if (a - from > 26) parts.push([from, Math.min(a, S.w)]); from = Math.max(from, b); });
      const y = (X) => { const s = parts.find(([a, b]) => X >= a && X <= b); if (!s) return null; const l = s[1] - s[0], e = Math.sin(U.clamp((X - s[0]) / l) * Math.PI), open = s[0] <= 0 || s[1] >= S.w ? Math.max(e, X < 60 || X > S.w - 60 ? 0.5 : 0) : e; return P.hz + f(X / S.w) * amp * (tall ? 6 : 15) * open * Math.min(1, l / 420); };
      parts.forEach(([a, b]) => { const e = Math.min(b, S.w * k * 1.001), n = Math.max(4, Math.ceil((e - a) / 9)), p = []; if (e <= a) return; for (let i = 0; i <= n; i++) { const X = a + (e - a) * i / n; p.push([X, y(X)]); } L.pen(1.5, 1, (x) => p.forEach(([X, Y], i) => x[i ? 'lineTo' : 'moveTo'](X, Y))); if (amp > 0.02) L.pen(0.7, 0.5, (x) => p.forEach(([X, Y], i) => x[i ? 'lineTo' : 'moveTo'](X, 2 * P.hz - Y))); L.pen(1.1, 1, (x) => { if (a > 0) { x.moveTo(a, P.hz - 4); x.lineTo(a, P.hz + 4); } if (b < S.w && e >= b) { x.moveTo(b, P.hz - 4); x.lineTo(b, P.hz + 4); } }); });
      /* the planets stand where the string is divided: octave, fifth, fourth, sixth, third... */
      const D = [1 / 9, 1 / 6, 1 / 5, 1 / 4, 1 / 3, 1 / 2, 3 / 5, 2 / 3, 3 / 4, 5 / 6, 8 / 9].map((v) => v * S.w); D.forEach((X, i) => { const Y = y(X); if (Y === null || X > S.w * k || Math.abs(X - P.x) < P.r + 14 || parts.some(([a, b]) => (a > 0 && X - a < 12 && X >= a) || (b < S.w && b - X < 12 && X <= b))) return; const r = [2.2, 3, 2.4, 3.6, 2.8, 5, 2.4, 4, 3, 2.6, 2.2][i] * (tall ? 0.7 : 1); L.wipe((x) => x.arc(X, Y, r + 3, 0, TAU)); L[i % 3 === 1 ? 'pen' : 'fill'](...(i % 3 === 1 ? [1.1, 1, (x) => dot(x, X, Y, r)] : [1, (x) => dot(x, X, Y, r)])); }); });
      /* the rim the disc turns in */
      L.put('rim', [k, P.r], (L) => { L.pen(1.1, k, (x) => dot(x, 0, 0, P.r + 7)); L.pen(0.8, k * 0.9, (x) => ticks(x, 0, 0, P.r + 7, tall ? 60 : 144, 12, tall ? 2 : 3.5, tall ? 4 : 8)); }, P.x, P.y, 1, m.spin);
    },
    pic(p, P, S, m) { return { c: [P.x, P.y], box: p.box, b: (S.tall ? 2.6 : 3.6) * close(S), grow: 0, far: P.r * 0.985, day: [...LINE.ink, 0.95], night: [...LINE.deep, 0.92], paper: [1, 1], thin: 0.12, soft: 0.02, k: p.k, turn: m.spin / TAU }; },
  },

  /* ---------- book: a table of the sky with paper discs that turn ---------- */
  book: {
    place: 'folio', fps: 12,
    /* x, y, r the window and the picture in it, R the big wheel; two small discs of their own hold the title and the three signs */
    plan(S) {
      const tall = S.tall, k = Math.min(S.vh / 900, S.w / 1440); if (!tall) return { x: S.w * 0.2722, y: S.oy + S.vh * 0.553, r: 296 * k, R: 548 * k, sheet: S.w / 2, flat: 0, t1: [126, S.oy, Math.max(236, 262 * k)], t2: [62, S.oy + S.vh, 122] };
      const e = one('#leaf'), q = e && e.getBoundingClientRect(), top = q && q.top > 100 ? q.top + S.oy - 6 : S.oy + S.vh * 0.5, h = top - S.oy - 92, r = Math.min(S.w * 0.345, h / 2 / 1.17); return { x: S.w * 0.55, y: S.oy + 92 + h / 2 + 4, r, R: r * 1.86, sheet: top, flat: 1, t1: [110, S.oy - 8, 166], t2: [0, 0, 0] };
    },
    u(P, S, m) { return { u: { WH: [P.x, P.y, P.R], TU: [m.turn, -m.turn * 1.7], WI: [P.r, P.sheet, P.flat], T1: P.t1, T2: P.t2 } }; },
    field: () => [LINE.ink, LINE.pale],
    lines(L, S, P, q, m) {
      const k = q.k, tall = S.tall, { x: X, y: Y, r } = P, o = r * 1.17, c = r + (o - r) * 0.60, n = Math.max(1, m.leaves || 6), discs = [P.t1, P.t2].filter((d) => d[2]);
      /* everything on the big page lies under the sheet with the words and under the two small discs */
      const under = (draw) => (L) => { L.clip(P.flat ? [0, 0, S.w, P.sheet] : [0, 0, P.sheet, S.h], ...discs.map((d) => [d[0], d[1], d[2] + 1, -1])); draw(L); };
      L.put('wheel', [k, P.r, P.sheet], under((L) => { L.pen(1, k, (x) => [r + 3, o - 3, r + (tall ? 6 : 12)].forEach((u) => dot(x, 0, 0, u))); L.pen(1.1, k, (x) => dot(x, 0, 0, P.R)); L.pen(0.8, k * 0.9, (x) => ticks(x, 0, 0, P.R + 5, 360, 10, 3.5, 9)); L.pen(0.7, k * 0.8, (x) => dot(x, 0, 0, P.R + 5)); }), X, Y, 1, m.turn);
      L.put('signs', [k, P.r, P.sheet, !!m.empty], under((L) => {
        L.pen(0.85, k, (x) => ticks(x, 0, 0, r + 3, tall ? 90 : 180, 5, tall ? 2 : 5, tall ? 3 : 9));
        L.pen(tall ? 0.8 : 1.15, k, (x) => { for (let i = 0; i < 24; i++) { const g = i / 24 * TAU + UP; sign(x, i % 4 ? i * 15 : i / 4 + 1, Math.cos(g) * c, Math.sin(g) * c, i % 4 ? (tall ? 6 : 12) : (tall ? 11 : 21), '', g - UP); } });
        /* a closed book: the window is shut like an iris. Its nine blades turn into one another, and every line in them runs to the middle, so that it darkens there */
        if (m.empty) { const n1 = tall ? 108 : 216, twist = 1.9, at = (g, c) => [Math.cos(g) * c, Math.sin(g) * c], blades = (every) => (x) => { for (let i = 0; i < n1; i++) if ((i % (n1 / 9) === 0) === every) { const g = i / n1 * TAU; x.moveTo(...at(g, r)); x.bezierCurveTo(...at(g + twist * 0.30, r * 0.92), ...at(g + twist * 0.86, r * 0.52), ...at(g + twist, r * 0.03)); } }; L.pen(tall ? 0.45 : 0.6, k, blades(false)); L.pen(tall ? 1.3 : 2, k, blades(true)); L.fill(k, (x) => dot(x, 0, 0, r * 0.034)); }
      }), X, Y, 1, -m.turn * 1.7);
      /* the rule that lies across the wheel, and on it the sun: which leaf this is, and how far it has been read */
      const g = tall ? -1.02 + (m.leaf + 0.94 * S.scrollK) / n * TAU * 0.74 : UP + (m.leaf + 0.94 * S.scrollK) / n * TAU, w = tall ? 1.6 : 2.6;
      L.put('rule', [k, P.r, P.sheet], under((L) => { L.wipe((x) => { x.bar(r + 1, 0, P.R, 0, 2 * w + 2); dot(x, c, 0, tall ? 8 : 13); }); L.pen(1, k, (x) => { [-w, w].forEach((v) => { x.moveTo(r + 3, v); x.lineTo(P.R - 4, v * 0.4); }); x.moveTo(P.R - 4, 0); x.lineTo(P.R + 12, 0); }); L.fill(k, (x) => dot(x, P.R + 14, 0, 2.4)); L.wipe((x) => dot(x, c, 0, tall ? 6 : 10)); }), X, Y, 1, g);
      L.put('discs', k, (L) => discs.forEach((d, i) => { L.pen(1.1, k, (x) => dot(x, d[0], d[1], d[2] - 3)); L.pen(0.7, k * 0.9, (x) => dot(x, d[0], d[1], d[2] - 13)); L.pen(0.8, k * 0.9, (x) => ticks(x, d[0], d[1], d[2] - 13, i ? 120 : 240, i ? 10 : 5, 3.5, 9)); }));
      const s = [X + Math.cos(g) * c, Y + Math.sin(g) * c], out = discs.some((d) => Math.hypot(s[0] - d[0], s[1] - d[1]) < d[2] + 8) || (P.flat ? s[1] > P.sheet - 8 : s[0] > P.sheet - 8); return out ? null : { X: s[0], Y: s[1], r: tall ? 4 : 6.5 };
    },
    noLeft: true, noRight: true,
    /* the whole figure is in the window, and the line goes on to the ring on every side */
    pic(p, P, S) { const { box, c } = wound.round(p, P.x, P.y, P.r), one = reads1(p); return { c, box, b: (S.tall ? 2.2 : 2.9) * close(S), grow: S.tall ? 0.0052 : 0.0040, far: Math.hypot(c[0] - P.x, c[1] - P.y) + P.r * 1.17, day: [...LINE.ink, 1], night: [...LINE.pale, 0.95], paper: [1, 0], thin: 0.085, soft: one ? 0.10 : 0.16, k: p.k, clip: [P.x, P.y, P.r - 1], round: 0.62, fade: 0 }; },
  },

  /* ---------- the gate: the glass lies down, and is an eye ---------- */
  gate: {
    place: 'oculus', fps: 8, noLeft: true, noRight: true,
    plan(S) {
      const e = one('#eye'), r = e && e.getBoundingClientRect(), ok = r && r.width > 20, tall = S.tall, W = ok ? r.width : Math.max(200, Math.min(S.w, S.vh) * 0.62), x = ok ? r.left + W / 2 : S.w / 2, y = ok ? r.top + r.height / 2 + S.oy : S.oy + S.vh * 0.46, w = Math.min(S.w / 2 - 14, W * (tall ? 0.68 : 0.62)), h = w * 0.5, g = V.find('.gate-line').map((q) => q.getBoundingClientRect().bottom).reduce((a, b) => Math.max(a, b), 0), top = Math.max(y + h + 70, g + S.oy + (tall ? 46 : 58));
      return { x, y, w, h, ok, land: landRect(S, S.w / 2, top, tall ? S.h * 1.05 : Math.max(S.w * 1.29, S.h * 1.9)) };
    },
    /* how far each lid is from the middle; the eye itself says which of its drawings is on show. For the desk they go on opening until its white is the page: always
       wider than high, or the two circles would no longer cover a tall page; and from shut as well, for whoever comes back while the desk is still open */
    lids(P, S, m) {
      const k = { open: [1, 0.9], wide: [1.22, 1.04], half: [0.30, 0.9], squint: [0.62, 0.58], closed: [0, 0.9], drawing: [0, 0.9] }[m.blink] || [1, 0.9], e = m.page || 0, go = (a, b) => a * Math.pow(b / a, e), w = go(P.w, Math.max(S.w, S.vh) * 1.6), hu = k[0] || e > 0 ? go(P.h * Math.max(k[0], 0.04), S.vh * 1.5) : 0, hl = go(P.h * k[1], S.vh * 1.5), R = (h) => (w * w + h * h) / 2 / h, a = (h, r) => (h > w ? Math.PI - Math.asin(w / r) : Math.asin(w / r)), Ru = hu ? R(hu) : 1, Rl = R(hl);
      return { shut: !hu, w, hu, hl, u: [P.x, P.y + Ru - hu, Ru, UP - a(hu || 1, Ru), UP + a(hu || 1, Ru)], l: [P.x, P.y - Rl + hl, Rl, -UP - a(hl, Rl), -UP + a(hl, Rl)] };
    },
    iris(P, m) { const t = String(m.gaze || 'centre'), d = [(/right/.test(t) ? 1 : /left/.test(t) ? -1 : 0), (/down/.test(t) ? 1 : /up/.test(t) ? -1 : 0)], q = d[0] && d[1] ? 0.76 : 1, r = P.h * 0.80 * (1 - (m.page || 0)); return { x: P.x + d[0] * q * P.w * 0.27, y: P.y + d[1] * q * P.h * 0.20, r, p: r * (t === 'narrow' ? 0.20 : t === 'dilated' ? 0.60 : 0.37), sky: (m.turns || 0) % 2 ? 0 : 1 }; },
    u(P, S, m) { const G = this.lids(P, S, m), I = this.iris(P, m); return { u: { LA: P.land, LU: [G.u[0], G.u[1], G.u[2], G.shut ? 0 : 1], LL: [G.l[0], G.l[1], G.l[2], 0], EC: [P.x, P.y], IR: [I.x, I.y, I.r, I.sky], RK: roundK(m.iris), PU: I.p, FT: S.tall ? 0.42 : 0 }, rounds: { B: m.iris } }; },
    /* over the land as over the land, and ink on the white of the eye */
    field(S, P, m, was) {
      if (m.page > 0.5) return [LINE.ink, LINE.pale]; const l = P.field || (P.field = landField(S, P.land, INK.land)), G = this.lids(P, S, m); if (G.shut || !l[0].data) return l;
      const f = P.eye || (P.eye = field(S)), p = new Uint32Array(f.data.buffer), q = new Uint32Array(l[0].data.buffer), ink = word(LINE.ink), under = [0, 0, 0];
      return [along(f, (x, y) => Math.min(G.u[2] - Math.sqrt((x - G.u[0]) ** 2 + (y - G.u[1]) ** 2), G.l[2] - Math.sqrt((x - G.l[0]) ** 2 + (y - G.l[1]) ** 2)), (f, i, k) => { for (let z = 0; z < 3; z++) under[z] = l[0].data[i * 4 + z]; set(f, i, under, LINE.ink, k); }, (f, i, j, on) => { if (on) p.fill(ink, i, j); else p.set(q.subarray(i, j), i); }), l[1]];
    },
    lines(L, S, P, q, m) {
      const k = q.k * (1 - (m.page || 0)), G = this.lids(P, S, m), I = this.iris(P, m), tall = S.tall, on = m.blink === 'drawing' ? U.clamp(m.seen / 1.7) : 1; if (k < 0.01) return null;
      L.put('room', [k, m.page, m.blink, on, m.gaze, m.turns, S.night, q.slow, P.x, P.y, P.w], (L) => { const arc = (c, w0, w1, e) => { const n = 80, p = []; for (let i = 0; i <= n * on; i++) { const g = c[3] + (c[4] - c[3]) * (e > 0 ? i / n : 1 - i / n); p.push([c[0] + Math.cos(g) * c[2], c[1] + Math.sin(g) * c[2]]); } if (p.length > 2) L.fill(k, (x) => x.band(p, (i) => w0 + w1 * Math.pow(Math.sin(i / n * Math.PI), 1.6))); };
      arc(G.l, 0.9, tall ? 1.0 : 1.5, -1); if (!G.shut) arc(G.u, 1.1, tall ? 1.8 : 2.9, 1);
      /* the lashes are the divisions of the glass; when it is shut they hang from the one line that is left */
      const rays = (c, st, l0, l1, a, o) => { const r = c[2] + o, h = (c[4] - c[3]) / 2, g0 = (c[3] + c[4]) / 2, s = st / r; L.pen(1, k * a, (x) => { for (let N = Math.floor(h / s * 0.96), i = -N; i <= N; i++) { if ((i + N) / (2 * N) > on) break; const g = g0 + i * s, l = i % 5 ? l0 : l1; x.moveTo(c[0] + Math.cos(g) * r, c[1] + Math.sin(g) * r); x.lineTo(c[0] + Math.cos(g) * (r + l), c[1] + Math.sin(g) * (r + l)); } }); };
      const st = tall ? 7.5 : 11.5; if (G.shut) rays(G.l, st, 5, tall ? 11 : 17, 0.95, 6); else { rays(G.u, st, 5, tall ? 11 : 17, 0.95, 7); rays(G.l, st, 3, 6, 0.8, 5); }
      /* the ring of the iris, as far as the lids let it be seen */
      if (!G.shut) {
        const lens = [[0, 0, S.w, S.h], [G.u[0], G.u[1], G.u[2], 1], [G.l[0], G.l[1], G.l[2], 1]]; L.clip(...lens); L.pen(1.1, k, (x) => { dot(x, I.x, I.y, I.r + 4); dot(x, I.x, I.y, I.p + 3); }); L.pen(0.8, k * 0.85, (x) => ticks(x, I.x, I.y, I.r + 4, 72, 6, 3, 7)); if (bare) L.fill(k, (x) => dot(x, I.x, I.y, I.p));
        /* by night it is the sky that looks out, every other time: orion, with his belt in the pupil */
        if (I.sky && S.night > 0.02) { const z = I.r / 11.8, at = (ra, dec) => (Math.abs(ra - 84) < 18 && Math.abs(dec + 1) < 14 ? [I.x - (ra - 84.05) * Math.cos(dec * SKY.G) * z, I.y - (dec + 1.2) * z] : null); L.clip(...lens, [I.x, I.y, I.r - 1, 1]); L.pen(0.8, 0.62 * k * S.night, (x) => figure(x, at, 400)); if (S.night > 0.5) L.fill(1, (x) => SKY.stars().forEach((s) => { const p = at(s[0], s[1]); if (p) starDot(x, p[0], p[1], s[2], tall ? 0.8 : 1.2); })); }
        L.clip();
      }
      /* the axis it lies on, with the hour and the age of the moon */
      const a = P.x - P.w - 16, b = P.x + P.w + 16, y = P.y; if (a > 30) { L.pen(0.9, k * 0.7, (x) => { const e = a * (1 - on); x.moveTo(e, y); x.lineTo(a, y); x.moveTo(S.w - e, y); x.lineTo(b, y); for (let i = 1; i < 40; i++) { const X = a - i * 16; if (X < 12) break; [X, S.w - X].forEach((u) => { x.moveTo(u, y); x.lineTo(u, y - (i % 5 ? 3.5 : 7)); }); } }); L.fill(k, (x) => { dot(x, a, y, 2); dot(x, b, y, 2); });
        if (!tall) L.pen(1.15, k * 0.95, (x) => { sign(x, q.clock.getHours() * 100 + q.clock.getMinutes(), a - 160, y - 34, 24, 'hour'); sign(x, Math.floor(SKY.moon(q.d).days) + 1, b + 160, y - 34, 24, 'moon'); }); }
      });
      if (G.shut) return null; const X = I.x - Math.cos(0.78) * I.p, Y = I.y - Math.sin(0.78) * I.p, top = G.u[1] - Math.sqrt(Math.max(0, G.u[2] ** 2 - (X - G.u[0]) ** 2)); return Y - 7 > top ? { X, Y, r: tall ? 4.6 : 6.4 } : null;
    },
  },
};
const reads1 = (p) => wound.reads(p).drawn;
let wound = null;   /* set by the world, for as long as it is on */
