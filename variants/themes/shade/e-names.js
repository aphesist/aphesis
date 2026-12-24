/* the names of the rooms. None of them is printed on the page: each is a shadow, as the doors are. Somebody holds it up behind the cloth, it comes near and grows sharp, and it bends with the folds. The site's own
   letters stay where they are, for whoever reads aloud or selects them, and are not seen (theme.css) */
function Names(V, G) {
  const S = V.S, gl = G.gl, PAD = 28, inn = U.mover(0, 1500); let cur = null, askedAt = -1e9, was = '';
  /* the large word of the page that is on show */
  const large = () => { for (const e of V.find('h1,.m-title')) { if (e.classList.contains('post-title') || e.closest('.leaving,[hidden]')) continue; const w = e.querySelector('.w') || e, r = w.getBoundingClientRect(); if (r.width > 60 && r.height > 40) return w; } return null; };
  /* its letters, word by word where they stand, white on black, as fine as the screen, with room for their blur */
  function cast(e, r) {
    const c = getComputedStyle(e), k = Math.min(2, Math.max(1, S.px)), w = Math.ceil(r.width + PAD * 2), h = Math.ceil(r.height + PAD * 2), cv = U.canvas(Math.ceil(w * k), Math.ceil(h * k)), x = U.ctx(cv), g = document.createRange(), walk = document.createTreeWalker(e, NodeFilter.SHOW_TEXT); x.fillStyle = '#000'; x.fillRect(0, 0, cv.width, cv.height); x.scale(k, k); x.fillStyle = '#fff'; x.font = c.fontWeight + ' ' + c.fontSize + ' ' + c.fontFamily; if ('letterSpacing' in x) x.letterSpacing = c.letterSpacing === 'normal' ? '0px' : c.letterSpacing; x.textBaseline = 'alphabetic';
    const m = x.measureText('x'), up = m.fontBoundingBoxAscent, down = m.fontBoundingBoxDescent; let any = false; for (let n = walk.nextNode(); n; n = walk.nextNode()) { if (n.parentElement.closest('.sr,.gloss')) continue; for (const q of n.data.matchAll(/\S+/g)) { g.setStart(n, q.index); g.setEnd(n, q.index + q[0].length); const b = g.getBoundingClientRect(); if (b.width < 3) continue; any = true; x.fillText(c.textTransform === 'lowercase' ? q[0].toLowerCase() : q[0], b.left - r.left + PAD, b.top - r.top + PAD + b.height * up / (up + down)); } }
    return any ? { tex: G.tex(0, 0, { src: cv, internal: gl.R8, format: gl.RED, mip: true }), w, h, k } : null;
  }
  const drop = () => { if (cur && cur.t) gl.deleteTexture(cur.t.tex); cur = null; };
  return {
    /* its place on the page this frame, for the calm that begins under it */
    get at() { return cur && cur.box && cur.box.width > 0 ? cur.box : null; },
    /* for one step of time: what the press is told, or null. `gone`: the room is being left */
    now(now, dt, calm, gone) {
      if (now - askedAt > 90 || !cur) {
        askedAt = now; const e = S.route ? large() : null; if (cur && e !== cur.e) { if (e || !S.route) { drop(); inn.set(0); } }
        if (e) { const r = e.getBoundingClientRect(), key = Math.round(r.width) + 'x' + Math.round(r.height) + S.px + e.textContent + document.fonts.check('40px "v-title"'); if (!cur) cur = { e, key: '', t: null }; if (cur.key !== key) { if (cur.t) gl.deleteTexture(cur.t.tex); cur.key = key; cur.t = cast(e, r); } }
      }
      if (!cur || !cur.t) return null; const r = cur.e.getBoundingClientRect(), on = !gone && r.width > 0 && !cur.e.closest('.leaving'); if (calm) inn.set(on ? 1 : 0); else inn.at(on ? 1 : 0, on ? dt : dt * 3.4);
      /* (on a tall page the name of the book goes with the leaf, though the site has it stand still) */
      const top = r.top + S.oy - (S.route === 'book' && TALL(S) ? S.scroll : 0); cur.box = { left: r.left, top, width: r.width, height: r.height }; const u = inn.v, k = u * U.smooth(TALL(S) ? 26 : -r.height * 0.6, TALL(S) ? 96 : 0, top + r.height * 0.36); if (k <= 0.003) return null;
      /* it comes from far away: large in its blur, and a little lower than where it will stand */
      const far = Math.pow(1 - u, 1.6); return { tex: cur.t.tex, k, box: { x: r.left - PAD, y: top - PAD + far * 9, w: cur.t.w, h: cur.t.h }, lod: Math.log2(cur.t.k) + 0.75 + far * 3.6, bend: 1, soft: 0.27 + far * 0.2, light: TALL(S) || S.phone ? 1.15 : 0.78 };
    },
    /* whether that is another picture than the last one */
    other(q) { const k = q ? [q.k, q.box.x, q.box.y, q.lod].map((v) => v.toFixed(2)).join() + (cur && cur.key) : ''; if (k === was) return false; was = k; return true; },
    end: drop,
  };
}
