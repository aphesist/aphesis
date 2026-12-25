/* what is strung, where, and how far: the other side of wires.js. Each place has its own way of stringing, and in
   the descent each chamber has one; between two of them the old wires are pulled out and the new ones shot across */
const Line = (() => {
  /* engravings come as white lines on black: in ink they are drawn as they are. Any other picture is drawn by its shadows, and one that stands in
     the light of a flask only by those close round what is lit: the rest of that room stays empty */
  const DRAWN = new Set(['480x478', '440x446', '448x350', '418x322', '320x200']);
  const step = () => document.documentElement.dataset.step || '';
  let strungNow = 0, A = null, B = null, last = -1, hole = 0, tun = 0, name = '', loud = 0, sleeve = null, door = null, asked = -1e9, L = null, was = '', hung = 0, held = false;
  /* kind, px between two wires, two numbers of its own, how much they wander, how they sag, the thinnest. at(u, v) is a place
     in the picture, for wires that leave something in it */
  function chamber(S, c) {
    const w = S.w, h = S.h, ph = S.phone, s = ph ? 0.8 : 1, q = V.pictures.find((o) => o.kind === 'chamber'), b = q ? q.box : { x: w * 0.05, y: h * 0.1, w: w * 0.9, h: h * 0.8 }, at = (u, v) => [b.x + b.w * u, b.y + b.h * v], tall = b.h > b.w * 0.8;
    return {
      ouroboros: [1, ph ? 2 : 3.2, ...(tall ? at(0.483, 0.075) : at(0.355, 0.1)), 0.3, 34, 0.95], hands: [0, ph ? 3 : 4.6, 0, ph ? 4 : 0, 0.4, 30, 0.9], scholar: ph ? /* from above, like the light */ [1, 1.9, w * 0.5, h * -0.13, 0.2, 0, 0.95] : [4, 2.4, h * 0.19, h * 0.16, 0.3, h * 0.05, 0.9], tablet: [0, ph ? 3 : 4.6, h / (ph ? 4 : 3) / w, ph ? 4 : 0, 0.3, 40, 0.9],
      fortune: [1, ph ? 1.9 : 2.7, ...at(0.5, 0.503), 0.15, 0, 0.95], veil: [2, 4.6 * s, 0, 0, 0.3, 14, 0.95], /* they leave the flask; by day they are fine enough for a face, by night it is in the drops */ alchemist: [1, S.night > 0.42 ? (ph ? 1.9 : 2.7) : ph ? 1.1 : 1.35 * Math.max(1, h / 900), ...(tall ? at(0.704, 0.645) : at(0.692, 0.565)), 0.2, 10, S.night > 0.42 ? 0.95 : 0.55], sky: [0, ph ? 3 : 4.6, -h / (ph ? 4 : 3) / w, ph ? 4 : 0, 0.35, 44, 0.9], ending: [0, 6.4 * s, 0, 0, 0.6, 40, 1.2],
    }[c] || [0, 6 * s, 0, 0, 0.4, 26, 1];
  }
  /* how a picture is read: a power, how much it is set off from what is round it, over how wide a round. A veil hides less
     when it is read this way, and an old man's face under a lamp is not one white patch */
  const READ = { ouroboros: [0.9, 1.4, 3.7], hands: [0.8, 1.4, 3.7], scholar: [2, 1.8, 3.4], veil: [0.55, 2.6, 4.9], alchemist: [1, 1.6, 3.4], 'alchemist~': [1.5, 1.8, 3.4], book: [1.05, 1.4, 3.6], /* by night: the light parts keep their drawing */ 'viewer~': [1.5, 1.7, 3.4], 'book~p': [1.35, 1.6, 3.6] }, SEEN = [1, 0.85, 2.7];
  function want(S) {
    const w = S.w, h = S.h, ph = S.phone, all = [-200, -200, w + 200, h + 200];
    if (S.route === 'descent') { const c = S.chamber || name; return /gathering|chamber|closing/.test(step()) && c ? { key: c, f: chamber(S, c), rg: all, z: 14 } : null; }
    if (S.route === 'book') { const o = V.pictures.find((q) => q.kind === 'leaf'); const up = UP(S), f = o ? o.frame : { x: 0, y: 0, w: up ? w : w / 2, h: up ? h * 0.42 : h }; return { key: 'book', f: [2, ph ? 3.4 : 3.8, 0, 0, 0.5, 14, 0.9], rg: up ? [-200, -200, w + 200, f.y + f.h] : [-200, -200, w / 2 - 34 * w / 1440, h * 0.93], z: 46 }; }
    /* a figure of the archive: a loom from one wall of drives to the other, opened where the paper is torn */
    if (S.route === 'archive') { const o = V.pictures.find((q) => q.kind === 'figure' && q.k > 0.001); if (!o) return null; const f = o.box, c = o.clip || { x: 0, y: 0, w, h }; return { key: 'figure', f: [5, ph ? 3.6 : 4.2, f.x + f.w / 2, f.y + f.h / 2, 0.3, 26, 0.95], rg: [-200, Math.max(c.y, f.y - 40), w + 200, Math.min(c.y + c.h, f.y + f.h + 60)], z: 0 }; }
    /* a sleeve hangs in the leads that go down into the amplifier */
    if (S.route === 'music') { const r = sleeve; if (!r) return null; const sl = SLIM(S), m = sl ? 12 : 44, y = r.y + (sl ? r.sc - hung : 0); return { key: 'cover', f: [2.4, sl ? 2.3 : 2.8, 0, 0, 0.35, sl ? 3 : 7, 0.8], rg: sl ? [r.x - 1, y + 1, r.x + r.w + 1, y + r.h + 1] : [r.x - m, -40, r.x + r.w + m, y + r.h + 20], z: sl ? 0 : 32 }; }
    /* a picture of the forum: every line there is between the poles, and the poles stand in front of it */
    if (S.route === 'forum') { const [a, c] = sky.poles(S); return V.pictures.some((q) => q.kind === 'viewer') ? { key: 'viewer', f: [6, ph ? 3.8 : 4.45, a, c, 0.3, ph ? 12 : 22, 0.85], rg: all, z: 52 } : null; }
    return null;
  }
  const kinds = { descent: 'chamber', book: 'leaf', archive: 'figure', music: 'cover', forum: 'viewer' };
  /* from how far off a thing is behind the wires of its place, and from where on it is far: what lies there goes pale round the words, or is
     gone where the wall opens */
  const BEHIND = { descent: [14, 34], forum: [52, 70], music: [32, 1e9], book: [46, 1e9] }, NEAR = [0, 1e9], NONE = [0, 0, 1, 1];
  return {
    get hole() { return hole; }, get tunnel() { return tun; }, get strung() { return strungNow; }, behind: (set) => BEHIND[set] || NEAR,
    /* what is strung now. What is pulled out counts until the next has come: what hangs in it is drawn back first */
    now() { const old = A && A.out < 0.36 && !(B && B.in >= 0.24), c = old ? A : B; return c ? { key: c.key, f: c.f, in: old ? Math.min(A.in, 0.44) - 0.2 * clamp(A.out / 0.36) : B.in, loud, rg: c.rg } : null; },
    /* where the sleeve hangs, and where the wall opens: asked of the page a few times a second, and on every frame as long as a room is opening */
    read(S, now) {
      const r = V.shell.route, m = r === 'music', d = r === 'descent'; if (!m && !d) { sleeve = door = null; asked = -1e9; return; } if (now - asked < 240 && S.secK > 0.999) return; asked = now;
      const e = V.find(m ? '.m-cover' : '#door')[0], b = e && e.getBoundingClientRect(), q = b && b.width >= 8 ? { x: b.left, y: b.top + (S.oy || 0), w: b.width, h: b.height, sc: S.scroll || 0 } : null; if (m) sleeve = q; else door = q || door;
    },
    /* How all of it stands on this frame. `moves`: it is not as it was on the last one. On a narrow page the sleeve is scrolled with the leads it
       hangs in: they are strung where they were at the last drawing (`at`: how far the page was scrolled then) and go with the page from
       there (`up`: how far that is).
       stays: one goes from one section to the next, and the first is still what is seen. What hangs there stays as it is until the wires of the way
       are before all of it: then, where nobody sees it, it is gone, and that of the next hangs.
       left: what is on the page is still the place one has left. Whoever goes elsewhere out of an open chamber leaves it open, the wall does not close
       before the wires of the way have passed over to the next place */
    go(S, at, stays, left) {
      const up = S.route === 'music' && SLIM(S) ? (S.scroll || 0) - at : 0, on = (b) => [b.x, b.y + up, b.w, b.h]; hung = at;
      const now = S.t, dt = last < 0 || V.hold ? 9 : clamp(now - last, 0, 0.2); last = now; if (S.chamber) name = S.chamber;
      const hid = held && !stays && !!S.route; held = !!(stays && B); const w = held ? B : want(S), k = w ? w.key : '', st = step(), dn = S.route === 'descent' && !held;
      if (k !== (B ? B.key : '')) { if (hid) A = null; else if (B) { A = B; A.out = 0; } B = w ? { ...w, in: hid ? 1 : 0, out: 0, kind: kinds[S.route] } : null; } else if (B) Object.assign(B, w);
      if (B) B.in = clamp(B.in + dt / (dn ? 1.7 : 1.2)); if (A) { A.out = clamp(A.out + dt / 1.1); if (A.out >= 1) A = null; }
      const open = dn && /opening|gathering|chamber|closing|away/.test(st) ? 1 : 0; if (S.route !== 'descent' && hole) { if (!left) hole = tun = 0; } else { hole = clamp(hole + (open ? dt / 2 : -dt / 1.5)); tun = clamp(tun + (open && st !== 'opening' ? -dt / 1.5 : st === 'opening' || (st !== 'door' && !open) || hole > 0.02 ? dt / (open ? 0.35 : 0.7) : -dt)); }
      const l = window.Aphesis && window.Aphesis.Sound ? window.Aphesis.Sound.level() : null; loud = Math.max(l ? l.rms * 2.4 : 0, S.route === 'music' ? Loud.now * 0.5 : 0, loud * Math.pow(0.7, Math.min(dt, 1) * 9)); if (loud < 0.004) loud = 0;
      /* the serpent of the first chamber is no picture in the wires but a thing that hangs before them (see hang.js) */
      if (S.chamber === 'ouroboros') { const l = V.pictures.filter((q) => q.kind === 'chamber' && !(q.going < 0)); if (l[1]) l[1].ring = true; }
      /* a picture goes with the wires it hangs in, and those go when one has left the place (`old`: they hang in what goes, A, and not in what comes, B) */
      const kin = held ? B.kind : kinds[S.route] || (A && !B && A.kind), two = kin ? V.pictures.filter((q) => q.kind === kin && q.k > 0.001 && !q.ring).slice(0, 2) : [], deep = kin === 'chamber', old = !B && two.length > 0; strungNow = Math.max(B ? B.in : 0, A ? A.in * (1 - A.out) : 0);
      if (!A && !B && !two.length && !hole) { const m = was !== ''; was = ''; return (L = { F1: null, F2: null, FC: [0, 1, 0, 0], FD: [0, 0, 0, 0], HO: [0, 0, 0, 0], up, moves: m }); }
      L = { F1: A ? A.f.slice(0, 4) : null, P1: A ? [A.in, A.out, 0, 0] : [1, 1, 0, 0], F2: B ? B.f.slice(0, 4) : null, P2: B ? [B.in, 0, 0, 0] : [1, 1, 0, 0] };
      const u = B || A; L.old = old;
      ['A', 'B'].forEach((n, i) => {
        const q = two[i], im = q && q.img, iw = im && (im.naturalWidth || im.width); L['P' + n] = q || null; L['BX' + n] = q ? on(q.box) : NONE; L['LV' + n] = q ? [q.k, q.gain, q.erosion, q.scatter] : [0, 1, 0, 0];
        L['HW' + n] = q ? [q.kind === 'viewer' && S.night > 0.42 ? Math.min(q.ceiling, 0.42) : q.ceiling, deep ? q.accent : 0, (DRAWN.has(iw + 'x' + (im.naturalHeight || im.height)) && (deep || iw === 418)) || (deep && u && u.key === 'alchemist' && S.night > 0.42) ? 1 : deep && u && u.key === 'alchemist' ? 0.3 : 0, q.key % 97] : [0.8, 0, 0, 0];
      });
      const f = u ? u.f : [0, 8, 0, 0, 0, 0, 1], sc = two.length ? Math.max(...two.map((q) => q.scatter)) : 0.5, D0 = Math.hypot(S.w, S.h) * 0.62, o = door ? [door.x + door.w / 2, door.y + door.h * 0.668, door.w * 0.055] : [S.w / 2, S.h / 2, 10], h = dn || hole > 0.001 ? U.MJ(hole) : 0;
      L.FC = [u ? 1 : 0, f[6], u ? u.z : 0, loud * 5 + (S.gesture || 0) * 0.5]; L.FD = [f[4], f[5], tun, Math.max(0, sc - 0.55) * 1.4]; L.RG = u ? u.rg : NONE; L.TN = [...((u && ((S.night > 0.42 && READ[u.key + (UP(S) && u.key === 'book' ? '~p' : '~')]) || READ[u.key])) || SEEN), deep || dn ? 0 : 1]; L.HC = deep || dn ? 0.006 : 0.024;
      L.HO = h > 0.001 ? [o[0], o[1], o[2] * Math.pow(D0 / o[2], h), 1] : [0, 0, 0, 0]; const now9 = h > 0.001 && (hole < 1 || tun > 0.002) ? 'moves' + now : L.HO.join() + up; L.up = up; L.moves = now9 !== was; was = now9; return L;
    },
  };
})();
