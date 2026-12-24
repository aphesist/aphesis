/* the small pictures that the forum and the music room make of cells are prints as well: the cells are made soft again and bitten once into the grain of everything else, in its two inks; what stands out in them throws a little
   shadow. One plate for the day and one for the night. They go with the page, and cost nothing once they are there */
function Small(V, E) {
  const S = V.S, FIND = '.thumb svg,.r-thumb svg,.h-thumb svg,.pic .open svg', seen = new WeakSet(), ink = (k) => U.rgb(TONE[k]).map((v) => Math.round(v * 255)); let dust = null, side = 0, job = null, at = -1e9, n = 0;
  /* how much of it there is at every point of the page: the cells drawn at a third of their size, and drawn out again */
  const soft = (svg, W, H) => {
    const vb = svg.viewBox && svg.viewBox.baseVal, q = svg.querySelector('path'); if (!vb || !vb.width || !q) return null; const w = Math.max(6, Math.round(W / S.px / 3.4)), h = Math.max(6, Math.round(H / S.px / 3.4)), a = U.canvas(w, h), x = U.ctx(a), b = U.canvas(W, H), y = U.ctx(b, { willReadFrequently: true });
    x.scale(w / vb.width, h / vb.height); x.fill(new Path2D(q.getAttribute('d'))); y.imageSmoothingEnabled = true; y.imageSmoothingQuality = 'high'; y.drawImage(a, 0, 0, w, h, 0, 0, W, H); const p = y.getImageData(0, 0, W, H).data, o = new Float32Array(W * H), many = new Uint32Array(256); for (let i = 0; i < o.length; i++) many[p[i * 4 + 3]]++;
    let top = 255, s = 0; while (top > 40 && (s += many[top]) < o.length * 0.03) top--; for (let i = 0; i < o.length; i++) o[i] = Math.min(1, p[i * 4 + 3] / top); return o;
  };
  function* print(svg) {
    if (!dust) { side = Math.min(E.side, 768); dust = yield* E.dust(side); } const e = svg.parentElement, r = svg.getBoundingClientRect(); if (!e || !svg.isConnected || r.width < 6 || !dust) return; const W = Math.round(r.width * S.px), H = Math.round(r.height * S.px), o = soft(svg, W, H); if (!o) return; yield;
    const step = Math.max(1, Math.round(1.6 * S.px)), ox = n * 211 % side, oy = n * 97 % side, sz = Math.min(1, 0.55 + W / S.px / 420); n++;
    for (const [k, A, B] of [['d', ink('INK'), ink('HALF')], ['n', ink('LIT'), ink('MOON')]]) {
      const c = U.canvas(W, H), x = U.ctx(c), im = x.createImageData(W, H), p = im.data;
      for (let j = 0; j < H; j++) for (let i = 0; i < W; i++) {
        const q = j * W + i, v = o[q], a = o[Math.max(0, j - step) * W + Math.max(0, i - step)], b = o[Math.min(H - 1, j + step) * W + Math.min(W - 1, i + step)], t = U.clamp((U.smooth(0.05, 1.02, v) * 0.92 + (a - b) * 0.8) * sz, 0, 0.985), g = dust[((j + oy) % side) * side + (i + ox) % side] / 255; if (t <= g) continue;
        const h = dust[((j + oy + 171) % side) * side + (i + ox + 313) % side] / 255, col = h < U.smooth(0.30, 0.92, t) ? A : B, z = q * 4; p[z] = col[0]; p[z + 1] = col[1]; p[z + 2] = col[2]; p[z + 3] = 255;
      }
      x.putImageData(im, 0, 0); c.className = 'sh-small ' + k; c.setAttribute('aria-hidden', 'true'); c.style.cssText = 'width:' + r.width + 'px;height:' + r.height + 'px'; if (!svg.isConnected) return; e.appendChild(c); yield;
    }
    e.classList.add('sh-had');
  }
  return {
    look(now) { if (job || now - at < 260 || (S.route !== 'forum' && S.route !== 'music')) return; at = now; const s = V.find(FIND).find((q) => !seen.has(q) && !q.parentElement.querySelector('.sh-small')); if (!s) return; seen.add(s); job = V.work(print(s), { now: true }); const done = () => { job = null; at = -1e9; }; job.done.then(done, done); },
    end() { if (job && job.stop) job.stop(); },
  };
}
