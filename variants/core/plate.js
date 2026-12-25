/* the plates: how a world shows a picture. The same calls as Aphesis.Simulacrum (show, hide, set, stop, start, drawn,
   destroy, and the live options object), so the book's leaves, the archive's figures, the descent's chambers, the
   forum's viewer and the player's cover all go through here. A world gives the shader: a function

     vec4 plate(vec2 p)        p: the canvas pixel, from the top left; returns colour and alpha (not premultiplied)

   and reads the picture with
     float map(vec2 p)         how lit the picture is there, 0 outside it (the density map: white is full)
     float wide(vec2 p)        the same, blurred wide
     vec2  at(vec2 p)          the place inside the picture, 0..1
   with R the canvas in pixels, D the pixels in one CSS pixel, K how present the picture is (0..1, eased), T a clock
   held at the world's own frame rate, NIGHT the eye (0 open, 1 closed), LG 1 for a picture that must stay legible, EY the
   place inside it where the eye goes first (0..1), and the theme's colours BG INK SOFT FOG ACC.
   Two chambers of the descent lay one picture over another (the serpent on the woman, one hand beside the other). OV is 1
   for the picture that lies on top, and it is then cut out along its own shape, with a margin of a few pixels, so that the
   one beneath shows. A world that would rather do this itself says `over: true` and uses OV. */
(function () {
  'use strict';
  const V = window.APHV, U = V.u, A = V.A;
  const VS = '#version 300 es\nin vec2 p;void main(){gl_Position=vec4(p,0.,1.);}';
  const HEAD = `#version 300 es
precision highp float;
uniform vec2 R,IA,P,EY;uniform float D,K,T,G,M,FIT,LG,GR,NIGHT,CE,ER,SC,AK,OV;uniform vec3 BG,INK,SOFT,FOG,ACC;uniform sampler2D I,I2,X1,X2;
out vec4 O;
float h1(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
float n1(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h1(i),h1(i+vec2(1,0)),f.x),mix(h1(i+vec2(0,1)),h1(i+vec2(1,1)),f.x),f.y);}
float fb(vec2 p){float s=0.,a=.5;for(int i=0;i<5;i++){s+=a*n1(p);p=mat2(1.6,1.2,-1.2,1.6)*p;a*=.5;}return s;}
vec2 at(vec2 p){vec2 b=R*(1.-M);float s=FIT>.5?max(b.x/IA.x,b.y/IA.y):min(b.x/IA.x,b.y/IA.y);vec2 z=IA*s;return (p-(R-z)*.5)/z;}
float inside(vec2 u){vec2 e=min(u,1.-u);return step(0.,min(e.x,e.y));}
float map(vec2 p){vec2 u=at(p);return min(1.,texture(I,clamp(u,0.,1.)).r*G)*inside(u);}
float wide(vec2 p){vec2 u=(at(p)-.5)/2.+.5;return min(1.,texture(I2,clamp(u,0.,1.)).r*G);}
float feather(vec2 p,float w){vec2 u=at(p),e=min(u,1.-u);return smoothstep(0.,w,min(e.x,e.y));}
float cut(vec2 p){float m=map(p),r=5.*D;for(int i=0;i<8;i++){float a=float(i)*.7854;m=max(m,map(p+vec2(cos(a),sin(a))*r));}return smoothstep(.1,.26,m);}
float ign(vec2 c){return fract(52.9829189*fract(dot(c,vec2(.06711056,.00583715))));}
`;
  /* All the plates of a world are drawn in one context that nobody sees, which is made ready with the world, and copied each to its
     own canvas: a picture that appears has nothing to wait for. V.press is that of the world on show */
  V.press = null;
  V.pressing = function* (spec) {
    const src = U.canvas(8, 8), G = V.gl(src, { alpha: true, premultipliedAlpha: false }); if (!G) return null;
    const gl = G.gl, q = G.prog(VS, HEAD + (spec.head || '') + spec.glsl + '\nvoid main(){vec2 p=vec2(gl_FragCoord.x,R.y-gl_FragCoord.y);vec4 c=plate(p);' + (spec.over ? '' : 'if(OV>.5)c.a*=cut(p);') + 'O=vec4(c.rgb,clamp(c.a,0.,1.));}', { p: 0 });
    const blank = () => { const t = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, t); [[gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]].forEach(([a, v]) => gl.texParameteri(gl.TEXTURE_2D, a, v)); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, 1, 1, 0, gl.RGBA, gl.UNSIGNED_BYTE, new Uint8Array([0, 0, 0, 255])); return t; };
    const extra = [blank(), blank()]; yield G.compiled;
    for (const [i, f] of (spec.textures || []).entries()) { let im = typeof f === 'function' ? f() : f; if (typeof im === 'string') im = yield U.bitmap(im); gl.bindTexture(gl.TEXTURE_2D, extra[i]); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.REPEAT); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.REPEAT); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, im); yield; }
    q.use(); ['I', 'I2', 'X1', 'X2'].forEach((n, i) => gl.uniform1i(q.u[n], i)); gl.uniform2f(q.u.R, 1, 1); G.warm(q); yield;
    return { src, G, gl, L: q.u, extra, blank, end() { G.end(); } };
  };
  const LIVE = [];   /* the plates now on the page, to know which lies over which */
  V.plate = function (cv, o, spec) {
    let P = V.press; if (!P) return V.base.Simulacrum(cv, o);
    let { gl, L, src: sheet } = P, tex = P.blank(), tex2 = P.blank(), from = null; const x = U.ctx(cv), born = V.id; let iw = 1, ih = 1, dead = false, raf = 0, cancel = null, k = 0, cur = {}, waiting = [], ptr = [-1e5, -1e5], eye = [0.5, 0.5], box = null, asked = 0;
    const held = U.held(spec.fps || 12), T0 = Math.random() * 40;
    function upload(im) {
      iw = im.naturalWidth || im.width; ih = im.naturalHeight || im.height; eye = V.focus(im); if (dead || gl.isContextLost()) return;
      gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, false);
      gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, tex); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, im);
      const W = 192, H = Math.max(8, Math.round(192 * ih / iw)), g = U.canvas(W, H), x = U.ctx(g); x.fillStyle = '#000'; x.fillRect(0, 0, W, H);
      if (A.canFilter(x)) { x.filter = 'blur(9px)'; x.drawImage(im, W / 4, H / 4, W / 2, H / 2); x.filter = 'none'; } else { x.drawImage(im, W / 4, H / 4, W / 2, H / 2); A.blur2d(x, 9); }
      gl.bindTexture(gl.TEXTURE_2D, tex2); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, g);
    }
    cv.style.imageRendering = 'auto';
    const move = (e) => { ptr = [e.clientX, e.clientY]; };
    addEventListener('pointermove', move, { passive: true });
    const legible = () => { const v = cur.legible !== undefined ? cur.legible : o.legible; return v === true ? 1 : +v || 0; };
    const opt = (n, d) => (cur[n] !== undefined ? cur[n] : o[n] !== undefined ? o[n] : d);
    let colours = null, seen = '';
    function palette() { const key = (document.documentElement.dataset.theme || '') + V.id + V.S.dark; if (key !== seen || !colours) { seen = key; colours = {}; [['BG', '--bg'], ['INK', '--ink'], ['SOFT', '--ink-soft'], ['FOG', '--fog'], ['ACC', '--accent']].forEach(([n, c]) => { colours[n] = A.cssColor(c, cv.isConnected ? cv : undefined); }); } return colours; }
    /* its world has been made again (the browser had taken its context), and so is the plate */
    function renew() { P = V.press; ({ gl, L, src: sheet } = P); tex = P.blank(); tex2 = P.blank(); if (typeof from === 'string') U.bitmap(from).then((im) => { if (!dead) upload(im); }, () => {}); else if (from) upload(from); }
    function draw(now) {
      if (!dead && V.press && V.press !== P && V.id === born) renew(); if (dead || gl.isContextLost()) return false;
      const r = box || (box = cv.getBoundingClientRect()); if (!r.width) return true;
      const d = Math.min(spec.dpr || 2, window.devicePixelRatio || 1) * (spec.scale || 1) * V.S.ease, w = Math.max(1, Math.round(r.width * d)), h = Math.max(1, Math.round(r.height * d));
      if (cv.width !== w || cv.height !== h) { cv.width = w; cv.height = h; }
      if (sheet.width < w || sheet.height < h) { sheet.width = Math.max(sheet.width, w); sheet.height = Math.max(sheet.height, h); }
      gl.viewport(0, 0, w, h); const c = palette(); [tex, tex2, P.extra[0], P.extra[1]].forEach((t, i) => { gl.activeTexture(gl.TEXTURE0 + i); gl.bindTexture(gl.TEXTURE_2D, t); });
      gl.uniform2f(L.R, w, h); gl.uniform2f(L.IA, iw, ih); gl.uniform2f(L.P, (ptr[0] - r.left) * d, (ptr[1] - r.top) * d); gl.uniform2f(L.EY, eye[0], eye[1]); gl.uniform1f(L.D, d); gl.uniform1f(L.K, A.MJ(k)); gl.uniform1f(L.T, T0 + now / 1000);
      gl.uniform1f(L.G, opt('gain', 1)); gl.uniform1f(L.M, o.margin === undefined ? 0.08 : o.margin); gl.uniform1f(L.FIT, o.fit === 'cover' ? 1 : 0); gl.uniform1f(L.LG, legible()); gl.uniform1f(L.GR, o.ground === false ? 0 : 1);
      gl.uniform1f(L.CE, opt('ceiling', 0.8)); gl.uniform1f(L.ER, opt('erosion', 0.45)); gl.uniform1f(L.SC, opt('scatter', 0.5)); gl.uniform1f(L.AK, o.accent || 0); gl.uniform1f(L.OV, over()); gl.uniform1f(L.NIGHT, V.S.night);
      for (const n in c) gl.uniform3fv(L[n], c[n]);
      gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT); P.G.full();
      x.globalCompositeOperation = 'copy'; x.drawImage(sheet, 0, sheet.height - h, w, h, 0, 0, w, h);
      return true;
    }
    function loop(now) { raf = requestAnimationFrame(loop); if (!held(now)) return; if (draw(now) && waiting.length) { const w = waiting; waiting = []; w.forEach((f) => f()); } }
    function load(src, cb) {
      if (src && src.src) { cur = src; src = src.src; } else cur = {}; from = src;
      if (typeof src !== 'string') { asked++; upload(src); if (cb) cb(); return; }
      const n = ++asked; V.asking++; U.bitmap(src).then((im) => { V.asking--; if (n !== asked || dead) return; upload(im); if (cb) cb(); }, () => { V.asking--; });
    }
    function to(target, dur, done) { if (cancel) cancel(); const k0 = k; cancel = A.tween(dur, (e) => { k = A.lerp(k0, target, e); }, done); }
    const cue = (n) => { if (o.sound !== false && !V.fresh && A.Sound) try { A.Sound.event(n); } catch (_) { /* silent */ } };
    const me = { cv, get on() { return raf && k > 0.01; }, read() { if (raf) box = cv.getBoundingClientRect(); } };
    LIVE.push(me);
    const over = () => (cv.classList.contains('layer') && LIVE.some((q) => q !== me && q.on && q.cv.parentNode === cv.parentNode && (q.cv.compareDocumentPosition(cv) & 4)) ? 1 : 0);
    const api = {
      show(src, done) { cue('coalesce'); const go = () => to(1, V.fresh ? 60 : spec.inMs || 2200, done); if (src) load(src, go); else go(); },
      hide(done) { cue('dissolve'); to(0, spec.outMs || 1500, done); },
      set(src, done) { to(0, spec.outMs || 1300, () => load(src, () => to(1, spec.inMs || 2200, done))); },
      stop() { cancelAnimationFrame(raf); raf = 0; if (cancel) cancel(); cancel = null; },
      start() { if (!raf && !dead) raf = requestAnimationFrame(loop); },
      drawn(cb) { waiting.push(cb); },
      destroy() { api.stop(); dead = true; if (LIVE.includes(me)) LIVE.splice(LIVE.indexOf(me), 1); removeEventListener('pointermove', move); if (!gl.isContextLost()) [tex, tex2].forEach((t) => gl.deleteTexture(t)); },
    };
    api.start(); if (o.source) api.show(o.source);
    return api;
  };

  V.plates = LIVE;

  /* ---------- pictures a world draws itself ---------- */
  /* A theme names the kinds of picture it makes out of its own scene, `takes: ['chamber', 'leaf']`. For those the site's calls
     work as ever and their canvas stays empty; the picture is an entry in V.pictures for as long as it is there at all, and
     the world draws it, or lets it change the world, in its own frame. An entry:
       kind      'chamber' (the descent), 'leaf' (the book), 'figure' (the archive), 'cover' (music), 'viewer' (the forum)
       img       the image or canvas it comes from: the density map, white where the figure is. version goes up when it changes
       k, going  how present it is, 0..1, eased; 1 while it arrives, -1 while it leaves, 0 at rest. One that has ended is
                 there for one frame more with k 0. It leaves with its section too, if the section is left first
       key       a number that is always the same for the same picture (for a seed); id is this one appearance of it
       box       where the picture itself lies on the stage {x, y, w, h}, this very frame; frame is the whole of its canvas,
                 clip what a scroller leaves of it, or null
       over      true for the second of two that lie on one another
       focus     where in the picture the eye goes first, [across, down] in 0..1 (V.focus of it)
       gain erosion scatter ceiling accent legible     as the section moves them, on every frame
     S.chamber is the chamber's name and S.gesture how far its gesture has gone (0..1). G.picture(p) (see V.gl) is the picture
     as a texture with its smaller sizes made, sent again only when it has changed. */
  /* where a picture is looked at: its brightest mass, the nearer to where a face would be the better. [across, down], 0..1 of the picture */
  V.focus = function (im) {
    /* (a picture that lives on the graphics card is made small there, and only that is read back) */
    const n = 26, x = U.ctx(U.canvas(n, n), { willReadFrequently: !(im instanceof HTMLCanvasElement) }); let d; try { x.drawImage(im, 0, 0, n, n); d = x.getImageData(0, 0, n, n).data; } catch (_) { return [0.5, 0.5]; }
    let m = Float32Array.from({ length: n * n }, (_, i) => d[i * 4] / 255); const at = (i, j) => m[U.clamp(j, 0, n - 1) * n + U.clamp(i, 0, n - 1)], mean = (i, j, r) => { let s = 0; for (let v = -r; v <= r; v++) for (let u = -r; u <= r; u++) s += at(i + u, j + v); return s / ((2 * r + 1) * (2 * r + 1)); };
    m = m.map((_, i) => mean(i % n, Math.floor(i / n), 1)); let b = -1, B = [0.5, 0.5]; for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) { const u = (i + 0.5) / n, v = (j + 0.5) / n, q = mean(i, j, 1) * (1 - 1.1 * (u - 0.5) * (u - 0.5) - 2.6 * (v - 0.34) * (v - 0.34)); if (q > b) { b = q; B = [u, v]; } }
    return B;
  };
  const kindOf = (cv) => (cv.id === 'vcanvas' ? 'viewer' : cv.classList.contains('layer') ? 'chamber' : cv.classList.contains('plate-layer') ? 'leaf' : cv.classList.contains('sim-canvas') ? 'figure' : cv.closest && cv.closest('.m-cover') ? 'cover' : 'other');
  V.pictures = []; const clamp01 = (v) => U.clamp(v, 0, 1);
  /* a browser without WebGL2 has no scene to make them of: there they are the site's own */
  V.takes = (cv) => { const t = V.T && V.world && !document.documentElement.classList.contains('v-flat') && V.T.takes; return !!t && (typeof t === 'function' ? !!t(kindOf(cv), cv) : t.includes(kindOf(cv))); };
  let count = 0;
  V.taken = function (cv, o) {
    const kind = kindOf(cv), ms = (V.T.pictureMs && V.T.pictureMs[kind]) || (kind === 'chamber' ? [3000, 1700] : [2300, 1400]), dur = (i) => (V.hold || V.fresh ? 60 : ms[i]);   /* (one that belongs to a page that is still covered is there at once) */
    let k = 0, cancel = null, cur = {}, waiting = [], running = true, dead = false, asked = 0;
    const opt = (n, d) => (cur[n] !== undefined ? cur[n] : o[n] !== undefined ? o[n] : d);
    let away = 0, clipper, sec; const born = V.id;
    const p = { id: ++count, key: 1, kind, clip: null, gone: false, canvas: cv, img: null, version: 0, k: 0, going: 0, box: { x: 0, y: 0, w: 1, h: 1 }, frame: { x: 0, y: 0, w: 1, h: 1 }, over: false, gain: 1, erosion: 0.45, scatter: 0.5, ceiling: 0.8, accent: 0, legible: 0, at: 0 };
    const list = () => { const on = running && !dead && !!p.img && (k > 0 || p.going > 0); p.gone = !on; if (on && !V.pictures.includes(p)) V.pictures.push(p); };
    let eyeOf = null, eye = [0.5, 0.5]; Object.defineProperty(p, 'focus', { get() { if (p.img && eyeOf !== p.img) { eyeOf = p.img; eye = V.focus(p.img); } return eye; } });
    /* where it is on the page: measured with everything else, before anything is written (V.read) */
    let rects = null; p.read = () => {
      if (clipper === undefined) { clipper = null; for (let e = cv.parentElement; e && e !== V.shell.host; e = e.parentElement) if (/auto|scroll|hidden|clip/.test(getComputedStyle(e).overflowY)) { clipper = e; break; } }
      rects = { r: cv.getBoundingClientRect(), c: clipper && clipper.getBoundingClientRect() };
    };
    p.step = (dt) => {
      if (V.id !== born) { p.gone = true; p.k = 0; return; }
      if (sec === undefined) sec = V.S.route;
      away = clamp01(away + (V.S.route !== sec || (V.chooser && V.chooser.on) ? dt : -dt) / (V.going ? 0.28 : 0.9));   /* it goes with its section, and while another world is being chosen */
      if (!rects) p.read(); const r = rects.r, im = p.img, iw = im.naturalWidth || im.width, ih = im.naturalHeight || im.height, m = 1 - (o.margin === undefined ? 0.08 : o.margin), bw = r.width * m, bh = r.height * m, s = o.fit === 'cover' ? Math.max(bw / iw, bh / ih) : Math.min(bw / iw, bh / ih), f = p.frame, b = p.box;
      f.x = r.left; f.y = r.top + V.S.oy; f.w = r.width; f.h = r.height; b.w = iw * s; b.h = ih * s; b.x = f.x + (f.w - b.w) / 2; b.y = f.y + (f.h - b.h) / 2;
      const c = rects.c; p.clip = c && (c.left > f.x + 1 || c.right < f.x + f.w - 1 || c.top + V.S.oy > f.y + 1 || c.bottom + V.S.oy < f.y + f.h - 1) ? { x: c.left, y: c.top + V.S.oy, w: c.width, h: c.height } : null;
      p.k = p.gone ? 0 : A.MJ(k) * (1 - A.MJ(away)); if (away > 0 && V.S.route !== sec) p.going = -1; const l = opt('legible', 0); p.legible = l === true ? 1 : +l || 0;
      p.gain = opt('gain', 1); p.erosion = opt('erosion', 0.45); p.scatter = opt('scatter', 0.5); p.ceiling = opt('ceiling', 0.8); p.accent = opt('accent', 0);
      const i = V.pictures.indexOf(p); p.over = kind === 'chamber' && V.pictures.some((q, j) => j < i && q.kind === 'chamber');
    };
    p.drawn = () => { if (waiting.length) { const w = waiting; waiting = []; w.forEach((f) => f()); } };
    const put = (im, name) => { p.img = im; p.version++; p.at = performance.now(); if (name) { let h = 7; for (let i = 0; i < name.length; i += Math.max(1, Math.floor(name.length / 400))) h = (h * 31 + name.charCodeAt(i)) >>> 0; p.key = h % 100003; } };
    function load(src, cb) {
      if (src && src.src) { cur = src; src = src.src; } else cur = {};
      if (typeof src !== 'string') { asked++; put(src, p.version ? '' : (V.S.chamber || kind) + V.pictures.length); if (cb) cb(); return; }
      const n = ++asked; V.asking++; U.bitmap(src).then((im) => { V.asking--; if (n !== asked || dead) return; put(im, src); if (cb) cb(); }, () => { V.asking--; });
    }
    function to(target, dur, done) { if (cancel) cancel(); const k0 = k; if (k0 === target) { p.going = 0; list(); if (done) done(); return; } p.going = target > k0 ? 1 : -1; list(); cancel = A.tween(dur, (e) => { k = A.lerp(k0, target, e); if (e >= 1) p.going = 0; list(); }, done); }
    const cue = (n) => { if (o.sound !== false && !V.fresh && A.Sound) try { A.Sound.event(n); } catch (_) { /* silent */ } };
    const api = {
      show(src, done) { if (k < 1) cue('coalesce'); if (src) load(src, () => to(1, dur(0), done)); else to(1, dur(0), done); },
      hide(done) { cue('dissolve'); to(0, dur(1), done); },
      set(src, done) { to(0, dur(1), () => load(src, () => to(1, dur(0), done))); },
      stop() { running = false; if (cancel) cancel(); cancel = null; list(); },
      start() { if (dead) return; running = true; list(); },
      drawn(cb) { waiting.push(cb); },
      destroy() { api.stop(); dead = true; list(); },
    };
    if (o.source) api.show(o.source);
    return api;
  };

  /* ---------- a world's own canvases ---------- */
  V.contexts = new Set();   /* those that are alive */
  /* whether this browser draws with WebGL at all: known from what is drawn already (a world's own canvas, the fog), tried only when nothing is */
  let tried; Object.defineProperty(V, 'drawn', { get() { if (V.contexts.size || (V.shell && V.shell.gl)) return true; if (tried === undefined) { try { tried = !!V.getContext0.call(document.createElement('canvas'), 'webgl'); } catch (_) { tried = false; } } return tried; } });
  V.gl = function (cv, o, back) {
    const gl = V.getContext0.call(cv, 'webgl2', Object.assign({ alpha: false, antialias: false, depth: false, stencil: false, preserveDrawingBuffer: false, powerPreference: 'high-performance' }, o || {}));
    /* without it a world is its type, its marks and its doors on a plain ground: the root says so, for the world's css */
    document.documentElement.classList.toggle('v-flat', !gl); if (!gl) return null;
    let gone = false; const born = V.making || null, par = gl.getExtension('KHR_parallel_shader_compile'), asked = [], made = [], held = []; let fence = null;
    /* the graphics card may drop everything it holds, and give it back a moment later: then the world is made again. If it does not, the page
       stands on a plain ground, as where there is no WebGL: a world's own ink on nothing may be light on light */
    cv.addEventListener('webglcontextlost', (e) => {
      e.preventDefault(); if (!back) setTimeout(() => { if (gone || [...V.contexts].some((q) => !q.gl.isContextLost())) return; cv.style.visibility = 'hidden'; document.documentElement.classList.add('v-flat'); }, 1500);
    });
    cv.addEventListener('webglcontextrestored', () => { if (!gone) (back || (() => V.restart(born)))(); });
    /* what is wrong with a program, said only when it is wrong: asking a program that is still being made would stop the page until it is */
    const check = (p, l) => { if (gl.isContextLost() || gl.getProgramParameter(p, gl.LINK_STATUS)) return; for (const [q, s] of l) if (!gl.getShaderParameter(q, gl.COMPILE_STATUS)) { const log = gl.getShaderInfoLog(q) || ''; console.error(log + '\n' + s.split('\n').map((t, i) => (i + 1) + ' ' + t).filter((_, i) => log.includes(':' + (i + 1) + ':')).join('\n')); } console.error(gl.getProgramInfoLog(p)); };
    /* the next one of those that are held back, once fewer than two are being made */
    const next = () => { while (held.length && asked.reduce((n, [p]) => n + (gl.getProgramParameter(p, par.COMPLETION_STATUS_KHR) ? 0 : 1), 0) < 2) held[0](); };
    const kept = new Map();   /* the pictures as textures: { tex, version } by the picture's id */
    let scrap = null;
    const G = {
      gl,
      /* a picture of V.pictures as a texture, at `unit`; those no longer there are given back. They are grey: a world that reads
         nothing but .r says { mono: true }, and a quarter of it is sent and kept */
      picture(p, unit, o) {
        let q = kept.get(p.id); gl.activeTexture(gl.TEXTURE0 + unit);
        if (!q) { for (const [id, w] of kept) if (!V.pictures.some((o) => o.id === id)) { gl.deleteTexture(w.tex); kept.delete(id); } q = { tex: gl.createTexture(), version: -1, w: 0, h: 0 }; kept.set(p.id, q); }
        gl.bindTexture(gl.TEXTURE_2D, q.tex);
        if (q.version !== p.version) {
          const im = p.img, w = im.naturalWidth || im.width, h = im.naturalHeight || im.height, m = !!(o && o.mono), f = m ? gl.RED : gl.RGBA; q.version = p.version; gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, false);
          if (q.w === w && q.h === h) gl.texSubImage2D(gl.TEXTURE_2D, 0, 0, 0, f, gl.UNSIGNED_BYTE, im); else { gl.texImage2D(gl.TEXTURE_2D, 0, m ? gl.R8 : gl.RGBA, f, gl.UNSIGNED_BYTE, im); q.w = w; q.h = h; }
          gl.generateMipmap(gl.TEXTURE_2D);
          [[gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]].forEach(([a, v]) => gl.texParameteri(gl.TEXTURE_2D, a, v));
        }
        return q.tex;
      },
      /* a program is asked for and made on the side, all of them at once; `compiled` says when those asked for so far are there. A
         program that is used before that stops the page until it is: a world asks for all it needs, yields G.compiled, and then
         sets them up. Without the extension the browser cannot say, and they are waited for one a frame */
      prog(vs, fs, attribs) {
        const p = gl.createProgram(), u = {}; let begun = false;
        const begin = () => {
          if (begun) return; begun = true; const i = held.indexOf(begin); if (i >= 0) held.splice(i, 1);
          const l = [[gl.VERTEX_SHADER, vs], [gl.FRAGMENT_SHADER, fs]].map(([t, s]) => { const q = gl.createShader(t); gl.shaderSource(q, s); gl.compileShader(q); return [q, s]; }); l.forEach(([q]) => gl.attachShader(p, q));
          if (attribs) Object.entries(attribs).forEach(([n, i]) => gl.bindAttribLocation(p, i, n));
          gl.linkProgram(p); asked.push([p, l]);
        };
        /* they are made by the computer's own cores, as many at once as it has. What is only left for later (V.quiet) goes two at a time, or
           all that moves on the page would feel it */
        if (V.quiet && par) held.push(begin); else begin();
        const q = { get p() { begin(); return p; }, use() { begin(); gl.useProgram(p); return q; }, u: new Proxy(u, { get(t, n) { if (!(n in t)) { begin(); t[n] = gl.getUniformLocation(p, n); } return t[n]; } }), get there() { if (!begun) { if (V.quiet) next(); else begin(); } return !par || gl.isContextLost() || (begun && gl.getProgramParameter(p, par.COMPLETION_STATUS_KHR)); } };
        return q;
      },
      /* That a program is there the browser knows by itself. The first question about its inputs goes all the way to the card's own process and
         waits behind whatever stands in the queue: so it is asked here and not in the first drawing, after a fence says that the queue is
         empty, and for no longer than two milliseconds of a frame (while the page has nothing to show yet, V.rush, as long as it likes) */
      compiled() {
        if (gl.isContextLost()) { asked.length = made.length = held.length = 0; fence = null; return true; }
        if (par) for (let i = 0; i < asked.length;) { if (gl.getProgramParameter(asked[i][0], par.COMPLETION_STATUS_KHR)) made.push(asked.splice(i, 1)[0]); else i++; }
        if (V.quiet) next(); else while (held.length) held[0]();   /* (somebody who waits now has them all begun) */
        if (!asked.length && !made.length) return true; if (par && !made.length) return false;
        const wait = () => { fence = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0); gl.flush(); return false; };
        if (!fence) return wait(); if (gl.getSyncParameter(fence, gl.SYNC_STATUS) !== gl.SIGNALED) return false; gl.deleteSync(fence); fence = null;
        const till = performance.now() + (V.rush ? 40 : 2); do { const [p, l] = !par && asked.length ? asked.shift() : made.shift(); check(p, l); l.forEach(([q]) => gl.deleteShader(q)); gl.getUniformLocation(p, 'R'); } while ((made.length || !par && asked.length) && performance.now() < till);
        return !asked.length && !made.length && !held.length || (par && !made.length ? false : wait());
      },
      /* a program's first drawing is where a driver finishes it: done with one point of nothing, into a target like the one it will have.
         `va` is what it reads (none: the full triangle), `f` the target (none: a scrap of the same kind as the page's canvas. The
         canvas itself would be emptied by it, and show nothing but that point until all of it is drawn again) */
      warm(q, f, va) { if (!f && !scrap) { const was = gl.getParameter(gl.TEXTURE_BINDING_2D); scrap = G.fbo(G.tex(1, 1)); gl.bindTexture(gl.TEXTURE_2D, was); } gl.bindFramebuffer(gl.FRAMEBUFFER, f || scrap); gl.viewport(0, 0, 1, 1); q.use(); if (va) { gl.bindVertexArray(va); gl.drawArrays(gl.TRIANGLES, 0, 3); gl.bindVertexArray(null); } else G.full(); gl.bindFramebuffer(gl.FRAMEBUFFER, null); },
      tex(w, h, k) {
        k = k || {}; const t = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, t);
        const f = k.nearest ? gl.NEAREST : gl.LINEAR, m = k.repeat ? gl.REPEAT : gl.CLAMP_TO_EDGE;
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, k.mip ? gl.LINEAR_MIPMAP_LINEAR : f); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, f); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, m); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, m);
        if (k.src) { if (k.flip) gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, true); gl.texImage2D(gl.TEXTURE_2D, 0, k.internal || gl.RGBA, k.format || gl.RGBA, k.type || gl.UNSIGNED_BYTE, k.src); gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, false); if (k.mip) gl.generateMipmap(gl.TEXTURE_2D); }
        else gl.texImage2D(gl.TEXTURE_2D, 0, k.internal || gl.RGBA, w, h, 0, k.format || gl.RGBA, k.type || gl.UNSIGNED_BYTE, k.data || null);
        return t;
      },
      fbo(texs, depth) {
        const f = gl.createFramebuffer(); gl.bindFramebuffer(gl.FRAMEBUFFER, f); texs = [].concat(texs);
        texs.forEach((t, i) => gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0 + i, gl.TEXTURE_2D, t, 0));
        if (texs.length > 1) gl.drawBuffers(texs.map((_, i) => gl.COLOR_ATTACHMENT0 + i));
        if (depth) { const r = gl.createRenderbuffer(); gl.bindRenderbuffer(gl.RENDERBUFFER, r); gl.renderbufferStorage(gl.RENDERBUFFER, gl.DEPTH_COMPONENT24, depth[0], depth[1]); gl.framebufferRenderbuffer(gl.FRAMEBUFFER, gl.DEPTH_ATTACHMENT, gl.RENDERBUFFER, r); f.depth = r; }
        /* (whether it is complete is not asked: the answer would wait for all that is still to be done before it, and what is
           wrong with one the browser says by itself, in the console, the first time something is drawn into it) */
        gl.bindFramebuffer(gl.FRAMEBUFFER, null); return f;
      },
      bind(u, unit, t) { gl.activeTexture(gl.TEXTURE0 + unit); gl.bindTexture(gl.TEXTURE_2D, t); gl.uniform1i(u, unit); },
      tri: null,
      full() { if (!G.tri) { G.tri = gl.createVertexArray(); gl.bindVertexArray(G.tri); const b = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, b); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW); gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0); } gl.bindVertexArray(G.tri); gl.drawArrays(gl.TRIANGLES, 0, 3); gl.bindVertexArray(null); },
      end() { gone = true; V.contexts.delete(G); const x = gl.getExtension('WEBGL_lose_context'); if (x && !gl.isContextLost()) x.loseContext(); },
    };
    if (born) born.gls.push(G); V.contexts.add(G); return G;
  };
  /* ---------- from one world to the next, drawn by the graphics card ---------- */
  /* A world that has a `veil` instead of an `arrive` draws its own coming in front of itself, on every frame of the screen:

       veil: { ms, make(G) }      make: a function, or a generator, run while the world is made ready. It gives { start(a), draw(a), end() }

     start is told once what the last world looks like (it may be a generator too), draw is called for every frame, end when it is over.
     What is drawn stands in front of the new world, and where nothing is drawn one sees it; the colour is premultiplied.
     a = { k, t, n, old, still, box, w, h, dpr, W, H, holes, dark, S, from }: k from 0 to 1, evenly; t the milliseconds since it
     began; old the last world as a texture, its first row at the top of the page, and still the same as a canvas; box the φ; w, h the
     stage in its own pixels, W, H in the screen's; holes the φ's two counters, as outlines in the φ's own units.
     G.far(a, q) is a texture of how far each place is from those counters: in pixels of the stage, negative inside them, one
     texel for q pixels (asked for in start, not between a program's use() and its drawing: it uses one of its own). One context serves all the worlds, and what a world has made in it is kept for its next coming */
  const veil = V.veil = { cv: null, G: null, of: new Map(), far: new Map() };
  const FAR = '#version 300 es\nprecision highp float;uniform vec2 P[256],Z;uniform vec4 B;uniform int N,M;out vec4 O;void main(){vec2 p=(vec2(gl_FragCoord.x,gl_FragCoord.y)*Z-B.xy)/B.z-vec2(45.,90.);float d=1e9;bool in0=false;for(int i=0;i<N;i++){int j=i==0?M-1:i==M?N-1:i-1;vec2 a=P[i],b=P[j],e=b-a,w=p-a,q=w-e*clamp(dot(w,e)/dot(e,e),0.,1.);d=min(d,dot(q,q));bvec3 c=bvec3(p.y>=a.y,p.y<b.y,e.x*w.y>e.y*w.x);if(all(c)||all(not(c)))in0=!in0;}O=vec4((in0?-1.:1.)*sqrt(d)*B.z,0.,0.,1.);}';
  veil.open = function () {
    if (veil.G) return veil.G; const cv = veil.cv = U.canvas(1, 1); cv.id = 'aph-veil';   /* the shell takes whatever else is put on the page while a section is open for that section's own, and clears it away with it */
    cv.setAttribute('aria-hidden', 'true'); V.curtain.after(cv); const keep = V.making; V.making = null;
    const shut = () => { veil.of.clear(); veil.far.clear(); veil.G = null; cv.remove(); };
    try { veil.G = V.gl(cv, { alpha: true, premultipliedAlpha: true }, () => {}); } finally { V.making = keep; } if (!veil.G) { cv.remove(); return null; }
    cv.addEventListener('webglcontextlost', shut); const G = veil.G, gl = G.gl; let far = null;
    G.far = (a, q) => {
      const key = [a.w, a.h, a.box.x, a.box.y, a.box.s, q].join(), was = veil.far.get(q); if (was && was.key === key) return was.tex; if (was) gl.deleteTexture(was.tex);
      const w = Math.ceil(a.w / q), h = Math.ceil(a.h / q), fl = !!gl.getExtension('EXT_color_buffer_float') || !!gl.getExtension('EXT_color_buffer_half_float'); if (!fl) return null;
      const tex = G.tex(w, h, { internal: gl.R16F, format: gl.RED, type: gl.HALF_FLOAT }), f = G.fbo(tex); far = far || G.prog(V.VS, FAR); far.use(); const l = a.holes.map((p) => p.filter((_, i) => i % Math.ceil(p.length / 120) === 0)), pts = l.flat(2);
      gl.uniform2fv(far.u['P[0]'], pts); gl.uniform1i(far.u.N, pts.length / 2); gl.uniform1i(far.u.M, l[0].length); gl.uniform2f(far.u.Z, a.w / w, a.h / h); gl.uniform4f(far.u.B, a.box.x, a.box.y, a.box.s / 1090, 0);
      gl.bindFramebuffer(gl.FRAMEBUFFER, f); gl.viewport(0, 0, w, h); gl.disable(gl.BLEND); G.full(); gl.bindFramebuffer(gl.FRAMEBUFFER, null); gl.deleteFramebuffer(f); veil.far.set(q, { key, tex }); return tex;
    };
    return G;
  };
  const run = function* (f) { return f && typeof f.next === 'function' ? yield* f : f; };
  veil.make = function* (id, spec) { const G = veil.open(); if (!G || veil.of.has(id)) return; const m = yield* run(spec.make(G)); yield G.compiled; if (veil.G === G) veil.of.set(id, m); };
  /* the last world's picture is handed over and the first frame drawn: until then the curtain hangs */
  veil.start = function* (id, spec, a) {
    if (!veil.of.has(id)) yield* veil.make(id, spec); const m = veil.of.get(id), G = veil.G; if (!m || !G || G.gl.isContextLost()) return null;
    const gl = G.gl, cv = veil.cv; cv.width = a.W; cv.height = a.H; gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, false); a.old = G.tex(0, 0, { src: a.still }); yield; yield* run(m.start && m.start(a));
    const draw = (k, t) => { a.k = k; a.t = t; a.n++; gl.bindFramebuffer(gl.FRAMEBUFFER, null); gl.viewport(0, 0, a.W, a.H); gl.disable(gl.BLEND); gl.disable(gl.DEPTH_TEST); gl.disable(gl.SCISSOR_TEST); gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT); m.draw(a); };
    a.n = -1; draw(0, 0); cv.style.display = 'block';
    return { draw, end() { if (m.end) m.end(a); if (!gl.isContextLost()) gl.deleteTexture(a.old); cv.style.display = 'none'; cv.width = cv.height = 1; } };
  };
  V.VS = '#version 300 es\nlayout(location=0) in vec2 p;out vec2 uv;void main(){uv=p*.5+.5;gl_Position=vec4(p,0.,1.);}';
})();
