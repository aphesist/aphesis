/* the places. Home is measured on the page itself, so that its poles and wires keep to the page's edges on any screen. Each is
   built in slices (see `each`): a pause between two of its things changes nothing about them, as long as they keep their order */
const eyeOf = (name) => { const p = POSES(name, S.w > S.h * 0.95, S, { w: S.w, h: S.h }); return { eye: p.eye, look: p.look, fov: p.fov, roll: 0, shift: p.shift }; };

const SETS = {
  home: (b, wide) => street(b, wide),
  descent: (b, wide) => socket(b, wide),
  book: (b, wide) => terminal(b, wide),
  archive: (b, wide) => aisle(b, wide),
  wall: (b, wide) => tubes(b, wide),
  forum: (b, wide) => lines(b, wide),
  music: (b, wide) => station(b, wide),
  gate: (b, wide) => doorbell(b, wide),
};

function* street(b, wide) {
  /* all of it was measured on a page of 1440 x 900. L: what keeps to the left side, R: to the right, M: what goes across,
     O: the cables overhead that come in from the right. On a tall page the same things stand further off, the pole more upright
     at the very edge, and the street lies lower: the sky in the middle has to stay empty, the φ is there */
  const E = Eye(eyeOf('home'), S.w, S.h), s = S.h / 900, K0 = 450 / Math.tan(0.44), kc = E.k / K0, w1 = S.w, hz = S.h / 2 + E.k * 0.43, t1 = S.h / 844;
  const P = wide ? { L: (x, y, d) => [x * s, y * s, d], R: (x, y, d) => [w1 - (1440 - x) * s, y * s, d], M: (x, y, d) => [x / 1440 * w1, y * s, d], O: (x, y, d) => [w1 - (1440 - x) * s, y * s, d] } : {
    L: (x, y, d) => { const Y = (y < 240 ? y * 0.46 + 6 : y < 430 ? 116 + (y - 240) * 0.34 : 181 + (y - 430) * 0.58) * t1; return [(-9 - Y / t1 * 0.045 + (x - 140 + (y + 40) * 0.196) * 0.5) * t1, Y, d * kc / 0.58 / t1]; },
    R: (x, y, d) => [w1 - (1440 - x) * 0.5 * t1, hz - (861 - y) * 0.5 * t1, d * kc / 0.5 / t1], M: (x, y, d) => [x / 1440 * w1, y < 500 ? y * 0.66 * t1 : hz - (861 - y) * 0.6 * t1, d], O: (x, y, d) => [w1 - (1440 - x) * 0.6 * t1, y * 0.74 * t1, d] };
  const L = (...v) => E.at(...P.L(...v)), R = (...v) => E.at(...P.R(...v)), M = (...v) => E.at(...P.M(...v)), Lp = (l) => l.map((v) => P.L(...v)), Rp = (l) => l.map((v) => P.O(...v)), Mp = (l) => l.map((v) => P.M(...v));
  /* px: as it was measured. How large that is does not depend on the page */
  const u = (px, d) => px * d / K0, LL = (x, y, q) => { const v = P.L(x, y, 1); return E.level(v[0], v[1], q); };

  /* ---- the big pole, on the left ---- */
  const p0 = L(-52, 940, 36), p1 = L(140, -40, 46), Y = nrm(sub3(p1, p0)), md = mix3(p0, p1, 0.5), Z0 = sub3(E.p.eye, md), Z = nrm(add3(Z0, Y, -dot3(Z0, Y))), X = crs(Y, Z), g = on(b, p0, axes(X, Y, Z)), H = Math.hypot(...sub3(p1, p0));
  /* a place in the pole's own frame, seen at a pixel, z in front of its axis */
  const loc = (x, y, z) => { const o = sub3(E.p.eye, p0), f = sub3(L(x, y, 1), E.p.eye), O = [dot3(o, X), dot3(o, Y), dot3(o, Z)], F = [dot3(f, X), dot3(f, Y), dot3(f, Z)], t = (z - O[2]) / F[2]; return [O[0] + F[0] * t, O[1] + F[1] * t, z]; };
  const yAt = (y) => loc(140 - (y + 40) * 0.196, y, 3)[1], RAD = 3.05;
  g.cyl(0, H * (wide ? 0.5 : 0.1), 0, RAD, H * (wide ? 1.5 : 2.3), 3, null, 0.31);
  [100, 230, 350, 607, 772, ...(wide ? [] : [980, 1200])].forEach((y, i) => { const q = yAt(y); g.cyl(0, q, 0, RAD + 0.17, 1.15, 0, RZ(0.02 * (i % 3 - 1))); g.box(RAD + 0.35, q, 0.9, 1, 1.4, 1.1, 0).cyl(RAD + 0.4, q, 1.7, 0.24, 0.9, 1, RX(Math.PI / 2)); [-0.5, 0.35, 0.95].forEach((a) => g.cyl(Math.sin(a) * (RAD + 0.22), q, Math.cos(a) * (RAD + 0.22), 0.16, 0.3, 1, b.turn(RY(a), RX(Math.PI / 2)))); });
  /* its plate, its steps, the pipes that climb beside it */
  g.on(-0.5, yAt(380), 0, RY(-0.42)).box(0, 0, RAD + 0.12, 2.7, 1.9, 0.16, 0).cyl(-1.1, 0.6, RAD + 0.22, 0.1, 0.12, 1, RX(Math.PI / 2)).cyl(1.1, 0.6, RAD + 0.22, 0.1, 0.12, 1, RX(Math.PI / 2)).box(0.1, -0.1, RAD + 0.22, 1.7, 0.16, 0.06, 1).box(-0.2, -0.45, RAD + 0.22, 1.2, 0.14, 0.06, 1);
  for (let i = 0; i < 9; i++) { const q = 2 + i * 4.6; g.cyl((i % 2 ? 1 : -1) * (RAD + 0.8), q, 0.6, 0.17, 2, 1, RZ(Math.PI / 2)); }
  (wide ? [[3.75, -0.9, 0.42], [4.6, -1.2, 0.3], [5.35, -1.5, 0.5]] : [[3.5, -0.9, 0.3], [4.2, -1.2, 0.36]]).forEach(([x, z, r]) => g.cyl(x, H * (wide ? 0.52 : 0.1), z, r, H * (wide ? 0.86 : 1.7), 1)); for (let i = wide ? 0 : -9; i < 12; i++) g.box(wide ? 4.5 : 3.7, H * 0.12 + i * 3.4, -0.6, wide ? 2.9 : 1.8, 0.5, 0.5, i % 3 ? 1 : 0);
  yield;

  /* ---- its crossarms: [from], [to], thickness ---- */
  const arm = (x0, y0, d0, x1, y1, w, h, m) => { const a = L(x0, y0, d0), c = LL(x1, y1, a); bar(b, a, c, w, h, m === undefined ? 1 : m); const e = nrm(sub3(c, a)); bar(b, add3(c, e, -0.9), add3(c, e, 0.12), w * 1.12, h * 1.12, 0); return { a, c, at: (t) => mix3(a, c, t), e, top: (t) => add3(mix3(a, c, t), [0, 1, 0], h / 2) }; };
  const a1 = arm(170, 28, 45, 458, 98, 1.5, 1.5), a2 = arm(205, 70, 47, 338, 104, 1, 1), a3 = arm(165, 134, 44, 310, 174, 1, 1.1), a4 = arm(108, 452, 40, 247, 511, 1, 1.15);
  b.pipe(L(168, 128, 44), L(236, 74, 45), 0.42, 1); b.pipe(L(96, 545, 39), L(158, 492, 40), 0.55, 1); b.pipe(L(88, 575, 39), L(150, 520, 40), 0.42, 1);
  const stand = (p, h, w) => pin(on(b, p), h, w);
  stand(a1.top(0.2), 2.9, 1.7); stand(a1.top(0.56), 3.1, 1.9); stand(a1.top(0.785), 3.0, 1.85); stand(a3.top(0.93), 2.9, 1.75); stand(a4.top(0.42), 4.7, 2.0);
  { const p = a1.top(0.385); on(b, p).cyl(0, 0.4, 0, 0.25, 0.8, 1).put('ball', 0, 1.35, 0, 1.15, 1.4, 1.15, 6); }

  /* ---- the transformer, hung beside it ---- */
  const tp = L(237, 424, 41), tq = axes(X, Y, Z), T = on(b, tp, b.turn(RZ(-0.035), [0, 0, 0, 1])), tr = u(74, 41), th = u(186, 41) / 0.98; tank(T, tr, th, 26);
  T.box(-tr * 1.1, th * 0.75, 0, tr * 0.9, 0.9, 1.2, 1).box(-tr * 1.1, th * 0.3, 0, tr * 0.9, 0.9, 1.2, 1).box(tr * 0.5, th * 0.02, tr * 0.66, 1.1, 1.6, 0.5, 3).cyl(tr * 0.9, th * 0.1, tr * 0.4, 0.3, 0.9, 1);
  pin(T.on(-tr * 0.12, th * 1.1, tr * 0.1), 4.3, 1.85); pin(T.on(tr * 0.5, th * 1.08, -tr * 0.1), 3.0, 1.6); pin(T.on(-tr * 0.68, th * 1.06, -tr * 0.2), 3.4, 1.7);

  /* ---- the meter's box ---- */
  const bx = on(b, L(114, 598, 37.5), b.turn(RY(0.22), RZ(-0.05))), bw = u(50, 37.5), bh = u(104, 37.5);
  bx.box(0, 0, 0, bw, bh, 1.7, 0).box(0, bh / 2 + 0.1, 0.12, bw * 1.16, 0.5, 2.2, 0).box(0.1, bh * 0.3, 0.95, 0.42, 0.95, 0.25, 1).box(bw * 0.06, -0.3, 0.88, 0.08, bh * 0.72, 0.06, 1).box(-bw * 0.7, 0, -0.6, 1, bh * 1.2, 0.8, 1).cyl(-bw * 0.2, -bh / 2 - 0.4, 0, 0.32, 0.9, 1).cyl(bw * 0.25, -bh / 2 - 0.4, 0, 0.32, 0.9, 1);
  yield;

  /* ---- cables of the pole: hung through places of the page, thick in pixels ---- */
  const hang = (l, px, n, m) => { const z = l[l.length - 1]; if (!wide && z[1] > 890) l = [...l, [z[0] - 14, z[1] + 240, z[2]], [z[0] - 34, z[1] + 520, z[2]]]; const q = E.path(Lp(l), n || 7), d0 = l[0][2], d1 = l[l.length - 1][2]; cable(b, q, (t) => u(px, lerp(d0, d1, t)) / 2, m === undefined ? 2 : m); return q; };
  hang([[384, 62, 46], [383, 112, 46], [377, 190, 46.5], [362, 262, 47], [334, 318, 47], [286, 366, 47]], 7);
  hang([[378, 112, 46], [368, 190, 46.5], [350, 256, 47], [318, 312, 47], [280, 344, 47]], 6);
  hang([[327, 106, 47], [338, 134, 47], [372, 156, 46], [410, 148, 46], [424, 118, 46], [432, 96, 46.6]], 4);
  hang([[266, 92, 47], [262, 130, 45], [236, 162, 44], [206, 172, 43], [196, 206, 42]], 3.4);
  hang([[250, 168, 44], [283, 196, 43], [318, 216, 43], [352, 206, 43], [372, 176, 43.6]], 4.4);
  hang([[302, 178, 44], [290, 200, 42], [262, 216, 41], [240, 206, 41]], 3.4);
  hang([[420, 100, 50], [356, 158, 46], [330, 188, 45], [306, 196, 44]], 3);
  hang([[238, 512, 40], [240, 556, 39], [222, 612, 38], [180, 644, 37], [130, 636, 37]], 9);
  hang([[196, 498, 40], [190, 548, 39], [168, 596, 38], [138, 622, 37.6]], 7);
  hang([[176, 490, 39], [170, 532, 39], [156, 566, 38.6], [140, 588, 38]], 5);
  hang([[272, 420, 41], [268, 456, 40], [250, 480, 40], [240, 494, 40]], 5);
  hang([[232, 516, 40], [214, 552, 39], [178, 582, 38], [142, 584, 38]], 3);
  hang([[96, 652, 37], [84, 716, 36.4], [62, 790, 36], [40, 900, 35.4], [30, 960, 35]], 9);
  hang([[108, 660, 37], [98, 722, 36.4], [84, 800, 36], [74, 900, 35.6], [70, 960, 35]], 9);
  hang([[118, 662, 37], [112, 702, 37], [88, 748, 36.4], [48, 776, 36], [30, 790, 36]], 6);
  hang([[80, 640, 37], [66, 690, 36.4], [46, 740, 36], [20, 770, 35]], 8);
  hang([[120, 655, 37], [116, 705, 37], [96, 742, 37], [76, 752, 37]], 3);
  /* and on its far side */
  hang([[36, -20, 60], [26, 30, 58], [0, 78, 55], [-20, 130, 52]], 4); hang([[56, -20, 60], [40, 60, 57], [18, 130, 53], [-6, 214, 50]], 3.4); hang([[30, 118, 46], [22, 150, 46], [6, 190, 46], [-10, 232, 46]], 2.6);
  { const q = L(30, 96, 47); on(b, q).box(0, 0, 0, 3.4, 0.8, 0.8, 1).cyl(-0.6, -2, 0, 0.3, 3.4, 1).cyl(0.5, -3.6, 0, 0.6, 1.3, 1).put('pin', 0.2, -2, 0.4, 1.3, 2.4, 1.3, 1).box(0.7, -5.4, 0, 2.6, 0.9, 1, 1); }
  yield;

  /* ---- the cables overhead ---- */
  const swings = [], over = (l, px, o) => { o = o || {}; if (o.swing) { swings.push([l, px, o]); return; } const q = E.path((o.r ? Rp : o.l ? Lp : Mp)(l), o.n || 9), d0 = l[0][2], d1 = l[l.length - 1][2]; cable(b, q, (t) => u(px, lerp(d0, d1, t)) / 2); (o.at || []).forEach((t) => splice(b, q, t, u(px, lerp(d0, d1, t)) * 0.78, u(o.len || px * 3, lerp(d0, d1, t)))); return q; };
  const fat = over([[540, -30, 40], [640, 48, 41], [787, 127, 42], [933, 163, 42], [1085, 146, 41], [1210, 98, 39], [1360, -14, 36]], 13, { at: [0.49, 0.6, 0.63, 0.86], len: 34 });
  over([[1480, -24, 40], [1400, 18, 41], [1310, 68, 42], [1236, 96, 43], [1120, 150, 44]], 7.5, { r: 1, at: [0.2, 0.52], len: 24 });
  over([[405, 60, 46], [455, 68, 45], [510, 52, 43], [590, -16, 40]], 10, { l: 1 }); over([[430, 66, 47], [480, 80, 46], [545, 78, 45], [668, 40, 43], [770, -14, 40]], 5, { l: 1 });
  over([[456, 109, 49], [520, 121, 48], [610, 112, 47], [694, 70, 46], [830, 46, 45], [972, -12, 42]], 3.4, { at: [0.13, 0.5], len: 15, swing: 5 });
  over([[700, -20, 42], [866, 103, 44], [953, 137, 45], [1040, 157, 46], [1174, 179, 47], [1262, 134, 46], [1326, 66, 44], [1452, 14, 42]], 3.6, { at: [0.29, 0.44, 0.61], len: 16, swing: 6 });
  over([[1090, -10, 46], [1200, 132, 50], [1330, 212, 54], [1460, 234, 58]], 2.4, { r: 1 }); over([[1112, -10, 46], [1246, 146, 50], [1350, 208, 54], [1460, 236, 58]], 2.2, { r: 1 });
  over([[655, 60, 52], [800, 172, 56], [966, 227, 60], [1134, 174, 56], [1268, -10, 50]], 1.5, { swing: 9 }); over([[272, 186, 60], [330, 218, 62], [390, 225, 62], [480, 180, 62], [610, 76, 58], [700, -10, 54]], 1.3, { l: 1 });
  over([[256, 174, 60], [340, 214, 62], [420, 216, 62], [520, 150, 62], [640, 40, 58], [690, -10, 54]], 1.1, { l: 1 }); over([[400, -10, 60], [440, 60, 60], [500, 90, 60], [560, 98, 60]], 1.1, { l: 1 });
  yield;

  /* ---- the poles that walk away, on the right ---- */
  const foot = (x, y, d) => { const t = R(x, y, d); return { o: [t[0], 0, t[2]], h: t[1] }; };
  const near = wide ? foot(1313, 267, 94) : foot(1378, 470, 94), mid = wide ? foot(1145, 490, 150) : foot(1186, 622, 150), far = foot(903, 733, 420), yawP = 0.35;
  const tA = pole(on(b, near.o, RY(yawP)), near.h, { r: 1.12, arms: [[near.h - 5.6, 21, 4, 0.5], [near.h - 13.5, 14, 2, -1.5]], bands: [near.h - 24, near.h - 40] });
  { const y = near.h - 25, t = on(b, add3(near.o, spin(RY(yawP), [-6.5, y - 7, 1])), RY(yawP)); tank(t, 3.3, 11, 14); pin(t.on(0, 12, 0), 2.4, 1.2); t.box(4, 8, 0, 5, 1, 1, 1).box(4, 3, 0, 5, 1, 1, 1); }
  const tB = pole(on(b, mid.o, RY(yawP)), mid.h, { r: 1.25, arms: [[mid.h - 5, 22, 3, -1]], bands: [mid.h - 20] });
  const tC = pole(on(b, far.o, RY(yawP)), far.h, { r: 1.6, arms: [[far.h - 5, 22, 3], [far.h - 12, 16, 2]] });
  const wires = [], line = (T1, T2, drop, px) => { const n = Math.min(T1.length, T2.length); for (let i = 0; i < n; i++) wires.push(wire(b, E, T1[i], T2[i], drop * (0.85 + 0.3 * b.r()), px, 2, 18)); };
  line(tA, tB, 14, 1.7); line(tB, tC, 16, 1.3);
  /* the small ones, down to where the street ends */
  let prev = tC; yield; yield* each([[758, 783], [648, 812], [547, 832], [457, 842], [408, 836], [338, 855], [288, 853], [199, 864], [127, 866]], ([x, y], i) => { const d = 620 + i * 190, t = M(x, y, d), h = Math.max(70, t[1]), n = pole(on(b, [t[0], t[1] - h, t[2]], RY(0.2)), h, { r: Math.max(1.6, E.u(d) * 1.1), arms: [[h - 6, 26, 2], [h - 13, 20, 2]] }); line(prev, n, 9, 1); prev = n; });
  /* wires from the near pole on, over the houses, and up to the big cables */
  [[1470, 222, 70], [1470, 238, 70], [1470, 256, 70], [1470, 300, 74]].forEach((q, i) => wire(b, E, tA[Math.min(i, tA.length - 1)], R(...q), 5 + i, 1.8));
  [[1476, 400, 66], [1476, 486, 70]].forEach((q, i) => wire(b, E, add3(near.o, [0, near.h - 18 - i * 14, 0]), R(...q), 4, 2));
  const low = [wire(b, E, add3(near.o, [0, near.h - 30, 0]), add3(mid.o, [0, mid.h - 22, 0]), 12, 2), wire(b, E, add3(near.o, [-3, near.h - 38, 0]), add3(mid.o, [0, mid.h - 30, 0]), 18, 1.6)];
  yield;

  /* ---- the houses ---- */
  const at = (x, y, q) => { const v = P.R(x, y, 1); return E.level(v[0], v[1], q); };
  { /* the near one: we see its long side, under the eaves */
    const c = at(1213, 662, 30), e = at(1440, 540, 30), dir = Math.atan2(e[0] - c[0], e[2] - c[2]);
    const w = 70, d = 46, q = RY(dir - Math.PI / 2), o = add3(add3(c, spin(q, [w / 2, 0, 0])), spin(q, [0, 0, -(d / 2 + 5)])); o[1] = 0;
    const h = on(b, o, q); house(h, { w, d, h: 28, rise: 17, wall: 1, trim: 3, side: 2, over: 5, rows: 6 });
    slats(h.on(-w * 0.13, 15, d / 2 + 0.3), 10, 13, 13, 1); slats(h.on(w * 0.2, 15, d / 2 + 0.3), 9, 13, 13, 1);
    h.run([[-w / 2 - 1, 23.4, d / 2 + 5.3], [-w / 2 - 1, 21.6, d / 2 + 5.2], [-w / 2 + 1.6, 19.6, d / 2 + 0.8], [-w / 2 + 1.6, 0, d / 2 + 0.8]], 0.5, 3, 1); h.cyl(0, 23.4, d / 2 + 5.3, 0.42, w + 4, 3, RZ(Math.PI / 2));
  }
  yield;
  { /* the middle one turns its gable to us */
    const c = at(1118, 712, 48), h = on(b, [c[0], 0, c[2]], RY(0.72)); house(h, { w: 62, d: 46, h: 31, rise: 16, wall: 9, side: 4, over: 5, rows: 6 });
    slats(h.on(-31.3, 15, 1, RY(-Math.PI / 2)), 17, 13, 11, 1); h.box(-31.4, 26.4, 0, 0.5, 1, 46, 1).box(-34, 25, -12, 6, 0.6, 20, 5, RZ(0.25)); h.box(0, 14, 23.4, 26, 14, 0.6, 1);
  }
  yield;
  { const c = at(905, 818, 46), h = on(b, [c[0], 0, c[2]], RY(0.8)); house(h, { w: 78, d: 50, h: 31, rise: 15, wall: 9, side: 4, over: 5, rib: 4 }); slats(h.on(-39.3, 17, 6, RY(-Math.PI / 2)), 16, 10, 7, 1); slats(h.on(-39.3, 17, -14, RY(-Math.PI / 2)), 12, 10, 7, 1); }
  yield;
  { const c = at(760, 850, 42), h = on(b, [c[0], 0, c[2]], RY(0.5)); house(h, { w: 90, d: 60, h: 28, rise: 14, wall: 9, side: 4, over: 5, rib: 6 }); }
  yield;
  { const c = at(1004, 800, 44), h = on(b, [c[0], 0, c[2]], RY(-0.35)); house(h, { w: 84, d: 54, h: 30, rise: 16, wall: 1, side: 4, over: 5, rib: 5 }); }
  yield;
  /* the town behind, small and pale */
  yield* times(110, 10, () => { const d = b.R(1500, 4200), x = b.R(-60, 1010), q = M(x, 862, d), w = b.R(40, 110), k = b.R(24, 52); const t = on(b, [q[0], 0, q[2]], RY(b.R(-0.9, 0.9))); house(t, { w, d: b.R(50, 80), h: k, rise: b.R(14, 26), wall: b.chance(0.4) ? 1 : 9, ribs: 0, over: 7, far: 1 }); });
  b.box(0, -3, -3400, 12000, 6, 5600, 19);
  if (!wide) {
    /* on a tall page one sees where the street begins, and a wall that somebody's garden is behind */
    b.box(0, -3, -350, 3000, 6, 500, 28, null, 0.3); [[-7.6, 300], [-6.9, 300]].forEach(([x, l]) => b.box(x, 0.06, -240, 0.42, 0.1, l, 0, null, 0.5));
    const c = E.at(S.w + 6, hz, 96), W0 = c[0] - E.at(S.w * 0.4, hz, 96)[0], w = on(b, [c[0] - W0 / 2, 0, c[2]], RY(-0.05)); w.box(0, 5.6, 0, W0, 11.2, 1.8, 9, null, 0.62).box(0, 11.6, 0, W0 + 1, 0.9, 2.8, 0, null, 0.3); for (let i = 1; i < 5; i++) w.box(0, i * 2.24, 0.92, W0, 0.14, 0.06, 1); for (let i = 0; i < 5; i++) for (let j = 0; j < W0 / 5; j++) w.box(-W0 / 2 + j * 5 + (i % 2 ? 2.5 : 0.2), i * 2.24 + 1.12, 0.92, 0.12, 2.24, 0.06, 1);
  }
  yield* times(34, 3, () => { const d = b.R(700, 1300), x = b.R(-30, 900), q = M(x, 862, d), k = b.R(20, 34); house(on(b, [q[0], 0, q[2]], RY(b.R(-0.9, 0.9))), { w: b.R(50, 90), d: b.R(50, 70), h: k, rise: b.R(14, 24), wall: b.chance(0.5) ? 1 : 9, ribs: 0, over: 7 }); });

  /* ---- leaves: where on the page, how far, how wide and how small, in pixels ---- */
  const leaves = (l, flat, far) => each(l, ([x, y, d, r, n, z]) => bush(b, R(x, y, d), u(r, d), n, u(z, d), flat, far));
  yield* leaves([[1412, 700, 40, 52, 520, 14], [1440, 770, 38, 56, 520, 14], [1360, 770, 44, 36, 260, 12], [1398, 846, 36, 62, 620, 14], [1294, 850, 48, 58, 620, 12], [1226, 822, 56, 42, 460, 11], [1180, 800, 60, 28, 220, 10], [1176, 880, 60, 54, 480, 11], [1072, 872, 84, 50, 420, 9], [962, 846, 130, 30, 300, 7], [925, 882, 130, 38, 360, 7], [1000, 888, 120, 42, 320, 8]], 0.7);
  yield* leaves([[640, 884, 460, 40, 210, 5], [548, 892, 520, 36, 150, 5], [735, 886, 300, 34, 200, 5], [470, 896, 640, 34, 120, 4], [800, 888, 260, 30, 200, 5], [860, 884, 200, 30, 220, 6], [350, 896, 700, 26, 80, 4]], 0.42, true);
  if (wide) [[1430, 890, 42, 120], [1310, 915, 52, 110], [1170, 925, 64, 84], [1050, 925, 90, 70]].forEach(([x, y, d, r]) => { const q = R(x, y, d), k = u(r, d); b.put('ball', ...q, k * 2.2, k * 1.3, k * 1.4, 2); });
  /* what hangs over the wall */
  else yield* each([[372, 772, 98, 30, 420], [330, 782, 97, 24, 330], [286, 778, 99, 20, 260], [246, 786, 99, 16, 190], [206, 784, 99, 13, 130]], ([x, y, d, r, n]) => bush(b, E.at(S.w - (390 - x), hz + (y - 763) * t1, d), r * t1 * E.u(d), n, 7 * E.u(d), 0.7));

  /* aerials */
  [[1128, 706, 150, 26, 7], [958, 800, 330, 22, 8], [842, 812, 420, 24, 9], [1052, 700, 160, 20, 6]].forEach(([x, y, d, h, k], i) => aerial(b, E, R(x, y, d), h, k, 0.4 + i * 0.7, 1.2));
  for (let i = 0; i < 16; i++) { const d = b.R(800, 1300), q = M(b.R(110, 880), 838, d); aerial(b, E, q, b.R(18, 34), b.R(9, 14), b.R(0, 3), 1); }
  yield;

  /* ---- what moves: a few cables in the wind, birds, what is sent along the wires, a train far off ---- */
  const seat = (l, t, a, k) => { const P = along(l).at(t); return { P: [P[0], P[1] + (l === fat ? u(6, 42) : 0), P[2]], a, k }; }, spots = [];
  [[0.585, 0.9], [0.602, 1.2], [0.665, -1.0], [0.72, 0.8]].forEach(([t, a]) => spots.push(seat(fat, t, a, 0.66)));
  [[low[0], 0.45, 0.9], [low[0], 0.53, -1.1], [low[1], 0.5, 0.8]].forEach(([l, t, a]) => spots.push(seat(l, t, a, 1.15)));
  [[4, 0.3, 0.9], [4, 0.36, 1.2], [4, 0.5, -0.8], [5, 0.44, 1], [6, 0.62, -1.2]].forEach(([w, t, a]) => { if (wires[w]) spots.push(seat(wires[w], t, a, 1.5)); });
  const flock = Flock(spots, 5), runs = wires.slice(0, 7).map(along), sent = []; let nextRun = 2, seen = [0, 0], last = 0;
  const live = (g, t, S, p) => {
    const dt = clamp(t - last, 0, 0.3); last = t;
    swings.forEach(([l, px, o], n) => { const m = l.length - 1, q = E.path((o.r ? Rp : Mp)(l.map(([x, y, d], i) => { const e = Math.sin(i / m * Math.PI); return [x + e * o.swing * Math.sin(t * 0.7 + n * 2) * 1.2, y + e * o.swing * 0.35 * Math.sin(t * 1.4 + n), d]; })), 9), d0 = l[0][2], d1 = l[m][2]; cable(g, q, (e) => u(px, lerp(d0, d1, e)) / 2); (o.at || []).forEach((e) => splice(g, q, e, u(px, lerp(d0, d1, e)) * 0.78, u(o.len || px * 3, lerp(d0, d1, e)))); });
    if (!S.phone) { const vx = S.ptr.x - seen[0], vy = S.ptr.y - seen[1]; seen = [S.ptr.x, S.ptr.y]; const quick = Math.hypot(vx, vy) > 3; flock.scare((o) => { const q = E.see(o.P); return (quick && S.ptr.seen && Math.hypot(q[0] - S.ptr.x, q[1] - S.ptr.y) < 90) || (S.focusK > 0.35 && U.hash(Math.floor(t * 9), o.s) > 0.86); }); }
    flock.draw(g, t, STILL);
    if (STILL) return;
    if (t > nextRun) { nextRun = t + 1.6 + Math.random() * 3.4; sent.push({ w: Math.floor(Math.random() * runs.length), t: 0 }); }
    for (let i = sent.length; i--;) { const o = sent[i], r = runs[o.w]; o.t += dt * 120 / r.len; if (o.t > 1.05) { sent.splice(i, 1); continue; } const a = r.at(1 - o.t), c = r.at(1 - o.t + 5 / r.len), d = dot3(sub3(a, E.p.eye), E.F); g.pipe(a, c, 2.6 * E.u(d), 8); }
    const k = (t % 74) / 26; if (k < 1 && t > 20) { const X = lerp(-1500, 1500, k); for (let i = 0; i < 5; i++) { const c = [X - i * 47, 40, -2050]; g.box(...c, 44, 26, 26, 1).box(c[0], 44, c[2] + 13.4, 38, 8, 1, 9); } }
  };

  for (let i = 0; i < 46; i++) { const d = b.R(690, 1150), q = M(b.R(-20, 900), b.R(853, 872), d); b.box(...q, b.R(5, 9), b.R(6, 9), 1, 21, RY(b.R(-0.4, 0.4))); }
  return { bounds: { c: [10, 30, -60], r: 120 }, sun: [0.74, 0.55, 0.3], far: 1500, haze: 1.25, lean: 0.5, live };
}

/* ---------- the descent: a bare wall, and one socket ----------
   The street is only there as the shadow it throws in through a window: poles, wires, birds. Everything stands behind the
   camera; what is seen of it is where its shadow falls. */
function socket(b, wide) {
  const E = Eye(eyeOf('descent'), S.w, S.h), cx = S.w / 2, cy = S.h / 2, dp = clamp(Math.min(S.w, S.h) * 0.3, 128, 232), s = S.h / 900, U1 = E.u(60), sun = nrm([0.46, 0.42, 0.78]);
  const at = (x, y) => E.at(x, y, 60), px = (v) => v * U1;
  /* the place, z in front of the wall, whose shadow falls on a point of the page */
  const cast = (x, y, z) => add3(at(x, y), sun, z / sun[2]);
  b.box(0, 0, -1, 400, 400, 2, 22);
  /* the socket: a plate with a rim, a face in it, two slots and a round hole */
  const g = on(b, at(cx, cy)), w = px(dp * 11 / 24), h = px(dp * 15 / 24), k = px(dp / 24);
  g.box(0, 0, 0.16, w, h, 0.32, 1).box(0, 0, 0.4, w * 0.94, h * 0.955, 0.3, 23).box(0, 0, 0.62, w * 0.72, h * 0.74, 0.3, 23).box(0, 0, 0.6, w * 0.755, h * 0.765, 0.16, 1);
  [[-2.1, 2.2, 0.72, 3.2], [2.1, 2.2, 0.72, 2.6]].forEach(([x, y, a, c]) => g.box(x * k, y * k, 0.74, a * k, c * k, 0.14, 24)); g.cyl(0, -4.03 * k, 0.74, 1.3 * k, 0.14, 24, RX(Math.PI / 2));
  g.cyl(0, h * 0.425, 0.56, 0.42 * k, 0.12, 1, RX(Math.PI / 2)).cyl(0, -h * 0.425, 0.56, 0.42 * k, 0.12, 1, RX(Math.PI / 2));
  /* the pipe it is fed by, down from the ceiling, with its clips */
  g.cyl(0, h / 2 + 30, 0.5, px(5 * s), 60, 0); for (let i = 0; i < 5; i++) g.box(0, h / 2 + px(34 * s) + i * px(92 * s), 0.55, px(17 * s), px(6 * s), 1.2, 0);
  g.box(0, h / 2 + px(4), 0.4, px(18 * s), px(12 * s), 1.1, 1);
  /* the foot of the wall, and the end of a lead that nobody has put back */
  const fl = at(cx, S.h - 46 * s)[1]; b.box(0, fl, 0.4, 400, px(30 * s), 0.8, 0).box(0, fl - px(16 * s) - 1, 20, 400, 2, 40, 1);
  { const l = E.path([[S.w + 60, S.h - 20 * s, 48], [S.w - 90 * s, S.h - 16 * s, 48], [S.w - 210 * s, S.h - 34 * s, 49], [S.w - 330 * s, S.h - 18 * s, 49], [S.w - 420 * s, S.h - 30 * s, 50], [S.w - 478 * s, S.h - 46 * s, 50]], 9); if (wide) { cable(b, l, 0.24, 2); const e = l[l.length - 1], d = nrm(sub3(e, l[l.length - 4])); b.pipe(add3(e, d, -0.4), add3(e, d, 1.7), 0.62, 3).pipe(add3(e, d, 1.6), add3(e, d, 2), 0.78, 3); [-0.3, 0.3].forEach((o) => b.pipe(add3(add3(e, d, 2), [0, o, 0]), add3(add3(e, d, 3.1), [0, o, 0]), 0.1, 0)); } }
  /* the window: four sides far wider than the page, and its bars */
  const zq = 96, q = wide ? [[cx - 402 * s, 208 * s], [cx + 418 * s, 74 * s], [cx + 438 * s, 700 * s], [cx - 382 * s, 806 * s]] : [[cx - 190 * s, 236 * s], [cx + 196 * s, 172 * s], [cx + 204 * s, 660 * s], [cx - 182 * s, 716 * s]], Q = q.map(([x, y]) => cast(x, y, zq));
  const slab = (A, B, off, wd) => { const X = nrm(sub3(B, A)), Y = nrm(crs([0, 0, 1], X)); b.box(...add3(mix3(A, B, 0.5), Y, off), 320, wd, 0.4, 1, axes(X, Y, [0, 0, 1])); };
  slab(Q[1], Q[0], -70, 140); slab(Q[3], Q[2], -70, 140); slab(Q[0], Q[3], -70, 140); slab(Q[2], Q[1], -70, 140);
  const bar2 = (A, B, wd) => { const X = nrm(sub3(B, A)), Y = nrm(crs([0, 0, 1], X)); b.box(...mix3(A, B, 0.5), Math.hypot(...sub3(B, A)) + 2, wd, 0.4, 1, axes(X, Y, [0, 0, 1])); };
  bar2(mix3(Q[0], Q[1], 0.27), mix3(Q[3], Q[2], 0.27), px(15 * s)); bar2(mix3(Q[0], Q[1], 0.75), mix3(Q[3], Q[2], 0.75), px(15 * s)); bar2(mix3(Q[0], Q[3], 0.36), mix3(Q[1], Q[2], 0.36), px(9 * s));
  /* what stands outside it */
  const zs = 112, P = (x, y) => cast(cx + x * s * (wide ? 1 : 0.62), y * s, zs), pw = (v) => px(v * s);
  b.pipe(P(250, -200), P(214, 1000), pw(17), 1); [[226, 40], [310, 26]].forEach(([y, d], i) => { const A = P(246 - i * 4 - 150 + i * 40, y + d), B = P(246 - i * 4 + 146 - i * 30, y - d * 0.6); b.pipe(A, B, pw(7), 1); for (let j = 0; j < 4 - i; j++) { const c = mix3(A, B, 0.06 + j / (3 - i) * 0.88); b.put('pin', c[0], c[1] + pw(17), c[2], pw(20), pw(30), pw(20), 1); } });
  { const c = P(176, 392); b.cyl(...c, pw(44), pw(126), 1).put('lid', c[0], c[1] + pw(66), c[2], pw(100), pw(20), pw(100), 1).put('pin', c[0] - pw(14), c[1] + pw(92), c[2], pw(22), pw(40), pw(22), 1); }
  const wires = [[[-520, 356], [-150, 432], [104, 262]], [[-520, 300], [-140, 408], [152, 244]], [[-520, 470], [-120, 540], [150, 322]], [[250, 236], [420, 300], [620, 250]], [[330, 220], [470, 262], [640, 206]], [[-520, 180], [-60, 330], [560, 40]]];
  const strung = wires.map((l) => { const c = [0, 1].map((i) => 2 * l[1][i] - (l[0][i] + l[2][i]) / 2); return arcs(26, (t) => P(...[0, 1].map((i) => (1 - t) * (1 - t) * l[0][i] + 2 * t * (1 - t) * c[i] + t * t * l[2][i]))); });
  [0, 2, 3, 4].forEach((i) => cable(b, strung[i], pw(i === 2 ? 2.6 : 1.7), 1));
  const spots = [[0, 0.3, 1.2], [0, 0.35, 1.8], [0, 0.55, -1.3], [2, 0.42, 1.3], [2, 0.62, -1.6]].map(([w, t, a]) => { const p = along(strung[w]).at(t); return { P: p, a, k: pw(17) }; }), flock = Flock(spots, 9), hung = Chambers(); let seen = [0, 0];
  const live = (g, t, S, p) => {
    [1, 5].forEach((n) => { const a = 6 * Math.sin(t * 0.9 + n); cable(g, strung[n].map((p, i, l) => add3(p, [a * 0.02, 0.09 * a, 0], Math.sin(i / (l.length - 1) * Math.PI))), pw(1.7), 1); });
    /* a branch at the edge of it */
    for (let i = 0; i < 120; i++) { const e = i / 120, a = g.R(-0.5, 0.5), r = 60 + g.r() * 190, c = P(-430 + e * 210 + Math.sin(a * 4) * r * 0.25 + 5 * Math.sin(t * 0.8 + e * 5), 668 - r * 0.8 * Math.sin(e * 3.1) + 4 * Math.sin(t * 1.1 + i)); g.put('leaf', ...c, pw(27), pw(30), 1, 1, RZ(g.R(0, 6.28) + 0.12 * Math.sin(t * 1.3 + i))); }
    const vx = S.ptr.x - seen[0], vy = S.ptr.y - seen[1]; seen = [S.ptr.x, S.ptr.y]; const quick = Math.hypot(vx, vy) > 3;
    if (!STILL) flock.scare((o) => { const q = E.see(add3(o.P, sun, -o.P[2] / sun[2])); return quick && S.ptr.seen && Math.hypot(q[0] - S.ptr.x, q[1] - S.ptr.y) < 90; });
    flock.draw(g, t, STILL); if (Line.hole > 0.5) hung(g, t, S, p);
  };
  return { bounds: { c: [sun[0] * 70, sun[1] * 70, 54], r: wide ? 62 : 44 }, sun, far: 900, haze: 2, lean: 0.35, live, cast: true, sharp: true };
}

const POSES = (name, wide, S, z) => {
  if (name === 'home') return wide ? { eye: [0, 16, 0], look: [0, 59, -100], fov: 0.88 } : { eye: [0, 16, 0], look: [0, 59, -100], fov: 1.06 };
  if (name === 'descent') return { eye: [0, 0, 60], look: [0, 0, 0], fov: 0.8 };
  /* the camera leans a little, about what it looks at. Where words lie on a thing that was built, it looks at that thing: so it stays under them */
  if (name === 'book' || name === 'book~') return { eye: [0, 0, 0], look: [0, 0, -22], fov: 0.8, set: 'book', shift: wide ? [(560 / 1440 - 0.5) * 2, (0.5 - 380 / 900) * 2] : [0, (0.5 - upTo(z.h) / z.h) * 2] };
  if (name === 'archive' || name === 'archive~') { const z = -40 * (1 - Math.exp(-Page.scrolled('archive') / 3300)); return { eye: [0, 0, z], look: [0, 0, z - 100], fov: 0.8, set: 'archive', shift: [0, (0.5 - 330 / 900) * 2] }; }
  if (name === 'wall' || name === 'wall~') return { eye: [0, 0, 0], look: [0, 0, -100], fov: 0.8, set: 'wall', shift: [0, (0.5 - 430 / 900) * 2] };
  /* reading goes down the poles, at their distance as fast as the page does */
  if (name === 'forum' || name === 'forum~') { const y = 15 + (S.sec === 'forum' || Page.seen === 'forum' ? Math.max(0, Page.rows.max - Page.scrolled('forum')) : 0) * SKY.dl * Math.tan(0.4) * 2 / S.h; return { eye: [0, y, 0], look: [0, y, -100], fov: 0.8, set: 'forum', shift: [0, (0.5 - SKY.hz) * 2] }; }
  if (name === 'music' || name === 'music~') return { eye: [0, 15, 0], look: [0, 15, -29], fov: 0.8, set: 'music', shift: [0, (0.5 - TONE.hz) * 2] };
  if (name === 'gate' || name === 'gate~') return { eye: [0, 15, 0], look: [0, 15, -GATE.d], fov: 0.8, set: 'gate', shift: [0, (0.5 - GATE.hz) * 2] };
  if (name === 'descent~') return { eye: [0, -3, 30], look: [0, -1, 0], fov: 0.8 };
  return { eye: [0, 16, 0], look: [0, 59, -100], fov: 0.88, set: 'home' };
};
