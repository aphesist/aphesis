/* uses: pen */
/* buffer: the inside of a memory. Everything lives on one grid of pixels, in one bit and one ink; only the φ does not:
   it is liquid metal and shows what is round it. A pixel is as large as the thing it belongs to is deep. The only other
   colour is what the ink becomes when it is turned over. */
const INKS = { paper: '#ebebea', um: '#1a0aee', black: '#0b0a16', inv: '#e5f511', pit: '#06060b' };
const RGB = Object.fromEntries(Object.entries(INKS).map(([k, v]) => [k, new Float32Array(U.rgb(v))]));
const FPS = +(V.q.get('fps') || 0);

function world(V, box) {
  const src = U.canvas(8, 8), G = V.gl(src); if (!G) return plain(box); document.documentElement.dataset.bits = '';
  const gl = G.gl, bits = G.prog(FULL, BITS), copy = G.prog(FULL, COPY), bn = G.tex(64, 64, { nearest: true, internal: gl.R8, format: gl.RED, data: table() });
  const ground = U.canvas(8, 8), gx = U.ctx(ground); ground.className = 'bits'; box.appendChild(ground);
  const E = { V, S, U, A, G, gl, t: 0, step: 0, now: 0, sun: new Float32Array([-0.62, -0.5, 0.6]), fine: 1, cell: 2, cw: 1, ch: 1, fw: 2, fh: 2, pw: 64, ph: 64, jolt: 0, slip: 0, dark: S.dark, wake: 1 }; LIVE = E;
  E.bn = bn; const M = E.M = marks(E), phi = E.phi = chrome(V, G), markT = G.tex(1, 1, { nearest: true });
  gl.pixelStorei(gl.UNPACK_ALIGNMENT, 1);
  /* two places to draw a scene in: the one that is there and the one that comes */
  const places = [0, 1].map(() => ({ z: null, k: null, f: null })); let page = { tex: null, f: null, w: 1, h: 1, cw: 1, ch: 1 };
  function room() {
    /* fine: the half step of the grid, a whole number of the screen's own pixels, larger on a machine that is slow; cell: the grid */
    const d = devicePixelRatio || 1, slow = S.dpr < d * 0.99 ? 1.6 : 1, f = Math.max(1, Math.round(U.clamp(Math.sqrt(S.w * S.h / (1440 * 900)) * slow, 1, 2.2) * d)) / d;
    E.fine = f; E.cell = 2 * f; E.cw = Math.ceil(S.w / E.cell); E.ch = Math.ceil(S.h / E.cell); E.fw = 2 * E.cw; E.fh = 2 * E.ch; const w = Math.ceil(E.fw / 64) * 64, h = Math.ceil(E.fh / 64) * 64;
    if (ground.width !== E.fw || ground.height !== E.fh) { ground.width = E.fw; ground.height = E.fh; } ground.style.width = E.fw * f + 'px'; ground.style.height = E.fh * f + 'px'; M.size(E.cw, E.ch);
    if (w !== E.pw || h !== E.ph || !page.tex) {
      E.pw = w; E.ph = h; const mip = () => { const t = G.tex(w, h, {}); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR); gl.generateMipmap(gl.TEXTURE_2D); return t; };
      places.forEach((p) => { if (p.z) { gl.deleteTexture(p.z); gl.deleteTexture(p.k); gl.deleteRenderbuffer(p.f.depth); gl.deleteFramebuffer(p.f); } p.z = mip(); p.k = mip(); p.f = G.fbo([p.z, p.k], [w, h]); });
      if (page.tex) { gl.deleteTexture(page.tex); gl.deleteFramebuffer(page.f); } page.tex = mip(); page.f = G.fbo(page.tex);
    }
    Object.assign(page, { w, h, cw: E.fw, ch: E.fh });
  }
  const fit = () => { const w = Math.max(E.fw, phi.size, 32), h = Math.max(E.fh, phi.size, 32); if (src.width < w || src.height < h) { src.width = Math.max(src.width, w); src.height = Math.max(src.height, h); } };

  const scenes = SCENES(E); let cur = null, old = null, front = 0, mix = 1, dirty = true, lastSeal = '';
  const due = U.held(FPS || 12), trail = [], SWEEP = 2600; let age0 = -1e9, age1 = -1e9;
  /* by night the row of light: it comes by itself, more often where the page is mostly words, and when a page is opened */
  const write = (now) => { if (now - age0 > SWEEP * 1.05) { age1 = age0; age0 = now; } };
  const name = () => (scenes[S.route] ? S.route : '');
  /* from one room to the next the grid is let go of in three steps and taken up again: each is held, so that no square of
     it turns more than a few times. The one room becomes the other while the squares are at their largest */
  const letGo = (k) => (k < 0.09 || k > 0.92 ? 0 : k < 0.22 || k > 0.80 ? 2 : k < 0.36 || k > 0.67 ? 4 : 5.2);
  /* the site blurs the words of a room away and back. Nothing is blurred here: they fall apart in six steps, together with
     the marks, and a room that one comes back to is written in again. What the site had set on them is kept, and given
     back when this world ends */
  const host = document.getElementById('aph-host'), OWN = ['transition', 'filter', 'translate', 'opacity'], fell = new Map(); let before = new Map(), back = [], gone = 0, came = 0;
  const bit = (n) => { if (n === undefined) delete host.dataset.bit; else if (host.dataset.bit !== String(n)) host.dataset.bit = n; }, whole = () => { came = 0; back.forEach((e) => { delete e.dataset.back; }); back = []; bit(); };
  const words = new MutationObserver(() => host.querySelectorAll('[style*="blur("]').forEach((e) => {
    const st = e.style, o = before.get(e); if (!st.getPropertyPriority('filter')) return; if (!gone) { gone = performance.now(); bit(V.calm ? 0 : 6); }
    fell.set(e, OWN.map((p) => st.getPropertyValue(p))); e.dataset.fell = ''; OWN.slice(0, 3).forEach((p) => st.setProperty(p, 'none', 'important')); if (o) st.setProperty('opacity', o); else st.removeProperty('opacity');
  }));
  const rooms = new MutationObserver(() => {
    if (host.hasAttribute('inert')) { whole(); before = new Map([...host.querySelectorAll('[style]')].map((e) => [e, e.style.opacity])); words.observe(host, { attributes: true, attributeFilter: ['style'], subtree: true }); return; }
    words.disconnect(); before.clear(); gone = 0; back = [...fell.keys()].filter((e) => host.contains(e)); back.forEach((e) => { fell.delete(e); delete e.dataset.fell; e.dataset.back = ''; });
    if (back.length && !V.calm) { came = performance.now(); bit(1); } else whole();
  });
  const spell = (now) => { if (gone) bit(V.calm ? 0 : Math.max(0, 6 - Math.floor((now - gone) / 75))); else if (came) { const n = 1 + Math.floor((now - came) / 85); if (n < 7) bit(Math.max(1, n)); else whole(); } };
  const mend = () => { rooms.disconnect(); words.disconnect(); whole(); fell.forEach((v, e) => { delete e.dataset.fell; OWN.forEach((p, i) => e.style.setProperty(p, v[i], 'important')); }); fell.clear(); };
  rooms.observe(host, { attributes: true, attributeFilter: ['inert'] });

  function rects() {
    const q = new Float32Array(128), k = new Float32Array(128), c = E.fine; let n = 0;
    const add = (r, s, near, far, pad) => { if (n > 31 || r.width < 1) return; pad = pad || 0; q.set([(r.left - pad) / c, (r.top - pad) / c, (r.left + r.width + pad) / c, (r.top + r.height + pad) / c], n * 4); k.set([s, far / c, near / c, 0], n * 4); n++; };
    V.marks().forEach((r) => { if (r.name === 'seal' && scenes[name()].touch) return; add(r, r.k === undefined ? 1 : r.k, r.name === 'seal' ? -8 : 0, r.name === 'seal' ? 26 : scenes[name()].close || 34, r.name === 'passage' ? 6 : 2); });
    if (E.tag) add(E.tag, 1, 0, scenes[name()].close || 24, 5);
    const w = scenes[name()].words; if (w !== 0) V.words().forEach((r) => add(r, U.clamp(S.secK * 1.6), 2, w || 44, r.k === 'title' ? 0 : 6));
    if (scenes[name()].quiet) scenes[name()].quiet(add); E.quiet = { q, k, n };
  }
  function ground1() {
    const c = E.fine, b = bits.use().u, P = places, going = mix < 1 && old !== null; G.bind(b.ZA, 0, P[going ? 1 - front : front].z); G.bind(b.KA, 1, P[going ? 1 - front : front].k); G.bind(b.ZB, 2, P[front].z); G.bind(b.KB, 3, P[front].k); G.bind(b.MARK, 4, markT); G.bind(b.BN, 5, bn);
    gl.bindFramebuffer(gl.FRAMEBUFFER, page.f); gl.viewport(0, 0, E.pw, E.ph); gl.disable(gl.DEPTH_TEST);
    gl.uniform2f(b.C, E.fw, E.fh); gl.uniform1f(b.MX, going ? U.smooth(0.38, 0.65, mix) : 0); gl.uniform1f(b.CO, Math.max(going ? letGo(mix) : 0, 5.2 * (1 - U.smooth(0.28, 0.97, E.wake)))); gl.uniform1f(b.T, E.slip); gl.uniform1f(b.SLIP, 1); gl.uniform1f(b.JOLT, E.jolt + (going ? Math.sin(Math.PI * mix) * 0.2 : 0));
    gl.uniform1f(b.N, S.night); if (E.frozen) gl.uniform2f(b.AGE, 3.4, 99); else gl.uniform2f(b.AGE, Math.max(0, (E.now - age0) / 1000), Math.min(99, (E.now - age1) / 1000)); gl.uniform1f(b.GLOW, scenes[name()].often ? 1.7 : 0.5); gl.uniform1f(b.SWEEP, SWEEP / 1000);
    rects(); gl.uniform4fv(b.Q, E.quiet.q); gl.uniform4fv(b.QK, E.quiet.k); gl.uniform1i(b.QN, E.quiet.n);
    const d = new Float32Array(21), vis = S.ring && !S.route ? 1 : 0; S.doors.slice(0, 7).forEach((o, i) => { const r = (S.phone ? 42 : 66) * (1 + 0.35 * (i === S.focus ? S.focusK : 0)) * (1 - S.u); d.set([o.x / c, o.y / c, vis ? Math.max(0, r / c) : 0], i * 3); }); gl.uniform3fv(b.DR, d);
    gl.uniform3fv(b.PAPER, RGB.paper); gl.uniform3fv(b.UM, RGB.um); gl.uniform3fv(b.BLACK, RGB.black); gl.uniform3fv(b.INV, RGB.inv); gl.uniform3fv(b.PIT, RGB.pit);
    G.full(); gl.bindTexture(gl.TEXTURE_2D, page.tex); gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, page.tex); gl.generateMipmap(gl.TEXTURE_2D);
  }
  function lay() {
    gl.bindFramebuffer(gl.FRAMEBUFFER, null); gl.viewport(0, 0, E.fw, E.fh); const u = copy.use().u; G.bind(u.F, 0, page.tex); gl.uniform1f(u.FH, E.fh); G.full();
    gx.globalCompositeOperation = 'copy'; gx.drawImage(src, 0, src.height - E.fh, E.fw, E.fh, 0, 0, E.fw, E.fh);
  }
  function scene(key, i) {
    const p = places[i]; gl.bindFramebuffer(gl.FRAMEBUFFER, p.f); gl.viewport(0, 0, E.fw, E.fh); gl.enable(gl.DEPTH_TEST); gl.depthFunc(gl.LEQUAL); gl.clearColor(0, 0, 0, 0); gl.clearDepth(1); gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
    scenes[key].draw(); gl.activeTexture(gl.TEXTURE0); [p.z, p.k].forEach((t) => { gl.bindTexture(gl.TEXTURE_2D, t); gl.generateMipmap(gl.TEXTURE_2D); });
  }
  function hand(now) {
    /* what the pointer leaves: rows that have been turned over, longest where it has just been */
    const c = E.cell, p = S.ptr, l = trail[trail.length - 1]; if (p.seen && p.x + p.y > 2 && (!l || Math.hypot(p.x - l.x, p.y - l.y) > c * 2)) trail.push({ x: p.x, y: p.y, dx: l ? p.x - l.x : 0, dy: l ? p.y - l.y : 0, t: now, s: E.step }); while (trail.length && now - trail[0].t > 620) trail.shift(); if (trail.length > 40) trail.shift();
    trail.forEach((q, i) => { const a = (now - q.t) / 620, h = Math.round((1 - a) * 5.5), sp = Math.min(34, Math.hypot(q.dx, q.dy) / c); if (i === trail.length - 1 && a > 0.3) return;
      for (let j = -h; j <= h; j++) { const n = pick(q.s * 31 + j, i); if (n < a * 0.9) continue; const w = Math.max(1, Math.round((1 - Math.abs(j) / (h + 1)) * (3 + sp) * n)), s = q.dx > 0 ? -1 : 1; M.r('flip', q.x / c + (s > 0 ? 2 : -2 - w) + s * n * 3, q.y / c + j, w, 1); } });
  }
  /* the pointer, as a frame of pixels has always drawn it: by turning over what is under it. On paper it is black, on
     the ink it is lemon. At rest a point between four ticks; over what can be used the ticks open into the corners of a
     frame; at a door the frame leaves the hand and closes round the door itself */
  const point = U.canvas(8, 8), px = U.ctx(point), fine = matchMedia('(pointer:fine)').matches; point.className = 'bf-point'; document.body.appendChild(point); let over = 0, open = 0, pose = '', openT = 0;
  const feel = (e) => { const t = e.target.closest && e.target.closest('a,button,[data-cursor],input,textarea,select,label'); over = !t || t.id === 'aph-seal' ? 0 : /^(INPUT|TEXTAREA)$/.test(t.tagName) ? 2 : 1; }; addEventListener('pointermove', feel, { passive: true });
  function pointer(now) {
    const p = S.ptr, c = E.cell, on = fine && p.seen && p.x + p.y > 2 && document.documentElement.classList.contains('aph-has-cursor'); if (!on) { if (pose) { pose = ''; point.style.visibility = 'hidden'; } return; }
    const f = S.u < 0.5 && S.focus >= 0 && S.focusK > 0.12 ? S.doors[S.focus] : null; if (now - openT > 45) { openT = now; const want = f ? 4 : over === 1 ? 3 : 0; open += Math.sign(want - open); }
    const R = f ? Math.round((S.phone ? 26 : 38) / c) + 5 : 7, X = Math.round((f ? f.x : p.x) / c) * c, Y = Math.round((f ? f.y : p.y) / c) * c - S.oy, now1 = [open, p.down ? 1 : 0, over === 2 && !f ? 1 : 0, f ? 1 : 0, R, c].join();
    if (now1 !== pose) {
      pose = now1; const n = 2 * R + 6, m = n / 2; if (point.width !== n) { point.width = point.height = n; point.style.width = point.style.height = n * c + 'px'; } px.clearRect(0, 0, n, n); px.fillStyle = '#fff'; const d = (x, y, w, h) => px.fillRect(m + x, m + y, w, h), q = open / (f ? 4 : 3), r = Math.round(2 + (R - 2) * q) - (p.down ? 1 : 0);
      if (over === 2 && !f) { d(-1, -7, 2, 14); d(-3, -8, 6, 1); d(-3, 7, 6, 1); }
      else {
        if (!f) d(-1, -1, 2, 2);
        const l = f ? 5 : 3; if (q < 0.4) { d(-1, -r - 3, 2, 3); d(-1, r, 2, 3); d(-r - 3, -1, 3, 2); d(r, -1, 3, 2); }
        else [[-1, -1], [1, -1], [-1, 1], [1, 1]].forEach(([a, b]) => { d(a > 0 ? r - l : -r, b > 0 ? r - 1 : -r, l, 1); d(a > 0 ? r - 1 : -r, b > 0 ? r - l + 1 - 1 : -r + 1, 1, l - 1); });
      }
      point.style.visibility = 'visible';
    }
    const h = point.width * c / 2; point.style.transform = 'translate(' + (X - h) + 'px,' + (Y - h) + 'px)';
  }
  return {
    env: E,
    resize() { room(); dirty = true; },
    eye() { write(E.now || performance.now()); E.jolt = 0.8; dirty = true; },
    press(e) { if (S.u < 0.5 && !(e.target.closest && e.target.closest('a,button'))) E.jolt = Math.max(E.jolt, 0.35); },
    frame(S, dt, now) {
      pointer(now); spell(now); if (!page.tex) room(); const live = document.getElementById('aph-ring'), seen = document.getElementById('aph-seal'); if (live.dataset.bits === undefined) { live.dataset.bits = ''; seen.dataset.bits = ''; }
      const still = E.frozen = V.calm, seal = [S.seal.x, S.seal.y, S.seal.s].map((v) => v.toFixed(2)).join(), rest = seal === lastSeal; lastSeal = seal;
      const again = phi.place(S.seal, S.dpr, rest); if (!still) phi.touch(S.ptr, now);
      const quick = !rest || phi.rippling, tick = due(now);
      if (!tick && !again && !dirty && !(quick && !FPS && S.n % 2 === 0)) return;
      if (tick || dirty) {
        const step = E.now ? Math.min(0.5, (now - E.now) / 1000) : 0; E.now = now; if (age0 < 0) { age0 = now; age1 = now - 6000; }
        if (!still) { E.t += step; E.step++; if (E.jolt > 0.02 ? E.step % 2 === 0 : pick(E.step, 5) > 0.72) E.slip = E.step; } E.jolt = Math.max(0, E.jolt - step * 1.4); if (E.jolt < 0.02) E.jolt = 0;
        /* from one place to another */
        const k = name(); if (cur === null) { cur = k; mix = 1; } else if (k !== cur) { old = cur; cur = k; front = 1 - front; mix = V.hold || still ? 1 : 0; if (scenes[cur].enter) scenes[cur].enter(); write(now); }
        if (now - age0 > (scenes[cur].often || 9500)) write(now);
        if (mix < 1) mix = Math.min(1, mix + step / 1.5);
        const f = S.focus >= 0 && S.focusK > 0.02 ? S.doors[S.focus] : null; if (f && E.near !== f.id) { E.near = f.id; E.jolt = Math.max(E.jolt, 0.5); } if (!f) E.near = '';
        /* the light comes from above, and leans a little towards the hand */
        const lx = -0.62 + (S.ptr.sx / S.w - 0.5) * 0.5, ly = -0.5 + (S.ptr.sy / S.h - 0.5) * 0.4, l = Math.hypot(lx, ly, 0.6); E.sun[0] = lx / l; E.sun[1] = ly / l; E.sun[2] = 0.6 / l;
        /* the marks of the one room go with its words; those of the other come when the squares are small again */
        phi.swell(); M.clear(); const turn = mix < 1 && old !== null, going = turn && mix < 0.35, n = !turn ? 7 : going ? 6 - Math.floor(mix * 20) : Math.floor((mix - 0.64) * 20), who = scenes[going ? old : cur];
        if (n > 0 && who.marks) { who.marks(M); if (n < 7) M.thin(n); } E.after(M); if (!still) hand(now);
        gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, markT); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, M.cv);
        if (mix < 1 && old !== null) scene(old, 1 - front); scene(cur, front);
        fit(); ground1(); lay(); dirty = false;
      }
      fit(); phi.draw(src, page, { t: still ? 0 : now / 1000, now, n: S.night, um: RGB.um, inv: RGB.inv, px: E.wake < 1 ? [48, 32, 24, 16, 12, 8, 6, 4, 2][Math.min(8, Math.floor(E.wake * 9))] * (S.dpr || 1) : 1 });
    },
    still(x, w, h) { x.imageSmoothingEnabled = false; E.bare = true; dirty = true; this.frame(S, 0, performance.now()); const k = E.fine * w / S.w; x.drawImage(ground, 0, 0, E.fw * k, E.fh * k); },
    destroy() { if (LIVE === E) LIVE = null; Object.values(scenes).forEach((s) => s.end && s.end()); removeEventListener('pointermove', feel); mend(); point.remove(); delete document.documentElement.dataset.bits; delete document.getElementById('aph-ring').dataset.bits; delete document.getElementById('aph-seal').dataset.bits; G.end(); src.width = src.height = 1; ground.width = ground.height = 1; },
  };
}
/* without WebGL 2 there is paper, and the φ in ink */
const plain = () => ({ frame() {}, resize() {}, destroy() {}, still() {} });

V.define('buffer', {
  css: CSS, icons: ICONS, nightMs: 2600, takes: ['chamber', 'leaf', 'figure', 'cover', 'viewer'], brush: pen.brush, stipple: pen.stipple,
  senses: SENSES, handIcon: SENSES.hand, door: threshold, arrive: overwrite, arriveMs: 3000, arriveFps: 12,
  world, ready: () => sheets,
});
