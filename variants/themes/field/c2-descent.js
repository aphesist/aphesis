/* ---------- descent: above the grass, looking straight down ----------
   The blades lie back in a ring round a burrow, and the burrow is the door. Winged seeds come turning down into it, and
   something that lives there looks up. One goes in after it: the wall goes by, then there is bare earth, and out of the
   earth grows grass that was sown under a picture: pale where the light fell on it, deep where it did not. */
PLACES.descent = (m, env) => {
  const { mix, smooth, clamp, rng } = M, PITCH = -1.5, hx = 0.3, hz = 2.2, gy = M.ground(hx, hz), fy = Math.sin(PITCH), fz = Math.cos(PITCH), HIGH = 1.15, END = 1.7;
  /* what single pictures need: how much of what is small in them is brought out, how bright, how much of their half-light, how long the blades are */
  const OWN = { veil: { sharp: 1.7 }, hands: { sharp: 1.45 }, tablet: { sharp: 2, blade: 14.5 }, alchemist: { sharp: 1.9, gain: 1.18, gam: 0.6, blade: 15.5 } };
  const dive = U.mover(0, 2700), bold = U.mover(0, 900), html = document.documentElement, field = { tufts: [], k: 1, own: true }, eyes = { t: 2, x: 0, y: 0, near: 0 }; let dv = 0, R0 = 0.14, wet = null;
  /* how far above the rim one is: from as high as a person looks down, to a hand's breadth from the end of it */
  const above = () => mix(HIGH, -END + R0 * 0.86, dv);
  const pose = () => { const h = Math.max(0.06, above()); return { x: hx, y: gy - fy * h, z: hz - fz * h, yaw: 0, pitch: PITCH, roll: -0.03 + 0.9 * dv * dv, zf: h, ap: 0.8 }; };
  function* make(S) {
    const R = rng(5), out = [], F = m.F / m.PR, door = V.find('#door')[0], s = door ? door.getBoundingClientRect().width : clamp(Math.min(S.w, S.h) * 0.3, 128, 232), r0 = s * 0.44 / F * HIGH;
    const ex = S.w / 2 / F * HIGH * 1.22 + 0.1, ez = S.h / 2 / F * HIGH * 1.22 + 0.1, add = (x, z, cell, hgt) => {
      const dx = x - hx, dz = z - hz, r = Math.hypot(dx, dz) || 1e-3, lay = smooth(r0 * 4.4, r0 * 1.15, r), a = Math.atan2(dz, dx) + 0.62 * lay + (R() - 0.5) * 0.5 * (1.2 - lay), t = m.tuft(x, z, cell, hgt * mix(1, 0.72, lay), (R() * 1e9) | 0, { tx: Math.cos(a) * (0.98 * lay + 0.12), tz: Math.sin(a) * (0.98 * lay + 0.12), ty: mix(0.95, 0.2, lay) }); t.lit = clamp(mix(t.lit, 0.5, 0.45) + 0.16 * lay - (dx * 0.55 + dz * -0.85) / r * -0.13 * lay + 0.10 - 0.2 * smooth(r0 * 1.5, r0 * 0.95, r), 0, 1); out.push(t); };
    for (let z = -ez; z < ez; z += 0.05) { for (let x = -ex; x < ex; x += 0.05) { const X = hx + x + (R() - 0.5) * 0.05, Z = hz + z + (R() - 0.5) * 0.05; if (Math.hypot(X - hx, Z - hz) > r0 * 1.12) add(X, Z, 0.05, 0.10 + 0.14 * R()); } yield; }
    for (let i = 0; i < 5; i++) { const r = r0 * (1.02 + i * 0.26), n = Math.round(r * 210); for (let j = 0; j < n; j++) { const a = (j + R() * 0.8) / n * Math.PI * 2, q = r * (1 + (R() - 0.5) * 0.16); add(hx + Math.cos(a) * q, hz + Math.sin(a) * q, 0.035, 0.13 + 0.07 * R()); } }
    R0 = r0; field.tufts = out; m.lay(field);
  }
  /* the winged seeds: each comes down as they do, once every few seconds, and lands where the door is */
  const seeds = Array.from({ length: 6 }, (_, i) => ({ t: i / 6, T: 6.4 + i * 0.9, a: i * 2.4, w: 7 + (i % 3) * 1.3, p: i * 1.3, s: i % 2 ? 1 : -1 }));
  function falling(clk, k) {
    const h = above(), sz = 0.062, l = []; for (const q of seeds) {
      const u = ((clk / q.T + q.t) % 1), y = mix(HIGH * 0.94, -0.22, u), z = h - y; if (z < 0.07 || h < 0.1) continue; const off = R0 * (0.30 + 2.9 * Math.pow(1 - u, 1.6)), b = q.a + u * 2.2 * q.s, X = hx + Math.cos(b) * off, Z = hz + Math.sin(b) * off * 0.8;
      if (!m.project(X, gy + y, Z)) continue; const dark = smooth(0.03, -0.2, y), a = k * smooth(0, 0.05, u) * (1 - dark); if (a > 0.02) l.push({ z, a, x: m.P.x, y: m.P.y, L: sz * m.P.s, th: clk * q.w * q.s + q.p, s: q.s, lit: 1.12 - 0.3 * u });
    }
    for (const q of l.sort((a, b) => b.z - a.z)) m.soft('D', m.coc(q.z) * 0.45, (p) => { const f = FLORA.spin0; for (const g of [0.42, 0.22, 0]) { const t = q.th - g * q.s, ux = Math.sin(t) * q.L, uy = -Math.cos(t) * q.L; p.flora(q.x - ux * 0.9, q.y - uy * 0.9, ux, uy, q.L * f.r * 0.5, 0, f.uv, { a: q.a * (g ? 0.26 - g * 0.3 : 1), lit: q.lit, shade: 0 }); } }, { brush: true });
  }
  /* who lives there: two lights in the dark, which look where one is, blink, and are gone when one comes in */
  function look(S, dt, clk) {
    const d = S.ptr.seen && !S.phone ? { x: S.ptr.sx - S.w / 2, y: S.ptr.sy - (S.oy + S.vh / 2) } : { x: Math.sin(clk * 0.4) * 60, y: Math.cos(clk * 0.31) * 30 }, l = Math.hypot(d.x, d.y) || 1, s = Math.min(1, l / 200), e = 1 - Math.exp(-dt * 6.47);
    eyes.near = bold.at(l < R0 * m.F / HIGH / m.PR * 1.05 && S.ptr.seen && dv < 0.02 ? 1 : 0, dt); eyes.t -= dt; if (eyes.t < 0) eyes.t = 2.4 + Math.random() * 3.6; eyes.x += (d.x / l * s * 7 - eyes.x) * e; eyes.y += (d.y / l * s * 5 - eyes.y) * e;
  }
  function animal(S, k) {
    const a = k * (1 - smooth(0.02, 0.10, dv)); if (a < 0.02 || !m.project(hx, gy, hz)) return; const K = m.PR, near = eyes.near, lid = eyes.t < 0.16 ? 0.08 : 1, cx = m.P.x + eyes.x * K, cy = m.P.y + (3 + eyes.y) * K, gap = mix(7.5, 9.5, near) * K, r = mix(1.9, 2.6, near) * K, n = S.night, c = two([232, 186, 96], [196, 255, 176], n), b = mix(0.42, 0.9, near) * mix(0.85, 1, n) * a;
    m.soft('D', 0, (p) => { for (const e of [-1, 1]) { p.disc(cx + e * gap, cy, r * 2.6, c[0], c[1], c[2], 0.16 * b * lid, 0, 0.2); p.ribbon(cx + e * gap, cy - r * lid, cx + e * gap, cy, cx + e * gap, cy + r * lid, r * 1.7, r * 1.7, c, c, b, 1, -1, 0, 0.4); } });
  }
  /* where the picture is, for what settles on it: dew and fireflies by night, poppies where it burns */
  const SPOTS = Array.from({ length: 620 }, (_, i) => { const R = rng(i * 91 + 7); return { u: R(), v: R(), h: R(), p: R() * 6.28, s: 0.6 + R() * 0.8, f: 0.5 + R() * 1.4 }; });
  /* the picture, small, as numbers: read again a few times a second while it changes; lit: the spots that are bright in it */
  function light(pic) {
    const w = wet = wet || { cv: U.canvas(96, 96), t: 0, v: -1, id: 0, a: null, lit: [] }, now = performance.now(); if (w.id === pic.id && (w.v === pic.version || now - w.t < 350)) return w.a; Object.assign(w, { id: pic.id, v: pic.version, t: now }); const x = w.cv.getContext('2d', { willReadFrequently: true }); x.drawImage(pic.img, 0, 0, 96, 96); try { w.a = x.getImageData(0, 0, 96, 96).data; } catch (_) { w.a = null; }
    if (w.a) w.lit = SPOTS.filter((q) => at(q) > 0.5); return w.a;
  }
  const at = (q) => wet.a[((q.v * 95.99) | 0) * 384 + ((q.u * 95.99) | 0) * 4] / 255, place = (A, q) => [(A.x + q.u * A.w) * m.PR, (A.y + q.v * A.h) * m.PR];
  /* what flies in the picture: moths by night, which sit on what is bright and now and then change places; a few white butterflies by day.
     go: those on their way, or those that sit */
  function moths(p, A, t, k, n, many, go) {
    const l = wet && wet.a ? wet.lit : [], K = m.PR; if (l.length <= 8) return; for (let i = 0; i < many; i++) {
      const u = t / (7 + (i % 5) * 1.7) + i * 0.37, c = Math.floor(u), f = u - c, e = smooth(0.80, 0.97, f), fly = Math.sin(e * Math.PI); if (fly > 0.05 !== go) continue; const A1 = place(A, l[(M.hash(i, c) * l.length) | 0]), B1 = place(A, l[(M.hash(i, c + 1) * l.length) | 0]), x = mix(A1[0], B1[0], e) + Math.sin(f * 60 + i) * 9 * K * fly, y = mix(A1[1], B1[1], e) - fly * 44 * K + Math.cos(f * 47 + i) * 7 * K * fly;
      moth(p, x, y, (9 + 5 * M.hash(i, 5)) * K, (M.hash(i, c) - 0.5) * 2.4 * (1 - fly), go ? Math.abs(Math.sin(t * 17 + i * 2)) : 0.86 + 0.14 * Math.sin(t * 0.9 + i * 1.7), n, k); }
  }
  const crowd = (a, n) => Math.round(mix(4, 15, n) + (a.accent || 0) * 200 * n);
  /* the last one: nothing is shown, the field goes to seed. The dry grass closes in from all sides, a dandelion's head
     stands up wherever it has come, and when there is no green left the wind takes them all at once, and one with them */
  let ripe = null, wind = -1, ripeKey = '';
  function* sowRipe(S, A, key, out) {
    const R = rng(83), u = clamp(Math.min(S.w * 1.25, S.vh) / 900, 0.5, 1.25), most = S.w < 700 ? 30 : 58, keep = V.marks().map((q) => [q.left - (q.name === 'passage' ? 130 : 0), q.top - (q.name === 'passage' ? 22 : 0), q.left + q.width, q.top + q.height]);   /* none stands behind a mark or behind what is written */
    for (let i = 0; i < 1400 && out.length < most; i++) {
      const x = R() * S.w, y = S.oy + R() * S.vh, e = Math.hypot(((x - A.x) / A.w - 0.5) * 320, ((y - A.y) / A.h - 0.5) * 200) / 190, r = mix(24, 50, clamp(e * 1.15, 0, 1)) * (0.62 + 0.72 * R()) * u; if (out.some((q) => Math.hypot(q.x - x, q.y - y) < (q.r + r) * 0.98) || keep.some((q) => x > q[0] - r - 16 && x < q[2] + r + 16 && y > q[1] - r - 16 && y < q[3] + r + 16)) continue;
      const on = m.facing(m.clock(0, 0, 0, 1, 300 + i, {}).seeds.filter((_, j) => j % 2 === 0)), ph = R() * 6.28, late = R() * 0.10; for (const q of on) q.off = 0.08 + 0.62 * x / S.w + 0.42 * q.tw;
      out.push({ x, y, r, v: e < 0.45 ? mix(0.165, 0.55, e / 0.45) : mix(0.55, 1, clamp((e - 0.45) / 0.55, 0, 1)), on, head: m.sowHead(on, 2 + out.length), ph, late }); yield; if (ripeKey !== key) return;
    }
  }
  function ripen(S, dt, a) {
    const last = S.chamber === 'ending' && a; if (last) { const key = [S.w, S.vh, S.oy].join(); if (!ripe || key !== ripeKey) { ripeKey = key; wind = -1; ripe = []; V.work(sowRipe(S, a.box, key, ripe), { now: true }); } if (wind < 0 && a.gain > 1.27) { wind = 0; env.weather.breath(hx - 2, hz - 1, hx + 2, hz + 1, 1.3); } }
    if (!ripe) return; if (wind >= 0) wind += dt; if (!last && (wind < 0 || wind > 3.4)) { ripe = null; ripeKey = ''; }
  }
  function heads(S, a, t, k) {
    const K = m.PR, g = env.weather.now, L = S.chamber === 'ending' && a ? a.gain * 1.36 : 2;
    m.stand(0.0405, (p) => { for (const q of ripe) { const up = smooth(0.15 + q.late, 0.40 + q.late, q.v * L); if (up <= 0.03) continue; const R = q.r * up * (1 + 0.16 * Math.sin(up * Math.PI)) * K, x = (q.x + Math.sin(t * 1.1 + q.ph) * 1.8 + g * 9) * K, y = (q.y + Math.cos(t * 0.9 + q.ph) * 1.4) * K; p.disc(x + R * 0.30, y + R * 0.42, R * 1.15, 14, 34, 14, 0.42 * k * (1 - 0.7 * m.gone(q.head, wind)), 0, 0.1); m.head(p, x, y, R, q.head, wind, true, k); } }, { blur: 0, last: true, fine: true });
  }
  function away(S, k) {
    const K = m.PR, cx = S.w / 2, cy = S.oy + S.vh / 2; m.soft('D', 0, (p) => { for (const q of ripe) for (let i = 0; i < q.on.length; i += 3) { const e = q.on[i], t = (wind - e.off) / 1.7; if (t <= 0 || t >= 1) continue; const w = 1 + 1.5 * t * t, x = cx + (q.x + e.x * q.r * 0.9 - cx) * w + S.w * 0.34 * t * t + Math.sin(t * 8 + q.ph + i) * 9 * t, y = cy + (q.y + e.y * q.r * 0.9 - cy) * w - S.vh * 0.20 * t * t; if (x < -60 || y < -60 || x > S.w + 60 || y > S.h + 60) continue; p.seed(x * K, y * K, q.r * (0.42 + 1.1 * t * t) * K, Math.sin(t * 5 + i) * 0.7 - 0.5, (1 - smooth(0.6, 1, t)) * k, 0.12 * (1 - S.night)); } });
  }
  /* the pictures of a chamber. The two hands are looked at closely: their gap is the middle of the stage, and both come nearer about it */
  const shown = () => V.pictures.filter((q) => q.kind === 'chamber'), near = (S) => (S.chamber === 'hands' && S.w >= 700 ? 1.85 : 1), box = (S, q) => { const Z = near(S), X = S.w / 2, Y = S.oy + S.vh / 2; return { x: X + (q.box.x - X) * Z, y: Y + (q.box.y - Y) * Z, w: q.box.w * Z, h: q.box.h * Z }; };
  /* between the two fingers: something alive goes from one to the other, and stays when they touch */
  const between = (S, a, b, clk) => { const K = m.PR, g = S.gesture || 0, half = Math.abs(b.box.x - a.box.x) / 2 * near(S) + 5, u = clk * 0.32, t = 0.5 - 0.5 * Math.cos(u * Math.PI * 2); return { g, u, x: (S.w / 2 + mix(-half, half, t) * (1 - g)) * K, y: (S.oy + S.vh / 2 - Math.sin(t * Math.PI) * 26 * (1 - g) + Math.sin(clk * 7.3) * 2.4) * K }; };
  return {
    kinds: ['earth', 'flora', 'bank', 'strokes'], pose, ms: 2600, few: 0.4, sky: 0, fields: [field], make,
    step(S, dt, clk, here) { const inside = here && /opening|gathering|chamber|closing/.test(html.dataset.step || ''); dv = V.hold || V.calm ? (inside ? 1 : 0) : dive.at(inside ? 1 : 0, dt); field.k = this.k * (above() > 0.05 ? 1 : 0); look(S, dt, clk); ripen(S, dt, shown()[0]); },
    mark(S) { return dv + shown().map((q) => ',' + q.box.x.toFixed(1) + ',' + q.box.y.toFixed(1) + ',' + q.box.w.toFixed(1)).join('') + (wind >= 0 && ripe ? wind : ''); },
    day: { deep: [22, 48, 20], mid: [62, 114, 38], light: [138, 186, 72], rim: [230, 242, 168], fog: 0.4, gl: [0.84, 3, 1, 1] },
    night: { fog: 0.4, light: [30, 72, 68] },
    fly(p, S, k, clk) {
      if (dv < 0.9) falling(clk, k); animal(S, k); const [a, b] = shown(), n = S.night, pk = a ? a.k : 0; if (ripe && wind >= 0) away(S, k); if (!a || pk < 0.004 || above() > 0) return;
      const A = box(S, a); m.soft('D', 0, () => moths(p, A, clk, smooth(0.5, 0.9, pk) * k, n, crowd(a, n), true), { brush: true });
      if (S.chamber === 'hands' && b) { const { g, u, x, y } = between(S, a, b, clk), on = smooth(0.6, 1, pk) * k; p.spark(x, y, 2.5 * m.PR / 0.62, [186, 255, 120], n * on * (0.65 + 0.35 * Math.sin(clk * 4) + g * 0.6)); if (n < 0.95) m.soft('D', 0, () => moth(p, x, y, 15 * m.PR, Math.cos(u * Math.PI * 2 + 1.57) * -0.7, g > 0.98 ? 0.9 : Math.abs(Math.sin(clk * 15)), 0, on * (1 - n)), { brush: true }); }
    },
    draw(S, k, t) {
      const K = m.PR, n = S.night, h = above(), [a, b] = shown(), pk = a ? a.k : 0, P0 = m.project(hx, gy, hz) ? { x: m.P.x, y: m.P.y } : { x: S.w / 2 * K, y: (S.oy + S.vh / 2) * K }, wide = h > 0.05 ? 1.16 * R0 * m.F / (h - 0.012) + 2 : 1e5;
      const earth = two([104, 76, 50], [44, 48, 50], n), pale = two([206, 184, 142], [132, 160, 160], n), light1 = smooth(0.35, 1, dv);
      m.stand(h > 0.1 ? h : 0.05, (p) => p.own({ kind: 'earth', x: P0.x, y: P0.y, turn: m.cam.roll, r: R0, h, end: END, a: k, light: light1 * mix(1, 0.8, n), earth, pale, box: [P0.x - wide, P0.y - wide, P0.x + wide, P0.y + wide] }), { blur: 0, last: h <= 0.1 });
      if (!a || pk < 0.004 || h > 0) return;
      const A = box(S, a), fit = (q) => { const o = q === a ? A : box(S, q); return { fx: o.x * K, fy: o.y * K, fw: o.w * K, fh: o.h * K }; };
      const T = m.G.picture(a, 5, { mono: true }), T2 = b ? m.G.picture(b, 6, { mono: true }) : null, down = (q) => clamp(q.erosion * 0.25, 0, 0.5), own = OWN[S.chamber] || {}, blade1 = (own.blade || 17.5) * (S.w < 700 ? 0.66 : 1) * K / 0.62, cols = Math.round(m.W / (blade1 * 0.2)), rows = Math.round((m.H + 50) / (m.W / cols) / 0.5);
      m.stand(0.045, (p) => p.own(Object.assign({ kind: 'bank', tex: T, x: -8, y: -6, w: m.W + 16, h: m.H + 50, up: smooth(0, 0.7, pk), k: smooth(0.08, 0.92, pk), a: k, t, blade: blade1, cols, rows, gain: a.gain * (own.gain || 1.36), down: down(a), ceil: a.ceiling, loose: clamp((a.scatter - 0.36) * 1.3, 0, 1), flow: 0.75 + env.weather.now * 0.7, sharp: own.sharp || 1.15, gam: mix(own.gam || 0.74, own.gam ? own.gam - 0.08 : 0.58, n),
        ramp: [two([18, 44, 18], [5, 21, 27], n), two([60, 110, 38], [16, 54, 62], n), two([142, 188, 72], [96, 150, 154], n), two([226, 222, 126], [198, 228, 226], n), two([255, 251, 212], [253, 255, 253], n)], two: b && T2 ? Object.assign({ tex: T2, gain: b.gain * (own.gain || 1.36), down: down(b), k: b.k }, fit(b)) : null }, fit(a))), { blur: 0, last: true });
      if (ripe) heads(S, a, t, k * smooth(0, 0.5, pk));
      if (!light(a)) return; const acc = a.accent || 0, edge = (q) => { const v = at(q), o = (x, y) => at({ u: clamp(q.u + x, 0, 1), v: clamp(q.v + y, 0, 1) }), l = [v, o(0.03, 0), o(-0.03, 0), o(0, 0.03), o(0, -0.03)]; return Math.max(...l) - Math.min(...l); };
      if (acc > 0.002 && n < 0.9) m.stand(0.04, (p) => { for (const q of SPOTS) { const g = smooth(q.h * 0.05, q.h * 0.05 + 0.006, acc); if (g < 0.02 || edge(q) < 0.36) continue; const [x, y] = place(A, q), L = 40 * K * g * q.s, f = q.p > 2.2 ? FLORA.redC : FLORA.redA, r = Math.sin(t * 1.3 + q.p) * 0.12 + (q.p - 3.1) * 0.12; p.flora(x - Math.sin(r) * L / 2, y + Math.cos(r) * L / 2, Math.sin(r) * L, -Math.cos(r) * L, L * f.r / 2, 0, f.uv, { a: smooth(0, 0.2, g) * (1 - n) * smooth(0.3, 0.6, pk) }); } }, { blur: 0, last: true });
      m.stand(0.038, (p) => moths(p, A, t, smooth(0.5, 0.9, pk) * k, n, crowd(a, n), false), { blur: 0, last: true });
      /* the grass one stands in, in front of it all: what the picture grows out of */
      m.stand(0.034, (p) => { const c1 = [12, 32, 14], c2 = [62, 108, 40], N = Math.round(S.w / 21); for (let i = 0; i < N; i++) { const r = M.hash(i, 3), r2 = M.hash(i, 8), x = (i + r) / N * m.W * 1.1 - m.W * 0.05, H = (60 + 150 * r2 * r2 + 190 * Math.pow(Math.abs(x / m.W - 0.5) * 2, 4)) * K * smooth(0.05, 0.85, pk - r * 0.15), le = (r - 0.5) * 0.9 + Math.sin(t * 0.9 + i * 1.3) * 0.05 + env.weather.now * 0.2; if (H > 2) p.ribbon(x, m.H + 16, x + le * H * 0.2, m.H + 16 - H * 0.62, x + le * H, m.H + 16 - H, (8 + 9 * r) * K, 1, c1, c2, 0.98, 0.55, r2 > 0.5 ? 1 : -1, 0, 0.62); } }, { blur: 6.5 * K / 0.62, last: true });
      /* dew, where the moon finds it, and fireflies among it */
      if (n > 0.02) { const g = S.gesture || 0; for (const q of SPOTS) { const v = at(q); if (v < 0.24) continue; const tw = Math.pow(0.5 + 0.5 * Math.sin(t * q.f * 2 + q.p), 5), [x, y] = place(A, q), fire = q.h < 0.10 + acc * 6; m.pen.spark(x, y, (fire ? 1.1 : 0.85) * K / 0.62 * q.s, fire ? [168, 255, 104] : [216, 240, 255], n * pk * v * (0.26 + (fire ? 0.95 : 0.74) * tw) * (0.85 + 0.5 * g)); } }
    },
    veil(S) { const c = V.words().filter((q) => q.k === 'note' || q.k === 'text' || q.k === 'foot').map((q) => ({ left: q.left, top: q.top, width: q.width, height: q.height, k: 0.8, o: { dark: true, wash: 0.5, r: 60 * m.PR } })); return c.concat(atCorners(() => ({ k: 0.6, o: { dark: true, wash: 0.4, r: 80 * m.PR } })).filter((q) => q.name === 'passage' || q.name === 'senses')); },
  };
};
