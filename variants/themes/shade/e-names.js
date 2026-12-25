/* the names of the rooms. None of them is printed on the page: each is a shadow, as the doors are. Somebody holds it up behind the cloth, it comes near and grows sharp, and it bends with the folds. The site's own
   letters stay where they are, for whoever reads aloud or selects them, and are not seen (theme.css) */
function Names(V, G) {
  const S = V.S, gl = G.gl, PAD = 28, inn = U.mover(0, 1500); let cur = null, askedAt = -1e9, was = '', part = null, lay = null;
  /* the large word of the page that is on show */
  const large = () => { for (const e of V.find('h1,.m-title')) { if (e.classList.contains('post-title') || e.closest('.leaving,[hidden]')) continue; const w = e.querySelector('.w') || e, r = w.getBoundingClientRect(); if (r.width > 60 && r.height > 40) return w; } return null; };
  /* and while one chooses among the worlds, the name of the φ one reaches for, or of the one one stands in */
  const world = () => { const l = [...document.querySelectorAll('#v-hands button')], a = l.find((q) => q.matches(':hover')) || l.find((q) => q.matches(':focus-visible')) || l.find((q) => q.getAttribute('aria-pressed') === 'true'); return a ? a.querySelector('.tx') : null; };
  /* where that one stands: beside its φ on the outer side, as the page has it. Where it would run over another φ, over a sign or off the page, it stands on the inner side, or under its φ, or over it, and stays there for as long as that place is free */
  let side = 0, sideOf = null; const align = (how) => { if (sideOf) sideOf.style.textAlign = how; };
  function beside(e, r) {
    const a = e.parentNode, p = a.querySelector('.ph').getBoundingClientRect(), mid = p.left + (p.width - r.width) / 2, taken = [...a.parentNode.children].filter((q) => q !== a).map((q) => q.querySelector('.ph').getBoundingClientRect()).concat(V.marks().filter((q) => q.name !== 'door').map((q) => ({ left: q.left, right: q.left + q.width, top: q.top - S.oy, bottom: q.top - S.oy + q.height })));
    const places = [[r.left, r.top], [r.left < p.left ? p.right + 12 : p.left - 12 - r.width, r.top], [mid, p.bottom + 2], [mid, p.top - 6 - r.height]];
    const over = ([x, y]) => Math.max(0, 12 - x, x + r.width + 12 - S.w, 12 - y, y + r.height + 12 - S.h) * 90 + taken.reduce((n, q) => n + Math.max(0, Math.min(x + r.width, q.right) - Math.max(x, q.left) + 6) * Math.max(0, Math.min(y + r.height, q.bottom) - Math.max(y, q.top) - 2), 0), n = places.map(over), m = Math.min(...n);
    if (sideOf !== e || n[side] > m * 1.3 + 40) { align(''); side = n.indexOf(m); sideOf = e; align(side > 1 ? 'center' : side ? (r.left < p.left ? 'left' : 'right') : ''); } const [left, top] = places[side]; return { left, top, width: r.width, height: r.height };
  }
  /* its letters, word by word where they stand, white on black, as fine as the screen, with room for their blur. (fat: a small name has its hairlines drawn over, or the grain would eat them) */
  function cast(e, r, fat) {
    const k = Math.min(2, Math.max(1, S.px)), w = Math.ceil(r.width + PAD * 2), h = Math.ceil(r.height + PAD * 2), cv = U.canvas(Math.ceil(w * k), Math.ceil(h * k)), x = U.ctx(cv), g = document.createRange(), walk = document.createTreeWalker(e, NodeFilter.SHOW_TEXT); x.fillStyle = '#000'; x.fillRect(0, 0, cv.width, cv.height); x.scale(k, k); x.fillStyle = '#fff'; x.textBaseline = 'alphabetic';
    let any = false; for (let n = walk.nextNode(); n; n = walk.nextNode()) { if (n.parentElement.closest('.sr,.gloss')) continue; const c = getComputedStyle(n.parentElement); x.font = c.fontStyle + ' ' + c.fontWeight + ' ' + c.fontSize + ' ' + c.fontFamily; if ('letterSpacing' in x) x.letterSpacing = c.letterSpacing === 'normal' ? '0px' : c.letterSpacing; const m = x.measureText('x'), up = m.fontBoundingBoxAscent, down = m.fontBoundingBoxDescent; for (const q of n.data.matchAll(/\S+/g)) { g.setStart(n, q.index); g.setEnd(n, q.index + q[0].length); const b = g.getBoundingClientRect(); if (b.width < 3) continue; any = true; const w = [c.textTransform === 'lowercase' ? q[0].toLowerCase() : q[0], b.left - r.left + PAD, b.top - r.top + PAD + b.height * up / (up + down)]; x.fillText(...w); if (fat) { x.strokeStyle = '#fff'; x.lineJoin = 'round'; x.lineWidth = parseFloat(c.fontSize) * 0.03; x.strokeText(...w); } } }
    return any ? { tex: G.tex(0, 0, { src: cv, internal: gl.R8, format: gl.RED, mip: true }), w, h, k } : null;
  }
  const drop = () => { if (cur && cur.t) gl.deleteTexture(cur.t.tex); cur = null; };
  return {
    /* its place on the page this frame, for the calm that begins under it */
    get at() { return cur && !cur.ring && cur.box && cur.box.width > 0 ? cur.box : null; },
    /* for one step of time: what the press is told, or null. `gone`: the room is being left */
    now(now, dt, calm, gone) {
      const ring = !!(V.chooser && V.chooser.on);
      if (ring || now - askedAt > 90 || !cur) {
        /* (from the room's name to a world's, and from one of those to the next, the one that was there goes first; and so it does when the room is left for home) */
        askedAt = now; const e = ring ? world() : S.route ? large() : null; if (cur) cur.out = false; if (cur && e !== cur.e) { if ((ring || cur.ring || !S.route) && cur.t && inn.v > 0.02 && !calm) cur.out = true; else if (e || !S.route || cur.ring) { drop(); inn.set(0); } }
        if (e && !(cur && cur.out)) { const r = e.getBoundingClientRect(); if (ring) beside(e, r); const key = Math.round(r.width) + 'x' + Math.round(r.height) + (ring ? side : '') + S.px + e.textContent + document.fonts.check('40px "v-title"'); if (!cur) cur = { e, key: '', t: null, ring }; if (cur.key !== key) { if (cur.t) gl.deleteTexture(cur.t.tex); cur.key = key; cur.t = cast(e, r, ring); } }
      }
      if (!cur || !cur.t) return null; let r = cur.e.getBoundingClientRect(); if (cur.ring && r.width > 0) r = beside(cur.e, r); const on = !gone && !cur.out && r.width > 0 && !cur.e.closest('.leaving'), q = cur.ring || ring; if (cur.ring && cur.box && Math.abs(r.left - cur.box.left) > 60) inn.set(0); if (calm) inn.set(on ? 1 : 0); else inn.at(on ? 1 : 0, dt * (on ? (q ? 3 : 1) : q ? 8 : 3.4));
      /* (on a tall page the name of the book goes with the leaf, though the site has it stand still; and when the book is left it stays as far up as it has gone) */
      if (!gone || cur.up === undefined) cur.up = S.route === 'book' && TALL(S) && !cur.ring ? S.scroll : 0; const top = r.top + S.oy - cur.up; cur.box = { left: r.left, top, width: r.width, height: r.height }; const u = inn.v, k = cur.ring ? u : u * U.smooth(TALL(S) ? 26 : -r.height * 0.6, TALL(S) ? 96 : 0, top + r.height * 0.36); if (k <= 0.003) { lay = null; return null; }
      /* it comes from far away: large in its blur, and a little lower than where it will stand */
      const far = Math.pow(1 - u, 1.6); { const b = [r.left - PAD - 20, top - PAD - 20, r.left - PAD + cur.t.w + 20, top - PAD + cur.t.h + 30], a = lay; lay = b; part = cur.ring && a ? [Math.min(a[0], b[0]), Math.min(a[1], b[1]), Math.max(a[2], b[2]), Math.max(a[3], b[3])] : null; } return { tex: cur.t.tex, k, box: { x: r.left - PAD, y: top - PAD + far * 9, w: cur.t.w, h: cur.t.h }, lod: Math.log2(cur.t.k) + (cur.ring ? 0.1 : 0.75) + far * 3.6, bend: cur.ring ? 0.4 : 1, soft: (cur.ring ? 0.18 : 0.27) + far * 0.2, light: TALL(S) || S.phone ? 1.15 : -0.78, rim: cur.ring ? 2.3 : 0 };
    },
    /* the part of the page that is another one than before, where it is not all of it */
    get small() { return part; },
    /* whether that is another picture than the last one */
    other(q) { const k = q ? [q.k, q.box.x, q.box.y, q.lod].map((v) => v.toFixed(2)).join() + (cur && cur.key) : ''; if (k === was) return false; was = k; return true; },
    end() { align(''); drop(); },
  };
}
