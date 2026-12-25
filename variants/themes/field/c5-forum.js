/* ---------- forum: as small as an insect ----------
   The board is a plant one climbs: a stem at the left, a leaf for every thread, and on it a ladybird with as many spots as
   there are replies. What was posted with it lies there in a drop of dew. To open a thread is to have come down on its
   leaf: the page is the leaf's face now, its rib runs down beside the posts, and every answer grows from a vein of its
   own. By night the light comes from under the leaf, where a firefly sits. */
PLACES.forum = (m, env) => {
  const { mix, smooth, clamp, hash, rng } = M, base = { x: -0.5, y: 0.17, z: 0.9, yaw: -0.28, pitch: 0.15, roll: 0.012, zf: 0.16, ap: 1 }, st = Stand(m, () => base);
  const TONE = [[[34, 76, 26], [100, 150, 52], [174, 206, 102], [238, 246, 190]], [[4, 17, 23], [12, 42, 50], [36, 82, 88], [146, 192, 190]]], VEIN = [[232, 240, 168], [126, 176, 176]];
  const DROP = [[[36, 78, 26], [96, 146, 56], [186, 214, 134], [253, 254, 244]], [[5, 20, 26], [24, 60, 66], [126, 176, 180], [242, 250, 248]]], DRY = [[176, 150, 84], [120, 150, 140]];
  let towers = [], ph = false, rows = [], posts = [], pics = [], found = -1e9, thread = null, sec = null, over = null, form = null, fold = 0, stands = 0, down = 0, off = false, mist = 1; const bug = { y: null, dir: 1, walk: 0, of: null }, grown = U.mover(0, 1100), grows = U.mover(0, 900), mists = U.mover(1, 500), sheet = { y: 0, h: 0 }, stills = new Map();
  const opened = () => V.pictures.find((q) => q.kind === 'viewer' && q.k > 0.003), tones = (l, n) => l[0].map((t, i) => two(t, l[1][i], n));
  function* make(S) {
    ph = STACKED.forum.matches; const K = m.PR, R = rng(29), spot = (x, y, z) => st.spot(x * S.w * K, (S.oy + y * S.vh) * K, z), out = [];
    const add = (x, dx, top, z, w, c) => { const bend = (R() - 0.5) * 0.10, foot = z < 0.3 ? 2.3 : 1.25; out.push({ z, F: spot(x, foot, z), M: spot(x + dx * 0.35 + bend, mix(foot, top, 0.55), z), T: spot(x + dx, top, z), w: w / 810 * z, ph: R() * 6.28, c, side: dx > 0 ? -1 : 1 }); };
    for (let i = 0; i < (ph ? 9 : 16); i++) { const x = (i + 0.2 + 0.6 * R()) / (ph ? 9 : 16) * 1.24 - 0.12; add(x, (R() - 0.5) * 0.30, -0.10 + 0.55 * R() * R(), 0.85 + 0.6 * R(), (ph ? 60 : 84) * (0.7 + 0.8 * R()), 0.55 + 0.45 * R()); }
    for (let i = 0; i < (ph ? 5 : 9); i++) { const x = (i + 0.3 + 0.4 * R()) / (ph ? 5 : 9) * 1.3 - 0.15; add(x, (R() - 0.5) * 0.42, -0.35 + 0.5 * R(), 0.42 + 0.2 * R(), (ph ? 78 : 118) * (0.7 + 0.7 * R()), 0.25 + 0.5 * R()); }
    if (!ph) { add(0.985, -0.10, -0.25, 0.115, 190, 0.1); add(0.90, 0.16, 0.12, 0.13, 130, 0.35); add(-0.02, 0.10, 0.05, 0.12, 170, 0.15); } else { add(1.04, -0.10, -0.1, 0.12, 100, 0.12); }
    towers = out.sort((a, b) => b.z - a.z);
  }
  /* the pictures of the board are small drawings of the page's own; a drop needs them as light */
  function still(svg, r) {
    let q = stills.get(svg); if (q) return q.t; q = { t: null }; stills.set(svg, q); const w = Math.max(8, Math.round(r.width)), h = Math.max(8, Math.round(r.height)), c = svg.cloneNode(true); c.setAttribute('xmlns', 'http://www.w3.org/2000/svg'); c.setAttribute('width', w); c.setAttribute('height', h); c.setAttribute('style', 'color:#fff');
    U.image('data:image/svg+xml;charset=utf-8,' + encodeURIComponent(new XMLSerializer().serializeToString(c))).then((im) => { if (!stills.has(svg) || m.gl.isContextLost()) return; const cv = U.canvas(w, h), x = U.ctx(cv); x.fillStyle = '#000'; x.fillRect(0, 0, w, h); x.filter = 'blur(1.3px) brightness(1.75)'; x.drawImage(im, 0, 0, w, h); m.gl.activeTexture(m.gl.TEXTURE0); q.t = m.G.tex(0, 0, { src: cv, mip: true }); }).catch(() => {}); return null;
  }
  /* the board, or the thread that is open: what there is, now and then, and where it stands */
  const page = Page({ word: '#head .w', name: '#head h1', lede: '#head .lede', tools: '#head .tools', end: '.board-end', act: '.act.start' }, (now) => {
    if (S.route === 'forum') down = S.scroll;   /* how far one has read: the page forgets it as soon as it is left */
    /* from the board to a thread and back the page takes its words away first (off). What they stood on goes with them, and what grows then is already the next */
    const o = !!V.find('#view.leaving')[0]; if (o !== off) { off = o; if (!o) found = -1e9; }
    if (now - found > 160) {
      found = now; const had = new Map(rows.map((q) => [q.el, q])); rows = V.find('.threads a.row').map((el) => Object.assign(had.get(el) || { el, li: el.parentElement, v: 0, dip: 0, turn: 0 }, { svg: el.querySelector('.thumb svg'), meta: el.querySelector('.meta'), n: parseInt((/(\d+)\s*repl/.exec(el.textContent) || [0, 0])[1], 10) }));
      posts = V.find('.posts .post').map((el) => ({ el })); pics = V.find('.posts .pic .open svg').map((el) => ({ el })); const c = V.find('.thread .crumbs')[0]; thread = c && c.getBoundingClientRect().width ? { el: c } : null; for (const [el, q] of stills) if (!el.isConnected) { if (q.t) m.gl.deleteTexture(q.t); stills.delete(el); }
    }
    over = V.find('.threads a.row:hover, .threads a.row:focus-visible')[0]; for (const q of rows) { q.r = q.li.getBoundingClientRect(); q.s = q.svg && q.svg.getBoundingClientRect(); q.m = ph && S.w < 560 && q.meta ? q.meta.getBoundingClientRect() : null; }
    if (thread) { thread.r = thread.el.getBoundingClientRect(); const e = V.find('.thread')[0]; sec = e && e.getBoundingClientRect(); for (const q of posts) q.r = q.el.getBoundingClientRect(); for (const q of pics) q.r = q.el.getBoundingClientRect(); }
    form = V.find('form.composer').map((e) => e.getBoundingClientRect()).find((r) => r.height > 40) || null; if (form) { sheet.y = form.top + S.oy + form.height / 2; sheet.h = form.height; }
  });
  const stem = (x0, y) => x0 + 9 * Math.sin((y + down) * 0.0062) + 4 * Math.sin((y + down) * 0.017);
  /* where the plant stands: its stem, how far its leaves reach, and from where to where it goes */
  function plant() { const first = rows[0] && rows[0].r, act = page.at.act; if (!first && !act) return null; return { act, x: (first ? first.left : act.left) - (ph ? 13 : 62), right: first ? first.right + (ph ? 86 : 112) : act.left + 300, foot: S.oy + S.vh + 60, top: act ? act.top - 22 : first.top + S.oy - 40 }; }
  const inSight = (r, y) => y >= -r.height - 40 && y <= S.h + r.height + 40, tilt = (q, i, t, gust) => (hash(i, 2) - 0.5) * 0.012 + (Math.sin(t * 0.85 + i * 1.7) * 0.0026 + gust * 0.010) * (1 - 0.85 * clamp(q.dip, 0, 1)) + q.dip * 0.015;
  /* one leaf, leaving the stem at (x, y), long and wide (half) in the page's pixels, turned by r */
  function leaf(p, x, y, long, wide, r, o, n) { const K = m.PR; p.own({ kind: 'leaf', x: x * K, y: y * K, long: long * K, wide: wide * K, turn: r, rise: (o.rise || 0) * K, droop: (o.droop || 0) * K, shade: o.shade, kind2: o.form, glow: o.glow && [o.glow[0] * K, o.glow[1] * K, o.glow[2] * K, o.glow[3]], tone: tones(TONE, n), vein: two(VEIN[0], VEIN[1], n), dry: two(DRY[0], DRY[1], n), rest: o.rest, seed: o.seed, a: o.a }); }
  /* a stalk through three points, w0 and w1 wide, in the page's pixels: its body and the light along one side of it */
  function stalk(p, a, b, c, w0, w1, k) { const K = m.PR, r = (c1, c2, o, f) => p.ribbon((a[0] - w0 * o) * K, a[1] * K, (b[0] - (w0 + w1) / 2 * o) * K, b[1] * K, (c[0] - w1 * o) * K, c[1] * K, w0 * f * K, w1 * f * K, c1, c2, k, 0, 1, 0); r([52, 86, 36], [58, 94, 40], 0, 1); r([112, 148, 66], [118, 156, 70], 0.10, 0.62); r([186, 208, 118], [192, 214, 126], 0.22, 0.22); }
  function drop(p, x, y, a, b, tex, fit, k, n, seed) { const K = m.PR; p.own({ kind: 'print', shape: 3, x: x * K, y: y * K, a: a * K, b: b * K, pin: [x * K, y * K, 0], tex, fit: fit ? fit.map((v) => v * K) : null, k: tex ? k : 0, gain: 1.25, ceil: 0.95, seed, tone: tones(DROP, n), vein: two([230, 246, 190], [150, 196, 196], n), side: [0, 0, 0], alpha: k }); }
  function board(S, k, clk, gust, n) {
    const K = m.PR, u = K / 0.62, A = plant(); if (!A) return; const { act, x: x0, right, foot, top } = A, edge = (y0, y1, x) => stem(x, (y0 + y1) / 2) * 2 - (stem(x, y0) + stem(x, y1)) / 2, vis = [];
    rows.forEach((q, i) => { const r = q.r, y = r && r.top + S.oy + r.height / 2; if (r && inSight(r, y)) vis.push({ q, i, r, y, up: smooth(0, 1, k * 1.5 - Math.min(i, 8) * 0.06), tilt: tilt(q, i, clk, gust), d: q.dip, x: stem(x0, y), W: r.height / 2 + (ph ? 5 : 12), L: right - 46 * hash(i, 5) - x0 }); });
    /* far below it is dark: the light has to come down between the leaves */
    m.stand(0.24, (p) => { const c = two([14, 46, 20], [2, 12, 18], n); for (let i = 0; i < 5; i++) p.disc((i + 0.5) / 5 * m.W, m.H * 1.10, m.H * 0.62, c[0], c[1], c[2], 0.46 * k, 0, 0); p.disc(x0 * K + m.W * 0.22, m.H * 0.86, m.H * 0.52, c[0], c[1], c[2], 0.42 * k, 0, 0); }, { blur: 9 * u });
    /* the leaves on the far side of the stem are no thread's: smaller, in the shade */
    if (!ph) m.stand(0.19, (p) => { rows.forEach((q, i) => { if (!q.r) return; const y = q.r.bottom + S.oy - 8, L = 150 + 110 * hash(i, 4), a = Math.PI + 0.30 + 0.34 * hash(i, 6) + Math.sin(clk * 0.8 + i * 2.2) * 0.02 + gust * 0.05; if (y < -160 || y > foot + 60) return; leaf(p, stem(x0, y), y, L * k, L * 0.17, a, { rest: mix(0.44, 0.26, n) + 0.08 * hash(i, 9), seed: i + 20, a: k, rise: -10, droop: -26, form: [1.9, 3.2, hash(i, 17) < 0.4 ? 0.42 : 0, 20] }, n); }); }, { blur: 1.75 * u });
    m.stand(0.17, (p) => {
      const w = (y) => 8 + 6 * clamp((y - top) / 700, 0, 1); let y = foot; while (y > top) { const y1 = Math.max(top, y - 150); stalk(p, [stem(x0, y), y], [edge(y, y1, x0), (y + y1) / 2], [stem(x0, y1), y1], w(y), w(y1), k); y = y1 > top ? y1 + 0.5 : top; }
      for (const v of vis) { const b = v.y + 13; p.disc(stem(x0, b) * K, b * K, 7.5 * K, 76, 112, 48, k, k, 0.7); p.disc((stem(x0, b) - 1.5) * K, (b - 2) * K, 4.2 * K, 158, 184, 92, 0.8 * k, 0, 0.2); }
    }, { blur: 0, fine: true });
    /* its tip is still rolled up, and it looks for something to hold */
    m.stand(0.168, (p) => { let x = stem(x0, top), y = top, a = -1.57 + 0.1 * Math.sin(clk * 0.7), w = 6.6; for (let i = 0; i < 34; i++) { const s = 6.6 - i * 0.12, x1 = x + Math.cos(a) * s, y1 = y + Math.sin(a) * s; p.seg(x * K, y * K, x1 * K, y1 * K, w * K, 88, 126, 52, k); p.seg((x - w * 0.2) * K, (y - w * 0.12) * K, (x1 - w * 0.2) * K, (y1 - w * 0.12) * K, w * 0.36 * K, 176, 200, 108, 0.8 * k); x = x1; y = y1; a += 0.012 + i * 0.0135; w = mix(6.6, 2.4, i / 34); } }, { blur: 0, fine: true });
    /* the leaf of whoever begins a thread: its rib runs under the words, not through them */
    if (act) m.stand(0.166, (p) => leaf(p, stem(x0, act.top + act.height / 2 + 21), act.top + act.height / 2 + 11, act.left + act.width + (ph ? 40 : 58) - x0, act.height / 2 + 13, 0.010 + Math.sin(clk * 1.1) * 0.004, { rest: mix(0.72, 0.44, n), seed: 3, a: k, rise: 11, droop: 7, shade: 0.8, form: [2.1, 4.6, 0, 19] }, n), { blur: 0 });
    /* from below up, so that each lies a little over the next and throws its shadow on it */
    vis.reverse().forEach((v, j) => {
      const z = 0.165 - j * 0.0006, fire = hash(v.i, 12) > 0.42, b = Math.pow(0.5 + 0.5 * Math.sin(clk * 2.33 - v.i * 0.7), 3), fu = 0.30 + 0.5 * hash(v.i, 13);
      m.stand(z - 0.0002, (p) => leaf(p, v.x, v.y, v.L * v.up, v.W, v.tilt, { rest: mix(0.655 - 0.05 * hash(v.i, 7) + 0.04 * v.d, 0.375 + 0.07 * v.d, n), seed: v.i + 1, a: k, rise: 13, droop: 15 + 10 * hash(v.i, 15), shade: 1, form: [1.95, 4.8, 1, 31], glow: fire && n > 0.02 ? [fu * v.L, v.W * 0.55, 74, n * (0.06 + 0.34 * b)] : null }, n), { blur: 0 });
      m.stand(z - 0.0004, (p) => {
        const s = v.q.s, pic = s && s.width && still(v.q.svg, s); if (pic) drop(p, s.left + s.width / 2, s.top + S.oy + s.height / 2, s.width / 2 + 3, s.height / 2 + 5, pic, [-s.width / 2 * 0.93, -s.height / 2 * 0.93, s.width * 0.93, s.height * 0.93], k * v.up, n, v.i);
        for (let c = 0; c < 5; c++) { const t = 0.10 + 0.84 * hash(v.i * 5 + c, 1), side = hash(v.i * 5 + c, 2) < 0.4 ? -1 : 1, f = Math.min(1, 1.95 * Math.sqrt(t)) * Math.pow(1 - Math.pow(t, 4.8), 1.15), r = 2.4 + 5.0 * hash(v.i * 5 + c, 3) ** 2, X = v.x + t * v.L, Y = v.y + v.tilt * t * v.L + side * (v.W * f - r * 1.9); drop(p, X, Y, r * 1.12, r, null, null, k * v.up, n, c); }
      }, { blur: 0 });
      m.stand(z - 0.0005, (p) => { const o = v.q.m, t = 0.885 - 0.03 * v.d, X = o ? S.w - 50 - 16 * hash(v.i, 6) - 5 * v.d : v.x + t * v.L, Y = (o ? o.top + S.oy + o.height * 0.5 + 1 : v.y + v.tilt * t * v.L + 1) + Math.sin(clk * 3 + v.i) * 0.6 * v.d, a = -0.25 + (hash(v.i, 8) - 0.5) * 1.1 + Math.sin(clk * 0.6 + v.i * 2) * 0.05 - v.d * 0.5;   /* on a phone it keeps to the line that is never long */ beetle(m, p, X * K, Y * K, Math.cos(a), Math.sin(a), (ph ? 40 : 58) * K, v.q.n, smooth(0.5, 1, k * v.up), { lit: mix(1.1, 1.3, n), warm: 0.42 + 0.3 * (fire ? b : 0) }); }, { dst: 'D', blur: 0 });
      if (n > 0.05 && fire) m.pen.spark((v.x + fu * v.L) * K, (v.y + v.W * 0.80) * K, 3.4 * u, [150, 246, 96], n * k * (0.10 + 0.40 * b));
    });
    /* whoever wants to say something first is given a leaf that is still quite new: it unrolls over the others */
    if (fold > 0.004 && sheet.h) { const e = fold, W = sheet.h / 2 + 30, L = right - x0 + (ph ? 26 : 44); m.stand(0.12, (p) => leaf(p, stem(x0, sheet.y), sheet.y, L * (0.10 + 0.90 * e), W * Math.pow(e, 1.5), -0.05 * (1 - e) + Math.sin(clk * 0.8) * 0.0012, { rest: mix(0.735, 0.43, n), seed: 5, a: Math.min(1, e * 4) * k, rise: 24, droop: 30, form: [4.2, 6.4, 0.6, 52] }, n), { blur: 0 }); }
  }
  const face0 = () => { const c = thread.r; return { left: c.left, x: c.left - (ph ? 9 : 44), top: c.top + S.oy + 4 }; };
  function face(S, k, clk, n) {
    if (!thread.r || !sec) return; const { left, x, top } = face0(), long = Math.max(sec.bottom - thread.r.top + 230, S.h - thread.r.top + S.oy + 420), at = posts.map((q) => q.r).filter(Boolean), veins = [];
    at.forEach((r, i) => { const y = r.top + S.oy - (i ? 15 : 9); if (y > -80 && y < S.h + 80) veins.push([y - top, 1, i ? 1 : 0.7, 0]); }); const e = at[at.length - 1]; if (e && e.bottom + S.oy < S.h + 60) veins.push([e.bottom + S.oy + 6 - top, 1, 1, 0]);
    for (let i = 0; i < 40 && veins.length < 16; i++) { const y = -40 + i * 124 + 26 * hash(i, 3); if (y + top > -90 && y + top < S.h + 60) veins.push([y, -1, 0.9, 0]); }
    const lamp = []; if (n > 0.02) for (let i = 0; i < 3; i++) { const b = Math.pow(0.5 + 0.5 * Math.sin(clk * 2.33 - i * 0.9), 2), y = (0.2 + 0.3 * i + 0.03 * Math.sin(clk * 0.05 + i * 2)) * S.h; lamp.push([(ph ? 0.2 + 0.6 * hash(i, 5) : i === 0 ? 0.13 : i === 1 ? 0.79 : 0.33) * S.w + Math.sin(clk * 0.11 + i) * 30, y, (ph ? 100 : 165) + 40 * b, n * (0.09 + 0.40 * b) * (i === 2 ? 0.45 : 1) * (ph ? 0.55 : 1)]); }   /* on a phone there is nowhere to fly but under the words */
    const holes = ph ? [[-60, 300, 0, 0]] : [[705, 214, 17, 1], [738, 268, 9, 2.4], [-190, 402, 21, 4], [662, 1040, 14, 3]];
    m.stand(0.17, (p) => stalk(p, [x - 5, top + 24], [x - 30, top - 120], [x - 14, top - 340], 14, 17, k), { blur: 0, fine: true });
    m.stand(0.16, (p) => p.own({ kind: 'folio', line: [x, top, long, ph ? 620 : 770], veins, tone: tones(TONE, n), vein: two(VEIN[0], VEIN[1], n), dry: two(DRY[0], DRY[1], n), holes, rest: mix(0.655, 0.40, n), a: k, t: clk, glow: lamp }), { blur: 0 });
    m.stand(0.158, (p) => {
      pics.forEach((s, i) => { const r = s.r; if (!r || r.bottom < -40 || r.top > S.h + 40) return; const t = still(s.el, r), lift = ph ? 8 : 12; if (t) drop(p, r.left + r.width / 2, r.top + S.oy + r.height / 2 + 2, r.width / 2 + lift, r.height / 2 + 7, t, [-r.width / 2, -r.height / 2, r.width, r.height], k, n, i + 3); });
      for (let i = 0; i < 26; i++) { const y = 90 + i * 74 + 60 * hash(i, 21) + top, right = hash(i, 22) < (ph ? 1 : 0.55), X = ph ? S.w - 6 - 10 * hash(i, 23) : right ? left + 640 + 90 * hash(i, 23) : x - 60 - 260 * hash(i, 23), r = (ph ? 3 : 4) + (ph ? 6 : 19) * hash(i, 24) ** 2.4; if (y < -40 || y > S.h + 40) continue; drop(p, X, y, r * 1.08, r, null, null, k, n, i); }
    }, { blur: 0 });
  }
  /* the ladybird reads along: it walks down the rib to the post one has come to */
  function follow(dt) {
    if (!thread || !thread.r) { bug.of = null; return; } const { top } = face0(), at = posts.map((q) => q.r).filter(Boolean), line = S.oy + S.vh * 0.42; let goal = at.length ? at[0].top + S.oy + 38 : line; for (const r of at) if (r.top + S.oy < line) goal = r.top + S.oy + 38;
    goal -= top; if (bug.y === null || bug.of !== thread.el) { bug.y = goal; bug.of = thread.el; } const go = goal - bug.y, v = clamp(go * 0.9, -150, 150) * dt; if (Math.abs(go) > 3) { bug.y += Math.abs(v) > Math.abs(go) ? go : v; bug.dir += ((go > 0 ? 1 : -1) - bug.dir) * (1 - Math.exp(-dt * 4.28)); bug.walk += Math.abs(v); }
  }
  return {
    kinds: ['flora', 'form', 'shade', 'thin', 'leaf', 'folio', 'print3'], pose: () => Object.assign({}, base, { y: base.y - 0.075 * (1 - Math.exp(-down * 0.0011)) }), ms: 2500, few: 0.35, sky: 0, fields: [], live: true, make, read: page.read,
    day: { k0: [128, 166, 84], k1: [158, 190, 110], k2: [194, 216, 150], k3: [222, 234, 190], k4: [240, 245, 222], cloud: [246, 250, 226, 0.4], haze: [186, 208, 140], mist: [206, 224, 160, 0.3], band: [186, 210, 138, 0.5], far: [110, 152, 74], mid: [70, 120, 42], light: [150, 190, 80], deep: [30, 64, 26], sunR: 0.9, s0: [255, 255, 236, 0.9], s1: [253, 254, 216, 0.7], s2: [240, 246, 186, 0.4], s3: [220, 236, 160, 0.15], washC: [0.90, 0.935, 0.80], mistC: [0.80, 0.88, 0.62], mistA: 0.2 },
    night: { k0: [14, 36, 42], k1: [18, 44, 52], k2: [26, 56, 66], k3: [36, 72, 84], k4: [50, 90, 104], haze: [24, 50, 58], far: [16, 40, 44], washC: [0.07, 0.15, 0.18], mistA: 0.2 },
    step(S, dt, clk, here) {
      fold = grown.at(form && here ? 1 : 0, dt); stands = grows.at(!off && (rows.length || thread || page.at.act) ? 1 : 0, dt, off ? 300 : 900); mist = mists.at(off ? 0 : 1, dt, off ? 300 : 500); follow(dt); if (!here || thread) return; const gust = env.weather.now;
      rows.forEach((q, i) => {
        const to = over === q.el ? 1 : 0; for (let h = Math.min(dt, 0.25); h > 0; h -= 0.02) { const s = Math.min(h, 0.02); q.v += ((to - q.dip) * 34 - q.v * 3.61) * s; q.dip += q.v * s; } if (!to && Math.abs(q.dip) + Math.abs(q.v) < 2e-4) q.dip = q.v = 0;
        if (V.calm || !q.r || !inSight(q.r, q.r.top + S.oy + q.r.height / 2)) return; const r = tilt(q, i, clk, gust); if (Math.abs(r - q.turn) >= 0.0004) { q.turn = r; q.el.style.rotate = r.toFixed(4) + 'rad'; }   /* a third of a pixel at the far end of a row: the words are set again each time */
      });
    },
    mark() { let s = fold * 9 + stands * 7 + mist * 5 + (thread ? 1e4 : 0) + rows.length + posts.length * 100; for (const q of rows) s += q.dip; const a = page.at.act, r = rows[0] && rows[0].r; return s.toFixed(3) + (r ? r.top.toFixed(1) : '') + (a ? a.top.toFixed(1) : '') + (thread && thread.r ? thread.r.top.toFixed(1) : ''); },
    draw(S, k, clk) {
      if (k < 0.02) return; const n = S.night, g = env.weather.now, u = m.PR / 0.62;
      /* the grass round it: towers, too near and too far to be seen for what they are. Whoever gets up from the wall turns past them: then one is seen only as far as all of it,
         from its foot to its tip, is in front of the lens, or it would stand there at once when the last of it comes round. At rest all of it is as deep in the picture as q.z */
      for (const [z0, z1, bl] of [[0.8, 9, 6.5], [0.3, 0.8, 9.5], [0.05, 0.3, 13]]) m.stand((z0 + Math.min(z1, 1.4)) / 2, (p) => { for (const q of towers) { if (q.z < z0 || q.z >= z1) continue; const a = (Math.sin(clk * 0.7 + q.ph) * 0.012 + g * 0.06) * q.z; if (!m.project(q.F.x, q.F.y, q.F.z)) continue; const x0 = m.P.x, y0 = m.P.y, s = m.P.s, d0 = m.P.z; if (!m.project(q.M.x + a * 0.4, q.M.y, q.M.z)) continue; const x1 = m.P.x, y1 = m.P.y, d1 = m.P.z; if (!m.project(q.T.x + a, q.T.y, q.T.z)) continue; const al = k * smooth(0.03, 0.8 * q.z, Math.min(d0, d1, m.P.z)); if (al < 0.004) continue; const f = q.z > 0.8 ? 0.45 : q.z > 0.3 ? 0.18 : 0; p.ribbon(x0, y0, x1, y1, m.P.x, m.P.y, q.w * s, 1, two(two([24, 62, 22], [92, 140, 50], q.c), m.pal.haze, f), two(two([110, 160, 54], [206, 226, 120], q.c), m.pal.haze, f), 0.96 * al, 0.55, q.side, 0, 0.42); } }, { blur: bl * u, last: z0 < 0.1 });
      /* light that has come through somewhere, out of focus */
      m.stand(0.5, (p) => { for (let i = 0; i < (ph ? 16 : 30); i++) { const x = hash(i, 31) * m.W, y = (0.02 + 0.8 * hash(i, 32)) * m.H + Math.sin(clk * 0.2 + i) * 5, r = (7 + 20 * hash(i, 33)) * u, a = (0.10 + 0.12 * hash(i, 34)) * (0.7 + 0.3 * Math.sin(clk * (0.4 + 0.5 * hash(i, 35)) + i)) * k; p.disc(x, y, r, 244, 250, 200, a * mix(1, 0.5, n), a * mix(1, 0.6, n), 0.8); } }, { blur: 1.2 });
      /* the plant is as old as the page: it comes up when there is something to stand on it, wherever one is on the way by then */
      if (thread) face(S, k * stands, clk, n); else board(S, k * stands, clk, g, n);
      /* a picture that has been opened: one drop as large as the page allows, and all the rest goes dark behind it */
      const v = opened(); if (v) {
        const K = m.PR, b = v.box, X = b.x + b.w / 2, Y = b.y + b.h / 2, A = Math.min(b.w * 0.60 + 14, S.w * (ph ? 0.485 : 0.49)), B = Math.min(b.h * 0.60 + 14, S.vh * 0.47), e = smooth(0, 1, v.k), s = 0.2 + 0.8 * e, c = two([5, 24, 11], [1, 9, 14], n), rib = thread && thread.r ? face0().x : X;
        m.stand(0.05, (p) => { p.disc(S.w / 2 * K, (S.oy + S.vh / 2) * K, Math.hypot(S.w, S.h) * K, c[0], c[1], c[2], 0.70 * e, 0.64 * e, 0.4); p.own({ kind: 'print', shape: 3, x: X * K, y: Y * K, a: A * s * K, b: B * s * K, axis: 10 - clamp((rib - X) / A, -1.2, 1.2), pin: [X * K, Y * K, 0], tex: m.G.picture(v, 5, { mono: true }), fit: [-b.w / 2 * s * K, -b.h / 2 * s * K, b.w * s * K, b.h * s * K], k: e, gain: v.gain * 1.1, ceil: Math.min(1, v.ceiling + 0.15), seed: 1 + v.key % 9, tone: tones(DROP, n), vein: two([230, 246, 190], [150, 196, 196], n), side: [0, 0, 0], alpha: e }); }, { blur: 0, last: true });
      }
    },
    /* what walks: the one that reads along, or somebody else on the stem. An opened picture covers it */
    fly(p, S, k, clk) {
      const v = opened(), K = m.PR, n = S.night, a = k * stands * (1 - (v ? smooth(0, 1, v.k) : 0)); if (a < 0.02) return;
      if (thread) { if (!thread.r) return; const { x, top } = face0(), X = x - (5 * Math.sin(bug.y / 210 + 1) + 2 * Math.sin(bug.y / 71)) + Math.sin(bug.walk * 0.4) * 1.2, Y = bug.y + top, r = Math.atan2(bug.dir, 0.18 + 0.3 * (1 - Math.abs(bug.dir)) + Math.sin(bug.walk * 0.4) * 0.12); if (Y > -80 && Y < S.h + 80) m.soft('D', 0, () => beetle(m, p, X * K, Y * K, Math.cos(r), Math.sin(r), (ph ? 40 : 66) * K, Math.max(0, posts.length - 1), a, { lit: mix(1.1, 1.35, n), warm: 0.5 })); return; }
      const A = plant(), t = ((clk + 12) % 31) / 31; if (!A || t >= 0.6 || V.calm) return; const y = mix(A.foot, A.top - 30, t * 1.7), y1 = y - 4; m.soft('D', 0, () => ant(p, (stem(A.x, y) - 3) * K, y * K, stem(A.x, y1) - stem(A.x, y), -4, 8.5 * K, clk * 2.2, two([44, 24, 16], [120, 150, 150], n), 0.95 * a));
    },
    veil(S) {
      const out = [], n = S.night, h = page.at.word || wider(page.at.name, -6), big = opened(); for (const q of big ? [] : thread ? [h] : [h, page.at.lede, page.at.tools]) if (q) out.push(Object.assign({}, q, { width: Math.min(q.width, 330), k: (thread ? 0.6 : 0.72) * mist, o: { wash: mix(thread ? 0.5 : 0.62, 0.42, n), r: (thread ? 62 : 110) * m.PR } }));
      { const q = thread || big ? null : page.at.end; if (q && q.height > 6) out.push(Object.assign({}, q, { width: Math.min(q.width, 140), k: 0.7 * mist, o: { wash: mix(0.6, 0.42, n), r: 54 * m.PR } })); }
      return out.concat(atCorners(() => ({ k: S.phone ? 0.95 : 0.72, o: { dark: true, wash: S.phone ? 0.78 : 0.42, r: 84 * m.PR } })));   /* on a phone the leaves go on behind the marks */
    },
    end() { for (const e of V.find('.threads a.row')) e.style.rotate = ''; for (const [, q] of stills) if (q.t) m.gl.deleteTexture(q.t); stills.clear(); },
  };
};
