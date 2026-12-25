/* ---------- gate: the water at the bottom ----------
   In more than one language a well and an eye are the same word. At the bottom of this one there is water. Steps go down to it
   from two sides, the way lids do, and the posts that were driven in along its edge are the lashes. What it sees is what is
   above it: the way one came, and at the far end of that the round grating, and somebody in it who leans over the rim. That is
   the pupil, and the word for it once meant that too: the small person one finds in the eye of another. The plumb line that
   came down through every section ends here, a hand over the water. Every letter that is written runs down it and falls in;
   a wrong word is a stone. */
const BEND = `uniform vec4 RIP[6];uniform vec4 WET;
/* still water: what is seen in it is never quite still. WET: how deep it begins, how restless it is, the time, the size of a px here */
vec3 bend(vec2 q,float z){if(z<WET.x)return vec3(0.);vec2 o=(vec2(n1(q*vec2(.012,.055)/WET.w+vec2(WET.z*.5,WET.z*.23)),n1(q*vec2(.018,.07)/WET.w+vec2(9.,-WET.z*.31)))-.5)*WET.y;float l=0.;
 for(int i=0;i<6;i++){vec4 r=RIP[i];if(r.w<=0.)continue;vec2 v=q-r.xy;float d=length(v),e=(d-r.z)/WET.w,g=exp(-e*e/700.)*r.w;o+=v/max(d,1.)*sin(e*.21)*g;
  float a=atan(v.y,v.x),br=step(.3,n1(vec2(a*5.+float(i)*9.,r.z*.02)));l=max(l,(1.-smoothstep(.35,1.15,abs(d-r.z)))*br*min(1.,r.w*.16));l=max(l,(1.-smoothstep(.3,1.,abs(d-r.z+15.*WET.w)))*(1.-br*.7)*min(.8,r.w*.09));}
 return vec3(o,l);}
`;
const Pool = (() => {
  const WATER = -940, R = 30, AW = 28, K = 4, T = Math.PI * 2, TREAD = 2.9, RISE = 2.3, h = U.hash, { lerp, clamp } = U;
  let tt = 0, letters = 0, moving = false, wild = 0, who = 0, near = 1, gone = 0, away = 0, was = false, drip = 0; const gaze = [0, 0], pos = [[], []], rings = [], drops = [];
  /* how many drops have fallen in that nobody wrote: the sound goes by it */
  const fell = { i: 0 };
  const wide = () => S.w > S.h * 0.95;
  /* the camera hangs on the axis, so high over the water that the pool is as wide as an eye is on this page */
  function pose() { const q = V.gate.at(), fov = wide() ? 0.98 : 1.16, F = S.h / 2 / Math.tan(fov / 2), d = AW * F / q.a; return { eye: [0, WATER + d, 0], look: [0, WATER - 60, 0], fov, F, d, roll: 0, set: 'gate', shift: [q.cx / (S.w / 2) - 1, 1 - q.cy / (S.h / 2)] }; }
  /* where the plumb line hangs, from the middle of the eye, in px */
  const bob = (a) => [0.455 * a, -0.235 * a];
  function step(t) {
    const dt = clamp(t - tt, 0, 0.3), q = V.gate.at(), st = V.gate.step(), now = V.hold || V.fresh, lids = V.gate.lids(); tt = t; moving = false;
    const go = (v, to, up, down) => { const n = v + clamp(to - v, -down * dt, up * dt); if (Math.abs(n - to) > 0.003) moving = true; return now ? to : n; };
    const g = V.gate.gaze(), to = [clamp(g[0] * 0.25 + g[2] * 0.28, -0.4, 0.4) * q.a, clamp(g[1] * 0.09 + g[3] * 0.12, -0.14, 0.15) * q.a];
    [0, 1].forEach((i) => { const v = to[i] - gaze[i]; gaze[i] += v * (now ? 1 : 1 - Math.exp(-dt * 11)); if (Math.abs(v) > 0.8) moving = true; });
    const n = st === 'one' ? V.gate.letters() : 0, b = bob(q.a), fall = (x, y, amp, own) => drops.push({ x, y, t, amp, own }); if (n > letters) fall(b[0], b[1], 7); letters = n;
    if (V.gate.wrong() && !was) { for (let i = 0; i < 3; i++) rings.push({ x: (h(t, i) - 0.5) * 0.7 * q.a, y: (h(t, i + 5) - 0.5) * 0.3 * q.a, t: t + i * 0.07, amp: 15 }); wild = 1; who = 0; } was = V.gate.wrong();
    /* and now and then one falls by itself */
    if (t > drip) { if (drip && st === 'one' && !now) fall(b[0], b[1], 4, true); drip = t + 5 + 7 * h(Math.floor(t), 3); }
    for (let i = drops.length - 1; i >= 0; i--) if (t - drops[i].t > 0.4) { const p = drops.splice(i, 1)[0]; rings.push({ x: p.x, y: p.y, t, amp: p.amp }); if (p.own) fell.i++; }
    while (rings.length > 6) rings.shift(); for (let i = rings.length - 1; i >= 0; i--) if (t - rings[i].t > 4) rings.splice(i, 1); if (drops.length || rings.some((r) => t - r.t < 2)) moving = true;
    wild *= Math.exp(-dt * 1.5); if (wild > 0.04) moving = true;
    const here = st === 'one' || st === 'opening', w = V.gate.wide(); who = go(who, here && (now || wild < 0.25) && lids[0] > 0.2 ? 1 : 0, 0.8, 3); near = go(near, st === 'opening' || w === 'dilated' ? 1.5 : w === 'narrow' ? 0.76 : 1, 3, 3);
    gone = go(gone, st === 'two' || st === 'desk' ? 1 : 0, 0.9, 2); away = go(away, st === 'desk' ? 1 : 0, 0.6, 1);
    return { q, st, lids, dt: now ? 9 : dt };
  }
  const place = (side, i, to, dt) => { const l = pos[side], p = l[i] === undefined ? 0 : l[i], v = to < p ? 7.5 + 4 * h(i, 41 + side) : 2.2 + 2.6 * h(i, 43 + side), n = p + clamp(to - p, -v * dt, v * dt); l[i] = n; if (Math.abs(n - to) > 0.004) moving = true; return n; };

  /* ---- what stands still: the well, down to the water ---- */
  SETS.gate = (b) => {
    const r = b.R;
    for (let l = 0; l < 20; l++) {
      const y = WATER + 9 + l * 7.4, n = 36, ledge = l % 3 === 2;
      for (let i = 0; i < n; i++) {
        const a = (i + (l % 2) * 0.5) / n * T, tw = b.yaw(-a + Math.PI / 2), w = T * R / n, x = Math.cos(a), z = Math.sin(a);
        b.box(x * (R + 1.4), y - 3.6, z * (R + 1.4), w * 1.04, 7.3, 3, b.chance(0.3) ? 0 : b.chance(0.3) ? 7 : 1, tw);
        if (ledge) b.box(x * (R - 1.2), y, z * (R - 1.2), w * 1.02, 0.5, 3.6, b.chance(0.62) ? 0 : 1, tw);
        if (l && b.chance(0.3)) { const o = r(0.8, 3.4), k = r(1.2, 4.8); b.box(x * (R - o / 2), y - r(1.4, 4.4), z * (R - o / 2), w * r(0.3, 0.9), k, o, b.chance(0.5) ? 0 : 1, tw); }
      }
    }
    for (let i = 0; i < 13; i++) { const a = i / 13 * T + r(-0.12, 0.12); b.cyl(Math.cos(a) * 27.8, WATER + 78, Math.sin(a) * 27.8, r(0.4, 1.2), 130, i % 3 ? 2 : 1); }
    for (let i = 0; i < 6; i++) { const a = r(0.6, 2.5) + (i % 2) * Math.PI, k = r(20, 26); b.cyl(Math.cos(a) * k, WATER + 90, Math.sin(a) * k, r(0.03, 0.08), 170, 1); }
    return { bounds: { c: [0, WATER + 6, 0], r: 38 }, sharp: true, far: 1500, haze: 5, sun: [-0.17, 0.95, -0.24], lamp: [0, WATER + 3, 0], lean: 0.4, live, cast: true };
  };

  /* ---- what moves: the steps, the posts, and everything that is only in the water. What of it stands still is the pieces of the last drawing ---- */
  function live(b, t) {
    const { q, st, lids, dt } = step(t), { a, u } = q, P = pose(), { F, d } = P, m = d / F, night = S.night > 0.5, page = [S.w, S.h, q.cx, q.cy, a, u, d];
    const up = (v) => 0.4 * AW * Math.pow(Math.max(0, 1 - v * v), 0.84) * (1 + 0.12 * v), lo = (v) => 0.31 * AW * Math.pow(Math.max(0, 1 - v * v), 1.1) * (1 - 0.14 * v), W = [1, 0.79, 0.58, 0.37, 0.17, 0, 0, 0, 0], N = 30, LV = 7;
    /* a point of the edge of a step: which side, which step up from the water, how far along, how far drawn back */
    const edge = (side, l, s, o) => { const c = -Math.cos(Math.PI * s), v = clamp(c, -0.9999, 0.9999), A = AW + l * TREAD * 0.62, b0 = side ? lo(v) : up(v), base = b0 + l * TREAD * (0.75 + 0.25 * (1 - v * v)), way = side ? b0 - 0.56 * lo(v) : b0 + 0.56 * lo(v), y = base - way * (1 - o) * W[l] + away * 46; return [v * A, side ? y : -y]; };
    for (let side = 0; side < 2; side++) for (let i = 1; i <= N; i++) place(side, i, lids[side], dt);
    b.keep('steps', [...page, away, ...pos[0], ...pos[1]].join(), () => {
      for (let side = 0; side < 2; side++) for (let l = 0; l < LV; l++) {
        const n = N + l * 2, y = WATER + 0.7 + l * RISE;
        for (let i = 0; i < n; i++) {
          const j = (k) => (k + (k > 0 && k < n ? (h(k + l * 40, side + 3) - 0.5) * 0.7 : 0)) / n, s0 = j(i), s1 = j(i + 1), o = pos[side][Math.round(s0 * N) + 1], p0 = edge(side, l, s0, o), p1 = edge(side, l, s1, o), dx = p1[0] - p0[0], dz = p1[1] - p0[1], len = Math.hypot(dx, dz); if (len < 0.05) continue;
          const nx = (side ? -dz : dz) / len, nz = (side ? dx : -dx) / len, turn = b.yaw(Math.atan2(-dz, dx)), k = h(i + l * 50, 7 + side), D = TREAD + 5.4, cut = k > 0.93 ? 1.3 : 0, cx = (p0[0] + p1[0]) / 2, cz = (p0[1] + p1[1]) / 2, at = (f, yy) => [cx + nx * f, yy, cz + nz * f];
          const c = at(cut + D / 2, y - 2.2 - (k > 0.86 ? 0.5 : 0)); b.box(c[0], c[1], c[2], len * 1.03, 4.4, D, k < 0.5 ? 5 : k < 0.78 ? 0 : k < 0.9 ? 7 : 1, turn, h(i, l * 3 + side));
          if (!l) { const e = at(0.55, y + 0.1); b.box(e[0], e[1], e[2], len * 1.1, 1.3, 1.1, 1, turn, 0.3); } else if (h(i, l + 60) > 0.55) { const e = at(0.2, y + 0.1); b.box(e[0], e[1], e[2], len * 1.02, 0.4, 0.4, 1, turn, 0.4); }
          if (l && h(i + l * 9, 71 + side) > 0.86) { const e = at(1.3 + h(i, 5), y + 0.6); b.box(e[0], e[1], e[2], 0.7 + h(i, 6), 1.2, 0.6 + h(i, 8), h(i, 9) > 0.5 ? 0 : 1, turn, 0.6); }
        }
        /* the posts along the edge: seen from above they all lean away from the middle */
        if (l === 0) { const M = side ? 25 : 41; for (let i = 0; i < M; i++) { const g = h(i, 81 + side); if (g < 0.07) continue; const s = 0.035 + 0.93 * (i + 0.36 + 0.28 * h(i, 83)) / M, o = pos[side][Math.round(s * N) + 1] || 0, p = edge(side, 0, s, o), out = Math.abs(p[0]) / AW, H = (side ? 2.6 + 2.8 * g : 8 + 6.4 * g) * (0.66 + 0.56 * out), z = p[1] + (side ? 0.7 : -0.7), le = 0.13 * H; b.pipe([p[0], y - 1, z], [p[0] + p[0] / AW * le, y + H, z + (side ? le : -le) * 0.6], (0.13 + 0.12 * h(i, 85)) * (side ? 0.7 : 1), 1, 0.4); } }
      }
      /* who came down as far as this */
      [[0, 3, 0.21, 2.1], [1, 4, 0.72, 0.4], [1, 4, 0.735, 2.6]].forEach(([side, l, s, w], i) => { const p = edge(side, l, s, 1), z = p[1] + (side ? 1.4 : -1.4); figure(b, p[0], WATER + 0.7 + l * RISE, z, 1.9 + i * 0.05); });
    });

    /* ---- in the water. All of this lies under its surface as far as the real thing stands above it, and is laid out on the page: X, Y in px from the middle of the eye, e how deep */
    const DEEP = R * F / (0.43 * a) - d, far = (X, Y, e) => { const k = (d + e) / F * K; return [X * k, WATER + d - (d + e) * K, Y * k]; }, px = (e) => (d + e) / F * K, RI = 0.43 * a * (1 - 0.94 * gone), f0 = (e) => e / DEEP, look = gaze.map((v) => Math.round(v * 20) / 20), gx = (e) => look[0] * f0(e), gy = (e) => look[1] * f0(e);
    b.keep('well', [...page, ...look, night].join(), () => {
      const LEV = 5; for (let j = 0; j < LEV; j++) { const e0 = DEEP * j / LEV, e1 = DEEP * (j + 1) / LEV, e = (e0 + e1) / 2; for (let i = 0; i < 32; i++) { const c = (i + (j % 2) * 0.5) / 32 * T, y = WATER + d - (d + e) * K, k = px(e), off = [gx(e) * k, gy(e) * k]; b.box(Math.cos(c) * (R + 0.6) * K + off[0], y, Math.sin(c) * (R + 0.6) * K + off[1], T * R / 32 * K * 1.05, (e1 - e0) * K, 1.2 * K, night || Math.cos(c + 0.5) * 0.8 - Math.sin(c + 0.5) * -0.9 + (h(i, j + 70) - 0.5) * 0.5 < 0.05 ? 5 : 9, b.yaw(-c + Math.PI / 2), 0.4 + (h(i, j) > 0.86 ? 0.2 : 0) + j * 0.05); } }
      /* cracks in the wall: they begin at the corners, divide, and run toward the light. Where the light falls on it nothing else is drawn but the joints, here and there */
      const on = (c, e, k) => { const rr = R * F / (d + e) * (k || 0.985); return far(gx(e) + rr * Math.cos(c), gy(e) + rr * Math.sin(c), e); };
      const crack = (mid, c, e, w, n, s) => { let p = null; for (let j = 0; j < 11 && e < DEEP * 0.84; j++) { const C = on(mid + c, e); if (p) b.pipe(p, C, w * K, 1, 0.4); p = C; if (n && h(s, j + 60) > 0.66) crack(mid, c + (h(s, j + 70) > 0.5 ? 0.05 : -0.05), e, w * 0.62, n - 1, s * 3.7 + j + 1); e += DEEP * (0.035 + 0.075 * h(s, j + 30)); c = c * 1.17 + (h(s, j + 40) - 0.5) * 0.085; w *= 0.96; } };
      for (let i = 0; i < 12; i++) crack(i % 2 ? Math.PI : 0, (h(i, 21) - 0.5) * 0.24, DEEP * (0.02 + 0.09 * h(i, 24)), 0.1 + 0.12 * h(i, 23), 2, i + 3);
      if (!night) for (let j = 1; j < LEV; j++) for (let i = 0; i < 48; i++) { const c = i / 48 * T; if (Math.cos(c - 0.344) > 0.1 && h(i, j + 110) > 0.4) b.pipe(on(c, DEEP * j / LEV, 0.99), on(c + T / 48, DEEP * j / LEV, 0.99), (0.05 + 0.05 * h(i, j)) * K, 1, 0.4); }
    });
    const at = (r, c, e, ox, oy) => far(look[0] + (ox || 0) + r * Math.cos(c), look[1] + (oy || 0) + r * Math.sin(c), e), kD = px(DEEP), bar = (r0, r1, c, w, e, mt, sd) => { const A = at(r0, c, e), B = at(r1, c, e); b.beam(A, B, w * kD, 0.8 * K, mt, sd === undefined ? 0.3 : sd); }, ring = (r, w, n, e, mt) => { for (let i = 0; i < n; i++) { const c = (i + 0.5) / n * T, C = at(r, c, e); b.box(C[0], C[1], C[2], T * r / n * kD * 1.04, 0.8 * K, w * kD, mt, b.yaw(-c + Math.PI / 2), 0.3); } };
    if (RI > 0.03 * a) {
      /* the sky, the grating before it, and whoever is there, on the other side of it */
      const s0 = at(0, 0, DEEP + 9); b.cyl(s0[0], s0[1], s0[2], RI * 1.2 * px(DEEP + 9), 1, night ? 8 : 9, undefined, 0.5);
      const eR = DEEP * 0.995, spin = t * 0.006; ring(RI * 1.0, RI * 0.11, 40, eR - 1, 1); ring(RI * 0.7, RI * 0.035, 32, eR, 1); ring(RI * 0.45, RI * 0.045, 24, eR, 1);
      for (let i = 0; i < 40; i++) bar(RI * 0.7, RI * 0.97, (i + 0.5) / 40 * T + spin, RI * (i % 5 ? 0.022 : 0.05), eR, 1); for (let i = 0; i < 20; i++) bar(RI * 0.45, RI * 0.71, i / 20 * T + spin, RI * 0.03, eR, 1);
      /* what hangs down through it */
      for (let i = 0; i < 64; i++) { const c = (i + 0.7 * h(i, 91)) / 64 * T + spin, r0 = 0.96 - 0.1 * h(i, 92), r1 = r0 - 0.16 - 0.32 * h(i, 93) * h(i, 94); b.pipe(at(RI * r0, c, eR), at(RI * Math.max(0.47, r1), c + (h(i, 95) - 0.5) * 0.12, eR), (0.5 + 0.7 * h(i, 96)) * u * kD, 1, 0.4); }
      const eH = DEEP + 5, kH = px(eH), sway = 0.012 * Math.sin(t * 0.7) + 0.006 * Math.sin(t * 1.9), nod = 0.01 * Math.sin(t * 0.9 + 1), Z = near, oy = (1 - U.MJ(who)) * 1.5 + 0.02, bit = (X, Y, w, hh, mt, dd) => { const C = far(gaze[0] * 1.12 + (X * Z + sway) * RI, gaze[1] * 1.12 + (Y * Z + oy + nod) * RI, eH - (dd || 0)); b.box(C[0], C[1], C[2], w * Z * RI * kH, 1, hh * Z * RI * kH, mt || 6, undefined, 0.3); }, disc = (X, Y, r, mt, dd) => { const C = far(gaze[0] * 1.12 + (X * Z + sway) * RI, gaze[1] * 1.12 + (Y * Z + oy + nod) * RI, eH - (dd || 0)); b.cyl(C[0], C[1], C[2], r * Z * RI * kH, 1, mt || 6, undefined, 0.3); };
      if (who > 0.02) { disc(0, -0.035, 0.232); disc(0, 0.04, 0.226); disc(0, 0.1, 0.184); disc(-0.238, 0.035, 0.042); disc(0.238, 0.035, 0.042); bit(0, 0.3, 0.2, 0.26); disc(-0.25, 0.72, 0.31); disc(0.25, 0.72, 0.31); disc(0, 0.6, 0.23); bit(0, 0.86, 1.12, 0.36); bit(0, 1.3, 1.3, 0.7); disc(0.085, -0.095, 0.047, 8, 0.6); }
    }
    /* the plumb line, the weight at its end, and both of them again */
    if (away < 0.5) { const [bx, by] = bob(a), X = bx * m, Z = by * m, c = [X * 1, WATER, Z * 1]; b.pipe([X, WATER + 2.6, Z], [X, WATER + d + 60, Z], 0.05, 10, 0.5); b.cyl(X, WATER + 2.3, Z, 0.62, 1.5, 1, undefined, 0.3); b.cyl(X, WATER + 1.2, Z, 0.3, 1.2, 1, undefined, 0.3); const f = (e) => { const k = K * (1); return [X * k, WATER + d - (d + e) * k, Z * k]; }; b.pipe(f(2.6), f(d * 0.96), 0.07 * K, 10, 0.5); b.cyl(...f(2.3), 0.6 * K, 1.4 * K, 1, undefined, 0.3); }
    /* a drop on its way down */
    drops.forEach((p) => { const k = clamp((t - p.t) / 0.4), y = WATER + 30 * (1 - k * k), s = 0.34 + 0.2 * (1 - k); b.box(p.x * m, y, p.y * m, s, s * 2.4, s, 10, undefined, 0.5); });
    /* and over all of it the drawing it was made from: an eye is what two circles have in common */
    const E = 24, mE = E / F, y = WATER + d - E, rod = (x0, z0, x1, z1) => b.pipe([x0 * mE, y, z0 * mE], [x1 * mE, y, z1 * mE], 0.6 * mE, 10, 0.5); if (away < 0.5) b.keep('plan', page.join(), () => { [[1, 0.4], [-1, 0.31]].forEach(([sg, k]) => { const rr = (1 + k * k) / (2 * k) * a, oy = sg * (rr - k * a), n = 60; for (let i = 0; i < n; i++) { if (h(i, 17 + sg) < 0.1) continue; const c0 = i / n * T, c1 = (i + 1.02) / n * T; rod(rr * Math.cos(c0), oy + rr * Math.sin(c0), rr * Math.cos(c1), oy + rr * Math.sin(c1)); } }); rod(-a * 1.32, 0, -a * 1.04, 0); rod(a * 1.04, 0, a * 1.32, 0); rod(0, -a * 0.62, 0, -a * 0.47); rod(0, a * 0.36, 0, a * 0.47); });
  }
  return {
    pose, fell, busy: () => S.route === 'gate' && moving,
    uniforms(gl, u) {
      const q = V.gate.at(), z = [], on = S.route === 'gate', t = S.t; rings.forEach((r) => { const e = t - r.t; z.push(q.cx + r.x, q.cy + r.y, Math.max(0, e) * 128 * q.u + 3, e < 0 ? 0 : r.amp * q.u * Math.exp(-e * 0.95)); }); while (z.length < 24) z.push(0);
      gl.uniform4fv(u.RIP, z); gl.uniform4f(u.WET, on ? pose().d * 1.6 : 1e9, (2.6 + 34 * wild) * q.u, Math.floor(t * 8) / 8, q.u);
    },
  };
})();
