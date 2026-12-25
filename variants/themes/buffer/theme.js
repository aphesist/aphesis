/* uses: pen */
/* buffer: the inside of a memory. Everything lives on one grid of pixels, in one bit and one ink; only the φ does not:
   it is liquid metal and shows what is round it. A pixel is as large as the thing it belongs to is deep. The only other
   colour is what the ink becomes when it is turned over.
   Two clocks run here. What trembles, fades or is refreshed is held: twelve drawings a second. What travels (from one place to
   another, with the hand, with the page, a picture, the eye) is decided anew on every frame of the screen, so that it goes from
   one cell to the next and never jumps over several; and what stands still is not drawn again */
const FPS = +(V.q.get('fps') || 0);

/* waits until these programs are there, and has them say what they want to be told. The first question about that goes all the way to the card and stands there behind whatever it has still to do: it is
   asked when nothing is left. (What is not needed yet may still be in the making) */
function* made(gl, list) {
  yield () => list.every((q) => q.there); const all = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0); gl.flush(); yield () => gl.isContextLost() || gl.getSyncParameter(all, gl.SYNC_STATUS) === gl.SIGNALED; gl.deleteSync(all); for (const q of list) { void q.u.at; yield; }
}

function* world(V, box) {
  const cv = U.canvas(8, 8), G = V.gl(cv); if (!G) return plain();
  const gl = G.gl, root = document.documentElement; cv.className = 'bits'; box.appendChild(cv); gl.pixelStorei(gl.UNPACK_ALIGNMENT, 1);
  /* fine: a half step of the grid; cell: a whole one; cw, ch, fw, fh the stage in these, pw, ph the canvases of tone. low: how many halvings coarser than the half step
     a place is being drawn, px one of its texels on the stage, vw, vh the stage in them. t: the time since it began; step: the drawings that were held; run: the same without steps. hour: 1 it is day, 2 it is night, 3 the eye is turning. into: what is being drawn into now, scrap: what programs are tried on before they are needed, for one drawing and for two */
  const E = { V, S, U, A, G, gl, t: 0, step: 0, run: 0, now: 0, sun: new Float32Array([-0.62, -0.5, 0.6]), fine: 1, cell: 2, cw: 1, ch: 1, fw: 2, fh: 2, pw: 64, ph: 64, low: 0, px: 1, vw: 2, vh: 2, jolt: 0, slip: 0, wake: 1, hour: 3, lean: [0, 0], into: null, scrap: [1, 2].map((n) => G.fbo(Array.from({ length: n }, () => G.tex(4, 4)), n > 1 && [4, 4])) }; gl.depthFunc(gl.LEQUAL);
  const memory = onebit(E), M = E.M = marks(E); yield; const phi = E.phi = chrome(E); yield;
  /* the first drawing of a program is where the page waits for the card as well: it is done here, for one of them in a frame, before anybody needs it, and as it will be done later (some cards finish a program for just that way of drawing).
     va: what it reads, where that is more than the corners of a triangle: it is then a body, and lies before or behind others; one: it fills one canvas and not two */
  E.tried = function* (list) { for (const q of list) { gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, E.bn); if (q.va) gl.enable(gl.DEPTH_TEST); G.warm(q, E.scrap[q.one ? 0 : 1], q.va); gl.disable(gl.DEPTH_TEST); yield null; } };
  /* two places to draw a scene in: the one that is there and the one that comes. Each can be drawn at a half or a quarter of its size as well, for as long as nothing smaller is asked of it */
  const places = [0, 1].map(() => ({ z: null, k: null, f: [], of: '' }));
  function room() {
    /* fine: a whole number of the screen's own pixels, larger on a machine that is slow */
    const d = devicePixelRatio || 1, slow = S.dpr < d * 0.99 ? 1.6 : 1, f = Math.max(1, Math.round(U.clamp(Math.sqrt(S.w * S.h / (1440 * 900)) * slow, 1, 2.2) * d)) / d, cw = Math.ceil(S.w / f / 2), ch = Math.ceil(S.h / f / 2), size = [S.w, S.h, f].join();
    if (size === E.size) return; E.size = size; places.forEach((p) => { p.of = ''; }); Object.assign(E, { fine: f, cell: 2 * f, cw, ch, fw: 2 * cw, fh: 2 * ch }); const w = Math.ceil(E.fw / 64) * 64, h = Math.ceil(E.fh / 64) * 64;
    cv.width = E.fw; cv.height = E.fh; cv.style.width = E.fw * f + 'px'; cv.style.height = E.fh * f + 'px'; M.size(cw, ch);
    if (w !== E.pw || h !== E.ph || !places[0].z) {
      E.pw = w; E.ph = h; const tex = () => { const t = G.tex(w, h, { mip: true }); gl.generateMipmap(gl.TEXTURE_2D); return t; };
      places.forEach((p) => {
        [p.z, p.k].forEach((t) => t && gl.deleteTexture(t)); p.f.forEach((o) => { gl.deleteRenderbuffer(o.depth); gl.deleteFramebuffer(o); }); p.z = tex(); p.k = tex();
        p.f = [0, 1, 2].map((l) => {
          const o = G.fbo([p.z, p.k]), r = o.depth = gl.createRenderbuffer(); gl.bindRenderbuffer(gl.RENDERBUFFER, r); gl.renderbufferStorage(gl.RENDERBUFFER, gl.DEPTH_COMPONENT24, w >> l, h >> l); gl.bindFramebuffer(gl.FRAMEBUFFER, o);
          [p.z, p.k].forEach((t, i) => gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0 + i, gl.TEXTURE_2D, t, l)); gl.framebufferRenderbuffer(gl.FRAMEBUFFER, gl.DEPTH_ATTACHMENT, gl.RENDERBUFFER, r); gl.bindFramebuffer(gl.FRAMEBUFFER, null); return o;
        });
      });
    }
    memory.size();
  }

  const scenes = SCENES(E); let cur = null, old = null, front = 0, mix = 1, dirty = true, stood = false;
  const due = U.held(FPS || 12), trail = [], SWEEP = 2600, lean = E.lean; let age0 = -1e9, age1 = -1e9, tickT = 0, jolt = 0, moved = -1e9, page = -1;
  /* by night the row of light: it comes by itself, more often where the page is mostly words, and when a page is opened */
  const write = (now) => { if (now - age0 > SWEEP * 1.05) { age1 = age0; age0 = now; } };
  const name = () => (scenes.has(S.route) ? S.route : '');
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

  /* where the page is kept clear: round the marks of the site, the words of the room, and the doors. How it is done is said by the room whose words stand there: the one that is left keeps its
     places until they have gone. Before new words the ground gives way square by square, and round the doors it does so in steps, as they come and go themselves */
  let whose = root.dataset.sec || '', since = -1e9;
  function rects(now) {
    const sec = root.dataset.sec || '', key = sec === 'experimental' ? 'descent' : sec, w = scenes.at(scenes.has(key) ? key : name()); memory.clear(); if (sec !== whose) { whose = sec; since = now; }
    const come = V.hold || E.frozen ? 1 : U.clamp((now - since) / 300), add = (r, k, near, far, pad) => memory.add(r, k * come, near, far, pad);
    V.marks().forEach((r) => { if (r.name === 'seal' && w.touch) return; memory.add(r, r.k === undefined ? 1 : r.k, r.name === 'seal' ? -8 : 0, r.name === 'seal' ? 26 : w.close || 34, r.name === 'passage' ? 6 : 2); });
    if (E.tag) memory.add(E.tag, 1, 0, w.close || 24, 5);
    if (w.words !== 0) V.words().forEach((r) => add(r, U.clamp(S.secK * 1.6), 2, w.words || 44, r.k === 'title' ? 0 : 6)); if (w.quiet) w.quiet(add);
    const c = E.fine, vis = Math.ceil(E.doors.shown * 5) / 5; S.doors.slice(0, 7).forEach((o, i) => memory.door(i, o.x / c, o.y / c, Math.max(0, vis * (S.phone ? 42 : 66) * (1 + 0.35 * (i === S.focus ? S.focusK : 0)) * (1 - S.u) / c)));
  }
  /* a scene, as tone: at half its size where every square will be of two cells at least, at a quarter where they are of four. It is left as it is when it says that nothing in it has changed;
     and it is empty for as long as what draws it is still being made */
  function scene(key, p) {
    const s = scenes.at(key), made = scenes.made(s), of = [made && key, E.low, made && (s.key || scenes.key)(s)].join('|'), same = of === p.of, l = E.low; if (same && !(made && s.slips && p.slip !== E.slip)) return false; p.of = of; p.slip = E.slip; E.into = p.f[l]; E.px = E.fine * (1 << l); E.vw = Math.ceil(E.fw / (1 << l)); E.vh = Math.ceil(E.fh / (1 << l));
    gl.bindFramebuffer(gl.FRAMEBUFFER, p.f[l]); gl.viewport(0, 0, E.vw, E.vh); gl.enable(gl.DEPTH_TEST); gl.clearColor(0, 0, 0, 0); if (!same) gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
    if (made) s.draw(!same); gl.disable(gl.DEPTH_TEST); gl.activeTexture(gl.TEXTURE0); [p.z, p.k].forEach((t) => { gl.bindTexture(gl.TEXTURE_2D, t); if (l) gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_BASE_LEVEL, l); gl.generateMipmap(gl.TEXTURE_2D); if (l) gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_BASE_LEVEL, 0); }); return true;
  }
  /* what stands still in a place is kept beside it and laid into it, and only what moves is drawn again. over: it lies on what is there already. (While a place is drawn coarser it is on its way, and nothing is kept) */
  let kept = null; const laid = G.prog(FULL, HEAD + 'uniform sampler2D A,B;' + OUTS + 'void main(){ivec2 p=ivec2(gl_FragCoord.xy);K=texelFetch(B,p,0);if(K.a<.5)discard;Z=texelFetch(A,p,0);}');
  E.keep = (key, draw, over) => {
    if (E.low) return draw(); const into = E.into, use = (f) => { gl.bindFramebuffer(gl.FRAMEBUFFER, E.into = f); gl.viewport(0, 0, E.fw, E.fh); };
    key += E.size; if (!kept || kept.w !== E.pw || kept.h !== E.ph) { if (kept) { gl.deleteTexture(kept.z); gl.deleteTexture(kept.k); gl.deleteRenderbuffer(kept.f.depth); gl.deleteFramebuffer(kept.f); } gl.activeTexture(gl.TEXTURE7); const near = { nearest: true }; kept = { w: E.pw, h: E.ph, z: G.tex(E.pw, E.ph, near), k: G.tex(E.pw, E.ph, near), of: '' }; kept.f = G.fbo([kept.z, kept.k], [E.pw, E.ph]); }
    if (kept.of !== key) { kept.of = key; use(kept.f); gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT); draw(); } use(into);
    if (over) { const q = laid.use().u; G.bind(q.A, 0, kept.z); G.bind(q.B, 1, kept.k); gl.disable(gl.DEPTH_TEST); G.full(); gl.enable(gl.DEPTH_TEST); return; }
    const to = [gl.COLOR_ATTACHMENT0, gl.COLOR_ATTACHMENT1]; gl.bindFramebuffer(gl.READ_FRAMEBUFFER, kept.f); to.forEach((c, i) => { gl.readBuffer(c); gl.drawBuffers(to.map((v, j) => (i === j ? v : gl.NONE))); gl.blitFramebuffer(0, 0, E.fw, E.fh, 0, 0, E.fw, E.fh, gl.COLOR_BUFFER_BIT, gl.NEAREST); }); gl.drawBuffers(to); gl.bindFramebuffer(gl.FRAMEBUFFER, into);
  };
  /* what the pointer leaves: rows that have been turned over, longest where it has just been. A place is kept of it at every held drawing; between two of them the last goes with it */
  function hand(now, tick) {
    const c = E.cell, p = S.ptr, l = trail[trail.length - 1], far = p.seen && p.x + p.y > 2 && (!l || Math.hypot(p.x - l.x, p.y - l.y) > c * 2), q = far && { x: p.x, y: p.y, dx: l ? p.x - l.x : 0, dy: l ? p.y - l.y : 0, t: now, s: E.step + (tick ? 0 : 1), i: trail.length };
    if (tick) { if (q) trail.push(q); while (trail.length && now - trail[0].t > 620) trail.shift(); if (trail.length > 40) trail.shift(); trail.forEach((o, i) => { o.i = i; }); }
    const all = q && !tick ? trail.concat(q) : trail; all.forEach((q, i) => { const a = (now - q.t) / 620, h = Math.round((1 - a) * 5.5), sp = Math.min(34, Math.hypot(q.dx, q.dy) / c); if (i === all.length - 1 && a > 0.3) return;
      for (let j = -h; j <= h; j++) { const n = pick(q.s * 31 + j, q.i); if (n < a * 0.9) continue; const w = Math.max(1, Math.round((1 - Math.abs(j) / (h + 1)) * (3 + sp) * n)), s = q.dx > 0 ? -1 : 1; M.r('flip', q.x / c + (s > 0 ? 2 : -2 - w) + s * n * 3, q.y / c + j, w, 1); } });
  }
  /* the pointer, as a frame of pixels has always drawn it: by turning over what is under it. On paper it is black, on
     the ink it is lemon. At rest a point between four ticks; over what can be used the ticks open into the corners of a
     frame; at a door the frame leaves the hand and closes round the door itself */
  const point = U.canvas(8, 8), px = U.ctx(point), fine = matchMedia('(pointer:fine)').matches; point.className = 'bf-point'; point.dataset.live = ''; let over = 0, open = 0, pose = '', openT = 0, lies = '';
  const feel = (e) => { const t = e.target.closest && e.target.closest('a,button,[data-cursor],input,textarea,select,label'); over = !t || t.id === 'aph-seal' ? 0 : /^(INPUT|TEXTAREA)$/.test(t.tagName) ? 2 : 1; };
  function pointer(now) {
    const p = S.ptr, c = E.cell, on = fine && p.seen && p.x + p.y > 2 && root.classList.contains('aph-has-cursor'); if (!on) { if (pose) { pose = ''; point.style.visibility = 'hidden'; } return; }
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
    const h = point.width * c / 2, to = 'translate(' + (X - h) + 'px,' + (Y - h) + 'px)'; if (to !== lies) point.style.transform = lies = to;
  }
  /* it takes hold of the page only when it stands there: until then another world does, and it may be let go again unseen. Where the last one is written over (j-arrive.js) nothing of it is remembered yet */
  function hold() { stood = true; if (V.moving && V.veil.of.has('buffer')) E.wake = 0; root.dataset.bits = ''; document.getElementById('aph-ring').dataset.bits = ''; if (phi) document.getElementById('aph-seal').dataset.bits = ''; rooms.observe(host, { attributes: true, attributeFilter: ['inert'] }); document.body.appendChild(point); addEventListener('pointermove', feel, { passive: true }); }
  /* whether anything travels now, so that this frame is drawn even if none is due */
  const underway = (now) => mix < 1 || (E.wake > 0 && E.wake < 1) || (S.night > 0 && (S.night < 1 || now - age0 < SWEEP * 1.1)) || (S.secK > 0 && S.secK < 1) || (S.u > 0 && S.u < 1) || (S.focusK > 0 && S.focusK < 1) || E.doors.turning
    || Math.abs(S.ptr.sx - lean[0]) + Math.abs(S.ptr.sy - lean[1]) > 3 || V.pictures.some((p) => p.going) || S.scroll !== page || (scenes.at(cur || '').live || none)(), none = () => false;
  LIVE = E;
  /* the pixels the φ is made of while the page is still being remembered */
  const GRAIN = [48, 32, 24, 16, 12, 8, 6, 4, 2], metal = (now) => { if (phi) phi.draw(now, V.calm ? 0 : now / 1000, E.wake < 1 ? GRAIN[Math.min(8, Math.floor(E.wake * 9))] * (S.dpr || 1) : 1); };
  return {
    env: E,
    /* a first drawing, for the frame in which it stands: as it is when it comes, nearly forgotten, or whole where the page only opens. After it the clocks stand at nothing again. Only the programs of that drawing are waited for, and what the page can work out by itself comes first, while they are made */
    *ready() {
      const here = scenes.at(name()), hour = memory.way(S.night); yield; room(); if (phi) yield* phi.ready(); yield* made(gl, [...here.progs, ...memory.progs(hour), M.prog]); yield* E.tried(here.progs); yield* memory.warm(hour); const now = performance.now(); E.wake = V.making.worn ? 1 : 0; this.draw(now, true, true); yield null; metal(now); yield null;
      Object.assign(E, { wake: 1, now: 0, t: 0, step: 0, run: 0, slip: 0, jolt: 0, near: '' }); age0 = age1 = -1e9; cur = old = null; mix = 1; dirty = true;
    },
    later() { hold(); return this.rest(); },
    /* the ways of the two passes that are not in use now, the φ's other place and its way there, and all the rooms */
    *rest() { yield G.compiled; yield* memory.warm(); if (phi) yield* phi.later(); yield* scenes.rest(laid); },
    resize() { room(); dirty = true; },
    eye() { write(E.now || performance.now()); E.jolt = 0.8; dirty = true; },
    press(e) { if (S.u < 0.5 && !(e.target.closest && e.target.closest('a,button'))) E.jolt = Math.max(E.jolt, 0.35); },
    /* where on the page a place of a chamber's picture is: for the hint */
    spot(p, u, v) { return p.kind === 'chamber' ? scenes.at('descent').spot(p, u, v) : null; },
    read(S, now) { if (cur !== null) { const s = scenes.at(cur); if (s.read) s.read(now); E.doors.read(now); } },
    frame(S, dt, now) {
      pointer(now); spell(now); if (gl.isContextLost()) return;
      /* while the last world's picture hangs before it nothing of it is seen but the φ, and that has been drawn */
      if (!E.wake) { if (!V.moving) E.wake = 1; else if (V.curtain.style.display === 'block') return; }
      if (phi && !V.calm) phi.touch(S.ptr, now); const tick = due(now) || dirty, all = tick || underway(now); const who = scenes.at(cur || ''); if (all || trail.length || now - moved < 90 || (!V.calm && who.runs && who.runs())) this.draw(now, tick, all);
      metal(now);
    },
    draw(now, tick, all) {
      const still = E.frozen = V.calm, step = E.now ? Math.min(0.5, (now - E.now) / 1000) : 0; E.now = now; if (age0 < 0) { age0 = now; age1 = now - 6000; }
      if (tick) { tickT = now; dirty = false; } if (!still) { E.t += step; if (tick) { E.step++; if (E.jolt > 0.02 ? E.step % 2 === 0 : pick(E.step, 5) > 0.72) E.slip = E.step; } } E.run = E.step + (still ? 0 : Math.min(1, (now - tickT) * (FPS || 12) / 1000)); E.jolt = Math.max(0, E.jolt - step * 1.4); if (E.jolt < 0.02) E.jolt = 0;
      /* from one place to another */
      const k = name(); if (cur === null) { cur = k; mix = 1; } else if (k !== cur) { old = cur; cur = k; front = 1 - front; mix = V.hold || still ? 1 : 0; const s = scenes.at(cur); if (s.enter) s.enter(); write(now); }
      E.hour = S.night <= 0 ? 1 : S.night < 1 ? 3 : 2; const who = scenes.at(cur); if (now - age0 > (who.often || 9500)) write(now); if (mix < 1) mix = Math.min(1, mix + step / 1.5);
      const f = S.focus >= 0 && S.focusK > 0.02 ? S.doors[S.focus] : null; if (f && E.near !== f.id) { E.near = f.id; E.jolt = Math.max(E.jolt, 0.5); } if (!f) E.near = ''; if (tick) jolt = E.jolt;
      /* the light comes from above, and leans a little towards the hand */
      if (all) { const p = S.ptr; lean[0] = Math.abs(p.x - p.sx) < 0.05 ? p.x : p.sx; lean[1] = Math.abs(p.y - p.sy) < 0.05 ? p.y : p.sy; page = S.scroll; const lx = -0.62 + (lean[0] / S.w - 0.5) * 0.5, ly = -0.5 + (lean[1] / S.h - 0.5) * 0.4, l = Math.hypot(lx, ly, 0.6); E.sun[0] = lx / l; E.sun[1] = ly / l; E.sun[2] = 0.6 / l; }
      /* how far the grid has been let go of, and so how finely the places have to be drawn; the one that comes takes the place of the other while the squares are at their largest */
      const turn = mix < 1 && old !== null, co = Math.max(turn ? letGo(mix) : 0, 5.2 * (1 - U.smooth(0.28, 0.97, E.wake))), mx = turn ? U.smooth(0.38, 0.65, mix) : 1, p = places[front], q = places[1 - front]; E.low = co > 3.98 ? 2 : co > 1.98 ? 1 : 0; let fresh = false;
      if (all) { if (mx < 1) fresh = scene(old, q); if (mx > 0) fresh = scene(cur, p) || fresh; }
      /* the marks of the one room go with its words; those of the other come when the squares are small again */
      M.begin(); const going = turn && mix < 0.35, n = !turn ? 7 : going ? 6 - Math.floor(mix * 20) : Math.floor((mix - 0.64) * 20), w = going ? scenes.at(old) : who;
      if (n > 0 && w.marks) { w.marks(M); if (n < 7) M.thin(n); } E.after(M); if (!still) { hand(now, tick); if (S.ptr.at > now - 100) moved = now; } rects(now);
      if (memory.draw({ a: mx < 1 ? q : p, b: p, mx: mx < 1 ? mx : 0, co, top: co > 0 || turn ? 6 : who.top || 6, low: E.low, n: S.night, jolt: jolt + (turn ? Math.sin(Math.PI * mix) * 0.2 : 0), age: still ? [3.4, 99] : [Math.max(0, (now - age0) / 1000), Math.min(99, (now - age1) / 1000)], sweep: SWEEP / 1000, glow: scenes.at(name()).often ? 1.7 : 0.5, held: tick, fresh, marks: M.end() }) && phi) phi.mirror(cv);
    },
    /* the held picture once more, and that is copied: nothing is drawn for a world that leaves */
    still(x, w) { x.imageSmoothingEnabled = false; memory.lay(); const k = E.fine * w / S.w; x.drawImage(cv, 0, 0, E.fw * k, E.fh * k); },
    fore(x, w) { if (phi) phi.copy(x, w / S.w, performance.now(), V.calm ? 0 : performance.now() / 1000); },
    destroy() { if (LIVE === E) LIVE = null; scenes.end(); if (stood) { removeEventListener('pointermove', feel); mend(); point.remove(); delete root.dataset.bits; delete document.getElementById('aph-ring').dataset.bits; delete document.getElementById('aph-seal').dataset.bits; } if (phi) phi.end(); G.end(); cv.width = cv.height = 1; },
  };
}
/* without WebGL 2 there is paper, and the φ in ink */
const plain = () => ({ frame() {}, resize() {}, destroy() {}, still() {} });

/* A section one comes to is written in line by line, every fourth of them first, as a picture was that came down a slow wire. (Its box has no height of its own: a
   mask would hide it, but lines can be cut out of it wherever they are on the page) */
const LACE = '@keyframes bf-lace{0%{opacity:0}' + [[20, '0'], [46, '02'], [72, '012']].map(([t, on]) => { const l = [[48, 900]]; for (let i = 47; i >= 0; i--) if (on.includes(i % 4)) l.unshift([i, i + 1]); return t + '%{opacity:1;clip-path:polygon(' + l.map(([a, b]) => { const y = [a, b].map((v) => (v * 100 / 48).toFixed(3) + 'vh'); return `-9vw ${y[0]},109vw ${y[0]},109vw ${y[1]},-9vw ${y[1]}`; }).join() + ')}'; }).join('') + '100%{opacity:1}}';

V.define('buffer', { marks: ['bits'],
  css: CSS + LACE, icons: ICONS, sound: SOUND, nightMs: 2600, turn: 0.07, takes: ['chamber', 'leaf', 'figure', 'cover', 'viewer'], brush: pen.brush, stipple: pen.stipple,
  senses: SENSES, handIcon: SENSES.hand, door: threshold, veil: { ms: 3000, make: overwrite },
  /* the φ of the shell is not seen while there is one of metal */
  seal: { boil: () => !(LIVE && LIVE.phi) },
  world, ready: () => sheets,
});
