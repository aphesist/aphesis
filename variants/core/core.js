/* variants: other worlds for aphes.ist.
   The site keeps one layout: the φ in the middle, seven doors turning round it, the eye and the ear in the corner, the
   passage opposite, and behind each door a screen with its own parts. A variant changes everything those are made of
   and nothing about where they are or what they do.

   This file is loaded after the design system's runtime and before the sections and the shell. It stands between them:
   the shell and the sections go on calling Aphesis.Fog, Aphesis.brush, Aphesis.icon, Aphesis.Simulacrum..., and what
   answers is the world on show. With no variant on (the site as it is, called `fog` here) every call goes straight to
   the runtime, so the default theme is untouched.

     brush, stipple   the hand: every mark the screens draw (controls, sigils, stages, rules) is redrawn by it
     icon             the seven doors
     Simulacrum       the plates: how a picture is shown
     Fog              the ground: handed to the world, which paints its own
     themeShift       the eye: what day and night are in that world

   A variant is one file (themes/<id>/), loaded when it is first asked for. It calls APHV.define(id, {...}); see
   README.md for the fields. */
(function () {
  'use strict';
  const A = window.Aphesis, ROOT = document.documentElement, D = document;
  const $ = (id) => D.getElementById(id);
  const MJ = A.MJ, clamp = A.clamp, lerp = A.lerp;
  const B = {};
  ['brush', 'stipple', 'icon', 'Fog', 'Simulacrum', 'themeShift', 'cursor', 'tooltip'].forEach((k) => { B[k] = A[k]; });
  const ICONS0 = A.ICONS;
  /* the canvases of a world are its own: they are never counted among a section's and given back with it */
  const getContext0 = HTMLCanvasElement.prototype.getContext;

  const Q = new URLSearchParams(location.search);
  const S = {
    /* w, h: the stage, which on an iPhone runs on under the browser's bars (oy above the screen); every place below is
       in the stage's own pixels, so a world never has to know */
    w: innerWidth, h: innerHeight, oy: 0, vh: innerHeight, dpr: 1, px: 1, ease: 1, t: 0, dt: 0, n: 0, center: { x: 0, y: 0, s: 100 },
    route: '', sec: '', secK: 0, seal: { x: 0, y: 0, s: 100 }, u: 0,
    doors: [], focus: -1, focusK: 0, ptr: { x: innerWidth / 2, y: innerHeight / 2, sx: innerWidth / 2, sy: innerHeight / 2, down: false, at: -1e9, seen: false },
    dark: false, night: 0, zones: [], phone: false, tall: false,
  };
  const V = window.APHV = {
    A, base: B, S, defs: {}, T: null, id: 'fog', world: null, shell: null,
    /* calm: every world can stand still (no drift and no flicker, and one place simply becomes the next), but the site always
       moves, whatever the system's motion setting: the owner's rule. A world asks here, never the browser, so this is the
       one line that would change it; ?calm shows it */
    list: window.APH_VARIANTS || [], q: Q, hold: Q.has('hold'), calm: Q.has('calm'), getContext0,
  };
  document.documentElement.classList.toggle('v-calm', V.calm);

  /* ---------- small tools every world uses ---------- */
  const U = V.u = {
    MJ, clamp, lerp, rng: A.rng,
    smooth(a, b, x) { const t = clamp((x - a) / (b - a)); return t * t * (3 - 2 * t); },
    hash(x, y) { const s = Math.sin(x * 127.1 + y * 311.7) * 43758.5453; return s - Math.floor(s); },
    noise(x, y) {
      const xi = Math.floor(x), yi = Math.floor(y), xf = x - xi, yf = y - yi, u = xf * xf * (3 - 2 * xf), v = yf * yf * (3 - 2 * yf);
      const a = U.hash(xi, yi), b = U.hash(xi + 1, yi), c = U.hash(xi, yi + 1), d = U.hash(xi + 1, yi + 1);
      return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
    },
    fbm(x, y, o) { let s = 0, a = 0.5; for (let i = 0; i < (o || 4); i++) { s += a * U.noise(x, y); const nx = 1.6 * x + 1.2 * y; y = -1.2 * x + 1.6 * y; x = nx; a *= 0.5; } return s; },
    canvas(w, h) { const c = D.createElement('canvas'); c.width = Math.max(1, Math.round(w)); c.height = Math.max(1, Math.round(h)); return c; },
    ctx(c, o) { return getContext0.call(c, '2d', o); },
    image(src) { return new Promise((ok, no) => { const im = new Image(); im.onload = () => ok(im); im.onerror = () => no(new Error('image')); im.src = src; }); },
    /* a value that travels to its target in minimum-jerk segments: nothing in a world ever jumps */
    mover(v, ms) { let from = v, to = v, t = 1, cur = v; return { get v() { return cur; }, set(x) { from = to = cur = x; t = 1; }, at(target, dt, m) { if (V.hold) return (from = to = cur = target); if (Math.abs(target - to) > 1e-4) { from = cur; to = target; t = 0; } t = Math.min(1, t + dt * 1000 / (m || ms)); cur = from + (to - from) * MJ(t); return cur; } }; },
    /* held frames: true when it is time for the next drawing at `fps` */
    held(fps) { let next = 0; return (now) => { if (now < next) return false; next = Math.max(next + 1000 / fps, now - 20); return true; }; },
    svg(vb, body, extra) { return '<svg viewBox="' + vb + '" aria-hidden="true" focusable="false" style="overflow:visible"' + (extra || '') + '>' + body + '</svg>'; },
    rgb(s) { const m = /^#(..)(..)(..)$/.exec(s); return m ? [1, 2, 3].map((i) => parseInt(m[i], 16) / 255) : [0, 0, 0]; },
    mix(a, b, t) { return a.map((v, i) => v + (b[i] - v) * t); },
    css(c, a) { return 'rgba(' + c.map((v) => Math.round(clamp(v) * 255)).join(',') + ',' + (a === undefined ? 1 : a) + ')'; },
  };

  /* ---------- the stage: a world's layers, in the shell's own order ---------- */
  const mk = (tag, id, before) => { const e = D.createElement(tag); e.id = id; e.setAttribute('aria-hidden', 'true'); before.parentNode.insertBefore(e, before); return e; };
  const seal = $('aph-seal'), ringEl = $('aph-ring');
  V.stage = mk('div', 'v-stage', $('aph-ray'));        /* the ground, in place of the fog */
  V.line = mk('canvas', 'v-line', $('aph-ray'));        /* what joins the doors */
  V.front = mk('div', 'v-front', ringEl);               /* what stands in front of the φ */
  V.curtain = mk('canvas', 'v-curtain', seal);          /* the world that is leaving */
  V.lineCtx = U.ctx(V.line);

  /* ---------- the runtime, answered by the world on show ---------- */
  A.brush = function (pts, w, seed, taper, amp) { const T = V.T; return T && T.brush ? T.brush(pts, w, seed, taper, amp) : B.brush(pts, w, seed, taper, amp); };
  A.stipple = function (test, seed, count, size, box) { const T = V.T; return T && T.stipple ? T.stipple(test, seed, count, size, box) : B.stipple(test, seed, count, size, box); };
  const eyeIcon = (st) => {
    if (!st) return '<path d="' + A.brush(A.arc(12, 15.5, 9, -160, -20, 40, 7), 1.7, 31) + A.brush(A.arc(12, 8.5, 9, 20, 160, 40, 7), 1.7, 33) + '" fill="currentColor"/><path d="' + A.stipple(A.inC(12, 12, 3.1), 36, 260, 0.95) + '" fill="currentColor"/>';
    let d = A.brush(A.arc(12, 8, 9, 25, 155, 40, 6), 1.8, 37);
    [-0.55, 0, 0.55].forEach((k, i) => { const x = 12 + k * 9.5; d += A.brush(A.line(x, 14.2 - Math.abs(k) * 1.2, x + k * 1.8, 17.2 - Math.abs(k), 10), 1.2, 41 + i, 0.35, 0.05); });
    return '<path d="' + d + '" fill="currentColor"/>';
  };
  A.icon = function (name, st, still) {
    const T = V.T; if (!T) return B.icon(name, st, still);
    const ic = T.icons && T.icons[name];
    if (ic) return typeof ic === 'function' ? ic(st || 0) : ic;
    if (name === 'eye') return U.svg('0 0 24 24', T.eyeIcon ? T.eyeIcon(st) : eyeIcon(st));
    return B.icon(name, st, still);
  };
  A.ICONS = Object.create(ICONS0, { threshold: { get() { return (st) => (V.T && V.T.door ? V.T.door(st || 0) : ICONS0.threshold(st)); } } });
  A.Simulacrum = Object.assign(function (cv, o) { return V.takes(cv) ? V.taken(cv, o || {}) : V.T && V.T.plate ? V.plate(cv, o || {}, V.T.plate) : B.Simulacrum(cv, o); }, B.Simulacrum);
  let fog0 = null;
  A.Fog = function (cv, o) {
    const f = B.Fog(cv, o); if (!fog0) fog0 = f;
    if (V.T) f.stop();
    return {
      zones(z) { S.zones = z; if (!V.T) f.zones(z); }, set(k) { f.set(k); }, stop: f.stop, start() { if (!V.T) f.start(); }, destroy: f.destroy,
    };
  };
  let shifting = false;
  A.themeShift = function (apply, o) {
    if (!V.T) return B.themeShift(apply, o);
    if (shifting || V.moving) return false;
    shifting = true; o = o || {};
    const done = () => { shifting = false; if (o.done) o.done(); };
    ROOT.classList.add('v-turning');
    apply(); S.dark = isDark();
    if (A.Sound) try { A.Sound.event('shift'); } catch (_) { /* silent */ }
    if (V.world && V.world.eye) V.world.eye(S.dark, o.origin);
    setTimeout(() => { ROOT.classList.remove('v-turning'); done(); }, V.T.nightMs || 2200);
    return true;
  };
  const sysDark = matchMedia('(prefers-color-scheme: dark)');
  const isDark = () => (ROOT.dataset.theme ? ROOT.dataset.theme === 'dark' : sysDark.matches);
  V.isDark = isDark;

  /* ---------- the eye, the ear and the hand, drawn by the hand of the world ---------- */
  /* the hand: the third sense in the corner. The eye is what the site looks like by day and by night, the ear is what
     it sounds like, the hand is what it is made of. */
  const HAND = [[[[7.4, 21.2], [6.1, 17.6], [3.6, 14.2], [3.1, 12.6], [4.4, 12.1], [6.7, 14.2]], 1.35], [[[6.7, 14.2], [6.3, 9.5], [6.0, 5.6], [6.9, 4.7], [7.8, 5.5], [8.8, 10.8]], 1.25],
    [[[8.8, 10.8], [9.2, 6.4], [9.5, 3.2], [10.5, 2.3], [11.4, 3.2], [11.7, 10.4]], 1.3], [[[11.7, 10.4], [12.7, 6.2], [13.4, 3.7], [14.5, 3.1], [15.2, 4.1], [14.4, 11.0]], 1.25],
    [[[14.4, 11.0], [16.2, 8.2], [17.4, 6.7], [18.5, 6.7], [18.7, 7.8], [16.9, 12.6], [16.6, 16.2], [15.4, 21.2]], 1.35]];
  function spline(p, n) {
    const o = []; for (let i = 0; i < p.length - 1; i++) { const a = p[Math.max(0, i - 1)], b = p[i], c = p[i + 1], d = p[Math.min(p.length - 1, i + 2)];
      for (let k = 0; k < n; k++) { const t = k / n, t2 = t * t, t3 = t2 * t; o.push([0, 1].map((j) => 0.5 * (2 * b[j] + (c[j] - a[j]) * t + (2 * a[j] - 5 * b[j] + 4 * c[j] - d[j]) * t2 + (3 * b[j] - a[j] - 3 * c[j] + d[j]) * t3))); } }
    o.push(p[p.length - 1]); return o;
  }
  U.spline = spline;
  function handSvg() {
    const st = HAND.map(([p, w], i) => A.brush(spline(p, 9), w, 601 + i * 2, 0.16, 0.07)).join('');
    const palm = (x, y) => { const u = (x - 11.4) / 3.4, v = (y - 16) / 3.7; return u * u + v * v < 1; };
    return U.svg('0 0 24 24', (V.T && V.T.handIcon) ? V.T.handIcon() : '<path d="' + st + '"/><path class="palm" d="' + A.stipple(palm, 611, 420, 0.8) + '"/>');
  }
  let EAR0 = null;
  function drawSenses() {
    const T = V.T, eye = [$('aph-iopen'), $('aph-iris'), $('aph-iclosed')];
    const e0 = (T && T.senses && T.senses.eye) || null;
    const open = A.brush(A.arc(12, 15.5, 9, -160, -20, 40, 7), 1.7, 31) + A.brush(A.arc(12, 8.5, 9, 20, 160, 40, 7), 1.7, 33);
    let shut = A.brush(A.arc(12, 8, 9, 25, 155, 40, 6), 1.8, 37);
    [-0.55, 0, 0.55].forEach((k, i) => { const x = 12 + k * 9.5; shut += A.brush(A.line(x, 14.2 + Math.abs(k) * -1.2, x + k * 1.8, 17.2 + Math.abs(k) * -1, 10), 1.2, 41 + i, 0.35, 0.05); });
    if (eye[0]) { eye[0].setAttribute('d', e0 ? e0[0] : open); eye[1].setAttribute('d', e0 ? e0[1] : A.stipple(A.inC(12, 12, 3.1), 36, 260, 0.95)); eye[2].setAttribute('d', e0 ? e0[2] : shut); }
    /* the ear keeps the runtime's drawing (its waves follow the sound's level); a world can bring its own */
    const ear = $('aph-ear'), svg = ear && ear.querySelector('svg');
    if (svg) {
      if (EAR0 === null) EAR0 = svg.innerHTML;
      const own = T && T.senses && T.senses.ear;
      const want = own ? (typeof own === 'function' ? own() : own) : EAR0;
      if (svg.__v !== want) { svg.innerHTML = want; svg.__v = want; }
    }
    const h = $('v-hand'); if (h) h.innerHTML = handSvg();
  }

  /* ---------- the φ's material ---------- */
  /* the shell goes on drawing the φ into #aph-ink (its path, stroke by stroke, and its closing into Φ). A world's skin
     is markup laid under and over that path, made of <use href="#aph-ink"/>, so every layer follows it by itself. */
  const inkG = $('aph-ink').parentNode, sealSvg = inkG.parentNode;
  const NS = 'http://www.w3.org/2000/svg';
  const under = D.createElementNS(NS, 'g'), over = D.createElementNS(NS, 'g'), defs = D.createElementNS(NS, 'defs');
  under.setAttribute('class', 'v-under'); over.setAttribute('class', 'v-over');
  sealSvg.insertBefore(defs, inkG); sealSvg.insertBefore(under, inkG); sealSvg.appendChild(over);
  function skin() {
    const k = (V.T && V.T.seal) || {};
    defs.innerHTML = k.defs || ''; under.innerHTML = k.under || ''; over.innerHTML = k.over || '';
  }
  V.sealSvg = sealSvg;

  /* ---------- the φ as geometry: its outline, and the windows it holds ---------- */
  /* the seal's drawing units are 1090 wide from (-45, -90), the box the shell calls s */
  const PH = V.phi = { vb: [-45, -90, 1090], open: '', shut: '' };
  PH.path = () => $('aph-ink').getAttribute('d') || '';
  /* the φ as it stands (or the given path), white on nothing, in a canvas of `n` pixels a side */
  PH.mask = function (n, d, pad) {
    pad = pad || 0; const c = U.canvas(n, n), x = U.ctx(c, { willReadFrequently: true }), k = (n - 2 * pad) / 1090;
    x.setTransform(k, 0, 0, k, pad + 45 * k, pad + 90 * k); x.fillStyle = '#fff'; x.fill(new Path2D(d || PH.path()));
    return c;
  };
  /* the two counters: what is enclosed by the φ once the gap at the head of its left loop is bridged. Found once from
     the open φ (flooding from outside), then traced into paths in the seal's units. */
  let holes = null;
  PH.holes = function () {
    if (holes) return holes;
    const n = 218, k = n / 1090, d = PH.open || PH.path(), c = PH.mask(n, d), x = U.ctx(c);
    x.setTransform(k, 0, 0, k, 45 * k, 90 * k); x.strokeStyle = '#fff'; x.lineWidth = 9; x.beginPath();
    const g = PH.gap || [[436, 60], [522, 84]]; x.moveTo(g[0][0], g[0][1]); x.lineTo(g[1][0], g[1][1]); x.stroke();
    const px = x.getImageData(0, 0, n, n).data, out = new Uint8Array(n * n), st = [0]; out[0] = 1;
    while (st.length) { const i = st.pop(), X = i % n, Y = (i / n) | 0; [[1, 0], [-1, 0], [0, 1], [0, -1]].forEach(([a, b]) => { const xx = X + a, yy = Y + b; if (xx < 0 || yy < 0 || xx >= n || yy >= n) return; const j = yy * n + xx; if (!out[j] && px[j * 4 + 3] < 128) { out[j] = 1; st.push(j); } }); }
    const inside = new Uint8Array(n * n); for (let i = 0; i < n * n; i++) inside[i] = !out[i] && px[i * 4 + 3] < 128 ? 1 : 0;
    /* the outline of each enclosed area, walked along the cells' edges and softened */
    const at = (X, Y) => (X >= 0 && Y >= 0 && X < n && Y < n ? inside[Y * n + X] : 0), seen = new Set(), polys = [];
    for (let Y = 0; Y < n; Y++) for (let X = 0; X < n; X++) {
      if (!at(X, Y) || at(X, Y - 1) || seen.has(X + ',' + Y)) continue;
      let px0 = X, py0 = Y, dir = 0; const p = []; let guard = 0;
      do {
        if (dir === 0) seen.add(px0 + ',' + py0);
        p.push([px0, py0]);
        if (dir === 0) px0++; else if (dir === 1) py0++; else if (dir === 2) px0--; else py0--;
        const L = [[px0, py0 - 1], [px0, py0], [px0 - 1, py0], [px0 - 1, py0 - 1]][dir], R = [[px0, py0], [px0 - 1, py0], [px0 - 1, py0 - 1], [px0, py0 - 1]][dir];
        if (at(L[0], L[1])) dir = (dir + 3) % 4; else if (!at(R[0], R[1])) dir = (dir + 1) % 4;
      } while ((px0 !== X || py0 !== Y) && guard++ < 9000);
      if (p.length > 60) polys.push(p);
    }
    holes = polys.map((p) => {
      let q = p; for (let r = 0; r < 5; r++) q = q.map((v, i) => { const a = q[(i + q.length - 1) % q.length], b = q[(i + 1) % q.length]; return [(a[0] + v[0] * 2 + b[0]) / 4, (a[1] + v[1] * 2 + b[1]) / 4]; });
      return q.filter((_, i) => i % 3 === 0).map((v) => [v[0] / k - 45, v[1] / k - 90]);
    }).sort((a, b) => a[0][0] - b[0][0]);
    holes.d = holes.map((p) => 'M' + p.map((v) => v[0].toFixed(1) + ' ' + v[1].toFixed(1)).join('L') + 'Z').join('');
    return holes;
  };
  /* canvas transform that puts the seal's units where the seal's box is */
  PH.place = function (x, box, dpr) { const k = box.s / 1090 * dpr; x.setTransform(k, 0, 0, k, (box.x + 45 * box.s / 1090) * dpr, (box.y + 90 * box.s / 1090) * dpr); };

  /* ---------- putting a world on ---------- */
  let sheet = null, builtFor = null;
  function dress() {
    const T = V.T;
    ROOT.dataset.variant = V.id;
    if (sheet) { sheet.remove(); sheet = null; }
    if (T && T.css) { sheet = D.createElement('style'); sheet.dataset.variantCss = V.id; sheet.textContent = T.css; D.head.appendChild(sheet); }
    skin(); drawSenses();
    if (V.shell) V.shell.links.forEach((a, i) => {
      const ic = a.querySelector('.ico'); if (ic) ic.innerHTML = A.icon(a.dataset.icon);
      if (T && T.dressDoor) T.dressDoor(a, a.dataset.icon, i);
    });
    if (V.shell) V.shell.measure();
    if (A.themeColor) A.themeColor();
  }
  function raise() {
    const T = V.T;
    if (!T) { if (fog0) fog0.start(); return; }
    if (fog0) fog0.stop();
    const box = D.createElement('div'); box.className = 'v-world'; box.dataset.v = V.id; V.stage.appendChild(box);
    S.night = isDark() ? 1 : 0; night.set(S.night);
    try { V.world = T.world ? T.world(V, box) : null; } catch (err) { console.error(err); V.world = null; }
    if (V.world) { V.world.box = box; if (V.world.resize) V.world.resize(S); }
    builtFor = V.id;
  }
  function fell(w, box) { try { if (w && w.destroy) w.destroy(); } catch (err) { console.error(err); } if (box) box.remove(); V.front.replaceChildren(); clearLine(); }
  function clearLine() { V.lineCtx.setTransform(1, 0, 0, 1, 0, 0); V.lineCtx.clearRect(0, 0, V.line.width, V.line.height); }
  function set(id) { V.T = V.defs[id] || null; V.id = V.T ? id : 'fog'; }

  /* a world whose context was taken by the browser and given back is raised again */
  V.restart = function () { if (!V.world) return; const w = V.world; fell(w, w.box); V.world = null; raise(); };

  /* ---------- the shell hands itself over (build.py puts the call at its end) ---------- */
  const night = U.mover(0, 2200), secM = U.mover(0, 1800), focM = U.mover(0, 480);
  V.attach = function (shell) {
    V.shell = shell;
    PH.open = shell.phi(0); PH.shut = shell.phi(1);
    S.doors = shell.links.map((a) => ({ id: a.dataset.icon, a, x: 0, y: 0, on: false, name: (a.querySelector('.nm') || a).getAttribute('aria-label') || a.dataset.icon }));
    hand(); size(); pace.from = performance.now() + 4000;
    /* raising a world keeps the page busy, and an answer that comes meanwhile is heard too late: a page that opens in a
       section reads the owner's words first, and wears only the colours of its world until then */
    if (V.T && location.hash.length > 1) { const id = V.id; dress(); if (fog0) fog0.stop(); shell.texts(() => { if (!V.world && !V.moving && V.id === id) raise(); }); }
    else if (V.T) { dress(); raise(); }
    ROOT.classList.add('v-on');
  };

  function size() {
    const cs = getComputedStyle(ROOT), run = parseFloat(cs.getPropertyValue('--run')) || 0, runb = parseFloat(cs.getPropertyValue('--runb')) || 0;
    S.w = innerWidth; S.vh = innerHeight; S.oy = run; S.h = innerHeight + run + runb; S.px = Math.min(2, window.devicePixelRatio || 1); S.dpr = Math.max(Math.min(S.px, 0.6), S.px * S.ease);
    where();
    S.phone = matchMedia('(max-width: 600px), (pointer: coarse) and (max-height: 600px)').matches; S.tall = S.vh > S.w * 1.15;
    for (const c of [V.line, V.curtain]) { const w = Math.round(S.w * S.px), h = Math.round(S.h * S.px); if (c === V.curtain && !V.moving) continue; if (c.width !== w || c.height !== h) { c.width = w; c.height = h; } }
    if (V.world && V.world.resize) V.world.resize(S);
  }
  const down = (b) => ({ x: b.x, y: b.y + S.oy, s: b.s });
  function where() { if (V.shell) { S.center = down(V.shell.centerBox()); S.corner = down(V.shell.cornerBox()); } }
  addEventListener('resize', size);
  addEventListener('pointermove', (e) => { const p = S.ptr; p.x = e.clientX; p.y = e.clientY + S.oy; p.at = performance.now(); p.seen = true; }, { passive: true });
  addEventListener('pointerdown', (e) => { const p = S.ptr; p.down = true; p.x = e.clientX; p.y = e.clientY + S.oy; p.seen = true; if (V.world && V.world.press) V.world.press(e, S); }, { passive: true });
  addEventListener('pointerup', () => { S.ptr.down = false; }, { passive: true });
  addEventListener('pointercancel', () => { S.ptr.down = false; }, { passive: true });

  /* a machine that cannot keep up gets fewer pixels, not fewer frames: when the screen's frames come late for two spells
     in a row, the world is drawn at less than the screen's own density (S.dpr below S.px), in three steps. It stays there
     until another world is put on. Off in the pictures taken for checking (?hold, ?scale) */
  const pace = { at: 0, n: 0, sum: 0, bad: 0, from: 0 };
  function keepUp(now) {
    const d = now - pace.at; pace.at = now; if (!V.world || V.moving || D.hidden || V.hold || Q.has('scale') || d > 400 || d <= 0) { pace.n = pace.sum = 0; return; }
    if (now < pace.from) return; pace.n++; pace.sum += d; if (pace.sum < 1500) return;
    pace.bad = pace.sum / pace.n > 34 ? pace.bad + 1 : 0; pace.n = pace.sum = 0;
    if (pace.bad > 1 && S.ease > 0.5) { S.ease = S.ease > 0.9 ? 0.78 : S.ease > 0.7 ? 0.6 : 0.46; pace.bad = 0; pace.from = now + 1200; size(); }
  }

  /* once a frame, after the shell has placed the doors */
  V.frame = function (now, dt) {
    const sh = V.shell; if (!sh) return; keepUp(now); dt = clamp(dt, 0, 0.25);   /* a first frame may carry a time before the last */
    S.dt = dt; S.t += dt; S.n++; S.now = now;
    S.route = sh.route || ''; S.sec = S.route || S.sec; S.u = sh.u; S.seal = down(sh.sealBox); S.spin = sh.spin;
    S.secK = secM.at(S.route ? 1 : 0, dt); if (!S.route && S.secK < 1e-3) S.sec = '';
    S.dark = isDark(); S.night = night.at(S.dark ? 1 : 0, dt, V.T && V.T.nightMs);
    const p = S.ptr, k = Math.min(1, dt * 4); p.sx += (p.x - p.sx) * k; p.sy += (p.y - p.sy) * k;
    let f = -1; const vis = ringEl.classList.contains('visible');
    S.doors.forEach((d, i) => { d.x = d.a._x || 0; d.y = (d.a._y || 0) + S.oy; d.on = vis && d.a.classList.contains('on'); if (d.on) f = i; });
    if (f >= 0) S.focus = f; S.focusK = focM.at(f >= 0 ? 1 : 0, dt); if (f < 0 && S.focusK < 1e-3) S.focus = -1;
    S.ring = vis;
    /* how far down the section has been read: pixels, and 0..1 */
    const q = S.route && SCROLL[D.documentElement.dataset.sec] ? host$(SCROLL[D.documentElement.dataset.sec]).find((e) => e.scrollHeight > e.clientHeight + 4) : null;
    S.scroll = q ? q.scrollTop : 0; S.scrollK = q ? q.scrollTop / Math.max(1, q.scrollHeight - q.clientHeight) : 0;
    /* the pictures the world makes itself (plate.js), and the chamber they belong to */
    S.chamber = S.route === 'descent' ? D.documentElement.dataset.chamber || '' : ''; const cr = S.chamber && host$('.chamber-root')[0]; S.gesture = cr ? +(cr.dataset.shown || cr.dataset.progress || 0) || 0 : 0;
    for (const q of V.pictures.slice()) q.step(dt);
    if (V.T && V.world && V.world.frame) V.world.frame(S, dt, now);
    for (const q of V.pictures.slice()) q.drawn(); if (V.pictures.some((q) => q.gone)) V.pictures = V.pictures.filter((q) => !q.gone);
    if (V.moving) V.moving(now, dt);
    if (V.turnHand) V.turnHand(S, dt);
  };

  /* ---------- where the words are ---------- */
  /* the blocks of text of the section on show, as rectangles in stage pixels (padding left out), measured a few times a
     second: a world that draws behind them leaves them their place. `k` says what a block is. */
  const WORDS = {
    book: [['#head', 'title'], ['#entry:not([hidden])', 'text'], ['#index:not([hidden])', 'text'], ['#foot', 'foot'], ['#caption.on', 'note'], ['#closed', 'text']],
    archive: [['.view:not(.leaving) .col', 'column']], wall: [['#wallHead', 'title'], ['#composer', 'form'], ['#hush.on', 'hush']], forum: [['#scroller:not(.away) #forum', 'column'], ['#vbar.on', 'note']],
    music: [['.m-head', 'title'], ['.m-bar', 'text'], ['.m-crumbs', 'text'], ['.m-here', 'text'], ['.m-cols', 'text'], ['.m-list', 'text'], ['.m-deck', 'deck'], ['.m-away', 'text']], experimental: [['#caption.on', 'note']], gate: [['#eye', 'eye'], ['.gate-line:not([hidden])', 'line'], ['#deskIn', 'column']],
  };
  const SCROLL = { book: '#leaf', archive: '#scroller', forum: '#scroller', music: '.m-pane,.music' };
  let wordsAt = -1e9, words = [], wordsOf = '';
  /* the letters of a block and not the block, which may be as wide as the page */
  const letters = (el) => { const g = D.createRange(), q = [...el.children].map((c) => { g.selectNodeContents(c); return g.getBoundingClientRect(); }).filter((r) => r.width > 1); if (!q.length) return el.getBoundingClientRect(); const left = Math.min(...q.map((r) => r.left)), top = Math.min(...q.map((r) => r.top)), right = Math.max(...q.map((r) => r.right)), bottom = Math.max(...q.map((r) => r.bottom)); return { left, top, right, bottom, width: right - left, height: bottom - top }; };
  V.words = function () {
    const n = S.now || 0, name = D.documentElement.dataset.sec || '';
    if (n - wordsAt < 180 && name === wordsOf) return words; wordsAt = n; wordsOf = name; words = [];
    (WORDS[name] || []).forEach(([sel, k]) => host$(sel).forEach((el) => {
      const r = k === 'hush' ? letters(el) : el.getBoundingClientRect(); if (r.width < 2 || r.height < 2) return; const c = getComputedStyle(el), p = ['Left', 'Top', 'Right', 'Bottom'].map((s) => parseFloat(c['padding' + s]) || 0);
      let y0 = r.top + p[1], y1 = r.bottom - p[3]; const c2 = el.classList.contains('m-list') && el.closest('.m-pane').getBoundingClientRect(); if (c2) { y0 = Math.max(y0, c2.top); y1 = Math.min(y1, c2.bottom); if (y1 < y0 + 2) return; }
      words.push({ k, el, left: r.left + p[0], top: y0 + S.oy, width: r.width - p[0] - p[2], height: y1 - y0 });
    }));
    return words;
  };
  /* the shell's own marks, as rectangles: the three senses, the passage, and the φ once it stands in the corner */
  let marksAt = -1e9, marks = [];
  V.marks = function () {
    const n = S.now || 0; if (n - marksAt > 240) { marksAt = n; marks = [['aph-controls', 'senses'], ['aph-passage', 'passage'], ['aph-np', 'player']].map(([id, name]) => { const el = $(id), r = el && el.getBoundingClientRect(); return r && r.width > 2 && r.height > 2 && getComputedStyle(el).visibility !== 'hidden' ? { name, left: r.left, top: r.top + S.oy, width: r.width, height: r.height, k: 1 } : null; }).filter(Boolean); }
    const c = S.corner, dr = S.focus >= 0 && S.focusK > 0.02 ? S.doors[S.focus].a.querySelector('.tx') : null, dq = dr && dr.getBoundingClientRect();
    return marks.concat(dq && dq.width > 2 ? [{ name: 'door', left: dq.left, top: dq.top + S.oy, width: dq.width, height: dq.height, k: S.focusK }] : [], S.u > 0.02 ? [{ name: 'seal', left: c.x + c.s * 0.16, top: c.y + c.s * 0.1, width: c.s * 0.68, height: c.s * 0.8, k: S.secK }] : []);
  };
  const host$ = (sel) => (V.shell ? [...V.shell.host.querySelectorAll(sel)] : []);
  V.find = host$;
  /* the gate: what the site's own eye is doing, for a world that draws that eye in its own way. The site's drawing is hidden
     by the world's css and goes on underneath; where it is, how far it is open, where it looks and what is being written
     under it are read off the page here */
  V.gate = (() => {
    const WAY = { left: [-1, 0], right: [1, 0], up: [0, -1], down: [0, 1], 'up-left': [-0.75, -0.75], 'up-right': [0.75, -0.75], 'down-left': [-0.75, 0.75], 'down-right': [0.75, 0.75] }; let last = null, since = 0;
    const HOW = { open: [1, 1], drawing: [1, 1], half: [0.34, 0.94], squint: [0.52, 0.4], wide: [1.24, 1.2], closed: [0, 0] };
    const eye = () => host$('#eye')[0], line = () => host$('.gate-line:not([hidden])')[0], shown = (e) => !!e && e.offsetWidth > 0;
    return {
      /* the middle of it, half the width an eye has there (it is larger than the site's), and the size it is all drawn at */
      at() {
        const w = S.w, h = S.h, e = eye(), r = e && e.getBoundingClientRect(), e0 = Math.min(U.clamp(Math.min(w, h) * 0.62, 200, 860), w - 40);
        if (r && r.width > 40) last = { cx: r.left + r.width / 2, cy: r.top + S.oy + r.height / 2, ew: r.width, w, h };
        const p = last && last.w === w && last.h === h ? last : { cx: w / 2, cy: (h - e0 * 14 / 24 - 76) / 2 + e0 * 7 / 24, ew: e0 }, a = Math.min(w / 2 - 12, p.ew * 0.71); return { cx: p.cx, cy: p.cy, a, u: a / 396 };
      },
      /* the rectangle of the line one writes on; which of the steps it is; how many letters stand on it */
      line() { const l = line(), r = l && l.getBoundingClientRect(); return r && r.width > 20 ? { left: r.left, right: r.right, top: r.top + S.oy, bottom: r.bottom + S.oy } : null; },
      step: () => (shown(host$('#deskIn')[0]) ? 'desk' : D.documentElement.dataset.gate === 'opening' ? 'opening' : (host$('#two')[0] || { hidden: true }).hidden ? 'one' : 'two'),
      letters() { const m = host$('#one .marks')[0]; return m ? m.childElementCount : 0; },
      wrong: () => (line() || { dataset: {} }).dataset.tremble === '1',
      there: () => shown(eye()), blink: () => (eye() || { dataset: {} }).dataset.blink || 'drawing', wide: () => (eye() || { dataset: {} }).dataset.gaze || '',
      /* how far its lids are drawn back, the upper and the lower: 0 shut, 1 open. It is shut when one comes to it, and opens */
      lids() { if (!V.gate.there()) since = 0; else if (!since) since = S.t + 1e-3; return V.hold ? HOW.open : V.gate.step() === 'opening' ? HOW.wide : S.t - since < 0.7 ? HOW.closed : HOW[V.gate.blink()] || HOW.open; },
      /* where it looks, -1..1 to the right and down: the site's own glances, and the pointer */
      gaze() { const q = WAY[(eye() || { dataset: {} }).dataset.gaze] || [0, 0], p = V.gate.at(), on = S.ptr.seen && !S.phone; return [q[0], q[1], on ? U.clamp((S.ptr.x - p.cx) / (S.w * 0.5), -1, 1) : 0, on ? U.clamp((S.ptr.y - p.cy) / (S.h * 0.5), -1, 1) : 0]; },
    };
  })();

  /* ---------- from one world to the next ---------- */
  /* what is on show is copied into one still picture; the next world is raised behind it; and the still is eaten away
     from inside the φ: the φ's two counters are windows onto the next world, and they open until nothing is left of the
     last one. The next world decides how the edge is eaten (arrive), the φ itself never leaves. */
  const loading = {};
  /* asked for with a mark of what is in it (build.py): a browser keeps a script for hours, and must not wear an old world on a new page */
  V.script = (id) => { const v = V.list.find((q) => q.id === id); return (window.APH_VBASE || 'v/') + id + '.js' + (v && v.at ? '?' + v.at : ''); };
  V.load = function (id) {
    if (id === 'fog' || V.defs[id]) return Promise.resolve();
    if (loading[id]) return loading[id];
    return (loading[id] = new Promise((ok, no) => { const s = D.createElement('script'); s.src = V.script(id); s.onload = () => ok(); s.onerror = () => { delete loading[id]; no(new Error('variant ' + id)); }; D.head.appendChild(s); }));
  };
  function still() {
    const c = V.curtain, w = Math.round(S.w * S.px), h = Math.round(S.h * S.px); c.width = w; c.height = h;
    const x = U.ctx(c); x.imageSmoothingEnabled = false;
    x.fillStyle = getComputedStyle(D.body).backgroundColor; x.fillRect(0, 0, w, h);
    try {
      if (!V.T) x.drawImage($('aph-fog'), 0, 0, w, h);
      else if (V.world && V.world.still) V.world.still(x, w, h, S);
      if (V.T) x.drawImage(V.line, 0, 0, w, h);
    } catch (err) { console.error(err); }
    return x;
  }
  V.go = function (id, o) {
    o = o || {};
    if (id === V.id || V.moving || !(id === 'fog' || V.list.some((v) => v.id === id))) return Promise.resolve(false);
    V.moving = () => {};
    ROOT.classList.add('v-wait');
    return V.load(id).then(() => (V.defs[id] && V.defs[id].ready ? V.defs[id].ready() : null)).then(() => new Promise((ok) => {
      const x = still(), oldW = V.world, oldBox = oldW && oldW.box, from = V.T;
      ROOT.classList.remove('v-wait'); ROOT.classList.add('v-moving');
      V.curtain.style.display = 'block';
      /* the old world stays behind its picture only until the next one stands */
      V.front.replaceChildren(); set(id); if (oldW) { V.world = null; fell(oldW, oldBox); }
      S.ease = 1; pace.bad = 0; pace.from = performance.now() + 4000; size();
      dress(); raise(); remember(id);
      try { history.replaceState(history.state, '', address(id)); } catch (_) { /* a sandbox may refuse */ }
      V.shell.remount();
      if (!V.shell.route) V.shell.newPassage();
      const T = V.T || {}, dur = o.dur || T.arriveMs || 2600, t0 = performance.now(), H = PH.holes();
      const paths = H.map((p) => { const q = new Path2D(); p.forEach((v, i) => (i ? q.lineTo(v[0], v[1]) : q.moveTo(v[0], v[1]))); q.closePath(); return q; });
      if (A.Sound) try { A.Sound.event('shift'); } catch (_) { /* silent */ }
      /* a world that wants to move pieces of the last one, not only cut them away, gets it whole as `old` */
      const was = U.canvas(x.canvas.width, x.canvas.height); U.ctx(was).drawImage(x.canvas, 0, 0);
      let last = -1;
      V.moving = (now) => {
        const k = o.hold === undefined ? clamp((now - t0) / dur) : o.hold, fps = T.arriveFps || 60, step = Math.floor((now - t0) / 1000 * fps);
        if (step === last && k < 1) return; last = step;
        const c = S.center;
        x.globalCompositeOperation = 'destination-out';
        (T.arrive || arrive)(x, { k, box: c, dpr: S.px, w: S.w, h: S.h, holes: H, paths, S, from, old: was, n: step });
        x.globalCompositeOperation = 'source-over';
        if (k >= 1) { V.curtain.style.display = 'none'; V.curtain.width = V.curtain.height = 1; ROOT.classList.remove('v-moving'); V.moving = null; ok(true); }
      };
    })).catch((err) => { console.error(err); V.moving = null; ROOT.classList.remove('v-wait', 'v-moving'); return false; });
  };
  /* the site's own way through, for the world of fog and for any that brings none: the last picture turns to mist and thins,
     first in the φ's two counters and then outward, in drifts */
  let mist = null;
  function arrive(x, a) {
    const W = x.canvas.width, H = x.canvas.height, w = Math.ceil(a.w / 8), h = Math.ceil(a.h / 8);
    if (!mist || mist.id !== a.old) {
      const c = U.canvas(w, h), m = U.ctx(c, { willReadFrequently: true }), s = a.box.s / 1090 / 8, cx = (a.box.x + a.box.s / 2) / 8, cy = (a.box.y + a.box.s / 2) / 8, far = Math.hypot(Math.max(cx, w - cx), Math.max(cy, h - cy)), at = new Float32Array(w * h);
      m.setTransform(s, 0, 0, s, a.box.x / 8 + 45 * s, a.box.y / 8 + 90 * s); m.filter = 'blur(' + (26 * s).toFixed(1) + 'px)'; m.fillStyle = '#000'; a.paths.forEach((p) => m.fill(p));
      const px = m.getImageData(0, 0, w, h).data;
      for (let i = 0, Y = 0; Y < h; Y++) for (let X = 0; X < w; X++, i++) at[i] = 0.1 + 0.62 * Math.hypot(X - cx, Y - cy) / far + 0.5 * (U.fbm(X / 21, Y / 13, 4) - 0.35) - 0.3 * px[i * 4 + 3] / 255;
      mist = { id: a.old, c, m, at, im: m.createImageData(w, h) };
    }
    const k = a.k * a.k * (3 - 2 * a.k) * 1.3 - 0.12, d = mist.im.data; for (let i = 0; i < mist.at.length; i++) d[i * 4 + 3] = 255 * clamp((k - mist.at[i]) / 0.24 + 0.5);
    mist.m.putImageData(mist.im, 0, 0); x.setTransform(1, 0, 0, 1, 0, 0);
    x.globalCompositeOperation = 'copy'; x.drawImage(a.old, 0, 0); x.globalCompositeOperation = 'destination-out'; x.imageSmoothingEnabled = true; x.imageSmoothingQuality = 'high'; x.drawImage(mist.c, 0, 0, W, H);
    if (a.k >= 1) { x.fillStyle = '#000'; x.fillRect(0, 0, W, H); mist = null; }
  }
  V.arrive = arrive;

  /* ---------- which world: the address first (?v=), then what this browser last chose ---------- */
  const KEY = 'aphesis.variant';
  function remember(id) { try { localStorage.setItem(KEY, id); } catch (_) { /* blocked storage: for this visit only */ } }
  function address(id) { const u = new URL(location.href); if (id === 'fog') u.searchParams.delete('v'); else u.searchParams.set('v', id); return u.pathname + u.search + u.hash; }
  if (Q.get('eye')) ROOT.dataset.theme = Q.get('eye') === 'closed' ? 'dark' : 'light';

  /* the passages of a world come first among the site's own */
  V.passages = (own) => (V.T && V.T.passages ? V.T.passages(own) : own);

  /* the ellipse the shell turns the doors on (placeInscription), as places along its length: at(0) is the top, and one
     turn goes clockwise. In the screen's pixels, as the shell's own marks are placed. */
  V.ellipse = function () {
    const vw = innerWidth, vh = innerHeight, c = V.shell.centerBox(), R = c.s * 0.62, w = Math.min(...S.doors.map((d) => d.a.offsetWidth || 64));
    const Rx = Math.min(R * 1.18, vw / 2 - 16 - w / 2), Ry = Math.min(R * 0.98 * (vh > vw * 1.15 ? 1.9 : 1), vh / 2 - 70), cx = c.x + c.s / 2, cy = c.y + c.s / 2;
    const key = Rx.toFixed(1) + ',' + Ry.toFixed(1); let L = V.ellipse.L;
    if (V.ellipse.key !== key) { L = [0]; for (let k = 1; k <= 256; k++) { const a = (k - 1) / 128 * Math.PI, b = k / 128 * Math.PI; L.push(L[k - 1] + Math.hypot(Rx * (Math.cos(b) - Math.cos(a)), Ry * (Math.sin(b) - Math.sin(a)))); } V.ellipse.L = L; V.ellipse.key = key; }
    const T = L[256], ang = (f) => { let s = (((f + 0.75) % 1) + 1) % 1 * T, lo = 0, hi = 256; while (hi - lo > 1) { const m = (lo + hi) >> 1; if (L[m] <= s) lo = m; else hi = m; } return (lo + (s - L[lo]) / (L[hi] - L[lo])) / 128 * Math.PI; };
    return { cx, cy, Rx, Ry, len: T, ang, at(f) { const t = ang(f); return [cx + Rx * Math.cos(t), cy + Ry * Math.sin(t)]; } };
  };

  /* the line between the doors: the seven stretches of that ellipse, each from one door to the next with a gap left round
     both (`gap` pixels from a door's middle). A stretch is { a0, a1, len, i, at(k) -> [x, y, direction] }, in stage pixels */
  V.stretches = function (gap) {
    const e = V.ellipse(), cy = e.cy + S.oy, d = S.doors.map((o, i) => ({ i, a: Math.atan2((o.y - cy) / e.Ry, (o.x - e.cx) / e.Rx) })).sort((a, b) => a.a - b.a);
    return d.map((o, k) => {
      const n = d[(k + 1) % d.length], a0 = o.a, a1 = n.a <= a0 ? n.a + 2 * Math.PI : n.a, sp = (a) => Math.hypot(e.Rx * Math.sin(a), e.Ry * Math.cos(a)), A0 = a0 + gap / sp(a0), A1 = a1 - gap / sp(a1);
      return { i: o.i, j: n.i, a0: A0, a1: A1, len: (A1 - A0) * (sp(A0) + sp(A1)) / 2, at(t) { const a = A0 + (A1 - A0) * t; return [e.cx + e.Rx * Math.cos(a), cy + e.Ry * Math.sin(a), Math.atan2(e.Ry * Math.cos(a), -e.Rx * Math.sin(a))]; } };
    });
  };
  /* the line's canvas, cleared where the ellipse is, its opacity following the doors' (nothing is drawn in a section) */
  let lineK = 0;
  V.lines = function (draw) {
    const x = V.lineCtx, e = V.ellipse(), k = S.ring && !S.route && !(V.chooser && V.chooser.on) ? 1 : 0;
    /* a world that draws in held frames calls this less often than there are frames */
    const dt = Math.max(S.dt, Math.min(0.3, S.t - (V.lines.t || S.t))); V.lines.t = S.t; lineK += (k - lineK) * (1 - Math.exp(-dt * 3.2));
    if (lineK < 0.004) { if (V.lines.dirty) { clearLine(); V.lines.dirty = false; } lineK = k ? lineK : 0; return; }
    x.setTransform(S.px, 0, 0, S.px, 0, 0); const m = 60; x.clearRect(e.cx - e.Rx - m, e.cy + S.oy - e.Ry - m, 2 * (e.Rx + m), 2 * (e.Ry + m)); V.lines.dirty = true; x.globalAlpha = lineK; draw(x, e, lineK); x.globalAlpha = 1;
  };

  /* ---------- the hand, and the ring of φs it opens ---------- */
  function hand() {
    const c = $('aph-controls'); if (!c || $('v-hand')) return;
    const b = D.createElement('button'); b.type = 'button'; b.id = 'v-hand'; b.className = 'aph-mark aph-red'; b.dataset.cursor = '.55';
    b.setAttribute('aria-label', 'change what the site is made of'); b.setAttribute('aria-expanded', 'false'); b.dataset.tip = 'tactus · what it is made of';
    c.appendChild(b); b.innerHTML = handSvg();
    const nav = D.createElement('div'); nav.id = 'v-hands'; nav.setAttribute('role', 'group'); nav.setAttribute('aria-label', 'worlds'); nav.setAttribute('inert', '');
    const all = [{ id: 'fog', name: 'fog', gl: 'nebula' }].concat(V.list);
    all.forEach((v) => {
      const a = D.createElement('button'); a.type = 'button'; a.dataset.v = v.id; a.dataset.cursor = '.9'; a.setAttribute('aria-label', v.name + ', ' + v.gl);
      a.innerHTML = '<span class="ph"><svg viewBox="-45 -90 1090 1090" aria-hidden="true"><use href="#v-phi-open"/></svg>' + (v.chip ? '<i style="background-image:url(' + v.chip + ')"></i>' : '') + '</span><span class="tx"><span class="nm">' + v.name + '</span><span class="gl" lang="' + (v.lang || 'la') + '">' + v.gl + '</span></span>';
      nav.appendChild(a);
      a.addEventListener('click', () => { close(); setTimeout(() => V.go(v.id), 260); });
    });
    const df = D.createElementNS(NS, 'svg'); df.setAttribute('width', 0); df.setAttribute('height', 0); df.style.position = 'absolute'; df.innerHTML = '<defs><path id="v-phi-open" d="' + PH.open + '"/></defs>'; D.body.appendChild(df);
    ringEl.parentNode.insertBefore(nav, ringEl.nextSibling);
    let on = false, turn = 0; const items = [...nav.children];
    function open() { on = true; nav.removeAttribute('inert'); nav.classList.add('on'); ROOT.classList.add('v-choosing'); b.setAttribute('aria-expanded', 'true'); items.forEach((a) => a.setAttribute('aria-pressed', String(a.dataset.v === V.id))); if (!thrift()) all.forEach((v) => V.load(v.id).catch(() => {})); }
    /* the worlds are fetched while one chooses, unless the visitor saves data: then only the one that is chosen */
    function thrift() { const c = navigator.connection; return !!c && (c.saveData === true || /2g/.test(c.effectiveType || '')); }
    function close() { on = false; nav.setAttribute('inert', ''); nav.classList.remove('on'); ROOT.classList.remove('v-choosing'); b.setAttribute('aria-expanded', 'false'); }
    V.chooser = { open, close, get on() { return on; } };
    /* opened with a key, the φ one stands in has the focus, and the arrows go round */
    b.addEventListener('click', (e) => { if (on) return close(); open(); if (!e.detail) (items.find((a) => a.dataset.v === V.id) || items[0]).focus(); });
    nav.addEventListener('keydown', (e) => { const d = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 }[e.key], i = items.indexOf(D.activeElement); if (d && i >= 0) { e.preventDefault(); e.stopPropagation(); items[(i + d + items.length) % items.length].focus(); } });
    addEventListener('keydown', (e) => { if (on && e.key === 'Escape') { e.preventDefault(); e.stopImmediatePropagation(); close(); b.focus(); } }, true);
    D.addEventListener('pointerdown', (e) => { if (on && !(e.target.closest && e.target.closest('#v-hands button, #v-hand'))) close(); }, true);
    /* the φs turn on the doors' own ellipse */
    V.turnHand = (st, dt) => {
      if (!on && !nav.classList.contains('lit')) { nav.classList.add('lit'); }
      if (!on) return;
      if (!nav.querySelector(':hover, :focus-visible')) turn += dt * 0.05;
      const e = V.ellipse(), n = items.length;
      items.forEach((a, i) => { const [x, y] = e.at(turn / (2 * Math.PI) + i / n); a.style.transform = 'translate(' + x.toFixed(1) + 'px,' + y.toFixed(1) + 'px) translate(-50%,-50%)'; a.classList.toggle('left', x > st.w / 2); });
    };
  }

  /* ---------- the world the page opens on ---------- */
  let first = Q.get('v'); if (first === null) try { first = localStorage.getItem(KEY); } catch (_) { first = null; }
  if (first && first !== 'fog' && V.list.some((v) => v.id === first)) {
    if (V.defs[first]) set(first);
    else V.pending = first;
  }
  V.first = first || 'fog';
  ROOT.dataset.variant = V.id;
  V.define = function (id, def) { V.defs[id] = def; if (!V.shell && !V.T && V.first === id) { set(id); dress(); } };
})();
