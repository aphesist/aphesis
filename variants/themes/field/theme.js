/* field: the meadow of me.aphes.ist, with the φ planted in it. One field, and everything on this site is a place in it:
   the camera walks from one to the next through the grass, the seeds in the air come along, and when the eye closes the
   moon comes up where the sun went down and the seeds turn out to be fireflies. */
/* ?fps=: how many pictures of the meadow a second while it only stands in the wind (from 40 on: one on every frame); ?scale=: how large they are */
const FPS = +(V.q.get('fps') || 0), scale = () => +(V.q.get('scale') || 1);

function* World(V, box) {
  const m = yield* Meadow(box); if (!m) return Plain(box);
  const { clamp, mix, smooth, rng, ground } = M, STEP = FPS >= 40 ? 0 : 1 / (FPS || 12);
  const weather = Weather(m), air = Air(m, 64, 30), moss = Moss(m), doors = Doors(), line = SeedLine(box), env = { m, air, weather };
  const places = {}, at = { id: '', go: 1, ms: 2300, from: null }, home = { tufts: [], clocks: [], k: 1, kk: U.mover(1, 1700), pose: m.LAYOUTS.wide.home, key: '' }; let clocks = [], clk = 0, last = -1, ready = false;
  const near = U.mover(0, 900), handK = U.mover(0, 700), ringK = U.mover(0, 500), html = document.documentElement, sizeKey = (S) => [S.w, S.vh, S.oy, S.phone].join(), m0 = Object.assign({}, home.pose);
  m.picture('phi', asset('phi.webp')); yield;

  /* ---------- home ---------- */
  /* the meadow as it is seen from home by a page of this size: sown beside the one on show, and put in its place in one go */
  function* settle(S) {
    const key = sizeKey(S), n = S.w < 700 || S.w / S.vh < 0.8; if (key === home.key) return; m.resize(S, scale());
    const f = yield* m.sowHome(n ? 'narrow' : 'wide'), T = f.tufts, seen = (fn) => m.from(f.pose, fn), k = m.PR, R = rng(77), c = S.center;
    /* where a point of the screen seen from home stands in the meadow, z metres in front of the camera */
    const list = n ? [[0.315, 0.693, 0.55, 0.027, 11, 0.42], [0.86, 0.575, 1.2, 0.026, 12, 1]] : [[0.1146, 0.683, 0.55, 0.0285, 11, 0.42], [0.8403, 0.6055, 1.02, 0.0275, 12, 1]];
    const heads = seen(() => list.map(([x, y, z, r, seed, soft]) => { const p = m.unproject(x * S.w * k, (S.oy + y * S.vh) * k, z); return m.clock(p.x, p.z, p.y - ground(p.x, p.z), r, seed, { soft }); }));
    const each = function* (fn) { for (let i = 0; i < T.length; i += 2500) { const l = T.slice(i, i + 2500); seen(() => fn(l)); yield; } };
    yield* each((l) => m.clearing(l, (c.x + c.s * 0.499) * k, (c.y + c.s * 0.86) * k, c.s * 0.05 * k, 1.0, R, 0.2));
    /* the heads of seed stand free: nothing nearer hides them, and their stalks can be followed down into the grass, which
       closes behind them */
    for (const d of heads) {
      const q = seen(() => { const h = m.headAt(d); return m.project(h.x, h.y, h.z) ? { X: m.P.x, Y: m.P.y, z: m.P.z, r: d.r * m.P.s } : null; }); if (!q) continue; const { X, Y, z, r } = q;
      yield* each((l) => m.bare(l, X, Y + r * 1.7, r * 1.15, z * 1.15, R, r * 1.6)); yield* each((l) => m.bare(l, X, Y + r * 4.4, r * 0.4, z * 1.04, R, r * 2.4, 0.14));
      seen(() => { for (let i = 0; i < 104; i++) { const b = i < 50 ? 0.02 + 0.45 * R() : i < 90 ? -0.45 * R() * z : -0.10 * R() * z, x = d.x + (R() - 0.5) * (i < 90 ? 0.30 + 0.34 * (z + b) : 0.07), w = d.z + b, cell = 0.03 + 0.02 * R(); if (!m.project(x, ground(x, w), w)) continue; const s = m.P.s, free = b > 0 || Math.abs(m.P.x - X) > r * 0.4 + cell * s * 0.6, t = (m.P.y - Y - r * (free ? 1.3 + 2.6 * R() : 4.2 + 2.4 * R())) / s; if (t > 0.02) T.push(m.tuft(x, w, cell, Math.min(t, 0.26), (R() * 1e9) | 0)); } }); yield;
    }
    heads.forEach((d, i) => { d.head = m.sowHead(d.seeds, i); }); clocks = heads; Object.assign(home, { tufts: T, clocks: f.clocks, pose: f.pose, key }); m.lay(home);
  }
  /* a ball of seeds on its stalk. When one comes home it comes up out of the grass, and it sinks into it again behind whoever goes. The way home may lead right
     through it: so near to the lens it is no more than a haze, and whole again long before the half metre from which it is seen at home */
  function drawClocks() {
    clocks.forEach((d, i) => {
      const up = smooth(0.05 + i * 0.12, 0.70 + i * 0.12, home.k); if (up < 0.02) return; const hc = m.headAt(d); hc.x = mix(d.x, hc.x, up); hc.y = mix(d.y, hc.y, up); hc.z = mix(d.z, hc.z, up);
      const st = m.stemPts(d, hc); if (!st) return; const a = Math.min(1, up * 6) * smooth(0.05, 0.42, st[6]), X = m.P.x, Y = m.P.y, z = m.P.z, R = d.r * m.P.s * mix(0.35, 1, up), soft = mix(d.soft, 0, d.show || 0), blur = m.coc(z) * soft;
      if (a < 0.004 || X < -R * 2 || X > m.W + R * 2) return; const w = Math.max(1.3, R * 0.10);
      m.stand(z, (p) => { p.ribbon(st[0], st[1], st[2], st[3], st[4], st[5], w * 1.5, w, [176, 196, 138], [230, 234, 206], 0.96 * a); p.ribbon(st[0] + w * 0.42, st[1], st[2] + w * 0.36, st[3], st[4] + w * 0.30, st[5], w * 0.5, w * 0.34, [120, 148, 84], [172, 190, 136], 0.6 * a); m.head(p, X, Y, R, d.head, d.g, false, a); }, { blur, fine: true, last: true });
    });
  }
  /* the seeds that a gust, or a hand that reaches for the way out, has taken from them */
  function flown(p) {
    for (const d of clocks) { if (d.g <= 0) continue; const hc = m.headAt(d); m.soft('D', 0, () => { for (const s of d.seeds) { const t = m.travel(d, s); if (t <= 0 || t >= 1) continue; const e = t * t * 0.5 + t * 0.5; if (!m.project(hc.x + s.x * d.r + 0.62 * s.L * e, hc.y + s.y * d.r + s.lift * e * 0.55 + Math.sin(s.ph + t * 5) * 0.02 * t, hc.z + s.z * d.r + 0.2 * e * s.sp)) continue; p.seed(m.P.x, m.P.y, clamp(0.011 * m.P.s, 2.2, 12), 0.5 * s.sp + Math.sin(t * 6 + s.ph) * 0.4, 1 - smooth(0.7, 1, t), 0.35 * (1 - m.night)); } }); }
  }

  /* ---------- the way from one place to another ---------- */
  /* a place is there at once, as somewhere to walk to; what grows in it is sown while one is on the way, or before (later), and shows itself when its programs
     are ready too */
  const place = (id) => places[id] || (PLACES[id] ? (places[id] = Object.assign(PLACES[id](m, env), { id, k: 0, turn: 0, key: '', q: U.mover(0, 1900), came: 0, up: U.mover(0, 700), words: [] })) : null);
  /* whether the page that is there is the one of this place: it comes later than one sets out for it, and is taken away a second after it has been left, in the
     middle of the way. So a place keeps what it knew of its page until it is out of sight itself, and what belongs to the page comes up after it (came) */
  const paged = (id) => html.dataset.sec === (id === 'descent' ? 'experimental' : id);
  function* build(p, S) {
    const key = sizeKey(S), mine = ++p.turn; if (p.key === key) return; m.ask(p.kinds || []); const g = p.make(S); let r = g.next();
    while (!r.done) { const x = yield r.value; if (mine !== p.turn) return; r = g.next(x); } yield* m.warm(p.kinds || []); if (mine === p.turn) p.key = key;
  }
  const poseOf = (id) => { const p = id && place(id); return p ? p.pose(S) : home.pose; };
  function walk(S, dt) {
    const want = PLACES[S.route] ? S.route : '';
    if (want !== at.id) { at.from = Object.assign({}, m0); at.go = 0; at.id = want; const p = place(want); at.ms = (p && p.ms) || 2300; if (p && p.enter) p.enter(S); if (p && p.key !== sizeKey(S)) work.push(V.work(build(p, S), { now: true })); }
    if (at.id && !m.pics.flora) m.picture('flora', asset('flora.webp'));   /* the plants of the places: fetched at once by who comes in elsewhere than at home, else when home has been seen */
    at.go = atOnce() || V.calm ? 1 : Math.min(1, at.go + dt * 1000 / at.ms); home.k = home.kk.at(at.id ? 0 : 1, dt);
    for (const id in places) { const p = places[id]; p.k = p.key ? p.q.at(id === at.id ? 1 : 0, dt) : 0; p.came = p.up.at(paged(id) || (p.k > 0 && p.came > 0) ? 1 : 0, dt); if (p.step && p.k > 0) p.step(S, dt, clk, id === at.id); }
  }
  /* where the camera is at the time t. What one stands in is never quite still */
  function aim(S, t, reach) {
    const to = poseOf(at.id), c = m.cam, e = U.MJ(at.go), arc = Math.sin(Math.PI * e), w = V.calm ? 0 : at.go;
    if (at.go >= 1) Object.assign(c, to); else { const f = at.from; for (const k in to) c[k] = mix(f[k], to[k], e); c.zf = 1 / mix(1 / f.zf, 1 / to.zf, U.MJ(clamp(at.go * 1.35 - 0.3))); const dip = Math.min(f.y, to.y, 0.3); c.y = Math.max(ground(c.x, c.z) + 0.05, c.y - arc * dip * 0.34); c.roll += arc * 0.05 * Math.sign(to.yaw - f.yaw || 1); }
    c.x += Math.sin(t * 0.31) * 0.0045 * w; c.y += Math.sin(t * 0.23 + 1) * 0.003 * w; c.roll += Math.sin(t * 0.19 + 2) * 0.0035 * w; Object.assign(m0, c); if (reach > 0.001 && !at.id) c.zf = mix(c.zf, 0.55, reach);
    m.soften(at.go < 1 ? arc * 0.75 : 0); m.basis(c);
  }

  /* ---------- the eye: the sun goes down where it stood, and the moon comes up there ---------- */
  let skyKey = '';
  function sky(n, list) {
    const key = n + list.map((q) => q.id + q.k).join(); if (key === skyKey) return; skyKey = key;
    const set = smooth(0, 0.52, n), up = smooth(0.48, 1, n); m.SUN.el = n < 0.5 ? mix(0.1, -0.16, set) : mix(-0.1, 0.17, up); m.light(n < 0.5 ? 1 - set * 0.4 : up, n < 0.5 ? 0 : up);
    let p = n <= 0 ? DAY : n >= 1 ? NIGHT : n < 0.5 ? mixPal(DAY, DUSK, n * 2) : mixPal(DUSK, NIGHT, n * 2 - 1);
    for (const q of list) if (q.day) p = mixPal(p, mixPal(Object.assign({}, p, q.day), Object.assign({}, p, q.night), n), smooth(0.1, 0.9, q.k));
    m.tone(p, smooth(0.25, 0.95, n)); m.SUN.yaw = -0.5;
    /* where one looks up, the light is up there too, and it goes and comes at the edge that is nearest to it */
    for (const q of list) if (q.k > 0.4 && q.sun) { const f = smooth(0.45, 0.95, q.k), d = m.SUN.el - (n < 0.5 ? 0.1 : 0.17); m.SUN.yaw = mix(m.SUN.yaw, q.sun.yaw, f); m.SUN.el = mix(m.SUN.el, q.sun.el + d * 4, f); }
  }

  /* what the words and the marks need: mist under dark ones, shade under light ones */
  function veils(S, list) {
    const k = m.PR, out = [], h = 1 - Math.max(...list.map((p) => p.k), 0), add = (r, o) => out.push(Object.assign({ x: r.left * k, y: r.top * k, w: r.width * k, h: r.height * k, k: 0.8, r: 46 * k, wash: 0.5, dark: false }, o));
    if (ringK.v > 0.01 && h > 0.05) S.doors.forEach((d) => { const r = S.phone ? 13 : 22; add({ left: d.x - r, top: d.y - r, width: r * 2, height: r * 2 }, { k: (0.5 + (d.on ? 0.3 : 0)) * h * ringK.v, r: (S.phone ? 30 : 52) * k, wash: 0.36 }); });
    const marks = V.marks(); for (const q of marks) if (q.name === 'door') add(q, S.night > 0.5 ? { k: 0.9 * q.k, r: 66 * k, rx: 210 * k, wash: 0.44, dark: true } : { k: 0.9 * q.k, r: 96 * k, wash: 0.6 });   /* by night a level bank of cloud: as round as the mist of the day it would be a dark block in the sky */
    /* what is playing is written dark by day, where the other signs of the site are light: there it has mist behind it, and not shade (S.night: until its words have changed) */
    const own = (q, o) => (q.name === 'player' && S.night < 0.71 && at.id !== 'descent' ? Object.assign(o, { dark: false, wash: 0.62 }) : o);
    /* the marks in the corners are always there, the words of a place come and go with its page. The φ needs nothing behind it: it has a rim of its own */
    for (const p of list) { if (paged(p.id)) p.words = V.words(); if (p.k > 0.02 && p.veil) for (const q of p.veil(S, p.words, marks)) { q.k *= p.k * (q.name ? 1 : p.came); add(q, own(q, q.o ? Object.assign({ k: q.k }, q.o) : { k: q.k })); } }
    for (const q of marks) if (q.name !== 'door' && q.name !== 'seal' && h > 0.05) add(q, own(q, { k: 0.72 * h, r: 120 * k, wash: 0.34, dark: true }));
    if (V.chooser && V.chooser.on) add({ left: S.w * 0.24, top: S.oy + S.vh * 0.14, width: S.w * 0.52, height: S.vh * 0.58 }, { k: 0.78, r: 0.3 * S.vh * k, rx: 0.36 * S.w * k, wash: 0.5 });   /* the φs of the worlds stand in a mist that has no sides */
    m.veiled(out);
  }

  /* ---------- a picture, and what is shown between one and the next ---------- */
  const shown = { from: 0, to: 0, made: -1e9, veil: -1e9, key: '', hand: [0, 0], moving: true, scroll: 0 }; let list = [];
  /* the meadow as it is `later` seconds from now. In steps for the first one, which is painted while the world before is still on show; else in one go */
  const picture = (...a) => { const g = pictured(...a); while (!g.next().done); };
  function* pictured(S, later, reach) {
    const t = clk + later, k = m.PR, s = S.seal, away = smooth(0.01, 0.11, S.u), d = clocks[0]; m.tau = 3.7 + t * 0.4; weather.look(later); aim(S, t, reach); sky(S.night, list);
    /* the way out: the nearer dandelion comes to meet one, and lets some of its seeds go */
    m.part(d && reach > 0.001 && !at.id ? { x: d.x, z: d.z, k: reach } : null);
    /* the φ stands in the meadow until it sets out for its corner; there it is the page's own again */
    m.seal(away < 1 ? { x: s.x * k, y: s.y * k, s: s.s * k, z: 1.0, k: 1 - away * away, foot: 1 } : null); m.fires(air.lit(later));
    for (const q of list) for (const f of q.fields) if (!f.own) f.k = q.k; m.open([home].concat(...list.map((q) => q.fields)), later); yield;
    if (home.k > 0.05) drawClocks(); if (away < 1) moss.draw(S, { x: s.x * k, y: s.y * k, s: s.s * k }, 1 - away * away, t, weather.now); for (const q of list) q.draw(S, q.k, t, later); yield* m.develop(t % 1000, V.calm ? 0 : 1);
    m.tau = 3.7 + clk * 0.4; weather.look(0); aim(S, clk, reach);
  }
  const few = () => list.reduce((a, q) => a * mix(1, q.few === undefined ? 0.6 : q.few, q.k), 1);
  /* how dark a seed is against what is behind it: v as the horizon says, or as the place has it that one is in */
  const against = (v) => { for (const q of list) if (q.sky !== undefined) v = mix(v, q.sky, smooth(0.25, 0.75, q.k)); return v; };
  /* the fireflies gather about a door that is reached for; over its name they are dark, or it could not be read */
  const named = () => { if (S.focus < 0) return; const q = V.marks().find((o) => o.name === 'door'), k = m.PR; return q && ((x, y) => 1 - q.k * (1 - smooth(8, 44, Math.hypot(Math.max(q.left - x / k, 0, x / k - q.left - q.width), Math.max(q.top - y / k, 0, y / k - q.top - q.height))))); };
  function fly(p) { if (home.k > 0.05) flown(p); for (const q of list) if (q.fly) q.fly(p, S, q.k, clk); const o = list.find((q) => q.free); air.draw(p, against, (o && o.free(S)) || named()); }

  function frame(S, dt, now) {
    const calm = V.calm; clk += calm ? 0 : dt; walk(S, dt); ringK.at(S.ring ? 1 : 0, dt); weather.step(dt, calm); list = Object.values(places).filter((q) => q.k > 0.01);
    const f = S.focus >= 0 ? S.doors[S.focus] : null, on = !!(f && f.on), me = on && f.id === 'me', k = m.PR, c = S.center, d = clocks[0], reach = near.at(me ? 1 : 0, dt); aim(S, clk, reach);
    if (on && last !== S.focus) { last = S.focus; if (!at.id) { const a = m.unproject((c.x + c.s * 0.5) * k, (c.y + c.s * 0.86) * k, 1.0), b = m.unproject(f.x * k, Math.max(f.y, S.h * 0.55) * k, 1.0); weather.breath(a.x, a.z, b.x, b.z, 1.15); } } if (!on) last = -1;
    if (d) { d.show = reach; d.g = clamp(d.g + dt * (me ? 0.16 : -0.5), 0, 0.62); }
    const gust = weather.now, lively = gust > 0.01 || S.focusK > 0; doors.step(S, dt, now, lively, (o, i) => (calm ? 0 : Math.sin(clk * 1.25 + i * 1.7) * 0.035 + gust * 0.2 + (o.on ? Math.sin(clk * 2.6) * 0.05 + (o.x < S.w / 2 ? -0.09 : 0.09) : 0)));
    const away = smooth(0.01, 0.11, S.u).toFixed(3); if (away !== frame.away) { frame.away = away; V.sealSvg.parentNode.style.setProperty('--away', away); }
    /* the pointer goes through the grass like a hand, and so does the hand of who was here before (the hint of the descent) */
    const p = S.ptr, gh = S.ghost, h = m.hand, x = (gh ? gh.x : p.sx) * k, y = (gh ? gh.y : p.sy) * k; if (dt > 0) h.vx = mix(clamp((x - h.x) / dt / 720, -0.8, 0.8), h.vx, Math.exp(-dt * 24)); h.x = x; h.y = y; h.r = 64 * k; h.k = handK.at((gh ? gh.down : p.seen && now - p.at <= 2600 && !S.phone) && !calm ? 1 : 0, dt) * 0.8;
    air.step(dt, { wind: 0.05, gust, night: S.night, few: few(), heart: { x: (c.x + c.s / 2) * k, y: (c.y + c.s * 0.86) * k }, goal: on && !at.id ? { x: f.x * k, y: f.y * k, r: (S.phone ? 34 : 58) * k, k: S.focusK, share: S.night > 0.5 ? 0.3 : 0.52 } : null });

    /* How soon the next picture is wanted: on this frame while anything large is on its way or a hand goes through the grass; when a front
       of wind crosses the field, before its fastest tip has gone a pixel; else twelve times a second */
    const q = shown.hand, live = at.id && places[at.id], key = [at.go, S.u, S.night, home.k, ringK.v, reach, d && d.g, h.k, S.focusK, V.pictures.map((o) => o.id + ',' + o.k + ',' + o.version).join(), list.map((o) => o.k + ',' + o.came + (o.mark ? o.mark(S) : '')).join(), live && live.live ? S.scroll : 0, V.chooser && V.chooser.on].join(';');
    const moving = key !== shown.key || (h.k > 0.01 && Math.abs(h.x - q[0]) + Math.abs(h.y - q[1]) > 0.08) || V.hold; shown.key = key; shown.moving = moving; const v = list.reduce((a, o) => Math.max(a, o.pace ? o.pace() * o.k : 0), weather.pace()), step = moving || v > 48 ? 0 : v > 0 ? Math.min(STEP, 1.2 / v) : STEP; let later = -1;
    if (calm ? moving || m.wake || now - shown.made >= 240 : !step || !m.prints) later = 0; else if (!calm && clk >= shown.to) later = clk - shown.to < step ? shown.to + step - clk : step;
    if (moving || now - shown.veil > 480) { if (later >= 0) { shown.veil = now; veils(S, list); } }
    if (later >= 0) { shown.from = !later ? clk : clk - shown.to < step ? shown.to : clk; shown.to = clk + later; shown.made = now; q[0] = h.x; q[1] = h.y; picture(S, later, reach); }
    m.show(shown.to > shown.from ? clamp((clk - shown.from) / (shown.to - shown.from)) : 1, calm ? 0 : Math.floor(clk * 12) % 97 * 13.7, fly);
    line.step(S, clk, gust, m.horizon().y / k, lively || later >= 0);
  }

  /* what is sown for one size of the page is sown again for another, while the old one is still on show; first what one looks at */
  let laid = '', work = [];
  function* fit(S) { yield* settle(S); const p = at.id && place(at.id); if (p) yield* build(p, S); }
  function* rest(S) { for (const id in PLACES) if (id !== at.id) { yield* build(place(id), S); yield; } }
  const again = (S) => { laid = sizeKey(S); work.forEach((j) => j.stop()); work = [V.work(fit(S), { now: true }), V.work(rest(S), { calm: true })]; };
  return {
    frame,
    resize(S) { m.resize(S, scale()); if (ready && laid !== sizeKey(S)) again(S); },
    *ready(S) {
      yield* settle(S); yield* moss.grow(); laid = sizeKey(S); if (PLACES[S.route]) { m.picture('flora', asset('flora.webp')); yield* build(place(S.route), S); yield m.pics.flora.come; }
      yield m.pics.phi.come; yield* line.ready(); yield* m.first(); Object.assign(m0, home.pose); ready = true; yield 0; yield* pictured(S, 0, 0);
    },
    *later(S) { yield* m.first(); m.picture('flora', asset('flora.webp')); yield m.pics.flora.come; yield* rest(S); },
    read(S, now) { const on = shown.moving || S.scroll !== shown.scroll; shown.scroll = S.scroll; for (const id in places) { const q = places[id], there = paged(id); if (q.read && (there || (q.asked && q.k <= 0.01))) q.read(now, on || !there); if (there || q.k <= 0.01) q.asked = there; } },   /* asked once more when nothing of it is seen any longer: then it lets go of what was the page's */
    spot: (p) => place('descent').spot(S, p),
    still(x, W, H, S) { m.still(); x.save(); x.setTransform(1, 0, 0, 1, 0, 0); x.imageSmoothingEnabled = true; x.drawImage(m.cv, 0, 0, W, H); if (line.on) { const p = line.put, a = W / S.w, b = H / S.h; line.still(); x.drawImage(line.cv, p.x * a, p.y * b, p.w * a, p.h * b); } x.restore(); },
    destroy() { V.sealSvg.parentNode.style.removeProperty('--away'); for (const id in places) if (places[id].end) places[id].end(); work.forEach((j) => j.stop()); line.end(); m.end(); },
  };
}

/* without WebGL2: the same day and the same night, as two gradients */
function Plain(box) { box.classList.add('fd-plain'); return { frame() { V.lines(() => {}); }, resize() {}, destroy() {}, still(x, w, h) { const g = x.createLinearGradient(0, 0, 0, h); (S.dark ? [[0, '#0a1624'], [0.5, '#35545f'], [0.52, '#1f3a3c'], [1, '#040c10']] : [[0, '#c3cdc9'], [0.5, '#f4f5ee'], [0.52, '#e4ebcd'], [1, '#bfd096']]).forEach(([a, c]) => g.addColorStop(a, c)); x.fillStyle = g; x.fillRect(0, 0, w, h); } }; }

V.define('field', { css: CSS, icons: PLANTS, world: World, brush: blade, stipple: patch, seal: SKIN, hint: { ink: '--pollen', rim: '--sod', wide: 6.5 }, sound: SOUND, nightMs: 2900, turn: 0.71, veil: { ms: 3100, make: Overgrown }, takes: (kind) => ['chamber', 'leaf', 'figure', 'cover', 'viewer'].includes(kind) && !!PLACES[S.route], pictureMs: { chamber: [3600, 1900], leaf: [3000, 1700], cover: [1500, 800] } });
