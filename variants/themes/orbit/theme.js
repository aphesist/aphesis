/* orbit: an instrument engraved on glass and held up in front of the world. It measures something and never says what.
   a-sky the almanac, b-pictures the pictures, c-ground what is printed, d-lines the script and the instrument of the home,
   d-pen what it is drawn with, e-line the one line that pictures are made of, f-rooms the instrument of each screen; here they are put
   together. Whatever goes from one place to another goes on every frame of the screen: the instrument, the land behind the glass, the
   circle that opens, the shadow. What only trembles where it is keeps its own slow beat: smoke and lines six times a second, the corona and the sea eight */
let MOON = null;   /* its face, as the instrument has it: { w, h, data } */
function* world(V, box) {
  const calm = V.calm || V.hold, SCALE = +V.q.get('scale') || 1, root = document.documentElement;
  const cg = document.createElement('canvas'); cg.className = 'o-ground'; box.appendChild(cg);
  const found = Ground(cg), g = found || Bare(cg); bare = !found; yield; const L = Lines(box); let gone = false, want = true; wound = Wound(g); g.came = () => { want = true; }; yield;
  const secs = (now, fps) => (calm ? 0 : Math.floor(now / 1000 * fps) / fps), DAY = [0], NIGHT = [1], BOTH = [0, 1];

  /* ---------- where things lie ---------- */
  let home = null, rr = null, plans = {}, fields = {};
  const landAt = (x, y, R) => landRect(S, x, y, 1.03 * Math.max(x / CRATER[0], (S.w - x) / (1 - CRATER[0]), (S.h - y) / ((1 - CRATER[1]) * LAND), y / (CRATER[1] * LAND), R * 6.7));
  const measure = () => { rr = ring(S); home = landAt(rr.cx, rr.cy + rr.R * 0.17, rr.R); plans = {}; fields = {}; limb(slim(S)); };
  /* on a narrow page the talk fades along the edge of the glass it is seen through, and a post before it comes to the land */
  const limb = (on) => { const s = root.style, P = on && ROOMS.forum.plan(S), Q = on && ROOMS.archive.plan(S); [['--o-r', P && P.R], ['--o-lo', P && P.yb - P.R - S.oy], ['--o-hi', P && P.yt + P.R - S.oy], ['--o-a', Q && Q.from - S.oy], ['--o-b', Q && S.oy + S.vh - Q.to]].forEach(([n, v]) => { if (on) s.setProperty(n, v.toFixed(1) + 'px'); else s.removeProperty(n); }); };
  const plan = (name) => plans[name] || (plans[name] = ROOMS[name].plan(S));

  /* ---------- the shadow of the earth: where its edge is ---------- */
  const edge = [0, 0, 0, 0, 1];
  const shadow = () => {
    const k = bare || calm ? (S.dark ? 1 : 0) : S.night <= 0.0005 ? 0 : S.night >= 0.9995 ? 1 : 2; edge[0] = k; if (k < 2) { edge[1] = edge[2] = edge[3] = 0; edge[4] = 1; return edge; }
    const dg = Math.hypot(S.w, S.h), r = dg * 1.05, far = r + dg * 0.5 + 90, n = S.dark ? S.night - 1 : 1 - S.night; edge[1] = S.w / 2 + 0.94 * n * far; edge[2] = S.h / 2 + 0.34 * n * far; edge[3] = r; edge[4] = 74; return edge;
  };
  const under = (nf, x, y) => nf[0] === 1 || (nf[0] === 2 && Math.hypot(x - nf[1], y - nf[2]) < nf[3]);

  /* ---------- the stars: worked out a little at a time, and then drawn at one go ---------- */
  /* over a land, as they stand there at the hour of whoever looks. `name` is the screen whose land it is */
  const starred = {}, lies = (a, b) => a.every((v, i) => Math.abs(v - b[i]) < 0.5), old = (name, d, land) => { const s = starred[name]; return !s || s.at !== Math.floor(d * 720) || !lies(s.land, land) || !g.hasPlate(name); }, starJobs = {}; let milk = null;
  function* stars(name, d, land) {
    if (!old(name, d, land)) return; const h = SKY.lst(d), F = Math.max(S.w * 0.5, S.h * 0.62), cx = land[0] + CRATER[0] * land[2], y0 = land[1] + 0.692 * land[3] - 0.689 * F, s38 = Math.sin(38 * SKY.G), c38 = Math.cos(38 * SKY.G);
    const place = (ra, dec) => { const [A0, Z0] = SKY.over(ra, dec, h, -0.68), a = A0 * SKY.G, z = (Z0 - 180) * SKY.G, k = 1 + s38 * Math.sin(a) + c38 * Math.cos(a) * Math.cos(z); if (k < 0.45 || A0 < -14) return null; return [cx - 2 / k * Math.cos(a) * Math.sin(z) * F, y0 - 2 / k * (c38 * Math.sin(a) - s38 * Math.cos(a) * Math.cos(z)) * F]; };
    if (!milk) { const l = [], r = A.rng(3), G = SKY.G, sd = Math.sin(27.13 * G), cd = Math.cos(27.13 * G); for (let i = 0; i < 9000; i++) { if (i % 500 === 499) yield; const l0 = r() * TAU, n = U.noise(l0 * 6, 3) * 0.7 + U.noise(l0 * 17, 9) * 0.5, b = (r() + r() + r() - 1.5) * 0.34 + (n - 0.6) * 0.10; if (r() > 0.25 + n * 0.8 + 0.35 * Math.max(0, Math.cos(l0)) || (Math.abs(b - 0.02) < 0.05 && U.noise(l0 * 11, b * 40) > 0.5)) continue; const y0 = 122.93 * G - l0, y = Math.asin(Math.sin(b) * sd + Math.cos(b) * cd * Math.cos(y0)); l.push([SKY.mod(192.86 + Math.atan2(Math.cos(b) * Math.sin(y0), Math.sin(b) * cd - Math.cos(b) * sd * Math.cos(y0)) / G, 360), y / G, 0.10 + 0.30 * r() * r()]); } milk = l; }
    const dust = [], dots = []; let n = 0; for (const [ra, dec, k] of milk) { const p = place(ra, dec); if (p && p[0] > 0 && p[1] > 0 && p[0] < S.w && p[1] < S.h) dust.push([p[0], p[1], k]); if (++n % 500 === 0) yield; }
    for (const [ra, dec, m] of SKY.stars()) { const p = place(ra, dec); if (p && p[0] > -9 && p[1] > -9 && p[0] < S.w + 9 && p[1] < S.h + 9) dots.push([p[0], p[1], m]); if (++n % 500 === 0) yield; }
    yield g.pen; if (gone) return; g.plate(name, 0, g.D, (L) => { L.fill(1, (x) => dust.forEach(([X, Y, k]) => { x.strong(k); x.bar(X, Y + 0.55, X + 1.1, Y + 0.55, 1.1); })); L.pen(0.8, 0.34, (x) => figure(x, place, 700)); L.fill(1, (x) => dots.forEach(([X, Y, m]) => starDot(x, X, Y, m, 1))); }); starred[name] = { at: Math.floor(d * 720), land, n: (starred[name] ? starred[name].n : 0) + 1 }; want = true;
  }
  /* true when they are there, be it as they stood a minute ago: they are worked out beside the page, and at one go only when somebody looks at the place already */
  const starsFor = (name, d, land, seen) => {
    if (!old(name, d, land)) return true; const there = g.hasPlate(name) && lies(starred[name].land, land); if (seen && !there) { for (const j = stars(name, d, land); !j.next().done;); return true; }
    if (!starJobs[name]) (starJobs[name] = V.work(stars(name, d, land), { now: true })).done.then(() => { delete starJobs[name]; }); return there;
  };
  /* round the pole, for the inside of the sky: a square two turns of the ring wide */
  const polar = (ra, dec) => { const r = (90 - dec) / 90, a = ra * SKY.G; return r > 1.96 ? null : [r * Math.cos(a), -r * Math.sin(a)]; }; let pole = 0;
  function around(R) { const n = Math.min(3400, Math.round(R * 4 * g.D)); if (pole === n && g.hasPlate('SP')) return; pole = n; const place = (ra, dec) => { const p = polar(ra, dec); return p && [p[0] * R, p[1] * R]; }; g.plate('SP', n, n / (R * 4), (L) => { L.pen(0.8, 0.34, (x) => figure(x, place, 420)); L.fill(1, (x) => SKY.stars().forEach(([ra, dec, m]) => { const p = place(ra, dec); if (p) starDot(x, p[0], p[1], m, 1.1); })); L.pen(0.8, 0.3, (x) => { [0.26, 1, 1.26].forEach((r) => x.arc(0, 0, r * R, 0, TAU)); for (let i = 0; i < 24; i++) { const a = i / 24 * TAU; x.moveTo(Math.cos(a) * R * 0.26, Math.sin(a) * R * 0.26); x.lineTo(Math.cos(a) * R, Math.sin(a) * R); } }); }); }

  /* ---------- the run of round things ---------- */
  const run = { list: [], until: 0, wait: 0, name: '', big: [] }, broad = (n) => (n && ROUND[n][1] ? 1 : 0);
  const opening = () => OPENING.forEach(([n]) => g.round(n)), play = (list, now) => { run.list = calm ? list.slice(-1) : list.slice(); run.until = now; run.wait = now + 1100; };
  /* one that has not come yet is waited for a moment, and then passed over; the last is waited for as long as it takes. And however quickly doors are
     changed, the whole field changes its light no more than five times in a second, out and back counted as two */
  function turn(now, level) {
    if (!run.list.length || now < run.until - (level > 0.25 ? 30 : 0)) return;
    const there = (q) => !q[0] || g.hasRound(q[0]); while (run.list.length > 1 && !there(run.list[0]) && now > run.wait) run.list.shift(); if (!there(run.list[0])) return;
    const next = run.list[0]; if (run.name === next[0]) { run.list.shift(); run.until = now + next[1]; return; }
    if (broad(next[0]) !== broad(run.name)) { run.big = run.big.filter((t) => now - t < 1050); if (run.big.length > 4) return; run.big.push(now); }
    run.list.shift(); run.until = now + next[1]; run.name = next[0];
  }

  /* ---------- the lines' colours ---------- */
  const foot = () => (S.vh <= 520 && !S.tall ? 0.8 : 0), PLAIN = [LINE.ink, LINE.pale], field = () => ((run.name && ROUND[run.name][1]) || !g.has('home') ? PLAIN : fields.home || (fields.home = landField(S, home, INK.land, foot())));
  /* the name of a door that is reached for, in ink or in cream as it lies over the sky or over the land, and the rim round those in the ring of φs, which is the other of the two */
  const tint = (a, r) => {
    if (!r) return; const f = field()[S.night > 0.5 ? 1 : 0]; let c = f; if (f.data) { const n = [0, 0]; for (let i = 0; i < 8; i++) { const X = Math.max(0, Math.min(f.w - 1, Math.round((r.left + r.width * (i + 0.5) / 8) / 6))), Y = Math.max(0, Math.min(f.h - 1, Math.round((r.top + r.height * 0.4) / 6))); n[f.data[(Y * f.w + X) * 4] > 128 ? 1 : 0]++; } c = n[1] > n[0] ? (S.night > 0.5 ? LINE.pale : LINE.cream) : (S.night > 0.5 ? LINE.deep : LINE.ink); }
    const v = rgb(c); if (a.oTint !== v) { a.oTint = v; a.style.setProperty('--at', v); a.style.setProperty('--rim', c === LINE.ink ? '#f3e9cf' : c === LINE.cream ? '#40372a' : c === LINE.pale ? '#0c1636' : '#c3cbdc'); }
  };
  const untint = (a) => { if (a.oTint) { a.oTint = ''; a.style.removeProperty('--at'); a.style.removeProperty('--rim'); } };

  /* ---------- what moves in the rooms ---------- */
  const mv = (v, ms) => U.mover(v, ms), M = { door: mv(0, 420), here: mv(0, 1500), read: mv(0, 520), tone: mv(0, 160), wrote: mv(0, 240), page: mv(0, 1300), said: mv(0, 900), doors: mv(0, 420) };
  const IRIS = ['eye2', 'urchin', 'moon', 'snow', 'ammonite', 'splash', 'diatom', 'pine', 'globe', 'owl', 'hurricane', 'glass', 'crater', 'saxifrage'];
  const m = { door: 0, here: 0, light: 0, lit: false, shut: false, gaps: [], fall: 0, falling: false, f0: '', f1: '', f2: '', chamber: '', gesture: 0, read: 0, sand: 0, layers: [], view: [0, 1], wheel: 0, figure: null, wrote: 0, tone: 0, spin: 0, turn: 0, leaf: 0, leaves: 6 };
  const FALL = ['eye2', 'pine', 'crater', 'eye4', 'pelagia', 'urchin', 'hurricane', '']; let fallAt = 0, step = '', looked = 0, leafFrom = 0, leafAt = -1e9, lastScroll = 0, holdFwd = null, arcs = '', tick = -1, said = [];
  const coins = Coins(), lit = (on, shut = false) => { if (on !== m.lit) { m.lit = on; if (on) root.dataset.o = 'light'; else delete root.dataset.o; } if (shut !== m.shut) { m.shut = shut; if (shut) root.dataset.shut = ''; else delete root.dataset.shut; } };
  const roman = (s) => { const v = { i: 1, v: 5, x: 10, l: 50, c: 100 }; let n = 0; [...s].forEach((c, i) => { const a = v[c] || 0; n += a < (v[s[i + 1]] || 0) ? -a : a; }); return n; };
  /* what is asked of the page, before anything on it is written */
  const ASK = {
    archive(now) {
      const e = one('#scroller'); if (!e) return; const H = Math.max(1, e.scrollHeight); m.view = [e.scrollTop / H, Math.min(1, (e.scrollTop + e.clientHeight) / H)]; if (now - looked < 400) return; looked = now;
      const top = e.getBoundingClientRect().top - e.scrollTop, l = [...e.querySelectorAll('.entry, .post:not([hidden]) .prose > *')].filter((q) => q.offsetParent).slice(0, 60).map((q) => { const r = q.getBoundingClientRect(); return [(r.top - top) / H, (r.bottom - top) / H]; }), was = m.layers;
      const now1 = l.length ? [[0, l[0][0]]].concat(l.map((q, i) => [q[0], i + 1 < l.length ? l[i + 1][0] : q[1]]), [[l[l.length - 1][1], 1]]) : [[0, 1]]; if (now1.length !== was.length || now1.some((q, i) => Math.abs(q[0] - was[i][0]) > 1e-4 || Math.abs(q[1] - was[i][1]) > 1e-4)) m.layers = now1;
    },
    wall() { const i = one('#line'), f = one('.line.fwd'); m.to = i ? Math.min(1, i.value.length / (i.maxLength > 0 ? i.maxLength : 140)) : 0; if (f !== holdFwd) { holdFwd = f; if (f) m.figure = Object.assign(constellation(f), { k: calm ? 1 : 0 }); else if (m.figure) m.figure.off = true; } },
    /* two circles for each thread, the nearer the more it has been answered; and an arc from every answer to what it answers */
    forum(now) {
      if (now - looked < 300) return; looked = now;
      V.find('.threads a.row').forEach((r) => { if (r.dataset.near) return; const n = parseInt((r.querySelector('.meta') || r).textContent.replace(/^\D+/, ''), 10) || 0; r.dataset.near = n; r.style.setProperty('--near', (4 + 37 / (1 + n * 0.24)).toFixed(1) + 'px'); });
      const l = one('.posts'), all = l ? V.find('.posts .post') : [], sig = l ? all.length + '|' + l.offsetHeight + '|' + l.offsetWidth : ''; if (sig === arcs && (!l || l.querySelector('.o-arcs') || m.noArcs)) return; arcs = sig; V.find('.o-arcs').forEach((e) => e.remove()); if (!l || S.tall) return;
      const down = (e) => { let y = e.offsetHeight / 2; for (; e && e !== l; e = e.offsetParent) y += e.offsetTop; return y; }, num = (p) => (p.querySelector('.num') || p).textContent.replace(/\D+/g, ''), at = {}; all.forEach((p) => { at[num(p)] = down(p.querySelector('.sigil, .owner-eye') || p.querySelector('.pm') || p); }); let d = '', e = '';
      all.forEach((p) => { const n = num(p), b = at[n]; new Set([...p.querySelectorAll('a.ref')].map((q) => (q.dataset.ref || q.textContent).replace(/\D+/g, ''))).forEach((k) => { const a = at[k]; if (a === undefined || b === undefined || a === b) return; const h = b - a, w = Math.min(64, 14 + Math.sqrt(Math.abs(h)) * 2.3), pts = []; for (let i = 0; i <= 26; i++) { const t = i / 26, v = 1 - t; pts.push([-9 - 4 * v * t * w, a + h * t]); } d += burin(pts, 2.6, +n * 7 + +k, 0.3, 0); [a, b].forEach((q) => { e += 'M-11.2 ' + N1(q) + 'a2.2 2.2 0 1 0 4.4 0a2.2 2.2 0 1 0-4.4 0'; }); }); });
      m.noArcs = !d; if (d) { const s = document.createElementNS('http://www.w3.org/2000/svg', 'svg'); s.setAttribute('class', 'o-arcs'); s.setAttribute('aria-hidden', 'true'); s.innerHTML = '<path d="' + d + '"/><path d="' + e + '"/>'; l.appendChild(s); }
    },
    /* (whoever has left sees the eye as it last was: on the page it is gone before the circle has closed on it) */
    gate(now) {
      if (!S.route) return; const e = one('#eye'), dk = one('#desk'); m.now = (e && e.dataset.blink) || 'drawing'; m.gaze = e && e.dataset.gaze; m.desk = !!dk && dk.getBoundingClientRect().width > 20; if (now - looked < 120) return; looked = now;
      const p = plans.gate, q = ROOMS.gate.plan(S); if (!p || Math.abs(p.y - q.y) > 0.5 || p.w !== q.w || p.ok !== q.ok || p.land[1] !== q.land[1]) plans.gate = q; const w = one('#gate .mirror'); m.signs = V.find('#gate .marks > *').length + (w ? w.textContent.length : 0);
    },
    /* (and the sun goes where it stood) */
    music(now) { if (now - looked < 160 || !S.route) return; looked = now; plans.music = ROOMS.music.plan(S); const l = gaps(plans.music.hz, 9); if (String(l) !== String(m.gaps)) m.gaps = l; },
    book(now) { if (now - looked < 160) return; looked = now; const no = one('#closed'), e = one('#folio'), t = e && e.textContent.split('·').map((s) => roman(s.trim())); m.empty = !!no && !no.hidden; if (t && t.length > 1 && t[0] > 0 && t[1] > 0) { m.leaves = t[1]; m.next = t[0] - 1; } },
  };
  const LIVE = {
    descent(now, dt) {
      const st = root.dataset.step || 'door', atDoor = st === 'door' || st === 'returning' || st === 'away', b = one('#door'), P = plan('descent');
      if (st !== step) { if (st === 'opening' && !calm) { m.falling = true; fallAt = now; m.held = m.door > 0.3 ? Math.atan2(S.ptr.sy - P.y, S.ptr.sx - P.x) : -0.9; FALL.forEach((n) => n && g.round(n)); } step = st; if (atDoor) m.held = undefined; }
      m.door = M.door.at(atDoor && b && (b.matches(':hover') || b.matches(':focus-visible')) ? 1 : 0, dt); m.here = M.here.at(atDoor || (st === 'opening' && !calm) ? 1 : 0, dt, atDoor ? 1500 : 900);
      if (m.falling) { const k = (now - fallAt) / 2500, L1 = Math.log(3.6), n = FALL.length - 1, z = U.MJ(U.clamp(k)) * (n * L1 + 3.1), i = Math.min(n, Math.max(0, Math.floor((z - 2.9) / L1) + 1)); if (k >= 1) m.falling = false; else { m.fall = z - i * L1; m.f0 = FALL[i] || ''; m.f1 = FALL[i + 1] || ''; m.f2 = FALL[i + 2] || ''; } }
      /* the light is there when the disc is not; the signs on the sheet turn to ink when it has reached them */
      m.light = m.falling ? 0 : 1 - m.here; const last = m.chamber === 'ending' && V.pictures.find((q) => q.kind === 'chamber'); lit(!S.dark && (m.falling ? !m.f0 && P.R * Math.exp(m.fall) > Math.hypot(S.w, S.h) * 0.42 : m.light > 0.5), !S.dark && !!last && last.gain > 0.6);
      const hits = S.chamber === 'tablet' ? Math.ceil((S.gesture || 0) * 6 - 0.03) : 0; if (hits > (m.hits || 0)) m.blow = now; m.hits = hits;
      /* what is said to help lies on a sheet wiped for it */
      const said = V.hint.said, w = said && document.getElementById('v-say'); if (w && (said !== m.saying || !(now % 700 > 24))) { const r = w.getBoundingClientRect(); if (r.width) m.told = { x: r.left + r.width / 2, y: r.top + S.oy + r.height / 2, w: r.width / 2, h: r.height / 2, k: M.said.v }; } m.saying = said; if (m.told) m.told.k = M.said.at(said ? 1 : 0, dt);
    },
    archive(now, dt) { const d = Math.abs(S.scroll - lastScroll); lastScroll = S.scroll; m.sand = calm ? 0 : Math.max(0, Math.min(1, m.sand + (d > 0.5 ? dt * 6 : -dt * 1.4))); m.read = M.read.at(S.scrollK, dt); },
    /* the sky turns a sixth of a second at a time, as a clock does */
    wall(now, dt) {
      const t = calm ? 0 : Math.floor(now / 1000 * 6); if (t !== tick) { tick = t; m.wheel = ((SKY.lst(SKY.day()) / 360 * TAU) + t / 6 * 0.0035) % TAU; } m.wrote = M.wrote.at(m.to || 0, dt);
      if (m.figure) { m.figure.k += (m.figure.off ? -3.2 : 1.5) * dt; if (m.figure.k > 1) m.figure.k = 1; if (m.figure.k <= 0 && m.figure.off) m.figure = null; }
    },
    /* a picture is opened: the glass bends in the first half of its coming, and is flat again only when it has gone */
    forum() { const v = V.pictures.find((p) => p.kind === 'viewer'); if (v && v.img) m.aspect = (v.img.naturalWidth || v.img.width) / (v.img.naturalHeight || v.img.height); m.open = !v ? 0 : calm ? 1 : U.smooth(0, v.going < 0 ? 0.85 : 0.6, v.k); },
    /* what looks out of the eye is another thing each time it has been shut, and with every sign that is written */
    gate(now, dt) {
      if (m.typed === undefined || step !== 'gate') { step = 'gate'; m.seen = 0; m.turns = 0; m.typed = 0; M.page.set(m.page = 0); m.blink = ''; m.iris = ''; }
      m.seen += dt; if (m.signs !== undefined && m.signs !== m.typed) { m.typed = m.signs; m.turns++; } const b = m.now || 'drawing'; if (b === 'closed' && m.blink !== 'closed') m.turns++; m.blink = b;
      const i = m.turns % IRIS.length; [i, (i + 1) % IRIS.length, (i + 2) % IRIS.length].forEach((j) => g.round(IRIS[j])); if (g.hasRound(IRIS[i])) m.iris = IRIS[i]; m.page = M.page.at(m.desk ? 1 : 0, dt); lit(!S.dark && m.page > 0.5);
    },
    music(now, dt) { let l = 0; try { const p = window.AphesisMusic && window.AphesisMusic.player, s = A.Sound && A.Sound.level(); l = s ? Math.min(1, (s.rms || 0) * 3.4 + (s.peak || 0) * 0.35) : 0; m.playing = !!(p && p.playing); } catch (_) { /* silent */ } m.tone = calm ? 0 : M.tone.at(+l.toFixed(2), dt); if (!calm && m.playing) m.spin = (m.spin + dt * 0.42) % (TAU * 100); },
    book(now) { if (m.next !== undefined && m.next !== m.leaf) { m.leaf = m.next; leafFrom = m.turn; leafAt = now; } m.turn = leafFrom + (m.leaf * TAU / 6 - leafFrom) * U.MJ(calm ? 1 : U.clamp((now - leafAt) / 1700)); },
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
  /* where there are words, so that what is printed under them can be made quiet */
  const words = (list) => list.map((q) => [Math.round(q.left + q.width / 2), Math.round(q.top + q.height / 2), Math.round(q.width / 2 + 4), Math.round(q.height / 2 + 2), ...(q.on === undefined ? [] : [0, q.on])]);
  const SAID = {
    /* (the sky is quiet under a line as soon as it can be read, and grows quiet as it comes) */
    wall: () => V.words().concat(V.find('#lines .line').map((e) => { const r = e.getBoundingClientRect(); return { left: Math.round(r.left / 4) * 4, top: Math.round((r.top + S.oy) / 4) * 4, width: r.width, height: r.height, on: Math.round(U.smooth(0, 0.35, e.style.opacity === '' ? 1 : +e.style.opacity) * 12) / 12 }; }).filter((q) => q.on)),
    music: () => (S.tall ? V.words().map((q) => ({ left: q.left, top: q.top, width: q.width, height: Math.min(q.height, S.oy + S.vh - 112 - q.top) })).filter((q) => q.height > 8) : V.words()),
    forum: () => V.words().filter((q) => q.k === 'note'), gate: () => V.words().filter((q) => q.k !== 'eye'),
  };

  /* ---------- one drawing ---------- */
  let phi = '', mark = '', markAt = -1e9, was = false, openAt = 0, focus = -1, minute = -1, minuteAt = -1e9, reach = 0, seen = '', born = 0, inner = '', frozen = false, parted = 0, strong = 1, back = 1500, ang = 0, dist = 0, saidAt = -1e9, going = 0, shown = null, both = false, opened = false, quietly = 1; const iris = U.mover(0, 1500), hushed = U.mover(0, 620);
  /* a colour on its way is given to what wears it. Given to the page, every element of it would have to be worked out again */
  const WEAR = { '--mark': ['aph-controls', 'aph-passage', 'aph-np'], '--seal': ['aph-seal'] }, held = {};
  const dye = (k, v) => { if ((held[k] || '') === v) return; held[k] = v; WEAR[k].forEach((id) => { const e = document.getElementById(id); if (!e) return; if (v) e.style.setProperty(k, v); else e.style.removeProperty(k); }); };
  const hands = [], lean = [0, 0]; let label = null, heard = null;
  const reached = () => (S.focusK > 0 && S.focus >= 0 && S.doors[S.focus].on && !S.route ? S.focus : -1);
  function read(S, now) {
    if (gone) return;
    if (V.chooser && V.chooser.on) { hands.length = 0; document.querySelectorAll('#v-hands button').forEach((a) => { const e = !S.route && a.matches(':hover,:focus-visible,[aria-pressed="true"]') && a.querySelector('.tx'), r = e && e.getBoundingClientRect(); hands.push([a, r && { left: r.left, top: r.top + S.oy, width: r.width, height: r.height }]); }); }
    if (!held['--mark'] && now - markAt > 900) { markAt = now; mark = getComputedStyle(root).getPropertyValue('--mark').trim(); }
    if (!inner) return; plan(inner); if (ASK[inner]) ASK[inner](now);
    /* (and at once when the words are others: they go before the picture does, and what was quiet under them is open again) */
    const l = V.words(); if (l !== heard || now - saidAt > 160) { heard = l; saidAt = now; said = words(SAID[inner] ? SAID[inner]() : []).concat(words(V.marks().filter((q) => q.name === 'senses' || q.name === 'passage')).map((q) => [...q, 1])); }
  }

  /* everything a door leads to is made ready while one reaches for it */
  const made = {}; let lined = false; const ahead = (place) => { const s = S.dark ? 1 : 0, k = place + s; if (!made[k]) made[k] = V.work(prepare(place, s), { now: true }); };
  function* prepare(place, s, calm) { yield* g.ahead(place, s, calm); if (!bare && place !== 'land' && place !== 'sky' && !lined) { lined = true; yield* wound.ahead(); } if (s && !gone) yield* above(place); }
  /* the stars of a place, where it is known beforehand how it will lie */
  function* above(place) { if (place === 'sky') { around(ROOMS.wall.far(S)); yield; } if (place === 'eclipse') yield* stars('descent', SKY.day(), plan('descent').land); }
  function enter(name) {
    if (inner && name && iris.v > 0.5) { g.swap(); frozen = true; iris.set(0); parted = S.now; strong = L.faded; }
    inner = name; if (name) ahead(ROOMS[name].place); step = ''; arcs = ''; lit(false); m.light = 0; m.falling = false; m.gaps = []; m.layers = []; m.here = 0; M.here.set(0); opened = false; looked = saidAt = -1e9; said = []; leafAt = -1e9; holdFwd = null; m.figure = null; m.open = 0; tick = -1; m.next = m.signs = undefined; if (name) delete plans[name]; want = true;
  }

  /* the land of the home, by day and at night: printed whole once, and then only where something in it moves. h is what it was printed with */
  const lands = [{}, {}]; let quiet = [], named = null, lowWas = ''; const inked = () => broad(run.name) && !bare && !S.dark && S.night <= 0.0005;
  /* the name of a door lies on a quieter land for as long as it is reached for. The door goes on along the ring meanwhile, and the quiet place after it in steps */
  const hush = () => {
    /* and so do the marks in the lower corners, while a round thing takes the whole field: they are in ink then, and not on the dark land. (The passage grows while it is written: its place does so in steps) */
    const low = inked() ? V.marks().filter((q) => q.name !== 'player').map((q) => { const l = Math.floor(q.left / 48) * 48; return { left: l, top: q.top, width: q.left + q.width - l, height: q.height }; }) : [], k = low.map((q) => q.left + ' ' + q.top).join();
    if (k === lowWas && (label ? named && Math.abs(label.left - named.left) < 12 && Math.abs(label.top - named.top) < 12 && Math.abs(label.width - named.width) < 4 : !named)) return; named = label; lowWas = k;
    quiet = words((named ? [named] : []).concat(low)).map((q) => [q[0] - lean[0] / g.D, q[1] - lean[1] / g.D, q[2], q[3]]); g.words('out', quiet, 46);
  };
  function land(side, now, level, I) {
    const h = lands[side], name = broad(run.name) ? run.name : '', R = rr.R, t = calm ? 0 : Math.floor(now / 1000 * 6) / 6, puff = calm ? 0.8 : +(0.72 + 0.28 * Math.min(1, level * 1.5)).toFixed(1), drift = calm ? 0 : 0.011 * Math.sin(secs(now, 3) * 0.045), X = home[0] + CRATER[0] * home[2], Y = home[1] + CRATER[1] * home[3];
    const as = () => ({ t: h.t, ring: null, more: name ? 'BROAD' : '', u: { LA: home, RB: [rr.cx - lean[0] / g.D, rr.cy - lean[1] / g.D, R, 1], RK: roundK(name), PL: [X, Y, R, h.puff], DR: h.drift, FT: foot() }, rounds: { B: name } }), smoke = (p) => [X - 0.62 * R * p, Y - 2.22 * R * p, X + 1.72 * R * p, Y + 0.07 * R * p];
    if (!g.done('land' + side) || h.name !== name || h.foot !== foot() || h.at !== home) { h.name = name; h.foot = foot(); h.at = home; h.t = t; h.puff = puff; h.drift = drift; h.band = 4; h.words = quiet; g.land(side, as()); return true; }
    let done = false; if (h.words !== quiet) { h.words.concat(quiet).forEach((q) => g.land(side, as(), [q[0] - q[2] - 48, q[1] - q[3] - 48, q[0] + q[2] + 48, q[1] + q[3] + 48])); h.words = quiet; done = true; } if (name || (I > 0 && S.route)) return done;
    /* on the way back to it its smoke is painted once, as it will stand when one has arrived; and there it goes on */
    const to = I > 0 ? (h.back === going ? 0 : Math.ceil((now / 1000 + 1.5 * I) * 6) / 6) : t; if (to > h.t) { h.back = going; const p = Math.max(h.puff, puff); h.t = to; h.puff = puff; g.land(side, as(), smoke(p)); done = true; } if (I > 0) return done;
    /* the sky drifts half a point at a time, a quarter of it in each frame */
    if (h.band > 3 && Math.abs(drift - h.drift) * home[2] * g.D >= 0.5) { h.drift = drift; h.band = 0; } if (h.band < 4) { const y = home[1] + 0.7396 * home[3] + 7, b = h.band++; g.land(side, as(), [-9, -6 + b * y / 4, S.w + 9, -6 + (b + 1) * y / 4]); done = true; } return done;
  }

  const view = { out: '', inn: '', iris: [0, 0, 0], nf: edge, lean, land: null, ring: null, body: '', stars: true };
  const compose = (now) => { if (bare) return; g.show(view); pictures(now); };
  /* the pictures of a screen, laid on what is printed. Each belongs to the screen it has come with: it goes as it stood there, also when the next screen is there already */
  const told = new Map(), whose = (p) => { const l = told.get(p.id), n = l ? l.of : inner; return n && ROOMS[n].pic && plans[n] ? n : ''; };
  function pictures(now) {
    const t = secs(now, 6);
    for (const p of V.pictures) { const n = p.k > 0 && p.img && whose(p); if (!n) continue; const o = ROOMS[n].pic(p, plans[n], S, m); o.nf = edge; o.going = p.going; if (calm) { const f = (c) => [c[0], c[1], c[2], (c[3] === undefined ? 1 : c[3]) * o.k]; o.day = f(o.day); o.night = f(o.night); o.going = 0; o.k = 1; } wound.draw(p, o, t); }
  }
  /* is any of them to be drawn again: has one come or gone, or been moved, or is it time for it to tremble? */
  function moved(now) {
    if (told.size > V.pictures.length) for (const id of told.keys()) if (!V.pictures.some((p) => p.id === id)) { told.delete(id); wound.tidy(); } let any = false;
    for (const p of V.pictures) {
      const n = p.k > 0 && p.img && whose(p); if (!n) continue; const P = plans[n], b = p.box, s = S.seal, w = inner === 'descent' && V.words()[0]; let l = told.get(p.id), i = 0; if (!l) { told.set(p.id, l = new Float64Array(27).fill(NaN)); l.of = inner; } const say = (v) => { if (l[i] !== v) { l[i] = v; any = true; } i++; };
      say(p.k); say(p.going); say(b.x); say(b.y); say(b.w); say(b.h); say(p.gain); say(p.erosion); say(p.scatter); say(p.ceiling); say(p.accent); say(p.version); say(p.key); say(wound.lives(p) ? secs(now, 6) : 0); say(m.gesture); say(m.spin); say(inner === 'descent' && m.told ? m.told.k + m.told.w + m.told.y : 0); say(m.open || 0); say(m.aspect || 0); say(P.x || 0); say(P.y || 0); say(P.r || 0); say(inner === 'descent' ? s.x + s.s : 0); if (w) { say(w.left); say(w.top); say(w.width); say(w.height); }
    }
    return any;
  }
  /* the home, by day or at night: its land, its stars, and the round thing in the ring if there is one */
  const bodyOf = () => (run.name && !broad(run.name) ? run.name : '');
  function home0(side, day, now, level, I) { if (side) starsFor('home', day, home, true); hush(); const a = land(side, now, level, I), b = bodyOf(), c = b !== view.body; return (b && g.body(side, b, rr)) || a || c; }
  /* the screen one is on, by day or at night */
  function room0(room, side, day, now, seen) {
    const P = plans[inner], c = S.corner, v = room.u(P, S, m, secs(now, room.fps)), Q = PLACES[room.place]; let key = '';
    if (side) { if (inner === 'wall') { around(P.R); key = pole; } else if (inner === 'descent' || inner === 'gate') { if (!starsFor(inner, day, P.land, seen)) return false; key = starred[inner].n; } }
    v.place = room.place; v.ring = [c.x + c.s / 2, c.y + c.s / 2, c.s * 0.60]; v.sky = inner; v.key = key; g.words('inn', said, typeof Q.soft === 'function' ? Q.soft(v.u) : Q.soft || 1, Q.bars, quietly); return g.print(side, v);
  }
  /* the shadow is on its way, still outside of the page: what lies under it is made meanwhile, one thing in a frame. True when all of it is there */
  function other(room, mode, now, k) {
    const s = S.dark ? 1 : 0, day = SKY.day(), late = Math.abs(k - (1 - s)) > 0.4; if (!late && (!g.dusk() || (mode < 2 && !frozen && !g.placed('land', s)) || (mode && !g.placed(room.place, s)))) { ahead('land'); if (mode) ahead(room.place); return false; }
    if (mode < 2 && !frozen) { if (s && !starsFor('home', day, home, late)) return false; if (!g.done('land' + s)) { home0(s, day, now, 0, 0); if (!late) return false; } }
    if (mode && !g.done('room' + s, room.place)) { room0(room, s, day, now, late); return late; } return true;
  }
  /* the lines: at home the instrument, and behind a door that of the screen, as far as it is drawn (drawn: 0 to 1) */
  function engrave(S, day, D, now, level, I, drawn, room, nf, dark, door) {
    const far = Math.hypot(S.w, S.h) * 0.62, set = calm ? 1 : U.MJ(U.clamp((now - (born || now)) / 3200)), beat = calm ? 1 : U.clamp((now - minuteAt) / 420), min = D.getMinutes() - 1 + (minuteAt < 0 ? 1 : beat < 0.35 ? beat * 3.6 : 1.26 - (beat - 0.35) * 0.4);
    const q = { ring: rr, d: day, slow: Math.floor(day * 1440), clock: D, set, minute: min, zoom: Math.pow(far * 1.5 / rr.R, I), doors: M.doors.v, door: ang, dist, reach, tone: calm ? 0 : Math.min(1, level * 1.6), t: now / 1000, k: drawn, dark, noLeft: room && room.noLeft, noRight: room && room.noRight };
    if (!drawn) {
      const hour = instrument(L, S, q), r = label, c = field(); if (!frozen) register(L, S, D); if (door && reach > 0.12 && r && r.width > 4) L.put('name', [r.width, r.height], (L) => L.wipe((x) => x.rect(0, 0, r.width + 16, r.height - 2)), r.left - 8, r.top + 1);
      L.colour(c[0], c[1], nf); moons(L, S, q, hour, dark); L.fade((1 - I) * (1 - I) * (frozen ? U.clamp((now - parted) / 240 - 1) : 1)); return;
    }
    const P = plans[inner], key = inner + m.lit + (P.hz || ''); L.fade(1); margins(L, S, q); const at = room.lines(L, S, P, q, m), bend = inner === 'forum' ? m.open + (m.aspect || 0) : inner === 'gate' ? m.blink + (m.page || 0) + P.y : '';
    if (!fields[key] || bend !== fields.bend) { fields[key] = bare && inner !== 'descent' ? PLAIN : room.field(S, P, m, fields[key]); fields.bend = bend; } L.colour(fields[key][0], fields[key][1], nf);
    const s = U.smooth(0.3, 1, drawn); if (at && s > 0.02) L.put('sun', [at.r, dark, at.clip || 0], (L) => { if (at.clip) L.clip([0, 0, S.w, at.clip - 0.6]); sun(L, 0, 0, at.r, dark); }, at.X, at.Y, s);
  }
  function frame(S, dt, now) {
    /* whoever has asked for less motion: nothing is on its way, it is there */
    if (gone) return; if (calm) dt = 9; if (!born) { born = now; if (!S.route && !calm) { opening(); play(OPENING.concat([['', 0]]), now + 60); } }
    let level = 0; try { const l = A.Sound.level(); level = l ? l.peak || 0 : 0; } catch (_) { /* silent */ }
    /* the chamber one is in, and how far its gesture has gone. Both stay as they were for its pictures, which go only after one has left it */
    if (S.chamber) { m.chamber = S.chamber; m.gesture = S.gesture || 0; }
    /* which room, and how far the instrument's circle has opened on it */
    const name = S.sec && ROOMS[S.sec] ? S.sec : ''; if (name !== inner) enter(name);
    const nf = shadow(), room = inner && plans[inner] ? ROOMS[inner] : null, mode0 = iris.v <= 0 || !room ? 0 : iris.v >= 1 ? 2 : 1; if (nf[0] === 2 && !other(room, mode0, now, S.night)) { nf[0] = S.dark ? 0 : 1; }
    const sides = nf[0] === 2 ? BOTH : nf[0] ? NIGHT : DAY; if (sides !== BOTH && both) g.leave('room' + (1 - sides[0]), 'last' + (1 - sides[0])); both = sides === BOTH; const placed = !!room && sides.every((s) => g.placed(room.place, s)), far = Math.hypot(S.w, S.h) * 0.62;
    /* gone through a door: whoever has stood before it has seen its round things, and it opens at once; to anyone else they are shown first */
    if (S.route && !seen) { const set = SETS[S.route] || SETS.book, had = set.includes(run.name); set.forEach(g.round); openAt = calm || had ? 0 : now + 330; if (!calm) play(had ? [['', 0]] : (name && PLACES[ROOMS[name].place].maps.every(g.has) ? set.map((n) => [n, 82]) : [...set, ...[...set].reverse(), ...set].map((n, i) => [n, [150, 120, 95, 85][i % 4]])).concat([['', 0]]), now); }
    if (!S.route && seen) { going++; back = frozen ? 1050 : 1500; }
    /* (what has begun to open stays open, also while its other side is still being made. Whoever turns back while one screen still opens over another sees it open, sooner, and close on the land: round it there is still the screen before) */
    const go = (!!S.route || frozen) && (placed || opened) && now >= openAt; if (go && (bare || (placed && sides.every((s) => g.done('room' + s, room.place))))) opened = true;
    /* (on the way home it does not stop at the ring with the screen still in it: it goes on closing there, down to its middle; and over another screen it opens from there) */
    const I = iris.at(go && opened ? 1 : 0, dt, S.route ? (openAt ? 1450 : 1700) : frozen ? 600 : back), shut = S.route && !frozen ? 1 : Math.cbrt(Math.min(1, I / 0.06)), rad = rr.R * Math.pow(far / rr.R, I) * shut * (2 - shut); if (frozen && (I >= 1 || !name)) { frozen = false; g.leave('last0', 'last1'); }
    /* what stands in the corners keeps its colour until the edge of the next place has come to it, on the way in and on the way out */
    const there = rad >= Math.hypot(S.w / 2 - 130, S.vh / 2 - 45);
    const out = inked() ? rgb(LINE.ink) : ''; dye('--mark', !name ? out : S.route ? (I < 1 && !there ? out || mark : '') : there ? mark : out || rgb(S.dark ? LINE.pale : bare ? LINE.ink : LINE.cream));
    /* and the letter, wherever it is on its way, is light over what is dark and dark over what is light */
    const off = (!!name && I < 1) || (S.u > 0.001 && S.u < 0.999), sl = S.seal, sx = sl.x + sl.s / 2, sy = sl.y + sl.s / 2, deep = () => !!(room && room.deep && room.deep(plans[inner], sx, sy, S, m)); if (!name) was = false; else if (!off) was = deep();
    dye('--seal', off && !bare && !S.dark && S.night <= 0.0005 ? rgb((name && Math.hypot(sx - rr.cx, sy - rr.cy) < rad ? deep() : frozen && was) ? LINE.cream : LINE.ink) : '');
    /* the letter changes when the edge of the shadow comes to it, not before */
    const side = under(nf, sx, sy) ? 'night' : 'day'; if (side !== phi) root.dataset.phi = phi = side;
    /* a door is reached for, let go, or gone through */
    const f = reached(); label = S.focus >= 0 && S.focusK > 0 && !S.route ? V.marks().find((q) => q.name === 'door') || null : null;
    if (!S.route && f !== focus) { if (f >= 0) { const set = SETS[S.doors[f].id] || [], to = ROOMS[S.doors[f].id]; set.forEach(g.round); if (to) ahead(to.place); play(set.map((n, i) => [n, [120, 120, 150, 1e9][i]]), now); } else if (run.name && !seen) play([[(SETS[S.doors[focus].id] || [])[1], 100], ['', 0]], now); }
    focus = S.route ? -1 : f; seen = S.route;
    const day = SKY.day(), D = new Date(); if (D.getMinutes() !== minute) { if (minute >= 0) { minuteAt = now; if (f < 0 && !S.route && !run.name && !calm) { const k = Math.floor(day * 1440) % STRIKES.length, s = [0, 5, 11].map((i) => STRIKES[(k * 3 + i) % STRIKES.length]); s.forEach(g.round); play([[s[0], 120], [s[1], 120], [s[2], 640], ['', 0]], now); } } minute = D.getMinutes(); }
    if (room && S.secK > 0) { LIVE[inner](now, dt); if (inner === 'forum' || inner === 'music') coins.look(now); } turn(now, level);
    if (f >= 0) tint(S.doors[f].a, label); if (hands.length) { hands.forEach(([a, r]) => (r ? tint(a, r) : untint(a))); if (!V.chooser.on) hands.length = 0; }
    /* the glass stands still and the land behind it does not: it answers to the pointer, a whole point at a time. A round thing that takes the whole field stands still with the glass */
    if (!calm && !S.phone && S.ptr.seen && !broad(run.name)) { const x = Math.round((0.5 - S.ptr.sx / S.w) * 16 * g.D), y = Math.round((0.5 - S.ptr.sy / S.h) * 9 * g.D); if (x !== lean[0] || y !== lean[1]) { lean[0] = x; lean[1] = y; want = true; } }

    /* ---- what is printed, and only what has changed of it ---- */
    const mode = I <= 0 || !room ? 0 : I >= 1 ? 2 : 1, dark = under(nf, rr.cx, rr.cy); let again = want; want = false;
    if (bare) { if (mode < 2 && nf[0]) starsFor('home', day, home, true); const at = room ? inner : ''; g.sky(!dark ? (at === 'music' && mode ? 'sun' : '') : at === 'wall' ? 'SP' : at === 'descent' || at === 'gate' ? at : at ? '' : 'home', room && plans[at], m.wheel || 0); }
    else if (mode < 2 && !frozen && g.has('home')) for (const s of sides) if (home0(s, day, now, level, I)) again = true;
    /* (the stars over it are begun while the door is still shut) */
    if (room && S.route && I <= 0 && sides !== DAY && (inner === 'descent' || inner === 'gate')) starsFor(inner, day, plans[inner].land);
    /* what is under the words of a room grows quiet as they come, and is open again as they go */
    quietly = Math.round(hushed.at(room && S.route && V.shell.mounted === S.route && heard && heard.length ? 1 : 0, dt) * 16) / 16;
    if (room && (I > 0 || go)) for (const s of sides) if ((placed || g.done('room' + s, room.place)) && room0(room, s, day, now, I > 0 || bare)) again = true;
    if (nf[0] === 2 || mode === 1) again = true; const n = told.size; if (moved(now) || told.size !== n) again = true; if (shown !== mode) { shown = mode; again = true; }
    if (again) { view.out = mode === 2 ? '' : frozen ? 'last' : 'land'; view.inn = mode ? 'room' : ''; view.iris[0] = rr.cx; view.iris[1] = rr.cy; view.iris[2] = rad; view.ring = rr; view.land = home; view.body = bodyOf(); view.stars = !broad(run.name); if (mode === 2 || frozen || g.done('land' + sides[0])) compose(now); }

    /* ---- the instrument over it ---- */
    const door = f >= 0 ? S.doors[f] : null; reach += ((door ? 1 : 0) - reach) * (1 - Math.exp(-6.54 * dt)); if (Math.abs(reach - (door ? 1 : 0)) < 0.004) reach = door ? 1 : 0; if (door) { ang = Math.atan2(door.y - rr.cy, door.x - rr.cx); dist = Math.hypot(door.y - rr.cy, door.x - rr.cx); }
    /* the lines of a screen are drawn once the edge of the circle has left the page, and are taken back before it comes in again */
    const brim = Math.hypot(Math.max(rr.cx, S.w - rr.cx), Math.max(rr.cy, S.h - rr.cy)), drawn = mode === 2 ? 1 : mode ? U.clamp((rad - brim) / (far - brim)) : 0; M.doors.at(S.ring && !S.route ? 1 : 0, dt);
    /* (from one screen straight to another the lines of the one that is left go first, as they stand there, and then the instrument is held up again) */
    if (frozen && now - parted < 240) { L.fade(strong * (1 - (now - parted) / 240)); return; }
    engrave(S, day, D, now, level, I, drawn, room, nf, dark, door); L.show();
  }
  function resize() { const D = Math.max(1, Math.min(S.dpr, Math.floor(4 * Math.sqrt(6.2e6 / (S.w * S.h))) / 4)) * SCALE; g.resize(S.w, S.h, D); L.resize(S.w, S.h, S.dpr); measure(); pole = 0; named = null; quiet = []; lands[0].at = lands[1].at = null; want = true; }
  /* what is seen first is asked for first: the land and its grain, and then the round things of the beginning, or, for whoever comes straight to a section, its place and what is shown at its door */
  const early = S.route && ROOMS[S.route] ? ROOMS[S.route].place : '', grain = (g.want('home'), g.grind()); if (early) { g.need(early); (SETS[S.route] || []).forEach(g.round); } else if (!calm) opening(); resize();
  if (!MOON) U.bitmap(ROUND.moon[0]).then((im) => { const n = 220, x = U.ctx(U.canvas(n, n), { willReadFrequently: true }), w = im.naturalWidth || im.width, h = im.naturalHeight || im.height, k = n / (2 * CUT[0].r * w); x.drawImage(im, n / 2 - w * k / 2, n / 2 - h * k / 2, w * k, h * k); const d = x.getImageData(0, 0, n, n).data; for (let i = 0; i < d.length; i += 4) { const v = U.clamp((d[i] / 255 - 0.34) / 0.36); for (let j = 0; j < 3; j++) d[i + j] = 255 * (1 - (1 - v) * [0.62, 0.55, 0.46][j]); } MOON = { w: n, h: n, data: d }; if (!gone) L.face(MOON); }).catch(() => {}); else L.face(MOON);
  return {
    frame, resize, read,
    eye() { want = true; },
    /* what the first drawing needs. On a page that opens (its world is `worn` before it is there) that is the home, whichever way one came: a section opens from there when its own place is ready.
       Where another world is on show, or nothing is to move, the place one is in has to be there as well */
    *ready() {
      if (bare) return; const s = S.dark ? 1 : 0, place = S.route && ROOMS[S.route] && ROOMS[S.route].place, first = !calm && !V.hold && !!V.making && V.making.worn, t = performance.now(), late = () => performance.now() - t > 6000, all = answer(Promise.all([g.want('home'), grain])), there = answer(Promise.resolve(place && !first && g.need(place)));
      const lines = () => { L.late = false; M.doors.set(S.ring && !S.route ? 1 : 0); engrave(S, SKY.day(), new Date(), S.now || 0, 0, 0, 0, null, shadow(), !!s, null); L.show(); };
      for (const p of ['land', !first && place]) if (p) yield* g.ask(p, s);
      /* (the lines, their colours and the stars are worked out while the card makes its programs) */
      yield () => TONE.d || all() || late(); if (TONE.d) fields.home = yield* landIn(S, home, INK.land, foot()); do { yield; if (gone) return; lines(); } while (L.late); if (s) yield* stars('home', SKY.day(), home);
      yield () => all() || late(); if (gone || !g.has('home')) return; yield* g.ahead('land', s, false, first); if (place && !first) { yield () => there() || late(); if (PLACES[place].maps.every(g.has)) yield* prepare(place, s); } if (gone) return;
      land(s, S.now || 0, 0, 0); yield first ? 1 : 0; yield L.made; lines();
    },
    /* the other places come while nothing else is asked for; first as it is outside now, by day or at night, and then the other way */
    *later() {
      const c = navigator.connection, s = S.dark ? 1 : 0, l = ['eclipse', 'canyon', 'sky', 'men', 'sea', 'folio']; if (V.hold || bare || (c && c.saveData)) return; const t = performance.now(); yield () => performance.now() - t > 1500; if (early && !calm) for (const [n] of OPENING) yield g.round(n);
      /* (the pictures of the next one are on their way while the programs of this one are made) */
      for (const side of [s, 1 - s]) { if (side !== s) { yield* g.ahead('land', side, true); yield* stars('home', SKY.day(), home); } for (const [i, p] of l.entries()) { if (l[i + 1]) g.need(l[i + 1], true); yield* prepare(p, side, true); } }
    },
    still(x, w, h) { compose(S.now); L.show(true); if (cg.style.visibility !== 'hidden') x.drawImage(cg, 0, 0, w, h); x.globalAlpha = L.faded; x.drawImage(L.c, 0, 0, w, h); x.globalAlpha = 1; },
    destroy() {
      gone = true; coins.end(); for (const k in made) made[k].stop(); for (const k in starJobs) starJobs[k].stop(); lit(false); limb(false); dye('--mark', ''); dye('--seal', ''); delete root.dataset.phi; shadeOn(false); comeOut(S, null); S.doors.map((d) => d.a).concat([...document.querySelectorAll('#v-hands button')]).forEach(untint);
      V.find('.o-arcs,.o-coin').forEach((e) => e.remove()); V.find('.o-has').forEach((e) => e.classList.remove('o-has')); V.find('.threads a.row').forEach((r) => { delete r.dataset.near; r.style.removeProperty('--near'); }); g.end(); L.end();
    },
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
V.define('orbit', { css: CSS, icons: ICONS, world, marks: ['o', 'shut', 'phi'], brush: burin, stipple: hatch, seal: SEAL, sound: SOUND, door: limb, nightMs: 2400, turn: 0.31, takes: ['chamber', 'leaf', 'figure', 'cover', 'viewer'], pictureMs: { chamber: [3800, 1800], leaf: [2300, 1100], figure: [2400, 1200], cover: [1600, 800], viewer: [3000, 1200] }, passages: (own) => WORDS.concat(own), veil: { ms: 3200, make: Coming } });
