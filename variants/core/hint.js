/* the hint. Each chamber of the descent asks for one gesture, and only its picture says which. Whoever stands before one for a
   while without finding it is helped, a little more each time:
     1  a hand that is not there makes the gesture, where it belongs on the picture and in the world's own stroke: a trace of
        whoever was here before
     2  a line is said, an old one, that gives the gesture away to who reads it well
     3  and under it, what to do
   What goes right puts all of it away, and whoever stops half way is helped again. An attempt that leads nowhere brings it nearer.

   A world may say, in its definition, `hint: { ink, rim, wide }`: the names of the two colours of the trace (--accent on --bg) and how
   wide its stroke is; and it dresses the words in its stylesheet (#v-say, .q the line, .do what to do). While the trace is drawn
   S.ghost is that hand, { x, y, down }, for a world whose matter gives way to the visitor's own; and a world that does not lay a
   picture out flat in its box gives `spot(p, u, v)`, where on the screen a place of the picture is, [x, y]; where that place is the
   middle of something round it may add how far that reaches to the side and up, [x, y, rx, ry], and the trace is laid on it. */
(function () {
  'use strict';
  const V = window.APHV, U = V.u, A = V.A, D = document, TAU = Math.PI * 2, clamp = U.clamp, MJ = (v) => A.MJ(clamp(v, 0, 1));
  const wait = { trace: 9, again: 6.5, line: 20, plain: 32 };   /* seconds without a step forward */
  /* at: where on the picture, across and down (tall: in the crop of a narrow page); r: how far round, in widths of the picture. The serpent's
     circle is the ring it lies in: the hand sets out from its jaws and closes it */
  const ASK = {
    ouroboros: { how: 'round', at: [0.355, 0.119], r: 0.2875, tall: [0.483, 0.098], rt: 0.3915, lies: 0.18, tilt: -0.04, from: 3.9, la: 'el', q: 'ξυνὸν ἀρχὴ καὶ πέρας', t: 'on a circle the beginning and the end are one', act: 'lead it round and round: draw circles' },
    hands: { how: 'hold', la: 'la', q: 'spiraculum vitae', t: 'the breath of life crosses from one finger to the other', act: 'press between the fingers, and hold' },
    scholar: { how: 'hold', at: [0.345, 0.42], la: 'la', q: 'lux in tenebris lucet', t: 'the light shines in the darkness', act: 'press, and hold the light on him' },
    tablet: { how: 'strike', at: [0.843, 0.62], la: 'la', q: 'suscipite o licteras', t: 'receive the letters, they are cut in stone', act: 'strike the tablet, again and again' },
    fortune: { how: 'round', at: [0.5, 0.516], r: 0.285, from: 4.71, la: 'la', q: 'regnabo, regno, regnavi', t: 'i shall reign, i reign, i have reigned', act: 'turn the wheel: draw circles' },
    veil: { how: 'draw', at: [0.5, 0.7], to: [0.5, 0.16], la: 'el', q: 'τὸν ἐμὸν πέπλον οὐδεὶς ἀπεκάλυψεν', t: 'no mortal has yet lifted my veil', act: 'press, and draw it upward' },
    alchemist: { how: 'strike', at: [0.692, 0.565], tall: [0.704, 0.645], la: 'la', q: 'labora et invenies', t: 'work, and you shall find', act: 'strike the flask, slowly, again and again' },
    sky: { how: 'hold', at: [0.16, 0.66], la: 'fr', q: 'où le ciel et la terre se touchent', t: 'where the sky and the earth touch', act: 'press against the edge, and hold' },
  };
  const LEN = { round: 5.6, hold: 4.6, strike: 3.2, draw: 4.1 }, UNIT = 2.9;   /* a unit of the doors' drawing in pixels: the hand is as large here as there */

  let who = '', stood = 0, base = 0, said = 0, t = -1, k = 0, rest = 0, trace = null, c = null, x = null, words = null, dark = null;

  /* ---------- the trace ---------- */
  const inks = () => { const h = (V.T && V.T.hint) || {}, s = getComputedStyle(D.body), of = (n, z) => s.getPropertyValue(n).trim() || z; return { ink: of(h.ink || '--accent', '#a11'), rim: of(h.rim || '--bg', '#eee'), w: h.wide || 6.5 }; };
  /* a stroke of the world's hand on a sheet of its own, with a rim of its ground so that it is seen on anything */
  function sheet(w, h, px, draw) { const cv = U.canvas(Math.ceil(w * px), Math.ceil(h * px)), g = cv.getContext('2d'); g.scale(px * UNIT, px * UNIT); draw(g); return cv; }
  function stroke(g, l, pts, w, seed, taper) {
    const p = new Path2D(A.brush(pts.map((q) => [q[0] / UNIT, q[1] / UNIT]), w / UNIT, seed, taper === undefined ? 0 : taper, 0.1));
    g.lineJoin = 'round'; g.strokeStyle = l.rim; g.lineWidth = 7 / UNIT; g.globalAlpha = 0.9; g.stroke(p); g.globalAlpha = 1; g.fillStyle = l.ink; g.fill(p);
  }
  function place(a) {
    const S = V.S, W = innerWidth, H = innerHeight, tall = H > W * 1.1, root = V.find('.chamber-root')[0], gap = root && root.dataset.gap;
    if (gap) { const [gx, gy] = gap.split(',').map(Number); return { x: gx, y: gy }; }
    const p = V.pictures.find((q) => q.kind === 'chamber' && !q.over), b = p ? p.box : { x: 0, y: S.oy, w: W, h: H }, w = V.world;
    const to = (at) => { const q = w && w.spot && p && w.spot(p, at[0], at[1]); return q ? { x: q[0], y: q[1] - S.oy, rx: q[2], ry: q[3] } : { x: b.x + b.w * at[0], y: b.y - S.oy + b.h * at[1] }; };
    const o = to((tall && a.tall) || a.at); o.r = b.w * ((tall && a.rt) || a.r || 0); if (a.to) o.to = to(a.to); return o;
  }
  function make(a) {
    const l = inks(), W = innerWidth, H = innerHeight, px = Math.min(2, devicePixelRatio || 1), o = place(a), z = { how: a.how, px, t: 0 }, m = 40;
    if (a.how === 'round') {
      const rx = Math.min(o.rx || o.r, W / 2 - 24), ry = o.rx && o.ry ? o.ry * rx / o.rx : a.lies ? Math.max(rx * a.lies, 46) : rx, tilt = o.rx ? 0 : a.tilt || 0, cx = clamp(o.x, rx + 20, W - rx - 20), cy = clamp(o.y, ry + 26, H - ry - 26);
      const at = (h) => { const q = 1 + 0.014 * Math.sin(2 * h + 0.6) + 0.011 * Math.sin(3 * h + 2), X = rx * q * Math.cos(h), Y = ry * q * Math.sin(h); return [cx + X - Y * tilt, cy + Y + X * tilt]; };
      Object.assign(z, { at, from: a.from, cx, cy, turn: (h) => { const b = Math.atan2(ry * Math.sin(h) + rx * Math.cos(h) * tilt, rx * Math.cos(h)); return b + Math.round((h - b) / TAU) * TAU; }, x: cx - rx - m, y: cy - ry - m - rx * Math.abs(tilt), w: 2 * rx + 2 * m, h: 2 * (ry + m + rx * Math.abs(tilt)) });
      const n = Math.round(clamp(rx * 0.6, 60, 200)); z.line = sheet(z.w, z.h, px, (g) => stroke(g, l, Array.from({ length: n + 1 }, (_, i) => at(a.from + TAU * i / n)).map((q) => [q[0] - z.x, q[1] - z.y]), l.w, 71));
    } else if (a.how === 'draw') {
      const p0 = [o.x, Math.min(o.y, H - 60)], p1 = [o.to.x, Math.max(o.to.y, 60)], bow = clamp(Math.abs(p1[1] - p0[1]) * 0.07, 8, 34), at = (h) => [p0[0] + (p1[0] - p0[0]) * h + bow * Math.sin(h * Math.PI) - bow * 0.5, p0[1] + (p1[1] - p0[1]) * h];
      const x0 = Math.min(p0[0], p1[0]) - m - bow, y0 = Math.min(p0[1], p1[1]) - m; Object.assign(z, { at, x: x0, y: y0, w: Math.abs(p1[0] - p0[0]) + 2 * (m + bow), h: Math.abs(p1[1] - p0[1]) + 2 * m });
      z.line = sheet(z.w, z.h, px, (g) => stroke(g, l, Array.from({ length: 49 }, (_, i) => at(i / 48)).map((q) => [q[0] - z.x, q[1] - z.y]), l.w * 1.15, 73, 0.04));
    } else {
      const R = a.how === 'hold' ? 34 : 46, cx = clamp(o.x, R + 26, W - R - 26), cy = clamp(o.y, R + 40, H - R - 40), e = R + 14; Object.assign(z, { at: () => [cx, cy], cx, cy, R, x: cx - e, y: cy - e, w: 2 * e, h: 2 * e });
      z.line = sheet(z.w, z.h, px, (g) => { if (a.how === 'hold') stroke(g, l, A.arc(e, e, R, -90, 270, 72), l.w * 0.85, 79);
        else for (let i = 0; i < 9; i++) { const b = (i + 0.24 * Math.sin(i * 2.4)) / 9 * TAU, r0 = R * 0.46, r1 = R * (0.78 + 0.2 * Math.sin(i * 4.1 + 1)); stroke(g, l, A.line(e + Math.cos(b) * r0, e + Math.sin(b) * r0, e + Math.cos(b) * r1, e + Math.sin(b) * r1, 10), l.w * 0.62, 83 + i, 0.3); } });
    }
    const s = 30, r = l.w * 0.98; z.dabs = s; z.dab = sheet(2 * s, 2 * s, px, (g) => stroke(g, l, A.arc(s, s, r / 2, 0, 360, 22), r, 89, 0));
    return z;
  }
  const soft = (v) => { const e = clamp(v, 0, 1); return e * e * (3 - 2 * e); }, run = (v) => { const e = clamp(v, 0, 1), b = 0.14; return e < b ? e * e / (2 * b * (1 - b)) : e > 1 - b ? 1 - (1 - e) * (1 - e) / (2 * b * (1 - b)) : (e - b / 2) / (1 - b); };   /* run: sets off and stops softly, and goes evenly between */
  /* one frame of it, h seconds after it began: false once it is over */
  function draw(z, h, alpha) {
    const { px, how } = z, full = () => x.drawImage(z.line, 0, 0), dab = (q, s, a) => { if (a <= 0) return; const d = z.dabs * s; x.globalAlpha = a; x.drawImage(z.dab, (q[0] - z.x - d) * px, (q[1] - z.y - d) * px, 2 * d * px, 2 * d * px); x.globalAlpha = 1; };
    const only = (g) => { x.globalCompositeOperation = 'destination-in'; x.fillStyle = g; x.fillRect(0, 0, c.width, c.height); x.globalCompositeOperation = 'source-over'; }, ghost = { x: 0, y: 0, down: false };
    const pie = (a0, span, tail) => { if (!x.createConicGradient) return; const g = x.createConicGradient(a0, (z.cx - z.x) * px, (z.cy - z.y) * px), s = clamp(span / TAU, 0.001, 0.985); g.addColorStop(0, tail ? 'rgba(0,0,0,0)' : '#000'); if (tail) g.addColorStop(s * 0.5, 'rgba(0,0,0,.42)'); g.addColorStop(s, '#000'); g.addColorStop(Math.min(1, s + 0.004), 'rgba(0,0,0,0)'); g.addColorStop(1, 'rgba(0,0,0,0)'); only(g); };
    x.setTransform(1, 0, 0, 1, 0, 0); x.clearRect(0, 0, c.width, c.height); let at = z.at(0), on = 1;
    if (V.calm) {   /* nothing moves: what the hand has done stands there for a while */
      full(); at = how === 'round' ? z.at(z.from) : z.at(how === 'draw' ? 1 : 0); dab(at, 1, 1); on = soft(h / 0.8) * (1 - soft((h - 3.8) / 0.8));
    } else if (how === 'round') {
      const e = run((h - 0.5) / 3.9), th = z.from + TAU * 2.15 * e, end = soft((h - 4.2) / 1), tail = Math.max(z.from, th - TAU * 0.8) + (th - Math.max(z.from, th - TAU * 0.8)) * end; at = z.at(th);
      if (th - tail > 0.02) { full(); pie(z.turn(tail), z.turn(th) - z.turn(tail), true); } dab(at, 1.7 - 0.7 * soft(h / 0.45), soft(h / 0.35) * (1 - soft((h - 4.5) / 0.7))); ghost.down = h > 0.4 && h < 4.5;
    } else if (how === 'hold') {
      const e = run((h - 0.7) / 2.5); if (e > 0) { full(); pie(-Math.PI / 2, TAU * e, false); } const press = soft((h - 0.4) / 0.3) * (1 - soft((h - 3.6) / 0.4)); dab(at, 1.9 - 0.9 * soft(h / 0.45) + 0.35 * press, soft(h / 0.35)); on = 1 - soft((h - 3.8) / 0.7); ghost.down = h > 0.4 && h < 3.7;
    } else if (how === 'strike') {
      const n = Math.floor(h / 0.95), q = h - n * 0.95; if (n < 3) { const b = (q - 0.2) / 0.6; if (b > 0 && b < 1) { const s = 0.66 + 0.5 * MJ(b * 0.5 + 0.5), w = c.width * s, y = c.height * s; x.globalAlpha = 1 - soft((b - 0.25) / 0.75); x.drawImage(z.line, (c.width - w) / 2, (c.height - y) / 2, w, y); x.globalAlpha = 1; } dab(at, q < 0.2 ? 2 - soft(q / 0.2) : 1 + 0.55 * soft((q - 0.42) / 0.4), n || q > 0.02 ? (q < 0.2 ? 0.25 + 0.75 * soft(q / 0.2) : 1 - 0.72 * soft((q - 0.42) / 0.4)) : 0); ghost.down = q > 0.18 && q < 0.4; } on = 1 - soft((h - 2.6) / 0.4);
    } else {
      const n = Math.floor(h / 1.95), q = h - n * 1.95; if (n < 2) { const e = run((q - 0.35) / 1), lag = soft((q - 1.1) / 0.6), g0 = z.at(e * (0.15 + 0.85 * lag)), g1 = z.at(e); at = g1; if (e > 0.01 && lag < 1) { full(); const g = x.createLinearGradient(0, (g0[1] - z.y) * px, 0, (g1[1] - z.y) * px); g.addColorStop(0, 'rgba(0,0,0,0)'); g.addColorStop(0.6, 'rgba(0,0,0,.8)'); g.addColorStop(1, '#000'); only(g); x.clearRect(0, 0, c.width, (g1[1] - z.y) * px); if (e < 0.995 || lag) x.clearRect(0, (g0[1] - z.y) * px, c.width, c.height); } dab(at, 1.7 - 0.7 * soft(q / 0.35), soft(q / 0.3) * (1 - soft((q - 1.35) / 0.45))); ghost.down = q > 0.3 && q < 1.4; }
    }
    c.style.opacity = (on * alpha).toFixed(3); ghost.x = at[0]; ghost.y = at[1] + V.S.oy; V.S.ghost = on * alpha > 0.05 ? ghost : null; return h < LEN[how];
  }
  function begin() {
    if (!c) { c = U.canvas(8, 8); c.id = 'v-trace'; c.setAttribute('aria-hidden', 'true'); x = c.getContext('2d'); D.body.appendChild(c); }
    trace = make(ASK[who]); const z = trace; c.width = Math.ceil(z.w * z.px); c.height = Math.ceil(z.h * z.px); Object.assign(c.style, { left: z.x + 'px', top: z.y + 'px', width: z.w + 'px', height: z.h + 'px', opacity: '0', display: 'block' }); t = 0; k = 1; dark = V.S.page;
  }
  function end() { t = -1; trace = null; V.S.ghost = null; if (c) { c.style.display = 'none'; c.width = c.height = 1; } }

  /* ---------- the words ---------- */
  function say(n) {
    if (n === said) return; said = n; const a = ASK[who];
    if (!n) { if (words) words.className = ''; return; }
    if (!words) { words = D.createElement('div'); words.id = 'v-say'; words.setAttribute('role', 'status'); words.innerHTML = '<p class="q"><i></i><b></b></p><p class="do"><b></b></p>'; D.body.appendChild(words); void words.offsetWidth; }
    const [q, w, d] = [words.querySelector('i'), words.querySelector('.q b'), words.querySelector('.do b')]; if (q.textContent !== a.q) { q.textContent = a.q; q.lang = a.la; w.textContent = a.t; d.textContent = ''; }
    if (n > 1) d.textContent = a.act; words.className = n > 1 ? 'one two' : 'one';
  }

  /* once a frame (V.frame) */
  function step(dt) {
    const S = V.S, here = V.T && S.route === 'descent' && D.documentElement.dataset.step === 'chamber' && !V.moving && !V.going && !(V.chooser && V.chooser.on) && ASK[S.chamber] ? S.chamber : '';
    if (here !== who) { say(0); who = here; stood = rest = 0; base = S.gesture; if (t >= 0 && !here) k = Math.min(k, 0.999); }
    if (who) {
      if (S.gesture < base) base = S.gesture; const far = S.gesture > base + 0.05;
      if (far || S.gesture > 0.985) { base = S.gesture; stood = rest = 0; say(0); if (t >= 0) k = Math.min(k, 0.999); } else stood += Math.min(dt, 0.1);
      if (stood > wait.plain) say(2); else if (stood > wait.line) say(1);
      if (t < 0 && stood > wait.trace && (rest -= dt) <= 0) begin();
    }
    if (t < 0) return;
    if (k < 1) k = Math.max(0, k - dt / 0.5); t += Math.min(dt, 0.05);   /* a frame that comes late waits, it does not skip */
    if (k <= 0) { end(); rest = 0; return; } if (dark !== S.page && trace && who) { const n = make(ASK[who]); if (n.w === trace.w && n.h === trace.h) trace = n; dark = S.page; }
    if (!draw(trace, t, k)) { end(); rest = wait.again; }
  }
  /* a press that leads nowhere */
  addEventListener('pointerdown', (e) => { if (who && stood < wait.trace && !(e.target.closest && e.target.closest('a,button'))) stood = Math.min(wait.trace - 0.6, stood + 2.4); }, { passive: true });
  addEventListener('resize', () => { if (t >= 0) { end(); rest = 0.6; } });
  V.hint = { step, wait, ASK, get said() { return said; }, get trace() { return t; } };
})();
