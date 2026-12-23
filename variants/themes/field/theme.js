/* field: the meadow of me.aphes.ist, with the φ planted in it. One field, and everything on this site is a place in it:
   the camera walks from one to the next through the grass, the seeds in the air come along, and when the eye closes the
   moon comes up where the sun went down and the seeds turn out to be fireflies. */
const FPS = +(V.q.get('fps') || 0), scale = () => +(V.q.get('scale') || 1);


function World(V, box) {
  const m = Meadow(box); if (!m) return Plain(box);
  const { clamp, mix, smooth, rng, ground, wind } = M;
  m.picture('phi', asset('phi.webp')); let flora = 0;
  const air = Air(m, 64, 30), weather = Weather(m), doors = Doors(), line = SeedLine(m), moss = Moss(m), held = U.held(FPS || 12), env = { m, air, weather };
  const places = {}, at = { id: '', go: 1, ms: 2300, from: null }; let nar = null, home = null, clocks = [], clk = 0, last = -1; const pace = [];
  const near = U.mover(0, 900), handK = U.mover(0, 700), leave = U.mover(1, 500);

  /* ---------- home ---------- */
  /* where a point of the screen seen from home stands in the meadow, z metres in front of the camera */
  function layout(S) {
    const n = S.w < 700 || S.w / S.vh < 0.8; if (n === nar && layout.w === S.w && layout.h === S.vh) return; const again = n !== nar; nar = n; layout.w = S.w; layout.h = S.vh;
    const f = m.sowHome(nar ? 'narrow' : 'wide'); home = { tufts: f.tufts, clocks: f.clocks, k: home ? home.k : 1, pose: f.home }; if (again && at.id === '' ) Object.assign(m.cam, f.home);
    const keep = Object.assign({}, m.cam); Object.assign(m.cam, f.home); plant(S); Object.assign(m.cam, keep);
  }
  function plant(S) {
    m.resize(S, scale()); m.basis(m.cam); const k = m.PR, spot = (x, y, z) => m.unproject(x * S.w * k, (S.oy + y * S.vh) * k, z);
    const list = nar ? [[0.315, 0.693, 0.55, 0.027, 11, 0.42], [0.86, 0.575, 1.2, 0.026, 12, 1]] : [[0.1146, 0.683, 0.55, 0.0285, 11, 0.42], [0.8403, 0.6055, 1.02, 0.0275, 12, 1]];
    clocks = list.map(([x, y, z, r, seed, soft]) => { const p = spot(x, y, z); return m.clock(p.x, p.z, p.y - ground(p.x, p.z), r, seed, { soft }); });
    const R = rng(77), c = S.center;
    m.clearing(home.tufts, (c.x + c.s * 0.499) * k, (c.y + c.s * 0.86) * k, c.s * 0.05 * k, 1.0, R, 0.2);
    /* the heads of seed stand free: nothing nearer hides them, and their stalks can be followed down into the grass, which
       closes behind them */
    for (const d of clocks) {
      const h = m.headAt(d); if (!m.project(h.x, h.y, h.z)) continue; const X = m.P.x, Y = m.P.y, z = m.P.z, r = d.r * m.P.s; m.bare(home.tufts, X, Y + r * 1.7, r * 1.15, z * 1.15, R, r * 1.6); m.bare(home.tufts, X, Y + r * 4.4, r * 0.4, z * 1.04, R, r * 2.4, 0.14);
      for (let i = 0; i < 104; i++) { const b = i < 50 ? 0.02 + 0.45 * R() : i < 90 ? -0.45 * R() * z : -0.10 * R() * z, x = d.x + (R() - 0.5) * (i < 90 ? 0.30 + 0.34 * (z + b) : 0.07), w = d.z + b, cell = 0.03 + 0.02 * R(); if (!m.project(x, ground(x, w), w)) continue; const s = m.P.s, free = b > 0 || Math.abs(m.P.x - X) > r * 0.4 + cell * s * 0.6, t = (m.P.y - Y - r * (free ? 1.3 + 2.6 * R() : 4.2 + 2.4 * R())) / s; if (t > 0.02) home.tufts.push(m.tuft(x, w, cell, Math.min(t, 0.26), (R() * 1e9) | 0)); }
    }
  }
  /* a ball of seeds on its stalk */
  function drawClocks() {
    for (const d of clocks) {
      const hc = m.headAt(d), st = m.stemPts(d, hc); if (!st) continue; const X = m.P.x, Y = m.P.y, z = m.P.z, R = d.r * m.P.s, on = m.seedsOnHead(d), gone = 1 - on.length / d.seeds.length, soft = mix(d.soft, 0, d.show || 0), blur = m.coc(z) * soft;
      if (z < 0.05 || X < -R * 2 || X > m.W + R * 2) continue; const w = Math.max(1.3, R * 0.10);
      m.stand(z, (p) => { p.ribbon(st[0], st[1], st[2], st[3], st[4], st[5], w * 1.5, w, [176, 196, 138], [230, 234, 206], 0.96); p.ribbon(st[0] + w * 0.42, st[1], st[2] + w * 0.36, st[3], st[4] + w * 0.30, st[5], w * 0.5, w * 0.34, [120, 148, 84], [172, 190, 136], 0.6); m.head(p, X, Y, R, on, gone); }, { blur, fine: true, last: true });
      if (d.g > 0) m.stand(z, (p) => { for (const s of d.seeds) { const t = m.travel(d, s); if (t <= 0 || t >= 1) continue; const e = t * t * 0.5 + t * 0.5; if (!m.project(hc.x + s.dx * d.r + 0.62 * s.L * e, hc.y + s.dy * d.r + s.lift * e * 0.55 + Math.sin(s.ph + t * 5) * 0.02 * t, hc.z + s.dz * d.r + 0.2 * e * s.sp)) continue; m.seedMark(p, m.P.x, m.P.y, clamp(0.011 * m.P.s, 2.2, 12), 0.5 * s.sp + Math.sin(t * 6 + s.ph) * 0.4, 1 - smooth(0.7, 1, t), 0.35 * (1 - m.night)); } }, { dst: 'D', blur: 0 });
    }
  }

  /* ---------- the way from one place to another ---------- */
  const place = (id) => places[id] || (PLACES[id] ? (places[id] = PLACES[id](m, env)) : null);
  const poseOf = (id) => { const p = id && place(id); return p ? p.pose(S) : home.pose; };
  function travel(S, dt) {
    const want = PLACES[S.route] ? S.route : '';
    if (want !== at.id) { at.from = Object.assign({}, m.cam); at.go = 0; at.was = at.id; at.id = want; const p = place(want); at.ms = (p && p.ms) || 2300; if (p && p.enter) p.enter(S); }
    if (!flora && (at.id || clk > 2.5)) { flora = 1; m.picture('flora', asset('flora.webp')); }   /* the plants of the places: fetched once home has been seen, or at once by who comes in elsewhere */
    at.go = V.hold || V.calm ? 1 : Math.min(1, at.go + dt * 1000 / at.ms);
    const to = poseOf(at.id), c = m.cam, e = U.MJ(at.go), arc = Math.sin(Math.PI * e);
    if (at.go >= 1) Object.assign(c, to); else { const f = at.from; for (const k in to) c[k] = mix(f[k], to[k], e); c.zf = 1 / mix(1 / f.zf, 1 / to.zf, U.MJ(clamp(at.go * 1.35 - 0.3))); const dip = Math.min(f.y, to.y, 0.3); c.y = Math.max(ground(c.x, c.z) + 0.05, c.y - arc * dip * 0.34); c.roll += arc * 0.05 * Math.sign(to.yaw - f.yaw || 1); }
    /* what one stands in is never quite still */
    const s = 1 - (V.calm ? 1 : 0), w = at.go; c.x += Math.sin(clk * 0.31) * 0.0045 * s * w; c.y += Math.sin(clk * 0.23 + 1) * 0.003 * s * w; c.roll += Math.sin(clk * 0.19 + 2) * 0.0035 * s * w;
    m.soften(arc * 0.75 * (at.go < 1 ? 1 : 0)); home.k = home.kk ? home.kk.at(at.id ? 0 : 1, dt) : 1;
    for (const id in places) { const p = places[id], q = p.q || (p.q = U.mover(0, 1900)); p.k = q.at(id === at.id ? 1 : 0, dt); if (p.tick) p.tick(S, dt, id === at.id); }
  }

  /* ---------- the eye: the sun goes down where it stood, and the moon comes up there ---------- */
  function sky(n) {
    const set = smooth(0, 0.52, n), up = smooth(0.48, 1, n); m.SUN.el = n < 0.5 ? mix(0.1, -0.16, set) : mix(-0.1, 0.17, up); m.light(n < 0.5 ? 1 - set * 0.4 : up, n < 0.5 ? 0 : up);
    let p = n <= 0 ? DAY : n >= 1 ? NIGHT : n < 0.5 ? mixPal(DAY, DUSK, n * 2) : mixPal(DUSK, NIGHT, n * 2 - 1);
    for (const id in places) { const q = places[id]; if (q.k > 0.01 && q.day) p = mixPal(p, mixPal(Object.assign({}, p, q.day), Object.assign({}, p, q.night), n), smooth(0.1, 0.9, q.k)); }
    m.tone(p, smooth(0.25, 0.95, n)); m.SUN.yaw = -0.5;
    /* where one looks up, the light is up there too, and it goes and comes at the edge that is nearest to it */
    for (const id in places) { const q = places[id]; if (q.k > 0.4 && q.sun) { const f = smooth(0.45, 0.95, q.k), d = m.SUN.el - (n < 0.5 ? 0.1 : 0.17); m.SUN.yaw = mix(m.SUN.yaw, q.sun.yaw, f); m.SUN.el = mix(m.SUN.el, q.sun.el + d * 4, f); } }
  }

  /* what the words and the marks need: mist under dark ones, shade under light ones */
  function veils(S) {
    const k = m.PR, out = [], h = 1 - Math.max(...Object.values(places).map((p) => p.k), 0), add = (r, o) => out.push(Object.assign({ x: r.left * k, y: r.top * k, w: r.width * k, h: r.height * k, k: 0.8, r: 46 * k, wash: 0.5, dark: false }, o));
    if (S.ring && h > 0.05) S.doors.forEach((d, i) => { const r = S.phone ? 13 : 22; add({ left: d.x - r, top: d.y - r, width: r * 2, height: r * 2 }, { k: (0.5 + (d.on ? 0.3 : 0)) * h, r: (S.phone ? 30 : 52) * k, wash: 0.36 }); });
    for (const q of V.marks()) if (q.name === 'door') add(q, { k: 0.9 * q.k, r: 96 * k, wash: 0.6 });
    for (const id in places) { const p = places[id]; if (p.k > 0.02 && p.veil) for (const q of p.veil(S, V.words(), V.marks())) { q.k *= p.k; add(q, q.o ? Object.assign({ k: q.k }, q.o) : { k: q.k }); } }
    for (const q of V.marks()) if (q.name !== 'door' && h > 0.05) add(q, { k: 0.72 * h, r: 120 * k, wash: 0.34, dark: true });
    if (V.chooser && V.chooser.on) add({ left: S.w * 0.2, top: S.oy + S.vh * 0.12, width: S.w * 0.6, height: S.vh * 0.76 }, { k: 0.75, r: 140 * k, wash: 0.5 });
    m.veiled(out);
  }

  /* when the page falls behind, the meadow is painted smaller: the middle one of the last frames says so */
  function tune(S, dt) {
    if (FPS || V.hold || document.hidden) return; pace.push(dt); if (pace.length < 48) return; const mid = pace.sort((a, b) => a - b)[24]; pace.length = 0;
    if (mid > 0.058 && m.QL > 0.56) { m.QL = Math.max(0.55, m.QL * 0.82); m.resize(S, scale()); }
  }
  function frame(S, dt, now) {
    clk += V.calm ? 0 : dt; travel(S, dt); tune(S, dt);
    const f = S.focus >= 0 ? S.doors[S.focus] : null, on = f && f.on, gust = weather.now;
    if (on && last !== S.focus) { last = S.focus; if (!at.id && m.B) { const k = m.PR, c = S.center, a = m.unproject((c.x + c.s * 0.5) * k, (c.y + c.s * 0.86) * k, 1.0), b = m.unproject(f.x * k, Math.max(f.y, S.h * 0.55) * k, 1.0); weather.breath(a.x, a.z, b.x, b.z, 1.15); } } if (!on) last = -1;
    const nearK = near.at(on && f.id === 'me' ? 1 : 0, dt);
    doors.step(S, dt, now, (d) => { const i = S.doors.indexOf(d); return V.calm ? 0 : Math.sin(clk * 1.25 + i * 1.7) * 0.035 + gust * 0.2 + (d.on ? Math.sin(clk * 2.6) * 0.05 + (d.x < S.w / 2 ? -0.09 : 0.09) : 0); });
    /* twelve pictures a second; while a page is scrolled what hangs on its words keeps up with them, and where nothing may move four are enough */
    const here = at.id && places[at.id], since = now - (frame.t || 0), up = here && here.live && S.scroll !== frame.s && since > 30, quiet = V.calm && at.go >= 1 && since < 240 && since > 0; if (!up && (quiet || !held(now))) return; frame.s = S.scroll;
    const step = Math.min(0.25, (now - (frame.t || now)) / 1000); frame.t = now; m.still = V.calm;
    m.tau = 3.7 + clk * 0.4; sky(S.night); weather.step(step, V.calm);
    /* the pointer goes through the grass like a hand */
    const p = S.ptr, k = m.PR, still = now - p.at > 2600; m.hand.vx = clamp((p.sx * k - m.hand.x) / 60, -0.8, 0.8); m.hand.x = p.sx * k; m.hand.y = p.sy * k; m.hand.r = 64 * k; m.hand.k = handK.at(p.seen && !still && !S.phone && !V.calm ? 1 : 0, step) * 0.8;
    /* the way out: the nearer dandelion comes to meet one, and lets some of its seeds go */
    const d = clocks[0]; if (d) { d.show = nearK; d.g = clamp(d.g + step * (on && f.id === 'me' ? 0.16 : -0.5), 0, 0.62); if (nearK > 0.001 && !at.id) { m.cam.zf = mix(m.cam.zf, 0.55, nearK); m.part({ x: d.x, z: d.z, k: nearK }); } else m.part(null); }
    /* the φ stands in the meadow until it sets out for its corner; there it is the page's own again */
    const away = smooth(0.01, 0.11, S.u), s = S.seal; V.sealSvg.style.opacity = away.toFixed(3); m.seal(away < 1 ? { x: s.x * k, y: s.y * k, s: s.s * k, z: 1.0, k: 1 - away * away, foot: 1 } : null);
    const list = Object.keys(places).map((id) => places[id]).filter((q) => q.k > 0.01);
    air.step(step, { wind: 0.05, gust, night: S.night, turn: 1, few: 1, heart: { x: (S.center.x + S.center.s / 2) * k, y: S.center.y * k + S.center.s * 0.86 * k }, goal: on && !at.id ? { x: f.x * k, y: f.y * k, r: (S.phone ? 34 : 58) * k, k: S.focusK, share: S.night > 0.5 ? 0.3 : 0.52 } : null });
    for (const q of list) for (const f of q.fields) if (!f.own) f.k = q.k;
    m.open([home].concat(...list.map((q) => q.fields)));
    if (home.k > 0.05) drawClocks(); if (away < 1) moss(S, s, 1 - away * away, clk, gust);
    for (const q of list) q.draw(S, q.k, step, clk);
    air.draw({ few: list.length ? mix(1, list[0].few === undefined ? 0.6 : list[0].few, list[0].k) : 1, sky: list.length && list[0].sky !== undefined && list[0].k > 0.5 ? list[0].sky : undefined });
    m.paint(); m.run(); veils(S); m.print(clk);
    if (!at.id || home.k > 0.1) V.lines((x, e) => line(x, e, clk, gust)); else V.lines(() => {});
  }
  const w = {
    resize(S) { layout(S); m.resize(S, scale()); for (const id in places) if (places[id].resize) places[id].resize(S); home.kk = home.kk || U.mover(at.id ? 0 : 1, 1700); },
    frame,
    still(x, W, H, S) { x.save(); x.setTransform(1, 0, 0, 1, 0, 0); x.imageSmoothingEnabled = true; x.drawImage(m.cv, 0, 0, W, H); x.restore(); },
    destroy() { V.sealSvg.style.opacity = ''; for (const id in places) if (places[id].end) places[id].end(); m.end(); },
  };
  return w;
}

/* without WebGL2: the same day and the same night, as two gradients */
function Plain(box) { box.classList.add('fd-plain'); return { frame() { V.lines(() => {}); }, resize() {}, destroy() {}, still(x, w, h) { const g = x.createLinearGradient(0, 0, 0, h); (S.dark ? [[0, '#0a1624'], [0.5, '#3a5a65'], [0.52, '#1f3a3c'], [1, '#040c10']] : [[0, '#b9c4c2'], [0.5, '#f4f5ee'], [0.52, '#a9c07e'], [1, '#3f6b2a']]).forEach(([a, c]) => g.addColorStop(a, c)); x.fillStyle = g; x.fillRect(0, 0, w, h); } }; }

V.define('field', { css: CSS, icons: PLANTS, world: World, brush: blade, stipple: patch, seal: SKIN, sound: SOUND, nightMs: 2900, ready: () => PHI.decode().catch(() => {}), arrive: overgrow, arriveMs: 3100, arriveFps: 14, takes: (kind) => ['chamber', 'leaf', 'figure', 'cover', 'viewer'].includes(kind) && !!PLACES[S.route], pictureMs: { chamber: [3600, 1900], leaf: [3000, 1700], cover: [1500, 800] } });
