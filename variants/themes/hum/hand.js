/* the printer: runs the passes of print.js, wires.js and sheet.js. It is given what the kit has drawn (E: which thing stands where, how far off,
   and its shadows) and prints it again only where that is due */
const Hand = () => {
  const KIND = new Map(PIECES.map(([n], i) => [n, i + 1])), HAS = new Map(); PIECES.forEach(([n, l]) => (l || []).forEach((m) => HAS.set(m, KIND.get(n))));
  /* what is never still: lit windows that flicker, the sets of the wall, the eye at the gate */
  const RESTLESS = new Set([21, 30, 31, 32, 33, 34, 37]);
  /* the kinds there are in a place, what stands behind everything in it (FOC.w), and those in which shadows move */
  const OF = { home: 'FLAT METAL IRON CABLE PAINT LEAF TILE CLAY PLASTER', book: 'FLAT METAL IRON CABLE PAINT LEAF TUBE WALL BAKELITE', archive: 'FLAT METAL IRON CABLE PAINT FLOOR BAKELITE', wall: 'FLAT METAL IRON CABLE PAINT FLOOR BAKELITE SETS', forum: 'FLAT METAL IRON CABLE PAINT LEAF TILE PLASTER ENAMEL', music: 'FLAT METAL IRON CABLE PAINT LEAF TILE PLASTER BAKELITE', descent: 'FLAT METAL IRON CABLE PAINT CLAY WALL BAKELITE', gate: 'FLAT METAL IRON CABLE PAINT WALL BAKELITE EYE' }, GROUNDS = { archive: 3, wall: 2 }, CASTS = new Set(['descent', 'gate']);
  let G = null, gl = null, floats = false, kinds = null, none = null, whole = null, page = null, ck = 0, tick = 0, wet = null, dicey = null, words = null;
  const P = new Map(), hung = [], prints = new Map(), f1 = (v) => (Number.isInteger(v) ? v + '.' : String(v)), D_ = (dark, ...l) => (dark ? ['DARK', ...l] : l);
  /* each program is asked for once, by its name, and made beside the page */
  const prog = (name, fs, defs) => { const k = name + ' ' + defs.join(' '); let q = P.get(k); if (!q) { P.set(k, (q = G.prog(V.VS, '#version 300 es\n' + defs.map((d) => '#define ' + d + '\n').join('') + fs))); q.name = name; } return q; };
  /* The other eye's print is made while there is only a line of light to be seen, and that is so a good while before and after the one picture is
     taken for the other (SHEET) */
  const inked = (S) => (S.night > 0.3 && S.night < 0.5 ? S.dark : S.night >= 0.5), isDark = (S) => S.night >= 0.42;
  /* the program for one kind of thing, by day or by night. It is asked for some eighty times a second */
  const pieces = [], piece = (kind, dark, ground) => { const i = kind * 8 + ground * 2 + (dark ? 1 : 0); return pieces[i] || (pieces[i] = made(kind, dark, ground)); };
  const made = (kind, dark, ground) => { const [n, , needs, rim] = PIECES[kind - 1], d = D_(dark, n === 'SKY' ? 'SKY ' + ground : n); if (floats) d.push('FLOATS'); (needs || '').split(' ').filter(Boolean).forEach((w) => d.push(w === 'CRAWL' ? 'CRAWL ' + (n === 'IRON' ? '1.2' : '.8') : w)); if (rim) d.push('RIM ' + f1(rim)); return prog('piece', PIECE, d); };
  /* whether it is made by now. It is asked for on frames that go by; once it is there it is not asked again */
  const there = (q) => q.sure || (q.sure = q.there);
  const start = (g, fl) => {
    G = g; gl = G.gl; floats = fl; P.clear(); pieces.length = 0; prints.clear(); page = wet = dicey = null; hung.length = 0;
    const d = new Uint8Array(128); for (let i = 0; i < 128; i++) d[i] = (HAS.get(i) || KIND.get('METAL')) + (RESTLESS.has(i) ? 128 : 0);
    kinds = G.tex(128, 1, { nearest: true, internal: gl.R8, format: gl.RED, data: d }); none = G.tex(1, 1, {}); whole = G.tex(1, 1, { nearest: true, internal: gl.RG32UI, format: gl.RG_INTEGER, type: gl.UNSIGNED_INT });
  };
  const set = (u, n, v) => { const l = u[n]; if (l) gl['uniform' + v.length + 'fv'](l, v); };
  /* what every pass is told: the page, the part of it that is drawn, the clock */
  const tell = (q, w, h, off) => { const u = q.use().u; gl.uniform2f(u.R, page.w, page.h); gl.uniform2f(u.RS, w, h); gl.uniform2f(u.OFF, off ? off[0] : 0, off ? off[1] : 0); gl.uniform1f(u.D, page.d); gl.uniform1f(u.TK, tick); gl.uniform1f(u.CK, ck); return u; };
  const onto = (f, w, h) => { gl.bindFramebuffer(gl.FRAMEBUFFER, f); gl.viewport(0, 0, w, h); gl.disable(gl.SCISSOR_TEST); gl.disable(gl.DEPTH_TEST); gl.disable(gl.BLEND); gl.disable(gl.CULL_FACE); };
  const over = (f, q) => { onto(f, page.w, page.h); return tell(q, page.w, page.h); };
  const two = () => ({ nearest: true, internal: gl.RG8, format: gl.RG }), drop = (o) => { if (!o) return; o.t.forEach((t) => gl.deleteTexture(t)); o.f.forEach((f) => gl.deleteFramebuffer(f)); };
  const more = (o, t) => { const f = G.fbo(t); o.t.push(t); o.f.push(f); return f; };
  /* what belongs to the page, once for a size */
  function fit(E) {
    if (page && page.w === E.W && page.h === E.H && page.d === E.D) return false; drop(page); hung.forEach(drop); hung.length = 0; wet = null;
    const o = page = { w: E.W, h: E.H, d: E.D, ground: G.tex(E.W, E.H, { nearest: true }), wobble: G.tex(E.W, E.H, two()), tick: -1, look: page && page.look, rag: null, wires: null, t: [], f: [] };
    const f = more(o, o.ground); o.fw = more(o, o.wobble); over(f, prog('ground', GROUND, [])); G.full(); return true;
  }
  const ragged = () => { if (page.rag) return; page.rag = G.tex(page.w, page.h, two()); over(more(page, page.rag), prog('rag', RAG, [])); G.full(); };
  /* the wobble of the patches whose turn it is */
  const shift = () => { if (page.tick === tick) return; const u = over(page.fw, prog('wobble', WOBBLE, [])); G.bind(u.GD, 0, page.ground); gl.uniform1f(u.TURN, page.tick < 0 ? -1 : (7 - tick % 7) % 7); G.full(); page.tick = tick; };
  /* What is known of a print: of which place it is, by day or by night, how all else was when it was printed (`as`), and from where each of its
     seven patches was seen, and when. `f0` has its depth buffer, in which the kinds are sorted, and nothing else; where shadows move there is a
     sheet with the light it was printed in, and another one for the next time. The kit gives up a sheet when the page has another size, and the
     other eye's when it was not needed for ten seconds: whether one is still there is told by that, for the card would answer only when it is
     through with everything asked of it before. What is thrown away too early is printed again */
  function printOf(E) {
    const [, , w, h] = E.box, win = !!E.win, now = E.S.t; let v = prints.get(E.fbo); if (v) { v.used = now; return v; } for (const [f, o] of prints) if (now - o.used > 9 || (o.win === win && (o.w !== w || o.h !== h))) { drop(o); prints.delete(f); }
    gl.bindFramebuffer(gl.FRAMEBUFFER, E.fbo); const was = gl.getFramebufferAttachmentParameter(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.FRAMEBUFFER_ATTACHMENT_OBJECT_NAME), f = gl.createFramebuffer();
    gl.bindFramebuffer(gl.FRAMEBUFFER, f); gl.framebufferRenderbuffer(gl.FRAMEBUFFER, gl.DEPTH_ATTACHMENT, gl.RENDERBUFFER, E.fbo.depth); gl.drawBuffers([gl.NONE]);
    prints.set(E.fbo, (v = { w, h, win, used: now, was, f0: f, light: null, set: '', dark: null, as: '', from: new Array(7).fill(null), at: new Array(7).fill(-1), hole: null, t: [], f: [f] })); return v;
  }
  const lights = (v, E) => { if (v.light) return v.light; const t = [0, 1].map(() => G.tex(v.w, v.h, { nearest: true, internal: gl.R8, format: gl.RED })), f = t.map((q) => { const o = more(v, q); gl.bindFramebuffer(gl.FRAMEBUFFER, o); gl.framebufferRenderbuffer(gl.FRAMEBUFFER, gl.DEPTH_ATTACHMENT, gl.RENDERBUFFER, E.fbo.depth); return o; }); return (v.light = { t, f, i: 0 }); };
  const smoke = (E, ground, foc) => {   /* the box on the page in which the chimney's smoke is: seen from the eye, a little to each side of it, up to where it is gone */
    if (ground !== 0) return [0, 0, 0, 0]; const m = E.vp, e = E.pose.eye; let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9;
    for (const a of [-0.03, 0.12]) for (const l of [-0.02, 0.27]) { const s = foc[2] + a, d = [Math.sin(s), l, -Math.cos(s)], c = [0, 1, 3].map((i) => m[i] * (e[0] + d[0] * 1e3) + m[4 + i] * (e[1] + d[1] * 1e3) + m[8 + i] * (e[2] + d[2] * 1e3) + m[12 + i]); if (c[2] <= 0) return [0, 0, 0, 0]; const x = (c[0] / c[2] * 0.5 + 0.5) * E.box[2] + E.off[0], y = page.h - (c[1] / c[2] * 0.5 + 0.5) * E.box[3] - E.off[1]; x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y); }
    return [x0 - 4, y0 - 4, x1 + 4, y1 + 4];
  };
  /* how far, in points, what stands 20 units away, or without end, lies over the page from where it was seen from m: the patches of a print
     that are off by more than that are printed again before their turn */
  const spots = new Float32Array(72), SHIFT = 0.8;
  const lies = (E) => { const I = E.ivp, zn = (E.end + E.near - 2 * E.end * E.near / 20) / (E.end - E.near); let o = 0; for (let i = 0; i < 9; i++) for (let k = 0; k < 2; k++) { const x = (E.off[0] + i % 3 / 2 * E.box[2]) / page.w * 2 - 1, y = (E.off[1] + (i - i % 3) / 6 * E.box[3]) / page.h * 2 - 1, z = k ? 0.9999 : zn, w = I[3] * x + I[7] * y + I[11] * z + I[15]; for (let j = 0; j < 3; j++) spots[o++] = (I[j] * x + I[4 + j] * y + I[8 + j] * z + I[12 + j]) / w; o++; } };
  const off = (E, m) => { const a = E.vp, w = E.box[2] / 2, h = E.box[3] / 2, on = (M, i, x, y, z) => M[i] * x + M[4 + i] * y + M[8 + i] * z + M[12 + i]; for (let o = 0; o < 72; o += 4) { const x = spots[o], y = spots[o + 1], z = spots[o + 2], p = on(a, 3, x, y, z), q = on(m, 3, x, y, z); if (Math.hypot((on(a, 0, x, y, z) / p - on(m, 0, x, y, z) / q) * w, (on(a, 1, x, y, z) / p - on(m, 1, x, y, z) / q) * h) > SHIFT) return true; } return false; };

  /* ---------- the wires ---------- */
  const way = (f) => 'WAY ' + (f[0] === 2.4 ? 3 : f[0]), id = (p) => (p ? p.id + ':' + p.version : ''), LINES = ['BXA', 'BXB', 'LVA', 'LVB', 'HWA', 'HWB', 'TN', 'RG', 'FD'];
  /* a way of stringing that is up: its field, its table and its dice. Two can be at once, one going and one coming */
  function string(S, f, L, other) {
    const k = [...f, L.FD[1], f[0] === 5 ? Math.round(L.BXA[2]) : 0, f[0] === 2.4 ? Math.round(L.RG[0]) + ':' + Math.round(L.RG[2]) : 0].map((v, i) => (f[0] === 5 && i === 3 ? 0 : v)).join(); let h = hung.find((o) => o.key === k); if (h) { h.f_ = f; return h; }
    if (hung.length > 1) { h = hung.find((o) => o !== other); hung.splice(hung.indexOf(h), 1); } else h = null;
    const n = strands(f, L, S), loom = f[0] === 5; let field = h && h.field, ff = h && h.ff; if (h) { h.t = h.t.filter((t) => t !== field); h.f = h.f.filter((o) => o !== ff); drop(h); }
    if (!field && !loom) { field = G.tex(page.w, page.h, { nearest: true, internal: gl.RG32UI, format: gl.RG_INTEGER, type: gl.UNSIGNED_INT }); ff = G.fbo(field); }
    const own = G.tex(n.lv, n.h, { nearest: true, internal: gl.RGBA32F, format: gl.RGBA, type: gl.FLOAT, data: n.own }), tones = G.tex(n.w, n.h, {}), ft = G.fbo(tones); h = { key: k, f_: f, field, ff, own, tones, ft, hot: n.hot, edge: n.edge, w: n.w, h: n.h, tb: n.tb, read: '', t: [own, tones, ...(field ? [field] : [])], f: [ft, ...(ff ? [ff] : [])] }; hung.push(h);
    if (!loom) { const u = over(ff, prog('field', FIELD, [way(f)])); set(u, 'F', f); set(u, 'FD', L.FD); if (u.WIDE) gl.uniform1f(u.WIDE, L.BXA[2]); G.full(); }
    return h;
  }
  /* the pictures read along the wires: when the picture is another, or lies elsewhere in them, or is read in another way */
  function tones(h, L, dark, pic) {
    const y = h.f_[0] === 5 ? h.f_[3] : 0, on = (b, l) => (l[0] < 0.002 ? 0 : [b[0], (b[1] - y).toFixed(2), b[2], b[3], l[1], l[2], l[3]].join()), k = pic ? [dark, on(L.BXA, L.LVA), on(L.BXB, L.LVB), L.HWA.join(), L.HWB.join(), L.TN.join(), L.HC, L.FD[0], id(L.PA), id(L.PB)].join('|') : h.read || 'bare'; if (h.read === k) return; h.read = k;
    const A = pic && L.PA ? G.picture(L.PA, 5, { mono: true }) : null, B = pic && L.PB ? G.picture(L.PB, 6, { mono: true }) : null;
    onto(h.ft, h.w, h.h); const u = tell(prog('tones', TONES, D_(dark, way(h.f_))), page.w, page.h); set(u, 'F', h.f_); LINES.forEach((n) => { if (L[n]) set(u, n, L[n]); }); if (!pic) { set(u, 'LVA', [0, 1, 0, 0]); set(u, 'LVB', [0, 1, 0, 0]); } gl.uniform1f(u.HC, L.HC); if (u.WIDE) gl.uniform1f(u.WIDE, L.BXA[2]); gl.uniform3fv(u.TB, h.tb); G.bind(u.OWN, 0, h.own); G.bind(u.QA, 5, A || none); G.bind(u.QB, 6, B || none); G.full();
  }
  /* where on the page something runs along a wire just now, as boxes from the lower left */
  const runs = (S, h, L) => h.hot.map(([i, v, b]) => {
    const f = h.f_, k = f[0], c = ck * (0.07 + 0.1 * b) + b * 7, e = c - Math.floor(c), al = k === 1 || b > 0.5 ? e : 1 - e, len = k === 1 ? Math.hypot(S.w, S.h) / 1.1 : k > 1.5 && k < 3 ? S.h : S.w; let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9;
    for (let j = -2; j <= 2; j++) { const x = (al + j * 0.0115) * len; if (x < 0 || (k === 1 && v !== Math.max(0, Math.floor(Math.log2((x + 1) / 60))))) continue; const p = place(f, L, S, i, x); if (!(Math.abs(p[0]) < 1e5 && Math.abs(p[1]) < 1e5)) continue; x0 = Math.min(x0, p[0]); x1 = Math.max(x1, p[0]); y0 = Math.min(y0, p[1]); y1 = Math.max(y1, p[1]); }
    const m = f[1] * 1.4 + 6; return x1 < x0 ? null : [(x0 - m) * page.d, page.h - (y1 + m) * page.d, (x1 + m) * page.d, page.h - (y0 - m) * page.d].map(Math.round);
  });
  let flat = [], last = [];
  /* what the wires need is kept for the next time, unless it is very large */
  function bare() { hung.forEach(drop); hung.length = 0; if (!page.wires) return; gl.deleteTexture(page.wires); gl.deleteFramebuffer(page.fs); page.t = page.t.filter((t) => t !== page.wires); page.f = page.f.filter((f) => f !== page.fs); page.wires = page.fs = null; }
  /* The wires, on a sheet of their own. As long as nothing about them changes only that is laid down again which moves by itself: what is
     sent along them, and, patch by patch as in the print, the red in their blacks; by night the drops shine otherwise five times a second.
     Says whether they are another picture than they were */
  function wires(S, L) {
    const dark = inked(S); if (!L.F1 && !L.F2) { const went = !!wet; wet = null; if (went && page.w * page.h > 12e6) bare(); return went; }
    if (!V.hold && ![L.F1, L.F2].every((f, i) => !f || [f[0] === 5 ? null : prog('field', FIELD, [way(f)]), prog('tones', TONES, D_(dark, way(f))), prog('strung', STRUNG, D_(dark, way(f), ...(i || L.old ? ['PICS'] : [])))].every((q) => !q || there(q)))) return false;
    if (!page.wires) { page.wires = G.tex(page.w, page.h, { nearest: true }); page.fs = more(page, page.wires); wet = null; }
    [flat, last] = [last, flat]; let n = 0; const put = (v) => { if (v) for (const x of v) flat[n++] = x; else flat[n++] = -9; }; put(L.F1); put(L.F1 && L.P1); put(L.F2); put(L.F2 && L.P2); LINES.forEach((k) => put(L[k])); put([L.FC[1], L.HC, dark ? 1 : 0, id(L.PA), id(L.PB)]); flat.length = n;
    const same = wet && last.length === n && flat.every((v, i) => v === last[i]), beat = !wet || wet.tick !== tick; if (same && !beat) return false;
    const b = L.F2 && string(S, L.F2, L, null), a = L.F1 && L.P1[1] < 0.999 && string(S, L.F1, L, b), alive = L.FC[3] > 0 || L.FD[3] > 0 || Math.max(L.HWA[1], L.HWB[1]) > 0, five = dark ? Math.floor(ck * 5) : 0, all = !same || alive || (dark && wet.five !== five); if (b) tones(b, L, dark, true); if (a) tones(a, L, dark, L.old);
    const ran = [a, b].map((h) => (h ? runs(S, h, L) : [])).flat(), old = wet ? wet.ran : []; wet = { tick, five, ran };
    onto(page.fs, page.w, page.h);
    const draw = (turn, area) => {
      if (area) { gl.enable(gl.SCISSOR_TEST); gl.scissor(...area); } if (turn < 0) { gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT); }
      [a, b].forEach((h, i) => { if (!h) return; const u = tell(prog('strung', STRUNG, D_(dark, way(h.f_), ...(i || L.old ? ['PICS'] : []))), page.w, page.h); set(u, 'F', h.f_); set(u, 'P', i ? L.P2 : L.P1); set(u, 'FC', [L.FC[1], L.FC[3], 0, 0]); LINES.forEach((k) => set(u, k, L[k])); if (u.WIDE) gl.uniform1f(u.WIDE, L.BXA[2]); gl.uniform3fv(u.TB, h.tb); gl.uniform2fv(u['EDGE[0]'], h.edge); gl.uniform1f(u.TURN, turn); if (u.FIELD) G.bind(u.FIELD, 0, h.field); G.bind(u.TT, 1, h.tones); G.bind(u.OWN, 2, h.own); G.bind(u.GD, 3, page.ground); if (a && b) { gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA); } G.full(); }); gl.disable(gl.SCISSOR_TEST); gl.disable(gl.BLEND);
    };
    if (all) draw(-1, null); else { if (!dark && b && !a) draw((7 - tick % 7) % 7, null); ran.forEach((q, i) => { const o = old[i] || q; if (!q && !o) return; const r = !q ? o : !o ? q : [Math.min(q[0], o[0]), Math.min(q[1], o[1]), Math.max(q[2], o[2]), Math.max(q[3], o[3])], x = Math.max(0, r[0]), y = Math.max(0, r[1]), w = Math.min(page.w, r[2]) - x, h = Math.min(page.h, r[3]) - y; if (w > 0 && h > 0) draw(-1, [x, y, w, h]); }); }
    return !same;
  }

  return {
    start, OF,
    /* the programs for the first picture of a place, by day or by night; and all there are */
    first(name, dark) { const g = GROUNDS[name] || 0; [['ground', GROUND, []], ['wobble', WOBBLE, []], ['what', WHAT, CASTS.has(name) ? ['CAST'] : []], ['grain', GRAIN, []], ['sheet', SHEET, D_(dark)], ...(dark ? [['glow', GLOW, []]] : [])].forEach((q) => prog(...q)); piece(1, dark, g); (OF[name] || OF.book).split(' ').forEach((n) => piece(KIND.get(n), dark, 0)); },
    /* All there are, asked for in lots, so that whatever is wanted at once is not behind all of it: the place one is in, as it is and with the
       other eye, then the other places, then the wires */
    *rest(name, dark) {
      const lots = [], both = [dark, !dark], place = (n, d) => lots.push([() => piece(1, d, GROUNDS[n] || 0), ...(OF[n] || OF.book).split(' ').map((k) => () => piece(KIND.get(k), d, 0))]);
      for (const d of both) { lots.push([() => prog('sheet', SHEET, D_(d)), () => prog('sheet', SHEET, D_(d, 'TURN')), () => prog('sent', SENT, D_(d)), () => prog('glow', GLOW, []), () => prog('rag', RAG, []), () => prog('what', WHAT, ['CAST'])]); place(name, d); }
      for (const d of both) { for (const n of Object.keys(OF)) place(n, d); for (const w of [2, 5, 6, 3, 0, 1, 4]) lots.push([...(w === 5 ? [] : [() => prog('field', FIELD, ['WAY ' + w])]), () => prog('tones', TONES, D_(d, 'WAY ' + w)), () => prog('strung', STRUNG, D_(d, 'WAY ' + w, 'PICS')), () => prog('strung', STRUNG, D_(d, 'WAY ' + w))]); }
      /* and each draws one point, into a target like those it will have: some drivers finish a program only then */
      const like = (k, d) => { const t = G.tex(1, 1, k); return [t, G.fbo(t, d)]; }, plain = like({}), deep = like({}, [1, 1]), uints = like({ nearest: true, internal: gl.RG32UI, format: gl.RG_INTEGER, type: gl.UNSIGNED_INT }), sm = G.tex(1, 1, { internal: gl.DEPTH_COMPONENT24, format: gl.DEPTH_COMPONENT, type: gl.UNSIGNED_INT, nearest: true }), seen = new Set(); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_COMPARE_MODE, gl.COMPARE_REF_TO_TEXTURE);
      for (const l of lots) { const q = l.map((o) => o()).filter((o) => !seen.has(o)); if (!q.length) continue; yield G.compiled; for (const o of q) { seen.add(o); o.use(); for (let i = 0; i < 8; i++) { gl.activeTexture(gl.TEXTURE0 + i); gl.bindTexture(gl.TEXTURE_2D, none); } if (o.u.SM) G.bind(o.u.SM, 8, sm); if (o.u.FIELD) G.bind(o.u.FIELD, 9, whole); G.warm(o, (o.name === 'field' ? uints : o.name === 'piece' ? deep : plain)[1]); yield 0; } }
      [plain, deep, uints].forEach(([t, f]) => { if (f.depth) gl.deleteRenderbuffer(f.depth); gl.deleteFramebuffer(f); gl.deleteTexture(t); }); gl.deleteTexture(sm);
    },
    /* On every frame, before the kit begins. L: what is strung, and how far (Line). Says whether anything of it is another picture than it was */
    stir(S, L) { if (!page) return false; if (S.route === 'forum') ragged(); return wires(S, L); },
    /* the print of a place, into E.fbo. o: what the place is seen with (see theme.js) */
    *print(told, L, o) {
      const E = { ...told }, { S } = E, win = !!E.win, dark = inked(S) !== win, ground = GROUNDS[E.set] || 0, cast = CASTS.has(E.set), v = printOf(E), [, , w, h] = E.box, as = [...E.off, ...o.ctr, ...o.behind].map(Math.round).join(), all = v.dark !== dark || v.set !== E.set || (E.all && v.as !== as), l = new Set([1]); E.mats.forEach((m) => l.add(HAS.get(m % 128) || KIND.get('METAL')));
      const what = prog('what', WHAT, cast ? ['CAST'] : []);
      /* As long as a program is still being made the last print stays, if frames go by meanwhile; and what a door leads to is an empty sheet */
      if (all) { const q = [...l].map((k) => piece(k, dark, k > 1 ? 0 : ground)).concat(what); if (win && !V.hold && !q.every(there)) { onto(E.fbo, w, h); gl.clearColor(0, 0, 0, 251 / 255); gl.clear(gl.COLOR_BUFFER_BIT); v.dark = null; return; } for (let n = -1; n !== S.n && !q.every(there);) { n = S.n; yield; } }
      tick = E.tick % 5040; if (!win) { ck = S.t; words = E; } if (fit(E) && !win && L) { if (S.route === 'forum') ragged(); wires(S, L); } shift();
      /* A sheet that has a print of this place already, seen from here, is only told what is new since then: the kit has two of them, and gives a
         shadow that moves the one that is not on show */
      let turns = 0; if (!all && v.from.some((c) => c !== E.vp)) lies(E); for (let i = 0; i < 7; i++) if (all || E.tick - (E.tick + i) % 7 > v.at[i] || (v.from[i] !== E.vp && off(E, v.from[i]))) { turns |= 1 << i; v.from[i] = E.vp; v.at[i] = E.tick; }
      const light = cast ? lights(v, E) : null, hole = L && !win ? L.HO : [0, 0, 0, 0], was = v.hole || hole; v.dark = dark; v.set = E.set; v.hole = hole; if (all) v.as = as; if (light) light.i ^= 1;
      onto(light ? light.f[light.i] : v.f0, w, h); gl.enable(gl.DEPTH_TEST); gl.depthFunc(gl.ALWAYS); gl.depthMask(true);
      let u = tell(what, w, h, E.off); gl.uniform2f(u.NF, E.near, E.end); G.bind(u.G0, 0, E.g0); G.bind(u.GZ, 1, E.gz); G.bind(u.GD, 2, page.ground); G.bind(u.WAS, 3, v.was); G.bind(u.KINDS, 4, kinds); G.bind(u.WB, 5, page.wobble); gl.uniform1i(u.TURNS, turns); gl.uniform4fv(u.SMOKE, smoke(E, ground, o.foc));
      if (cast) { G.bind(u.SM, 6, E.shadow); G.bind(u.LAST, 7, light.t[light.i ^ 1]); gl.uniformMatrix4fv(u.IVP, false, E.ivp); gl.uniformMatrix4fv(u.SVP, false, E.svp); gl.uniform3fv(u.SUN, E.sun); gl.uniform4fv(u.HO, hole); gl.uniform4fv(u.HOW, was); } G.full();
      let n = 0;
      for (const k of l) {
        if (all && !win && n && n % 4 === 0) yield; n++;
        onto(E.fbo, w, h); gl.enable(gl.DEPTH_TEST); gl.depthMask(false); gl.depthFunc(gl.EQUAL);
        u = tell(piece(k, dark, k > 1 ? 0 : ground), w, h, E.off); gl.uniform2f(u.NF, E.near, E.end); G.bind(u.G0, 0, E.g0); G.bind(u.G1, 1, E.g1); G.bind(u.GZ, 2, E.gz); G.bind(u.SM, 3, E.shadow); G.bind(u.WB, 4, page.wobble); if (u.EA) G.bind(u.EA, 7, o.art || none);
        gl.uniformMatrix4fv(u.IVP, false, E.ivp); gl.uniformMatrix4fv(u.SVP, false, E.svp); gl.uniform3fv(u.EYE, E.pose.eye); gl.uniform3fv(u.SUN, E.sun); gl.uniform3fv(u.CTR, o.ctr); gl.uniform4fv(u.FOC, o.foc); gl.uniform4fv(u.HO, hole); gl.uniform1f(u.PX, E.px); gl.uniform1f(u.FAR, E.far); gl.uniform1f(u.HAZE, E.haze); gl.uniform2fv(u.ZF, o.behind);
        if (u.EB) gl.uniform4fv(u.EB, o.eb); if (u.EP) gl.uniform4fv(u.EP, o.ep); if (u.EW) gl.uniform3fv(u.EW, o.ew);
        gl.depthRange(k / 64, k / 64); G.full(); gl.depthRange(0, 1); gl.depthFunc(gl.LESS); gl.depthMask(true); gl.disable(gl.DEPTH_TEST);
      }
      if (!win) wires(S, L);
    },
    /* all of it on the page: what LAY is told, about the print in f */
    lay(u, S, L, o, f) {
      const v = prints.get(f), wired = wet && L && L.FC[0] > 0.002 && (L.F1 || L.F2); let n = 0; if (words && page.rag) while (n < 14 && words.zk[n] > 0) n++;
      G.bind(u.GD, 9, page.ground); G.bind(u.WIRES, 7, wired ? page.wires : none); G.bind(u.RAG, 8, page.rag || none); gl.uniform1f(u.DARK, v && v.dark ? 1 : 0); gl.uniform1f(u.CK, ck); gl.uniform1f(u.SEC, S.t); gl.uniform3fv(u.CTR, o.ctr); gl.uniform1f(u.FOC, o.foc[0]); gl.uniform4fv(u.HO, L ? L.HO : [0, 0, 0, 0]); gl.uniform4fv(u.SL, o.sl); gl.uniform1f(u.PALE, Page.seen === 'forum' ? 1 : 0); gl.uniform1f(u.TUN, L ? L.FD[2] : 0); gl.uniform1f(u.WIRED, wired ? (L.FC[2] > 0 ? 1 : 2) : 0); gl.uniform1f(u.HUNG, wired ? Math.round(L.up * page.d) : 0); gl.uniform1i(u.ZN, n); if (n) { gl.uniform4fv(u.Z, words.z); gl.uniform1fv(u.ZK, words.zk); }
    },
    /* the look at it: the picture (E.pic) onto the page. go: how far one is on the way over the wires (see SENT) */
    show(E, go) {
      const { S, w, h } = E, dark = isDark(S), d = w / S.w, c = S.center, turn = !V.calm && S.night > 0.001 && S.night < 0.999 && there(prog('sheet', SHEET, D_(dark, 'TURN'))), sent = go[0] > 0 && there(prog('sent', SENT, D_(dark))), full = sent && (go[0] >= 0.24 || go[3] >= 1) && go[0] <= 0.74 && go[3] <= 1; let p = page.look;
      if (!p || p.w !== w || p.h !== h) { drop(p); p = page.look = { w, h, grain: G.tex(w, h, { nearest: true }), glow: null, t: [], f: [] }; onto(more(p, p.grain), w, h); const u = prog('grain', GRAIN, []).use().u; gl.uniform2f(u.R, w, h); gl.uniform1f(u.D, d); G.full(); }
      const on = (q, f, a, b) => { onto(f, a, b); const u = q.use().u; G.bind(u.PIC, 0, E.pic); gl.uniform2f(u.R, w, h); gl.uniform1f(u.D, d); gl.uniform1f(u.CK, ck); gl.uniform1f(u.P, w / E.W); gl.uniform2f(u.C0, (c.x + c.s / 2) / S.w, (c.y + c.s / 2) / S.h); return u; };
      if (!full) {
        if (dark) { const a = Math.ceil(w / 2), b = Math.ceil(h / 2); if (!p.glow) { p.glow = G.tex(a, b); p.fg = more(p, p.glow); } on(prog('glow', GLOW, []), p.fg, a, b); G.full(); }
        const u = on(prog('sheet', SHEET, D_(dark, ...(turn ? ['TURN'] : []))), E.to || null, w, h); if (u.GR) G.bind(u.GR, 1, p.grain); if (u.GLOW) G.bind(u.GLOW, 2, p.glow); gl.uniform1f(u.CALM, STILL && !V.hold ? 1 : 0); gl.uniform1f(u.TL, 1 - 0.85 * Line.strung); gl.uniform1f(u.N, S.night); G.full();
      }
      if (sent) {
        const n = Math.ceil(S.h / go[2]) + 20; if (!dicey || dicey.n !== n) { if (dicey) gl.deleteTexture(dicey.t); const v = new Float32Array(n * 4); for (let r = 0; r < n; r++) { let g = r; for (let i = 0; i < 14 && dice(g, 15) <= 0.82; i++) g--; v.set([dice(r, 11), dice(r, 12), (dice(r, 13) - 0.5) * 0.1 + (dice(g, 14) - 0.5) * 0.4, dice(r, 16) * 5], r * 4); } dicey = { n, t: G.tex(n, 1, { nearest: true, internal: gl.RGBA32F, format: gl.RGBA, type: gl.FLOAT, data: v }) }; }
        const u = on(prog('sent', SENT, D_(dark)), E.to || null, w, h); G.bind(u.DICE, 1, dicey.t); G.bind(u.WAS, 2, E.was || E.pic); gl.uniform1f(u.SW, E.was ? E.left : 1); gl.uniform4fv(u.GO, go); gl.uniform1f(u.CK, S.t); G.full();
      }
    },
  };
};
