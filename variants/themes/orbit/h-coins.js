/* the small pictures that the site makes of cells are wound as well: a coin for a thread or an album, a glass of its shape for a picture
   in a post. The cells are made soft again and the same line goes round over them; it is laid on as a mask, so it has the colour of
   the words that stand beside it */
function coin(svg, D) {
  const vb = svg.viewBox && svg.viewBox.baseVal, q = svg.querySelector('path'); if (!vb || !vb.width || !q) return null; const w = +svg.getAttribute('width') || vb.width, h = +svg.getAttribute('height') || vb.height, round = Math.max(w, h) <= 96, W = round ? Math.max(w, h) : w, H = round ? W : h, R = W / 2 - 1.5;
  /* how much there is where: the cells, counted over small squares */
  const n = round ? Math.max(14, Math.min(38, Math.round(W * 0.42))) : 0, gw = round ? n : Math.max(24, Math.round(W / 4.4)), gh = round ? n : Math.max(24, Math.round(H / 4.4)), c = U.canvas(gw, gh), x = U.ctx(c, { willReadFrequently: true }), k = round ? n / Math.min(vb.width, vb.height) : gw / vb.width;
  x.fillStyle = '#000'; x.fillRect(0, 0, gw, gh); x.fillStyle = '#fff'; x.translate((gw - vb.width * k) / 2, (gh - vb.height * k) / 2); x.scale(k, k); x.fill(new Path2D(q.getAttribute('d'))); const g = x.getImageData(0, 0, gw, gh).data, v = []; for (let i = 0; i < g.length; i += 4) v.push(g[i]); const top = Math.max(70, v.slice().sort((a, b) => a - b)[Math.floor(v.length * 0.96)]);
  const at = (X, Y) => { const u = Math.max(0, Math.min(gw - 1.001, X / W * gw - 0.5)), t = Math.max(0, Math.min(gh - 1.001, Y / H * gh - 0.5)), i = Math.floor(u), j = Math.floor(t), a = u - i, b = t - j, z = j * gw + i; return Math.min(1, ((v[z] * (1 - a) + v[z + 1] * a) * (1 - b) + (v[z + gw] * (1 - a) + v[z + gw + 1] * a) * b) / top); };
  /* the glass: what two circles have in common */ const LR = (W * W + H * H) / 4 / Math.min(W, H) - 0.6, lx = W < H ? LR - W / 2 + 0.6 : 0, ly = W < H ? 0 : LR - H / 2 + 0.6; let f = [0.5, 0.5], j = 0; if (!round) { D = Math.min(D, 1.5); try { f = V.focus(c) || f; } catch (_) { /* the middle */ } } const cx = f[0] * W, cy = f[1] * H, b = (D >= 1.5 ? 2.15 : 2.55) * (round ? 1 : 1.12), N = Math.round(W * D), M = Math.round(H * D), o = U.canvas(N, M), y = U.ctx(o), im = y.createImageData(N, M), p = im.data;
  const row = () => {
    for (let i = 0; i < N; i++) {
      const X = (i + 0.5) / D, Y = (j + 0.5) / D, dx = X - cx, dy = Y - cy, r = Math.hypot(dx, dy); let s = 0; if (round) { s = U.clamp((0.55 - Math.abs(r - R)) * D + 0.5); if (r > R - 2.4) { p[(j * N + i) * 4 + 3] = s * 255; continue; } } else { const e = Math.max(Math.hypot(X - W / 2 + lx, Y - H / 2 + ly), Math.hypot(X - W / 2 - lx, Y - H / 2 - ly)) - LR; s = U.clamp((0.6 - Math.abs(e + 1)) * D + 0.5); if (e > -3.4) { p[(j * N + i) * 4 + 3] = s * 255; continue; } }
      const a = Math.atan2(dy, dx) / TAU, t = Math.floor(r / b - a + 0.5) + a; if (t > 0.1) { const m = t * b / Math.max(r, 0.01); let l = Math.pow(at(cx + dx * m, cy + dy * m), 0.85); s = Math.max(s, U.clamp((((round ? 0.13 : 0.10) + 0.80 * l) * b / 2 - Math.abs(r - t * b)) * D + 0.5)); } p[(j * N + i) * 4 + 3] = s * 255;
    }
    if (++j < M) return true;
    y.putImageData(im, 0, 0); const u = o.toDataURL(), i = document.createElement('i'), e = svg.parentElement; if (!e || !svg.isConnected) return false; i.className = 'o-coin'; i.style.cssText = 'width:' + W + 'px;height:' + H + 'px;-webkit-mask-image:url(' + u + ');mask-image:url(' + u + ')'; e.classList.add('o-has'); e.appendChild(i); return false;
  };
  return row;
}
/* looked for a few times a second, and wound a few rows at each drawing, so that nothing waits for them */
const Coins = () => {
  let row = null, at = -1e9; const bad = new WeakSet();
  return (now, D, calm) => {
    const t0 = performance.now(), most = calm ? 400 : 5; while (performance.now() - t0 < most) {
      if (!row) { if (now - at < 260 && !calm) return; const s = V.find('.thumb svg,.r-thumb svg,.h-thumb svg,.pic .open svg').find((q) => !bad.has(q) && !q.parentElement.querySelector('.o-coin')); if (!s) { at = now; return; } bad.add(s); row = coin(s, Math.min(2, D)); if (!row) continue; }
      if (!row()) row = null;
    }
  };
};
