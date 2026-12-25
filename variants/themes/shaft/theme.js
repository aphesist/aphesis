/* uses: ink, pen */
/* shaft: the same hand as the city's, on toned paper, with white let in where the light falls. There is one place, and
   everything in it is above or below everything else. The one colour is that of the pencil a drawing is planned with, the pale
   blue that no press can see: it is meant to vanish and here it was left in, under the ink. What measures is in it, and a
   picture is in it before it is a picture. */
const PENCIL = ['#2f8fd6', '#8ccdf4'];
const LOOK = { paper: U.rgb('#e9e8e3'), tone: U.rgb('#6f6e6b'), ink: U.rgb('#0b0a0c'), accent: U.rgb(PENCIL[0]), nightPaper: U.rgb('#070708'), nightInk: U.rgb('#dedbd1'), nightAccent: U.rgb(PENCIL[1]), nightLight: U.rgb('#9fd3f3'), grey: 0.6, weight: 6.2, scratch: 1.1, gouache: 1, wash: 1, plan: 0.85 };

const wear = (() => {
  const r = A.rng(23); let b = '', w = '';
  for (let i = 0; i < 40; i++) { const x = 170 + r() * 660, y = 150 + r() * 800, l = 14 + Math.pow(r(), 2.4) * 170; b += 'M' + x.toFixed(1) + ' ' + y.toFixed(1) + 'l' + ((r() - 0.5) * 3).toFixed(1) + ' ' + l.toFixed(1); }
  for (let i = 0; i < 300; i++) { const x = 170 + r() * 660, y = 130 + r() * 850, h = 2 + r() * 13, k = 1 + r() * 2; w += 'M' + x.toFixed(1) + ' ' + y.toFixed(1) + 'h' + k.toFixed(1) + 'v' + h.toFixed(1) + 'h' + (-k).toFixed(1) + 'z'; }
  return { b, w };
})();
const RY = 462;

function ring(x, e) {
  const gap = S.phone ? 27 : 45, night = S.night > 0.5, ink = night ? '#dedbd1' : '#0d0c0e', blue = PENCIL[night ? 1 : 0]; x.lineCap = 'butt';
  V.stretches(gap).forEach((s) => {
    if (s.a1 <= s.a0) return; const cy = e.cy + S.oy, arc = (a, b, w, c) => { x.beginPath(); x.ellipse(e.cx, cy, e.Rx, e.Ry, 0, U.lerp(s.a0, s.a1, a), U.lerp(s.a0, s.a1, b)); x.lineWidth = w; x.strokeStyle = c; x.stroke(); }, r = A.rng(90 + s.i);
    arc(0, 1, 0.9, ink); arc(0, 11 / s.len, 2.4, blue); arc(1 - 11 / s.len, 1, 2.4, blue); [0.26, 0.71].forEach((t) => { const a = t + r() * 0.06; arc(a, a + 4 / s.len, 2, blue); });
    const [px, py] = s.at(0.46 + r() * 0.1); x.lineWidth = 1; x.strokeStyle = ink; x.beginPath(); x.moveTo(px - 7, py); x.lineTo(px + 7, py); x.moveTo(px, py - 7); x.lineTo(px, py + 7); x.stroke();
  });
}

/* the depth: a scale on the edge of the sheet that runs past while one falls, by quarters of a pixel: less than that is not seen. It has a rim of paper, or it would be
   lost on a black wall. A narrow sheet has no room for its numbers but in the first place, and there they keep clear of the words; in the book the one in the middle would stand under the
   arrow that turns the leaf */
function gauge(box) {
  const c = document.createElement('canvas'), x = U.ctx(c); c.style.cssText = 'left:auto;right:0;width:74px'; box.appendChild(c); let h = 0, d = 1, was = null;
  const run = (depth, st) => {
    const H = st.h, y = Math.round(depth * 28) / 28; if (H !== h || d !== st.dpr) { h = H; d = st.dpr; c.width = 74 * d; c.height = H * d; was = null; }
    const tight = st.phone && !!st.route, said = st.phone && !tight ? V.words().concat(Paper.marks()).filter((q) => q.left + q.width > st.w - 48).map((q) => [q.top - 9, q.top + q.height + 9]) : st.sec === 'book' ? [[H / 2 - 26, H / 2 + 26]] : [], k = [y, st.night > 0.5, tight, ...said.flat().map(Math.round)].join(); if (k === was) return; was = k;
    const dark = st.night > 0.5, px = 7, mid = H / 2, y0 = Math.floor(y - mid / px) - 1, y1 = y + mid / px + 1; x.setTransform(d, 0, 0, d, 0, 0); x.clearRect(0, 0, 74, H); x.font = '9px "v-text",monospace'; x.textAlign = 'right'; x.lineJoin = 'round'; x.lineWidth = 4;
    [[dark ? '#0b0b0c' : '#dddbd5', 1.2], [dark ? '#dedbd1' : '#0d0c0e', 0]].forEach(([c, rim]) => {
      x.fillStyle = x.strokeStyle = c;
      for (let v = y0; v < y1; v++) {
        const Y = mid + (v - y) * px, t = v % 10 === 0, q = (t ? 16 : v % 5 === 0 ? 10 : 5) * (tight ? 0.5 : 1); x.globalAlpha = 1 - Math.abs(Y / H - 0.5) * (rim ? 0.2 : 0.7); x.fillRect(74 - q - rim, Y - rim, q + rim, (t ? 1.3 : 0.8) + 2 * rim);
        if (v % 20 === 0 && !tight && !said.some((q) => Y > q[0] && Y < q[1])) x[rim ? 'strokeText' : 'fillText'](String(Math.abs(v)).padStart(3, '0'), 54, Y + 3);
      }
    });
    x.globalAlpha = 1; x.fillStyle = PENCIL[dark ? 1 : 0]; x.fillRect(74 - (tight ? 12 : 18), mid - 0.8, tight ? 12 : 18, 1.8);
  };
  /* (it is on the picture that is left behind when another world comes, where it stood) */
  return { run, still: (x, w, h) => { const k = 74 * w / S.w; if (c.width) x.drawImage(c, w - k, 0, k, h); } };
}

const rule = Pen.ruled({ tol: 0.4, w: 0.8, over: 0.2 }), shade = Pen.hatch({ gap: 1.05, ang: Math.PI / 2, k: 0.85, loose: 0.5 });

/* by night the only light is what a round grating lets down, somewhere above, in the pencil's blue; at each depth it comes
   from another side and falls on something else. It goes on turning. And whoever does not move for a while is looked at: a
   head leans in over the rim, and is gone at the first movement */
const GRATE = `/* the grating, as wide as 1: rings of eight sides, bars from ring to ring. 1 where the light comes through. BEAM.y: how far it has turned,
   BEAM.z: how far somebody leans in over the rim */
float opening(vec2 l,float soft){float d=length(l);if(d>1.02)return 0.;float a=atan(l.y,l.x)+BEAM.y,q=mod(a+.3927,.7854)-.3927,r=d*cos(q),k=.3927-abs(q);
 float b=min(min(abs(r-.9)-.022,abs(r-.62)-.012),min(abs(r-.36)-.012,abs(r-.13)-.012));if(r>.62)b=min(b,min(abs(q),k)*d-.012);else if(r>.36)b=min(b,k*d-.012);else if(r>.13)b=min(b,abs(q)*d-.012);
 float o=smoothstep(0.,soft,b)*(1.-smoothstep(.9,.9+soft,r));
 if(BEAM.z>0.){vec2 u=vec2(-.58,.815),m=vec2(dot(l,vec2(u.y,-u.x)),dot(l,u)-1.62+BEAM.z);float hd=length(m*vec2(1.06,.84))-.2,sh=(length((m-vec2(0.,.54))/vec2(.5,.36))-1.)*.36;o*=smoothstep(0.,soft,min(hd,sh));}
 return o;}
`;
const NIGHT = (() => {
  const lean = U.mover(0, 1500); let still = 0, x = 0, y = 0, sc = 0, at = '';
  /* where the light falls, how wide it is, where it comes from */
  const places = { home: [[27, -5, -44], 15, [-0.86, 0.42, 0.3]], book: [[2, -121, -62], 17, [-0.5, 0.62, 0.6]], archive: [[17, -256, -36], 13, [-0.62, 0.56, 0.55]], wall: [[5, -389, -44], 13, [-0.5, 0.5, 0.71]], forum: [[25, -516, -48], 16, [-0.62, 0.5, 0.6]], music: [[26, -654, -38], 15, [-0.5, 0.6, 0.62]], descent: [[21, -824, -16], 13, [-0.5, 0.78, 0.3]], gate: [[3, -932, 2], 21, [-0.42, 0.8, -0.42]] };
  return {
    step(st, dt) {
      if (!st.dark || st.route !== at || Math.abs(st.ptr.x - x) + Math.abs(st.ptr.y - y) > 2 || Math.abs((st.scroll || 0) - sc) > 2) { still = 0; x = st.ptr.x; y = st.ptr.y; sc = st.scroll || 0; at = st.route; }
      still += dt; const on = still > 26 && still < 41; lean.at(on ? 1 : 0, dt, on ? 1700 : 420);
    },
    get busy() { return lean.v > 0.002 && lean.v < 0.998; },
    beam(st, name, p) {
      const y = p.eye[1], n = name === 'front' ? '' : name === 'gate' ? name : Object.keys(places).reduce((a, k) => (Math.abs(DEPTH[k] - y) < Math.abs(DEPTH[a] - y) ? k : a), 'home'), q = n ? places[n] : [[19, y - 36, -15], 12, [-0.5, 0.78, 0.3]], wide = S.w > S.h * 0.95;
      return { at: [q[0][0] * (wide ? 1 : 0.5) + Math.sin(st.t * 0.021) * 2.4, q[0][1], q[0][2]], from: q[2], r: q[1] * (wide ? 1 : 0.72), a: st.t * 0.016, b: lean.v, k: n ? 1 : 0.8 };
    },
  };
})();

/* What is quiet while words are scrolled. The paper that is left free for them is one place, as wide as all of them and as high as the opening they are seen through: it stands still, and has no
   edge that goes with them. (Where words are is measured five times a second: an upper edge that went with them would go in jerks.) Nothing falls behind words. And the walls sink a little later
   than the words rise, and hardly faster than one breathes, however suddenly a wheel is turned: what is drawn of them is always a moment old, and is moved to where they are by now, with the
   paper that was left free in it. At a run one saw the edges of the paper go to and fro */
const Paper = (() => {
  const PANE = { book: '#leaf', archive: '#scroller', forum: '#scroller:not(.away)', music: '.m-pane,.music' }; let at = -1e9, pane = null, top = 0, end = 0, free = [], sunk = 0, pace = 0, sec = '', since = 0;
  return {
    /* how much deeper one is than the place itself, in metres: 3 for 1000 px that were scrolled (where there is room for the player beside the music only its list is scrolled, and the walls
       stand). On the way to another place it is quickly taken back */
    get sunk() { return sunk; },
    step(st, dt) { const to = st.sec === 'music' && st.w > st.h * 0.95 ? 0 : (st.scroll || 0) * 0.003; if (st.sec !== sec) { sec = st.sec; since = st.t; } const most = st.t - since < 2.5 ? 8 : 1.2; if (V.hold || V.fresh) { sunk = to; pace = 0; } else { pace = U.lerp(pace, U.clamp((to - sunk) * 2, -most, most), Math.min(1, dt * 8)); sunk += pace * dt; } },
    read(st, now) {
      if (now - at < 200) return; at = now; pane = (st.scrolls && PANE[st.sec] && V.find(PANE[st.sec]).find((e) => e.scrollHeight > e.clientHeight + 4)) || null; if (!pane) return;
      const r = pane.getBoundingClientRect(); top = r.top < 60 ? -90 : r.top + st.oy; end = r.bottom > innerHeight - 60 ? st.h + 90 : r.bottom + st.oy;
    },
    fit(l) {
      const m = pane && S.scrolls ? l.filter((q) => pane.contains(q.el)) : []; if (!m.length) return (free = l); const left = Math.min(...m.map((q) => q.left)), right = Math.max(...m.map((q) => q.left + q.width));
      return (free = l.filter((q) => !m.includes(q)).concat({ ...m[0], left, top, width: right - left, height: end - top }));
    },
    /* the line that is typed at the foot of the page has its place from the first letter on, as large as it will need */
    marks: () => V.marks().map((q) => { if (q.name !== 'passage') return q; const w = Math.max(q.width, Math.min(236, S.w * 0.52)), h = Math.max(q.height, 40); return { ...q, left: q.left + q.width - w, top: q.top + q.height - h, width: w, height: h }; }),
    covers: ([x, y]) => free.some((q) => x > q.left - 12 && x < q.left + q.width + 12 && y > q.top - 12 && y < q.top + q.height + 12),
  };
})();

/* how much paper there is round words. (The player's reaches under that of the list beside it, or ink would be left over in the seam) */
const ROUND = { title: 14, line: 0, deck: 44 };

V.define('shaft', {
  css: CSS, icons: ICONS, nightMs: 1900, sound: SOUND, brush: rule, stipple: shade,
  passages: (own) => [{ o: 'the bottom was moved while we were falling.', l: 'en', t: '—', a: 'scratched on a ledge' }].concat(own),
  seal: {
    film: 6,
    defs: '<clipPath id="v-c"><use href="#aph-ink"/></clipPath>',
    /* the plan of it: the ovals it was built on, its axis, and the outline tried three times before it was inked */
    under: '<g filter="url(#aph-boil)" class="plan"><ellipse cx="496" cy="452" rx="352" ry="318"/><ellipse cx="499" cy="449" rx="341" ry="326" transform="rotate(-5 499 449)"/><ellipse cx="496" cy="456" rx="214" ry="262"/><path d="M499 62L503 1012M96 ' + (RY + 1) + 'L906 ' + (RY - 3) + 'M214 128L782 792M786 122L210 800"/><use href="#aph-ink" transform="translate(13 9)"/><use href="#aph-ink" transform="rotate(1.3 500 520) translate(-9 -5)"/><use href="#aph-ink" transform="translate(-14 -10) scale(1.024 1.014)"/></g>',
    over: '<g clip-path="url(#v-c)"><path class="w" d="' + wear.w + '"/><path class="b" d="' + wear.b + '"/><path class="r" d="M100 ' + RY + 'h900v3.6h-900z"/><path class="p" d="M100 ' + (RY + 7) + 'h900v2.4h-900z"/></g><path class="reg" d="M86 ' + RY + 'h36M104 ' + (RY - 18) + 'v36M876 ' + RY + 'h36M894 ' + (RY - 18) + 'v36"/>',
  },
  door(st) {
    const L = (a, b, c, d, w) => rule([[a, b], [c, d]], w), C = (r, w, a, b) => rule(A.arc(12, 12, r, a === undefined ? -90 : a, b === undefined ? 270 : b, 60), w); let sq = '';
    if (st) for (let y = 4.4; y < 19.8; y += 0.62) for (let x = 4.4; x < 19.8; x += 0.62) { const q = Math.hypot(x - 12, y - 12); if (q > 7.2) continue; const s = 0.62 - 0.05 * q; sq += 'M' + x.toFixed(2) + ' ' + y.toFixed(2) + 'h' + s.toFixed(2) + 'v' + s.toFixed(2) + 'h' + (-s).toFixed(2) + 'z'; }
    let s = C(10.4, 1.7) + C(7.7, 0.9); for (let i = 0; i < 16; i++) { const a = i / 16 * Math.PI * 2; s += L(12 + Math.cos(a) * 8.1, 12 + Math.sin(a) * 8.1, 12 + Math.cos(a) * 9.7, 12 + Math.sin(a) * 9.7, 0.55); }
    return { strokes: s + (st ? '' : C(4.9, 0.6) + C(2.2, 0.8) + L(12, 4.3, 12, 7.1, 0.6) + L(12, 16.9, 12, 19.7, 0.6) + L(4.3, 12, 7.1, 12, 0.6) + L(16.9, 12, 19.7, 12, 0.6)), dots: sq };
  },
  /* pictures: see stair.js. The large ones are in the well, those in the text are drawn on the page */
  takes: ['chamber', 'leaf', 'viewer'], pictureMs: { chamber: [3200, 1700], leaf: [2300, 1400], viewer: [3400, 1300] },
  plate: { fps: 9, dpr: 2, inMs: 1900, outMs: 1000, head: PAGE + STAIR, glsl: PAGE_MAIN },
  veil: Drop,   /* the way in: see drop.js */
  world: function* (V, box) {
    const w = yield* Inking(box, { seed: 113, sets: SETS, poses: POSES, look: LOOK, sun: [-0.62, 0.56, 0.55], far: 118, place: Well.place, busy: () => NIGHT.busy || Pool.busy(), bend: BEND, bent: ['gate'], uniforms: Pool.uniforms, beam: NIGHT.beam, opening: GRATE, setup: Well.setup, stir: Well.stir, lay: Well.LAY, layUniforms: Well.laid, moveMs: 2500, moveFps: 20, ease: (t) => (t < 0.62 ? 0.5 * Math.pow(t / 0.62, 2.6) : 1 - 0.5 * Math.pow((1 - t) / 0.38, 2.2)), paper: () => Paper.fit(V.words()).filter((q) => q.k !== 'eye').map((q) => ({ ...q, k: q.k === 'line' ? 'text' : q.k, pad: ROUND[q.k] ?? 24 })), marks: () => Paper.marks().map((q) => ({ ...q, pad: q.name === 'seal' ? 6 : 8 })) }); if (!w) return null;
    const { frame, ready, later, still } = w, on = U.held(24), g = gauge(box);
    /* where there is a picture its stair is ready with the rest */
    w.ready = function* (st) { if (st.route === 'book' || st.route === 'descent' || V.pictures.length) yield* Well.later(w); yield* ready(st); };
    w.later = function* () { yield* later(); yield* Well.later(w); };
    w.spot = Well.asked;
    w.frame = (st, dt, now) => { NIGHT.step(st, dt); Paper.step(st, dt); Well.step(st, dt); frame(st, dt, now); g.run(-w.depth() + (Well.place(st) ? Well.turns() : 0), st); if (on(now)) V.lines(ring); };
    w.still = (x, W, H) => { still(x, W, H); g.still(x, W, H); };
    w.read = Paper.read;
    return w;
  },
});
