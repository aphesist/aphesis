/* burn: the letter as something looked at for too long. Its strokes are painted once, in grey, and the grey is not a tone but
   an age: 0 the dark lines dragged through it, then from its edge (which has been cooling for longer) to its middle, and at the
   very top the side that is still burning (WORK.ember in shop.js). A table of colours is laid over that (`cool`), and moved as the
   clock moves: so each colour comes in at the edge and creeps to the middle, as it does in the eye. Three of them, held one after
   the other. */
/* the table: grey to colour, for a place of the clock */
function cool(p, shut) {
  const n = 33, out = [[], [], []], { lerp, clamp } = U, hot = shut ? [0.02, 0.02, 0.03] : U.mix([0.93, 0.94, 0.98], [1, 1, 1], clamp(1 - p)), ash = shut ? [0.74, 0.42, 0.20] : [0.02, 0.02, 0.045];
  for (let i = 0; i < n; i++) {
    const x = i / (n - 1), b = clamp((x - 0.12) / 0.68), q = clamp(p + (1 - b) * lerp(0.45, 1.25, clamp(p)) - 0.25 - 0.25 * (p > 6 ? 0 : 1), 0, 7);
    let c = colourOf(q, 1, shut), l = shut ? 1 : p > 6 ? lerp(0.40, 1.04, b) : lerp(U.lerp(0.95, 0.60, clamp(p)), 1.06, b); c = c.map((v) => v * l);
    /* in the middle of a stroke it is brighter than any one colour */
    if (!shut) c = U.mix(c, U.mix(c, [1, 1, 1], 0.42), U.smooth(0.72, 1, b));
    if (shut) c = U.mix(U.mix(c, [0.42, 0.21, 0.09], 0.42), c, b);
    if (x < 0.12) c = U.mix(ash, c, clamp(x / 0.12)); if (x > 0.80) c = U.mix(c, hot, Math.pow(clamp((x - 0.80) / 0.17), 1.2));
    for (let z = 0; z < 3; z++) out[z].push(clamp(c[z]));
  }
  return out;
}
/* The three stand before the φ as canvases of their own, each cut out by the φ as it is drawn at the moment, and one of them is seen
   at a time: so what flickers has been painted long before, and nothing is inked again for it. Under them the φ itself is the
   shell's, trembling at its edge in a film of drawings that are kept as well. */
const SEAL = { film: 4 };
function Ember(shop, field, n0) {
  const seal = V.sealSvg.parentNode, n = S.phone ? 360 : 520, ms = 1000 / 6, all = [0, 1, 2].map(() => ({ grey: null, tones: new Map(), sheet: U.canvas(1, 1), im: null, cv: null, x: null, key: '', look: '', cut: '' }));
  let gone = false, seen = -1, next = 0, table = null, dress = '';
  all.forEach((q, k) => shop.do('ember', field, n0, n, k).then((g) => { if (!gone) q.grey = g; }, () => { /* the φ is only ink then */ }));
  /* the grey at a size and place it is seen at: made once for each (the φ has a few of them on its way to the corner) */
  function tone(q, { key, w, h, px, fx, fy }) {
    let g = q.tones.get(key); if (g) return g; const c = U.canvas(n, n), x = U.ctx(c, { willReadFrequently: true }), im = x.createImageData(n, n), d = new Uint32Array(im.data.buffer); for (let i = 0; i < d.length; i++) d[i] = 0xff000000 | q.grey[i] * 0x10101; x.putImageData(im, 0, 0);
    const x2 = U.ctx(U.canvas(w, h), { willReadFrequently: true }); x2.drawImage(c, fx, fy, px, px); const s = new Uint32Array(x2.getImageData(0, 0, w, h).data.buffer); g = new Uint8Array(w * h); for (let i = 0; i < g.length; i++) g[i] = s[i] & 255;
    if (q.tones.size > 9) q.tones.clear(); q.tones.set(key, g); return g;
  }
  function paint(q, at) {
    const { key, w, h, px, fx, fy } = at, look = dress + '|' + key, cut = look + '|' + at.d; if (q.cut === cut) return;
    if (q.look !== look) { const g = tone(q, at), s = q.sheet; if (s.width !== w || s.height !== h) { s.width = w; s.height = h; q.im = null; } const x = U.ctx(s), im = q.im || (q.im = x.createImageData(w, h)), d = new Uint32Array(im.data.buffer); for (let i = 0; i < g.length; i++) d[i] = table[g[i]]; x.putImageData(im, 0, 0); q.look = look; }
    if (!q.cv) { q.cv = U.canvas(1, 1); q.cv.className = 'em'; q.x = U.ctx(q.cv); seal.appendChild(q.cv); }
    const x = q.x, c = q.cv; if (c.width !== w || c.height !== h) { c.width = w; c.height = h; } else { x.setTransform(1, 0, 0, 1, 0, 0); x.clearRect(0, 0, w, h); }
    /* in parts of the φ's box: on its way the box gets its next size when this has been drawn, and it goes along until the next frame */
    if (q.key !== key) { q.key = key; const p = (v, of) => v / of * 100 + '%'; c.style.width = p(w, px); c.style.height = p(h, px); c.style.transform = 'translate(' + p(-fx, w) + ',' + p(-fy, h) + ')'; }
    x.save(); x.setTransform(px / 1090, 0, 0, px / 1090, fx + 45 * px / 1090, fy + 90 * px / 1090); x.clip(at.path); x.setTransform(1, 0, 0, 1, 0, 0); x.drawImage(q.sheet, 0, 0); x.restore(); q.cut = cut;
  }
  let box = '', at = null, path = '', cuts = 0;
  /* the outline it is cut out by. The shell's pen moves on after the world has been drawn: what it has drawn by then is cut out in the same frame */
  const trace = () => { const d = V.phi.path(); if (!d || d === path) return false; path = d; at.path = new Path2D(d); at.d = ++cuts; return true; };
  const pen = new MutationObserver(() => { if (seen >= 0 && trace()) paint(all[seen], at); }); pen.observe(document.getElementById('aph-ink'), { attributes: true, attributeFilter: ['d'] });
  return {
    /* the colours of the clock have moved on */
    dress(p, shut) { const t = cool(p, shut), l = table || (table = new Uint32Array(256)); for (let i = 0; i < 256; i++) { const f = i / 255 * 32, a = Math.min(31, Math.floor(f)), b = f - a, c = t.map((v) => Math.round((v[a] + (v[a + 1] - v[a]) * b) * 255)); l[i] = 0xff000000 | c[2] << 16 | c[1] << 8 | c[0]; } dress = p.toFixed(2) + (shut ? 'x' : ''); },
    frame(S, now) {
      if (!table || !all[0].grey || !V.phi.path()) return;
      /* its points are the points of the screen, and it stands between them where the φ stands, or it would be softened by half a point; on its
         way to the corner it is carried, and has the size the shell gives it */
      const r = Math.min(3, devicePixelRatio || 1), s = parseFloat(seal.style.width) || S.seal.s, still = Math.abs(s - S.seal.s) < 0.02, part = (v) => { const u = v * r; return still ? Math.max(0, u - Math.floor(u + 1e-3)) : 0; }, fx = part(S.seal.x), fy = part(S.seal.y - S.oy), key = [s, r, fx.toFixed(2), fy.toFixed(2)].join();
      if (key !== box) { box = key; const px = s * r; at = { key, px, fx, fy, w: Math.ceil(fx + px - 1e-3), h: Math.ceil(fy + px - 1e-3), path: null }; path = ''; } trace();
      const ready = all.every((q) => q.grey), turn = !CALM && ready && now >= next, to = seen < 0 ? 0 : turn ? (seen + 1) % 3 : seen; if (turn) next = Math.max(next + ms, now - 20);
      paint(all[to], at); if (to !== seen) { if (seen >= 0) all[seen].cv.style.opacity = 0; all[to].cv.style.opacity = 1; seen = to; return; }
      /* the next is made ready before it is due */
      if (ready && !CALM && next - now < 90) paint(all[(seen + 1) % 3], at);
    },
    end() { gone = true; pen.disconnect(); all.forEach((q) => { if (q.cv) q.cv.remove(); }); },
  };
}
