/* burn: the letter as something looked at for too long. Its strokes are painted once, in grey, and the grey is not a tone but
   an age: 0 the dark lines dragged through it, then from its edge (which has been cooling for longer) to its middle, and at the
   very top the side that is still burning. A table of colours is laid over that (`cool`), and moved as the clock moves: so
   each colour comes in at the edge and creeps to the middle, as it does in the eye. Three of them, held one after the other. */
function ember(field, n0, n, seed) {
  const c = U.canvas(n, n), x = U.ctx(c), im = x.createImageData(n, n), p = im.data, r = A.rng(seed + 5), { smooth, lerp, clamp } = U;
  const at = (u, v) => { const X = clamp((u + 0.25) / 1.5, 0, 0.999) * n0 - 0.5, Y = clamp((v + 0.25) / 1.5, 0, 0.999) * n0 - 0.5, i = Math.max(0, Math.min(n0 - 2, Math.floor(X))), j = Math.max(0, Math.min(n0 - 2, Math.floor(Y))), a = X - i, b = Y - j, g = (q, w) => { const o = (w * n0 + q) * 2; return field[o] < 0.006 ? field[o] : field[o + 1]; };
    return lerp(lerp(g(i, j), g(i + 1, j), a), lerp(g(i, j + 1), g(i + 1, j + 1), a), b); };
  const rows = new Float32Array(n * 2).map(() => r()), e = 1 / 300;
  for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) {
    const u = (i + 0.5) / n, v = (j + 0.5) / n, d = at(u, v), o = (j * n + i) * 4; p[o + 3] = 255; if (d > 0.012) { p[o] = p[o + 1] = p[o + 2] = 110; continue; }
    const X = u * 1090, Y = v * 1090, dx = at(u + e, v) - at(u - e, v), dy = at(u, v + e) - at(u, v - e), l = Math.hypot(dx, dy) || 1, face = (dx * 0.95 - dy * 0.3) / l, deep = Math.max(0, -d * 1090);
    const w = U.noise(X * 0.011 + seed * 3, Y * 0.013), k1 = U.noise(X * 0.02 + 40 + seed, Y * 0.62 + seed * 9), k2 = U.noise(X * 0.007 + seed * 5, Y * 0.31 + 7), g = r();
    /* from the edge to the middle, unevenly, and pulled along the lines it was dragged by */
    let b = 1.02 * smooth(0, 50, deep) + (w - 0.5) * 0.62 + (k2 - 0.5) * 0.42 + 0.16 * face * (1 - smooth(0, 40, deep)); b = clamp(b + (g - 0.5) * 0.10);
    let t = 0.12 + 0.68 * b;
    const line = smooth(0.70, 0.86, k1) * (0.35 + 0.65 * w), dark = smooth(0.25, 0.11, k1) * smooth(4, 26, deep); t = lerp(lerp(t, 0.84, line * 0.6), 0.03, dark * 0.8);
    const run = 11 + 12 * w + 52 * Math.pow(U.noise(X * 0.004 + 9, Y * 0.17 + seed * 21), 3) + 9 * Math.pow(rows[j], 4), hot = smooth(0.0, 0.8, face) * Math.pow(smooth(run, 0, deep), 1.25), ash = smooth(-0.45, -0.98, face) * smooth(4 + 12 * rows[n + j] * w, 1, deep) * 0.7;
    t = lerp(lerp(t, 0.03, ash), 1, clamp(hot * 1.25)); p[o] = p[o + 1] = p[o + 2] = clamp(t + (g - 0.5) * 0.05) * 255;
  }
  x.putImageData(im, 0, 0); return c.toDataURL('image/jpeg', 0.92);
}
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
    for (let z = 0; z < 3; z++) out[z].push(clamp(c[z]).toFixed(3));
  }
  return out;
}
function dressLetter(p, shut) { const f = V.sealSvg && V.sealSvg.querySelector('#v-fl'); if (!f) return; const t = cool(p, shut); ['R', 'G', 'B'].forEach((k, i) => { f.querySelector('feFunc' + k).setAttribute('tableValues', t[i].join(' ')); }); }
/* the images of the letter wait, empty, in the φ's own drawing, and are painted once the page has a moment */
const SEAL = {
  defs: '<clipPath id="v-c"><use href="#aph-ink"/></clipPath><filter id="v-fl" x="0" y="0" width="1" height="1" color-interpolation-filters="sRGB"><feComponentTransfer><feFuncR type="table" tableValues="0 1"/><feFuncG type="table" tableValues="0 1"/><feFuncB type="table" tableValues="0 1"/></feComponentTransfer></filter>',
  under: '',
  over: '<g clip-path="url(#v-c)"><g filter="url(#v-fl)">' + ['o0', 'o1', 'o2'].map((k) => '<image class="em ' + k + '" x="-45" y="-90" width="1090" height="1090" preserveAspectRatio="none"/>').join('') + '</g></g>',
};
function light(field, n0) {
  let done = 0, on = true; const todo = [0, 1, 2], n = S.phone ? 360 : 520;
  const step = () => { const k = todo.shift(); if (!on || k === undefined) return; const im = V.sealSvg.querySelector('image.o' + k); if (im) { im.setAttribute('href', ember(field, n0, n, k)); im.classList.add('lit'); if (++done === 3) im.parentNode.classList.add('all'); } setTimeout(step, 60); };
  step(); return () => { on = false; };
}
