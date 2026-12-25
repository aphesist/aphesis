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
  const clamp = A.clamp, lerp = A.lerp, MJ = (t) => clamp(A.MJ(t));   /* (near its end it is a hair more than 1, and the root of what is left then is no number) */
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
    dark: false, page: false, night: 0, zones: [], phone: false, tall: false,
  };
  const V = window.APHV = {
    A, base: B, S, defs: {}, T: null, id: 'fog', world: null, shell: null,
    /* calm: every world can stand still (no drift and no flicker, and one place simply becomes the next), but the site always
       moves, whatever the system's motion setting: the owner's rule. A world asks here, never the browser, so this is the
       one line that would change it; ?calm shows it */
    list: window.APH_VARIANTS || [], q: Q, hold: Q.has('hold'), calm: Q.has('calm'), getContext0,
    /* going: the world that is being made ready to be put on; moving: the change itself, while it runs; fresh: since the next page began to be made behind
       the last one's picture, until that has gone; asking: how many pictures have been asked for and are not there; waiting: how much long work
       waits for an answer from outside (a file, a font) */
    going: '', moving: null, waiting: 0, fresh: false, asking: 0,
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
    /* a picture for the graphics card, decoded beside the page's thread. An <img> that is sent to a texture is decoded once more then
       and there, and the page stands still for it, however long ago it was loaded; a bitmap has only to be copied. Its colours are those
       of an <img>; `pre`: its alpha is multiplied in, `flip`: its first row is the lowest (say so to G.tex as well: the two flags do
       nothing to a bitmap, and what cannot be had as one, an svg for instance, comes as an <img>) */
    bitmap(src, o) {
      o = o || {}; if (!window.createImageBitmap) return U.image(src);
      return fetch(src).then((r) => (r.ok ? r.blob() : Promise.reject(new Error('image')))).then((b) => createImageBitmap(b, { premultiplyAlpha: o.pre ? 'premultiply' : 'none', ...(o.flip ? { imageOrientation: 'flipY' } : null) })).catch(() => U.image(src));
    },
    /* a value that travels to its target in minimum-jerk segments: nothing in a world ever jumps */
    mover(v, ms) { let from = v, to = v, t = 1, cur = v; return { get v() { return cur; }, set(x) { from = to = cur = x; t = 1; }, at(target, dt, m) { if (V.hold || V.fresh) return (from = to = cur = target); if (Math.abs(target - to) > 1e-4) { from = cur; to = target; t = 0; } t = Math.min(1, t + dt * 1000 / (m || ms)); cur = from + (to - from) * MJ(t); return cur; } }; },
    /* held frames: true when it is time for the next drawing at `fps` */
    held(fps) { let next = 0; return (now) => { if (now < next) return false; next = Math.max(next + 1000 / fps, now - 20); return true; }; },
    svg(vb, body, extra) { return '<svg viewBox="' + vb + '" aria-hidden="true" focusable="false" style="overflow:visible"' + (extra || '') + '>' + body + '</svg>'; },
    rgb(s) { const m = /^#(..)(..)(..)$/.exec(s); return m ? [1, 2, 3].map((i) => parseInt(m[i], 16) / 255) : [0, 0, 0]; },
    mix(a, b, t) { return a.map((v, i) => v + (b[i] - v) * t); },
    css(c, a) { return 'rgba(' + c.map((v) => Math.round(clamp(v) * 255)).join(',') + ',' + (a === undefined ? 1 : a) + ')'; },
  };

  /* ---------- long work, in slices ---------- */
  /* What takes long (a world being raised, a screen being made ready) is written as a generator, and gets a few milliseconds of
     each frame, after the frame on show has been drawn: nobody ever waits for it. `yield` says that it can be interrupted here.
     What is yielded may be a promise (it goes on with the answer, which is what that `yield` returns), a function (asked once a
     frame until it says yes: G.compiled), 0 (go on in the next frame), or null (the same, after a step that was heavy: nobody rests
     while the page is only opening and has nothing to show yet).
       V.work(gen, { calm, soon, now, as }) -> { done, stop() }
     calm: only while nothing on the page moves, and with a rest after every step that was heavy (0 or null, see `rested`);
     soon: the same steps, while things move too, and without that rest; now: somebody waits for it */
  const jobs = [], BEAT = V.beat = { ms: 16.7, l: [], n: 0 };   /* BEAT.ms: how long the screen's own frame is */
  const quit = (j) => { j.dead = true; const i = jobs.indexOf(j); if (i >= 0) jobs.splice(i, 1); if (j.wait) { j.wait = null; V.waiting--; } };
  V.work = function (gen, o) {
    const j = { gen, o: o || {}, wait: null, ask: null, send: undefined, fail: null, dead: false };
    j.done = new Promise((ok, no) => { j.ok = ok; j.no = no; }); j.done.catch(() => {});
    j.stop = () => { if (j.dead) return; quit(j); try { gen.return(); } catch (_) { /* it was running */ } j.ok(undefined); };
    jobs.push(j); return j;
  };
  function goOn(j, until) { V.quiet = !!j.o.calm && !V.hold; try { return on(j, until); } finally { V.quiet = false; } }   /* V.quiet: what is asked for now is asked for later */
  function on(j, until) {
    while (!j.dead && !j.wait) {
      if (j.ask) { let y; try { y = j.ask(); } catch (e) { y = true; j.fail = e; } if (!y) return; j.ask = null; }
      let r; const f = () => { if (j.fail) { const e = j.fail; j.fail = null; return j.gen.throw(e); } const v = j.send; j.send = undefined; return j.gen.next(v); };
      try { r = j.o.as ? j.o.as(f) : f(); } catch (e) { quit(j); j.no(e); return; }
      if (r.done) { quit(j); j.ok(r.value); return; }
      const v = r.value;
      if (v && typeof v.then === 'function') { j.wait = v; V.waiting++; const got = (g) => (x) => { if (j.wait !== v) return; j.wait = null; V.waiting--; g(x); }; v.then(got((x) => { j.send = x; }), got((e) => { j.fail = e; })); return; }
      if (typeof v === 'function') { j.ask = v; continue; }
      if (v === 0 || (v === null && !(j.o.now && V.rush)) || performance.now() >= until) return v === 0 || v === null;
    }
  }
  /* what a section works out, given as a generator: in a world a little of it in each frame, also on the way in; elsewhere at once. A promise of what it gives, or that itself */
  V.slowly = (gen) => { if (V.T) return V.work(gen, { now: true }).done; let r; do r = gen.next(); while (!r.done); return r.value; };
  let stirred = 0, came = 0, rolled = 0; const apart = [0, 0, 0];   /* when something on the page last moved; when the last frame came, and how far apart the last three were; how far the page was scrolled */
  /* What is left for later must not be felt. A step of it (the first drawing of a shader, a large texture) costs the graphics card far more
     than it costs the page, and it is some frames later that the page stumbles over it. So after such a step nothing more is begun until every
     card has said that it is done with it; and by what the frames were late in the meantime it is known what it has cost: then there is rest,
     sixteen times as long */
  const easy = V.easy = { marks: [], at: 0, late: 0, rest: 0, few: 0, usual: 16.7, l: new Array(15).fill(16.7), n: 0 };
  function heavy(now) {
    easy.at = now; easy.late = 0; easy.few = 2; easy.usual = easy.l.slice().sort((a, b) => a - b)[7];
    for (const G of V.contexts || []) if (G.gl.fenceSync && !G.gl.isContextLost()) { easy.marks.push([G.gl, G.gl.fenceSync(G.gl.SYNC_GPU_COMMANDS_COMPLETE, 0)]); G.gl.flush(); }
  }
  function rested(now, d) {
    const q = easy; if (!q.at) { q.l[q.n++ % 15] = d; return now >= q.rest; } q.late += Math.max(0, d - q.usual * 1.5);
    if (now - q.at < 4000 && q.marks.some(([gl, s]) => !gl.isContextLost() && gl.getSyncParameter(s, gl.SYNC_STATUS) !== gl.SIGNALED)) return false;
    if (q.few-- > 0) return false;
    q.marks.forEach(([gl, s]) => gl.deleteSync(s)); q.marks = []; q.at = 0; q.rest = now + Math.min(2600, q.late * 16); return now >= q.rest;
  }
  function slices(now) {
    const d = now - came; apart.push(d); apart.shift(); came = now; const free = rested(now, d);
    if (S.scroll !== rolled) { rolled = S.scroll; stirred = now; } if (now - S.ptr.at < 260) stirred = Math.max(stirred, now - 440);   /* (a hand that moves would feel it too) */
    if (V.moving || V.turning || (S.secK > 0 && S.secK < 1) || V.pictures.some((q) => q.going) || (V.chooser && V.chooser.on)) stirred = now;
    if (!jobs.length) return;
    /* what is left of this frame, but never more than a part of it, and always a little: a frame that is late already must not stop the
       work. While the page has no world to show yet there is nothing that could stumble: then it is as much as one does not feel.
       Where the frames themselves come slowly (three in a row, not a single late one) it is the drawing one waits for, and the page has
       time to spare between them: a third of that, or what somebody waits for would take many seconds */
    const t0 = performance.now(), ms = clamp(BEAT.ms * 0.4, 2.2, 7), end = now + BEAT.ms * 0.8, lag = Math.min(...apart), more = lag > 40 ? Math.min(40, lag * 0.3) : 0;
    for (const j of jobs.slice()) {
      if (!V.hold && (j.o.calm ? now - stirred < 700 || !free || easy.at : j.o.soon && easy.at)) continue;
      const w = j.o.now, until = V.hold ? t0 + 1e5 : w && V.rush ? t0 + 40 : Math.max(t0 + (w ? Math.max(3, more) : Math.max(1.5, more / 2)), Math.min(t0 + ms * (w ? 1.7 : 1), end));
      if (performance.now() >= until) break; if (goOn(j, until) && (j.o.calm || j.o.soon) && !V.hold) heavy(now);
    }
  }

  /* ---------- the stage: a world's layers, in the shell's own order ---------- */
  const mk = (tag, id, before) => { const e = D.createElement(tag); e.id = id; e.setAttribute('aria-hidden', 'true'); before.parentNode.insertBefore(e, before); return e; };
  const seal = $('aph-seal'), ringEl = $('aph-ring');
  V.stage = mk('div', 'v-stage', $('aph-ray'));        /* the ground, in place of the fog */
  V.line = mk('canvas', 'v-line', $('aph-ray'));        /* what joins the doors */
  V.front = mk('div', 'v-front', ringEl);               /* what stands in front of the φ */
  V.curtain = mk('canvas', 'v-curtain', seal);          /* the world that is leaving */
  V.lineCtx = U.ctx(V.line); V.line.style.display = 'none';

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
  /* The fog rests while a world is on show. A browser that has given out as many contexts as it will (Safari: sixteen, and it counts for a long time those that were given back) takes one away from whoever has not
     drawn for the longest, and never gives it back: that is the fog. So it is made anew when it is wanted again and its context is gone */
  let fog0 = null;
  A.Fog = function (cv, o) {
    let f = B.Fog(cv, o); const said = Object.assign({}, o);
    const start = () => {
      const g = getContext0.call(cv, 'webgl');
      if (g && g.isContextLost()) { const c = cv.cloneNode(false); cv.replaceWith(c); cv = c; f.destroy(); f = V.shell ? V.shell.unowned(() => B.Fog(cv, said)) : B.Fog(cv, said); if (S.zones) f.zones(S.zones); }
      f.start();
    };
    if (!fog0) fog0 = { start, stop() { f.stop(); } }; if (V.T) f.stop();
    return { zones(z) { S.zones = z; if (!V.T) f.zones(z); }, set(k) { Object.assign(said, k); f.set(k); }, stop() { f.stop(); }, start() { if (!V.T) start(); }, destroy() { f.destroy(); } };
  };
  /* The eye. The ground of a world takes its time to turn (S.night), and the words on it cannot go along: their colours are the stylesheet's and change at one stroke. Changed at the
     click they would lie for one or two seconds light on light or dark on dark. So they stay as they are until the ground under them has come far enough (a world says at what S.night
     that is: `turn`, or [as the eye shuts, as it opens]; 0.5 where it says nothing), go out just before that, and come back in their other colours. The eye itself shuts under the finger.
     S.dark is where it is going, S.page what the page's own colours are. Where nothing moves, or there are no graphics, all of it changes at once */
  let shifting = false, aim = null, lid = null; const OUT = 230, BACK = 460;
  const lids = (d) => [['aph-iopen', !d, 'scaleY(.08)'], ['aph-iris', !d, 'scaleY(.05)'], ['aph-iclosed', d, 'scaleY(.2) translateY(-6px)']].forEach(([id, on, t]) => { const e = $(id); if (e) { e.style.opacity = on ? 1 : 0; e.style.transform = on ? 'none' : t; } });
  A.themeShift = function (apply, o) {
    if (shifting || V.moving) return false;
    if (!V.T) return B.themeShift(apply, o);
    shifting = V.turning = true; o = o || {};
    const T = V.T, ms = T.nightMs || 2200, to = !isDark(), q = lid = { t: 0, ms, at: 0, out: false }, f = typeof T.turn === 'function' ? T.turn(S) : T.turn, n = f === undefined ? 0.5 : Array.isArray(f) ? f[to ? 0 : 1] : f, way = to ? n : 1 - n, slow = !V.calm && !ROOT.classList.contains('v-flat');
    q.turn = () => { if (aim === null) return; aim = null; apply(); S.dark = isDark(); if (q.out) { ROOT.classList.remove('v-wink'); ROOT.classList.add('v-wake'); } };
    q.end = () => { if (lid !== q) return; q.turn(); lid = null; clearTimeout(q.late); ROOT.classList.remove('v-turning', 'v-wink', 'v-wake'); shifting = V.turning = false; if (o.done) o.done(); };
    ROOT.classList.add('v-turning'); aim = S.dark = to; lids(to);
    if (slow) { let a = 0, b = 1; for (let i = 0; i < 20; i++) { const m = (a + b) / 2; if (MJ(m) < way) a = m; else b = m; } q.at = Math.max(1, a * ms); } else { q.turn(); S.night = to ? 1 : 0; night.set(S.night); }
    if (A.Sound) try { A.Sound.event('shift'); } catch (_) { /* silent */ }
    if (V.world && V.world.eye) try { V.world.eye(S.dark, o.origin); } catch (err) { failed(err); }
    const late = () => { if (!slow || performance.now() - came > 1500) q.end(); else q.late = setTimeout(late, 1500); }; q.late = setTimeout(late, slow ? ms + 1500 : 60);   /* (a page that nobody sees has no frames to go by) */
    return true;
  };
  /* once a frame, by the clock the ground goes by */
  function winks(dt) {
    const q = lid; if (!q || !q.at) return; q.t += dt * 1000;
    if (!q.out && q.t >= q.at - OUT) { q.out = true; ROOT.classList.add('v-wink'); }
    if (q.t >= q.at) q.turn(); if (q.t >= q.at + BACK) ROOT.classList.remove('v-wake'); if (q.t >= q.ms) q.end();
  }
  const sysDark = matchMedia('(prefers-color-scheme: dark)');
  const isDark = () => (aim !== null ? aim : ROOT.dataset.theme ? ROOT.dataset.theme === 'dark' : sysDark.matches);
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
  /* the marks a world draws in the corner, as text: made while it is being raised, put on the page when it is put on */
  function senses() {
    const T = V.T, e0 = (T && T.senses && T.senses.eye) || null; if (e0) return { eye: e0, hand: handSvg() };
    const open = A.brush(A.arc(12, 15.5, 9, -160, -20, 40, 7), 1.7, 31) + A.brush(A.arc(12, 8.5, 9, 20, 160, 40, 7), 1.7, 33);
    let shut = A.brush(A.arc(12, 8, 9, 25, 155, 40, 6), 1.8, 37);
    [-0.55, 0, 0.55].forEach((k, i) => { const x = 12 + k * 9.5; shut += A.brush(A.line(x, 14.2 + Math.abs(k) * -1.2, x + k * 1.8, 17.2 + Math.abs(k) * -1, 10), 1.2, 41 + i, 0.35, 0.05); });
    return { eye: [open, A.stipple(A.inC(12, 12, 3.1), 36, 260, 0.95), shut], hand: handSvg() };
  }
  let EAR0 = null;
  function drawSenses(l) {
    const T = V.T, eye = [$('aph-iopen'), $('aph-iris'), $('aph-iclosed')]; l = l || senses();
    if (eye[0]) eye.forEach((e, i) => e.setAttribute('d', l.eye[i]));
    /* the ear keeps the runtime's drawing (its waves follow the sound's level); a world can bring its own */
    const ear = $('aph-ear'), svg = ear && ear.querySelector('svg');
    if (svg) {
      if (EAR0 === null) EAR0 = svg.innerHTML;
      const own = T && T.senses && T.senses.ear;
      const want = own ? (typeof own === 'function' ? own() : own) : EAR0;
      if (svg.__v !== want) { svg.innerHTML = want; svg.__v = want; }
    }
    const h = $('v-hand'); if (h) h.innerHTML = l.hand;
  }

  /* ---------- the φ's material ---------- */
  /* the shell goes on drawing the φ into #aph-ink (its path, stroke by stroke, and its closing into Φ). A world's skin
     is markup laid under and over that path, made of <use href="#aph-ink"/>, so every layer follows it by itself. */
  const inkG = $('aph-ink').parentNode, sealSvg = inkG.parentNode;
  const NS = 'http://www.w3.org/2000/svg';
  const under = D.createElementNS(NS, 'g'), over = D.createElementNS(NS, 'g'), defs = D.createElementNS(NS, 'defs');
  under.setAttribute('class', 'v-under'); over.setAttribute('class', 'v-over');
  sealSvg.insertBefore(defs, inkG); sealSvg.insertBefore(under, inkG); sealSvg.appendChild(over);
  /* the ink boils: eight times a second a filter gives its edge another tremble, and each time the browser inks every layer of
     the φ again. A skin says `film: 6` when all that trembles is in `under` and in the φ itself: these are then kept as that many
     drawings, each with a tremble of its own, and shown one at a time in no order; once each has been seen nothing is inked any
     more. While night falls or day breaks the drawing that is seen stays, and takes the new colour as slowly as the φ always has.
     A world where that edge is not seen says `boil: false` (or a function, asked each time) */
  let film = [], shot = -1;
  function skin() {
    const k = (V.T && V.T.seal) || {}, n = V.hold ? 0 : k.film || 0, f0 = $('aph-boil');
    film.forEach((e) => e.remove()); film = []; shot = -1; inkG.classList.toggle('v-inked', n > 0);
    defs.innerHTML = k.defs || ''; under.innerHTML = n ? '' : k.under || ''; over.innerHTML = k.over || '';
    for (let i = 0; i < n; i++) {
      const e = D.createElementNS(NS, 'svg'), id = 'v-boil-' + i; e.setAttribute('viewBox', sealSvg.getAttribute('viewBox')); e.setAttribute('class', 'v-film'); e.setAttribute('aria-hidden', 'true');
      const f = f0.cloneNode(true); f.id = id; f.querySelectorAll('[id]').forEach((q) => q.removeAttribute('id')); const t = f.querySelector('feTurbulence'); if (t) t.setAttribute('seed', 11 + i * 137);
      e.innerHTML = ((k.under || '') + '<g filter="url(#aph-boil)"><use href="#aph-ink"/></g>').split('#aph-boil)').join('#' + id + ')'); e.insertBefore(f, e.firstChild);
      sealSvg.parentNode.insertBefore(e, sealSvg); film.push(e);
    }
    if (n) boil();
  }
  const boil = () => { let i = Math.floor(Math.random() * (film.length - 1)); if (i >= shot && shot >= 0) i++; if (film[shot]) film[shot].classList.remove('on'); shot = i; film[i].classList.add('on'); };
  /* asked by the shell each time it would change the tremble: false, and it leaves it as it is */
  V.boils = () => { const T = V.T; if (!T || V.hold) return true; const b = T.seal && T.seal.boil !== undefined ? T.seal.boil : true, on = typeof b === 'function' ? !!b(S) : b !== false; if (!film.length) return on; if (on && Math.abs(S.night - (S.dark ? 1 : 0)) < 0.001) boil(); return false; };
  V.sealSvg = sealSvg;

  /* on its way between the middle and the corner the φ gets another size and another outline from the shell on every frame, and
     each time all its layers would be inked again. In a world it is carried instead: its box keeps one of a few sizes, the next
     above the one it is seen at, and is moved and scaled as it is; its outline is drawn thirty times a second */
  const way = { on: false, size: 0, at: 0 };
  V.seal = function (c) {
    const e = $('aph-seal'), sh = V.shell; if (!V.T || !sh || V.hold) return false;
    const a = sh.centerBox().s, b = sh.cornerBox().s;
    if (Math.abs(c.s - a) < 0.02 || Math.abs(c.s - b) < 0.02) { if (way.on) { way.on = false; way.size = 0; e.style.willChange = ''; } return false; }
    let n = a; while (n / 1.9 >= c.s && n / 1.9 > b) n /= 1.9;
    if (!way.on) { way.on = true; way.at = 0; e.style.willChange = 'transform'; }
    if (way.size !== n) { way.size = n; e.style.width = e.style.height = n.toFixed(2) + 'px'; }
    e.style.transform = 'translate(' + c.x.toFixed(2) + 'px,' + c.y.toFixed(2) + 'px) scale(' + (c.s / n).toFixed(5) + ')'; return true;
  };
  V.ink = (draw) => { const n = performance.now(); if (way.on && n - way.at < 31) return; way.at = n; draw(); };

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
  /* A world is made ready while another is on show, and put on when it can stand from its first frame: its marks and doors as text,
     its canvases in a box nobody sees, its shaders. `world` is a function that gives the world, or a generator that does so in
     slices (V.work above). While it runs, V.T, V.id and V.front are those of the world being made: what it draws with A.brush is
     drawn by its own hand.
       shelf   the worlds that are ready, or on their way to be: { id, T, box, front, world, looks, job } */
  const shelf = {}; let sheet = null, standing = true;
  Object.defineProperty(V, 'rush', { get: () => !standing });   /* the page has opened and its world is not there yet */
  /* (it is made for the screen's own density, whatever the one on show has had to do with: it will begin with that) */
  function as(e, f) { const was = [V.T, V.id, V.front, V.making], d = S.dpr; V.T = e.T; V.id = e.id; V.front = e.front; V.making = e; if (!e.worn) S.dpr = S.px; try { return f(); } finally { [V.T, V.id, V.front, V.making] = was; S.dpr = d; } }
  /* what its marks, its doors and its stylesheet are, before the page wears them */
  function* looks(T, id) {
    const l = { icons: [] };
    if (T.css) { const q = l.sheet = D.createElement('style'); q.dataset.variantCss = id; q.media = 'not all'; q.textContent = T.css; D.head.appendChild(q); yield; }
    l.senses = senses(); yield;
    for (const a of V.shell ? V.shell.links : []) { const q = D.createElement('span'); q.innerHTML = A.icon(a.dataset.icon); l.icons.push(q); yield; }
    return l;
  }
  function* raising(e) {
    const T = e.T; if (!e.worn) e.looks = yield* looks(T, e.id);
    let w = T.world ? T.world(V, e.box) : null; if (w && typeof w.next === 'function') w = yield* w;
    e.world = w; if (!w) return e;
    if (T.plate) e.press = yield* V.pressing(T.plate); if (T.veil && !e.worn) yield* V.veil.make(e.id, T.veil);
    w.box = e.box; e.size = sized(); yield; if (w.resize) w.resize(S); yield;
    /* `ready`: what is still to be done before its first frame can be shown (the shaders of the place one is in, a first drawing) */
    if (w.ready) { const r = w.ready(S); if (r && typeof r.next === 'function') yield* r; else if (r) yield r; }
    return e;
  }
  const sized = () => [S.w, S.h, S.px, S.dpr].join();
  function make(id, now, worn) {
    let e = shelf[id]; if (e) { if (now) e.job.o.now = true; return e; }
    e = shelf[id] = { id, T: V.defs[id], box: D.createElement('div'), front: D.createElement('div'), world: null, looks: null, gls: [], worn };
    e.box.className = 'v-world'; e.box.dataset.v = id; e.box.style.visibility = 'hidden'; V.stage.appendChild(e.box);
    e.front.setAttribute('aria-hidden', 'true');
    e.job = V.work(raising(e), { now, as: (f) => as(e, f) }); return e;
  }
  /* one that nobody put on after all */
  function unmake(id) { const e = shelf[id]; if (!e) return; delete shelf[id]; e.job.stop(); if (e.press) e.press.end(); if (e.looks && e.looks.sheet) e.looks.sheet.remove(); as(e, () => fell(e.world, e.box)); if (!e.world) e.gls.forEach((g) => g.end()); }
  /* a world is made ready as soon as one reaches for it; no more than one is kept that is not on show */
  V.prepare = function (id) { if (id === 'fog' || id === V.id || V.moving || V.going || !standing || !V.defs[id]) return; Object.keys(shelf).forEach((k) => { if (k !== id && k !== V.id) unmake(k); }); make(id); };

  function dress(l) {
    const T = V.T;
    ROOT.dataset.variant = V.id;
    const old = sheet; sheet = null;
    if (l && l.sheet) { sheet = l.sheet; sheet.media = 'all'; }
    else if (old && T && old.dataset.variantCss === V.id) sheet = old;
    else if (T && T.css) { sheet = D.createElement('style'); sheet.dataset.variantCss = V.id; sheet.textContent = T.css; D.head.appendChild(sheet); }
    if (old && old !== sheet) old.remove();
    skin(); drawSenses(l && l.senses);
    if (V.shell) V.shell.links.forEach((a, i) => {
      const ic = a.querySelector('.ico'), q = l && l.icons[i]; if (ic) { if (q) ic.replaceChildren(...q.childNodes); else ic.innerHTML = A.icon(a.dataset.icon); }
      if (T && T.dressDoor) T.dressDoor(a, a.dataset.icon, i);
    });
    if (V.shell) V.shell.measure();
    V.ellipse.w = 0; wordsAt = marksAt = -1e9;
    if (A.themeColor) A.themeColor();
  }
  /* the site's own ground asks for its colours when the eye is opened or shut, and knows of no other worlds: it would keep those of the one it was first made in, or in which
     somebody has shut the eye. So it is told as if the eye had moved, and takes them at once */
  function ownColours() {
    const had = ROOT.getAttribute('data-theme'), st = ROOT.style; st.setProperty('--duration-theme', '0s'); ROOT.setAttribute('data-theme', had === null ? (isDark() ? 'dark' : 'light') : had); if (had === null) ROOT.removeAttribute('data-theme');
    setTimeout(() => st.removeProperty('--duration-theme'), 300);
  }
  /* the world that is ready takes the stage. What it can only do later (the other screens' shaders, their textures) is in its
     `later`, a generator that goes on while nothing moves */
  let shown = null;   /* the box of the one on show (there may be nothing but that, where there are no graphics) */
  function stand(e) {
    delete shelf[e.id]; if (fog0) fog0.stop(); standing = true; shown = e.box;
    V.front.replaceWith(e.front); V.front = e.front; e.front.id = 'v-front';
    S.night = isDark() ? 1 : 0; night.set(S.night); V.world = e.world; V.press = e.press || null; e.box.style.visibility = '';
    const w = V.world; if (!w) return heard();
    if (w.resize && e.size !== sized()) w.resize(S);
    if (w.later) { const g = w.later(S); if (g && g.next) w.job = V.work(g, { calm: true }); }
    heard();
  }
  /* The room whose door one reaches for comes before all the rest that is left for later: a world that has `near(id, S)` gives, as a generator, what
     that room still lacks to be entered. Once one has set out for it somebody waits */
  const wanted = { id: '', at: 0, asked: false, job: null, world: null };
  function reached(now) {
    const w = V.world, q = wanted, to = S.route, id = to || (S.focus >= 0 && S.doors[S.focus] ? S.doors[S.focus].id : ''); if (!w || !w.near || V.moving) return;
    if (q.world !== w) { q.world = w; q.id = ''; q.job = null; } if (id !== q.id) { q.id = id; q.at = now; q.asked = false; q.job = null; }
    if (to && q.job && !q.job.dead) q.job.o = { now: true };
    if (!id || q.asked || (!to && now - q.at < 90)) return; q.asked = true; const g = w.near(id, S); q.job = g && g.next ? V.work(g, to ? { now: true } : { soon: true }) : null;
  }
  function fell(w, box) { if (w && w === V.world && V.press) { V.press.end(); V.press = null; } if (w && w.job) w.job.stop(); if (w && wanted.world === w && wanted.job) wanted.job.stop(); try { if (w && w.destroy) w.destroy(); } catch (err) { console.error(err); } if (box) box.remove(); }
  /* the ring's canvas is as large as the page, and is only there while something is drawn on it */
  let lined = false; const lineFits = () => { const w = Math.round(S.w * S.px), h = Math.round(S.h * S.px); if (V.line.width !== w || V.line.height !== h) { V.line.width = w; V.line.height = h; } };
  function showLine() { if (lined) return; lined = true; lineFits(); V.line.style.display = 'block'; }
  function clearLine() { lined = false; V.line.style.display = 'none'; V.line.width = V.line.height = 1; }
  function set(id) { V.T = V.defs[id] || null; V.id = V.T ? id : 'fog'; }
  /* what a world writes on the root (data-<name>) it names in its definition, `marks: [name, ...]`: it is not taken for a section's own when that is left (build.py) */
  V.own = (k) => k === 'variant' || Object.values(V.defs).some((T) => T && T.marks && T.marks.includes(k));
  /* said on the window when a world has been put on (its sound listens): { id } */
  const tell = () => { try { dispatchEvent(new CustomEvent('aph:world', { detail: { id: V.id } })); } catch (_) { /* nobody listens */ } };
  /* the world of an opening page (or one that is made again): the page is there at once, and the world comes when it can stand */
  function raise(soft) {
    if (!V.T) { if (fog0) fog0.start(); standing = true; heard(); return; }
    if (fog0) fog0.stop(); standing = false; const id = V.id, e = make(id, true, true);
    e.job.done.then(() => { if (shelf[id] !== e || V.id !== id) return; stand(e); if (soft && !V.hold) { e.box.classList.add('v-come'); setTimeout(() => e.box.classList.remove('v-come'), 1300); } },
      (err) => { console.error(err); if (shelf[id] === e) { e.world = null; stand(e); } });
  }
  /* a section is entered for the first time when its world stands: its pictures are the world's to make. It waits no longer
     than this */
  const early = []; let patience = 0; const heard = () => { clearTimeout(patience); patience = 0; early.splice(0).forEach((f) => f()); };
  V.late = (f) => { if (standing) return false; early.push(f); if (!patience) patience = setTimeout(() => { standing = true; heard(); }, 6000); return true; };

  /* a world whose context was taken by the browser and given back is raised again */
  let anew = false;   /* (while one world goes and the other comes nothing is touched: it is seen to afterwards) */
  V.restart = function (e) { if (e && e.world !== V.world) { if (shelf[e.id] === e) unmake(e.id); return; } if (V.moving) { anew = true; return; } if (!V.world) return; off(); raise(true); };
  function off() { fell(V.world, shown); shown = V.world = null; V.front.replaceChildren(); clearLine(); }
  /* A world that fails does not take the page along: what is wrong is said once, and one that fails frame after frame is taken off. The page stands on its plain ground then, as where there are no graphics */
  let faults = 0;
  function failed(err) { if (faults < 1) console.error(err); if (++faults < 40 || !V.world) return; faults = 0; off(); shown = D.createElement('div'); ROOT.classList.add('v-flat'); }

  /* ---------- the shell hands itself over (build.py puts the call at its end) ---------- */
  let wordsAt = -1e9, words = [], wordsOf = '', marksAt = -1e9, marks = [], ellAt = -1e9, ell = null, ellOf = -1;
  const night = U.mover(0, 2200), secM = U.mover(0, 1800), focM = U.mover(0, 480);
  V.attach = function (shell) {
    V.shell = shell;
    PH.open = shell.phi(0); PH.shut = shell.phi(1);
    S.doors = shell.links.map((a) => ({ id: a.dataset.icon, a, x: 0, y: 0, on: false, name: (a.querySelector('.nm') || a).getAttribute('aria-label') || a.dataset.icon }));
    hand(); size(); pace.from = performance.now() + 4000;
    if (V.T) { dress(); raise(true); } tell();
    ROOT.classList.add('v-on');
    if (Q.has('perf')) { const s = D.createElement('script'); s.src = V.script('perf'); D.head.appendChild(s); }   /* perf.js: how it runs on this machine */
  };

  function size() {
    const cs = getComputedStyle(ROOT), run = parseFloat(cs.getPropertyValue('--run')) || 0, runb = parseFloat(cs.getPropertyValue('--runb')) || 0;
    S.w = innerWidth; S.vh = innerHeight; S.oy = run; S.h = innerHeight + run + runb; S.px = Math.min(2, window.devicePixelRatio || 1); S.dpr = Math.max(Math.min(S.px, 0.6), S.px * S.ease);
    where(); V.ellipse.w = 0; ell = null;
    S.phone = matchMedia('(max-width: 600px), (pointer: coarse) and (max-height: 600px)').matches; S.tall = S.vh > S.w * 1.15;
    if (lined) lineFits();
    /* (a canvas is wiped even by the size it already has, and on the curtain is the world that is leaving) */
    const c = V.curtain, w = Math.round(S.w * S.px), h = Math.round(S.h * S.px); if (V.moving && c.width > 1 && (c.width !== w || c.height !== h)) { c.width = w; c.height = h; }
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
  const pace = { at: 0, n: 0, sum: 0, late: 0, bad: 0, from: 0, of: {} };   /* of: how large each world has been drawn here since it was found to be too much */
  function keepUp(now) {
    const d = now - pace.at; pace.at = now; if (d > 1 && d < 60) { BEAT.l[BEAT.n++ % 90] = d; if (BEAT.n % 45 === 0) { const l = BEAT.l.slice().sort((a, b) => a - b); BEAT.ms = clamp(l[l.length >> 2], 4, 34); } }
    if (!V.world || V.moving || V.going || D.hidden || V.hold || Q.has('scale') || d > 400 || d <= 0) { pace.n = pace.sum = pace.late = 0; return; }
    if (now < pace.from || easy.at) return; pace.n++;   /* (a frame that had to carry something of what is left for later says nothing about the drawing) */
    pace.sum += d; if (d > BEAT.ms * 1.7) pace.late++; if (pace.sum < 1500) return;
    /* late: slower than thirty a second, or every third frame lost and fewer than fifty left (a screen of 144 may well lose some) */
    const mean = pace.sum / pace.n; pace.bad = mean > 34 || (pace.late / pace.n > 0.34 && mean > 19) ? pace.bad + 1 : 0; pace.n = pace.sum = pace.late = 0;
    if (pace.bad > 1 && S.ease > 0.5) { S.ease = S.ease > 0.9 ? 0.78 : S.ease > 0.7 ? 0.6 : 0.46; pace.of[V.id] = S.ease; pace.bad = 0; pace.from = now + 1200; size(); }
  }

  /* everything that is measured on the page is measured here, once a frame and before anything is written (the shell calls it before
     it places the doors): a measure taken after a write makes the browser lay the page out there and then */
  let pane = null, asked = { words: -1e9, marks: -1e9 };
  V.read = function (now) {
    if (!V.shell || !V.T) return;
    for (const q of V.pictures) if (q.read) q.read(); for (const q of V.plates) q.read();
    const name = SCROLL[ROOT.dataset.sec]; pane = V.shell.route && name ? host$(name).find((e) => e.scrollHeight > e.clientHeight + 4) : null;
    S.scrolls = !!pane; S.scroll = pane ? pane.scrollTop : 0; S.scrollK = pane ? pane.scrollTop / Math.max(1, pane.scrollHeight - pane.clientHeight) : 0;
    if (now - asked.words < 1000 && now - wordsAt >= 180) readWords(now);
    if (now - asked.marks < 1000) { if (now - marksAt > 240) readMarks(now); readDoor(now); }
    V.gate.read(now);
    if (now - ellAt > 1000 || !V.ellipse.w) { ellAt = now; V.ellipse.w = Math.min(...S.doors.map((d) => { d.box = [d.a.offsetWidth, d.a.offsetHeight]; return d.box[0] || 64; })); }
    if (V.world && V.world.read) try { V.world.read(S, now); } catch (err) { failed(err); }   /* what a world has to ask the page itself */
  };

  /* the ring turns once in nine minutes: its doors go three or four pixels a second, and are placed to a tenth of one. Thirty times a
     second is as often as there is anything to write, on a screen that asks for a hundred and forty four as well */
  V.spun = (a) => (V.T ? Math.floor(a / 0.0004) : a);

  /* the caret of the passage. An animation of a stylesheet that never ends is worked out again on every frame of the page, even one that
     changes twice a second: here it is changed twice a second */
  const caret = $('aph-caret'); let lit = true, litAt = -1;
  function blink(now) {
    if (!V.T || !caret.classList.contains('blink')) { if (!lit) caret.style.opacity = ''; lit = true; litAt = -1; return; }
    if (litAt < 0) litAt = now; const l = (now - litAt) % 1060 < 530; if (l !== lit) { lit = l; caret.style.opacity = l ? '' : '0'; }
  }

  /* What a frame is worth. The shell gives at most 0.05 s to one, so that a late frame is a pause and never a leap. But where every frame is as
     late as that, a world would go on in slow motion, and the words, which come by the page's own clock, would stand on a place that is not there
     yet. So a frame counts for as much as the last ones have taken, up to 0.25 s, and what has been lost is made good little by little */
  const pulse = { at: 0, usual: 0.017, owed: 0 }; D.addEventListener('visibilitychange', () => { pulse.at = 0; });
  function worth(now, dt) {
    const d = pulse.at ? (now - pulse.at) / 1000 : 0; pulse.at = now; if (!(d > 0) || d > 4 || V.hold) { pulse.owed = 0; return clamp(dt, 0, 0.05); }   /* a first frame may carry a time before the last */
    pulse.usual += (Math.min(d, 0.25) - pulse.usual) * 0.2; const due = Math.min(d, Math.max(0.05, pulse.usual * 1.5), 0.25);
    pulse.owed = Math.min(1.5, pulse.owed + d - due); const more = Math.min(pulse.owed, due * 0.4, 0.25 - due); pulse.owed -= more; return due + more;
  }
  /* and the words of a section that are ready before the world has set out for it wait until it has: `t`, how long it has been under way by its own clock */
  const trek = { to: '', t: 1e9, from: 0, late: false };
  function wait(now, dt) {
    if (S.route !== trek.to) { trek.to = S.route; trek.from = now; trek.t = V.T && V.world && !V.going && !V.moving && !V.fresh ? 0 : 1e9; } else trek.t += dt;
    const late = trek.t < 0.7 && now - trek.from > trek.t * 1000 + 200 && now - trek.from < 6000; if (late !== trek.late) { trek.late = late; V.shell.host.style.animationPlayState = late ? 'paused' : ''; }
  }

  /* once a frame, after the shell has placed the doors */
  V.frame = function (now, dt) {
    const sh = V.shell; if (!sh) return; keepUp(now); dt = worth(now, dt);
    S.dt = dt; S.t += dt; S.n++; S.now = now;
    S.route = sh.route || ''; S.sec = S.route || S.sec; S.u = sh.u; S.seal = down(sh.sealBox); S.spin = sh.spin; wait(now, dt);
    S.secK = secM.at(S.route ? 1 : 0, dt); if (!S.route && S.secK < 1e-3) S.sec = '';
    winks(dt); { const d = isDark(); if (d !== S.dark && !lid && V.T) night.set(d ? 1 : 0); S.dark = d; S.page = aim === null ? d : !d; }   /* (what the system decides changes at one stroke) */
    S.night = night.at(S.dark ? 1 : 0, dt, V.T && V.T.nightMs);
    const p = S.ptr, k = Math.min(1, dt * 4); p.sx += (p.x - p.sx) * k; p.sy += (p.y - p.sy) * k;
    let f = -1; const vis = ringEl.classList.contains('visible');
    S.doors.forEach((d, i) => { d.x = d.a._x || 0; d.y = (d.a._y || 0) + S.oy; d.on = vis && d.a.classList.contains('on'); if (d.on) f = i; });
    if (f >= 0) S.focus = f; S.focusK = focM.at(f >= 0 ? 1 : 0, dt); if (f < 0 && S.focusK < 1e-3) S.focus = -1; if (A.Sound && A.Sound.reach) A.Sound.reach(S.focus); reached(now);
    S.ring = vis;   /* S.scroll, S.scrollK (how far down the section has been read: pixels, and 0..1) and S.scrolls (whether there is more of it than fits) come from V.read */
    crisp(f >= 0 && vis && V.T);
    /* the pictures the world makes itself (plate.js), and the chamber they belong to */
    S.chamber = S.route === 'descent' ? D.documentElement.dataset.chamber || '' : ''; const cr = S.chamber && host$('.chamber-root')[0]; S.gesture = cr ? +(cr.dataset.shown || cr.dataset.progress || 0) || 0 : 0; V.hint.step(dt);
    for (const q of V.pictures.slice()) q.step(dt);
    if (V.perf) V.perf.before(); if (V.T && V.world && V.world.frame) try { V.world.frame(S, dt, now); if (faults > 0) faults -= 0.5; } catch (err) { failed(err); } if (V.perf) V.perf.after();
    for (const q of V.pictures.slice()) q.drawn(); if (V.pictures.some((q) => q.gone)) V.pictures = V.pictures.filter((q) => !q.gone);
    if (V.moving) { V.moving(now, dt); if (turned) sh.spin = turned; }   /* (the ring stands still for that long: its doors are on the picture too) */
    if (V.turnHand) V.turnHand(S, dt);
    blink(now); slices(now);
  };

  /* each door is a layer of its own, carried by the graphics card: while the ring turns it lies between the screen's pixels, and
     its name is a trace softer for it. The ring stands still for whoever reaches for a door: then all of them are laid on whole pixels */
  let laid = false;
  function crisp(on) {
    if (!on) { if (laid) { laid = false; for (const d of S.doors) { d.a.style.translate = ''; d.laid = ''; } } return; }
    for (const d of S.doors) {
      const at = d.x + ',' + d.y, z = d.box; if (!z || d.laid === at) continue; d.laid = at; laid = true;
      const f = (v, half) => { v = Math.round(v * 10) / 10 - half; return ((Math.round(v * S.px) / S.px - v) || 0).toFixed(3) + 'px'; }; d.a.style.translate = f(d.x, z[0] / 2) + ' ' + f(d.y - S.oy, z[1] / 2);
    }
  }

  /* ---------- where the words are ---------- */
  /* the blocks of text of the section on show, as rectangles in stage pixels (padding left out), measured a few times a
     second: a world that draws behind them leaves them their place. `k` says what a block is. */
  const WORDS = {
    book: [['#head', 'title'], ['#entry:not([hidden])', 'text'], ['#index:not([hidden])', 'text'], ['#foot', 'foot'], ['#caption.on', 'note'], ['#closed', 'text']],
    archive: [['.view:not(.leaving) .col', 'column']], wall: [['#wallHead', 'title'], ['#composer', 'form'], ['#hush.on', 'hush']], forum: [['#scroller:not(.away) #forum', 'column'], ['#vbar.on', 'note']],
    music: [['.m-head', 'title'], ['.m-bar', 'text'], ['.m-crumbs', 'text'], ['.m-here', 'text'], ['.m-cols', 'text'], ['.m-list', 'text'], ['.m-deck', 'deck'], ['.m-away', 'text']], experimental: [['#caption.on', 'note']], gate: [['#eye', 'eye'], ['.gate-line:not([hidden])', 'line'], ['#deskIn', 'column']],
  };
  const SCROLL = { book: '#leaf', archive: '#scroller', forum: '#scroller', music: '.m-pane,.music' };
  /* the letters of a block and not the block, which may be as wide as the page */
  const letters = (el) => { const g = D.createRange(), q = [...el.children].map((c) => { g.selectNodeContents(c); return g.getBoundingClientRect(); }).filter((r) => r.width > 1); if (!q.length) return el.getBoundingClientRect(); const left = Math.min(...q.map((r) => r.left)), top = Math.min(...q.map((r) => r.top)), right = Math.max(...q.map((r) => r.right)), bottom = Math.max(...q.map((r) => r.bottom)); return { left, top, right, bottom, width: right - left, height: bottom - top }; };
  V.words = function () { asked.words = S.now || 0; if ((ROOT.dataset.sec || '') !== wordsOf || wordsAt < 0) readWords(S.now || 0); return words; };
  function readWords(n) {
    const name = ROOT.dataset.sec || ''; wordsAt = n; wordsOf = name; words = [];
    (WORDS[name] || []).forEach(([sel, k]) => host$(sel).forEach((el) => {
      const r = k === 'hush' ? letters(el) : el.getBoundingClientRect(); if (r.width < 2 || r.height < 2) return; const c = getComputedStyle(el), p = ['Left', 'Top', 'Right', 'Bottom'].map((s) => parseFloat(c['padding' + s]) || 0);
      let y0 = r.top + p[1], y1 = r.bottom - p[3]; const c2 = el.classList.contains('m-list') && el.closest('.m-pane').getBoundingClientRect(); if (c2) { y0 = Math.max(y0, c2.top); y1 = Math.min(y1, c2.bottom); if (y1 < y0 + 2) return; }
      words.push({ k, el, left: r.left + p[0], top: y0 + S.oy, width: r.width - p[0] - p[2], height: y1 - y0 });
    }));
  }
  /* the shell's own marks, as rectangles: the three senses, the passage, and the φ once it stands in the corner */
  let doorAt = -1e9, doorOf = -1, doorR = null;
  /* the name of the door one reaches for: the ring stands still then, so it is measured now and again */
  function readDoor(n) { if (S.focus < 0) { doorOf = -1; return; } if (doorOf === S.focus && n - doorAt <= 240) return; const e = S.doors[S.focus].a.querySelector('.tx'); doorAt = n; doorOf = S.focus; doorR = e && e.getBoundingClientRect(); }
  function readMarks(n) { marksAt = n; marks = [['aph-controls', 'senses'], ['aph-passage', 'passage'], ['aph-np', 'player']].map(([id, name]) => { const el = $(id), r = el && el.getBoundingClientRect(); return r && r.width > 2 && r.height > 2 && getComputedStyle(el).visibility !== 'hidden' ? { name, left: r.left, top: r.top + S.oy, width: r.width, height: r.height, k: 1 } : null; }).filter(Boolean); }
  V.marks = function () {
    const n = S.now || 0; asked.marks = n; if (marksAt < 0) readMarks(n);
    const c = S.corner, dq = S.focus >= 0 && S.focusK > 0.02 && doorOf === S.focus && doorR;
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
    let seen = null, askedAt = -1e9; const look = () => { const e = host$('#eye')[0], l = host$('.gate-line:not([hidden])')[0], d = host$('#deskIn')[0]; return { e, l, er: e && e.getBoundingClientRect(), lr: l && l.getBoundingClientRect(), there: !!e && e.offsetWidth > 0, desk: !!d && d.offsetWidth > 0 }; };
    const got = () => { askedAt = S.now || 0; return seen || (seen = look()); }, eye = () => got().e, line = () => got().l;
    return {
      read(n) { seen = n - askedAt < 1000 ? look() : null; },
      /* the middle of it, half the width an eye has there (it is larger than the site's), and the size it is all drawn at */
      at() {
        const w = S.w, h = S.h, r = got().er, e0 = Math.min(U.clamp(Math.min(w, h) * 0.62, 200, 860), w - 40);
        if (r && r.width > 40) last = { cx: r.left + r.width / 2, cy: r.top + S.oy + r.height / 2, ew: r.width, w, h };
        const p = last && last.w === w && last.h === h ? last : { cx: w / 2, cy: (h - e0 * 14 / 24 - 76) / 2 + e0 * 7 / 24, ew: e0 }, a = Math.min(w / 2 - 12, p.ew * 0.71); return { cx: p.cx, cy: p.cy, a, u: a / 396 };
      },
      /* the rectangle of the line one writes on; which of the steps it is; how many letters stand on it */
      line() { const r = got().lr; return r && r.width > 20 ? { left: r.left, right: r.right, top: r.top + S.oy, bottom: r.bottom + S.oy } : null; },
      step: () => (got().desk ? 'desk' : D.documentElement.dataset.gate === 'opening' ? 'opening' : (host$('#two')[0] || { hidden: true }).hidden ? 'one' : 'two'),
      letters() { const m = host$('#one .marks')[0]; return m ? m.childElementCount : 0; },
      wrong: () => (line() || { dataset: {} }).dataset.tremble === '1',
      there: () => got().there, blink: () => (eye() || { dataset: {} }).dataset.blink || 'drawing', wide: () => (eye() || { dataset: {} }).dataset.gaze || '',
      /* how far its lids are drawn back, the upper and the lower: 0 shut, 1 open. It is shut when one comes to it, and opens */
      lids() { if (!V.gate.there()) since = 0; else if (!since) since = V.fresh ? -9 : S.t + 1e-3; return V.hold ? HOW.open : V.gate.step() === 'opening' ? HOW.wide : S.t - since < 0.7 ? HOW.closed : HOW[V.gate.blink()] || HOW.open; },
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
  /* what the last world leaves behind is one picture: its ground, and on it all that stands on the page (portrait.js), so that the doors, the φ and
     the words go when the next world has reached them. Where the browser gives no picture of those they step back first, and the ground is left */
  function* still(T) {
    const said = V.portrait ? yield V.portrait.take() : null; if (!said) { const t = performance.now(); ROOT.classList.add('v-bare'); yield () => performance.now() - t > 340; }
    const c = V.curtain, w = Math.round(S.w * S.px), h = Math.round(S.h * S.px); c.width = w; c.height = h;
    const x = U.ctx(c); x.imageSmoothingEnabled = false;
    x.fillStyle = getComputedStyle(D.body).backgroundColor; x.fillRect(0, 0, w, h);
    try {
      if (!V.T) x.drawImage($('aph-fog'), 0, 0, w, h);
      else if (V.world && V.world.still) V.world.still(x, w, h, S);
      if (V.T && lined) x.drawImage(V.line, 0, 0, w, h);
      if (said) { if (V.world && V.world.fore) V.world.fore(x, w, h, S); said.lay(x, w, h); }
    } catch (err) { console.error(err); }
    return x;
  }
  V.still = still;
  /* what a section has been given from outside stays at hand. When the world changes it is made again, and must stand there with the same words
     at once: it is not sent to ask for them a second time */
  const fetch0 = window.fetch, given = new Map(); let flying = 0;
  window.fetch = function (input, init) {
    const m = ((init && init.method) || (input instanceof Request ? input.method : 'GET')).toUpperCase(), u = typeof input === 'string' ? input : (input && input.url) || String(input);
    if (m !== 'GET') { given.clear(); return fetch0.apply(this, arguments); }
    const had = V.fresh && given.get(u); if (had) return Promise.resolve(had.clone()); const p = fetch0.apply(this, arguments); if (V.fresh) { flying++; p.catch(() => {}).then(() => { flying--; }); }
    return p.then((r) => { if (r.ok && /json/.test(r.headers.get('content-type') || '') && +(r.headers.get('content-length') || 0) < 4e6) { given.delete(u); given.set(u, r.clone()); if (given.size > 16) given.delete(given.keys().next().value); } return r; });
  };
  /* One world at a time. What is wished for while another is on its way is seen to as soon as that one is made, or has come: the last wish holds, and the world one is
     in, wished for again, calls off the one that is being made */
  let wish = null;
  /* What has to be over before a world goes: an eye that is opening or closing (in the fog that is a wave of five seconds: it hurries when somebody waits for a world, build.py), and the ring
     of φs. One that has been opened once more meanwhile may be there for another wish: it is left open as long as a hand moves in it */
  const clear = () => {
    const c = V.chooser, now = performance.now(); if (c && c.on && now - Math.max(c.since, S.ptr.at) > 2500) c.close();
    return !shifting && !ROOT.classList.contains('aph-shifting') && !ROOT.classList.contains('aph-still') && !(c && (c.on || now - c.shut < 330));
  };
  /* the page is in the clothes of a world that nobody makes any more: it was given up for one that did not come after all */
  const again = () => { if (V.T && !shown && !shelf[V.id] && !V.going && !V.moving) raise(true); };
  V.go = function (id, o) {
    o = o || {};
    if (!(id === 'fog' || V.list.some((v) => v.id === id))) return Promise.resolve(false);
    if (V.going || V.moving) { wish = id === (V.going || V.id) ? null : [id, o]; return Promise.resolve(false); }
    if (id === V.id) return Promise.resolve(false);
    V.going = id; ROOT.classList.add('v-wait'); Object.keys(shelf).forEach((k) => { if (k !== id) unmake(k); });
    /* the world on show goes on as if nothing were the matter until the next one can stand */
    return V.load(id).then(() => (V.defs[id] && V.defs[id].ready ? V.defs[id].ready() : null)).then(() => (id === 'fog' ? null : make(id, true).job.done))
      .then(() => V.work(change(id, o), { now: true }).done)
      .catch((err) => { console.error(err); unmake(id); V.going = ''; V.moving = null; V.fresh = false; V.curtain.style.display = 'none'; ROOT.classList.remove('v-wait', 'v-moving', 'v-chosen', 'v-bare'); if (!V.T && fog0) fog0.start(); return false; })
      .then((went) => { const w = wish; wish = null; if (w) V.go(...w); again(); return went; });
  };
  function* change(id, o) {
    yield clear; if (wish) { V.going = ''; ROOT.classList.remove('v-wait'); return false; }
    if (id !== 'fog' && !shelf[id]) yield make(id, true).job.done;   /* (it waited, and the browser has taken its context) */
    const T = V.defs[id] || {}, x = yield* still(T), old = V.world, from = V.T, e = shelf[id], sh = V.shell, back = sh.route ? kept() : null;
    ROOT.classList.remove('v-wait', 'v-chosen'); ROOT.classList.add('v-moving'); V.going = ''; V.moving = () => {}; { const n = sh.route && ROOT.dataset.sec, f = keepers.get(n); told = f ? { name: n, what: f() } : null; } V.fresh = true; turned = sh.spin;
    V.curtain.style.display = 'block'; yield 0;
    /* behind its picture the old world goes, and the next one is dressed and stands: each in a frame of its own */
    fell(old, shown); set(id); shown = V.world = null; V.front.replaceChildren(); clearLine(); ROOT.classList.remove('v-bare'); Object.keys(shelf).forEach((k) => { if (k !== id) unmake(k); });
    S.ease = pace.of[id] || 1; pace.bad = 0; pace.from = performance.now() + 4000; size();
    dress(e && shelf[id] === e ? e.looks : null); remember(id);
    try { history.replaceState(history.state, '', address(id)); } catch (_) { /* a sandbox may refuse */ }
    yield 0;
    if (!V.T) { S.night = isDark() ? 1 : 0; night.set(S.night); ownColours(); raise(); } else if (shelf[id] === e) stand(e); else raise(true); tell();
    lineK = sh.route ? 0 : 1; sh.remount(true); if (!sh.route) sh.newPassage(); yield* whole(back);
    const c = S.center, a = { k: 0, t: 0, n: 0, box: c, dpr: S.px, w: S.w, h: S.h, W: x.canvas.width, H: x.canvas.height, holes: PH.holes(), dark: S.dark, S, from, still: x.canvas, old: null };
    const run = T.veil ? yield* V.veil.start(id, T.veil, a) : null;
    if (!run) {
      a.paths = a.holes.map((p) => { const q = new Path2D(); p.forEach((v, i) => (i ? q.lineTo(v[0], v[1]) : q.moveTo(v[0], v[1]))); q.closePath(); return q; });
      /* a world that wants to move pieces of the last one, not only cut them away, gets it whole as `old` */
      a.old = U.canvas(a.W, a.H); U.ctx(a.old).drawImage(x.canvas, 0, 0); if (!T.arrive) yield* haze(a);
    }
    yield 0; if (run) { V.curtain.style.display = 'none'; V.curtain.width = V.curtain.height = 1; }
    if (A.Sound) try { A.Sound.event('shift'); } catch (_) { /* silent */ }
    const dur = o.dur || (run ? T.veil.ms : T.arriveMs) || 2600; let t0 = 0, last = -1, ok; const there = new Promise((r) => { ok = r; });
    V.moving = (now) => {
      if (!t0) t0 = now; finish(); if (back) back();
      let k = o.hold === undefined ? clamp((now - t0) / dur) : o.hold;
      try {
        if (run) { if (k < 1) run.draw(k, k * dur); else run.end(); }
        else {
          const step = T.arriveFps ? Math.floor((now - t0) / 1000 * T.arriveFps) : last + 1; if (step === last && k < 1) return; last = a.n = step; a.k = k;
          x.globalCompositeOperation = 'destination-out'; (T.arrive || arrive)(x, a); x.globalCompositeOperation = 'source-over';
        }
      } catch (err) { console.error(err); if (run && k < 1) try { run.end(); } catch (_) { /* it had not begun */ } k = 1; }   /* an arrival that fails is over */
      if (k < 1) return; if (!run) { V.curtain.style.display = 'none'; V.curtain.width = V.curtain.height = a.old.width = a.old.height = 1; }
      ROOT.classList.remove('v-moving'); V.moving = null; V.fresh = false; stirred = now + 600; pace.from = now + 3000; ok(true); if (anew) { anew = false; V.restart(); }
    };
    return there;
  }
  /* Behind its cover the next page gets ready to be seen, and comes in with nothing of its own: whatever would still be fading or sliding into its
     place is there already (all but what the world itself has set going for its arrival: an animation with the id 'v-own'). It is uncovered when its section stands, with its letters and its pictures, or after nine tenths of a second */
  /* What a section has come to and its address does not say (a chamber, the lines on the wall) goes with it: it leaves word of it here, as a function, and is
     given what the one it takes the place of has said; null on any other way in */
  const keepers = new Map(); let told = null;
  V.keep = (name, f) => { const was = V.fresh && told && told.name === name ? told.what : null; keepers.set(name, f); return was; };
  let turned = 0; const finish = () => { if (D.getAnimations) for (const a of D.getAnimations()) try { if (a.id === 'v-own') continue; const t = a.effect && a.effect.getComputedTiming(); if (t && isFinite(t.endTime) && a.playState !== 'finished') a.finish(); } catch (_) { /* it has no end */ } };
  function* whole(back) {
    const sh = V.shell, t = performance.now(), within = !!told && told.name === 'experimental' && told.what; let calm = 0;
    yield () => {
      finish(); if (back) back(); const there = (!sh.route || (sh.mounted === sh.route && sh.host.dataset.wait === undefined)) && (!D.fonts || D.fonts.status === 'loaded') && !flying && !V.asking && V.pictures.every((p) => p.going <= 0) && (!within || ROOT.dataset.step === 'chamber');
      calm = there ? calm + 1 : 0; return calm > 4 || performance.now() - t > (within ? 2400 : 900);
    };
    if (back) back(true);
  }
  /* how far down one had read, and what one was writing, for the section that is made again. Its lines may be higher now: it is the same part of the whole. Asked again until it is there */
  function kept() {
    const name = ROOT.dataset.sec, sel = SCROLL[name], at = sel ? host$(sel).map((e) => e.scrollTop / Math.max(1, e.scrollHeight - e.clientHeight)) : [], said = name === 'gate' ? [] : host$('textarea,input[type="text"],input[type="search"],input:not([type])').map((e) => e.value);
    if (!at.some((v) => v > 0) && !said.some(Boolean)) return null; let n = 0; const done = [], put = [];
    return (again) => {
      if (n++ > 200 || ROOT.dataset.sec !== name) return;
      if (sel) host$(sel).forEach((e, i) => { const m = e.scrollHeight - e.clientHeight; if (at[i] > 0 && !done[i] && m > 4) { const y = Math.round(at[i] * m); if (Math.abs(e.scrollTop - y) > 1) e.scrollTop = y; else if (!V.fresh || n > 60) done[i] = true; } });
      /* (said once more when the section stands: it may have begun to listen only after its list had come) */
      host$('textarea,input[type="text"],input[type="search"],input:not([type])').forEach((e, i) => { if (!said[i] || (put[i] && !again)) return; if (!e.value || (again && e.value === said[i])) { e.value = said[i]; e.dispatchEvent(new Event('input', { bubbles: true })); } put[i] = true; });
    };
  }
  /* the site's own way through, for the world of fog and for any that brings none: the last picture turns to mist and thins,
     first in the φ's two counters and then outward, in drifts */
  let mist = null;
  function* haze(a) {
    const w = Math.ceil(a.w / 8), h = Math.ceil(a.h / 8), c = U.canvas(w, h), m = U.ctx(c, { willReadFrequently: true }), s = a.box.s / 1090 / 8, cx = (a.box.x + a.box.s / 2) / 8, cy = (a.box.y + a.box.s / 2) / 8, far = Math.hypot(Math.max(cx, w - cx), Math.max(cy, h - cy)), at = new Float32Array(w * h);
    m.setTransform(s, 0, 0, s, a.box.x / 8 + 45 * s, a.box.y / 8 + 90 * s); m.filter = 'blur(' + (26 * s).toFixed(1) + 'px)'; m.fillStyle = '#000'; a.paths.forEach((p) => m.fill(p));
    const px = m.getImageData(0, 0, w, h).data; yield;
    for (let i = 0, Y = 0; Y < h; Y++) { for (let X = 0; X < w; X++, i++) at[i] = 0.1 + 0.62 * Math.hypot(X - cx, Y - cy) / far + 0.5 * (U.fbm(X / 21, Y / 13, 4) - 0.35) - 0.3 * px[i * 4 + 3] / 255; if (Y % 4 === 3) yield; }
    mist = { id: a.old, c, m, at, im: m.createImageData(w, h) };
  }
  function arrive(x, a) {
    const W = x.canvas.width, H = x.canvas.height; if (!mist || mist.id !== a.old) for (const g = haze(a); !g.next().done;);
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
    if (ell && ellOf === S.n && V.ellipse.w) return ell; ellOf = S.n;
    const vw = innerWidth, vh = innerHeight, c = V.shell.centerBox(), R = c.s * 0.62, w = V.ellipse.w || (V.ellipse.w = Math.min(...S.doors.map((d) => d.a.offsetWidth || 64)));
    const Rx = Math.min(R * 1.18, vw / 2 - 16 - w / 2), Ry = Math.min(R * 0.98 * (vh > vw * 1.15 ? 1.9 : 1), vh / 2 - 70), cx = c.x + c.s / 2, cy = c.y + c.s / 2;
    const key = Rx.toFixed(1) + ',' + Ry.toFixed(1); let L = V.ellipse.L;
    if (V.ellipse.key !== key) { L = [0]; for (let k = 1; k <= 256; k++) { const a = (k - 1) / 128 * Math.PI, b = k / 128 * Math.PI; L.push(L[k - 1] + Math.hypot(Rx * (Math.cos(b) - Math.cos(a)), Ry * (Math.sin(b) - Math.sin(a)))); } V.ellipse.L = L; V.ellipse.key = key; }
    const T = L[256], ang = (f) => { let s = (((f + 0.75) % 1) + 1) % 1 * T, lo = 0, hi = 256; while (hi - lo > 1) { const m = (lo + hi) >> 1; if (L[m] <= s) lo = m; else hi = m; } return (lo + (s - L[lo]) / (L[hi] - L[lo])) / 128 * Math.PI; };
    return (ell = { cx, cy, Rx, Ry, len: T, ang, at(f) { const t = ang(f); return [cx + Rx * Math.cos(t), cy + Ry * Math.sin(t)]; } });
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
    const dt = Math.max(S.dt, Math.min(0.3, S.t - (V.lines.t || S.t))); V.lines.t = S.t; lineK += (k - lineK) * (1 - Math.exp(-dt * (V.going ? 12 : 3.2)));
    if (lineK < 0.004) { if (lined) clearLine(); lineK = k ? lineK : 0; return; } showLine();
    x.setTransform(S.px, 0, 0, S.px, 0, 0); const m = 60; x.clearRect(e.cx - e.Rx - m, e.cy + S.oy - e.Ry - m, 2 * (e.Rx + m), 2 * (e.Ry + m)); x.globalAlpha = lineK; draw(x, e, lineK); x.globalAlpha = 1;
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
      a.addEventListener('click', () => { if (v.id !== V.id) ROOT.classList.add('v-chosen'); close(); V.go(v.id).then(() => ROOT.classList.remove('v-chosen')); });
    });
    const df = D.createElementNS(NS, 'svg'); df.setAttribute('width', 0); df.setAttribute('height', 0); df.style.position = 'absolute'; df.innerHTML = '<defs><path id="v-phi-open" d="' + PH.open + '"/></defs>'; D.body.appendChild(df);
    ringEl.parentNode.insertBefore(nav, ringEl.nextSibling);
    let on = false, turn = 0; const items = [...nav.children];
    function open() { on = true; V.chooser.since = performance.now(); nav.removeAttribute('inert'); nav.classList.add('on'); ROOT.classList.add('v-choosing'); b.setAttribute('aria-expanded', 'true'); items.forEach((a) => a.setAttribute('aria-pressed', String(a.dataset.v === V.id))); fetchAll(); if (V.portrait) V.portrait.make(); }
    /* the worlds are fetched while one chooses, one after the other, unless the visitor saves data: then only the one that is chosen.
       The one a pointer rests on, or that has the focus, is made ready */
    let got = false, near = 0; function fetchAll() { if (got || thrift()) return; got = true; all.reduce((p, v) => p.then(() => (V.defs[v.id] ? 0 : quiet())).then(() => V.load(v.id)).catch(() => {}), Promise.resolve()); }
    const quiet = () => new Promise((ok) => { (function look() { if (on || !(V.going || V.moving || performance.now() - stirred < 700)) ok(); else setTimeout(look, 300); })(); });
    const reach = (e) => { const a = e.target.closest && e.target.closest('button'); clearTimeout(near); if (!a || !on || thrift()) return; near = setTimeout(() => { if (on) V.load(a.dataset.v).then(() => { if (on) V.prepare(a.dataset.v); }).catch(() => {}); }, 140); };
    nav.addEventListener('pointerover', reach); nav.addEventListener('focusin', reach); b.addEventListener('pointerenter', () => { if (matchMedia('(hover: hover)').matches) setTimeout(() => { if (b.matches(':hover')) fetchAll(); }, 120); });
    function thrift() { const c = navigator.connection; return !!c && (c.saveData === true || /2g/.test(c.effectiveType || '')); }
    function close() { if (on) V.chooser.shut = performance.now(); on = false; nav.setAttribute('inert', ''); nav.classList.remove('on'); ROOT.classList.remove('v-choosing'); b.setAttribute('aria-expanded', 'false'); }
    V.chooser = { open, close, since: 0, shut: -1e9, get on() { return on; }, get turn() { return turn; }, set turn(v) { turn = v; } };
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
