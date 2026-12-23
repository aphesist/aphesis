/* ---------- the walk, the lamp and the light ---------- */
/* how one goes from the picture to each place, and back */
const WAYS = { along: 0, into: 1, under: 2, flake: 3, turn: 4 };
const PATHS = { book: ['into', [0.86, 0.5]], descent: ['under', [0, 1]], archive: ['along', [0, -1]], wall: ['flake', [0.5, 0.86]], forum: ['along', [-1, 0]], music: ['along', [-1, 0]], gate: ['turn', [1, 0]] };
function World(V, box) {
  const R = Ground(box); if (!R) return null;
  const { G, gl } = R, S = V.S, rate = +(V.q.get('fps') || 0), hz = (f) => (rate ? Math.min(rate, f) : f);
  const front = U.canvas(8, 8), fx = U.ctx(front); V.front.appendChild(front);
  const heldL = U.held(hz(24)), heldI = U.held(hz(11)), heldM = U.held(hz(12)); let heldS = {};
  const st = { S, R, u: 1, c: { x: 0, y: 0, s: 1 }, T: 0, room: 'home', from: null, k: 1, way: 0, dir: [0, 0], focus: new Float32Array(7) };
  /* the lamp */
  const lamp = { x: 0, y: 0, z: 118, i: 0, on: false, px: -1, py: -1, at: -1e9 };
  st.lamp = lamp; const TW = 128, TH = 80, trail = new Float32Array(TW * TH), tb = new Uint8Array(TW * TH * 2), trT = G.tex(TW, TH, { internal: gl.RG8, format: gl.RG }), none = G.tex(1, 1, { data: new Uint8Array(4) });
  const lightP = R.prog('light', LIGHT), walkP = () => R.prog('walk', WALK), copyP = null;
  const rooms = {}, room = (id) => { const d = ROOMS[id] || ROOMS.home; return rooms[id] || (rooms[id] = { id, d, p: G.prog(V.VS, SCENE + d.frag), tex: d.assets ? d.assets(R) : {}, held: U.held(hz(d.fps || 8)) }); };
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
    let to = held ? [p.x, p.y] : f ? [f.x, f.y] : drift(STILL ? 0 : S.t + (DEV.t || 0)); if (DEV.lamp) to = DEV.lamp;
    if (!lamp.on || V.hold) { lamp.x = to[0]; lamp.y = to[1]; lamp.on = true; } const k = 1 - Math.exp(-dt * (held ? 9 : 1.6)), ox = lamp.x, oy = lamp.y; lamp.x += (to[0] - lamp.x) * k; lamp.y += (to[1] - lamp.y) * k;
    const v = Math.hypot(lamp.x - ox, lamp.y - oy) / Math.max(dt, 0.004), want = held ? 1 : 0.8; lamp.i += (want - lamp.i) * (V.hold ? 1 : Math.min(1, dt * 1.5));
    lamp.v = v; return Math.abs(lamp.x - lamp.px) + Math.abs(lamp.y - lamp.py) > 0.4;
  }
  /* where there are words the ground keeps still: a soft mask beside the trail, made again when the words have moved */
  let wordsWere = '';
  function still0() {
    const more = (ROOMS[st.room] || {}).words, l = V.words().concat(V.marks().filter((q) => q.name !== 'seal'), more ? more() : []), key = l.map((r) => [r.left, r.top, r.width, r.height].map((v) => Math.round(v / 3)).join()).join(';'); if (key === wordsWere) return; wordsWere = key;
    const so = (ROOMS[st.room] || {}).soft, ay = S.h / TH, ax = S.w / TW, f = so ? so(S) : 26; for (let y = 0; y < TH; y++) for (let x = 0; x < TW; x++) { let m = 0; const px = (x + 0.5) * ax, py = (y + 0.5) * ay; for (const r of l) { const dx = Math.max(r.left - px, px - r.left - r.width, 0), dy = Math.max(r.top - py, py - r.top - r.height, 0), v = 1 - Math.min(1, Math.hypot(dx, dy) / f); if (v > m) m = v; } tb[(y * TW + x) * 2 + 1] = m * m * (3 - 2 * m) * 255; }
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
    for (let i = 0; i < trail.length; i++) tb[i * 2] = DEV.clean !== undefined ? DEV.clean * 255 : trail[i] * 255;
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
    const lightDue = sceneDue || mixed || (moved && heldL(now)) || (!STILL && heldI(now)), metalDue = metals.due(moved, turning, now, first);
    if (!lightDue && !metalDue) return;
    if (lightDue) { wipe(Math.min(0.2, (now - (st.wiped || now)) / 1000)); st.wiped = now; lamp.px = lamp.x; lamp.py = lamp.y; }
    if (metalDue) metals.draw();
    light(mixed ? R.mix : R.now); first = false;
  }
  return {
    frame, resize,
    still(x, w, h) { light(mixed ? R.mix : R.now); x.drawImage(R.cv, 0, 0, w, h); },
    destroy() { front.remove(); R.end(); },
    eye() { first = true; },
  };
}
