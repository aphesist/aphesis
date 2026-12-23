/* uses: ink, pen */
/* hum: a street of poles and cables on a white afternoon. Everything here is wired to everything else, and it hums */
const LOOK = { paper: U.rgb('#fbf7f3'), tone: U.rgb('#a79489'), ink: U.rgb('#201c19'), accent: U.rgb('#bc1913'), nightPaper: U.rgb('#05081f'), nightInk: U.rgb('#bcd2ff'), nightAccent: U.rgb('#ff3a2c'), grey: 0.5, weight: 7 };

/* the places where every word stands on something; elsewhere the drawing stops round them */
const ROOMS = new Set(['book', 'experimental', 'descent', 'archive', 'wall', 'music', 'gate']);
/* where the light of the night comes from: at home from behind the φ, in the rooms from what is on in them */
const lamp = (S, c) => { const h = [c.x + c.s / 2, c.y + c.s / 2, S.h * 0.62], to = S.sec === 'gate' ? [...gateLamp().slice(0, 2), S.h * 0.8] : UP(S) ? { book: [S.w * 0.5, S.h * 0.67, S.h * 0.55], archive: [S.w * 0.5, S.h * 0.4, S.h * 0.5], wall: [S.w * 0.5, S.h * 0.4, S.h * 0.6], forum: [S.w * 0.5, S.h * 0.4, S.h * 0.9], music: [S.w * 0.5, S.h * 0.2, S.h * 0.8] }[S.sec] : { book: [S.w * 0.745, S.h * 0.5, S.h * 0.78], archive: [S.w * 0.5, S.h * 0.367, S.h * 0.6], forum: [S.w * 0.5, S.h * 0.4, S.h * 1.05], music: [S.w * 0.55, S.h * 0.2, S.h * 0.95] }[S.sec]; return to ? h.map((v, i) => lerp(v, to[i], S.secK)) : h; };

V.define('hum', {
  css: CSS, icons: ICONS, seal: SEAL, nightMs: 2300, arrive: rewire, arriveMs: REWIRE.ms, arriveFps: REWIRE.fps, takes: ['chamber', 'leaf', 'figure', 'cover', 'viewer'],
  /* the door of the descent: a socket. The black is on the wall, this is only its red, printed a little off */
  door(st) {
    const L = (l, w) => Pen.band(l, w, 0.1), R = (x, y, X, Y, w) => L([[x, y], [X, y], [X, Y], [x, Y], [x, y]], w), o = (x, y, r, w) => L(Array.from({ length: 19 }, (_, i) => [x + Math.cos(i / 18 * 6.283) * r, y + Math.sin(i / 18 * 6.283) * r]), w); let sq = '';
    if (st) { const r = A.rng(8); for (let i = 0; i < 90; i++) { const a = r() * 6.283, q = 1.7 + Math.pow(r(), 1.6) * 6.6, x = 12 + Math.cos(a) * q * 0.72, y = 14.6 + Math.sin(a) * q * 0.86, z = 0.16 + r() * 0.3; if (x > 7.2 && x < 16.8 && y > 5.2 && y < 18.9) sq += 'M' + x.toFixed(2) + ' ' + y.toFixed(2) + 'h' + z.toFixed(2) + 'v' + z.toFixed(2) + 'h' + (-z).toFixed(2) + 'z'; } }
    return { strokes: R(6.95, 4.95, 17.95, 19.95, 0.26) + L([[10.2, 8.2], [10.2, 11.5]], 0.3) + L([[14.4, 8.5], [14.4, 11.2]], 0.3) + o(12.15, 16.15, 1.5, 0.34), dots: sq };
  },
  world(V, box) {
    let ears = null, eyes = null, none = null, onAt = 0, last = -1, drawn = 0, trip = 1; const way = { g: 0, v: 0, up: 0 };
    const w = Ink(box, {
      seed: SEED, sets: SETS, poses: POSES, look: LOOK, meshes: SHAPES, fit: Object.keys(SETS), sun: [0.62, 0.55, 0.42], far: 1500, near: 1, fps: 9, dpr: 1.5, least: 1.5,
      /* from room to room one goes over the wires (see SHEET). What is in them moves only eight times a second, so that nothing flickers */
      moveMs: STILL ? 1 : 2200, ease: (t) => { trip = t; return U.MJ(Math.floor(t * 18) / 18); }, hand: PRINT, post: SHEET, marks: () => [], busy: () => (S.route === 'forum' || S.route === 'music') && sky.busy, paper: (S) => (ROOMS.has(S.sec) ? [] : V.words(S)),
      uniforms(gl, u, S, p, D, G) { const c = S.center, win = p.win; const m = lamp(S, c); gl.uniform3f(u.CTR, m[0] * D, m[1] * D, m[2]); gl.uniform4f(u.FOC, S.focusK, 0, 0.355, { archive: 3, wall: 2 }[S.sec] || 0); gl.uniform1f(u.CK, S.t); Line.set(gl, u, G, S, false);
        drawn = S.scroll || 0; const sl = S.route === 'forum' && sky.lamp; gl.uniform4f(u.SL, ...(sl ? [sl[0], sl[1], S.h * 0.5, S.secK * (U.hash(Math.floor(S.t * 11), 6) > 0.06 ? 1 : 0.55)] : [0, 0, 1, 0])); gl.uniform1f(u.KD, S.sec === 'forum' ? 70 : 0);
        /* the pictures of the wall and of the gate are only fetched when somebody goes there */
        Loud.hear(); Ear.hear(S); const e = Ear.now(), wl = S.sec === 'wall', gt = S.sec === 'gate'; if (gt && !eyes) { eyes = 1; U.image(asset('eyes.webp')).then((im) => { eyes = G.tex(0, 0, { src: im, mip: true }); }, () => {}); } if (wl && !ears) { ears = 1; U.image(asset('ears.webp')).then((im) => { ears = G.tex(0, 0, { src: im, mip: true }); }, () => {}); } if (!none) none = G.tex(1, 1, {}); if (wl && ears !== 1) onAt = clamp(onAt + (last < 0 ? 0 : S.t - last) / 1.5); else if (!wl) onAt = 0; last = S.t;
        const im = gt ? eyes : ears, ok = im && im !== 1; G.bind(u.EA, 7, ok ? im : none); if (gt) { const q = Peep.at(S, ok ? 1 : 0); gl.uniform4f(u.EB, q.cell % 4, q.cell >> 2, q.open, q.shake); gl.uniform4f(u.EP, q.near, q.gone, 0, 0); gl.uniform3f(u.EW, 1, 0, 0); return; }
        gl.uniform4f(u.EB, ...wallPlace(S.w, S.h).box); gl.uniform4f(u.EP, S.ptr.x, S.ptr.y, wl && S.ptr.seen && !S.phone ? 1 : 0, 0); gl.uniform3f(u.EW, V.hold || STILL ? 1 : onAt, clamp(e.typed + e.loud), e.sent); },
      postUniforms(gl, u, S, D) { const c = S.center; gl.uniform2f(u.RI, S.w * D, S.h * D); gl.uniform2f(u.C0, (c.x + c.s / 2) / S.w, (c.y + c.s / 2) / S.h); gl.uniform1f(u.CK, S.t); gl.uniform1f(u.CALM, STILL && !V.hold ? 1 : 0); gl.uniform1f(u.TL, 1 - 0.85 * Line.strung);
        /* how far one is on the way. Whoever turns round before the end finds the wires as they were in the last drawing (see GO) */
        const g = trip < 1 ? trip : 0, v = 16 * g * g * (1 - g) * (1 - g);
        if (!g) way.up = 0; else if (g < way.g) { const k = clamp(way.g / 0.24), out = Math.max(clamp((way.g - 0.74) / 0.26), (way.up - 1) * (1 - k)); way.up = out > 0 ? 1 + out : Math.min(1, Math.max(k, way.up)); }
        way.v = way.up ? Math.max(v, way.v * 0.8) : v; way.g = g; gl.uniform4f(u.GO, g, way.v, S.phone ? 5 : 6, way.up); },
    }); if (!w) return null;
    const f = w.frame, on = U.held(24), ring = Ring(), cv = box.querySelector('canvas');
    /* the lines of the forum are drawn a few times a second and the page scrolls all the time: between two drawings the sheet goes with it */
    w.frame = (st, dt, now) => { trip = 1; f(st, dt, now); const y = S.route === 'forum' || (S.route === 'music' && SLIM(S)) ? drawn - (S.scroll || 0) : 0; cv.style.transform = Math.abs(y) > 0.4 ? 'translate3d(0,' + y.toFixed(1) + 'px,0)' : ''; if (on(now)) { V.lines(ring); Mains.hear(st); } };
    const gone = w.destroy; w.destroy = () => { Loud.end(); Mains.end(); gone.call(w); };
    return w;
  },
});
