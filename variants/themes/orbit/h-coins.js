/* the small pictures that the site makes of cells are wound as well: a coin for a thread or an album, a glass of its shape for a picture
   in a post. The cells are made soft again and the same line goes round over them; it is laid on as a mask, so it has the colour of
   the words that stand beside it. How much there is where is counted on the page, which takes no time; the winding goes on beside it */
function counted(svg, D) {
  const vb = svg.viewBox && svg.viewBox.baseVal, q = svg.querySelector('path'); if (!vb || !vb.width || !q) return null; const w = +svg.getAttribute('width') || vb.width, h = +svg.getAttribute('height') || vb.height, round = Math.max(w, h) <= 96, W = round ? Math.max(w, h) : w, H = round ? W : h;
  /* the cells, counted over small squares */
  const n = round ? Math.max(14, Math.min(38, Math.round(W * 0.42))) : 0, gw = round ? n : Math.max(24, Math.round(W / 4.4)), gh = round ? n : Math.max(24, Math.round(H / 4.4)), c = U.canvas(gw, gh), x = U.ctx(c, { willReadFrequently: true }), k = round ? n / Math.min(vb.width, vb.height) : gw / vb.width;
  x.fillStyle = '#000'; x.fillRect(0, 0, gw, gh); x.fillStyle = '#fff'; x.translate((gw - vb.width * k) / 2, (gh - vb.height * k) / 2); x.scale(k, k); x.fill(new Path2D(q.getAttribute('d'))); const g = x.getImageData(0, 0, gw, gh).data, v = []; for (let i = 0; i < g.length; i += 4) v.push(g[i]);
  let f = [0.5, 0.5]; if (!round) { D = Math.min(D, 1.5); try { f = V.focus(c) || f; } catch (_) { /* the middle */ } } return { v, gw, gh, W, H, D, round, cx: f[0] * W, cy: f[1] * H, N: Math.round(W * D), M: Math.round(H * D) };
}
/* a row at a time: how much of the line there is at every point. It knows nothing but what it is given, and so can be sent to a worker as it is written here */
function* wind({ v, gw, gh, W, H, D, round, cx, cy, N, M }) {
  const p = new Uint8ClampedArray(N * M * 4), TAU = Math.PI * 2, R = W / 2 - 1.5, b = (D >= 1.5 ? 2.15 : 2.55) * (round ? 1 : 1.12), top = Math.max(70, v.slice().sort((a, b) => a - b)[Math.floor(v.length * 0.96)]), unit = (s) => Math.max(0, Math.min(1, s));
  const at = (X, Y) => { const u = Math.max(0, Math.min(gw - 1.001, X / W * gw - 0.5)), t = Math.max(0, Math.min(gh - 1.001, Y / H * gh - 0.5)), i = Math.floor(u), j = Math.floor(t), a = u - i, b = t - j, z = j * gw + i; return Math.min(1, ((v[z] * (1 - a) + v[z + 1] * a) * (1 - b) + (v[z + gw] * (1 - a) + v[z + gw + 1] * a) * b) / top); };
  /* the glass: what two circles have in common */
  const LR = (W * W + H * H) / 4 / Math.min(W, H) - 0.6, lx = W < H ? LR - W / 2 + 0.6 : 0, ly = W < H ? 0 : LR - H / 2 + 0.6;
  for (let j = 0; j < M; j++) {
    for (let i = 0; i < N; i++) {
      const X = (i + 0.5) / D, Y = (j + 0.5) / D, dx = X - cx, dy = Y - cy, r = Math.hypot(dx, dy), e = round ? r - R : Math.max(Math.hypot(X - W / 2 + lx, Y - H / 2 + ly), Math.hypot(X - W / 2 - lx, Y - H / 2 - ly)) - LR, q = (j * N + i) * 4 + 3; let s = unit(((round ? 0.55 : 0.6) - Math.abs(round ? e : e + 1)) * D + 0.5);
      if (e > (round ? -2.4 : -3.4)) { p[q] = s * 255; continue; }
      const a = Math.atan2(dy, dx) / TAU, t = Math.floor(r / b - a + 0.5) + a; if (t > 0.1) { const m = t * b / Math.max(r, 0.01), l = Math.pow(at(cx + dx * m, cy + dy * m), 0.85); s = Math.max(s, unit((((round ? 0.13 : 0.10) + 0.80 * l) * b / 2 - Math.abs(r - t * b)) * D + 0.5)); } p[q] = s * 255;
    }
    yield;
  }
  return p;
}
/* where they are wound: beside the page, or where a browser cannot do that on the page, in small slices. The answer is the address of a picture */
function Winder() {
  let w = null, id = 0; const asked = new Map(), here = (o) => V.work(wind(o), { now: true }).done.then((p) => { const c = U.canvas(o.N, o.M); U.ctx(c).putImageData(new ImageData(p, o.N, o.M), 0, 0); return c.toDataURL(); });
  try {
    const src = wind + '\nonmessage=async(e)=>{const {id,o}=e.data;let u="";try{const g=wind(o);let r;while(!(r=g.next()).done);const c=new OffscreenCanvas(o.N,o.M);c.getContext("2d").putImageData(new ImageData(r.value,o.N,o.M),0,0);u=new FileReaderSync().readAsDataURL(await c.convertToBlob())}catch(_){/* the page does it */}postMessage({id,u})}';
    w = worker(src); w.onmessage = (e) => { const f = asked.get(e.data.id); asked.delete(e.data.id); if (f) f(e.data.u); }; w.onerror = () => { w = null; asked.forEach((f) => f('')); asked.clear(); };
  } catch (_) { w = null; }
  return { wind: (o) => (w ? new Promise((ok) => { asked.set(++id, ok); w.postMessage({ id, o }); }).then((u) => u || here(o)) : here(o)), end() { if (w) w.terminate(); w = null; } };
}
/* looked for a few times a second, and wound one after another */
const Coins = () => {
  let at = -1e9, busy = false, W = null; const bad = new WeakSet();
  const next = () => V.find('.thumb svg,.r-thumb svg,.h-thumb svg,.pic .open svg').find((q) => !bad.has(q) && !q.parentElement.querySelector('.o-coin'));
  const lay = (svg, o, u) => { const e = svg.parentElement; if (!e || !svg.isConnected) return; const i = document.createElement('i'); i.className = 'o-coin'; i.style.cssText = 'width:' + o.W + 'px;height:' + o.H + 'px;-webkit-mask-image:url(' + u + ');mask-image:url(' + u + ')'; e.classList.add('o-has'); e.appendChild(i); };
  const one = () => { const s = next(); if (!s) return; bad.add(s); const o = counted(s, Math.min(2, V.S.dpr)); if (!o) { at = -1e9; return; } busy = true; W = W || Winder(); W.wind(o).then((u) => { busy = false; at = -1e9; if (W) lay(s, o, u); }, () => { busy = false; }); };
  return { look(now) { if (busy || now - at < 260) return; at = now; one(); }, end() { if (W) W.end(); W = null; } };
};
