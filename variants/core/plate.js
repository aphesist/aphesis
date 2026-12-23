/* the plates: how a world shows a picture. The same calls as Aphesis.Simulacrum (show, hide, set, stop, start, drawn,
   destroy, and the live options object), so the book's leaves, the archive's figures, the descent's chambers, the
   forum's viewer and the player's cover all go through here. A world gives the shader: a function

     vec4 plate(vec2 p)        p: the canvas pixel, from the top left; returns colour and alpha (not premultiplied)

   and reads the picture with
     float map(vec2 p)         how lit the picture is there, 0 outside it (the density map: white is full)
     float wide(vec2 p)        the same, blurred wide
     vec2  at(vec2 p)          the place inside the picture, 0..1
   with R the canvas in pixels, D the pixels in one CSS pixel, K how present the picture is (0..1, eased), T a clock
   held at the world's own frame rate, NIGHT the eye (0 open, 1 closed), LG 1 for a picture that must stay legible, and the
   theme's colours BG INK SOFT FOG ACC. */
(function () {
  'use strict';
  const V = window.APHV, U = V.u, A = V.A;
  const VS = '#version 300 es\nin vec2 p;void main(){gl_Position=vec4(p,0.,1.);}';
  const HEAD = `#version 300 es
precision highp float;
uniform vec2 R,IA,P;uniform float D,K,T,G,M,FIT,LG,GR,NIGHT,CE,ER,SC,AK;uniform vec3 BG,INK,SOFT,FOG,ACC;uniform sampler2D I,I2,X1,X2;
out vec4 O;
float h1(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
float n1(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h1(i),h1(i+vec2(1,0)),f.x),mix(h1(i+vec2(0,1)),h1(i+vec2(1,1)),f.x),f.y);}
float fb(vec2 p){float s=0.,a=.5;for(int i=0;i<5;i++){s+=a*n1(p);p=mat2(1.6,1.2,-1.2,1.6)*p;a*=.5;}return s;}
vec2 at(vec2 p){vec2 b=R*(1.-M);float s=FIT>.5?max(b.x/IA.x,b.y/IA.y):min(b.x/IA.x,b.y/IA.y);vec2 z=IA*s;return (p-(R-z)*.5)/z;}
float inside(vec2 u){vec2 e=min(u,1.-u);return step(0.,min(e.x,e.y));}
float map(vec2 p){vec2 u=at(p);return min(1.,texture(I,clamp(u,0.,1.)).r*G)*inside(u);}
float wide(vec2 p){vec2 u=(at(p)-.5)/2.+.5;return min(1.,texture(I2,clamp(u,0.,1.)).r*G);}
float feather(vec2 p,float w){vec2 u=at(p),e=min(u,1.-u);return smoothstep(0.,w,min(e.x,e.y));}
float ign(vec2 c){return fract(52.9829189*fract(dot(c,vec2(.06711056,.00583715))));}
`;
  V.plate = function (cv, o, spec) {
    let gl = null, L = {}, tex = null, tex2 = null, extra = [], img = null, iw = 1, ih = 1, lost = false, dead = false, raf = 0, cancel = null, k = 0, cur = {}, waiting = [], ptr = [-1e4, -1e4], last = 0;
    const held = U.held(spec.fps || 12), T0 = Math.random() * 40;
    const get = () => cv.getContext('webgl2', { alpha: true, premultipliedAlpha: false, antialias: false, preserveDrawingBuffer: true });
    function build() {
      gl = get(); if (!gl) return false;
      const sh = (t, s) => { const q = gl.createShader(t); gl.shaderSource(q, s); gl.compileShader(q); if (!gl.getShaderParameter(q, gl.COMPILE_STATUS) && !gl.isContextLost()) console.error('plate: ' + gl.getShaderInfoLog(q)); return q; };
      const pr = gl.createProgram(); gl.attachShader(pr, sh(gl.VERTEX_SHADER, VS));
      gl.attachShader(pr, sh(gl.FRAGMENT_SHADER, HEAD + (spec.head || '') + spec.glsl + '\nvoid main(){vec2 p=vec2(gl_FragCoord.x,R.y-gl_FragCoord.y);vec4 c=plate(p);O=vec4(c.rgb,clamp(c.a,0.,1.));}'));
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
      if (!gl || lost) return;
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
      const d = Math.min(spec.dpr || 2, window.devicePixelRatio || 1) * (spec.scale || 1), w = Math.max(1, Math.round(r.width * d)), h = Math.max(1, Math.round(r.height * d));
      if (cv.width !== w || cv.height !== h) { cv.width = w; cv.height = h; }
      gl.viewport(0, 0, w, h); const c = palette();
      gl.uniform2f(L.R, w, h); gl.uniform2f(L.IA, iw, ih); gl.uniform2f(L.P, ptr[0] * d, ptr[1] * d); gl.uniform1f(L.D, d); gl.uniform1f(L.K, A.MJ(k)); gl.uniform1f(L.T, T0 + now / 1000);
      gl.uniform1f(L.G, opt('gain', 1)); gl.uniform1f(L.M, o.margin === undefined ? 0.08 : o.margin); gl.uniform1f(L.FIT, o.fit === 'cover' ? 1 : 0); gl.uniform1f(L.LG, legible()); gl.uniform1f(L.GR, o.ground === false ? 0 : 1);
      gl.uniform1f(L.CE, opt('ceiling', 0.8)); gl.uniform1f(L.ER, opt('erosion', 0.45)); gl.uniform1f(L.SC, opt('scatter', 0.5)); gl.uniform1f(L.AK, o.accent || 0); gl.uniform1f(L.NIGHT, V.S.night);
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
    const api = {
      show(src, done) { cue('coalesce'); if (src) load(src, () => to(1, spec.inMs || 2200, done)); else to(1, spec.inMs || 2200, done); },
      hide(done) { cue('dissolve'); to(0, spec.outMs || 1500, done); },
      set(src, done) { to(0, spec.outMs || 1300, () => load(src, () => to(1, spec.inMs || 2200, done))); },
      stop() { cancelAnimationFrame(raf); raf = 0; if (cancel) cancel(); cancel = null; },
      start() { if (!raf && !dead) raf = requestAnimationFrame(loop); },
      drawn(cb) { waiting.push(cb); },
      destroy() { api.stop(); dead = true; removeEventListener('pointermove', move); const x = gl && gl.getExtension('WEBGL_lose_context'); if (x && !gl.isContextLost()) x.loseContext(); },
    };
    api.start(); if (o.source) api.show(o.source);
    return api;
  };

  /* ---------- a world's own canvases ---------- */
  V.gl = function (cv, o) {
    const gl = V.getContext0.call(cv, 'webgl2', Object.assign({ alpha: false, antialias: false, depth: false, stencil: false, preserveDrawingBuffer: false, powerPreference: 'high-performance' }, o || {}));
    if (!gl) return null;
    let gone = false;
    cv.addEventListener('webglcontextlost', (e) => { e.preventDefault(); });
    cv.addEventListener('webglcontextrestored', () => { if (!gone) V.restart(); });
    const G = {
      gl,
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
