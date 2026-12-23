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
  const LIVE = [];   /* the plates now on the page, to know which lies over which */
  V.plate = function (cv, o, spec) {
    let gl = null, L = {}, tex = null, tex2 = null, extra = [], img = null, iw = 1, ih = 1, lost = false, dead = false, raf = 0, cancel = null, k = 0, cur = {}, waiting = [], ptr = [-1e4, -1e4], last = 0, eye = [0.5, 0.5];
    const held = U.held(spec.fps || 12), T0 = Math.random() * 40;
    const get = () => cv.getContext('webgl2', { alpha: true, premultipliedAlpha: false, antialias: false, preserveDrawingBuffer: true });
    function build() {
      gl = get(); if (!gl) return false;
      const sh = (t, s) => { const q = gl.createShader(t); gl.shaderSource(q, s); gl.compileShader(q); if (!gl.getShaderParameter(q, gl.COMPILE_STATUS) && !gl.isContextLost()) console.error('plate: ' + gl.getShaderInfoLog(q)); return q; };
      const pr = gl.createProgram(); gl.attachShader(pr, sh(gl.VERTEX_SHADER, VS));
      gl.attachShader(pr, sh(gl.FRAGMENT_SHADER, HEAD + (spec.head || '') + spec.glsl + '\nvoid main(){vec2 p=vec2(gl_FragCoord.x,R.y-gl_FragCoord.y);vec4 c=plate(p);' + (spec.over ? '' : 'if(OV>.5)c.a*=cut(p);') + 'O=vec4(c.rgb,clamp(c.a,0.,1.));}'));
      gl.linkProgram(pr); gl.useProgram(pr);
      const b = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, b); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
      const lp = gl.getAttribLocation(pr, 'p'); gl.enableVertexAttribArray(lp); gl.vertexAttribPointer(lp, 2, gl.FLOAT, false, 0, 0);
      L = new Proxy({}, { get(t, n) { if (!(n in t)) t[n] = gl.getUniformLocation(pr, n); return t[n]; } });
      const mk = (u) => { const t = gl.createTexture(); gl.activeTexture(gl.TEXTURE0 + u); gl.bindTexture(gl.TEXTURE_2D, t); [[gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]].forEach(([a, v]) => gl.texParameteri(gl.TEXTURE_2D, a, v)); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, 1, 1, 0, gl.RGBA, gl.UNSIGNED_BYTE, new Uint8Array([0, 0, 0, 255])); return t; };
      tex = mk(0); tex2 = mk(1); extra = [mk(2), mk(3)];
      gl.uniform1i(L.I, 0); gl.uniform1i(L.I2, 1); gl.uniform1i(L.X1, 2); gl.uniform1i(L.X2, 3);
      (spec.textures || []).forEach((src, i) => { const put = (im) => { if (lost || dead) return; gl.activeTexture(gl.TEXTURE2 + i); gl.bindTexture(gl.TEXTURE_2D, extra[i]); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.REPEAT); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.REPEAT); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, im); }; const s = typeof src === 'function' ? src() : src; if (typeof s === 'string') U.image(s).then(put); else if (s) put(s); });
      if (img) upload(img);
      return true;
    }
    function upload(im) {
      img = im; iw = im.naturalWidth || im.width; ih = im.naturalHeight || im.height;
      eye = V.focus(im); if (!gl || lost) return;
      gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, false);
      gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, tex); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, im);
      const W = 192, H = Math.max(8, Math.round(192 * ih / iw)), g = U.canvas(W, H), x = U.ctx(g); x.fillStyle = '#000'; x.fillRect(0, 0, W, H);
      if (A.canFilter(x)) { x.filter = 'blur(9px)'; x.drawImage(im, W / 4, H / 4, W / 2, H / 2); x.filter = 'none'; } else { x.drawImage(im, W / 4, H / 4, W / 2, H / 2); A.blur2d(x, 9); }
      gl.activeTexture(gl.TEXTURE1); gl.bindTexture(gl.TEXTURE_2D, tex2); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, g);
    }
    cv.addEventListener('webglcontextlost', (e) => { e.preventDefault(); lost = true; });
    cv.addEventListener('webglcontextrestored', () => { if (dead) return; lost = false; build(); });
    if (!build()) return V.base.Simulacrum(cv, o);
    cv.style.imageRendering = 'auto';
    const move = (e) => { const r = cv.getBoundingClientRect(); ptr = [e.clientX - r.left, e.clientY - r.top]; };
    addEventListener('pointermove', move, { passive: true });
    const legible = () => { const v = cur.legible !== undefined ? cur.legible : o.legible; return v === true ? 1 : +v || 0; };
    const opt = (n, d) => (cur[n] !== undefined ? cur[n] : o[n] !== undefined ? o[n] : d);
    let colours = null, seen = '';
    function palette() { const key = (document.documentElement.dataset.theme || '') + V.id + V.S.dark; if (key !== seen || !colours) { seen = key; colours = {}; [['BG', '--bg'], ['INK', '--ink'], ['SOFT', '--ink-soft'], ['FOG', '--fog'], ['ACC', '--accent']].forEach(([n, c]) => { colours[n] = A.cssColor(c, cv.isConnected ? cv : undefined); }); } return colours; }
    function draw(now) {
      if (lost || dead) return false;
      const r = cv.getBoundingClientRect(); if (!r.width) return true;
      const d = Math.min(spec.dpr || 2, window.devicePixelRatio || 1) * (spec.scale || 1) * V.S.ease, w = Math.max(1, Math.round(r.width * d)), h = Math.max(1, Math.round(r.height * d));
      if (cv.width !== w || cv.height !== h) { cv.width = w; cv.height = h; }
      gl.viewport(0, 0, w, h); const c = palette();
      gl.uniform2f(L.R, w, h); gl.uniform2f(L.IA, iw, ih); gl.uniform2f(L.P, ptr[0] * d, ptr[1] * d); gl.uniform2f(L.EY, eye[0], eye[1]); gl.uniform1f(L.D, d); gl.uniform1f(L.K, A.MJ(k)); gl.uniform1f(L.T, T0 + now / 1000);
      gl.uniform1f(L.G, opt('gain', 1)); gl.uniform1f(L.M, o.margin === undefined ? 0.08 : o.margin); gl.uniform1f(L.FIT, o.fit === 'cover' ? 1 : 0); gl.uniform1f(L.LG, legible()); gl.uniform1f(L.GR, o.ground === false ? 0 : 1);
      gl.uniform1f(L.CE, opt('ceiling', 0.8)); gl.uniform1f(L.ER, opt('erosion', 0.45)); gl.uniform1f(L.SC, opt('scatter', 0.5)); gl.uniform1f(L.AK, o.accent || 0); gl.uniform1f(L.OV, over()); gl.uniform1f(L.NIGHT, V.S.night);
      for (const n in c) gl.uniform3fv(L[n], c[n]);
      gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT); gl.drawArrays(gl.TRIANGLES, 0, 3);
      return true;
    }
    function loop(now) { raf = requestAnimationFrame(loop); if (!held(now)) return; if (draw(now) && waiting.length) { const w = waiting; waiting = []; w.forEach((f) => f()); } }
    function load(src, cb) {
      if (src && src.src) { cur = src; src = src.src; } else cur = {};
      if (typeof src !== 'string') { upload(src); if (cb) cb(); return; }
      const im = new Image(); if (/^https?:/.test(src) && src.indexOf(location.origin) !== 0) im.crossOrigin = 'anonymous';
      im.onload = () => { upload(im); if (cb) cb(); }; im.src = src;
    }
    function to(target, dur, done) { if (cancel) cancel(); const k0 = k; cancel = A.tween(dur, (e) => { k = A.lerp(k0, target, e); }, done); }
    const cue = (n) => { if (o.sound !== false && A.Sound) try { A.Sound.event(n); } catch (_) { /* silent */ } };
    const me = { cv, get on() { return raf && k > 0.01; } };
    LIVE.push(me);
    const over = () => (cv.classList.contains('layer') && LIVE.some((q) => q !== me && q.on && q.cv.parentNode === cv.parentNode && (q.cv.compareDocumentPosition(cv) & 4)) ? 1 : 0);
    const api = {
      show(src, done) { cue('coalesce'); if (src) load(src, () => to(1, spec.inMs || 2200, done)); else to(1, spec.inMs || 2200, done); },
      hide(done) { cue('dissolve'); to(0, spec.outMs || 1500, done); },
      set(src, done) { to(0, spec.outMs || 1300, () => load(src, () => to(1, spec.inMs || 2200, done))); },
      stop() { cancelAnimationFrame(raf); raf = 0; if (cancel) cancel(); cancel = null; },
      start() { if (!raf && !dead) raf = requestAnimationFrame(loop); },
      drawn(cb) { waiting.push(cb); },
      destroy() { api.stop(); dead = true; if (LIVE.includes(me)) LIVE.splice(LIVE.indexOf(me), 1); removeEventListener('pointermove', move); const x = gl && gl.getExtension('WEBGL_lose_context'); if (x && !gl.isContextLost()) x.loseContext(); },
    };
    api.start(); if (o.source) api.show(o.source);
    return api;
  };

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
    const n = 26, x = U.ctx(U.canvas(n, n)); let d; try { x.drawImage(im, 0, 0, n, n); d = x.getImageData(0, 0, n, n).data; } catch (_) { return [0.5, 0.5]; }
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
    const kind = kindOf(cv), ms = (V.T.pictureMs && V.T.pictureMs[kind]) || (kind === 'chamber' ? [3000, 1700] : [2300, 1400]), dur = (i) => (V.hold ? 60 : ms[i]);
    let k = 0, cancel = null, cur = {}, waiting = [], running = true, dead = false;
    const opt = (n, d) => (cur[n] !== undefined ? cur[n] : o[n] !== undefined ? o[n] : d);
    let away = 0, clipper, sec; const born = V.id;
    const p = { id: ++count, key: 1, kind, clip: null, gone: false, canvas: cv, img: null, version: 0, k: 0, going: 0, box: { x: 0, y: 0, w: 1, h: 1 }, frame: { x: 0, y: 0, w: 1, h: 1 }, over: false, gain: 1, erosion: 0.45, scatter: 0.5, ceiling: 0.8, accent: 0, legible: 0, at: 0 };
    const list = () => { const on = running && !dead && !!p.img && (k > 0 || p.going > 0); p.gone = !on; if (on && !V.pictures.includes(p)) V.pictures.push(p); };
    let eyeOf = null, eye = [0.5, 0.5]; Object.defineProperty(p, 'focus', { get() { if (p.img && eyeOf !== p.img) { eyeOf = p.img; eye = V.focus(p.img); } return eye; } });
    p.step = (dt) => {
      if (V.id !== born) { p.gone = true; p.k = 0; return; }
      if (sec === undefined) sec = V.S.route;
      away = clamp01(away + (V.S.route !== sec || (V.chooser && V.chooser.on) ? dt : -dt) / 0.9);   /* it goes with its section, and while another world is being chosen */
      if (clipper === undefined) { clipper = null; for (let e = cv.parentElement; e && e !== V.shell.host; e = e.parentElement) if (/auto|scroll|hidden|clip/.test(getComputedStyle(e).overflowY)) { clipper = e; break; } }
      const r = cv.getBoundingClientRect(), im = p.img, iw = im.naturalWidth || im.width, ih = im.naturalHeight || im.height, m = 1 - (o.margin === undefined ? 0.08 : o.margin), bw = r.width * m, bh = r.height * m, s = o.fit === 'cover' ? Math.max(bw / iw, bh / ih) : Math.min(bw / iw, bh / ih), f = p.frame, b = p.box;
      f.x = r.left; f.y = r.top + V.S.oy; f.w = r.width; f.h = r.height; b.w = iw * s; b.h = ih * s; b.x = f.x + (f.w - b.w) / 2; b.y = f.y + (f.h - b.h) / 2;
      const c = clipper && clipper.getBoundingClientRect(); p.clip = c && (c.left > f.x + 1 || c.right < f.x + f.w - 1 || c.top + V.S.oy > f.y + 1 || c.bottom + V.S.oy < f.y + f.h - 1) ? { x: c.left, y: c.top + V.S.oy, w: c.width, h: c.height } : null;
      p.k = p.gone ? 0 : A.MJ(k) * (1 - A.MJ(away)); if (away > 0 && V.S.route !== sec) p.going = -1; const l = opt('legible', 0); p.legible = l === true ? 1 : +l || 0;
      p.gain = opt('gain', 1); p.erosion = opt('erosion', 0.45); p.scatter = opt('scatter', 0.5); p.ceiling = opt('ceiling', 0.8); p.accent = opt('accent', 0);
      const i = V.pictures.indexOf(p); p.over = kind === 'chamber' && V.pictures.some((q, j) => j < i && q.kind === 'chamber');
    };
    p.drawn = () => { if (waiting.length) { const w = waiting; waiting = []; w.forEach((f) => f()); } };
    const put = (im, name) => { p.img = im; p.version++; p.at = performance.now(); if (name) { let h = 7; for (let i = 0; i < name.length; i += Math.max(1, Math.floor(name.length / 400))) h = (h * 31 + name.charCodeAt(i)) >>> 0; p.key = h % 100003; } };
    function load(src, cb) {
      if (src && src.src) { cur = src; src = src.src; } else cur = {};
      if (typeof src !== 'string') { put(src, p.version ? '' : (V.S.chamber || kind) + V.pictures.length); if (cb) cb(); return; }
      const im = new Image(); if (/^https?:/.test(src) && src.indexOf(location.origin) !== 0) im.crossOrigin = 'anonymous';
      im.onload = () => { put(im, src); if (cb) cb(); }; im.src = src;
    }
    function to(target, dur, done) { if (cancel) cancel(); const k0 = k; if (k0 === target) { p.going = 0; list(); if (done) done(); return; } p.going = target > k0 ? 1 : -1; list(); cancel = A.tween(dur, (e) => { k = A.lerp(k0, target, e); if (e >= 1) p.going = 0; list(); }, done); }
    const cue = (n) => { if (o.sound !== false && A.Sound) try { A.Sound.event(n); } catch (_) { /* silent */ } };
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
  V.gl = function (cv, o) {
    const gl = V.getContext0.call(cv, 'webgl2', Object.assign({ alpha: false, antialias: false, depth: false, stencil: false, preserveDrawingBuffer: false, powerPreference: 'high-performance' }, o || {}));
    /* without it a world is its type, its marks and its doors on a plain ground: the root says so, for the world's css */
    document.documentElement.classList.toggle('v-flat', !gl); if (!gl) return null;
    let gone = false;
    cv.addEventListener('webglcontextlost', (e) => { e.preventDefault(); });
    cv.addEventListener('webglcontextrestored', () => { if (!gone) V.restart(); });
    const kept = new Map();   /* the pictures as textures: { tex, version } by the picture's id */
    const G = {
      gl,
      /* a picture of V.pictures as a texture, at `unit`; those no longer there are given back */
      picture(p, unit) {
        let q = kept.get(p.id); gl.activeTexture(gl.TEXTURE0 + unit);
        if (!q) { for (const [id, w] of kept) if (!V.pictures.some((o) => o.id === id)) { gl.deleteTexture(w.tex); kept.delete(id); } q = { tex: gl.createTexture(), version: -1 }; kept.set(p.id, q); }
        gl.bindTexture(gl.TEXTURE_2D, q.tex);
        if (q.version !== p.version) {
          q.version = p.version; gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, false); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, p.img); gl.generateMipmap(gl.TEXTURE_2D);
          [[gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]].forEach(([a, v]) => gl.texParameteri(gl.TEXTURE_2D, a, v));
        }
        return q.tex;
      },
      prog(vs, fs, attribs) {
        const sh = (t, s) => { const q = gl.createShader(t); gl.shaderSource(q, s); gl.compileShader(q); if (!gl.getShaderParameter(q, gl.COMPILE_STATUS) && !gl.isContextLost()) { const log = gl.getShaderInfoLog(q); console.error(log + '\n' + s.split('\n').map((l, i) => (i + 1) + ' ' + l).filter((_, i) => log.includes(':' + (i + 1) + ':')).join('\n')); } return q; };
        const p = gl.createProgram(); gl.attachShader(p, sh(gl.VERTEX_SHADER, vs)); gl.attachShader(p, sh(gl.FRAGMENT_SHADER, fs));
        if (attribs) Object.entries(attribs).forEach(([n, i]) => gl.bindAttribLocation(p, i, n));
        gl.linkProgram(p); if (!gl.getProgramParameter(p, gl.LINK_STATUS) && !gl.isContextLost()) console.error(gl.getProgramInfoLog(p));
        const u = {}; const q = { p, use() { gl.useProgram(p); return q; }, u: new Proxy(u, { get(t, n) { if (!(n in t)) t[n] = gl.getUniformLocation(p, n); return t[n]; } }) };
        return q;
      },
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
        const st = gl.checkFramebufferStatus(gl.FRAMEBUFFER); if (st !== gl.FRAMEBUFFER_COMPLETE && !gl.isContextLost()) console.error('framebuffer ' + st);
        gl.bindFramebuffer(gl.FRAMEBUFFER, null); return f;
      },
      bind(u, unit, t) { gl.activeTexture(gl.TEXTURE0 + unit); gl.bindTexture(gl.TEXTURE_2D, t); gl.uniform1i(u, unit); },
      tri: null,
      full() { if (!G.tri) { G.tri = gl.createVertexArray(); gl.bindVertexArray(G.tri); const b = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, b); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW); gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0); } gl.bindVertexArray(G.tri); gl.drawArrays(gl.TRIANGLES, 0, 3); gl.bindVertexArray(null); },
      end() { gone = true; const x = gl.getExtension('WEBGL_lose_context'); if (x && !gl.isContextLost()) x.loseContext(); },
    };
    return G;
  };
  V.VS = '#version 300 es\nlayout(location=0) in vec2 p;out vec2 uv;void main(){uv=p*.5+.5;gl_Position=vec4(p,0.,1.);}';
})();
