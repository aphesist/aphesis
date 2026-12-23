/* orbit: an instrument engraved on glass and held up in front of the world. It measures something and never says what.
   a-sky the almanac, b-pictures the pictures, c-ground what is printed, d-lines the script and the instrument of the home,
   e-line the one line that pictures are made of, f-rooms the instrument of each screen; here they are put together. */
function world(V, box) {
  const calm = V.calm || V.hold, FPS = +V.q.get('fps') || 12, SCALE = +V.q.get('scale') || 1;
  const cg = document.createElement('canvas'); cg.className = 'o-ground'; box.appendChild(cg);
  const found = Ground(cg), g = found || Bare(cg), L = Lines(box), due = U.held(FPS); let gone = false, want = true;
  bare = !found; wound = Wound(g); g.came = () => { want = true; };
  const secs = (now, fps) => (calm ? 0 : Math.floor(now / 1000 * fps) / fps);

  /* ---------- where things lie ---------- */
  let home = null, plans = {}, fields = {}, starAt = '';
  const landAt = (x, y, R) => landRect(S, x, y, 1.03 * Math.max(x / CRATER[0], (S.w - x) / (1 - CRATER[0]), (S.h - y) / ((1 - CRATER[1]) * LAND), y / (CRATER[1] * LAND), R * 6.7));
  const measure = () => { const r = ring(S); home = landAt(r.cx, r.cy + r.R * 0.17, r.R); plans = {}; fields = {}; starAt = ''; limb(slim(S)); };
  /* on a narrow page the talk fades along the edge of the glass it is seen through, and a post before it comes to the land */
  const limb = (on) => { const s = document.documentElement.style, P = on && ROOMS.forum.plan(S), Q = on && ROOMS.archive.plan(S); [['--o-r', P && P.R], ['--o-lo', P && P.yb - P.R - S.oy], ['--o-hi', P && P.yt + P.R - S.oy], ['--o-a', Q && Q.from - S.oy], ['--o-b', Q && S.oy + S.vh - Q.to]].forEach(([n, v]) => { if (on) s.setProperty(n, v.toFixed(1) + 'px'); else s.removeProperty(n); }); };
  const plan = (name) => plans[name] || (plans[name] = ROOMS[name].plan(S));

  /* ---------- the shadow of the earth: where its edge is ---------- */
  const shadow = () => {
    if (bare || calm) return [S.dark ? 1 : 0, 0, 0, 0, 1];
    if (S.night <= 0.0005) return [0, 0, 0, 0, 1]; if (S.night >= 0.9995) return [1, 0, 0, 0, 1];
    const dg = Math.hypot(S.w, S.h), r = dg * 1.05, far = r + dg * 0.5 + 90, k = S.dark ? S.night - 1 : 1 - S.night; return [2, S.w / 2 + 0.94 * k * far, S.h / 2 + 0.34 * k * far, r, 74];
  };

  /* ---------- the stars ---------- */

  /* over the volcano, as they stand there at the hour of whoever looks */
  let milky = null;
  function stars(d, land) {
    const key = Math.floor(d * 720) + '|' + land.map(Math.round) + g.W; if (starAt === key) return; starAt = key; const D = g.D, chart = U.canvas(S.w * D, S.h * D), x = U.ctx(chart, { alpha: false }); x.fillStyle = '#000'; x.fillRect(0, 0, chart.width, chart.height); x.setTransform(D, 0, 0, D, 0, 0); x.fillStyle = x.strokeStyle = '#fff';
    const h = SKY.lst(d), F = Math.max(S.w * 0.5, S.h * 0.62), cx = land[0] + CRATER[0] * land[2], y0 = land[1] + 0.692 * land[3] - 0.689 * F, s38 = Math.sin(38 * SKY.G), c38 = Math.cos(38 * SKY.G);
    const place = (ra, dec) => { const [A0, Z0] = SKY.over(ra, dec, h, -0.68), a = A0 * SKY.G, z = (Z0 - 180) * SKY.G, k = 1 + s38 * Math.sin(a) + c38 * Math.cos(a) * Math.cos(z); if (k < 0.45 || A0 < -14) return null; return [cx - 2 / k * Math.cos(a) * Math.sin(z) * F, y0 - 2 / k * (c38 * Math.sin(a) - s38 * Math.cos(a) * Math.cos(z)) * F]; };
    if (!milky) { const r = A.rng(3), G = SKY.G, sd = Math.sin(27.13 * G), cd = Math.cos(27.13 * G); milky = []; for (let i = 0; i < 9000; i++) { const l = r() * TAU, n = U.noise(l * 6, 3) * 0.7 + U.noise(l * 17, 9) * 0.5, b = (r() + r() + r() - 1.5) * 0.34 + (n - 0.6) * 0.10; if (r() > 0.25 + n * 0.8 + 0.35 * Math.max(0, Math.cos(l)) || (Math.abs(b - 0.02) < 0.05 && U.noise(l * 11, b * 40) > 0.5)) continue; const y0 = 122.93 * G - l, y = Math.asin(Math.sin(b) * sd + Math.cos(b) * cd * Math.cos(y0)); milky.push([SKY.mod(192.86 + Math.atan2(Math.cos(b) * Math.sin(y0), Math.sin(b) * cd - Math.cos(b) * sd * Math.cos(y0)) / G, 360), y / G, 0.10 + 0.30 * r() * r()]); } }
    milky.forEach(([ra, dec, k]) => { const p = place(ra, dec); if (p && p[0] > 0 && p[1] > 0 && p[0] < S.w && p[1] < S.h) { x.globalAlpha = k; x.fillRect(p[0], p[1], 1.1, 1.1); } }); x.globalAlpha = 1;
    figure(x, place, 700); SKY.stars().forEach(([ra, dec, m]) => { const p = place(ra, dec); if (p && p[0] > -9 && p[1] > -9 && p[0] < S.w + 9 && p[1] < S.h + 9) starDot(x, p[0], p[1], m, 1); }); g.plate('ST', chart);
  }
  /* round the pole, for the inside of the sky: a square two turns of the ring wide */
  const polar = (ra, dec) => { const r = (90 - dec) / 90, a = ra * SKY.G; return r > 1.96 ? null : [r * Math.cos(a), -r * Math.sin(a)]; }; let pole = 0;
  function around() { const R = plan('wall').R, n = Math.min(3400, Math.round(R * 4 * g.D)); if (pole === n) return; pole = n; const c = U.canvas(n, n), x = U.ctx(c, { alpha: false }), k = n / (R * 4); x.fillStyle = '#000'; x.fillRect(0, 0, n, n); x.setTransform(k, 0, 0, k, n / 2, n / 2); x.fillStyle = x.strokeStyle = '#fff'; const place = (ra, dec) => { const p = polar(ra, dec); return p && [p[0] * R, p[1] * R]; }; figure(x, place, 420); SKY.stars().forEach(([ra, dec, m]) => { const p = place(ra, dec); if (p) starDot(x, p[0], p[1], m, 1.1); }); x.globalAlpha = 0.3; x.lineWidth = 0.8; x.beginPath(); [0.26, 1, 1.26].forEach((r) => { x.moveTo(r * R, 0); x.arc(0, 0, r * R, 0, TAU); }); for (let i = 0; i < 24; i++) { const a = i / 24 * TAU; x.moveTo(Math.cos(a) * R * 0.26, Math.sin(a) * R * 0.26); x.lineTo(Math.cos(a) * R, Math.sin(a) * R); } x.stroke(); g.plate('SP', c); }

  /* ---------- the run of round things ---------- */
  const run = { list: [], until: 0, wait: 0, name: '', big: [] }, broad = (n) => (n && ROUND[n][1] ? 1 : 0);
  const play = (list, now) => { run.list = calm ? list.slice(-1) : list.slice(); run.until = now; run.wait = now + 1100; };
  /* one that has not come yet is waited for a moment, and then passed over; the last is waited for as long as it takes. And however quickly doors are
     changed, the whole field changes its light no more than five times in a second, out and back counted as two */
  function turn(now, level) {
    if (!run.list.length || now < run.until - (level > 0.25 ? 30 : 0)) return false;
    const there = (q) => !q[0] || g.hasRound(q[0]); while (run.list.length > 1 && !there(run.list[0]) && now > run.wait) run.list.shift(); if (!there(run.list[0])) return false;
    const next = run.list[0]; if (run.name === next[0]) { run.list.shift(); run.until = now + next[1]; return false; }
    if (broad(next[0]) !== broad(run.name)) { run.big = run.big.filter((t) => now - t < 1050); if (run.big.length > 4) return false; run.big.push(now); }
    run.list.shift(); run.until = now + next[1]; run.name = next[0]; return true;
  }

  /* ---------- the lines' colours ---------- */
  const foot = () => (S.vh <= 520 && !S.tall ? 0.8 : 0), field = () => { if ((run.name && ROUND[run.name][1]) || !g.has('home')) return [LINE.ink, LINE.pale]; return fields.home || (fields.home = landField(g.map('home').im, home, S.w, S.h, INK.land, foot())); };

  const tint = (a) => {
    const e = a.querySelector('.tx'); if (!e) return; const r = e.getBoundingClientRect(), [c0, c1] = field(), night = S.night > 0.5, f = night ? c1 : c0; let c = f;
    if (!Array.isArray(f)) { const y = U.ctx(f), n = [0, 0]; for (let i = 0; i < 8; i++) { const p = y.getImageData(Math.max(0, Math.min(f.width - 1, Math.round((r.left + r.width * (i + 0.5) / 8) / 6))), Math.max(0, Math.min(f.height - 1, Math.round((r.top + r.height * 0.4 + S.oy) / 6))), 1, 1).data; n[p[0] > 128 ? 1 : 0]++; } c = n[1] > n[0] ? (night ? LINE.pale : LINE.cream) : (night ? LINE.deep : LINE.ink); }
    a.style.setProperty('--at', rgb(c));
  };

  /* ---------- what moves in the rooms ---------- */
  const mv = (v, ms) => U.mover(v, ms), M = { door: mv(0, 420), here: mv(0, 1500), read: mv(0, 520), tone: mv(0, 160), wrote: mv(0, 240), page: mv(0, 1300) };
  const IRIS = ['eye2', 'urchin', 'moon', 'snow', 'ammonite', 'splash', 'diatom', 'pine', 'globe', 'owl', 'hurricane', 'glass', 'crater', 'saxifrage'];
  const m = { door: 0, here: 0, light: 0, lit: false, shut: false, gaps: [], fall: 0, falling: false, f0: '', f1: '', f2: '', read: 0, sand: 0, layers: [], view: [0, 1], wheel: 0, figure: null, wrote: 0, tone: 0, spin: 0, turn: 0, leaf: 0, leaves: 6 };
  const FALL = ['eye2', 'pine', 'crater', 'eye4', 'pelagia', 'urchin', 'hurricane', '']; let fallAt = 0, step = '', looked = 0, leafFrom = 0, leafAt = -1e9, lastScroll = 0, holdFwd = null, arcs = '';
  const coins = Coins(), lit = (on, shut = false) => { const e = document.documentElement; if (on !== m.lit) { m.lit = on; if (on) e.dataset.o = 'light'; else delete e.dataset.o; } if (shut !== m.shut) { m.shut = shut; if (shut) e.dataset.shut = ''; else delete e.dataset.shut; } };
  const roman = (s) => { const v = { i: 1, v: 5, x: 10, l: 50, c: 100 }; let n = 0; [...s].forEach((c, i) => { const a = v[c] || 0; n += a < (v[s[i + 1]] || 0) ? -a : a; }); return n; };
  const LIVE = {
    descent(now, dt) {
      const st = document.documentElement.dataset.step || 'door', atDoor = st === 'door' || st === 'returning' || st === 'away', b = one('#door');
      if (st !== step) { if (st === 'opening' && !calm) { m.falling = true; fallAt = now; m.held = m.door > 0.3 ? Math.atan2(S.ptr.sy - plan('descent').y, S.ptr.sx - plan('descent').x) : -0.9; FALL.forEach((n) => n && g.round(n)); } step = st; if (atDoor) m.held = undefined; }
      m.door = M.door.at(atDoor && b && (b.matches(':hover') || b.matches(':focus-visible')) ? 1 : 0, dt); m.here = M.here.at(atDoor || (st === 'opening' && !calm) ? 1 : 0, dt, atDoor ? 1500 : 900);
      if (m.falling) { const k = (now - fallAt) / 2500, L1 = Math.log(3.6), n = FALL.length - 1, z = U.MJ(U.clamp(k)) * (n * L1 + 3.1), i = Math.max(0, Math.floor((z - 2.9) / L1) + 1); if (k >= 1) m.falling = false; else { m.fall = z - i * L1; m.f0 = FALL[i] || ''; m.f1 = FALL[i + 1] || ''; m.f2 = FALL[i + 2] || ''; } }
      /* the light is there when the disc is not; the signs on the sheet turn to ink when it has reached them */
      const P = plan('descent'); m.light = m.falling ? 0 : 1 - m.here; const last = S.chamber === 'ending' && V.pictures.find((q) => q.kind === 'chamber'); lit(!S.dark && (m.falling ? !m.f0 && P.R * Math.exp(m.fall) > Math.hypot(S.w, S.h) * 0.42 : m.light > 0.5), !S.dark && !!last && last.gain > 0.6);
    },
    archive(now, dt) {
      const d = Math.abs(S.scroll - lastScroll); lastScroll = S.scroll; m.sand = calm ? 0 : Math.max(0, Math.min(1, m.sand + (d > 0.5 ? dt * 6 : -dt * 1.4))); m.read = M.read.at(S.scrollK, dt);
      if (now - looked > 400 || d > 0.5) { looked = now; const e = one('#scroller'); if (e) { const H = Math.max(1, e.scrollHeight), top = e.getBoundingClientRect().top - e.scrollTop; m.view = [e.scrollTop / H, Math.min(1, (e.scrollTop + e.clientHeight) / H)]; const l = [...e.querySelectorAll('.entry, .post:not([hidden]) .prose > *')].filter((q) => q.offsetParent).slice(0, 60).map((q) => { const r = q.getBoundingClientRect(); return [(r.top - top) / H, (r.bottom - top) / H]; }); m.layers = l.length ? [[0, l[0][0]]].concat(l.map((q, i) => [q[0], i + 1 < l.length ? l[i + 1][0] : q[1]]), [[l[l.length - 1][1], 1]]) : [[0, 1]]; } }
    },
    wall(now, dt) {
      m.wheel = ((SKY.lst(SKY.day()) / 360 * TAU) + (calm ? 0 : Math.floor(now / 1000 * 6) / 6 * 0.0035)) % TAU; const i = one('#line'); m.wrote = M.wrote.at(i ? Math.min(1, i.value.length / (i.maxLength > 0 ? i.maxLength : 140)) : 0, dt);
      const f = one('.line.fwd'); if (f !== holdFwd) { holdFwd = f; if (f) m.figure = Object.assign(constellation(f), { k: calm ? 1 : 0 }); else if (m.figure) m.figure.off = true; } if (m.figure) { m.figure.k += (m.figure.off ? -3.2 : 1.5) * dt; if (m.figure.k > 1) m.figure.k = 1; if (m.figure.k <= 0 && m.figure.off) m.figure = null; }
    },
    /* two circles for each thread, the nearer the more it has been answered; and an arc from every answer to what it answers */
    forum(now, dt) {
      /* a picture is opened: the glass bends in the first half of its coming, and is flat again only when it has gone */
      const v = V.pictures.find((p) => p.kind === 'viewer'); if (v && v.img) m.aspect = (v.img.naturalWidth || v.img.width) / (v.img.naturalHeight || v.img.height); m.open = !v ? 0 : calm ? 1 : U.smooth(0, v.going < 0 ? 0.85 : 0.6, v.k);
      if (now - looked < 300) return; looked = now;
      V.find('.threads a.row').forEach((r) => { if (r.dataset.near) return; const n = parseInt((r.querySelector('.meta') || r).textContent.replace(/^\D+/, ''), 10) || 0; r.dataset.near = n; r.style.setProperty('--near', (4 + 37 / (1 + n * 0.24)).toFixed(1) + 'px'); });
      const l = one('.posts'), all = l ? V.find('.posts .post') : [], sig = l ? all.length + '|' + l.offsetHeight + '|' + l.offsetWidth : ''; if (sig === arcs && (!l || l.querySelector('.o-arcs') || m.noArcs)) return; arcs = sig; V.find('.o-arcs').forEach((e) => e.remove()); if (!l || S.tall) return;
      const down = (e) => { let y = e.offsetHeight / 2; for (; e && e !== l; e = e.offsetParent) y += e.offsetTop; return y; }, num = (p) => (p.querySelector('.num') || p).textContent.replace(/\D+/g, ''), at = {}; all.forEach((p) => { at[num(p)] = down(p.querySelector('.sigil, .owner-eye') || p.querySelector('.pm') || p); }); let d = '', e = '';
      all.forEach((p) => { const n = num(p), b = at[n]; new Set([...p.querySelectorAll('a.ref')].map((q) => (q.dataset.ref || q.textContent).replace(/\D+/g, ''))).forEach((k) => { const a = at[k]; if (a === undefined || b === undefined || a === b) return; const h = b - a, w = Math.min(64, 14 + Math.sqrt(Math.abs(h)) * 2.3), pts = []; for (let i = 0; i <= 26; i++) { const t = i / 26, v = 1 - t; pts.push([-9 - 4 * v * t * w, a + h * t]); } d += burin(pts, 2.6, +n * 7 + +k, 0.3, 0); [a, b].forEach((q) => { e += 'M-11.2 ' + N1(q) + 'a2.2 2.2 0 1 0 4.4 0a2.2 2.2 0 1 0-4.4 0'; }); }); });
      m.noArcs = !d; if (d) { const s = document.createElementNS('http://www.w3.org/2000/svg', 'svg'); s.setAttribute('class', 'o-arcs'); s.setAttribute('aria-hidden', 'true'); s.innerHTML = '<path d="' + d + '"/><path d="' + e + '"/>'; l.appendChild(s); }
    },
    /* what looks out of the eye is another thing each time it has been shut, and with every sign that is written */
    gate(now, dt) {
      const e = one('#eye'), b = (e && e.dataset.blink) || 'drawing'; if (m.typed === undefined || step !== 'gate') { step = 'gate'; m.seen = 0; m.turns = 0; m.typed = 0; m.page = 0; m.blink = ''; m.iris = ''; IRIS.slice(0, 3).forEach(g.round); }
      m.seen += dt; if (now - looked > 120) { looked = now; const p = plans.gate, q = ROOMS.gate.plan(S); if (!p || Math.abs(p.y - q.y) > 0.5 || p.w !== q.w || p.ok !== q.ok || p.land[1] !== q.land[1]) { plans.gate = q; delete fields.gate; } const w = one('#gate .mirror'), n = V.find('#gate .marks > *').length + (w ? w.textContent.length : 0); if (n !== m.typed) { m.typed = n; m.turns++; } }
      if (b === 'closed' && m.blink !== 'closed') m.turns++; m.blink = b; m.gaze = e && e.dataset.gaze;
      const i = m.turns % IRIS.length; [i, (i + 1) % IRIS.length, (i + 2) % IRIS.length].forEach((j) => g.round(IRIS[j])); if (g.hasRound(IRIS[i])) m.iris = IRIS[i];
      const dk = one('#desk'); m.page = M.page.at(dk && dk.getBoundingClientRect().width > 20 ? 1 : 0, dt); lit(!S.dark && m.page > 0.5);
    },
    music(now, dt) { let l = 0; try { const p = window.AphesisMusic && window.AphesisMusic.player, s = A.Sound && A.Sound.level(); l = s ? Math.min(1, (s.rms || 0) * 3.4 + (s.peak || 0) * 0.35) : 0; m.playing = !!(p && p.playing); } catch (_) { /* silent */ } m.tone = calm ? 0 : M.tone.at(+l.toFixed(2), dt); if (!calm) m.spin = (m.spin + dt * (m.playing ? 0.42 : 0.0)) % (TAU * 100); if (now - looked > 160) { looked = now; delete plans.music; m.gaps = gaps(plan('music').hz, 9); } },
    book(now, dt) {
      if (now - looked > 160) { looked = now; const no = one('#closed'), empty = !!no && !no.hidden; if (empty !== m.empty) { m.empty = empty; lineSig = ''; want = true; } const e = one('#folio'), t = e && e.textContent.split('·').map((s) => roman(s.trim())); if (t && t.length > 1 && t[0] > 0 && t[1] > 0) { m.leaves = t[1]; if (t[0] - 1 !== m.leaf) { m.leaf = t[0] - 1; leafFrom = m.turn; leafAt = now; } } }
      /* the discs turn to the next leaf in steps, as a wheel with teeth does */
      const to = m.leaf * TAU / 6, k = calm ? 1 : U.clamp((now - leafAt) / 1700); m.turn = leafFrom + (to - leafFrom) * U.MJ(Math.round(k * 17) / 17);
    },
  };
  /* the stars nearest to a line of words, in one figure with it */
  function constellation(el) {
    const P = plan('wall'), r = el.querySelector('.line-text').getBoundingClientRect(), b = { l: r.left - 12, r: r.right + 12, t: r.top + S.oy - 8, b: r.bottom + S.oy + 8 }, cx = (b.l + b.r) / 2, cy = (b.t + b.b) / 2, c = Math.cos(m.wheel), s = Math.sin(m.wheel), near = [];
    SKY.stars().forEach(([ra, dec, mag]) => { const p = polar(ra, dec); if (!p || mag > 4.4) return; const X = P.x + (p[0] * c - p[1] * s) * P.R, Y = P.y + (p[0] * s + p[1] * c) * P.R; if (X < 60 || Y < S.oy + 24 || X > S.w - 60 || Y > P.hz - 24 || (X > b.l - 14 && X < b.r + 14 && Y > b.t - 12 && Y < b.b + 12)) return; const d = Math.hypot(Math.max(0, Math.abs(X - cx) - (b.r - b.l) / 2), (Y - cy) * 1.1); if (d < 330) near.push([X, Y, 3 + Math.max(0, 5 - mag) * 1.25, d + mag * 26]); });
    near.sort((a, q) => a[3] - q[3]); const pick = []; near.forEach((p) => { if (pick.length < 8 && pick.every((q) => Math.hypot(q[0] - p[0], q[1] - p[1]) > 46)) pick.push(p); });
    /* round the words by the angle, from one end of the line to the other */
    const ang = (p) => SKY.mod(Math.atan2(p[1] - cy, p[0] - cx) - Math.PI, TAU); pick.sort((a, q) => ang(a) - ang(q)); const up = pick.filter((p) => p[1] < cy), down = pick.filter((p) => p[1] >= cy).reverse(), side = up.length >= down.length ? up : down, rest = side === up ? down : up;
    return { pts: [...rest.slice(0, 2).reverse().map((p) => p.slice(0, 3)), [b.l, cy, 3.2], ...side.map((p) => p.slice(0, 3)), [b.r, cy, 3.2]].filter((p, i, a) => i === 0 || Math.hypot(p[0] - a[i - 1][0], p[1] - a[i - 1][1]) > 12) };
  }

  /* ---------- one drawing ---------- */
  let phi = '', mark = '', markAt = -1e9, was = false, openAt = 0, focus = -1, minute = -1, minuteAt = -1e9, reach = 0, seen = '', born = 0, inner = '', frozen = false, ang = 0, dist = 0, par = [0, 0], glSig = '', lineSig = '', boxes = ''; const iris = U.mover(0, 1500);
  const held = {}, dye = (k, v) => { if ((held[k] || '') === v) return; held[k] = v; const s = document.documentElement.style; if (v) s.setProperty(k, v); else s.removeProperty(k); };
  const words = (list) => list.map((q) => [Math.round(q.left + q.width / 2), Math.round(q.top + q.height / 2), Math.round(q.width / 2 + 4), Math.round(q.height / 2 + 2)]);
  const compose = (mode, S, now) => { if (bare) return; const rr = ring(S), pics = V.pictures.filter((p) => inner && ROOMS[inner].pic && p.k > 0); g.show(mode, [rr.cx, rr.cy, rad0]); pics.forEach((p) => { const o = Object.assign({ nf: shadow(), going: p.going }, ROOMS[inner].pic(p, plan(inner), S, m)); if (calm) { const f = (c) => [c[0], c[1], c[2], (c[3] === undefined ? 1 : c[3]) * o.k]; Object.assign(o, { day: f(o.day), night: f(o.night), going: 0, k: 1 }); } wound.draw(p, o, secs(now, 6)); }); wound.tidy(); };
  let rad0 = 0, mode0 = 0;
  function frame(S, dt, now) {
    /* whoever has asked for less motion: nothing is on its way, it is there */
    if (gone) return; if (calm) dt = 9; if (!born) { born = now; if (!S.route && !calm) play(OPENING.concat([['', 0]]), now + 60); }
    let level = 0; try { const l = A.Sound.level(); level = l ? l.peak || 0 : 0; } catch (_) { /* silent */ }
    /* which room, and how far the instrument's circle has opened on it */
    const name = S.sec && ROOMS[S.sec] ? S.sec : ''; if (name !== inner) { if (inner && name && iris.v > 0.5) { g.swap(); frozen = true; iris.set(0); } inner = name; if (name) g.need(ROOMS[name].place); step = ''; arcs = ''; lit(false); m.light = 0; m.falling = false; m.gaps = []; m.here = 0; M.here.set(0); looked = 0; leafAt = -1e9; holdFwd = null; m.figure = null; want = true; glSig = ''; }
    const room = inner && ROOMS[inner], placed = room && g.placed(room.place), rr = ring(S), far = Math.hypot(S.w, S.h) * 0.62;
    /* gone through a door: whoever has stood before it has seen its round things, and it opens at once; to anyone else they are shown first */
    if (S.route && !seen) { const set = SETS[S.route] || SETS.book, had = set.includes(run.name); set.forEach(g.round); openAt = calm || had ? 0 : now + 330; if (!calm) play(had ? [['', 0]] : (placed ? set.map((n) => [n, 82]) : [...set, ...[...set].reverse(), ...set].map((n, i) => [n, [150, 120, 95, 85][i % 4]])).concat([['', 0]]), now); }
    const I = iris.at(S.route && placed && now >= openAt ? 1 : 0, dt, S.route ? (openAt ? 1450 : 1700) : 1500), rad = rr.R * Math.pow(far / rr.R, I); if (I >= 1) frozen = false;
    /* what stands in the corners keeps its colour until the edge of the next place has come to it, on the way in and on the way out */
    const there = rad >= Math.hypot(S.w / 2 - 130, S.vh / 2 - 45);
    dye('--mark', !name ? '' : S.route ? (I < 1 && !there ? mark : '') : there ? mark : rgb(S.dark ? LINE.pale : bare ? LINE.ink : LINE.cream));
    if (!held['--mark'] && now - markAt > 900) { markAt = now; mark = getComputedStyle(document.documentElement).getPropertyValue('--mark').trim(); }
    /* and the letter, wherever it is on its way, is light over what is dark and dark over what is light */
    const off = (!!name && I < 1) || (S.u > 0.001 && S.u < 0.999), sx = S.seal.x + S.seal.s / 2, sy = S.seal.y + S.seal.s / 2, deep = () => !!(room && room.deep && room.deep(plan(inner), sx, sy, S, m)); if (!name) was = false; else if (!off) was = deep();
    dye('--seal', off && !bare && !S.dark && S.night <= 0.0005 ? rgb((name && Math.hypot(sx - rr.cx, sy - rr.cy) < rad ? deep() : frozen && was) ? LINE.cream : LINE.ink) : '');
    /* a door is reached for, let go, or gone through */
    const f = S.focusK > 0 && S.focus >= 0 && S.doors[S.focus].on && !S.route ? S.focus : -1;
    if (!S.route && f !== focus) { if (f >= 0) { const set = SETS[S.doors[f].id] || [], to = { book: 'folio', descent: 'eclipse', archive: 'canyon', wall: 'sky', forum: 'men', music: 'sea' }[S.doors[f].id]; set.forEach(g.round); if (to) g.need(to); play(set.map((n, i) => [n, [120, 120, 150, 1e9][i]]), now); } else if (run.name && !seen) play([[(SETS[S.doors[focus].id] || [])[1], 100], ['', 0]], now); }
    focus = S.route ? -1 : f; seen = S.route;
    const day = SKY.day(), D = new Date(); if (D.getMinutes() !== minute) { if (minute >= 0) { minuteAt = now; if (f < 0 && !S.route && !run.name && !calm) { const k = Math.floor(day * 1440) % STRIKES.length, s = [0, 5, 11].map((i) => STRIKES[(k * 3 + i) % STRIKES.length]); s.forEach(g.round); play([[s[0], 120], [s[1], 120], [s[2], 640], ['', 0]], now); } } minute = D.getMinutes(); }
    if (inner && S.secK > 0) { LIVE[inner](now, dt); if (inner === 'forum' || inner === 'music') coins(now, S.dpr, calm); }
    const cut = turn(now, level), pics = V.pictures.filter((p) => room && room.pic && p.k > 0), bx = pics.map((p) => Math.round(p.box.x) + ',' + Math.round(p.box.y)).join(), moved = bx !== boxes; boxes = bx;
    if (!due(now) && !cut && !want && !moved && !(I > 0 && I < 1)) return; want = false;
    if (f >= 0) tint(S.doors[f].a); if (V.chooser && V.chooser.on) document.querySelectorAll('#v-hands button').forEach((a) => { if (S.route) a.style.removeProperty('--at'); else if (a.matches(':hover,:focus-visible,[aria-pressed="true"]')) tint(a); });
    const nf = shadow(), dark = nf[0] === 1 || (nf[0] === 2 && Math.hypot(rr.cx - nf[1], rr.cy - nf[2]) < nf[3]), sl = S.seal, under = nf[0] === 1 || (nf[0] === 2 && Math.hypot(sl.x + sl.s / 2 - nf[1], sl.y + sl.s / 2 - nf[2]) < nf[3]) ? 'night' : 'day';
    /* the letter changes when the edge of the shadow comes to it, not before */
    if (under !== phi) document.documentElement.dataset.phi = phi = under;
    /* the glass stands still and the land behind it does not: it answers to the pointer */
    if (!calm && !S.phone && S.ptr.seen) { const w = [(0.5 - S.ptr.sx / S.w) * 16, (0.5 - S.ptr.sy / S.h) * 9]; par = par.map((v, i) => (Math.abs(w[i] - v) > 0.4 ? Math.round(w[i] * 2) / 2 : v)); }
    /* ---- what is printed ---- */
    let dirty = false; const outer = I < 1 && !frozen, r3 = [rr.cx, rr.cy, rr.R], land = [home[0] + par[0], home[1] + par[1], home[2], home[3]], homeAt = () => { const q = run.name && ROUND[run.name], t = secs(now, 6); if (nf[0]) stars(day, home); return { night: nf, words: S.focusK > 0.02 && !S.route ? words(V.marks().filter((q2) => q2.name === 'door')) : [], ring: r3, t: q && q[1] ? 0 : t, sky: starAt, u: { LA: land, RB: [rr.cx, rr.cy, rr.R, 1], RK: roundK(run.name), PL: [land[0] + CRATER[0] * land[2], land[1] + CRATER[1] * land[3], rr.R, calm ? 0.8 : +(0.72 + 0.28 * Math.min(1, level * 1.5)).toFixed(1)], DR: calm ? 0 : +(0.011 * Math.sin(secs(now, 3) * 0.045)).toFixed(5), FT: foot() }, rounds: { B: run.name } }; };
    if (outer) dirty = g.paint(0, 'land', homeAt()) || dirty;
    if (I > 0 && room) {
      const P = plan(inner); let v;
      { if (nf[0] && (inner === 'descent' || inner === 'gate')) stars(day, P.land); if (nf[0] && inner === 'wall') around(); const cb = S.corner; v = Object.assign({ night: nf, ring: [cb.x + cb.s / 2, cb.y + cb.s / 2, cb.s * 0.60], words: words(inner === 'wall' ? V.words().concat(V.find(S.tall ? '#lines .line' : '#lines .line:not(.faint)').map((e) => { const r = e.getBoundingClientRect(); return { left: Math.round(r.left / 4) * 4, top: Math.round((r.top + S.oy) / 4) * 4, width: r.width, height: r.height }; })) : inner === 'music' ? (S.tall ? V.words().map((q) => ({ left: q.left, top: q.top, width: q.width, height: Math.min(q.height, S.oy + S.vh - 112 - q.top) })).filter((q) => q.height > 8) : V.words()) : inner === 'forum' ? V.words().filter((q) => q.k === 'note') : inner === 'gate' ? V.words().filter((q) => q.k !== 'eye') : []).concat(words(V.marks().filter((q) => q.name === 'senses' || q.name === 'passage'))), sky: nf[0] ? starAt + pole : '' }, room.u(P, S, m, secs(now, room.fps))); }
      dirty = g.paint(1, room.place, v) || dirty;
    }
    if (bare) g.sky(!dark ? '' : inner === 'wall' ? 'SP' : !inner || inner === 'descent' || inner === 'gate' ? 'ST' : '', inner && plan(inner), m.wheel || 0);
    const mode = I <= 0 || !room ? 0 : I >= 1 ? 2 : 1, sig = mode + '|' + (mode === 1 ? rad.toFixed(1) : ''); if (dirty || sig !== glSig || pics.length || moved) { rad0 = rad; mode0 = mode; if (g.ready(mode === 2 ? 1 : 0)) compose(mode, S, now); glSig = pics.length ? '' : sig; }
    /* ---- the instrument over it ---- */
    const door = f >= 0 ? S.doors[f] : null; reach += ((door ? 1 : 0) - reach) * 0.42; if (reach < 0.01) reach = 0; if (calm) reach = door ? 1 : 0; if (door) { ang = Math.atan2(door.y - rr.cy, door.x - rr.cx); dist = Math.hypot(door.y - rr.cy, door.x - rr.cx); }
    const set = calm ? 1 : U.MJ(U.clamp((now - born) / 3200)), tick = calm ? 1 : U.clamp((now - minuteAt) / 420), min = D.getMinutes() - 1 + (minuteAt < 0 ? 1 : tick < 0.35 ? tick * 3.6 : 1.26 - (tick - 0.35) * 0.4), q = { d: day, clock: D, set, minute: min, zoom: Math.pow(far * 1.5 / rr.R, I), doors: S.ring && !S.route ? 1 : 0, door: ang, dist, reach, tone: calm ? 0 : Math.min(1, level * 1.6), t: now / 1000, k: S.secK, noLeft: room && room.noLeft, noRight: room && room.noRight };
    if (mode !== 2) {
      L.clear(); const o = instrument(L, S, q), a = 1 - I; if (I <= 0) register(L, S, S.tall ? [[20, S.oy + 24], [S.w - 20, S.oy + 24]] : [[34, S.oy + 35], [S.w - 34, S.oy + 35]]); if (I <= 0 && !S.tall) L.pen(1.15, 1, (x) => { sign(x, D.getHours() * 100 + D.getMinutes(), 34, S.oy + 76, 24, 'hour'); sign(x, D.getFullYear(), S.w - 34, S.oy + 76, 24, ''); });
      if (door && reach > 0.12) { const e = door.a.querySelector('.tx'), r = e && e.getBoundingClientRect(); if (r && r.width > 4) L.wipe((x) => x.rect(r.left - 8, r.top + S.oy + 1, r.width + 16, r.height - 2)); }
      const [c0, c1] = field(); L.colour(c0, c1, nf); moons(L, S, o, dark); if (I > 0) { L.x.globalCompositeOperation = 'destination-out'; L.x.globalAlpha = 1 - a * a; L.x.fillRect(0, 0, S.w, S.h); L.x.globalAlpha = 1; L.x.globalCompositeOperation = 'source-over'; } lineSig = '';
    } else {
      const P = plan(inner), s2 = JSON.stringify([inner, S.scrollK.toFixed(4), minute, nf.map(Math.round), S.w, S.h, S.secK.toFixed(3), m.here.toFixed(2), m.lit, m.gaps.length && m.gaps[0], room.live || (m.figure && m.figure.k) || m.sand > 0 || m.here !== 1 && m.here > 0 ? now : 0, m.wrote, m.turn, m.view, (m.open || 0).toFixed(3), m.blink, m.gaze, m.turns, m.page && m.page.toFixed(3), m.blink === 'drawing' && m.seen, m.layers.length, m.playing, P.x, P.y, document.documentElement.dataset.next]);
      if (s2 !== lineSig) { lineSig = s2; L.clear(); L.sun = L.stages = null; if (room.field) { margins(L, S, q); room.lines(L, S, P, q, m); const key = inner + (P.hz || '') + m.lit + (inner === 'forum' && m.open > 0 ? 'o' : ''); if ((inner === 'forum' && m.open > 0) || (inner === 'gate' && m.blink !== m.fieldOf)) { delete fields[key]; m.fieldOf = m.blink; } const [c0, c1] = fields[key] || (fields[key] = bare && inner !== 'descent' ? [LINE.ink, LINE.pale] : room.field(S, P, g.has('home') && g.map('home').im, m)); L.colour(c0, c1, nf); if (room.after) room.after(L.x, L, dark); if (L.sun && S.secK > 0.4) { const u = L.sun; L.x.save(); if (u.clip) { L.x.beginPath(); L.x.rect(0, 0, S.w, u.clip - 0.6); L.x.clip(); } sun(L.x, u.X, u.Y, u.r, dark); L.x.restore(); } } }
    }
  }
  function resize() { const D = Math.max(1, Math.min(S.dpr, Math.floor(4 * Math.sqrt(6.2e6 / (S.w * S.h))) / 4)) * SCALE; g.resize(S.w, S.h, D); L.resize(S.w, S.h, S.dpr); measure(); pole = 0; want = true; glSig = lineSig = ''; }
  resize(); g.want('home'); if (!calm) OPENING.forEach(([n]) => g.round(n));
  if (!MOON) U.image(ROUND.moon[0]).then((im) => { const n = 220, c = U.canvas(n, n), x = U.ctx(c), k = n / (2 * CUT[0].r * im.width); x.drawImage(im, n / 2 - im.width * k / 2, n / 2 - im.height * k / 2, im.width * k, im.height * k); const d = x.getImageData(0, 0, n, n); for (let i = 0; i < d.data.length; i += 4) { const v = U.clamp((d.data[i] / 255 - 0.34) / 0.36); for (let j = 0; j < 3; j++) d.data[i + j] = 255 * (1 - (1 - v) * [0.62, 0.55, 0.46][j]); } x.putImageData(d, 0, 0); MOON = c; want = true; }).catch(() => {});
  /* the other places come while nothing else is asked for */
  const later = setTimeout(async () => { const c = navigator.connection; if (V.hold || (c && c.saveData)) return; for (const p of ['eclipse', 'canyon', 'sky', 'men', 'sea', 'folio']) { if (gone) return; await g.need(p); await new Promise((r) => setTimeout(r, 400)); } }, 6000);
  return {
    frame, resize,
    eye() { want = true; },
    still(x, w, h) { compose(mode0, S, S.now); x.drawImage(cg, 0, 0, w, h); x.drawImage(L.c, 0, 0, w, h); },
    destroy() { gone = true; clearTimeout(later); lit(false); limb(false); dye('--mark', ''); dye('--seal', ''); delete document.documentElement.dataset.phi; shadeOn(false); comeOut(S, null); S.doors.map((d) => d.a).concat([...document.querySelectorAll('#v-hands button')]).forEach((a) => a.style.removeProperty('--at')); V.find('.o-arcs,.o-coin').forEach((e) => e.remove()); V.find('.o-has').forEach((e) => e.classList.remove('o-has')); V.find('.threads a.row').forEach((r) => { delete r.dataset.near; r.style.removeProperty('--near'); }); g.end(); L.c.width = L.c.height = 1; },
  };
}

/* what is typed in the corner here: people who looked up, and what they made of it */
const WORDS = [
  { o: 'οὐκέτ᾽ ἐπιψαύω γαίης ποσίν', l: 'grc', t: 'my feet no longer touch the earth', a: 'ptolemy, greek anthology ix, 577' },
  { o: 'Ἥλιος γὰρ οὐχ ὑπερβήσεται μέτρα', l: 'grc', t: 'the sun will not overstep its measures', a: 'heraclitus, fragment 94' },
  { o: 'Pater eius est sol, mater eius est luna.', l: 'la', t: 'its father is the sun, its mother the moon', a: 'emerald tablet' },
  { o: 'Mensus eram coelos, nunc terrae metior umbras.', l: 'la', t: 'i measured the heavens, now i measure the shadows of the earth', a: 'kepler, for his own grave' },
  { o: 'l\'amor che move il sole e l\'altre stelle', l: 'it', t: 'the love that moves the sun and the other stars', a: 'dante, paradiso xxxiii' },
  { o: 'Numquid coniungere valebis micantes stellas Pleiadas?', l: 'la', t: 'can you bind together the shining stars of the pleiades?', a: 'job 38, 31' },
  { o: 'Videmus nunc per speculum in aenigmate.', l: 'la', t: 'now we see through a glass, darkly', a: 'first letter to the corinthians 13, 12' },
];
V.define('orbit', { css: CSS, icons: ICONS, world, brush: burin, stipple: hatch, seal: SEAL, door: limb, nightMs: 2400, takes: ['chamber', 'leaf', 'figure', 'cover', 'viewer'], pictureMs: { chamber: [3800, 1800], leaf: [2300, 1100], figure: [2400, 1200], cover: [1600, 800], viewer: [3000, 1200] }, passages: (own) => WORDS.concat(own), arrive, arriveMs: 3200, arriveFps: 12, ready: () => Promise.race([Promise.all([U.image(GROUND.home), darkSide()]), new Promise((r) => setTimeout(r, 6000))]).catch(() => {}) });
