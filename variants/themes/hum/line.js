/* what is strung, where, and how far: the other side of WIRES in print.js. Each place has its own way of stringing, and in
   the descent each chamber has one; between two of them the old wires are pulled out and the new ones shot across */
const Line = (() => {
  /* engravings come as white lines on black: in ink they are drawn as they are. Any other picture is drawn by its shadows */
  const DRAWN = new Set(['480x478', '440x446', '448x350', '418x322', '320x200']);
  const step = () => document.documentElement.dataset.step || '';
  let strungNow = 0, A = null, B = null, last = -1, hole = 0, tun = 0, name = '', loud = 0;
  /* kind, px between two wires, two numbers of its own, how much they wander, how they sag, the thinnest. at(u, v) is a place
     in the picture, for wires that leave something in it */
  function chamber(S, c) {
    const w = S.w, h = S.h, ph = S.phone, s = ph ? 0.8 : 1, q = V.pictures.find((o) => o.kind === 'chamber'), b = q ? q.box : { x: w * 0.05, y: h * 0.1, w: w * 0.9, h: h * 0.8 }, at = (u, v) => [b.x + b.w * u, b.y + b.h * v], tall = b.h > b.w * 0.8;
    return {
      ouroboros: [1, 3.2 * s, ...(tall ? at(0.483, 0.075) : at(0.355, 0.1)), 0.3, 34, 0.95], hands: [0, 4.6 * s, 0, 0, 0.4, 30, 0.9], scholar: [4, 2.4 * s, h * 0.19, h * 0.16, 0.3, h * 0.05, 0.9], tablet: [0, 4.6 * s, h / (ph ? 4 : 3) / w, 0, 0.3, 40, 0.9],
      fortune: [1, 2.7 * s, ...at(0.5, 0.503), 0.15, 0, 0.95], veil: [2, 4.6 * s, 0, 0, 0.3, 14, 0.95], alchemist: S.night > 0.42 ? [1, 2.8 * s, w * 0.628, h * 0.593, 0.2, 10, 0.95] : [4, 2.8 * s, h * -0.06, h * 0.23, 0.3, h * 0.07, 0.95], sky: [0, 4.6 * s, -h / (ph ? 4 : 3) / w, 0, 0.35, 44, 0.9], ending: [0, 6.4 * s, 0, 0, 0.6, 40, 1.2],
    }[c] || [0, 6 * s, 0, 0, 0.4, 26, 1];
  }
  /* how a picture is read: a power, how much it is set off from what is round it, over how wide a round. A veil hides less
     when it is read this way, and an old man's face under a lamp is not one white patch */
  const READ = { ouroboros: [0.9, 1.4, 3.7], hands: [0.8, 1.4, 3.7], scholar: [2, 1.8, 3.4], veil: [0.55, 2.6, 4.9], alchemist: [0.9, 1.4, 3.7], book: [1.05, 1.4, 3.6], /* by night: the light parts keep their drawing */ 'viewer~': [1.5, 1.7, 3.4], 'book~p': [1.35, 1.6, 3.6] }, SEEN = [1, 0.85, 2.7];
  function want(S) {
    const w = S.w, h = S.h, ph = S.phone, all = [-200, -200, w + 200, h + 200];
    if (S.route === 'descent') { const c = S.chamber || name; return /gathering|chamber|closing/.test(step()) && c ? { key: c, f: chamber(S, c), rg: all, z: 14 } : null; }
    if (S.route === 'book') { const o = V.pictures.find((q) => q.kind === 'leaf'); const up = UP(S), f = o ? o.frame : { x: 0, y: 0, w: up ? w : w / 2, h: up ? h * 0.42 : h }; return { key: 'book', f: [2, ph ? 3.4 : 3.8, 0, 0, 0.5, 14, 0.9], rg: up ? [-200, -200, w + 200, f.y + f.h] : [-200, -200, w / 2 - 34 * w / 1440, h * 0.93], z: 46 }; }
    /* a figure of the archive: a loom from one wall of drives to the other, opened where the paper is torn */
    if (S.route === 'archive') { const o = V.pictures.find((q) => q.kind === 'figure' && q.k > 0.001); if (!o) return null; const f = o.box, c = o.clip || { x: 0, y: 0, w, h }; return { key: 'figure', f: [5, ph ? 3.6 : 4.2, f.x + f.w / 2, f.y + f.h / 2, 0.3, 26, 0.95], rg: [-200, Math.max(c.y, f.y - 40), w + 200, Math.min(c.y + c.h, f.y + f.h + 60)], z: 0 }; }
    /* a sleeve hangs in the leads that go down into the amplifier */
    if (S.route === 'music') { const e = V.find('.m-cover')[0], r = e && e.getBoundingClientRect(); if (!r || r.width < 8) return null; const sl = SLIM(S), m = sl ? 12 : 44, y = r.top + S.oy; return { key: 'cover', f: [2.4, sl ? 2.3 : 2.8, 0, 0, 0.35, sl ? 3 : 7, 0.8], rg: sl ? [r.left - 1, y + 1, r.right + 1, r.bottom + S.oy + 1] : [r.left - m, -40, r.right + m, r.bottom + S.oy + 20], z: sl ? 0 : 32 }; }
    /* a picture of the forum: every line there is between the poles, and the poles stand in front of it */
    if (S.route === 'forum') { const [a, c] = sky.poles(S); return V.pictures.some((q) => q.kind === 'viewer') ? { key: 'viewer', f: [6, ph ? 3.8 : 4.45, a, c, 0.3, ph ? 12 : 22, 0.85], rg: all, z: 52 } : null; }
    return null;
  }
  const kinds = { descent: 'chamber', book: 'leaf', archive: 'figure', music: 'cover', forum: 'viewer' };
  return {
    get hole() { return hole; }, get tunnel() { return tun; }, get strung() { return strungNow; },
    /* what is strung now */
    now: () => (B ? { key: B.key, f: B.f, in: B.in, loud, rg: B.rg } : null),
    /* where the wall opens */
    at: (S) => { const d = V.find('#door')[0], r = d && d.getBoundingClientRect(); return r && r.width ? [r.left + r.width / 2, r.top + S.oy + r.height * 0.668, r.width * 0.055] : [S.w / 2, S.h / 2, 10]; },
    set(gl, u, G, S, win) {
      const now = S.t, dt = last < 0 || V.hold ? 9 : clamp(now - last, 0, 0.2); if (!win) last = now;
      if (!win) {
        if (S.chamber) name = S.chamber; const w = want(S), k = w ? w.key : '', st = step();
        if (k !== (B ? B.key : '')) { if (B) { A = B; A.out = 0; } B = w ? { ...w, in: 0, out: 0 } : null; } else if (B) Object.assign(B, w);
        if (B) B.in = clamp(B.in + dt / (S.route === 'descent' ? 1.7 : 1.2)); if (A) { A.out = clamp(A.out + dt / 1.1); if (A.out >= 1) A = null; }
        const open = S.route === 'descent' && /opening|gathering|chamber|closing|away/.test(st) ? 1 : 0; hole = clamp(hole + (open ? dt / 2 : -dt / 1.5)); tun = clamp(tun + (open && st !== 'opening' ? -dt / 1.5 : st === 'opening' || (st !== 'door' && !open) || hole > 0.02 ? dt / 0.35 : -dt));
        const l = window.Aphesis && window.Aphesis.Sound ? window.Aphesis.Sound.level() : null; loud = Math.max(l ? l.rms * 2.4 : 0, S.route === 'music' ? Loud.now * 0.5 : 0, loud * 0.7); if (loud < 0.004) loud = 0;
      }
      const P = (n, q) => gl.uniform4f(u[n], ...q), two = win ? [] : V.pictures.filter((q) => q.kind === kinds[S.route] && q.k > 0.001).slice(0, 2), none = [0, 0, 1, 1];
      P('F1', A && !win ? A.f.slice(0, 4) : [-1, 1, 0, 0]); P('P1', A ? [A.in, A.out, 0, 0] : [1, 1, 0, 0]); P('F2', B && !win ? B.f.slice(0, 4) : [-1, 1, 0, 0]); P('P2', B ? [B.in, 0, 0, 0] : [1, 1, 0, 0]);
      ['A', 'B'].forEach((n, i) => {
        const q = two[i]; gl.uniform1i(u['Q' + n], 5 + i); P('BX' + n, q ? [q.box.x, q.box.y, q.box.w, q.box.h] : none); P('LV' + n, q ? [q.k, q.gain, q.erosion, q.scatter] : [0, 1, 0, 0]);
        if (q) { G.picture(q, 5 + i); const im = q.img; const way0 = S.route === 'descent', iw = im.naturalWidth || im.width; P('HW' + n, [q.kind === 'viewer' && S.night > 0.42 ? Math.min(q.ceiling, 0.42) : q.ceiling, way0 ? q.accent : 0, DRAWN.has(iw + 'x' + (im.naturalHeight || im.height)) && (way0 || iw === 418) ? 1 : 0, q.key % 97]); } else P('HW' + n, [0.8, 0, 0, 0]);
      });
      const w = B || A, f = w ? w.f : [0, 8, 0, 0, 0, 0, 1], sc = two.length ? Math.max(...two.map((q) => q.scatter)) : 0.5, D0 = Math.hypot(S.w, S.h) * 0.62, o = Line.at(S), h = S.route === 'descent' || hole > 0.001 ? U.MJ(hole) : 0;
      P('FC', [w && !win ? 1 : 0, f[6], w ? w.z : 0, loud * 5 + (S.gesture || 0) * 0.5]); P('FD', [f[4], f[5], tun, Math.max(0, sc - 0.55) * 1.4]); P('RG', w ? w.rg : none); P('TN', [...((w && ((S.night > 0.42 && READ[w.key + (UP(S) && w.key === 'book' ? '~p' : '~')]) || READ[w.key])) || SEEN), S.route === 'descent' ? 0 : 1]); gl.uniform1f(u.HC, S.route === 'descent' ? 0.006 : 0.024); strungNow = B && !win ? B.in : 0;
      P('HO', h > 0.001 && !win ? [o[0], o[1], o[2] * Math.pow(D0 / o[2], h), 1] : [0, 0, 0, 0]);
    },
  };
})();
