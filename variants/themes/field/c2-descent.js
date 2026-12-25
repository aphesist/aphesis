/* ---------- descent: above the grass, looking straight down ----------
   The blades lie back in a ring round a burrow, and the burrow is the door. Winged seeds come turning down into it, and
   something that lives there looks up. One goes in after it: the wall goes by, then there is bare earth, and out of the
   earth grows grass that was sown under a picture: pale where the light fell on it, deep where it did not. */
PLACES.descent = (m, env) => {
  const { mix, smooth, clamp, rng } = M, PITCH = -1.5, hx = 0.3, hz = 2.2, gy = M.ground(hx, hz), fy = Math.sin(PITCH), fz = Math.cos(PITCH), HIGH = 1.15, END = 1.7;
  /* how each picture is sown. tone: its black, its white, how its half-lights lie, how much of what is small in it is brought out; blade: how long the pale grass is, in the page's pixels; rough [1]: how much one blade differs from the next, less where what is small counts;
     lamp [across, down, how far its light reaches at rest and at the end, in heights of the picture]: from where the picture comes out as the gesture goes on (tall: in the crop of a narrow page);
     dim [at rest, at the end]: how much light there is away from it; edge [above and beside, at the foot]: how broad the border is where its blades thin out, in heights of it, and how much deeper than that [at both sides, at the right one of a second picture], in patches, where the picture cuts something through; hit: a blow falls there, and is seen to run through the grass;
     free [across, down, how far about it]: where no flower stands */
  const OWN = {
    ouroboros: { tone: [0.17, 1, 1, 0.5], blade: 24, edge: [0.05, 0.2] },
    hands: { tone: [0.10, 1.12, 1.1, 0.5], blade: 14, rough: 0.4, zoom: 1.05, edge: [0.16, 0.09, 0, 1.3], free: [0.5, 0.45, 1.1] },
    scholar: { tone: [0.09, 0.9, 1, 0.5], blade: 18, rough: 0.7, lamp: [0.345, 0.42, 0.3, 1.5], dim: [0.44, 1] },
    tablet: { tone: [0.12, 1.3, 1.15, 0.8], blade: 13, rough: 0.25, lamp: [0.843, 0.62, 0.24, 1.7], dim: [0.45, 1], hit: 1 },
    fortune: { tone: [0.2, 1, 1, 0.5], blade: 15, rough: 0.5, free: [0.5, 0.516, 0.5], lamp: [0.5, 0.516, 0.52, 0.62], dim: [0.3, 0.4], edge: [0.05, 0.09, 1.2] },
    veil: { tone: [0.12, 1, 1, 0.8], blade: 21, edge: [0.02, 0.13] },
    alchemist: { tone: [0.2, 1.2, 1.1, 0.5], blade: 13, rough: 0.3, lamp: [0.672, 0.571, 0.3, 1.0], tall: [0.686, 0.649], dim: [0.45, 0.7], hit: 0.7 },
    sky: { tone: [0.12, 1, 1, 0.5], blade: 12, rough: 0.3, free: [0.5, 0.5, 9] },
  };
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
  /* whose picture is there and how far its gesture has come: one that is on its way out stays what it was, whatever the section is about by then */
  const held = { who: '', g: 0 }, hold = (S) => { const p = shown()[0]; if (S.chamber && !(p && p.going < 0)) { held.who = S.chamber; held.g = S.gesture || 0; } };
  /* where the picture is, for what settles on it: dew and fireflies by night, poppies about it where it is finished */
  const POPPIES = 9, SPOTS = Array.from({ length: 420 }, (_, i) => { const R = rng(i * 91 + 7); return { u: R(), v: R(), h: R(), p: R() * 6.28, s: 0.6 + R() * 0.8, f: 0.5 + R() * 1.4 }; });
  /* the picture, small, as numbers: read again a few times a second while it changes. rim: some of the spots in the dark right beside what is bright in it, not in a fold of it, never two together, and none by its face */
  function light(pic) {
    const w = wet = wet || { cv: U.canvas(96, 96), t: 0, v: -1, img: null, a: null, rim: [] }, now = performance.now(); if (w.img === pic.img) { if (w.v === pic.version || now - w.t < 350) return w.a; } else w.rim = [];
    const x = w.cv.getContext('2d', { willReadFrequently: true }); Object.assign(w, { img: pic.img, v: pic.version, t: now }); x.drawImage(pic.img, 0, 0, 96, 96); try { w.a = x.getImageData(0, 0, 96, 96).data; } catch (_) { w.a = null; }
    if (w.a && !w.rim.length) { const e = pic.focus, l = w.rim; for (const q of SPOTS) if (l.length < POPPIES + 10 && at(q) < 0.14 && beside(q) && Math.hypot(q.u - e[0], q.v - e[1]) > 0.24 && !l.some((o) => Math.hypot(o.u - q.u, o.v - q.v) < 0.075)) l.push(q); } return w.a;
  }
  const at = (q) => wet.a[((q.v * 95.99) | 0) * 384 + ((q.u * 95.99) | 0) * 4] / 255, place = (A, q) => [(A.x + q.u * A.w) * m.PR, (A.y + q.v * A.h) * m.PR];
  const beside = (q) => { const o = (x, y) => at({ u: clamp(q.u + x, 0, 1), v: clamp(q.v + y, 0, 1) }) > 0.38, [l, r, a, b] = [o(-0.05, 0), o(0.05, 0), o(0, -0.05), o(0, 0.05)]; return (l || r || a || b) && !(l && r) && !(a && b); };
  /* what flies about the picture: moths by night, drawn to what is bright, a few white butterflies by day. They sit in the dark grass right beside it, never on it, and now and then change places.
     go: those on their way, or those that sit */
  function moths(p, A, t, k, n, many, go) {
    const l = !wet || !wet.a ? [] : wet.rim.slice(POPPIES), K = m.PR; if (l.length < 5) return; for (let i = 0; i < many; i++) {
      const u = t / (7 + (i % 5) * 1.7) + i * 0.37, c = Math.floor(u), f = u - c, e = smooth(0.80, 0.97, f), fly = Math.sin(e * Math.PI); if (fly > 0.05 !== go) continue; const A1 = place(A, l[(M.hash(i, c) * l.length) | 0]), B1 = place(A, l[(M.hash(i, c + 1) * l.length) | 0]), x = mix(A1[0], B1[0], e) + Math.sin(f * 60 + i) * 9 * K * fly, y = mix(A1[1], B1[1], e) - fly * 44 * K + Math.cos(f * 47 + i) * 7 * K * fly;
      moth(p, x, y, (11 + 4 * M.hash(i, 5)) * K, (M.hash(i, c) - 0.5) * 2.4 * (1 - fly), go ? Math.abs(Math.sin(t * 17 + i * 2)) : 0.86 + 0.14 * Math.sin(t * 0.9 + i * 1.7), n, k); }
  }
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
    const last = held.who === 'ending' && a; if (last) { const key = [S.w, S.vh, S.oy].join(); if (!ripe || key !== ripeKey) { ripeKey = key; wind = -1; ripe = []; V.work(sowRipe(S, a.box, key, ripe), { now: true }); } if (wind < 0 && a.gain > 1.27) { wind = 0; env.weather.breath(hx - 2, hz - 1, hx + 2, hz + 1, 1.3); } }
    if (!ripe) return; if (wind >= 0) wind += dt; if (!last && (wind < 0 || wind > 3.4)) { ripe = null; ripeKey = ''; }
  }
  function heads(S, a, t, k) {
    const K = m.PR, g = env.weather.now, L = held.who === 'ending' && a ? a.gain * 1.36 : 2;
    m.stand(0.0405, (p) => { for (const q of ripe) { const up = smooth(0.15 + q.late, 0.40 + q.late, q.v * L); if (up <= 0.03) continue; const R = q.r * up * (1 + 0.16 * Math.sin(up * Math.PI)) * K, x = (q.x + Math.sin(t * 1.1 + q.ph) * 1.8 + g * 9) * K, y = (q.y + Math.cos(t * 0.9 + q.ph) * 1.4) * K; p.disc(x + R * 0.30, y + R * 0.42, R * 1.15, 14, 34, 14, 0.42 * k * (1 - 0.7 * m.gone(q.head, wind)), 0, 0.1); m.head(p, x, y, R, q.head, wind, true, k); } }, { blur: 0, last: true, fine: true });
  }
  function away(S, k) {
    const K = m.PR, cx = S.w / 2, cy = S.oy + S.vh / 2; m.soft('D', 0, (p) => { for (const q of ripe) for (let i = 0; i < q.on.length; i += 3) { const e = q.on[i], t = (wind - e.off) / 1.7; if (t <= 0 || t >= 1) continue; const w = 1 + 1.5 * t * t, x = cx + (q.x + e.x * q.r * 0.9 - cx) * w + S.w * 0.34 * t * t + Math.sin(t * 8 + q.ph + i) * 9 * t, y = cy + (q.y + e.y * q.r * 0.9 - cy) * w - S.vh * 0.20 * t * t; if (x < -60 || y < -60 || x > S.w + 60 || y > S.h + 60) continue; p.seed(x * K, y * K, q.r * (0.42 + 1.1 * t * t) * K, Math.sin(t * 5 + i) * 0.7 - 0.5, (1 - smooth(0.6, 1, t)) * k, 0.12 * (1 - S.night)); } });
  }
  /* The one that bites its tail. The section's own serpent is a stroke a few blades wide: here it is an adder, with the dark zigzag down its back that says from afar what it is, and
     the ring it lies on is a path worn into the grass, there from the first moment, so that one sees what is missing. The ring is the halo of the painting, in the pixels of its map, seen
     a little more from above */
  const HALO = { x: 227, y: 50, rx: 184, ry: 41, turn: -0.04 }, TAIL = 0.96, OPEN = 1.9, SHUT = 6.2, PATH = [16, -14, 422, 128];
  const ring = (a) => { const x = HALO.rx * Math.cos(a), y = HALO.ry * Math.sin(a), c = Math.cos(HALO.turn), s = Math.sin(HALO.turn); return [HALO.x + x * c - y * s, HALO.y + x * s + y * c]; };
  let worn = null; const path = () => {
    if (worn) return worn; const cv = U.canvas(PATH[2] * 2, PATH[3] * 2), x = cv.getContext('2d'); x.fillStyle = '#000'; x.fillRect(0, 0, cv.width, cv.height); x.scale(2, 2); x.translate(-PATH[0], -PATH[1]); x.lineCap = 'round';
    for (let i = 0; i < 120; i++) { const a = i / 120 * Math.PI * 2, p = ring(a), q = ring(a + 0.075), near = 0.5 + 0.5 * Math.sin(a), l = Math.round(mix(122, 160, near)); x.strokeStyle = `rgb(${l},${l},${l})`; x.lineWidth = mix(13, 19, near); x.beginPath(); x.moveTo(...p); x.lineTo(...q); x.stroke(); }
    return (worn = { id: 'path', version: 1, img: cv });
  };
  function snake(p, S, A, t, k) {
    const K = m.PR, n = S.night, g = held.g, z = A.w / shown()[0].img.width * K, bite = smooth(0.97, 1, g), W = Math.max(12.5 * z, 14 * K), from = TAIL + 0.05 * Math.sin(t * 0.32) * (1 - g), span = mix(OPEN, SHUT, g) + 0.05 * Math.sin(t * 1.1) * (1 - g), N = Math.ceil(span / 0.06), P = [];
    for (let i = 0; i <= N; i++) { const a = from + span * i / N, q = ring(a), u = i / N; P.push({ x: A.x * K + q[0] * z, y: A.y * K + q[1] * z, w: W * mix(0.08 + 0.92 * smooth(0, 0.40, u), 0.36 + 0.64 * smooth(0, 0.24, u), bite) * mix(1, 0.66, smooth(0.955, 1, u)) * (1 + 0.15 * Math.sin(a)) }); }
    const dark = two([30, 22, 14], [4, 14, 20], n), skin = two([88, 66, 34], [92, 128, 138], n), back = two([134, 108, 58], [158, 194, 198], n), lit = two([222, 200, 134], [232, 246, 244], n), under = two([10, 26, 10], [2, 10, 14], n);
    const line = (q, r, w, c, a, dx = 0, dy = 0) => p.ribbon(q.x + dx * q.w, q.y + dy * q.w, (q.x + r.x) / 2 + dx * (q.w + r.w) / 2, (q.y + r.y) / 2 + dy * (q.w + r.w) / 2, r.x + dx * r.w, r.y + dy * r.w, q.w * w, r.w * w, c, c, a * k, 0, 1, 0), whole = (...o) => { for (let i = 0; i < N; i++) line(P[i], P[i + 1], ...o); };
    whole(1.3, under, 0.5, 0.18, 0.34); whole(1, dark, 1); whole(0.80, skin, 1, -0.02, -0.05); whole(0.50, back, 1, -0.05, -0.12);
    /* the zigzag: from side to side at even steps of its length, and small as the snake is small */
    let next = 0, side = 1, o = null; for (let i = 1; i <= N; i++) { const h = P[i - 1], q = P[i], d = Math.hypot(q.x - h.x, q.y - h.y) || 1; for (; next < d; next += q.w * 0.62 + 1) { const f = next / d, e = { x: mix(h.x, q.x, f) - (q.y - h.y) / d * side * q.w * 0.17 - 0.03 * q.w, y: mix(h.y, q.y, f) + (q.x - h.x) / d * side * q.w * 0.17 - 0.08 * q.w, w: q.w }; if (o) line(o, e, 0.27, dark, 0.96); o = e; side = -side; } next -= d; }
    whole(0.09, lit, 0.42, -0.16, -0.31);
    /* its head: a wedge, broad behind and blunt before, with the dark mark that adders wear on it, an eye at each side, and a tongue that is out now and then */
    const H = P[N], G = P[N - 1], l = Math.hypot(H.x - G.x, H.y - G.y) || 1, ux = (H.x - G.x) / l, uy = (H.y - G.y) / l, w = W * 1.34 * (1 + 0.15 * Math.sin(from + span)), L = w * 1.62, on = (f, c) => [H.x + ux * L * f - uy * w * c, H.y + uy * L * f + ux * w * c];
    const leaf = (f0, c0, f1, c1, wide, c, a, top = 0.4, end = 0.42) => { const q = on(f0, c0), r = on(f1, c1); p.ribbon(q[0], q[1], (q[0] + r[0]) / 2, (q[1] + r[1]) / 2, r[0], r[1], w * wide, 1, c, c, a * k, top, 1, 0, end); }, wedge = (c, m1, a, dx = 0) => { leaf(-0.34 + m1, dx, 0.72 - m1, dx, 0.90 - m1 * 1.6, c, a, 0.42, 0.36); for (const e of [-1, 1]) leaf(-0.40 + m1 * 1.2, e * 0.17 + dx, 0.34, e * 0.20 + dx, 0.56 - m1 * 1.3, c, a, 0.40, 0.5); };
    const out = Math.max(0, Math.sin(t * 2.4)) * smooth(0.55, 0.75, Math.sin(t * 0.7)) * (1 - bite); if (out > 0.05) { const q = on(0.62, 0), r = on(0.62 + 0.42 * out, 0); p.seg(q[0], q[1], r[0], r[1], Math.max(1, w * 0.07), 206, 52, 38, k); for (const e of [-1, 1]) { const v = on(0.62 + 0.66 * out, e * 0.16); p.seg(r[0], r[1], v[0], v[1], Math.max(0.8, w * 0.055), 206, 52, 38, k); } }
    const q0 = on(0.12, 0); p.disc(q0[0] + W * 0.14, q0[1] + W * 0.34, w * 0.72, ...under, 0.5 * k, 0, 0.3); wedge(dark, 0, 1); wedge(skin, 0.055, 1); leaf(-0.16, 0, 0.58, 0, 0.44, back, 1, 0.45, 0.5);
    for (const e of [-1, 1]) { const a = on(-0.26, e * 0.30), c = on(-0.02, e * 0.22), r = on(0.16, e * 0.05); p.ribbon(a[0], a[1], c[0], c[1], r[0], r[1], w * 0.15, w * 0.09, dark, dark, 0.95 * k, 0, 1, 0); const v = on(0.30, e * 0.34); p.disc(v[0], v[1], w * 0.125, ...dark, k, k, 0.9); p.disc(v[0], v[1], w * 0.088, ...two([226, 128, 44], [186, 255, 150], n), k, k, 0.9); p.disc(v[0], v[1], w * 0.045, 8, 8, 6, k, k, 0.9); if (n > 0.02) p.spark(v[0], v[1], w * 0.05, [150, 255, 150], 0.5 * n * k); }
    /* and some of the grass that it lies in, over it */
    for (let i = 0; i < 26; i++) { const a = i / 26 * Math.PI * 2 + M.hash(i, 2) * 0.12, h = M.hash(i, 6), in1 = ((a - from) % (Math.PI * 2) + Math.PI * 2) % (Math.PI * 2); if (in1 > span - 0.34 || in1 < 0.1) continue; const q = ring(a), x = A.x * K + q[0] * z, y = A.y * K + q[1] * z, le = (h - 0.5) * W * 1.6 + Math.sin(t * 0.9 + i) * W * 0.12; p.ribbon(x, y + W * 0.9, x + le * 0.3, y, x + le, y - W * (0.5 + 0.5 * h), W * 0.17, 1, two([38, 74, 26], [10, 40, 48], n), two([112, 154, 58], [66, 116, 124], n), 0.95 * k, 0.6, h > 0.5 ? 1 : -1, 0, 0.6); }
  }
  /* Two pictures are put right before they are sown. The pilgrim at the edge of the sky is drawn in the engraving with the same white lines on black as all that is about him, and is lost in it: here he is pale,
     with his folds in dark lines, on ground that keeps quiet; and so are his head and the hand he lifts, on the other side, as it opens. And the ring of light above the old man who writes is a hair's breadth
     wide: here it is as wide as a blade. (In the pixels of the section's maps) */
  const PILGRIM = ['M56.7 296.4L70.4 291.3L84.8 280.9L97.8 267.2L109 258.1L118.6 259L129.4 264.3L141.7 273L149.6 282.3L156.8 292.4L165.7 293.6L175.5 298.2L172.7 305.4L165.7 314L177.7 317.2L175.5 321.2L155.4 320.3L159 331.3L162.3 340.2L156.8 347.4L147.5 344.5L142.4 332L136.9 325.5L135.2 337L125.8 346L114.3 347.7L105 342.8L96.3 340.2L85.5 336.8L85.4 329.8L88.8 321.2L90.9 311.1L87.1 301L83.4 290.4L76.2 292.4L69 295.3Z', 'M42.3 244L44 239L48.5 235L55 232.8L61 234L68.2 238.5L62 251L56 263L54.5 266.7L50.5 266.7L47.8 263L45 256L43.3 250ZM52.8 222.8L54.2 221L59 222L62.5 222.6L57 213.2L57.8 210.5L60 207.5L63.5 206.7L66.5 208.5L68.5 211.5L69.5 208.2L72 209.5L74 214L76 222L72 227L70.5 234L67.2 231.2L66.5 229.5L60 225.5Z'].map((d) => new Path2D(d)); let shade = null;
  const MEND = {
    sky(x, pic, g) {
      const grey = (v) => { const l = Math.round(v); return `rgb(${l},${l},${l})`; }; if (!shade) { shade = U.canvas(x.canvas.width, x.canvas.height); const q = shade.getContext('2d'); q.shadowColor = q.fillStyle = '#000'; q.shadowBlur = 26; q.fill(PILGRIM[0]); q.fill(PILGRIM[0]); }
      x.globalAlpha = 0.72; x.drawImage(shade, 0, 0); x.globalAlpha = 1; x.save(); x.clip(PILGRIM[0]); x.drawImage(pic.img, 0, 0); x.restore(); x.globalCompositeOperation = 'difference'; x.fillStyle = grey(236 - 16 * g); x.fill(PILGRIM[0]); const o = smooth(0.3, 0.9, g); x.fillStyle = grey(250 * o); x.fill(PILGRIM[1]); x.globalCompositeOperation = 'source-over'; x.globalAlpha = 0.55 * o; x.fill(PILGRIM[1]); x.globalAlpha = 1;
    },
    scholar(x) { x.strokeStyle = '#9c9c9c'; x.lineWidth = 2.8; x.lineCap = 'round'; x.stroke(new Path2D('M390 72.5C396 58 418 43.8 447 43.8C470 43.8 489 52 498 65')); },
  }, kept = {};
  function mended(who, pic, g) {
    if (!MEND[who]) return pic; const i = pic.img, o = kept[who] = kept[who] || { id: 'mended ' + who, version: 0, key: '', img: U.canvas(1, 1) }, key = [pic.id, pic.version, who === 'sky' ? Math.round(g * 40) : ''].join(); if (o.key === key) return o;
    const x = o.img.getContext('2d'); o.key = key; o.version++; if (o.img.width !== i.width || o.img.height !== i.height) { o.img.width = i.width; o.img.height = i.height; } x.globalCompositeOperation = 'source-over'; x.drawImage(i, 0, 0); MEND[who](x, pic, g); return o;
  }
  /* The veil: gossamer, spun from the crown of her head down to its hem and hung with dew. It is as long as what the section leaves covered, and goes up with that. hem: where it ends, in heights of the picture, as the section has it */
  const hem = (g, u, now) => 0.72 - 1.02 * g + 0.018 * Math.sin(u * 11.7 + now / 1300) + 0.01 * Math.sin(u * 28.9 - now / 765), ROWS = 24, CROWN = [0, 0.004, 0.014, 0.03, 0.055];
  /* how wide what is bright is, row by row, from the crown down; smooth, as a cloth that hangs over it */
  const girth = () => { const l = []; for (let j = 0; j <= ROWS; j++) { const v = Math.min(0.98, 0.025 + 0.95 * j / ROWS); let a = 96, b = 0; for (let i = 0; i < 96; i++) if (at({ u: i / 96, v }) > 0.16) { a = Math.min(a, i); b = i; } l.push(a < b ? [a / 96, (b + 1) / 96] : j ? l[j - 1] : [0.5, 0.5]); } return l.map((_, j) => [0, 1].map((e) => (l[Math.max(0, j - 1)][e] + l[j][e] * 2 + l[Math.min(ROWS, j + 1)][e]) / 4)); };
  function web(p, S, A, t, k) {
    const K = m.PR, n = S.night, g = held.g, low = hem(g, 0.5, S.now), a = k * smooth(0.02, 0.10, low); if (!wet.a || a < 0.02) return; if (wet.of !== wet.a) { wet.of = wet.a; wet.girth = girth(); }
    const T = S.w < 700 ? 16 : 24, R = Math.max(2, Math.round(9 * smooth(0, 0.72, low))), w = Math.max(0.55, 0.62 * K / 0.62), c = two([238, 246, 226], [190, 222, 232], n), sway = (v) => 0.006 * Math.sin(S.now / 1100 + v * 5) * v;
    /* a place of the cloth: f across, h down, 0 the knot and 1 the hem */
    const point = (f, h) => { const u0 = 0.5 + 0.5 * Math.sin((f - 0.5) * 2.7) / Math.sin(1.35), e = hem(g, u0, S.now), v = 0.012 + (e - 0.012) * h, r = clamp((v - 0.025) / 0.95, 0, 0.999) * ROWS, i = r | 0, q = wet.girth[i], o = wet.girth[Math.min(ROWS, i + 1)], x0 = mix(q[0], o[0], r - i) - 0.008, x1 = mix(q[1], o[1], r - i) + 0.008, dome = Math.sqrt(1 - Math.pow(1 - clamp((v - 0.012) / 0.13, 0, 1), 2)), mid = (wet.girth[0][0] + wet.girth[0][1]) / 2, u = mix(mid, mix(x0, x1, u0), dome) + sway(v); return [(A.x + u * A.w) * K, (A.y + v * A.h) * K]; };
    const thread = (l, a1, w1) => { let q = l[0]; for (let i = 1; i < l.length - 1; i++) { const e = i < l.length - 2 ? [(l[i][0] + l[i + 1][0]) / 2, (l[i][1] + l[i + 1][1]) / 2] : l[i + 1]; p.ribbon(q[0], q[1], l[i][0], l[i][1], e[0], e[1], w1, w1, c, c, a1 * a, 0, 1, 0); q = e; } }, drop = (x, y, r, a1, i) => { p.disc(x, y, r, c[0], c[1], c[2], a1 * a, a1 * a * 0.5, 0.6); if (n > 0.02) p.spark(x, y, r * 0.7, [200, 232, 255], n * a * a1 * Math.min(1, i * 0.22 + 0.1, (T - i) * 0.22 + 0.1) * (0.35 + 0.5 * Math.sin(t * 2 + i * 1.7))); };
    for (let i = 0; i <= T; i++) { thread(CROWN.map((v) => v / low).filter((h) => h < 1 / (R + 1)).concat(Array.from({ length: R + 1 }, (_, j) => (j + 1) / (R + 1))).map((h) => point(i / T, h)), i % 2 ? 0.42 : 0.58, w); }
    for (let j = 1; j <= R + 1; j++) for (let i = 0; i < T; i++) { const h = j / (R + 1), jit = j > R ? 0 : (M.hash(i, j) - 0.5) * 0.35 / (R + 1), q = point(i / T, h + (j > R || !i ? 0 : (M.hash(i - 1, j) - 0.5) * 0.35 / (R + 1))), r = point((i + 1) / T, h + jit), sag = Math.hypot(r[0] - q[0], r[1] - q[1]) * (j > R ? 0.10 : 0.16) + K, x = (q[0] + r[0]) / 2, y = (q[1] + r[1]) / 2 + sag, last = j > R; p.ribbon(q[0], q[1], x, y, r[0], r[1], w * (last ? 1.7 : 1), w * (last ? 1.7 : 1), c, c, (last ? 0.9 : 0.46) * a, 0, 1, 0);
      const d = M.hash(i + 40, j); if (last) { drop(q[0], q[1] + K, (1.5 + 1.5 * d) * K / 0.62 * 0.9, 0.95, i); drop(x, y - sag * 0.4, 1.1 * K / 0.62, 0.8, i); } else if (d > 0.45) drop(x, y - sag * 0.45, (0.55 + d * 0.9) * K / 0.62, 0.75, i); }
  }
  /* a blow, where it fell and how long ago: it is there as soon as the section has counted it, before the picture has followed */
  const blow = { t: 9, p: 0 }, struck = (dt) => { const o = OWN[held.who], r = o && o.hit && V.find('.chamber-root')[0], p = r ? +r.dataset.progress || 0 : 0; if (p > blow.p + 0.02) blow.t = 0; else blow.t += dt; blow.p = p; };
  /* so much grass of one kind: how long its blades are, where it is sown, and how close: no more of them than `most` */
  const bed = (blade, x, y, w, h, most = 1e6) => { const cols = Math.ceil(w / Math.max(blade * 0.2, Math.sqrt(w * h * 2 / most))); return { blade, x, y, w, h, cols, rows: Math.floor(h * cols / w * 2) }; };
  /* the pictures of a chamber. The two hands are looked at closely: their gap is the middle of the stage, and both come nearer about it */
  const shown = () => V.pictures.filter((q) => q.kind === 'chamber'), near = (S) => (held.who === 'hands' && S.w >= 700 ? OWN.hands.zoom : 1), box = (S, q) => { const Z = near(S), X = S.w / 2, Y = S.oy + S.vh / 2; return { x: X + (q.box.x - X) * Z, y: Y + (q.box.y - Y) * Z, w: q.box.w * Z, h: q.box.h * Z }; };
  /* between the two fingers: something alive goes from one to the other, and stays when they touch */
  const between = (S, a, b, clk) => { const K = m.PR, g = held.g, half = Math.max(0, Math.abs(b.box.x - a.box.x) / 2 * near(S) - 12), u = clk * 0.32, t = 0.5 - 0.5 * Math.cos(u * Math.PI * 2); return { g, u, x: (S.w / 2 + mix(-half, half, t) * (1 - g)) * K, y: (S.oy + S.vh / 2 - Math.sin(t * Math.PI) * 26 * (1 - g) + Math.sin(clk * 7.3) * 2.4) * K }; };
  return {
    kinds: ['earth', 'flora', 'bank', 'strokes'], pose, ms: 2600, few: 0.4, sky: 0, fields: [field], make,
    step(S, dt, clk, here) { const inside = here && /opening|gathering|chamber|closing/.test(html.dataset.step || ''); dv = V.calm ? (inside ? 1 : 0) : dive.at(inside ? 1 : 0, dt); field.k = this.k * (above() > 0.05 ? 1 : 0); look(S, dt, clk); hold(S); struck(dt); ripen(S, dt, shown()[0]); },
    mark(S) { return dv + shown().map((q) => ',' + q.box.x.toFixed(1) + ',' + q.box.y.toFixed(1) + ',' + q.box.w.toFixed(1)).join('') + (wind >= 0 && ripe ? wind : '') + (blow.t < 1.3 ? ',' + blow.t : '') + ',' + held.g.toFixed(3); },
    day: { deep: [22, 48, 20], mid: [62, 114, 38], light: [138, 186, 72], rim: [230, 242, 168], fog: 0.4, gl: [0.84, 3, 1, 1] },
    night: { fog: 0.4, light: [30, 72, 68] },
    /* where the ring lies that is to be gone round, and how wide and how high it is */
    spot(S, p) { if (held.who !== 'ouroboros') return null; const A = box(S, p), z = A.w / p.img.width; return [A.x + HALO.x * z, A.y + HALO.y * z, HALO.rx * z, HALO.ry * z]; },
    /* how much of what drifts by is to be seen at a point: nothing round a face, and little on what is bright, where the light of a firefly would lie as on a sheet */
    free(S) {
      const [a, b] = shown(); if (!a || !OWN[held.who] || !light(a)) return null; const A = box(S, a), B = b && box(S, b), on = (q, x, y) => [(x / m.PR - q.x) / q.w, (y / m.PR - q.y) / q.h], inside = ([u, v]) => u > 0 && u < 1 && v > 0 && v < 1;
      return (x, y) => { const p = on(A, x, y), lit = inside(p) ? smooth(0.15, 0.5, at({ u: p[0], v: p[1] })) : B && inside(on(B, x, y)) ? 0.7 : 0; return mix(1, smooth(0.1, 0.2, Math.hypot((p[0] - a.focus[0]) * A.w / A.h, p[1] - a.focus[1])) * (1 - 0.85 * lit), smooth(0, 0.6, a.k)); };
    },
    fly(p, S, k, clk) {
      if (dv < 0.9) falling(clk, k); animal(S, k); const [a, b] = shown(), n = S.night, pk = a ? a.k : 0; if (ripe && wind >= 0) away(S, k); if (!a || pk < 0.004 || above() > 0) return;
      const A = box(S, a); m.soft('D', 0, () => moths(p, A, clk, smooth(0.5, 0.9, pk) * k, n, S.w < 700 ? 2 : 4, true));
      if (held.who === 'hands' && b) { const { g, u, x, y } = between(S, a, b, clk), on = smooth(0.6, 1, pk) * k; p.spark(x, y, (2.5 - 0.8 * g) * m.PR / 0.62, [186, 255, 120], n * on * (0.65 + 0.35 * Math.sin(clk * 4) * (1 - g))); if (n < 0.95) { const sit = smooth(0.94, 1, g); m.soft('D', 0, () => moth(p, x, y - 26 * smooth(0.2, 0.6, g) * m.PR, (19 - 4 * sit) * m.PR, Math.cos(u * Math.PI * 2 + 1.57) * -0.7 * (1 - sit), mix(0.12 + 0.88 * Math.abs(Math.sin(clk * 9)), 0.72 + 0.28 * Math.sin(clk * 1.3), sit), 0, on * (1 - n))); } }
    },
    draw(S, k, t) {
      const K = m.PR, n = S.night, h = above(), [a, b] = shown(), pk = a ? a.k : 0, P0 = m.project(hx, gy, hz) ? { x: m.P.x, y: m.P.y } : { x: S.w / 2 * K, y: (S.oy + S.vh / 2) * K }, wide = h > 0.05 ? 1.16 * R0 * m.F / (h - 0.012) + 2 : 1e5;
      const earth = two([104, 76, 50], [44, 48, 50], n), pale = two([206, 184, 142], [132, 160, 160], n), light1 = smooth(0.35, 1, dv);
      m.stand(h > 0.1 ? h : 0.05, (p) => p.own({ kind: 'earth', x: P0.x, y: P0.y, turn: m.cam.roll, r: R0, h, end: END, a: k, light: light1 * mix(1, 0.8, n), earth, pale, box: [P0.x - wide, P0.y - wide, P0.x + wide, P0.y + wide] }), { blur: 0, last: h <= 0.1 });
      if (!a || pk < 0.004 || h > 0) return;
      const A = box(S, a);
      const { who, g } = held, old = who === 'ouroboros', own = OWN[who] || null, small = S.w < 700 ? 0.66 : 1, z = A.w / a.img.width, more = old ? { x: A.x + PATH[0] * z, y: A.y + PATH[1] * z, w: PATH[2] * z, h: PATH[3] * z } : b ? box(S, b) : null, T = m.G.picture(mended(who, a, g), 5, { mono: true }), T2 = more ? m.G.picture(old ? path() : b, 6, { mono: true }) : null;
      /* the dark grass is everywhere, the pale only where the picture is, and so as fine as the same number of blades allows */
      const fit = (q) => [q.x * K, q.y * K, q.w * K, q.h * K], dark = bed(28 * small * K, -8, -6, m.W + 16, m.H + 50), l0 = more || A, x0 = Math.max(-8, Math.min(A.x, l0.x) * K - 8), y0 = Math.max(-6, Math.min(A.y, l0.y) * K - 6), x1 = Math.min(m.W + 8, Math.max(A.x + A.w, l0.x + l0.w) * K + 8), y1 = Math.min(m.H + 40, Math.max(A.y + A.h, l0.y + l0.h) * K + 24 * K), blade = (own ? own.blade : 26) * small * K;
      const lamp = own && own.lamp, at1 = lamp && (S.w < S.h && own.tall ? own.tall : lamp), dim = (own && own.dim) || [1, 1], hit = own && own.hit && blow.t < 1.3 ? 1 - blow.t / 1.3 : 0, down = clamp(a.erosion * 0.25, 0, 0.5), gap = who === 'hands';
      m.stand(0.045, (p) => p.own({ kind: 'bank', all: true, tex: T, fit: fit(A), two: T2 ? { tex: T2, fit: fit(more), k: old ? mix(1, 0.66, n) : b.k } : null, dark, pale: bed(blade, x0, y0, x1 - x0, y1 - y0, dark.cols * dark.rows), up: smooth(0, 0.7, pk), k: smooth(0.08, 0.92, pk), a: k, t, loose: 0.1, flow: 0.75 + env.weather.now * 0.7,
        tone: own ? own.tone : [down / (a.gain * 1.36), 1 / (a.gain * 1.36), 0.74, 1.15], lod: Math.max(0, Math.log2(a.img.width / (A.w * K))), edge: (own && own.edge) || [0.05, 0.09], fray: 0.12, hand: [m.hand.x, m.hand.y, m.hand.r * 0.8, m.hand.k], rough: (own && own.rough) || 1, dim: mix(dim[0], dim[1], g),
        lamp: gap ? [S.w / 2 * K, (S.oy + S.vh / 2) * K, 120 * small * K, 2.1 + 0.4 * Math.sin(t * 1.6) + g] : lamp ? [(A.x + at1[0] * A.w) * K, (A.y + at1[1] * A.h) * K, mix(lamp[2], lamp[3], g) * A.h * K * (1 + 0.5 * hit * hit), 1 + 0.04 * Math.sin(t * 5.3) * Math.sin(t * 2.1) * (1 - g)] : [0, 0, 1, 0],
        blow: hit ? [(A.x + at1[0] * A.w) * K, (A.y + at1[1] * A.h) * K, (1 - Math.pow(hit, 1.7)) * 0.95 * Math.max(A.w, A.h) * K, own.hit * hit] : [0, 0, 0, 0],
        ramp: [two([22, 45, 19], [5, 22, 29], n), two([52, 88, 30], [16, 48, 58], n), two([107, 150, 52], [58, 103, 113], n), two([194, 188, 94], [143, 182, 188], n), two([250, 243, 198], [232, 244, 244], n)] }), { blur: 0, last: true, fine: true });
      if (old) m.stand(0.0415, (p) => snake(p, S, A, t, k * smooth(0.35, 0.8, pk)), { blur: 0, last: true, fine: true });
      if (ripe) heads(S, a, t, k * smooth(0, 0.5, pk));
      if (!light(a)) return; const acc = (a.accent || 0) * (old ? smooth(0.94, 1, g) : 1) /* about the serpent nothing flowers before it has its tail */, f = own && own.free, stay = (q) => !f || Math.hypot((q.u - f[0]) * A.w / A.h, q.v - f[1]) > f[2];
      if (who === 'veil') m.stand(0.0412, (p) => web(p, S, A, t, k * smooth(0.5, 0.95, pk)), { blur: 0, last: true, fine: true });
      if (acc > 0.002 && n < 0.9) m.stand(0.04, (p) => wet.rim.filter(stay).slice(0, POPPIES).forEach((q, i) => { const g1 = smooth(0, 0.008, acc - i * 0.0021); if (g1 < 0.02) return; const [x, y] = place(A, q), L = 34 * small * K * g1 * q.s, w = q.p > 2.2 ? FLORA.redC : FLORA.redA, r = Math.sin(t * 1.3 + q.p) * 0.12 + (q.p - 3.1) * 0.12; p.flora(x - Math.sin(r) * L / 2, y + Math.cos(r) * L / 2, Math.sin(r) * L, -Math.cos(r) * L, L * w.r / 2, 0, w.uv, { a: smooth(0, 0.2, g1) * (1 - n) * smooth(0.3, 0.6, pk) }); }), { blur: 0, last: true });
      m.stand(0.038, (p) => moths(p, A, t, smooth(0.5, 0.9, pk) * k, n, S.w < 700 ? 2 : 4, false), { blur: 0, last: true });
      /* the grass one stands in, in front of it all: what the picture grows out of. As the ending turns the ground to straw it comes up thick in the two corners, for the marks there are pale, and stay so */
      const thick = who === 'ending' ? smooth(0.25, 0.8, a.gain) : 0;
      m.stand(0.034, (p) => { const c1 = [12, 32, 14], c2 = [62, 108, 40], N = Math.round(S.w / 21); for (let i = 0; i < N; i++) { const r = M.hash(i, 3), r2 = M.hash(i, 8), x = (i + r) / N * m.W * 1.1 - m.W * 0.05, H = (30 + 70 * r2 * r2 + 170 * Math.pow(Math.abs(x / m.W - 0.5) * 2, 4)) * K * smooth(0.05, 0.85, pk - r * 0.15), le = (r - 0.5) * 0.9 + Math.sin(t * 0.9 + i * 1.3) * 0.05 + env.weather.now * 0.2; if (H > 2) p.ribbon(x, m.H + 16, x + le * H * 0.2, m.H + 16 - H * 0.62, x + le * H, m.H + 16 - H, (8 + 9 * r) * K, 1, c1, c2, 0.98, 0.55, r2 > 0.5 ? 1 : -1, 0, 0.62); }
        if (thick > 0.03) for (const [x0, w, n1] of [[-12, S.phone ? 170 : 190, 17], [S.w + 12, S.phone ? -230 : -330, 29]]) for (let i = 0; i < n1; i++) { const r = M.hash(i, 21), r2 = M.hash(i, 34), u = (i + 0.9 * r) / n1, x = (x0 + w * u) * K, H = (92 + 62 * (1 - u) * r2 + 34 * r) * (1 - 0.62 * smooth(0.74, 1, u)) * K * thick, le = (r2 - 0.5) * 0.6 + Math.sin(t * 0.9 + i * 1.7) * 0.05 + env.weather.now * 0.2; p.ribbon(x, m.H + 16, x + le * H * 0.2, m.H + 16 - H * 0.62, x + le * H, m.H + 16 - H, (19 + 10 * r) * K, 1, c1, [40, 78, 32], 0.98, 0.5, r > 0.5 ? 1 : -1, 0, 0.62); } }, { blur: 6.5 * K / 0.62, last: true });
      /* dew, where the moon finds it, and fireflies among it */
      if (n > 0.02) { const e = a.focus; for (const q of SPOTS) { const v = at(q), fire = q.h < 0.07 + acc * 3; if (fire ? v > 0.2 || !beside(q) : v < 0.3 || q.h > 0.5) continue; const tw = Math.pow(0.5 + 0.5 * Math.sin(t * q.f * 2 + q.p), 5), face = smooth(0.10, 0.22, Math.hypot(q.u - e[0], q.v - e[1])), [x, y] = place(A, q); m.pen.spark(x, y, (fire ? 1.1 : 0.7) * K / 0.62 * q.s, fire ? [168, 255, 104] : [216, 240, 255], n * pk * face * (fire ? 0.26 + 0.95 * tw : v * (0.12 + 0.6 * tw)) * (0.85 + 0.5 * g)); } }
    },
    veil(S, words) { const c = words.filter((q) => q.k === 'note' || q.k === 'text' || q.k === 'foot').map((q) => ({ left: q.left, top: q.top, width: q.width, height: q.height, k: 0.8, o: { dark: true, wash: 0.5, r: 60 * m.PR } })); return c.concat(atCorners(() => ({ k: 0.6, o: { dark: true, wash: 0.4, r: 80 * m.PR } })).filter((q) => q.name === 'passage' || q.name === 'senses' || q.name === 'player')); },
  };
};
