/* ---------- the walk, the lamp and the light ---------- */
/* how one goes from the picture to each place, and back */
const WAYS = { along: 0, into: 1, under: 2, flake: 3, turn: 4 };
const PATHS = { book: ['into', [0.86, 0.5]], descent: ['under', [0, 1]], archive: ['along', [0, -1]], wall: ['flake', [0.5, 0.86]], forum: ['along', [-1, 0]], music: ['along', [-1, 0]], gate: ['turn', [1, 0]] };
function World(V, box) {
  const R = Ground(box); if (!R) return Flat(V, box);
  const { G, gl } = R, S = V.S, rate = +(V.q.get('fps') || 0), hz = (f) => (rate ? Math.min(rate, f) : f);
  const front = U.canvas(8, 8), fx = U.ctx(front); V.front.appendChild(front);
  const heldL = U.held(hz(24)), heldI = U.held(hz(11)), heldM = U.held(hz(12)); let heldS = {};
  const st = { S, R, u: 1, c: { x: 0, y: 0, s: 1 }, T: 0, room: 'home', from: null, k: 1, way: 0, dir: [0, 0], focus: new Float32Array(7) };
  /* the lamp */
  const lamp = { x: 0, y: 0, z: 118, i: 0, on: false, px: -1, py: -1, at: -1e9 };
  st.lamp = lamp; const TW = 128, TH = 80, trail = new Float32Array(TW * TH), tb = new Uint8Array(TW * TH * 2), trT = G.tex(TW, TH, { internal: gl.RG8, format: gl.RG }), none = G.tex(1, 1, { data: new Uint8Array(4) });
  const lightP = R.prog('light', LIGHT), walkP = () => R.prog('walk', WALK), copyP = null;
  const rooms = {}, progs = {}, prog = (id) => progs[id] || (progs[id] = G.prog(V.VS, SCENE + (ROOMS[id] || ROOMS.home).frag)), room = (id) => { const d = ROOMS[id] || ROOMS.home; return rooms[id] || (rooms[id] = { id, d, p: prog(id), tex: d.assets ? d.assets(R) : {}, held: U.held(hz(d.fps || 8)) }); };
  /* a room is made ready while somebody still reaches for its door, or while nothing happens, so that no walk begins with a stop:
     the driver links it on the side, and when that is done the same program is there at once */
  const par = gl.getExtension('KHR_parallel_shader_compile'), warm = { id: '', p: null, at: 0 };
  function ahead(now) {
    if (warm.p) { if (!gl.getProgramParameter(warm.p, par.COMPLETION_STATUS_KHR)) return; prog(warm.id); gl.deleteProgram(warm.p); warm.p = null; warm.at = now; return; }
    if (S.route || st.k < 1 || V.hold || V.moving) { warm.at = now; return; }
    const near = S.focus >= 0 && S.focusK > 0.2 ? S.doors[S.focus].id : '', id = near && ROOMS[near] ? near : now - warm.at > 5000 ? Object.keys(ROOMS).find((k) => !progs[k]) : ''; if (!id) return;
    if (id === near && !rooms[id] && (progs[id] || !par)) { warm.at = now; room(id); return; } if (progs[id] || !par) return;
    const p = gl.createProgram(); for (const [t, q] of [[gl.VERTEX_SHADER, V.VS], [gl.FRAGMENT_SHADER, SCENE + ROOMS[id].frag]]) { const h = gl.createShader(t); gl.shaderSource(h, q); gl.compileShader(h); gl.attachShader(p, h); gl.deleteShader(h); } gl.linkProgram(p); warm.id = id; warm.p = p;
  }
  let W = 0, H = 0, size = '', mixed = false, first = true;
  function resize() {
    const w = S.w, h = S.h, cap = Math.sqrt(Math.min(1, 2.35e6 / (w * h * S.dpr * S.dpr))), k = S.dpr * cap * +(V.q.get('scale') || 1); W = Math.max(2, Math.round(w * k)); H = Math.max(2, Math.round(h * k));
    if (R.size(W, H)) first = true;
  }
  const common = (p) => { G.bind(p.u.uCq, 14, R.cracks); G.bind(p.u.uNz, 15, R.noise); R.set(p, { uR: [W, H], uS: [S.w, S.h], uT: st.T, uN: S.night, uU: st.u, uK: st.k, uC: [st.c.x, st.c.y, st.c.s, S.u], uL: [lamp.x, lamp.y, lamp.z], uCs: st.cs }); };
  /* a room, painted */
  function paint(id, t) {
    const r = room(id), p = r.p.use(); gl.bindFramebuffer(gl.FRAMEBUFFER, t.f); gl.viewport(0, 0, W, H); common(p); let u = 0; for (const n in r.tex) G.bind(p.u[n], u++, r.tex[n].tex);
    if (r.d.pictures) { pictures(p, r.d.pictures, u, r.d.lie); u += 2; } G.bind(p.u.uTr, 13, trT); R.set(p, shared()); arrays(p); if (r.d.values) R.set(p, r.d.values(st, p)); if (r.d.more) r.d.more(st, p, gl, G, u); G.full();
  }
  let ringK = 0, nimK = 0; const arcs = new Float32Array(14), door = new Float32Array(28);
  function shared() {
    const e = V.ellipse(); V.stretches(S.phone ? 30 : 50).forEach((s, i) => { arcs[i * 2] = s.a0; arcs[i * 2 + 1] = s.a1; });
    S.doors.forEach((d, i) => { door[i * 4] = d.x; door[i * 4 + 1] = d.y; door[i * 4 + 2] = st.focus[i]; door[i * 4 + 3] = i; });
    return { uRing: [e.cx, e.cy + S.oy, e.Rx, e.Ry], uRk: ringK, uNk: nimK };
  }
  const arrays = (p) => { const a = p.u['uArc[0]'], d = p.u['uDo[0]']; if (a) gl.uniform2fv(a, arcs); if (d) gl.uniform4fv(d, door); };
  /* the light of the place, on the way from one to the next, by day and by night */
  const m = (x, y, q) => (typeof x === 'number' ? U.lerp(x, y, q) : x.map((v, i) => U.lerp(v, y[i], q)));
  const v = (key, nkey) => { const n = S.night, a = (ROOMS[st.room] || ROOMS.home).light, b = st.from && st.k < 1 ? (ROOMS[st.from] || ROOMS.home).light : a; return m(m(b[key], b[nkey] === undefined ? b[key] : b[nkey], n), m(a[key], a[nkey] === undefined ? a[key] : a[nkey], n), A.MJ(st.k)); };
  function light(t) {
    const p = lightP.use();
    gl.bindFramebuffer(gl.FRAMEBUFFER, null); gl.viewport(0, 0, W, H); common(p); G.bind(p.u.uA, 0, t.a); G.bind(p.u.uB, 1, t.b); G.bind(p.u.uTr, 2, trT);
    R.set(p, { uLi: lamp.i * v('li', 'liN'), uLr: v('lr', 'lrN') * Math.max(0.62, Math.min(1.2, S.h / 900)), uVg: v('vg', 'vgN'), uRl: v('rl', 'rlN'), uCk: v('ck', 'ckN'), uGn: v('gn', 'gnN'), uLc: v('lamp', 'lampN'), uAb: v('ab', 'abN'), uAm: v('am', 'amN'), uHz: v('hz', 'hzN') });
    G.full();
  }
  /* where the light goes when nobody holds it: slowly round the picture, never the same way twice */
  function drift(t) { const c = S.center, a = t * 0.043, w = S.w, h = S.h; return S.route ? [w * (0.5 + 0.30 * Math.sin(a * 1.3 + 1)), h * (0.36 + 0.2 * Math.sin(a * 1.9))] : [c.x + c.s * (0.5 + 0.62 * Math.sin(a * 1.7 + 0.72)), c.y + c.s * (0.46 + 0.34 * Math.sin(a * 2.6 + 2.2))]; }
  function carry(dt, now) {
    const p = S.ptr, touch = matchMedia('(pointer: coarse)').matches, held = p.seen && now - p.at < (touch ? 1600 : 9000) || p.down, f = S.focus >= 0 && S.focusK > 0.05 ? S.doors[S.focus] : null;
    const to = held ? [p.x, p.y] : f ? [f.x, f.y] : drift(STILL ? 0 : S.t);
    if (!lamp.on || V.hold) { lamp.x = to[0]; lamp.y = to[1]; lamp.on = true; } const k = 1 - Math.exp(-dt * (held ? 9 : 1.6)), ox = lamp.x, oy = lamp.y; lamp.x += (to[0] - lamp.x) * k; lamp.y += (to[1] - lamp.y) * k;
    const v = Math.hypot(lamp.x - ox, lamp.y - oy) / Math.max(dt, 0.004), want = held ? 1 : 0.8; lamp.i += (want - lamp.i) * (V.hold ? 1 : Math.min(1, dt * 1.5));
    lamp.v = v; return Math.abs(lamp.x - lamp.px) + Math.abs(lamp.y - lamp.py) > 0.4;
  }
  /* where there are words the ground keeps still: a soft mask beside the trail, made again when the words have moved */
  let wordsWere = '';
  function still0() {
    const more = (ROOMS[st.room] || {}).words, l = ((ROOMS[st.room] || {}).own ? [] : V.words()).concat(V.marks().filter((q) => q.name !== 'seal'), more ? more() : []), part = (r) => (typeof r.k === 'number' ? Math.round(r.k * 10) / 10 : 1), key = l.map((r) => [r.left, r.top, r.width, r.height].map((v) => Math.round(v / 3)).join() + ',' + part(r)).join(';'); if (key === wordsWere) return; wordsWere = key;
    const so = (ROOMS[st.room] || {}).soft, ay = S.h / TH, ax = S.w / TW, F = l.map((r) => (so ? so(S, r) : 26)); for (let y = 0; y < TH; y++) for (let x = 0; x < TW; x++) { let m = 0; const px = (x + 0.5) * ax, py = (y + 0.5) * ay; for (let i = 0; i < l.length; i++) { const r = l[i], dx = Math.max(r.left - px, px - r.left - r.width, 0), dy = Math.max(r.top - py, py - r.top - r.height, 0), v = part(r) * (1 - Math.min(1, Math.hypot(dx, dy) / F[i])); if (v > m) m = v; } tb[(y * TW + x) * 2 + 1] = m * m * (3 - 2 * m) * 255; }
  }
  /* the pictures of the site that this place makes, at most two */
  function pictures(p, kinds, u, lie) {
    const l = V.pictures.filter((q) => kinds.includes(q.kind) && q.k > 0.001).slice(-2), a = new Float32Array(8), b = new Float32Array(8), c = new Float32Array(8), d = new Float32Array(8);
    for (let i = 0; i < 2; i++) { const q = l[i]; if (!q) { G.bind(p.u['uPic' + i], u + i, none); continue; } G.picture(q, u + i); gl.uniform1i(p.u['uPic' + i], u + i); const bx = lie ? lie(q, S) : q.box; a.set([bx.x, bx.y, bx.w, bx.h], i * 4); b.set([q.k, q.going, (q.key % 997) / 997, q.accent], i * 4); c.set([q.gain, q.erosion, q.scatter, q.ceiling], i * 4); const fo = q.focus || [0.5, 0.5]; d.set([fo[0], fo[1], q.over ? 1 : 0, q.legible], i * 4); }
    gl.uniform4fv(p.u['uPa[0]'], a); gl.uniform4fv(p.u['uPb[0]'], b); gl.uniform4fv(p.u['uPc[0]'], c); gl.uniform4fv(p.u['uPd[0]'], d); return l.length;
  }
  function wipe(dt) {   /* the trail: what the lamp has passed over is clean for a while */
    const fade = Math.exp(-dt / 16), r = (S.phone ? 0.24 : 0.15) * S.h, k = V.hold ? 1 : Math.min(1, dt * 2.6), ay = S.h / TH, ax = S.w / TW, y0 = Math.max(0, Math.floor((lamp.y - r * 2) / ay)), y1 = Math.min(TH - 1, Math.ceil((lamp.y + r * 2) / ay)), x0 = Math.max(0, Math.floor((lamp.x - r * 2) / ax)), x1 = Math.min(TW - 1, Math.ceil((lamp.x + r * 2) / ax));
    for (let i = 0; i < trail.length; i++) trail[i] *= fade;
    for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) { const dx = (x + 0.5) * ax - lamp.x, dy = (y + 0.5) * ay - lamp.y, g = Math.exp(-(dx * dx + dy * dy) / (r * r)), i = y * TW + x; if (g > trail[i]) trail[i] += (g - trail[i]) * k; }
    for (let i = 0; i < trail.length; i++) tb[i * 2] = trail[i] * 255;
    still0(); gl.bindTexture(gl.TEXTURE_2D, trT); gl.texSubImage2D(gl.TEXTURE_2D, 0, 0, 0, TW, TH, gl.RG, gl.UNSIGNED_BYTE, tb);
  }
  const metals = Metals(R, front, fx, st, lamp);
  let night0 = -1, u0 = -1, ring0 = '';
  function frame(_, dt, now) {
    if (!W || gl.isContextLost()) return;
    st.T = STILL ? 3 : Math.floor(S.t * 12) / 12; const c = S.center; st.c = { x: c.x + c.s / 2, y: c.y + c.s / 2, s: c.s }; st.u = c.s / 558;
    /* the place one is in */
    const want = S.route && ROOMS[S.route] ? S.route : S.route ? 'gate' : 'home';
    if (want !== st.room) {
      R.keep(mixed ? R.mix : R.now); const back = want === 'home', w = PATHS[back ? st.room : want] || PATHS.gate; st.from = st.room; st.room = want; st.k = 0; st.way = WAYS[w[0]]; st.dir = back && (st.way === 0 || st.way === 4) ? [-w[1][0], -w[1][1]] : w[1]; st.back = back; st.since = 0; first = true;
    }
    st.since = (st.since || 0) + dt; const walking = st.k < 1; if (walking) { st.k = V.hold || STILL ? 1 : Math.min(1, st.k + dt / 1.9); }
    S.doors.forEach((d, i) => { const on = S.focus === i ? S.focusK : 0; st.focus[i] += (on - st.focus[i]) * (V.hold ? 1 : Math.min(1, dt * 5)); });
    const rk = S.ring && !S.route && !(V.chooser && V.chooser.on) ? 1 : 0, nk = S.route ? 0 : 1; const ease = V.hold ? 1 : Math.min(1, dt * 2.6); ringK += (rk - ringK) * ease; nimK += (nk - nimK) * ease;
    st.cs = v('cs', 'csN'); st.stir = Math.max(...st.focus); const moved = st.moved = carry(dt, now), r = room(st.room), alive = !STILL || first; const fresh = R.fresh; R.fresh = false;
    const turning = Math.abs(S.night - night0) > 1e-4, sceneDue = first || fresh || (alive && r.held(now)) || (r.d.live && r.d.live(st) && heldI(now)) || (turning && heldI(now)) || (walking && heldL(now)) || !!(r.d.follow && r.d.follow(st));
    if (sceneDue) { night0 = S.night; paint(st.room, R.now); }
    mixed = walking && st.k < 1;
    if (mixed) { const p = walkP().use(); gl.bindFramebuffer(gl.FRAMEBUFFER, R.mix.f); gl.viewport(0, 0, W, H); common(p); G.bind(p.u.uA0, 0, R.old.a); G.bind(p.u.uB0, 1, R.old.b); G.bind(p.u.uA1, 2, R.now.a); G.bind(p.u.uB1, 3, R.now.b); R.set(p, { uM: st.way, uE: A.MJ(st.k), uV: st.dir }); G.full(); }
    ahead(now);
    const lightDue = sceneDue || mixed || (moved && heldL(now)) || (!STILL && heldI(now)), metalDue = metals.due(moved, turning, now, first);
    if (!lightDue && !metalDue) return;
    if (lightDue) { wipe(Math.min(0.2, (now - (st.wiped || now)) / 1000)); st.wiped = now; lamp.px = lamp.x; lamp.py = lamp.y; }
    if (metalDue) metals.draw();
    light(mixed ? R.mix : R.now); first = false;
  }
  return {
    frame, resize,
    still(x, w, h) { light(mixed ? R.mix : R.now); x.drawImage(R.cv, 0, 0, w, h); },
    destroy() { front.remove(); document.documentElement.classList.remove('v-lit'); R.end(); },
    eye() { first = true; },
  };
}
/* Where there is no WebGL 2 the painting hangs there all the same, flat and still. The φ and the jewels were gilded beforehand:
   flat.webp, which nobody else loads. The dark rooms have their picture with little light on it, the light ones their ground, all
   of them the cracks; the pictures in them are drawn by the site (theme.js, takes). */
const FLAT = { dusk: asset('dusk.webp'), moon: asset('moon.webp'), near: asset('near.webp'), gilt: asset('flat.webp'), church: asset('church.webp'), sea: asset('sea.webp'), gold: asset('gold.webp'), gone: asset('gone.webp'), aisle: asset('aisle.webp'), cap: asset('cap.webp'), foot: asset('foot.webp'), ivy: asset('ivy.webp') };
const HANGS = { descent: ['church', 'church', 0.30, 0.46], music: ['sea', 'sea'], forum: ['dusk', 'moon'], gate: ['dusk', 'moon'] };   /* the picture by day and by night, and how much of the ground's colour lies over it */
/* the light rooms have no picture hung in them: each is its own stuff, as far as that can be painted flat */
const MADE = new Map(), made = (im, key, f) => { if (!im) return null; let c = MADE.get(key); if (!c) { c = U.canvas(im.width, im.height); const t = U.ctx(c, { willReadFrequently: true }); t.drawImage(im, 0, 0); f(t, c.width, c.height); MADE.set(key, c); } return c; };
const each = (f) => (t, w, h) => { const d = t.getImageData(0, 0, w, h), v = d.data; for (let i = 0; i < v.length; i += 4) f(v, i); t.putImageData(d, 0, 0); };
const over = (x, S, a, c) => { x.globalAlpha = a; x.fillStyle = c; x.fillRect(0, 0, S.w, S.h); x.globalAlpha = 1; };
const PLAIN = {
  wall(x, S, n, bg, get) {   /* the gold, and the bare place in it */
    const g = get('gold'), f = made(get('gone'), 'gone' + n, each((v, i) => { v[i + 3] = v[i]; v[i] = n ? 34 : 192; v[i + 1] = n ? 43 : 170; v[i + 2] = n ? 64 : 132; })), k = Math.max(S.w / 1440, S.h / 900), X = S.w / 2 - 720 * k, Y = S.h / 2 - 450 * k; if (!g || !f) return;
    x.drawImage(g, X, Y, 1440 * k, 900 * k); if (n) { x.globalCompositeOperation = 'color'; over(x, S, 1, '#2b3a55'); x.globalCompositeOperation = 'source-over'; } over(x, S, n ? 0.66 : 0.40, bg); x.drawImage(f, X, Y, 1440 * k, 900 * k);
  },
  archive(x, S, n, bg, get, st) {   /* the pillar before its church */
    const a = get('aisle'), [x0, x1, y0, y1] = st.uCo, W = x1 - x0, un = W / 378, sc = st.uSc, top = y0 + 290 * un, end = y1 + 6 * un, lit = (t, w, h) => { t.globalCompositeOperation = 'source-atop'; t.fillStyle = n ? 'rgba(10,14,24,.80)' : 'rgba(216,202,168,.40)'; t.fillRect(0, 0, w, h); };
    if (a) { const q = a.width / 860; x.drawImage(a, 0, 0, 429 * q, a.height, x0 - 430 * sc, -st.uPar, 430 * sc, 2470 * sc); x.drawImage(a, 431 * q, 0, 429 * q, a.height, x1 - 1, -st.uPar, 430 * sc, 2470 * sc); } over(x, S, n ? 0.84 : 0.58, bg);
    const g = x.createLinearGradient(x0, 0, x1, 0); for (const [o, v] of [[0, 0.46], [0.09, 0.12], [0.22, 0], [0.84, 0], [1, 0.34]]) g.addColorStop(o, 'rgba(' + (n ? '4,6,10' : '58,42,18') + ',' + v + ')');
    for (const c of [n ? '#121824' : bg, g]) { x.fillStyle = c; x.fillRect(x0, top, W, end - top); }
    for (const [k, X, Y, H] of [['cap', x0 - 119 * un, y0, 298 * un], ['foot', x0 - 112 * un, y1, 437 * un]]) { const c = made(get(k), k + n, lit); if (c) x.drawImage(c, X, Y, 600 * un, H); }
  },
  book(x, S, n, bg, get) {   /* two leaves, the border on the right one, the fold */
    const tall = S.phone || S.h > S.w * 1.15, m = tall ? S.h * 0.4 : S.w / 2, r = tall ? 60 : 120, iv = n || tall ? null : made(get('ivy'), 'ivy', each((v, i) => { for (let j = 0; j < 3; j++) v[i + j] = Math.min(255, v[i + j] * 1.17); }));
    if (iv) { const [s, y, up] = BORDER(S); x.save(); x.beginPath(); x.rect(S.w - 580 * s, 0, 580 * s, y + 136 * s); if (up) x.rect(S.w - 142 * s, 0, 142 * s, up); x.clip(); x.globalCompositeOperation = 'multiply'; x.drawImage(iv, S.w - 1440 * s, y, 1440 * s, 900 * s); x.restore(); }
    const g = tall ? x.createLinearGradient(0, m - r, 0, m + r) : x.createLinearGradient(m - r, 0, m + r, 0); for (const [o, v] of [[0, 0], [0.34, 0.07], [0.46, 0.34], [0.5, 0.72], [0.54, 0.34], [0.66, 0.07], [1, 0]]) g.addColorStop(o, 'rgba(' + (n ? '0,0,0' : '52,30,8') + ',' + v * (tall ? 0.4 : 1) + ')');
    x.fillStyle = g; if (tall) x.fillRect(0, m - r, S.w, 2 * r); else x.fillRect(m - r, 0, 2 * r, S.h);
  },
};
function Flat(V, box) {
  const S = V.S, root = document.documentElement, cv = document.createElement('canvas'), x = U.ctx(cv), fr = U.canvas(400, 500), fx = U.ctx(fr), im = {}, pillar = { S, since: 9, k: 1 }; let was = '', leaf = '', at = null;
  box.appendChild(cv); cv.style.cssText = 'position:absolute;inset:0;width:100%;height:100%'; V.front.appendChild(fr);
  const get = (k) => { if (im[k] === undefined) { im[k] = null; U.image(FLAT[k]).then((i) => { im[k] = i; was = leaf = ''; }).catch(() => {}); } return im[k]; };
  OAKREADY().then(() => { was = ''; });   /* the net of cracks, dark on white: 70-arrive.js */
  const night = () => (S.night > 0.5 ? 1 : 0);
  const draw = () => {
    const w = cv.width, h = cv.height, n = night(), c = S.center, u = c.s / 558, s = Math.max(u, S.w / 1440), cx = c.x + c.s / 2, cy = c.y + c.s / 2, hz = cy + (S.h > S.w * 1.15 ? c.s * 0.62 : 162 * u), hang = HANGS[S.route], sky = get(hang ? hang[n] : n ? 'moon' : 'dusk'), near = get('near');
    x.setTransform(w / S.w, 0, 0, h / S.h, 0, 0); x.globalAlpha = 1; x.fillStyle = getComputedStyle(root).getPropertyValue('--bg') || '#1a140b'; x.fillRect(0, 0, S.w, S.h);
    if (S.route) {
      const own = PLAIN[S.route]; if (own) own(x, S, n, x.fillStyle, get, at);
      else if (hang && sky) { const k = Math.max(S.w / sky.width, S.h / sky.height); x.drawImage(sky, (S.w - sky.width * k) / 2, (S.h - sky.height * k) / 2, sky.width * k, sky.height * k); x.globalAlpha = hang[2 + n] || (n ? 0.8 : 0.7); x.fillRect(0, 0, S.w, S.h); }
      if (OAK.craq) { x.globalCompositeOperation = 'multiply'; x.globalAlpha = hang ? 0.5 : n ? 0.26 : 0.10; NET(x, OAK.craq, S.w, S.h, S.w / 2, 1); x.globalCompositeOperation = 'source-over'; } x.globalAlpha = 1; return;
    }
    if (!sky) return;
    x.drawImage(sky, cx - 720 * s, hz - 612 * s, 1440 * s, 618 * s); x.save(); x.beginPath(); x.rect(0, hz, S.w, S.h - hz); x.clip(); x.translate(0, 2 * hz); x.scale(1, -1); x.drawImage(sky, cx - 720 * s, hz - 612 * s, 1440 * s, 618 * s); x.restore();
    const g = x.createLinearGradient(0, hz, 0, S.h); g.addColorStop(0, 'rgba(16,12,6,.25)'); g.addColorStop(1, 'rgba(12,9,5,.85)'); x.fillStyle = g; x.fillRect(0, hz, S.w, S.h - hz);
    if (near) { const m = near, k = u * Math.max(1, Math.min(1.28, S.w / 2 / (720 * u))), a = 565 / 1184 * m.width, y = hz - 612 * k; if (n) x.globalAlpha = 0.55; x.drawImage(m, 0, 0, a, m.height, Math.min(0, cx - 196 * u - 332 * k), y, 424 * k, 768 * k); x.drawImage(m, a, 0, m.width - a, m.height, Math.max(S.w, cx + 196 * u + 372 * k) - 464 * k, y, 464 * k, 768 * k); x.globalAlpha = 1; }
    // the nimbus, and the ring the doors turn on
    const e = V.ellipse(); x.strokeStyle = x.fillStyle = n ? '#c3cbd6' : '#e3b765'; x.lineWidth = 1.2; x.globalAlpha = 0.8;
    for (const r of [264, 259]) { x.beginPath(); x.arc(cx, cy, r * u, 0, 6.2832); x.stroke(); }
    x.beginPath(); for (let i = 0; i < 144; i++) { const a = i / 72 * Math.PI, r = i % 12 ? 274 + 6 * U.hash(i, 3) : 300; x.moveTo(cx + Math.cos(a) * 268 * u, cy + Math.sin(a) * 268 * u); x.lineTo(cx + Math.cos(a) * r * u, cy + Math.sin(a) * r * u); } x.stroke();
    V.stretches(S.phone ? 30 : 50).forEach((q) => { x.beginPath(); x.ellipse(e.cx, e.cy + S.oy, e.Rx, e.Ry, 0, q.a0, q.a1); x.stroke(); const [X, Y] = q.at(0.5); x.beginPath(); for (let i = 0; i < 8; i++) { const a = i / 4 * Math.PI, r = i % 2 ? 1.6 : 6; x.lineTo(X + Math.cos(a) * r, Y + Math.sin(a) * r); } x.fill(); });
  };
  /* leaf on what stands in front. The φ goes to its corner as a drawing, for on the way it closes, and this one cannot */
  const gild = () => {
    const n = night(), b = S.seal, gilt = get('gilt'), k = gilt ? 1 - U.smooth(0, 0.2, S.u) : 0, z = b.s * 1.12;
    S.doors.forEach((d) => { const c = d.a.querySelector('canvas.v-jewel'), key = n + (gilt ? 'g' : 'p'); if (!c || c.dataset.k === key) return; c.dataset.k = key; c.width = c.height = 112; const t = U.ctx(c);
      if (gilt) t.drawImage(gilt, KIND[d.id] * 112, n * 112, 112, 112, 0, 0, 112, 112); else { t.fillStyle = n ? '#c3cbd6' : '#d9a441'; t.beginPath(); t.arc(56, 56, 24, 0, 6.2832); t.fill(); } });
    if (gilt && leaf !== 'g' + n) { leaf = 'g' + n; fx.clearRect(0, 0, 400, 500); fx.drawImage(gilt, n * 400, 224, 400, 500, 0, 0, 400, 500); }
    fr.style.cssText = k <= 0 ? 'display:none' : 'opacity:' + k.toFixed(3) + ';width:' + (z * 0.64).toFixed(2) + 'px;height:' + (z * 0.8).toFixed(2) + 'px;transform:translate(' + (b.x - b.s * 0.06 + z * 0.18).toFixed(2) + 'px,' + (b.y - b.s * 0.06 + z * 0.13).toFixed(2) + 'px)'; root.style.setProperty('--v-ink', (1 - k).toFixed(3));
  };
  return {
    frame() { at = S.route === 'archive' ? ROOMS.archive.values(pillar) : null; const d = S.doors[0], k = [at ? at.uCo.map(Math.round).join() : S.route === 'book' ? BORDER(S).join() : '', cv.width, cv.height, S.route, root.dataset.sec, night(), S.center.x, S.center.y, S.center.s, d ? Math.round(d.x * 2) + ',' + Math.round(d.y * 2) : ''].join(); if (k !== was) { was = k; draw(); } gild(); },
    resize() { cv.width = Math.round(S.w * S.dpr); cv.height = Math.round(S.h * S.dpr); was = ''; },
    still(y, w, h) { y.drawImage(cv, 0, 0, w, h); }, destroy() { cv.remove(); fr.remove(); root.style.removeProperty('--v-ink'); }, eye() { was = ''; },
  };
}
