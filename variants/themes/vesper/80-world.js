/* ---------- the walk, the lamp and the light ---------- */
/* how one goes from the picture to each place, and back */
const WAYS = { along: 0, into: 1, under: 2, flake: 3, turn: 4 };
const PATHS = { book: ['into', [0.86, 0.5]], descent: ['under', [0, 1]], archive: ['along', [0, -1]], wall: ['flake', [0.5, 0.86]], forum: ['along', [-1, 0]], music: ['along', [-1, 0]], gate: ['turn', [1, 0]] };
function* World(V, box) {
  yield* GRAIN.make(); const R = Ground(box); if (!R) return Flat(V, box); yield;
  const { G, gl } = R, S = V.S, rate = +(V.q.get('fps') || 0), hz = (f) => (rate ? Math.min(rate, f) : f);
  const st = { S, R, u: 1, c: { x: 0, y: 0, s: 1 }, T: 0, room: 'home', from: null, k: 1, way: 0, dir: [0, 0], since: 0, dt: 0, focus: new Float32Array(7), arcs: new Float32Array(14), ringK: 0, nimK: 0, cs: 1 };
  /* the lamp */
  const lamp = { x: 0, y: 0, z: 118, i: 0, on: false, held: false, v: 0 }; st.lamp = lamp;
  const metals = Metals(R, st, lamp); if (!metals) { R.end(); return Flat(V, box); } yield;
  const P = { relief: R.prog('relief', RELIEF), lamp: R.prog('lamp', LAMP), even: R.prog('even', UNEVEN) }, walk = (w) => R.prog('walk ' + w, WALK(w));
  /* what every drawing reads has a place of its own, and stays there; whatever is made or sent in between is done at the first one */
  const TW = 128, TH = 80, trail = new Float32Array(TW * TH), said = new Uint8Array(TW * TH), trT = G.tex(TW, TH, { internal: gl.R16F, format: gl.RED, type: gl.FLOAT, data: trail }), wdT = G.tex(TW, TH, { internal: gl.R8, format: gl.RED, data: said }), none = R.none = G.tex(1, 1, { data: new Uint8Array(4) });
  const FIXED = { uCq: [15, R.cracks], uNz: [14, R.noise], uTr: [13, trT], uWd: [12, wdT], uEv: [11, null] }, met = new Set();
  R.bind = (p, n, unit, t) => { const l = p.u[n]; if (!l) return; gl.activeTexture(gl.TEXTURE0 + unit); gl.bindTexture(gl.TEXTURE_2D, t); const m = p.units || (p.units = {}); if (m[n] !== unit) { m[n] = unit; gl.uniform1i(l, unit); } };
  R.pics = (p, tex, u) => { u = u || 0; for (const n in tex) R.bind(p, n, u++, tex[n].tex); return u; };
  let W = 0, H = 0, tied = false, first = true, net = 0;
  const vR = [0, 0], vS = [0, 0], vC = [0, 0, 0, 0], vL = [0, 0, 0], common = { uR: vR, uS: vS, uT: 0, uN: 0, uU: 0, uC: vC, uL: vL, uCs: 1, uFa: 1 };
  /* a drawing begins: with this program, into that; for another moment than this one, or for the night by day */
  R.on = (p, f, T, n) => {
    p.use(); gl.bindFramebuffer(gl.FRAMEBUFFER, f); gl.viewport(0, 0, W, H); if (!tied) { tied = true; for (const n in FIXED) { gl.activeTexture(gl.TEXTURE0 + FIXED[n][0]); gl.bindTexture(gl.TEXTURE_2D, FIXED[n][1]); } }
    if (!met.has(p)) { met.add(p); for (const n in FIXED) { const l = p.u[n]; if (l) gl.uniform1i(l, FIXED[n][0]); } }
    vR[0] = W; vR[1] = H; vS[0] = S.w; vS[1] = S.h; common.uT = T === undefined ? st.T : T; common.uN = n === undefined ? S.night : n; common.uU = st.u; vC[0] = st.c.x; vC[1] = st.c.y; vC[2] = st.c.s; vC[3] = S.u; vL[0] = lamp.x; vL[1] = lamp.y; vL[2] = lamp.z; common.uCs = net || st.cs; common.uFa = faded; R.set(p, common); return p;
  };
  /* oblongs of the stage as oblongs of pixels, counted from the foot */
  R.rect = (l, x0, y0, x1, y1) => { const kx = W / S.w, ky = H / S.h, a = Math.max(0, Math.floor(x0 * kx)), b = Math.min(W, Math.ceil(x1 * kx)), c = Math.max(0, Math.floor(H - y1 * ky)), d = Math.min(H, Math.ceil(H - y0 * ky)); if (b > a && d > c) l.push([a, c, b - a, d - c]); };
  R.area = (l) => { let a = 0; for (const r of l) a += r[2] * r[3]; return a / (W * H); };
  /* what two lists of them have in common */
  R.both = (l, m) => { const o = []; for (const a of l) for (const b of m) { const x = Math.max(a[0], b[0]), y = Math.max(a[1], b[1]), w = Math.min(a[0] + a[2], b[0] + b[2]) - x, h = Math.min(a[1] + a[3], b[1] + b[3]) - y; if (w > 0 && h > 0) o.push([x, y, w, h]); } return o; };
  /* more of them to a list: what lies over one that is there already makes that one larger */
  R.join = (l, m) => { for (const r of m) { let q = null; for (const o of l) { const x = Math.min(o[0], r[0]), y = Math.min(o[1], r[1]), w = Math.max(o[0] + o[2], r[0] + r[2]) - x, h = Math.max(o[1] + o[3], r[1] + r[3]) - y, a = o[2] * o[3], b = r[2] * r[3]; if (w * h <= Math.max(a, b) * 1.02 || w * h < (a + b) * 0.85) { o[0] = x; o[1] = y; o[2] = w; o[3] = h; q = o; break; } } if (!q) l.push(r.slice()); } return l; };
  const res = new Float32Array(128), FULL = () => [[0, 0, W, H]];
  R.patches = (p, l) => { for (let i = 0; i < l.length; i += 32) { const n = Math.min(32, l.length - i); for (let j = 0; j < n; j++) res.set(l[i + j], j * 4); gl.uniform4fv(p.u['uRe[0]'], res.subarray(0, n * 4)); gl.drawArrays(gl.TRIANGLES, 0, n * 6); } };
  /* ---------- the rooms ---------- */
  /* a room says what of it changes by the clock alone (strips), what of it has changed for another reason since it was last asked (moved),
     and paints any part of itself (lay): for the first time (3), because words have moved (2), because its time has gone on (1) or because it
     has moved (0). All of them are put together from what they keep. What else a room may be put together with, once something stirs in it or
     is held up, it names (warm), and lays the same with that: only so that a card has done it once before it is needed */
  const rooms = {}, room = (id) => rooms[id] || (rooms[id] = ((d) => { gl.activeTexture(gl.TEXTURE0); const r = { id, d, fps: hz(d.fps || 8), p: R.prog(id, d.frag), tex: {} }; for (const n in d.assets) r.tex[n] = R.pic(...d.assets[n]); r.layer = d.layers(R, st, r); return r; })(ROOMS[id]));
  const ready = (r) => { if (!r.ok) { for (const n in r.tex) if (r.tex[n].ok === false) return false; if (!r.p.there || !r.layer.ready()) return false; r.ok = true; } return true; };
  const door = new Float32Array(28), ringV = [0, 0, 0, 0];
  st.shared = (p) => { const e = V.ellipse(); ringV[0] = e.cx; ringV[1] = e.cy + S.oy; ringV[2] = e.Rx; ringV[3] = e.Ry; R.set(p, { 'uArc[0]': st.arcs, 'uDo[0]': door, uRing: ringV, uRk: st.ringK, uNk: st.nimK }); };
  function round() {   /* (they are placed less often than there are frames) */
    let same = !first; for (let i = 0; i < S.doors.length && i < 7; i++) { const d = S.doors[i], j = i * 4; door[j + 2] = st.focus[i]; if (door[j] !== Math.fround(d.x) || door[j + 1] !== Math.fround(d.y)) { door[j] = d.x; door[j + 1] = d.y; door[j + 3] = i; same = false; } }
    if (!same) V.stretches(S.phone ? 30 : 50).forEach((s, i) => { st.arcs[i * 2] = s.a0; st.arcs[i * 2 + 1] = s.a1; });
  }
  /* the pictures of the site that this place makes, at most two */
  const pa = new Float32Array(8), pb = new Float32Array(8), pc = new Float32Array(8), pd = new Float32Array(8), plates = { 'uPa[0]': pa, 'uPb[0]': pb, 'uPc[0]': pc, 'uPd[0]': pd };
  R.plates = (p, d, u) => {
    const l = V.pictures.filter((q) => d.pictures.includes(q.kind) && q.k > 0.001).slice(-2); pa.fill(0); pb.fill(0); pc.fill(0); pd.fill(0);
    for (let i = 0; i < 2; i++) { const q = l[i]; if (!q) { R.bind(p, 'uPic' + i, u + i, none); continue; } R.bind(p, 'uPic' + i, u + i, G.picture(q, u + i, { mono: true })); const b = d.lie ? d.lie(q, S) : q.box; pa.set([b.x, b.y, b.w, b.h], i * 4); pb.set([q.k, q.going, (q.key % 997) / 997, q.accent], i * 4); pc.set([q.gain, q.erosion, q.scatter, q.ceiling], i * 4); const f = q.focus || [0.5, 0.5]; pd.set([f[0], f[1], q.over ? 1 : 0, q.legible], i * 4); }
    R.set(p, plates); return u + 2;
  };
  /* ---------- the light ---------- */
  /* the light of the place, on the way from one to the next, by day and by night */
  const lit = { uLi: 0, uLr: 0, uVg: 0, uGn: 0, uLc: [0, 0, 0], uAb: [0, 0, 0], uAm: [0, 0, 0], uHz: [0, 0, 0], uBd: [0, 0, 0, 0] }, relief = { uRl: 0, uCk: 0 }; let litOf = '', li = 0;
  const one = (a, k, n) => { const x = a[k], y = a[n] === undefined ? x : a[n]; return U.lerp(x, y, S.night); }, two = (o, a, b, k, q) => { const n = k + 'N'; for (let i = 0; i < 3; i++) { const f = (l) => U.lerp(l[k][i], (l[n] || l[k])[i], S.night); o[i] = q < 1 ? U.lerp(f(b), f(a), q) : f(a); } };
  function place() {   /* 0: the same as before, 1: another light, 2: and the brushwork stands up otherwise */
    const key = st.room + (st.k < 1 ? st.from + st.k : '') + S.night + S.h; if (key === litOf) return 0; litOf = key;
    const a = ROOMS[st.room].light, b = st.from && st.k < 1 ? ROOMS[st.from].light : a, q = st.k < 1 ? A.MJ(st.k) : 1, v = (k) => (q < 1 ? U.lerp(one(b, k, k + 'N'), one(a, k, k + 'N'), q) : one(a, k, k + 'N')), cs = v('cs'), rl = v('rl'), ck = v('ck'), same = cs === st.cs && rl === relief.uRl && ck === relief.uCk;
    li = v('li'); lit.uLr = v('lr') * Math.max(0.62, Math.min(1.2, S.h / 900)); lit.uVg = v('vg'); lit.uGn = v('gn'); two(lit.uLc, a, b, 'lamp', q); two(lit.uAb, a, b, 'ab', q); two(lit.uAm, a, b, 'am', q); two(lit.uHz, a, b, 'hz', q); st.cs = cs; relief.uRl = rl; relief.uCk = ck; return same ? 1 : 2;
  }
  /* which way the picture is turned, wherever it has changed (a place is felt with its neighbours), and it by the lamp */
  const wide = (l) => l.map((r) => { const x = Math.max(0, r[0] - 1); return [x, r[1], r[0] + r[2] - x, Math.min(H, r[1] + r[3] + 1) - r[1]]; });
  function feel(t, f, l) { const p = R.on(P.relief, f.fn); R.set(p, relief); R.bind(p, 'uA', 0, t.a); R.bind(p, 'uB', 1, t.b); R.patches(p, l); }
  function light(t, f, l) { const p = R.on(P.lamp, f.fl); lit.uLi = lamp.i * li; R.bind(p, 'uA', 0, t.a); R.bind(p, 'uNo', 1, f.n); R.bind(p, 'uBird', 2, lit.uBd[3] > 0 ? rooms.home.layer.bird() : none); R.set(p, lit); R.patches(p, l); }
  /* The light is laid on in fifths, scattered over the picture: each place has it anew twelve times a second, which is as often as the
     grain in it changes, and more than one can tell while the lamp only drifts. When it is carried faster, all that lies round it is
     lit on every frame, as far as its going can be told */
  let tiles = [], turn = 0;
  function tile() { const n = Math.max(4, Math.round(S.w / 150)), m = Math.max(3, Math.round(S.h / 130)); tiles = [[], [], [], [], []]; for (let y = 0; y < m; y++) for (let x = 0; x < n; x++) { const a = Math.round(x * W / n), b = Math.round((x + 1) * W / n), c = Math.round(y * H / m), d = Math.round((y + 1) * H / m); tiles[(x + 2 * y) % 5].push([a, c, b - a, d - c]); } }
  function lights(l) {
    const d = Math.hypot(lamp.x - last.x, lamp.y - last.y), to = Math.floor(S.t * hz(12) * 5), box = []; last.x = lamp.x; last.y = lamp.y;
    if (lamp.v > 45 || STILL && d > 0.3) { const r = Math.min(4, Math.pow(d * 285 / lit.uLr, 0.263)) * lit.uLr + 20; R.rect(box, lamp.x - r, lamp.y - r, lamp.x + r, lamp.y + r); l.push(...box); } const q = box[0];
    if (!STILL) for (let i = Math.max(turn, to - 5) + 1; i <= to; i++) for (const t of tiles[i % 5]) if (!q || t[0] < q[0] || t[1] < q[1] || t[0] + t[2] > q[0] + q[2] || t[1] + t[3] > q[1] + q[3]) l.push(t); turn = to; return l;
  }
  /* where the light goes when nobody holds it: slowly round the picture, never the same way twice */
  function drift(t) { const c = S.center, a = t * 0.043, w = S.w, h = S.h; return S.route ? [w * (0.5 + 0.30 * Math.sin(a * 1.3 + 1)), h * (0.36 + 0.2 * Math.sin(a * 1.9))] : [c.x + c.s * (0.5 + 0.62 * Math.sin(a * 1.7 + 0.72)), c.y + c.s * (0.46 + 0.34 * Math.sin(a * 2.6 + 2.2))]; }
  const coarse = matchMedia('(pointer: coarse)');
  function carry(dt, now) {
    const p = S.ptr, held = p.seen && now - p.at < (coarse.matches ? 1600 : 9000) || p.down, f = S.focus >= 0 && S.focusK > 0.05 ? S.doors[S.focus] : null, to = held ? [p.x, p.y] : f ? [f.x, f.y] : drift(STILL ? 0 : S.t);
    lamp.held = held; if (!lamp.on || V.hold) { lamp.x = to[0]; lamp.y = to[1]; lamp.on = true; } const k = 1 - Math.exp(-dt * (held ? 9 : 1.6)), ox = lamp.x, oy = lamp.y; lamp.x += (to[0] - lamp.x) * k; lamp.y += (to[1] - lamp.y) * k;
    lamp.i += ((held ? 1 : 0.8) - lamp.i) * (V.hold ? 1 : Math.min(1, dt * 1.5)); lamp.v = Math.hypot(lamp.x - ox, lamp.y - oy) / Math.max(dt, 0.004);
  }
  /* where there are words the ground keeps still: a soft mask, made again when the words have moved. Only the words of the room that is on show
     count: those of the screen one has left stay on the page for a second yet, while the next room is passing already. Gives whether it is another one */
  let sayAt = -1e9, sayWas = '';
  function words(now, all) {
    if (!all && now - sayAt < 160) return false; sayAt = now; const d = ROOMS[st.room], sec = document.documentElement.dataset.sec, l = (d.own || (ROOMS[sec] && sec !== st.room) ? [] : V.words()).concat(V.marks().filter((q) => q.name !== 'seal'), d.words ? d.words() : []), part = (r) => (typeof r.k === 'number' ? Math.round(r.k * 10) / 10 : 1); let key = S.w + ',' + S.h; for (const r of l) key += ';' + Math.round(r.left / 3) + ',' + Math.round(r.top / 3) + ',' + Math.round(r.width / 3) + ',' + Math.round(r.height / 3) + ',' + part(r); if (key === sayWas) return false; sayWas = key;
    const ay = S.h / TH, ax = S.w / TW; said.fill(0);
    for (const r of l) { const F = d.soft ? d.soft(S, r) : 26, k = part(r), x0 = Math.max(0, Math.floor((r.left - F) / ax)), x1 = Math.min(TW - 1, Math.ceil((r.left + r.width + F) / ax)), y0 = Math.max(0, Math.floor((r.top - F) / ay)), y1 = Math.min(TH - 1, Math.ceil((r.top + r.height + F) / ay)); for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) { const px = (x + 0.5) * ax, py = (y + 0.5) * ay, dx = Math.max(r.left - px, px - r.left - r.width, 0), dy = Math.max(r.top - py, py - r.top - r.height, 0), m = k * (1 - Math.min(1, Math.sqrt(dx * dx + dy * dy) / F)), v = m * m * (3 - 2 * m) * 255, i = y * TW + x; if (v > said[i]) said[i] = v; } }
    gl.activeTexture(gl.TEXTURE12); gl.bindTexture(gl.TEXTURE_2D, wdT); gl.texSubImage2D(gl.TEXTURE_2D, 0, 0, 0, TW, TH, gl.RED, gl.UNSIGNED_BYTE, said); return true;
  }
  /* the trail: what the lamp has passed over is clean for a while. It fades everywhere at once, so that is one number, and only what lies
     round the lamp is written */
  const gx = new Float32Array(TW), gy = new Float32Array(TH), CELL = 8, CX = TW / CELL, worn = new Float32Array(CX * TH / CELL); let faded = 1, wiped = 0; st.trail = 0; st.trod = [0, 0, 0, 0];
  function wipe(now) {
    if (now - wiped < 30 && !V.hold) return; const dt = Math.min(0.2, (now - (wiped || now)) / 1000), r = (S.phone ? 0.24 : 0.15) * S.h, k = V.hold ? 1 : Math.min(1, dt * 2.6), ay = S.h / TH, ax = S.w / TW, y0 = Math.max(0, Math.floor((lamp.y - r * 2) / ay)), y1 = Math.min(TH - 1, Math.ceil((lamp.y + r * 2) / ay)), x0 = Math.max(0, Math.floor((lamp.x - r * 2) / ax)), x1 = Math.min(TW - 1, Math.ceil((lamp.x + r * 2) / ax)); wiped = now;
    faded *= Math.exp(-dt / 16); let whole = false; if (faded < 0.05) { for (const a of [trail, worn]) for (let i = 0; i < a.length; i++) a[i] *= faded; faded = 1; whole = true; } let far = 0;
    for (let x = x0; x <= x1; x++) { const d = ((x + 0.5) * ax - lamp.x) / r; gx[x] = Math.exp(-d * d); } for (let y = y0; y <= y1; y++) { const d = ((y + 0.5) * ay - lamp.y) / r; gy[y] = Math.exp(-d * d) / faded; }
    for (let y = y0; y <= y1; y++) for (let x = x0, i = y * TW + x0; x <= x1; x++, i++) { const g = gx[x] * gy[y] - trail[i]; if (g > 0) { const v = trail[i] += g * k, c = (y / CELL | 0) * CX + (x / CELL | 0); if (v > worn[c]) worn[c] = v; if (g > far) far = g; } } if (far * k * faded > 0.003) { st.trail++; st.trod = [(x0 - 1) * ax, (y0 - 1) * ay, (x1 + 2) * ax, (y1 + 2) * ay]; }
    gl.activeTexture(gl.TEXTURE13); gl.bindTexture(gl.TEXTURE_2D, trT); if (whole) gl.texSubImage2D(gl.TEXTURE_2D, 0, 0, 0, TW, TH, gl.RED, gl.FLOAT, trail); else if (y1 >= y0) gl.texSubImage2D(gl.TEXTURE_2D, 0, 0, y0, TW, y1 - y0 + 1, gl.RED, gl.FLOAT, trail, y0 * TW);
  }
  /* where there is something of it */
  R.trodden = (add) => { const w = S.w / CX, h = S.h * CELL / TH; for (let y = 0; y < TH / CELL; y++) for (let x = 0; x < CX; x++) { if (worn[y * CX + x] * faded < 0.02) continue; const a = x; while (x < CX && worn[y * CX + x] * faded >= 0.02) x++; add(a * w - 12, y * h - 12, x * w + 12, (y + 1) * h + 12); } };
  /* ---------- a frame ---------- */
  /* A large drawing is done in as many goes as there are frames until it is due: some rows at a time, from the foot up, for every place
     is felt together with the one below it and the one on its right. This is what is to be done of it now */
  R.task = (l, ms) => ({ l, ms, at: st.now, i: 0, y: 0, done: 0, area: l.reduce((a, r) => a + r[2] * r[3], 0), over: false });
  R.share = (j) => {
    const out = []; let left = V.hold ? Infinity : Math.ceil(j.area * Math.min(1, (st.now - j.at + V.beat.ms) / j.ms)) - j.done;
    while (left > 0 && j.i < j.l.length) { const [x, y, w, h] = j.l[j.i], n = Math.min(h - j.y, Math.ceil(left / w)); out.push([x, y + j.y, w, n]); left -= n * w; j.done += n * w; j.y += n; if (j.y >= h) { j.i++; j.y = 0; } } j.over = j.i >= j.l.length; return out;
  };
  let show = null, old = null, mix = null, face = null;   /* what is painted: on show; on a walk what was on show before, and what is between the two; and the face of what one sees */
  let reworded = false, come = null, beat = null, uneven = true, due = 0, bright = -1; const last = { x: 0, y: 0 };
  function resize() {
    const w = S.w, h = S.h, cap = Math.sqrt(Math.min(1, 2.35e6 / (w * h * S.dpr * S.dpr))), k = S.dpr * cap * R.scale; W = Math.max(2, Math.round(w * k)); H = Math.max(2, Math.round(h * k));
    if (R.size(W, H)) { FIXED.uEv[1] = R.even.t; show = old = mix = face = come = beat = null; for (const id in rooms) rooms[id].layer.leave(true); st.k = 1; tied = false; uneven = true; tile(); } first = true; metals.resize();
  }
  /* a room is painted, over its own net of cracks */
  const lay = (r, t, l, T, anew, n, as) => { net = r.d.light.cs; r.layer.lay(t, l, T, anew, n, as); net = 0; };
  const quit = (c) => { if (c && c.t) { R.give(c.t); rooms[c.id].layer.leave(); } return null; };
  /* the place one goes to is painted before one goes there, some rows on every frame; the way is as much shorter */
  function going(want, now) {
    /* how long one has been in a room goes on for that room as long as it is still painted, or its light would go out while one waits for the next */
    const been = come ? come.been + (now - come.asked) / 1000 : st.since;
    if (want === st.room) { if (come) st.since = been; come = quit(come); return false; } const q = room(want), home = want === 'home', w = PATHS[home ? st.room : want] || PATHS.gate;
    if (!come || come.id !== want) { quit(come); come = { id: want, asked: now, been, t: null, job: null, way: walk(WAYS[w[0]]) }; st.since = been; }
    if (!come.t && (ready(q) && come.way.there || now - come.asked > 1200 || V.hold)) { come.t = R.take('pair'); come.job = R.task(FULL(), 110); q.layer.leave(); st.since = (now - come.asked) / 1000; }
    if (!come.t) return false; const l = R.share(come.job); if (l.length) lay(q, come.t, l, st.T, 3, S.night); if (!come.job.over) return false;
    if (st.k < 1 && mix) { R.give(show); R.give(old); old = mix; mix = null; } else { R.give(old); old = show; } room(st.room).layer.leave(); beat = null;
    show = come.t; st.from = st.room; st.room = want; st.k = V.hold || STILL ? 1 : 0; st.ms = Math.max(1.2, 1.9 - (now - come.asked) / 1000); st.way = WAYS[w[0]]; st.dir = home && (st.way === 0 || st.way === 4) ? [-w[1][0], -w[1][1]] : w[1]; come = null; due = now; first = false; return true;
  }
  /* What shivers in a room does so at the room's own rate, and that is also when the ground makes room for words that have moved. What is
     little is painted at once; the rest a few rows on every frame, from the foot up, so that no frame is long: no two strokes change
     at the same moment anyway */
  function shiver(r, now) {
    const ms = 1000 / r.fps; if (now > due + 2 * ms) due = now;
    if (!beat && now >= due - V.beat.ms / 2) { let l = []; const all = reworded && r.d.said !== false; due += ms; if (all) l = FULL(); else r.layer.strips((...q) => R.rect(l, ...q)); reworded = false; l = R.join([], l); if (l.length) { beat = R.task(l, r.layer.quick && !all ? 1 : ms * 0.8); beat.T = st.T; beat.anew = all ? 2 : 1; } }
    if (!beat) return []; const l = R.share(beat); if (l.length) lay(r, show, l, beat.T, beat.anew, S.night); if (beat.over) beat = null; return l;
  }
  /* whether something has come that what is on show is painted with; what is being painted meanwhile begins once more */
  function news() {
    const all = R.fresh, l = R.came, has = (r) => all || l.some((q) => { for (const n in r.tex) if (r.tex[n] === q) return true; return false; }); R.fresh = false; if (!all && !l.length) return false;
    const is = has(room(st.room)); if (come && come.t && has(room(come.id))) come.job = R.task(FULL(), 110); l.length = 0; return is;
  }
  function level() { if (!P.even.there) return; uneven = false; const p = R.on(P.even, R.even.f); gl.viewport(0, 0, R.even.w, R.even.h); R.set(p, { uR: [R.even.w, R.even.h] }); R.patches(p, [[0, 0, R.even.w, R.even.h]]); }
  const look = (now) => { const c = S.center; st.now = now; st.c.x = c.x + c.s / 2; st.c.y = c.y + c.s / 2; st.c.s = c.s; st.u = c.s / 558; st.T = STILL ? 3 : Math.floor(S.t * hz(12)) / hz(12); };
  /* While nothing is moved, neither by a hand nor on a walk nor in a picture, thirty drawings a second are as many as one can tell apart
     in what shivers and drifts, whatever the screen can do: what is left out in between comes with the next one. Whether something is
     moved is seen from all that says where things are, taken together as one number (the ring by whole pixels: it goes three or four in a
     second, and is no reason to draw once more in between) */
  let owed = 0, lively = true, told = NaN;
  function tell() {
    const c = S.center, b = S.seal, p = S.ptr, d = S.doors[0]; let s = S.u * 311 + S.focus * 73 + S.focusK * 57 + S.night * 119 + S.scroll * 1.13 + c.x * 1.3 + c.y * 1.7 + c.s * 1.9 + b.x * 2.3 + b.y * 2.9 + b.s * 3.7 + p.x * 0.7 + p.y * 0.9 + (d ? Math.round(d.x) * 4.1 + Math.round(d.y) * 4.3 : 0);
    for (const q of V.pictures) s += q.id + q.key * 0.17 + q.k * 131 + q.version * 1.7 + q.gain * 19 + q.erosion * 23 + q.scatter * 29 + q.ceiling * 31 + q.accent * 37 + q.box.x * 0.3 + q.box.y * 0.7 + q.box.w * 0.9; return s;
  }
  function frame(_, dt, now) {
    if (!W || gl.isContextLost()) return; owed += dt; const says = tell(); if (!first && !lively && says === told && owed < 0.031) return; told = says; st.dt = dt = owed; owed = 0; look(now);
    if (uneven) level();
    for (let i = 0; i < S.doors.length && i < 7; i++) { const on = S.focus === i ? S.focusK : 0; st.focus[i] += (on - st.focus[i]) * (V.hold ? 1 : Math.min(1, dt * 5)); if (st.focus[i] < 1e-3) st.focus[i] = 0; }
    const e = V.hold ? 1 : Math.min(1, dt * 2.6), rk = S.ring && !S.route && !(V.chooser && V.chooser.on) ? 1 : 0, nk = S.route ? 0 : 1, near = (v, to) => { v += (to - v) * e; return Math.abs(v - to) < 1e-3 ? to : v; }; st.ringK = near(st.ringK, rk); st.nimK = near(st.nimK, nk);
    carry(dt, now); round(); if (words(now, first)) reworded = true; const fresh = news(); wipe(now); let full = !show, L = [], goes = false; if (full) { show = R.take('pair'); face = R.take('face'); first = true; }
    if (going(S.route && ROOMS[S.route] ? S.route : S.route ? 'gate' : 'home', now)) full = true; const r = room(st.room); st.since += dt;
    if (st.k < 1) { st.k = Math.min(1, st.k + dt / st.ms); full = true; } const walks = st.k < 1; if (!walks && old) { old = R.give(old); mix = R.give(mix); }
    if (first || fresh) { beat = null; lay(r, show, FULL(), st.T, 3, S.night); reworded = false; full = true; }
    else if (!come || !come.t) {
      /* what has moved in it is painted there and then; it stands still only while the next one is painted */
      net = r.d.light.cs; if (r.layer.moved((...q) => R.rect(L, ...q), (q) => L.push(q))) L = FULL(); net = 0; goes = L.length > 0 && !r.layer.drifts; L = R.join([], L); if (L.length) lay(r, show, L, st.T, 0, S.night); if (!STILL) L.push(...shiver(r, now));
    }
    /* which way it is turned, and the light over it */
    const anew = place(), found = U.smooth(0.85, 1, st.k); if (r.layer.under && found) { lit.uBd = r.layer.under(); lit.uBd[3] *= found; } else lit.uBd[3] = 0; let t = show;
    if (walks) { mix = t = mix || R.take('pair'); const p = R.on(walk(st.way), mix.f, STILL ? 3 : S.t); R.bind(p, 'uA0', 0, old.a); R.bind(p, 'uB0', 1, old.b); R.bind(p, 'uA1', 2, show.a); R.bind(p, 'uB1', 3, show.b); R.set(p, { uE: A.MJ(st.k), uV: st.dir }); R.patches(p, FULL()); }
    if (full || anew > 1) feel(t, face, FULL()); else if (L.length) feel(t, face, wide(L));
    full = full || anew > 0 || Math.abs(lamp.i - bright) > 0.03; let l = lights(full ? [] : wide(L)); if (full || R.area(l) > 0.85) { l = FULL(); bright = lamp.i; } if (l.length) { light(t, face, l); R.present(face); }
    lively = metals.frame(now, dt, first) || walks || goes || !!come || lamp.v > 45 || st.ringK !== rk || st.nimK !== nk; first = false; ahead();
  }
  /* the room behind the door one reaches for */
  function ahead() { if (S.focus >= 0 && S.focusK > 0.15) { const id = S.doors[S.focus].id; if (ROOMS[id] && !rooms[id]) { room(id); walk(WAYS[PATHS[id][0]]); } } }
  /* (its pictures are asked for one by one: that is most of what it costs to furnish a room) */
  const ask = function* (id) { for (const q of Object.values(ROOMS[id].assets)) { R.pic(...q); yield; } };
  st.room = S.route && ROOMS[S.route] ? S.route : S.route ? 'gate' : 'home'; yield; yield* ask(st.room); const start = room(st.room); yield;
  const craq = yield* cracks(); if (craq) { yield* R.cracked(craq); yield* metals.cracked(craq); } yield* metals.make(); yield G.compiled;
  const till = performance.now() + 2500; yield () => ready(start) || performance.now() > till;
  return {
    frame, resize,
    read(_, now) { const r = rooms[S.route || st.room]; if (r && r.layer.read) r.layer.read(now); },
    /* its first picture is painted, felt over and lit before anybody sees it, some rows at a time (all at once where the page only opens) */
    * ready() {
      look(performance.now()); carry(0, st.now); round(); words(st.now, true); news(); yield; show = R.take('pair'); face = R.take('face'); yield; st.now = performance.now(); const j = R.task(FULL(), V.rush ? 1 : 160), r = room(st.room);
      while (!j.over) { st.now = performance.now(); const l = R.share(j); if (l.length) lay(r, show, l, st.T, 3, S.night); yield 0; }
      place(); level(); feel(show, face, FULL()); yield null; light(show, face, FULL()); bright = lamp.i; turn = Math.floor(S.t * hz(12) * 5); yield null; metals.frame(st.now, 0, true); first = false; yield null;
    },
    /* the other places, one after the other, while nothing moves: their shaders, their pictures, and one dot of each by day, by night and
       with whatever else there is in it, for that is when a card is done with them. Of the place one is in only the last is left to do, and
       what it keeps is not touched */
    * later() {
      yield* metals.later(); for (const w of [0, 1, 2, 3, 4]) walk(w); yield G.compiled; const dot = [[0, 0, 1, 1]];
      const mixed = (p) => { const t = R.take('pair'); R.on(p, t.f); ['uA0', 'uB0', 'uA1', 'uB1'].forEach((n, i) => R.bind(p, n, i, i % 2 ? show.b : show.a)); R.patches(p, dot); R.give(t); }; for (const p of [0, 1, 2, 3, 4].map(walk)) { yield () => !!show; mixed(p); yield 0; }
      for (const id of Object.keys(ROOMS)) {
        yield* ask(id); const r = room(id), more = r.layer.warm ? r.layer.warm() : []; yield () => ready(r); for (const p of more) yield () => p.there; yield G.compiled;
        for (const [n, as] of [[0], [1], ...more.map((p) => [0, p])]) {
          const here = st.room === id || (come && come.id === id); if (here && !as) continue;
          const t = R.take('pair'); look(performance.now()); if (here) lay(r, t, dot, st.T, 0, S.night, as); else { lay(r, t, dot, st.T, 3, n, as); r.layer.leave(); } R.give(t); yield 0;
        }
      }
    },
    /* (a sheet that has been on show is wiped by the browser before the next thing is drawn on it, but not before a copy is laid on it: it would
       wipe the copy as soon as somebody reads it. So it is wiped here) */
    still(x, w, h) { if (face) { gl.bindFramebuffer(gl.FRAMEBUFFER, null); gl.clear(gl.COLOR_BUFFER_BIT); R.present(face); } x.drawImage(R.cv, 0, 0, w, h); },
    fore(x, w) { metals.copy(x, w / S.w, st.now); },
    destroy() { metals.end(); document.documentElement.classList.remove('v-lit'); R.end(); },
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
  const S = V.S, root = document.documentElement, cv = document.createElement('canvas'), x = U.ctx(cv), fr = U.canvas(400, 500), fx = U.ctx(fr), im = {}; let was = '', leaf = '', at = null;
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
    frame() { at = S.route === 'archive' ? NAVEPLAN(S, NAVEPAGE(S), S.scroll) : null; const d = S.doors[0], k = [at ? at.uCo.map(Math.round).join() : S.route === 'book' ? BORDER(S).join() : '', cv.width, cv.height, S.route, root.dataset.sec, night(), S.center.x, S.center.y, S.center.s, d ? Math.round(d.x * 2) + ',' + Math.round(d.y * 2) : ''].join(); if (k !== was) { was = k; draw(); } gild(); },
    ready: OAKREADY, resize() { cv.width = Math.round(S.w * S.dpr); cv.height = Math.round(S.h * S.dpr); was = ''; },
    still(y, w, h) { y.drawImage(cv, 0, 0, w, h); },
    fore(y, w) { const b = fr.getBoundingClientRect(), k = w / S.w; if (!b.width) return; y.globalAlpha = +fr.style.opacity; y.drawImage(fr, b.left * k, b.top * k, b.width * k, b.height * k); y.globalAlpha = 1; },
    destroy() { cv.remove(); fr.remove(); root.style.removeProperty('--v-ink'); }, eye() { was = ''; },
  };
}
