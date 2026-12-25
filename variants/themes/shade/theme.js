/* uses: pen */
/* shade: a sheet in a house that has been shut. See a-sheet.js */
const TAKEN = ['leaf', 'chamber', 'figure', 'viewer', 'cover'], WHOLE = ['chamber', 'viewer'];   /* (WHOLE: they have the page to themselves) */
/* a mask can fade in only when the browser knows that this is a number (theme.css) */
try { window.CSS.registerProperty({ name: '--sh-m', syntax: '<number>', inherits: true, initialValue: '1' }); } catch (e) { /* it is not needed */ }

/* the time a sheet takes to be pulled off one thing, and to come down over the next */
const UP = 640, DOWN = 1080;
/* how strong the lamp is on it by night while it is in the air */
const AIRY = 0.55;
/* and the way down through the hole in the floor, into the dark and out of it again on the other side; and the way back */
const SINK = [1500, 1500], RISE = [620, 1900];

function* World(V, box) {
  const S = V.S, E = House(V, box); if (!E) return { frame() {}, resize() {}, destroy() {} };
  const G = E.G, gl = E.gl, rng = U.rng(27), ids = S.doors.map((d) => d.id), root = document.documentElement;
  E.ask(['s300', 's310', 's000', 's010', 's001', 's011', 'd3', 'd0', 'f0', 'f1', 'p100', 'p000', 'p010', 'p110', 'p001', 'p011']); yield;
  /* the files: what is wanted first is asked for first, and all of it while the programs are made */
  E.want('home'); E.want('behind'); const here = roomOf(S); if (HERE.sheets[ROOMS[here].sheet]) E.want(ROOMS[here].sheet);
  const sil = G.tex(0, 0, { src: shadows(ids), internal: gl.R8, format: gl.RED, mip: true }); yield; E.own('taut', taut(gl)); yield;
  yield* E.sheet('home'); yield* E.behind('behind'); if (HERE.sheets[ROOMS[here].sheet]) yield* E.sheet(ROOMS[here].sheet);
  E.size(); root.style.setProperty('--sh-top', '0px'); yield G.compiled; E.grain(); yield null; root.setAttribute('data-shade', '');

  /* ---------- what moves ---------- */
  const M = U.mover, up = M(S.route ? 0 : 1, 1500), ringed = M(0, 800), foc = ids.map(() => M(0, 480)), tip = M(0, 520), foot = M(S.route ? 0 : 1, 900), lower = M(0, 1400), seen = M(0, 500), heard = M(0, 600), taller = M(0, 900), glow = M(1, 520);
  LEAD.y = 0; let at = here, fl = null, settle = null, draught = null, next = 14 + rng() * 12, walk = null, walkAt = 50 + rng() * 60, hand = null, moved = -9, last = { x: 0, z: 0 }, spot = { x: S.w / 2, y: S.h * 0.4 }, was = {}, T = 0, first = true, stage = 0, tick = 0, round = -2.2;
  const lit = { x: S.w * 0.36, y: S.h * 0.42 }, places = ids.map(() => null), turn = ids.map((_, i) => Math.sin(i * 2.7) * 0.09);
  const sheetOf = (r) => E.sheets.get(ROOMS[r].sheet) || null;

  const names = Names(V, G), seam = Seam(V), small = Small(V, E), deep = Below(V, G); let pics = [], chamber = null;

  /* the pointer: a pinhole, and a ring round it over whatever can be acted on */
  const dot = document.createElement('i'); dot.id = 'aph-point'; dot.className = 'sh-point'; dot.dataset.live = ''; dot.setAttribute('aria-hidden', 'true'); if (matchMedia('(hover:hover) and (pointer:fine)').matches) document.body.appendChild(dot); let dotAt = '', over = null;
  const point = (e) => { const t = e.target.closest && e.target.closest('a,button,[data-cursor]'); if (t !== over) { over = t; dot.classList.toggle('on', !!t); if (t && S.route === 'forum' && t.matches('.row')) TALK.say(t.getBoundingClientRect().top / 40 & 1, 0.8); } const l = S.route === 'wall' && e.target.closest ? e.target.closest('.line') : null; if (l !== told) { told = l; if (l && says.has(l)) ROW.say(says.get(l), 1); } }, wrote = () => { if (S.route === 'forum') TALK.say(0, 1, true); }; addEventListener('pointermove', point, { passive: true }); addEventListener('input', wrote, { passive: true });
  /* the wall gives its lines the room below its head, and asks how high that is only when the window has changed. Here it is another height than elsewhere (theme.css): so it is told, when this world is put on and when it is taken off */
  const field = () => { if (S.route === 'wall') dispatchEvent(new Event('resize')); }, put = (e) => { if (e.detail.id === 'shade') { removeEventListener('aph:world', put); field(); } }; addEventListener('aph:world', put);

  /* how light it is behind everything. Under a sheet that is being lifted from its place at home the light of the next room comes in: what is seen below its hem is no black ground */
  const ground = (r) => (ROOMS[r].back === undefined ? 1 : ROOMS[r].back);
  /* one look at the house as it is now: what the renderer is told (c-house.js) */
  function look(dt) {
    const r = ROOMS[at]; if (at === 'gate' && !VEILED.lens) VEILED.see(S); let eye = r.eye(S); if (fl && fl.hole && r.hole) eye = sunk(eye, [r.hole[0], r.hole[1], -0.02], fl.s); const sh = sheetOf(at) || E.sheets.get('home'), q = (r.stages || []).map((n) => E.sheets.get(n)), many = q.length > 1 && q.every(Boolean), st = many ? U.clamp(stage, 0, q.length - 1) : 0, si = many ? Math.min(q.length - 2, Math.floor(st)) : 0, w = fl ? fl.w : 0, through = fl && fl.hole, night = S.night > 0.002, v = { a: many ? q[si] : sh, b: many ? q[si + 1] : null, mix: st - si, eye, win: sh.h.win, look: r.look, pale: r.pale, floor: !r.floor ? null : many ? q[Math.min(q.length - 1, Math.ceil(st))] : sh.floor ? sh : null, floorOn: 1 - (fl ? U.smooth(0, 0.7, w) : 0), edge: TALL(S) ? r.edge : undefined, back: at === 'home' && fl && !fl.over ? U.lerp(ground(at), ground(fl.to), U.smooth(0, 0.7, w)) : ground(at), hole: r.hole, row: r.row, dim: through ? fl.k : 1, rel: E.rel };
    /* in the air it is before the eye, whatever it hung over: so the house can be changed behind it, and the light with it. It lies there on the page itself: every room is seen through another lens, wider or narrower, and slid to one side, and
       where it lies, how large it is and how it is lit has to be the same through all of them, or it leaps when the one room gives way to the other. `h` is half the page's height that far off, `mid` the middle of the page */
    const D = 2.4, h = D / eye.k, air = (x, y, z) => vec.add(vec.add(vec.add(eye.eye, eye.f, D + z * h), eye.r, (x - eye.sx * eye.asp) * h), eye.u, (y - eye.sy) * h);
    if (fl && !through) {
      const a = eye, k = 1.18; v.fly = [fl.x, fl.y, T, fl.side]; v.air = new Float32Array([...a.r.map((c) => c * h * a.asp * k), 0, ...a.u.map((c) => c * h * k), 0, ...a.f.map((c) => c * D * 0.22), 0, ...air(0, 0, 0), 1]);
      v.sun = [...air(-7.4, 5.5, -7), Math.min(1, w * 1.6)]; v.sky = eye.u;
    }
    if (r.stage && (at === 'book' || at === 'bookp') && LEAFED.t < 2.6) { const u = LEAFED.t / 2.6; v.gust = [0.34 * Math.sin(Math.PI * Math.sqrt(u)), u * 1.75 - 0.25, 3.2, T]; }
    if (settle) v.gust = [0.05 * settle.k, 0.5, 9, T * 9]; else if (draught) v.gust = [draught.k * 0.052, draught.t / draught.d * 1.75 - 0.25, 2.2, T];
    /* what stands behind it */
    const l = [];
    if (at === 'home') {
      const c = S.center, [x, z] = onCloth(S, c.x + c.s / 2, c.y + c.s / 2), on = 1 - (fl ? Math.min(1, w * 3.4) : 0), k = up.v * on; if (k > 0.002) l.push({ x, z, s: c.s / HANG.px, k, cell: E.rel.cells.phi, front: r.front });
      if (walk) l.push({ x: walk.x, z: 1.45, s: 3.1, k: walk.k * on, cell: E.rel.cells.somebody, flat: 0.45, front: 0.02 });
      if (hand && hand.k > 0.002) l.push({ x: hand.x, z: hand.z, s: 1.75, k: hand.k * on, cell: E.rel.cells.hand, turn: hand.turn, flat: 0.8, front: -0.02 }); else if (tip.v > 0.002) l.push({ x: last.x, z: last.z, s: 1.15, k: tip.v * on, cell: E.rel.cells.finger, flat: 0.5, front: 0 });
    }
    if (r.plays && player.up > 0.004) { const p = player, q = r.plays; v.swell = [0.30 * p.k, q[0], q[1], q[2]]; if (!v.gust && p.t < 1.1) v.gust = [0.15 * p.g * (1 - p.t / 1.1), p.t / 1.1 * 1.75 - 0.25, 5, T]; }
    if (r.plays && player.hand && player.hand.k > 0.002) { const h = player.hand; l.push({ x: h.x, z: h.z, s: TALL(S) ? 0.9 : 1.15, k: h.k, cell: E.rel.cells.hand, turn: h.turn, flat: 0.8, front: -0.25 }); }
    if (l.length) v.reliefs = l; v.field = chamber && chamber.field; if (at !== 'home' && !l.length) v.forms = pics.filter((q) => q.up > 0.002 && q.high > 0).map((q) => (fl ? Object.assign({}, q, { up: q.up * (1 - Math.min(1, w * 2.4)) }) : q));
    /* by night there is one small lamp, and at home it is in the visitor's hand */
    if (night) {
      if (at === 'home') { const [x, z] = onCloth(S, lit.x, lit.y); const n = Math.min(1, (TALL(S) || S.phone ? 0.34 : 0.12) + 0.4 * S.center.s / HANG.px); v.lamp = [x, -n, z + 0.12 * n]; v.power = (n * n + 0.18) / 1.18; v.aim = [x * 0.9, 0, z - 0.06]; } else { v.lamp = r.lamp(S, lit.x / S.w, lit.y / S.h); v.aim = r.aim(v.lamp); v.power = r.power; }
      /* the lamp does not walk from its place in the room to the sheet in the air (on its way it would come so near to the one or the other thread that all of it lights up for a frame): it goes out where it stands (`glow`), and is lit again there. And
         the sheet in the air is no brighter than the ones that hang */
      if (fl && !through && w > 0.16) { v.lamp = air((lit.x / S.w - 0.5) * 1.39 * eye.asp, (0.5 - lit.y / S.h) * 1.48, -2.5); v.aim = vec.add(v.lamp, eye.f, 2); v.power = AIRY * (6.25 * h * h + 0.18) / 2 * U.smooth(0.16, 0.62, w); } else v.power = (v.power === undefined ? 1 : v.power) * glow.v;
    }
    return v;
  }
  const line = { s: 1, turn: 0, bend: 0, lod: 0, k: 0, near: 0, pool: 0, px: 0, py: 0 };
  /* the doors: shadows of things that somebody holds up behind the cloth. Far from it they are large and soft and lose themselves in its folds; when one is reached for it comes close */
  function doors(dt) {
    const o = [], on = ringed.v, k0 = S.phone ? 0.9 : S.h < 700 ? 0.82 : 1, soft = E.side < 1024 && S.px > 1.2 ? 2.9 : S.phone ? 2.2 : 1.9, m = V.marks().find((q) => q.name === 'door');
    if (on >= 0.004) S.doors.forEach((d, i) => { const f = foc[i].v, p = places[i] || (places[i] = {}), s = (LARGE[ids[i]] || 104) * k0 * (1 + 0.34 * f); Object.assign(p, { x: d.x, y: d.y, s, turn: turn[i] * (1 - f), bend: 1.5 - 1.05 * f, lod: Math.log2(256 / s) + soft * (1 - f), k: on * (0.95 + 0.05 * f), near: f, pool: 0 }); if (m && S.focus === i && f > 0.01) { p.pool = f * on; p.px = m.left + m.width / 2 - d.x; p.py = m.top + m.height / 2 - d.y; p.pw = m.width / 2 + 76; p.ph = m.height / 2 + 62; } o.push(p); });
    /* what plays has its line in the corner of the page. Here nothing is calm under it: it stands in the dark, as the name of a door does that is reached for */
    const l = S.route ? null : V.marks().find((q) => q.name === 'player'); if (V.fresh) heard.set(l ? 1 : 0); else heard.at(l ? 1 : 0, dt); { const o = heard.v > 0.3; if (o !== was.heard) { was.heard = o; root.toggleAttribute('data-heard', o); } } if (l) Object.assign(line, { x: l.left + l.width / 2, y: l.top + l.height / 2, pw: l.width * 0.75 + 44, ph: l.height / 2 + 62 }); if (heard.v > 0.004) { line.pool = heard.v; o.push(line); }
    return o;
  }
  /* what plays is under the sheet, and it draws breath with what is heard: the louder it is, the further the cloth stands off. Every blow goes through the cloth as a ripple. And after a while somebody puts a hand to it from inside */
  const player = { up: 0, k: 0, was: 0, t: 9, g: 0, long: 0, hand: null };
  function plays(S, dt) {
    let on = false, a = 0; try { const p = window.AphesisMusic && window.AphesisMusic.player, s = window.Aphesis.Sound && window.Aphesis.Sound.level(); on = !!(p && p.playing); a = s ? Math.min(1, (s.peak || 0) * 0.7 + (s.rms || 0) * 1.6) : 0; } catch (e) { /* nothing plays */ }
    const p = player; if (!on && p.up <= 0.004 && !p.hand) { p.up = p.k = 0; return false; } p.up += ((on ? 1 : 0) - p.up) * (1 - Math.pow(on ? 0.12 : 0.22, dt));
    const hit = on && a - p.was > 0.07 && p.t > 0.4; if (hit) { p.t = 0; p.g = Math.min(1, 0.35 + (a - p.was) * 1.6); } p.t += dt; p.was += (a - p.was) * (1 - Math.pow(a > p.was ? 0.0004 : 0.22, dt)); p.k += (p.up * (0.22 + 0.10 * Math.sin(T * 0.9) + 0.68 * Math.min(1, p.was * 1.2)) - p.k) * (1 - Math.pow(0.02, dt));
    p.long = on ? p.long + dt : Math.max(0, p.long - dt * 4); if (p.long > 11 && !p.hand) { p.long = -14 - rng() * 20; p.hand = { t: 0, x: -0.54 + rng() * 0.08, z: 1.50 + rng() * 0.16, turn: (rng() - 0.5) * 0.7, k: 0 }; }
    if (p.hand) { const h = p.hand; h.t += dt; h.k = U.smooth(0, 1.5, h.t) * (1 - U.smooth(3.4, 5.4, h.t)) * (0.94 + 0.12 * p.was); if (h.t > 5.4) p.hand = null; } return true;
  }
  const boxOf = (p) => { const r = p.s * 0.62; let b = [p.x - r, p.y - r, p.x + r, p.y + r]; if (p.pool) b = [Math.min(b[0], p.x + p.px - p.pw), Math.min(b[1], p.y + p.py - p.ph), Math.max(b[2], p.x + p.px + p.pw), Math.max(b[3], p.y + p.py + p.ph)]; return b; };
  /* pictures lie under the sheet, and have lain there for years: they stand out of it, and a little of them has come through. How high they stand goes with their size; how much has come through, by day and by night */
  const FORM = { leaf: [0.9, 0.26, 0.5], cover: [0.9, 0.34, 0.5], figure: [1, 0.3, 0.5] };
  /* where a picture is that lies on a sheet of its own, and not where the site has a place for it */
  const lying = (p) => { const r = ROOMS[at], q = r.lies; if (!q || p.kind !== 'leaf') return null; const [x0, y0] = r.eye.at(S, q[0], q[1]), [x1, y1] = r.eye.at(S, q[2], q[3]), a = p.box.w / p.box.h, w = Math.min(x1 - x0, (y1 - y0) * a), h = w / a; return { x: (x0 + x1 - w) / 2, y: (y0 + y1 - h) / 2, w, h }; };
  function prints(now, dt, calm) {
    /* a chamber, or a picture that somebody opens, lies under this sheet and no other: while one falls towards it there is nothing yet, and nothing any more once one has left it (k-below.js) */
    const q = at === 'shown' ? V.pictures.filter((p) => WHOLE.includes(p.kind) && p.k > 0.002) : []; chamber = deep.now(q.find((p) => !p.over), q.find((p) => p.over), now, dt, calm); if (chamber) return chamber.prints;
    /* (on a tall page the cover of what plays has its place among the words, where the cloth has gone out: `free`. There it is a print and nothing else, as the small pictures are) */
    const l = []; for (const p of V.pictures) { if (p.k <= 0.002 || l.length > 1 || WHOLE.includes(p.kind)) continue; const c = ROOMS[at].lies ? null : p.clip, b = lying(p) || p.box, f = FORM[p.kind] || FORM.leaf, z = Math.sqrt(b.w * b.h), u = U.smooth(0, 1, p.k), free = p.kind === 'cover' && TALL(S); l.push({ tex: G.picture(p, 7 + l.length, { mono: true }), box: b, up: free ? 0 : u, high: (10 + 0.075 * z) * f[0], fine: Math.log2(Math.max(0.55, z / 620)), k: u * Math.min(1.1, p.gain) * (free ? 0.94 : f[1] + (f[2] - f[1]) * S.night), lo: 0.05 + 0.4 * (1 - p.k), span: 0.8, bend: 0.012, clip: free ? BAND(S) : c, worn: 0.11 * Math.min(b.w, b.h), v: p.version, free, p }); }
    return l;
  }

  /* the lines of the wall lie on the cloth where they like, and it is calm under each of them by the time one can read it. Each is said by one of those who stand there (f-rooms.js), and what one has written oneself by whoever has come to stand in
     the middle */
  const under = new Map(), says = new WeakMap(); let underAt = -1e9, told = null;
  function lines(S, now, dt, calm) {
    if (now - underAt > 150) { underAt = now; const on = new Set(V.find('#lines .line-text')); ROW.mine = false; for (const el of on) { const r = el.getBoundingClientRect(), e = el.closest('.line'), own = !!e && e.classList.contains('mine'); if (own) ROW.mine = true; if (e && !says.has(e)) { const i = own ? 3 : ROW.near(S, r.left + r.width / 2, el.textContent.length); says.set(e, i); ROW.say(i, 0.7 + 0.3 * (el.textContent.length % 5) / 4); } under.set(el, Object.assign(under.get(el) || { k: 0 }, { left: r.left, top: r.top + S.oy, width: r.width, height: r.height, near: 9, far: 58 })); } for (const [el, q] of under) q.on = on.has(el); const f = V.find('#line')[0], n = f && f.value ? f.value.trim().length : 0; ROW.writes = n ? 0.16 + 0.44 * Math.min(1, n / 26) : 0; }
    for (const [el, q] of under) { q.k = calm ? +q.on : U.clamp(q.k + (q.on ? dt / 2.2 : -dt / 1.4), 0, 1); if (!q.on && q.k <= 0) under.delete(el); } return [...under.values()];
  }

  /* the words, as places where the cloth is calm: line by line, each as wide as it is, measured from the corner of its block. The name of the room is a shadow on the cloth and needs no calm; its other name does, and stands
     far from it on a tall page (`far`) */
  const rows = new WeakMap(), ROLL = { book: '#leaf', archive: '#scroller', forum: '#scroller', music: '.m-pane' }; let wordsWas = null, slidAt = 0, counted = 0;
  function linesOf(el, r) {
    /* (what has been typed into a field, or what stands in it until then, is no text of the page: it is looked for) */
    const said = (f) => f.value || f.placeholder || '', typed = [...el.querySelectorAll('input,textarea')].filter((f) => said(f) && f.offsetWidth && !/range|checkbox|radio|file/.test(f.type)), key = Math.round(r.width) + 'x' + Math.round(r.height) + ':' + el.textContent.length + typed.map((f) => ',' + said(f).length).join('') + (V.marks().some((q) => q.name === 'player') ? '+' : ''); let q = rows.get(el); if (q && q.key === key) return q.list; const b = el.getBoundingClientRect(), list = [], w = document.createTreeWalker(el, NodeFilter.SHOW_TEXT), g = document.createRange();
    for (let n = w.nextNode(); n && list.length < 500; n = w.nextNode()) {
      const e = n.parentElement; if (!n.data.trim() || !e || e.closest('.sr') || (e.closest('h1:not(.post-title),.m-title') && !e.closest('.gloss'))) continue; g.selectNodeContents(n);
      for (const c of g.getClientRects()) { if (c.width < 2 || c.height < 2) continue; const p = list[list.length - 1], x = c.left - b.left, y = c.top - b.top; if (p && Math.abs(p.y + p.h / 2 - y - c.height / 2) < 7 && x >= p.x && x - p.x - p.w < 60) p.w = Math.max(p.w, x + c.width - p.x); else list.push({ x, y, w: c.width, h: c.height, far: !!e.closest('.gloss,.gloss-title,.m-gloss') }); }
    }
    for (const f of typed) { const c = f.getBoundingClientRect(); list.push({ x: c.left - b.left, y: c.top - b.top, w: Math.min(c.width, said(f).length * parseFloat(getComputedStyle(f).fontSize) * 0.46 + 6), h: c.height, far: false }); }
    /* (the player's small signs are read as well, and so is how loud it is) */
    if (r.k === 'deck') for (const f of el.querySelectorAll('.m-ctl button,.m-modes button,.m-vol button,.m-vol .s-track')) { const c = f.getBoundingClientRect(); if (c.width > 2) list.push({ x: c.left - b.left - 3, y: c.top - b.top - 3, w: c.width + 6, h: c.height + 6, far: false }); }
    /* (and by night, when they are light themselves, the forum's small pictures: `pic`) */
    if (S.route === 'forum') for (const f of el.querySelectorAll('.row .thumb,.pic .open')) { const c = f.getBoundingClientRect(); if (c.width > 2) list.push({ x: c.left - b.left, y: c.top - b.top, w: c.width, h: c.height, far: false, pic: true }); }
    list.n = ++counted; rows.set(el, { key, list }); return list;
  }
  /* what is scrolled has one calm place, and that stands still however far one has read: as wide as the lines are anywhere, as high as the opening one sees them through. (Line by line it would go up the page with them, and
     every fold between two of them would open and shut under the eyes of whoever reads) */
  const bands = new WeakMap();
  function bandsOf(l) {
    let q = bands.get(l); if (q) return q; q = []; for (const r of l.filter((r) => !r.far).sort((a, b) => a.x - b.x)) { const p = q[q.length - 1]; if (p && r.x - p.x - p.w < 48) p.w = Math.max(p.w, r.x + r.w - p.x); else q.push({ x: r.x, w: r.w }); } bands.set(l, q); return q;
  }
  /* where the foot of the cloth is in the dark, and the site's own signs with it: at home, in the chambers, and under the head at the gate where it takes the whole breadth of the page */
  const dusk = () => !S.route || (at === 'shown' && !!S.chamber) || (S.route === 'gate' && at !== 'desk' && (TALL(S) || V.gate.step() === 'two'));
  /* (words that are being left take their calm with them: nobody reads them any more, and while the sheet is thrown they would stand in it as pale holes) */
  const host = document.getElementById('aph-host'), NONE = [], leaves = () => !!(host && host.inert);
  function calmUnder(S, now, dt, calm) {
    const gone = leaves(), w = gone ? NONE : V.words(), of = ROOMS[at].calm || CALM, o = [], add = (left, top, width, height, c, k) => { if (width > 1 && height > 1 && top < S.h + c[1] && top + height > -c[1]) o.push({ left, top, width, height, near: c[0], far: c[1], k }); }, tall = TALL(S) && ROOMS[at].follow;
    if (w !== wordsWas) { wordsWas = w; slidAt = S.scroll || 0; for (const r of w) if (r.el) { const b = r.el.getBoundingClientRect(), p = !tall && S.scrolls && ROLL[S.route] && r.el.closest(ROLL[S.route]), q = p && p.getBoundingClientRect(); r.X = b.left; r.Y = b.top + S.oy; r.pane = q ? [q.top + S.oy, q.height] : null; } }
    const shut = !!(chamber && chamber.shut); let ids = (shut ? 'shut' : at) + (gone ? ' left' : ''); const d = dusk(); for (const r of w) {
      const c = of(r, d, S.night); if (!c) continue; const l = r.el ? linesOf(r.el, r) : null; ids += '|' + (l ? l.n : r.k);
      /* (on a tall page all that is below the picture is calm, and goes away upwards with the words: see below. Only the other name of the room stands above that, and the way to the contents of the book, which stays where it is when the cloth goes by under it) */
      if (tall && r.k === 'foot') { for (const q of l) add(r.X + q.x, r.Y + q.y, q.w, q.h, [6, 44]); continue; }
      if (tall) { if (l) for (const q of l) if (q.far) add(r.X + q.x, r.Y - (S.scroll || 0) + slidAt + q.y, q.w, q.h, c); continue; }
      if (!l || !l.length) { if (r.k !== 'title') add(r.left, r.top, r.width, r.height, c); continue; }
      if (r.pane) for (const q of bandsOf(l)) add(r.X + q.x, r.pane[0], q.w, r.pane[1], c, 1 - (1 - S.night) * (ROOMS[at].trace || 0)); else for (const q of l) { if (q.pic && S.night < 0.01) continue; const m = r.Y + q.y + q.h / 2 - r.top; if (q.far || (m > -30 && m < r.height + 30)) add(r.X + q.x, r.Y + q.y, q.w, q.h, c); }
    }
    /* by night the lamp stands on the instrument, and what one plays with lies on its cloth: that part of it goes into the dark whole, or the small signs would be lost in the light between the words */
    const dk = S.night > 0.01 && !TALL(S) ? w.find((r) => r.k === 'deck' && r.el) : null, dl = dk ? linesOf(dk.el, dk) : []; if (dl.length > 2) { const x0 = Math.min(...dl.map((q) => q.x)), y0 = Math.min(...dl.map((q) => q.y)); add(dk.X + x0, dk.Y + y0, Math.max(...dl.map((q) => q.x + q.w)) - x0, Math.max(...dl.map((q) => q.y + q.h)) - y0, [8 - 90 * (1 - S.night), 74 - 74 * (1 - S.night)]); }
    /* and the name of the book lies across the upper edge of a cloth that is lit: the lamp does not reach into that corner, or each of its letters would be light at the head and black at the foot */
    if (S.night > 0.01 && at === 'book' && names.at) { const n = names.at, a = n.width * 0.92 + 40, b = n.height + 26; o.push({ left: n.left + n.width * 0.33 - a, top: n.top - 16 - b, width: 2 * a, height: 2 * b, near: 14 - 100 * (1 - S.night), far: 84 * S.night, oval: true }); }
    /* on a tall page the words begin where the picture ends, and the lamp does not reach down to them */
    if (!gone && TALL(S) && ROOMS[at].follow) { const [up, far] = ROOMS[at].ends || [0, 110]; add(-60, LEAD.top - LEAD.y - up, S.w + 120, S.h * 1.4, [0, far]); }
    /* the φ and the signs have no places of their own: they stand in the corners of the page, and it is the corners into which the cloth fades by day, and which the light does not reach by night */
    const n = S.night, X1 = S.w + 120, Y1 = S.h + 120;
    for (const r of V.marks()) {
      const c = of(r, d); if (!c || !S.route || (r.name === 'seal' && shut && n < 0.01)) continue;   /* (on the way home the φ has left its corner, and the signs stand in the dark that comes up there: what is calm would be a pale box in it) */ if (c[1] < 20) { add(r.left, r.top, r.width, r.height, c); continue; }
      const [x0, y0, x1, y1] = r.name === 'seal' ? [-120, -120, r.left + r.width * 0.6, r.top + r.height * 0.6] : r.name === 'senses' ? [-120, r.top + r.height * 0.5, r.left + r.width, Y1] : r.name === 'passage' ? [r.left, r.top + r.height * 0.3, X1, Y1] : [r.left, r.top, r.left + r.width, r.top + r.height];
      add(x0, y0, x1 - x0, y1 - y0, [0, c[1] * 2.1 * (1 - n) + (r.name === 'seal' ? 150 : 118) * n]);
    }
    calmUnder.of = ids; return S.route === 'wall' ? o.concat(lines(S, now, dt, calm)) : o;
  }

  /* where the words begin on a tall page, and so how far what is above them has gone away upwards with them */
  const below = U.mover(0, 700); let headed = null;
  const page = () => { LEAD.top = Math.round(Math.min(S.h * 0.5, S.w * 1.08)); root.style.setProperty('--sh-top', LEAD.top + 'px'); };
  function lead(S, dt, calm) {
    if (!TALL(S) || !ROOMS[at].follow) return LEAD.y = 0;
    /* (what is being left stays as far up as it has gone, and what comes next hangs at its place before its words are there) */
    if (!S.route || leaves()) return LEAD.room === at ? LEAD.y : LEAD.y = 0; const n = names.at, w = V.words().find((q) => q.k === 'column'), e = n || !w ? null : w.el; let y = LEAD.y;
    if (n) y = LEAD.top - n.top - n.height; else if (e) { const r = e.getBoundingClientRect(); y = LEAD.top - (r.top + S.oy + (parseFloat(getComputedStyle(e).paddingTop) || 0)); }
    /* from one page of a room to the next it does not jump */
    if (LEAD.room !== at) { LEAD.room = at; headed = null; } const k = n ? 'name' : e; if (k !== headed || (n && y < 1 && LEAD.at > 160)) { below.set(headed === null || calm ? 0 : LEAD.y - y); headed = k; } below.at(0, dt); LEAD.at = y; return LEAD.y = Math.round((y + below.v) * 4) / 4;
  }

  /* whoever scrolls: four fingers hold the sheet by the edge of the page, as far down as it has been read, and let go a second after it has come to rest */
  const grip = { k: M(0, 340), y: 0, s: 0, in: null, last: -9e9, lean: 0, v: new Float32Array(4), was: null };
  function held(S, dt, now, calm) {
    const s = S.scroll || 0, d = s - grip.s; if (grip.in !== S.route) { grip.in = S.route; grip.last = -9e9; } else if (d) { grip.last = now; if (!calm) grip.lean = U.clamp(grip.lean + d * 0.004, -0.34, 0.34); } grip.s = s; grip.lean *= Math.pow(0.02, dt);
    grip.k.at(S.route && !V.moving && (now - grip.last < 1000 || (S.scrolls && S.ptr.seen && !S.phone && S.ptr.x > S.w - 24)) ? 1 : 0, dt); const k = grip.k.v; if (k > 0.004 && S.route && !leaves()) { const top = 74, y = top + S.scrollK * (S.h - 2 * top); grip.y = y; } /* (a page that is left it lets go where it holds it) */ const v = grip.v, o = k > 0.004 ? [S.w + 1, grip.y, k, grip.lean] : [0, 0, 0, 0], same = o.every((n, i) => Math.abs(n - v[i]) < (i === 1 ? 0.2 : 0.004)); if (same) return null; v.set(o);
    const b = k > 0.004 ? [S.w - 44, grip.y - 54, S.w, grip.y + 54] : null, a = grip.was; grip.was = b; return [a, b].filter(Boolean);
  }

  /* into a room: its sheet is in the shape that it has at this moment, and not in the one of the room before */
  const enter = (r, calm) => { at = r; if (r === 'gate') stage = VEILED.s = 0; /* (its page is not there yet: the head comes with its mouth shut, and draws breath once the sheet lies on it) */ else if (ROOMS[r].stage) stage = ROOMS[r].stage(S, T, 0, calm); };
  function frame(S, dt, now) {
    T += dt; { const q = S.ptr.seen ? 'translate(' + S.ptr.x.toFixed(1) + 'px,' + (S.ptr.y - S.oy).toFixed(1) + 'px)' : 'translate(-99px,-99px)'; if (q !== dotAt) dot.style.transform = dotAt = q; } const want = roomOf(S), calm = V.calm || V.hold, whole = calm || V.fresh; let tone = false, all = false, slow = false; tick++;
    /* ---------- the sheet on its way ---------- */
    /* (`whole`: on a page that comes with this world and is still being uncovered nothing arrives: it is there) */
    if (S.route !== was.route) { if (was.route === 'archive') NEARER.on = !NEARER.on; was.route = S.route; }
    if (!fl && want !== at) { if (whole) { settle = draught = null; if (sheetOf(want)) { enter(want, calm); tone = true; } else E.sheet && more(want); } else { fl = { to: want, t: 0, x: 0, y: 0, w: 0, side: rng() < 0.5 ? 1 : 0, over: false, hole: at === 'descent' && want === 'shown' ? SINK : at === 'shown' && want === 'descent' ? RISE : null, s: 0, k: 1 }; more(want); } }
    if (fl) {
      if (!fl.over && fl.to !== want) { fl.to = want; more(want); } fl.t += dt * 1000; const [up1, down1] = fl.hole || [UP, DOWN];
      if (!fl.over && fl.t >= up1) { if (sheetOf(fl.to)) { fl.over = true; fl.t = 0; settle = draught = null; if (fl.to === 'descent' && fl.hole) DRAWN.v = 3.4; enter(fl.to, calm); } else fl.t = up1; }
      if (fl.hole) {
        const u = Math.min(1, fl.t / (fl.over ? down1 : up1)), low = ROOMS[at].hole; DRAWN.down = low && !fl.over ? U.smooth(0, 0.28, u) : 0; fl.s = low ? (fl.over ? 1 - U.smooth(0, 1, Math.sqrt(u)) : u * u * (1.6 - 0.6 * u)) : 0; fl.k = fl.over ? U.smooth(0, low ? 0.4 : 1, u) : 1 - U.smooth(low ? 0.7 : 0, 1, u); if (fl.over && u >= 1) fl = null;
      } else if (fl.over) { fl.x = 1; fl.y = Math.min(1, fl.t / DOWN); fl.w = 1 - U.smooth(0.1, 0.95, fl.y); if (fl.y >= 1) { fl = null; settle = { t: 0, k: 0, soft: 0.16 }; } } else { fl.x = Math.min(1, fl.t / UP); fl.w = U.smooth(0, 0.9, fl.x); } tone = true;
    }
    /* (the lamp in the room: it is out before the sheet has left its place, and comes back once the next one lies there) */
    { const g = glow.v; if (whole) glow.set(1); else if (fl && !fl.hole && (!fl.over || fl.w > 0.16)) glow.set(fl.over ? 0 : Math.min(g, 1 - U.smooth(0, 0.16, fl.w))); else glow.at(1, dt); if (glow.v !== g && S.night > 0.002) tone = true; }
    /* (once it lies there it shivers a little, and that begins softly: only a wrong word at the gate is a jolt) */
    if (settle) { settle.t += dt; settle.k = Math.pow(Math.max(0, 1 - settle.t / 0.9), 2) * (settle.soft ? U.smooth(0, settle.soft, settle.t) : 1); if (settle.t >= 0.9) settle = null; tone = true; }
    /* ---------- what happens by itself ---------- */
    const home = at === 'home' && !fl && !S.route, k0 = up.v; up.at(S.ring || S.route || was.up ? 1 : 0, dt); if (S.ring || S.route) was.up = 1; /* (whoever comes home from a room finds the φ in the cloth, also the first time) */ if (Math.abs(up.v - k0) > 1e-4) tone = true;
    if (home && !calm) {
      if (!draught && T > next) draught = { t: 0, d: 3.4, k: 0 }; if (draught) { draught.t += dt; draught.k = Math.sin(Math.PI * Math.min(1, draught.t / draught.d)); if (draught.t >= draught.d) { draught = null; next = T + 16 + rng() * 26; } tone = true; }
      if (!walk && T > walkAt) walk = { t: 0, d: 17, dir: rng() < 0.5 ? 1 : -1, x: 0, k: 0 }; if (walk) { walk.t += dt; const u = walk.t / walk.d, e = S.w / HANG.px / 2 + 1.4; walk.x = HANG.x + walk.dir * (u * 2 - 1) * e; walk.k = 0.62 * U.smooth(0, 0.16, u) * U.smooth(1, 0.84, u) * (1 + 0.10 * Math.sin(walk.t * 5.1)); if (u >= 1) { walk = null; walkAt = T + 90 + rng() * 120; } tone = true; }
    }
    if (hand) { hand.t += dt; hand.k = U.smooth(0, 0.22, hand.t) * (1 - U.smooth(0.55, 1.7, hand.t)); if (hand.t > 1.7) hand = null; tone = true; }
    if (ROOMS[at].stage && (!fl || fl.hole)) { const n = ROOMS[at].stage(S, T, dt, whole); if (Math.abs(n - stage) > 1e-3) { stage = n; slow = true; } }
    if (at === 'gate') { if (VEILED.look(S, dt, whole)) tone = true; const no = V.gate.wrong(); if (no && !was.no && !fl && !calm) settle = { t: 0, k: 1.3 }; was.no = no; }
    if (ROOMS[at].plays && !fl && plays(S, dt)) slow = true;
    /* ---------- the visitor ---------- */
    const p = S.ptr, night = S.night > 0.002, ph = TALL(S) || S.phone, e = calm ? 1 : 1 - Math.pow(0.0009, dt); if (p.seen && (p.x !== spot.x || p.y !== spot.y)) { spot.x = p.x; spot.y = p.y; moved = T; }
    if (night) {
      /* nobody carries the lamp on a page that is touched and not pointed at: it goes round by itself, past every door, until a finger calls it */
      let gx = S.center.x + S.center.s * 0.30, gy = S.center.y + S.center.s * 0.34;
      /* (in a chamber it is held where it is wanted, and goes with whoever is there no further than an arm reaches) */
      const own = chamber && chamber.lamp; if (own) { HELD.far = own.far; HELD.k = own.k; gx = own.x; gy = own.y; if (p.seen && !ph) { gx += U.clamp((p.x - gx) * 0.3, -S.w * 0.14, S.w * 0.14); gy += U.clamp((p.y - gy) * 0.3, -S.h * 0.14, S.h * 0.14); } }
      else if (at === 'shown') { const b = pics.length ? pics[pics.length - 1].box : { x: S.w * 0.06, y: S.h * 0.2, w: S.w * 0.88, h: S.h * 0.44 }; HELD.to(S, b); gx = S.w * 0.2; gy = S.h * 0.3; if (ph && !p.down) { if (!calm) round += dt * 0.34; gx = b.x + b.w * (0.5 + 0.48 * Math.cos(round)); gy = b.y + b.h * (0.46 + 0.44 * Math.sin(round)); } } if (own || (ph && at === 'shown' && !p.down)) { /* where the chamber wants it; or round the picture that lies there */ } else if (ph && !S.route) { if (p.seen && (p.down || T - moved < 6)) { gx = p.x; gy = p.y; } else { if (!calm) round += dt * 0.27; const l = V.ellipse(); gx = l.cx + Math.cos(round) * l.rx * 0.62; gy = l.cy + Math.sin(round) * l.ry * 0.72; } } else if (ROOMS[at].row && (ph ? T - moved > 5 : !p.seen)) [gx, gy] = ROW.at(S, ROW.who); else if (p.seen) { gx = p.x; gy = p.y; } const dx = gx - lit.x, dy = gy - lit.y; if (Math.abs(dx) + Math.abs(dy) > 0.6) { lit.x += dx * e; lit.y += dy * e; tone = true; } }
    const t0 = tip.v; tip.at(home && !night && !ph && p.seen && !calm && T - moved < 1.5 && S.focus < 0 && !(V.chooser && V.chooser.on) ? 1 : 0, dt); let part = null;
    if (tip.v > 0.002 || t0 > 0.002) { const [x, z] = onCloth(S, p.x, p.y), k = t0 <= 0.002 ? 1 : 1 - Math.pow(0.00002, dt), nx = last.x + (x - last.x) * k, nz = last.z + (z - last.z) * k; if (Math.abs(nx - last.x) + Math.abs(nz - last.z) > 0.002 || Math.abs(tip.v - t0) > 1e-3) { const q = HANG.px, b = (X, Z) => [S.w / 2 + (X - HANG.x - 0.62) * q, S.h / 2 - (Z + 0.62 - HANG.z) * q, S.w / 2 + (X - HANG.x + 0.62) * q, S.h / 2 - (Z - 0.62 - HANG.z) * q], a = b(last.x, last.z), c = b(nx, nz); part = [Math.min(a[0], c[0]), Math.min(a[1], c[1]), Math.max(a[2], c[2]), Math.max(a[3], c[3])]; last.x = nx; last.z = nz; } }
    /* ---------- the print ---------- */
    { const r = S.ring && !S.route && !(V.chooser && V.chooser.on) ? 1 : 0; if (V.fresh) ringed.set(r); else ringed.at(r, dt); } foc.forEach((m, i) => m.at(S.focus === i && ringed.v > 0.01 ? 1 : 0, dt)); { const d = dusk(), q = d || !!(fl && fl.hole && fl.k < 0.6); if (q !== was.dusk) { was.dusk = q; root.toggleAttribute('data-dusk', q); } if (S.route !== was.off) { was.off = S.route; root.toggleAttribute('data-off', !!S.route); } if (V.fresh) foot.set(d ? 1 : 0); else foot.at(d ? 1 : 0, dt); }
    const ds = doors(dt), pr = prints(now, dt, calm), only = [];
    if (night !== !!was.lamp) { was.lamp = night; tone = true; } if (S.night !== was.night || foot.v !== was.foot) { was.night = S.night; was.foot = foot.v; all = true; }
    const pk = pr.map((q) => [q.p.id, q.v, q.k.toFixed(3), q.lo.toFixed(3), q.high.toFixed(1), q.box.x.toFixed(1), q.box.y.toFixed(1), q.box.w.toFixed(1), q.clip ? q.clip.y.toFixed(1) : ''].join()).join('|'); if (pk !== was.pk) { was.pk = pk; all = tone = true; } pics = pr; { const s = !!(chamber && chamber.shut); if (s !== was.shut) { was.shut = s; root.toggleAttribute('data-shut', s); } } if (chamber) { const f = chamber.field, n = (l) => (l || []).map((v) => v.toFixed(2)).join(), a = n(f.at) + n(f.dent) + f.flat.toFixed(2), b = n(f.stain) + n(f.pool) + n(f.glow); if (a !== was.ua) { was.ua = a; tone = true; } if (b !== was.ub) { was.ub = b; all = true; } if (chamber.drawn !== was.un) { was.un = chamber.drawn; if (chamber.where) part = chamber.where; } } const nm = names.now(now, dt, whole, (!!fl && !fl.over) || leaves() || opened()); if (names.other(nm)) { if (nm && names.small) only.push(names.small); else all = true; } { const s = (S.scroll || 0) > 5; if (s !== was.slid) { was.slid = s; root.toggleAttribute('data-slid', s); } } const sm = at === 'gate' ? seam.now(dt, whole, !!fl) : null; if (seam.other(sm)) all = true;
    const slide = lead(S, dt, calm); if (slide !== was.slide) { was.slide = slide; tone = true; }
    if (S.route || at !== 'home') { const c = calmUnder(S, now, dt, whole); if (E.quiet(c, calmUnder.of, dt, whole ? 0 : leaves() ? 360 : 700, slide)) all = true; }
    /* (the dark at the foot is as high as what is written there: two lines, on a phone three. For a passage that is longer it rises, and in the chambers it does when there is a word to be said) */
    /* (and what is calm on the cloth goes with the words, when that is taken up, and comes when it lies there, or it would stand as a pale box in what flies past) */
    const dim = !fl ? 1 : fl.hole ? U.smooth(0.35, 0.95, fl.k) : 1 - (fl.over ? U.smooth(0.05, 0.5, fl.w) : U.smooth(0, 260, fl.t)), low = lower.at(at === 'shown' && V.hint.said ? 1 : 0, dt), said = foot.v > 0 && V.marks().find((q) => q.name === 'passage'), higher = taller.at(said ? Math.max(0, said.height - (S.phone ? 66 : 44)) : 0, dt), calmK = S.route ? S.secK : at === 'home' ? 0 : S.secK; if (calmK !== was.calmK || low !== was.low || higher !== was.higher) { was.calmK = calmK; was.low = low; was.higher = higher; all = true; }
    ds.forEach((q) => { const b = q.box; if (!b || Math.abs(b[0] - (q.x - q.s * 0.62)) + Math.abs(b[1] - (q.y - q.s * 0.62)) > 0.34 || q.f !== q.near || q.on !== ringed.v || q.p0 !== q.pool) { const n = boxOf(q), o = q.was || n; only.push([Math.min(n[0], o[0]) - 2, Math.min(n[1], o[1]) - 2, Math.max(n[2], o[2]) + 2, Math.max(n[3], o[3]) + 2]); q.box = [q.x - q.s * 0.62, q.y - q.s * 0.62]; q.was = n; q.f = q.near; q.on = ringed.v; q.p0 = q.pool; } });
    { const b = held(S, dt, now, calm); if (b) only.push(...b); }
    if (ds.length < was.ds) all = true; was.ds = ds.length;
    if (E.dirty) { tone = true; E.dirty = 0; } if (first) { first = false; tone = true; }
    if (slow) was.slow = true; if (was.slow && !(tick & 1) && !fl) { tone = true; was.slow = false; }
    if (tone) { E.tone(look(dt)); all = true; } else if (part) { E.tone(look(dt), part); only.push(part); }
    if (all || only.length) E.print({ night: S.night, foot: S.phone ? [84 + 126 * low + higher, 150 + 148 * low + higher, foot.v] : [60 + 100 * low + higher, 120 + 94 * low + higher, foot.v], calm: [calmK * 0.9 * dim, calmK * 0.985 * dim], shadows: ds, sil, prints: pr, field: chamber && chamber.field, name: nm, seam: sm, slide, grip: grip.v, only: all ? null : only });
    for (const p of V.pictures) p.drawn(); small.look(now);
  }
  /* a sheet that is wanted now and is not there yet */
  const asked = new Set(); const all4 = (r) => [ROOMS[r].sheet].concat(ROOMS[r].stages || []).filter((n, i, l) => HERE.sheets[n] && l.indexOf(n) === i);
  function more(r) { for (const n of all4(r)) { if (E.sheets.has(n) || asked.has(n)) continue; asked.add(n); const j = V.work(E.sheet(n), { now: true }); j.done.catch(() => asked.delete(n)); } }
  page(); enter(at, V.calm || V.fresh);
  return {
    frame,
    resize() { page(); E.size(); },
    press(e) { if (at !== 'home' || fl || S.route || V.calm || S.focus >= 0) return; const [x, z] = onCloth(S, S.ptr.x, S.ptr.y); hand = { t: 0, k: 0, x, z, turn: (rng() - 0.5) * 0.7 }; },
    still(x, w, h) { x.drawImage(E.cv, 0, 0, w, h); },
    spot: (p, u, v) => deep.spot(p, u, v),
    *later() { for (const r of Object.keys(ROOMS)) for (const n of all4(r)) if (!E.sheets.has(n)) { yield* E.sheet(n); yield 0; } },
    destroy() { root.removeAttribute('data-shade'); root.removeAttribute('data-slid'); root.removeAttribute('data-dusk'); root.removeAttribute('data-off'); root.removeAttribute('data-heard'); root.removeAttribute('data-shut'); root.style.removeProperty('--sh-top'); removeEventListener('pointermove', point); removeEventListener('input', wrote); removeEventListener('aph:world', put); if (S.route === 'wall') addEventListener('aph:world', field, { once: true }); dot.remove(); names.end(); small.end(); deep.end(); E.end(); },
  };
}

V.define('shade', { marks: ['shade', 'dusk', 'off', 'heard', 'slid', 'shut'],
  css: CSS, icons: SIGNS, sound: SOUND, nightMs: 2600, turn: 0.62,
  brush: cut.brush, stipple: cut.stipple, senses: { eye: HOLES, ear: EARS }, handIcon: () => '<path fill-rule="evenodd" d="' + HANDS + '"/>',
  takes: (kind) => !document.documentElement.classList.contains('v-flat') && TAKEN.includes(kind), pictureMs: { leaf: [2600, 1300], chamber: [3000, 1800] },
  passages: (own) => SAID.concat(own), hint: { ink: '--sh-hand', rim: '--sh-round', wide: 6.5 }, veil: FALLS, world: World,
});
