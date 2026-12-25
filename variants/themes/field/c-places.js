/* The places. Each is somewhere in the same meadow: where the camera stands (pose), the grass that grows there (fields),
   what else is there (draw), what is never still there (fly), and what the words need (veil). Things are given as they are seen
   from the place at rest, in parts of the screen, and are then really there: when the camera comes or goes they stay where they are.
   Nothing stands there at once: a place is drawn from the moment k leaves 0, so with k near 0 there is nothing to be seen of it yet, and all of
   it comes up, opens or is blown in by k, each thing at a time of its own. What belongs to the page waits for that too: this.came goes from 0 to 1
   once the page is there.

     kinds    the programs of the card it needs                  make(S)   sows it for a page of this size: a generator, in small pieces
     draw(S, k, t)       a picture of it, as it is at the time t; k: how much of it has grown
     fly(p, S, k, clk)   what is laid over the picture on every frame of the screen, since it goes too fast to be seen twelve times a second
     step(S, dt, clk, here)   what goes on in it          read(now, moving)   what it has to ask the page, before anything is written
     veil(S, words, marks)   the mist behind the words of its own page, and behind the marks in the corners
     mark(S)  says something else as long as something large is on its way: then there is a picture on every frame
     pace()   how fast the fastest thing goes that is in the picture, in its pixels a second */
const PLACES = {};
/* the sections turn from columns into one column each at a width of its own; a place follows its section */
const STACKED = { book: matchMedia('(max-aspect-ratio: 1/1)'), archive: matchMedia('(max-width: 640px)'), forum: matchMedia('(max-width: 820px), (max-height: 520px)'), music: matchMedia('(max-width: 899px)') };
const two = (a, b, t) => a.map((v, i) => v + (b[i] - v) * t);
/* While a page comes in whole, with a change of worlds, nothing in it has a way to go: what moves is at its end already */
const atOnce = () => V.hold || V.fresh;

function Stand(m, poseOf) {
  /* fn, with the camera where the place is looked at from */
  const rest = (fn) => m.from(poseOf(), fn), spot = (X, Y, z) => rest(() => m.unproject(X, Y, z));
  return {
    rest, spot,
    /* where a spot is now, and how much larger or smaller than at rest */
    see(p, z) { if (!m.project(p.x, p.y, p.z)) return null; return { x: m.P.x, y: m.P.y, z: m.P.z, k: m.P.s * z / m.F }; },
    /* a point of the screen at rest (painting pixels), seen from where the camera is now */
    hold(X, Y, z) { const p = spot(X, Y, z); return this.see(p, z); },
  };
}
/* where things of the page are, on the stage. They are asked all together before a frame writes anything, since a measure taken after
   that lays the page out there and then; on every frame while something moves, else as often as a picture is made. more: what else is asked */
const boxOf = (e) => { const r = e && e.getBoundingClientRect(); return r && r.width > 2 && r.height > 2 ? { left: r.left, top: r.top + S.oy, width: r.width, height: r.height } : null; };
const wider = (b, by) => b && { left: b.left - by, top: b.top - by, width: b.width + by * 2, height: b.height + by * 2 };
function Page(of, more) { const at = {}; let t = -1e9; return { at, read(now, moving) { if (!moving && now - t < 78) return; t = now; for (const k in of) at[k] = boxOf(V.find(of[k])[0]); if (more) more(now); } }; }
/* the corners of the screen speak in every place: what is behind the marks there. how(q): what one of them needs. On a phone the signs and the
   passage stand side by side across the foot of the page: there it is one shade from edge to edge, or each would have a side that is seen */
const atCorners = (how) => {
  const all = V.marks().filter((q) => q.name !== 'seal'), foot = S.phone ? all.filter((q) => q.name === 'senses' || q.name === 'passage') : [], l = all.filter((q) => !foot.includes(q));
  if (foot.length) { const top = Math.min(...foot.map((q) => q.top)); l.push({ name: 'passage', left: -60, top, width: S.w + 120, height: Math.max(...foot.map((q) => q.top + q.height)) - top }); }
  return l.map((q) => Object.assign({}, q, how(q)));
};
/* grass sown for a camera of its own: fine where it is near, wider and sparser away from it. o: { near, far, cell, grow,
   h: [least, more], wide, seed } */
function* sow(m, pose, o) {
  const R = M.rng(o.seed || 3), out = [], cy = Math.cos(pose.yaw), sy = Math.sin(pose.yaw), far = o.far || 14, cell0 = o.cell || 0.045, grow = o.grow || 0.042, h = o.h || [0.09, 0.19];
  for (let z = o.near || 0.1; z < far;) {
    const cell = cell0 + grow * z, w = (o.wide || 1.15) * z + 0.35;
    for (let x = -w; x < w; x += cell) { const a = x + (R() - 0.5) * cell, b = z + (R() - 0.5) * cell, X = pose.x + a * cy + b * sy, Z = pose.z - a * sy + b * cy, n = 0.5 + 0.5 * M.vn(X * 0.4 + 11, Z * 0.4); out.push(m.tuft(X, Z, cell, (h[0] + h[1] * R()) * (0.68 + 0.55 * n), (R() * 1e9) | 0)); }
    z += cell; yield;
  }
  return out;
}
/* a plant of the plate, standing between two spots of the meadow: a foot, a tip; w: how wide it is to its height */
function plantAt(m, st, S, o) {
  const k = m.PR, a = st.spot(o.a[0] * S.w * k, (S.oy + o.a[1] * S.vh) * k, o.z), b = st.spot(o.b[0] * S.w * k, (S.oy + o.b[1] * S.vh) * k, o.zb || o.z), f = FLORA[o.p];
  return Object.assign({ A: a, B: b, uv: f.uv, r: f.r, ph: (o.a[0] * 7.3 + o.a[1] * 3.1) % 6.28, lean: 0, lit: 1, fog: 0, shade: 0, a: 1 }, o, { a: o.alpha === undefined ? 1 : o.alpha });
}
function drawPlant(m, p, q, clk, gust, how = {}) {   /* how.grow: how far it has come up out of the ground */
  const g = how.grow === undefined ? 1 : how.grow; if (g < 0.02 || !m.project(q.A.x, q.A.y, q.A.z)) return; const x = m.P.x, y = m.P.y; if (!m.project(q.B.x, q.B.y, q.B.z)) return; const ux = (m.P.x - x) * g, uy = (m.P.y - y) * g, L = Math.hypot(ux, uy);
  const lean = q.lean + Math.sin(clk * 0.9 + q.ph) * 0.022 + Math.sin(clk * 2.3 + q.ph * 2.1) * 0.007 + gust * 0.09;
  p.flora(x + (how.dx || 0), y + (how.dy || 0), ux, uy, L * q.r * 0.5 * (how.wide || 1), lean, q.uv, { flip: q.flip, lit: how.shadow ? -1 : q.lit, fog: q.fog, shade: q.shade, a: (how.a === undefined ? 1 : how.a) * q.a * Math.min(1, g * 6) });
}
/* a moth, or a white butterfly, s its wing: four wings, open or shut (o), each a fan of strokes out of the shoulder; the fore ones have a dark tip and a spot */
function moth(p, x, y, s, turn, o, n, a) {
  const w = 0.16 + 0.84 * o, C = Math.cos(turn) * s, N = Math.sin(turn) * s, at = (u, v) => [x + u * C - v * N, y + u * N + v * C], c = two([252, 252, 240], [226, 240, 238], n), e = two([232, 234, 200], [150, 184, 190], n), d = two([72, 76, 58], [54, 84, 94], n), u = [74, 66, 50];
  /* each wing is a fan: the hind ones round and turned down, the fore ones broad, and nearly level at their front edge */
  for (const q of [-1, 1]) {
    for (const [v, g0, g1, r0, r1, w1, h] of [[0.10, -1.22, -0.38, 0.86, 1.02, 0.36, e], [-0.22, 0.50, -0.20, 1.62, 1.02, 0.42, c]]) for (let i = 0; i < 4; i++) { const b = at(0, v), j = i / 3, g = M.mix(g0, g1, j), r = M.mix(r0, r1, j), t = at(q * w * Math.cos(g) * r, v - Math.sin(g) * r), k = at(q * w * Math.cos(g) * r * 0.5, v - Math.sin(g) * r * 0.5); p.ribbon(b[0], b[1], k[0], k[1], t[0], t[1], s * 0.12, s * w1 * (0.5 + 0.5 * w), h, h, a, 0, q, 0); }
    const f = at(q * w * 1.30, -0.92), l = at(q * w * 0.80, -0.40); p.disc(f[0], f[1], s * 0.17, ...d, 0.8 * a, 0.8 * a, 0.7); p.disc(l[0], l[1], s * 0.08, ...d, 0.7 * a, 0.7 * a, 0.8);
  }
  const t0 = at(0, -0.52), t1 = at(0, 0.62); p.seg(t0[0], t0[1], t1[0], t1[1], Math.max(1.1, s * 0.17), ...u, a); for (const q of [-1, 1]) { const f = at(q * 0.34, -1.05); p.seg(t0[0], t0[1], f[0], f[1], Math.max(0.6, s * 0.04), ...u, 0.85 * a); }
}
/* a ladybird, looking along (ux, uy), with as many spots as are asked for: in pairs, and the odd one behind the neck */
const SPOTS_AT = [[0.105, 0.455], [0.135, 0.585], [0.075, 0.70], [0.055, 0.565], [0.165, 0.515], [0.125, 0.675], [0.05, 0.455], [0.045, 0.755], [0.095, 0.53], [0.17, 0.62], [0.09, 0.63]];
function beetle(m, p, x, y, ux, uy, L, n, a, o = {}) {
  const f = FLORA.beetle, l = Math.hypot(ux, uy) || 1; ux /= l; uy /= l; const nx = -uy, ny = ux, fx = x - ux * L * 0.5, fy = y - uy * L * 0.5; p.disc(x - ux * L * 0.05 + 2.5 * m.PR, y + 3.5 * m.PR, L * 0.27, 10, 26, 12, 0.34 * a, 0, 0.2); p.flora(fx, fy, ux * L, uy * L, L / 2, 0, f.uv, { a, lit: o.lit || 1.08, warm: o.warm || 0 });
  n = Math.max(0, Math.min(23, n | 0)); const r = L * (n < 4 ? 0.040 : n < 8 ? 0.034 : n < 13 ? 0.027 : 0.022), dot = (u, v) => { const X = x + nx * u * L + ux * (0.5 - v) * L, Y = y + ny * u * L + uy * (0.5 - v) * L; p.disc(X, Y, r, 22, 14, 12, a, a, 0.86); }; if (n % 2) dot(0, 0.415); for (let i = 0; i < n >> 1; i++) { const [u, v] = SPOTS_AT[i]; dot(u, v); dot(-u, v); }
}
/* an ant on its way: three beads and six legs */
function ant(p, x, y, ux, uy, s, t, c, a) {
  const l = Math.hypot(ux, uy) || 1; ux /= l; uy /= l; const nx = -uy, ny = ux; for (let i = 0; i < 6; i++) { const q = i < 3 ? 1 : -1, j = i % 3, f = Math.sin(t * 9 + i * 2.1) * 0.35, bx = x + ux * (0.25 - j * 0.22) * s, by = y + uy * (0.25 - j * 0.22) * s, kx = bx + nx * q * s * 0.42 + ux * (0.38 - j * 0.38 + f) * s, ky = by + ny * q * s * 0.42 + uy * (0.38 - j * 0.38 + f) * s; p.seg(bx, by, kx, ky, Math.max(0.6, s * 0.07), c[0], c[1], c[2], a); p.seg(kx, ky, kx + nx * q * s * 0.24 + ux * (0.12 - j * 0.16) * s, ky + ny * q * s * 0.24 + uy * (0.12 - j * 0.16) * s, Math.max(0.5, s * 0.05), c[0], c[1], c[2], a * 0.9); }
  for (const q of [-1, 1]) p.seg(x + ux * s * 0.72, y + uy * s * 0.72, x + ux * s * 1.15 + nx * q * s * 0.3, y + uy * s * 1.15 + ny * q * s * 0.3, Math.max(0.5, s * 0.05), c[0], c[1], c[2], a); p.disc(x - ux * s * 0.52, y - uy * s * 0.52, s * 0.30, c[0], c[1], c[2], a, a, 0.8); p.disc(x, y, s * 0.17, c[0], c[1], c[2], a, a, 0.85); p.disc(x + ux * s * 0.52, y + uy * s * 0.52, s * 0.22, c[0], c[1], c[2], a, a, 0.85);
}
