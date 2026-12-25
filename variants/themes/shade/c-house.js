/* the house: one sheet, one eye, one lamp, and the press that prints what they give. A room says what the sheet lies over and from where one looks at it (f-rooms.js); everything else is here */
const HERE = { sheets: {} };   /* where the files are: name -> address (f-rooms.js) */
function House(V, box) {
  const cv = U.canvas(8, 8), G = V.gl(cv, { preserveDrawingBuffer: true }); if (!G) return null; box.appendChild(cv);
  const gl = G.gl, E = { V, S, G, gl, cv, sheets: new Map(), rel: null, W: 8, H: 8, px: 1, tw: 8, th: 8, dirty: 2, night: -1 }, col = Object.fromEntries(Object.entries(TONE).map(([k, v]) => [k, new Float32Array(U.rgb(v))]));
  gl.pixelStorei(gl.UNPACK_ALIGNMENT, 1); let gone = false;

  /* ---------- programs, each asked for once ---------- */
  const made = new Map(), P = (k, vs, fs) => { let q = made.get(k); if (!q) made.set(k, q = G.prog(vs(), fs())); return q; };
  const sheetP = (n, lamp, pic) => P('s' + n + lamp + pic, () => SHEET_VS(n), () => SHEET_FS(n, lamp, pic)), deepP = (n) => P('d' + n, () => DEEP_VS(n), () => DEEP_FS), floorP = (lamp) => P('f' + lamp, () => FLOOR_VS, () => FLOOR_FS(lamp)), printP = (a, b, c) => P('p' + a + b + c, () => FULL_VS, () => PRINT_FS(a, b, c));
  E.ask = (l) => { for (const k of l) { const [a, n, b, c] = k; if (a === 's') sheetP(+n, +b, +c); else if (a === 'd') deepP(+n); else if (a === 'f') floorP(+n); else printP(+n, +b, +c); } };

  /* ---------- the threads: the same for every sheet ---------- */
  const grid = gl.createBuffer(), order = gl.createBuffer(), COUNT = (COLS - 1) * (ROWS - 1) * 6; {
    const a = new Uint16Array(COLS * ROWS * 2), e = new Uint16Array(COUNT); for (let y = 0, i = 0; y < ROWS; y++) for (let x = 0; x < COLS; x++) { a[i++] = x / (COLS - 1) * 65535; a[i++] = y / (ROWS - 1) * 65535; }
    /* in strips eight wide, so that a point that has been worked out is still at hand when its neighbour asks */
    let k = 0; for (let x0 = 0; x0 < COLS - 1; x0 += 8) for (let y = 0; y < ROWS - 1; y++) for (let x = x0; x < Math.min(COLS - 1, x0 + 8); x++) { const i = y * COLS + x; e[k++] = i; e[k++] = i + 1; e[k++] = i + COLS; e[k++] = i + 1; e[k++] = i + COLS + 1; e[k++] = i + COLS; }
    gl.bindBuffer(gl.ARRAY_BUFFER, grid); gl.bufferData(gl.ARRAY_BUFFER, a, gl.STATIC_DRAW); gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, order); gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, e, gl.STATIC_DRAW);
  }
  const vaos = new Map(), weave = (a, b) => {
    const k = a.id + '/' + b.id; let v = vaos.get(k); if (v) return v; v = gl.createVertexArray(); vaos.set(k, v); gl.bindVertexArray(v);
    const at = (i, buf, n, t, norm, stride, off) => { gl.bindBuffer(gl.ARRAY_BUFFER, buf); gl.enableVertexAttribArray(i); gl.vertexAttribPointer(i, n, t, norm, stride, off); };
    at(0, grid, 2, gl.UNSIGNED_SHORT, true, 0, 0); at(1, a.p, 3, gl.FLOAT, false, 0, 0); at(2, a.q, 4, gl.BYTE, true, 8, 0); at(3, a.q, 4, gl.UNSIGNED_BYTE, true, 8, 4); at(4, b.p, 3, gl.FLOAT, false, 0, 0); at(5, b.q, 4, gl.BYTE, true, 8, 0); at(6, b.q, 4, gl.UNSIGNED_BYTE, true, 8, 4);
    gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, order); gl.bindVertexArray(null); return v;
  };
  const square = gl.createVertexArray(); gl.bindVertexArray(square); { const b = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, b); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([0, 0, 1, 0, 0, 1, 1, 1]), gl.STATIC_DRAW); gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0); } gl.bindVertexArray(null);

  /* ---------- the sheets and what stands behind them ---------- */
  const files = new Map(), fetchOnce = (url) => { let f = files.get(url); if (!f) { files.set(url, f = inflate(url)); f.catch(() => files.delete(url)); } return f; };
  let serial = 0; E.want = (n) => fetchOnce(HERE.sheets[n]);
  E.sheet = function* (n) { if (E.sheets.has(n)) return E.sheets.get(n); const f = yield fetchOnce(HERE.sheets[n]); if (gone || E.sheets.has(n)) return E.sheets.get(n); const o = yield* unfold(gl, f); o.id = ++serial; E.sheets.set(n, o); files.delete(HERE.sheets[n]); return o; };
/* what stands behind the cloth: one plate for all of it */
  E.behind = function* (n) { const r = yield* rise(yield fetchOnce(HERE.sheets[n])); files.delete(HERE.sheets[n]); E.rel = { tex: G.tex(r.w, r.h, { internal: gl.RGBA16F, format: gl.RGBA, type: gl.FLOAT, data: r.data }), cells: r.cells }; };
  E.own = (n, o) => { o.id = ++serial; E.sheets.set(n, o); return o; };

  /* ---------- the plates: tone, turn of the cloth, depth ---------- */
  let T = null, N = null, F = null, GR = null, WT = null, SM = null, SF = null; const LS = 1024;
  /* (on a page as small as a phone's the drops are half as large: what the sheet lies over would be lost in them) */
  const small = Math.min(S.w, S.vh) < 560, finer = S.px > 1.2 && !small, dust = grain(G, finer); E.grain = () => { GR = dust.make(); }; E.side = finer ? GRAIN * 2 : GRAIN;
  /* the same grain for what is not printed here (j-small.js): read once, and nobody waits for the graphics card */
  E.dust = function* (n) {
    const f = G.fbo(GR), b = gl.createBuffer(), o = new Uint8Array(n * n * 4), d = new Uint8Array(n * n); gl.bindFramebuffer(gl.FRAMEBUFFER, f); gl.bindBuffer(gl.PIXEL_PACK_BUFFER, b); gl.bufferData(gl.PIXEL_PACK_BUFFER, o.length, gl.STREAM_READ); gl.readPixels(0, 0, n, n, gl.RGBA, gl.UNSIGNED_BYTE, 0); gl.bindBuffer(gl.PIXEL_PACK_BUFFER, null); gl.bindFramebuffer(gl.FRAMEBUFFER, null);
    const s = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0); gl.flush(); yield () => gone || gl.isContextLost() || gl.clientWaitSync(s, 0, 0) !== gl.TIMEOUT_EXPIRED; if (gone || gl.isContextLost()) return null; gl.deleteSync(s); gl.bindBuffer(gl.PIXEL_PACK_BUFFER, b); gl.getBufferSubData(gl.PIXEL_PACK_BUFFER, 0, o); gl.bindBuffer(gl.PIXEL_PACK_BUFFER, null); gl.deleteBuffer(b); gl.deleteFramebuffer(f); for (let i = 0; i < d.length; i++) d[i] = o[i * 4]; return d;
  };
  E.lamp = () => { if (SM) return; SM = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, SM); gl.texImage2D(gl.TEXTURE_2D, 0, gl.DEPTH_COMPONENT24, LS, LS, 0, gl.DEPTH_COMPONENT, gl.UNSIGNED_INT, null); for (const [a, b] of [[gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR], [gl.TEXTURE_COMPARE_MODE, gl.COMPARE_REF_TO_TEXTURE], [gl.TEXTURE_COMPARE_FUNC, gl.LEQUAL], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]]) gl.texParameteri(gl.TEXTURE_2D, a, b);
    SF = gl.createFramebuffer(); gl.bindFramebuffer(gl.FRAMEBUFFER, SF); gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.DEPTH_ATTACHMENT, gl.TEXTURE_2D, SM, 0); gl.drawBuffers([gl.NONE]); gl.readBuffer(gl.NONE); gl.bindFramebuffer(gl.FRAMEBUFFER, null); };
  E.size = () => {
    /* the print always has the screen's own points (a grain that is scaled turns to moire): on a machine that is slow it is the tone under it that is coarser */
    E.px = S.px; const w = Math.round(S.w * S.px), h = Math.round(S.h * S.px), d = Math.min(1.25, S.px) * Math.min(1, S.dpr / S.px), tw = Math.max(8, Math.round(S.w * d)), th = Math.max(8, Math.round(S.h * d)); if (w === E.W && h === E.H && tw === E.tw && th === E.th && T) return;
    if (cv.width !== w || cv.height !== h) { cv.width = w; cv.height = h; } Object.assign(E, { W: w, H: h, tw, th, dirty: 2 }); if (T) { gl.deleteTexture(T); gl.deleteTexture(N); gl.deleteRenderbuffer(F.depth); gl.deleteFramebuffer(F); } T = G.tex(tw, th, { internal: gl.RGBA8 }); N = G.tex(tw, th, { internal: gl.RGBA8 }); F = G.fbo([T, N], [tw, th]);
  };
  /* the words of the page, as one soft shape a sixteenth as fine: there the cloth is calm. `id`: which words these are; when others come the calm passes from the one place to the other, within `ms`.
     Its edge wanders; and where the cloth goes along with a page that is scrolled (by `slide`), the way it wanders goes along as well, or folds would open and shut there
     (oval: not the box, but the oval that touches its four sides) */
  let wkey = '', wq = null, wander = null, wid = '', wto = null, wnow = null, wfrom = null, wk = 1; E.quiet = (list, id, dt, ms, slide) => {
    const k = list.map((r) => [r.left, r.top, r.width, r.height, r.near, r.far, r.k === undefined ? 40 : r.k * 40].map((v) => Math.round(v / (slide ? 1 : 4))).join()).join(';') + '|' + S.w + 'x' + S.h, q = 16, w = Math.ceil(S.w / q), h = Math.ceil(S.h / q), n = w * h, other = !wto || wto.length !== n; if (id !== wid) { wid = id; if (!other && ms > 0) { wfrom = wnow.slice(); wk = 0; } } if (k === wkey && wk >= 1) return false;
    if (other) { wander = new Float32Array(S.vh > S.w ? 2 * n : n); for (let i = 0; i < wander.length; i++) wander[i] = (U.fbm((i % w) * 0.115 + 3, (i / w | 0) * 0.115 + 8, 3) - 0.45) * 1.5; wto = new Uint8Array(n); wnow = new Uint8Array(n); wk = 1; }
    if (k !== wkey) {
      wkey = k; wto.fill(0); const z = Math.max(0, slide || 0) / q, z0 = Math.floor(z), last = wander.length / w - 1, strays = (x, y) => { const a = wander[Math.min(last, y + z0) * w + x], b = wander[Math.min(last, y + z0 + 1) * w + x]; return a + (b - a) * (z - z0); };
      for (const r of list) for (let y = Math.max(0, Math.floor((r.top - r.far) / q)); y < Math.min(h, (r.top + r.height + r.far) / q); y++) for (let x = Math.max(0, Math.floor((r.left - r.far) / q)); x < Math.min(w, (r.left + r.width + r.far) / q); x++) { const X = (x + 0.5) * q, Y = (y + 0.5) * q, dx = Math.max(r.left - X, 0, X - r.left - r.width), dy = Math.max(r.top - Y, 0, Y - r.top - r.height), i = (h - 1 - y) * w + x, d = r.oval ? Math.max(0, Math.hypot((X - r.left) / r.width * 2 - 1, (Y - r.top) / r.height * 2 - 1) - 1) * r.height / 2 : Math.hypot(dx, dy), v = (1 - U.smooth(r.near, r.far, d + strays(x, y) * (r.far - r.near) * 0.8 * U.clamp((d - r.near) / 14, 0, 1))) * (r.k === undefined ? 1 : r.k); wto[i] = Math.max(wto[i], v * 255); }
    }
    if (wk < 1) { wk = Math.min(1, wk + dt * 1000 / ms); const e = U.smooth(0, 1, wk); for (let i = 0; i < n; i++) wnow[i] = wfrom[i] + (wto[i] - wfrom[i]) * e; } else wnow.set(wto);
    if (WT && (wq[0] !== w || wq[1] !== h)) { gl.deleteTexture(WT); WT = null; } if (!WT) { WT = G.tex(w, h, { internal: gl.R8, format: gl.RED, data: wnow }); wq = [w, h]; } else { gl.bindTexture(gl.TEXTURE_2D, WT); gl.texSubImage2D(gl.TEXTURE_2D, 0, 0, 0, w, h, gl.RED, gl.UNSIGNED_BYTE, wnow); } return true;
  };

  /* ---------- one look at the house ---------- */
  /* v: { a, b, mix, eye (a lens), win, look, pale, sun, sky (in the air: where its light comes from and how far that is there, and which way is up), floor, floorOn (how much of a shadow there is on it), edge (how near the lamp's light comes to us on it), gust, fly, air, rel, reliefs: [{ x, z, s, k, cell, turn, flat, front }], back (what is behind everything), hole (in the floor), row (people side by side, f-rooms.js), dim (how much there is of any light), swell (b-ink.js), lamp: null or a place, aim, forms (the pictures that lie under it), field (the chamber they lie in, k-below.js) } */
  const put = (l, v) => gl.uniform3f(l, v[0], v[1], v[2]), UP3 = [0, 0, 1], Z0 = new Float32Array(4), Z4 = new Float32Array(12), Z5 = new Float32Array(12), Z6 = new Float32Array(12), STILL = new Float32Array([1, 0, 0, 0, 0, 0, 1, 0, 0, 1, 0, 0, 0, 0, 0, 1]);
  function threads(q, v, m) {
    const u = q.use().u; gl.uniformMatrix4fv(u.M, false, m); gl.uniform1f(u.MIX, v.mix || 0); if (v.row) { gl.uniform2f(u.ROW, v.row.x, v.row.by); gl.uniform1fv(u['SAY[0]'], v.row.w); } else gl.uniform2f(u.ROW, 0, 0); gl.uniform4fv(u.GUST, v.gust || [0, 0, 0, 0]); gl.uniform4fv(u.ROOM, v.a.room); gl.uniform4fv(u.FLY, v.fly || [0, 0, 0, 0]); gl.uniform4fv(u.HOLE, v.hole || [0, 0, 0, 0]); gl.uniform4fv(u.SWELL, v.swell || [0, 0, 1, 0]); gl.uniformMatrix4fv(u.AIR, false, v.air || STILL);
    if (v.reliefs) { v.reliefs.slice(0, 3).forEach((r, i) => { Z4.set([r.x, r.z, r.s, r.k], i * 4); Z5.set(r.cell || [0, 0, 1, 1], i * 4); Z6.set([Math.cos(r.turn || 0), Math.sin(r.turn || 0), r.front === undefined ? -0.05 : r.front, r.flat === undefined ? 1 : r.flat], i * 4); }); for (let i = v.reliefs.length; i < 3; i++) Z4[i * 4 + 3] = 0; gl.uniform4fv(u['RB[0]'], Z4); gl.uniform4fv(u['RC[0]'], Z5); gl.uniform4fv(u['RT[0]'], Z6); G.bind(u.REL, 3, v.rel.tex); } return u;
  }
  E.tone = (v, only) => {
    const n = v.reliefs && v.rel ? 3 : 0, lamp = v.lamp ? 1 : 0, va = weave(v.a, v.b || v.a), draw = () => { gl.bindVertexArray(va); gl.drawElements(gl.TRIANGLES, COUNT, gl.UNSIGNED_SHORT, 0); gl.bindVertexArray(null); }; if (!n) v.reliefs = null; let LM = null;
    gl.enable(gl.DEPTH_TEST); gl.depthFunc(gl.LEQUAL); gl.disable(gl.BLEND); gl.disable(gl.SCISSOR_TEST);
    if (lamp) { E.lamp(); LM = lens(v.lamp, v.aim, 130, 1, 0.08, 16).m; gl.bindFramebuffer(gl.FRAMEBUFFER, SF); gl.viewport(0, 0, LS, LS); gl.clearDepth(1); gl.clear(gl.DEPTH_BUFFER_BIT); threads(deepP(n), v, LM); draw(); }
    gl.bindFramebuffer(gl.FRAMEBUFFER, F); gl.viewport(0, 0, E.tw, E.th); if (only) { const kx = E.tw / S.w, ky = E.th / S.h, x = Math.max(0, Math.floor(only[0] * kx)), y = Math.max(0, Math.floor(only[1] * ky)), X = Math.min(E.tw, Math.ceil(only[2] * kx)), Y = Math.min(E.th, Math.ceil(only[3] * ky)); if (X <= x || Y <= y) return; gl.enable(gl.SCISSOR_TEST); gl.scissor(x, E.th - Y, X - x, Y - y); } gl.clearBufferfv(gl.COLOR, 0, [v.back === undefined ? 1 : v.back, 0, 0, 1]); gl.clearBufferfv(gl.COLOR, 1, [0.5, 0.5, 0, 1]); gl.clearBufferfi(gl.DEPTH_STENCIL, 0, 1, 0);
    const lit = (u) => { gl.uniformMatrix4fv(u.LM, false, LM); put(u.LAMP, v.lamp); gl.uniform1f(u.POW, v.power === undefined ? 1 : v.power); G.bind(u.SM, 4, SM); };
    const pic = v.forms && v.forms.length ? 1 : 0; let u = threads(sheetP(n, lamp, pic), v, v.eye.m); if (pic) { const f = v.field; gl.uniform4f(u.PGE, E.tw, E.th, S.h / E.th, f ? f.flat : 0); gl.uniform4fv(u.FLD, f ? f.at : Z0); gl.uniform4fv(u.DNT, (f && f.dent) || Z0); gl.uniform1f(u.DW, (f && f.wide) || 1); gl.uniform2f(u.WR, v.forms[0].worn, v.forms[1] ? v.forms[1].worn : 1); put(u.RR, v.eye.r); put(u.UU, v.eye.u); [['A', 7], ['B', 8]].forEach(([n, unit], i) => { const q = v.forms[i]; if (!q) { gl.uniform1i(u['P' + n], 7); gl.uniform4f(u['K' + n], 0, 0, 0, 0); return; } G.bind(u['P' + n], unit, q.tex); gl.uniform4f(u['B' + n], q.box.x, q.box.y, q.box.w, q.box.h); gl.uniform4f(u['K' + n], q.up, q.high, q.fine || 0, q.dark === undefined ? 0.66 : q.dark); }); } put(u.EYE, v.eye.eye); put(u.WIN, v.win); gl.uniform4fv(u.SUN, v.sun || Z0); { const l = v.look || [1, 0]; gl.uniform3f(u.LOOK, l[0], l[1], v.dim === undefined ? 1 : v.dim); put(u.PALE, v.pale || [0, 0, 0]); put(u.SKY, v.sky || UP3); } if (lamp) lit(u); draw();
    if (v.floor) { u = floorP(lamp).use().u; gl.uniformMatrix4fv(u.M, false, v.eye.m); const h = v.floor.h; gl.uniform1f(u.Z, h.floor); gl.uniform4f(u.FA, h.mid[0], h.mid[1], h.reach, v.edge === undefined ? -99 : v.edge); gl.uniform1f(u.ON, v.floorOn); gl.uniform4fv(u.HOLE, v.hole || [0, 0, -1, 0]); gl.uniform1f(u.DIM, v.dim === undefined ? 1 : v.dim); G.bind(u.F, 2, v.floor.floor); if (lamp) lit(u); if (!v.hole) gl.depthRange(1, 1); /* (a sheet lies on it and never goes through it, not even one that hangs before an eye close to the ground: only into a hole) */ gl.bindVertexArray(square); gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4); gl.bindVertexArray(null); gl.depthRange(0, 1); }
    gl.disable(gl.DEPTH_TEST); gl.disable(gl.SCISSOR_TEST); E.toned = true;
  };
  /* ---------- the press ---------- */
  /* p: { night, foot: [from, to, how much], calm: [by day, by night], shadows: [{ x, y, s, turn, bend, lod, k, pool, px, py, pw, ph }], sil, prints: [{ tex, box, k, lo, span, bend, clip, worn, free }], field (the chamber they lie in, k-below.js), name: { tex, box, k, lod, bend, soft, light (by night), rim (how far the cloth is calm round it) },
        seam: { x0, x1, y, n, gape, curve, thick, there, shake, st }, slide (how far the page has been scrolled, for the grain), grip: the hand at the edge (b-ink.js, EDGE), only: boxes of the page to print again } */
  const SA = new Float32Array(32), SB = new Float32Array(32), SC = new Float32Array(32);
  E.print = (p) => {
    const a = p.shadows && p.shadows.length ? 1 : 0, b = (p.prints && p.prints.length) || p.name ? 1 : 0, c = p.seam ? 1 : 0, d = E.px; if (!WT) E.quiet([], '', 0, 0); const u = printP(a, b, c).use().u; gl.bindFramebuffer(gl.FRAMEBUFFER, null); gl.viewport(0, 0, E.W, E.H); gl.disable(gl.DEPTH_TEST); gl.disable(gl.BLEND);
    G.bind(u.T, 0, T); G.bind(u.N, 1, N); G.bind(u.G, 2, GR); G.bind(u.W, 5, WT); gl.uniform2f(u.R, E.W, E.H); gl.uniform2f(u.GR, 1 / (small ? GRAIN : GRAIN * d), d); gl.uniform2f(u.GO, 0, -Math.round((p.slide || 0) * d)); gl.uniform1f(u.NIGHT, p.night); gl.uniform4f(u.FOOT, p.foot ? p.foot[0] : 0, p.foot ? p.foot[1] : 1, p.foot ? p.foot[2] : 0, 0); gl.uniform2fv(u.WK, p.calm || [0, 0]); gl.uniform4fv(u.EDGE, p.grip || Z0); for (const k in col) gl.uniform3fv(u[k], col[k]);
    if (a) { p.shadows.forEach((s, i) => { SA.set([s.x, s.y, s.s, s.turn], i * 4); SB.set([s.bend, s.lod, s.k, s.pool || 0], i * 4); SC.set([s.px || 0, s.py || 0, s.pool ? s.pw : 0, s.pool ? s.ph : 0], i * 4); }); gl.uniform1i(u.SN, p.shadows.length); gl.uniform4fv(u['SA[0]'], SA); gl.uniform4fv(u['SB[0]'], SB); gl.uniform4fv(u['SC[0]'], SC); G.bind(u.SIL, 6, p.sil); }
    if (b) [['A', 7], ['B', 8]].forEach(([n, unit], i) => { const q = p.prints[i]; if (!q) { gl.uniform4f(u['K' + n], 0, 0, 0, 0); return; } G.bind(u['P' + n], unit, q.tex); gl.uniform4f(u['B' + n], q.box.x, q.box.y, q.box.w, q.box.h); gl.uniform4f(u['K' + n], q.k, q.lo, q.span || 0.62, q.bend || 0); const c = q.clip || { x: -1e4, y: -1e4, w: 3e4, h: 3e4 }; gl.uniform4f(u['C' + n], c.x, c.y, c.x + c.w, c.y + c.h); });
    if (b) { const f = p.field, w = (q) => (q ? q.worn : 1); gl.uniform4fv(u.FLD, f ? f.at : Z0); gl.uniform2f(u.WR, w(p.prints[0]), w(p.prints[1])); gl.uniform2f(u.FREE, ...[0, 1].map((i) => +!!(p.prints[i] && p.prints[i].free))); if (f) { gl.uniform4fv(u.STN, f.stain); gl.uniform4fv(u.SEE, f.pool); gl.uniform4fv(u.LGT, f.glow); } }
    if (b) { const q = p.name; if (q) { G.bind(u.TT, 9, q.tex); gl.uniform4f(u.TB, q.box.x, q.box.y, q.box.w, q.box.h); gl.uniform4f(u.TK, q.k, q.lod, q.bend, q.soft); gl.uniform1f(u.TL, q.light); gl.uniform1f(u.RIM, q.rim || 0); } else gl.uniform4f(u.TK, 0, 0, 0, 0); }
    if (c) { const q = p.seam; gl.uniform4f(u.SEAM, q.x0, q.x1, q.y, q.n); gl.uniform4f(u.SG, q.gape, q.curve, q.thick, q.shake); gl.uniform1f(u.SK, q.there); gl.uniform1fv(u['ST[0]'], q.st); }
    if (p.only) { gl.enable(gl.SCISSOR_TEST); for (const r of p.only) { const x = Math.max(0, Math.floor(r[0] * d)), y = Math.max(0, Math.floor(r[1] * d)), X = Math.min(E.W, Math.ceil(r[2] * d)), Y = Math.min(E.H, Math.ceil(r[3] * d)); if (X <= x || Y <= y) continue; gl.scissor(x, E.H - Y, X - x, Y - y); G.full(); } gl.disable(gl.SCISSOR_TEST); } else G.full();
  };
  E.compiled = () => G.compiled(); E.end = () => { gone = true; if (G.end) G.end(); cv.width = cv.height = 1; cv.remove(); };
  return E;
}
