/* uses: ink, pen */
/* hum: a street of poles and cables on a white afternoon. Everything here is wired to everything else, and it hums */
const LOOK = { paper: U.rgb('#fbf7f3'), tone: U.rgb('#a79489'), ink: U.rgb('#201c19'), accent: U.rgb('#bc1913'), nightPaper: U.rgb('#05081f'), nightInk: U.rgb('#bcd2ff'), nightAccent: U.rgb('#ff3a2c'), grey: 0.5, weight: 7 };

/* the places where every word stands on something; elsewhere the drawing stops round them */
const ROOMS = new Set(['book', 'experimental', 'descent', 'archive', 'wall', 'music', 'gate']);
/* where the light of the night comes from: at home from behind the φ, in the rooms from what is on in them */
const lamp = (S, c, sec) => { const h = [c.x + c.s / 2, c.y + c.s / 2, S.h * 0.62], to = sec === 'gate' ? [...gateLamp().slice(0, 2), S.h * 0.8] : UP(S) ? { book: [S.w * 0.5, S.h * 0.67, S.h * 0.55], archive: [S.w * 0.5, S.h * 0.4, S.h * 0.5], wall: [S.w * 0.5, S.h * 0.4, S.h * 0.6], forum: [S.w * 0.5, S.h * 0.4, S.h * 0.9], music: [S.w * 0.5, S.h * 0.2, S.h * 0.8] }[sec] : { book: [S.w * 0.745, S.h * 0.5, S.h * 0.78], archive: [S.w * 0.5, S.h * 0.367, S.h * 0.6], forum: [S.w * 0.5, S.h * 0.4, S.h * 1.05], music: [S.w * 0.55, S.h * 0.2, S.h * 0.95] }[sec]; return to ? h.map((v, i) => lerp(v, to[i], S.secK)) : h; };

V.define('hum', {
  css: CSS, icons: ICONS, seal: SEAL, sound: SOUND, nightMs: 2300, turn: [0.3, 0.5], veil: REWIRE, hint: { ink: '--live2', rim: '--bg', wide: 6.5 }, takes: ['chamber', 'leaf', 'figure', 'cover', 'viewer'],
  /* the door of the descent: a socket. The black is on the wall, this is only its red, printed a little off */
  door(st) {
    const L = (l, w) => Pen.band(l, w, 0.1), R = (x, y, X, Y, w) => L([[x, y], [X, y], [X, Y], [x, Y], [x, y]], w), o = (x, y, r, w) => L(Array.from({ length: 19 }, (_, i) => [x + Math.cos(i / 18 * 6.283) * r, y + Math.sin(i / 18 * 6.283) * r]), w); let sq = '';
    if (st) { const r = A.rng(8); for (let i = 0; i < 90; i++) { const a = r() * 6.283, q = 1.7 + Math.pow(r(), 1.6) * 6.6, x = 12 + Math.cos(a) * q * 0.72, y = 14.6 + Math.sin(a) * q * 0.86, z = 0.16 + r() * 0.3; if (x > 7.2 && x < 16.8 && y > 5.2 && y < 18.9) sq += 'M' + x.toFixed(2) + ' ' + y.toFixed(2) + 'h' + z.toFixed(2) + 'v' + z.toFixed(2) + 'h' + (-z).toFixed(2) + 'z'; } }
    return { strokes: R(6.95, 4.95, 17.95, 19.95, 0.26) + L([[10.2, 8.2], [10.2, 11.5]], 0.3) + L([[14.4, 8.5], [14.4, 11.2]], 0.3) + o(12.15, 16.15, 1.5, 0.34), dots: sq };
  },
  *world(V, box) {
    yield* SEAL.ahead(); const hand = Hand(), way = { g: 0, v: 0, up: 0, late: 0.45, t: 1, on: '' }, art = {}, o = { ctr: [0, 0, 1], foc: [0, 0, 0.355, 0], sl: [0, 0, 1, 0], behind: null, art: null, eb: null, ep: null, ew: null }; let L = null, onAt = 0, last = -1, drawn = 0, trip = 1, lit = 1, bound = ''; Page.seen = '';
    const place = (S) => (S.route && SETS[S.route] ? S.route : S.route ? 'book' : 'home');
    /* one goes from one section to the next, and the first is still what is seen */
    const stays = (S) => !!S.route && !!Page.seen && Page.seen !== 'home' && Page.seen !== place(S);
    /* the pictures of the wall and of the gate are only fetched when somebody sets out for them */
    const PICTURES = { ears: asset('ears.webp'), eyes: asset('eyes.webp') }, seen = (G, n) => { if (!(n in art)) { art[n] = null; U.bitmap(PICTURES[n]).then((im) => { art[n] = G.tex(0, 0, { src: im, mip: true }); }, () => {}); } return art[n]; };
    /* is there all that the next place is drawn from: do its parts stand on the page, and has its picture come? */
    const laid = (S) => Page.known && (S.sec === 'wall' ? !!art.ears : S.sec !== 'gate' || !!art.eyes);
    /* What the sheet has to know of the page as it is now: where the light of the night comes from, how far a door is reached for, and
       the street lamp of the forum, which is not quite steady (lit) */
    const air = (S, D) => { const m = lamp(S, S.center, stays(S) ? Page.seen : S.sec), l = Page.seen === 'forum' && sky.lamp; o.ctr[0] = m[0] * D; o.ctr[1] = m[1] * D; o.ctr[2] = m[2]; o.foc[0] = S.focusK; o.sl[0] = l ? l[0] : 0; o.sl[1] = l ? l[1] : 0; o.sl[2] = l ? S.h * 0.5 : 1; o.sl[3] = l ? S.secK * lit : 0; return o; };
    /* how far one is on the way. Whoever turns round before the end finds the wires as they were a moment ago (see SENT) */
    const going = (S, dt) => {
      const g = trip < 1 ? trip : 0, v = 16 * g * g * (1 - g) * (1 - g);
      if (!g) way.up = 0; else if (g < way.g) { const k = clamp(way.g / 0.24), out = Math.max(clamp((way.g - 0.74) / 0.26), (way.up - 1) * (1 - k)); way.up = out > 0 ? 1 + out : Math.min(1, Math.max(k, way.up)); }
      way.v = way.up ? Math.max(v, way.v * Math.pow(0.8, dt * 8)) : v; way.g = g; return [g, way.v, S.phone ? 5 : 6, way.up];
    };
    /* From where the wires of the way are before all of it until they pass over to the next place, nobody sees the one that is left. It stays as it was drawn last:
       a print of it waits, if frames go by meanwhile, and is given up when the next place is drawn. (Not where one turned round while the wires were let go:
       they are not before all of it then. `way.t`: how far one is; `trip` may be where one will be) */
    const over = (t) => t > 0.25 && t < way.late && way.up <= 1;
    function* print(told) {
      const E = { ...told }, S = E.S, G = E.G, came = !E.win && !!Page.seen && Page.seen !== E.set;
      if (!E.win && !came) { if (!E.all && over(way.t)) return; for (let n = -1; n !== S.n && over(way.t);) { n = S.n; yield; } }
      if (!E.win) Page.seen = E.set; air(S, E.D); o.behind = Line.behind(E.set);
      if (!E.win) {
        drawn = S.scroll || 0; lit = U.hash(Math.floor(S.t * 11), 6) > 0.06 ? 1 : 0.55; Loud.hear(); Ear.hear(S, way.t < 1); const e = Ear.now(), wall = E.set === 'wall', gate = E.set === 'gate', im = gate ? seen(G, 'eyes') : wall ? seen(G, 'ears') : null; if (S.sec === 'wall') seen(G, 'ears'); else if (S.sec === 'gate') seen(G, 'eyes');
        /* the sets of the wall come on one after the other. If their picture is there when one comes over the wires they are on already: that would be half over
           when it is first seen */
        if (!wall) onAt = 0; else if (im) onAt = came ? 1 : clamp(onAt + (last < 0 ? 0 : S.t - last) / 1.5); last = S.t; o.art = im;
        if (gate) { const q = Peep.at(S, im ? 1 : 0); o.eb = [q.cell % 4, q.cell >> 2, q.open, q.shake]; o.ep = [q.near, q.gone, 0, 0]; o.ew = [1, 0, 0]; } else { o.eb = wallPlace(S.w, S.h).box; o.ep = [S.ptr.x, S.ptr.y, wall && S.ptr.seen && !S.phone ? 1 : 0, 0]; o.ew = [V.hold || STILL ? 1 : onAt, clamp(e.typed + e.loud), e.sent]; }
      }
      yield* hand.print(E, L.HO[3] && E.set !== 'descent' ? { ...L, HO: [0, 0, 0, 0] } : L, o);   /* (the hole is in the wall of the descent, and in no other drawing) */
    }
    const w = yield* Inking(box, {
      seed: SEED, sets: SETS, poses: POSES, look: LOOK, meshes: SHAPES, fit: Object.keys(SETS), sun: [0.62, 0.55, 0.42], far: 1500, near: 1, fps: 9, dpr: 1.5, least: 1.5,
      /* from room to room one goes over the wires (see SENT) */
      moveMs: STILL ? 1 : 2200, ease: (t) => { trip = t; return U.MJ(over(t) ? 0.25 : t); }, marks: () => [], busy: (S) => (S.route === 'forum' || S.route === 'music') && sky.busy,
      /* (margins round the words of the place that is on the page, and until the wires have passed over to the next that is the one that is left, `way.on`:
         where one goes on to a section they go little by little once the wires are before all of it) */
      paper: (S) => { const on = document.documentElement.dataset.sec || '', here = way.t < way.late ? way.on : S.sec, k = on !== here ? 0 : here === S.sec ? 1 : clamp((0.42 - way.t) / 0.17); return ROOMS.has(on) || !k ? [] : k < 1 ? V.words(S).map((q) => ({ ...q, k2: k })) : V.words(S); },
      /* what carries words of a page that is scrolled goes with it on every frame, and is drawn a few times a second. And in the middle of the way
         there is nothing to be seen but wires. What one comes to is drawn there once all of it is known (`laid`), or else just before the wires
         pass over to it (`late`): that is later from one section to the next, for the page puts the one away before it puts up the other */
      slide: (S, n) => (n === 'forum' || (n === 'music' && SLIM(S)) ? Page.scrolled(n) : 0), blind: (S, t) => t > (laid(S) ? 0.25 : way.late - 0.02) && t < 0.73 && way.up <= 1, cut: (a, b) => { if (way.t >= way.late) way.on = a; return (way.late = a !== 'home' && Page.asks(b) ? 0.57 : 0.45); }, part: true, partMs: 420,
      setup: (G, floats) => { hand.start(G, floats); hand.first(place(S), S.night > 0.5); }, hand: print,
      /* the wires of the way are strung and let go on every frame of it, also where the camera hardly moves, and there is one frame more without them */
      stir: (S) => { way.t = trip; return hand.stir(S, L) || L.moves || trip < 1 || way.g > 0; }, lay: LAY, through: THROUGH, layUniforms: (gl, u, S, D, G, f) => hand.lay(u, S, L, air(S, D), f), post: (E) => hand.show(E, going(E.S, E.S.dt)),
    }); if (!w) return null;
    const { ready, later, frame, still, destroy } = w, ring = yield* Ring(box); let more = null;
    return Object.assign(w, {
      *ready(S) { L = Line.go(S, 0); yield* ready.call(w, S); },
      /* the programs are made beside the page: while they are, the other places are built */
      *later(S) { more = V.work(hand.rest(place(S), S.night > 0.5), { calm: true }); yield* later.call(w, S); },
      read(S, now) { Page.read(now); Line.read(S, now); },
      frame(S, dt, now) {
        /* the programs of a place are asked for as soon as one sets out for it, or reaches for its door (through the φ one sees it with the other eye) */
        const door = S.focus < 0 ? '' : S.doors[S.focus].id, to = door && !S.route ? door + '~' : place(S); if (to !== bound) { bound = to; if (to !== door + '~') hand.first(to, S.night > 0.5); else if (SETS[door]) hand.first(door, S.night <= 0.5); }
        trip = 1; L = Line.go(S, drawn, stays(S), Page.seen === 'descent' || way.t < way.late); frame.call(w, S, dt, now); if (ring) ring.frame(dt); Page.send(now);
      },
      still(x, W, H) { still.call(w, x, W, H); if (ring) ring.still(x, W, H); },
      destroy() { if (more) more.stop(); if (ring) ring.end(); Loud.end(); destroy.call(w); },
    });
  },
});
