/* the pen. The instrument is drawn with lines of an exact width and with nothing else, some two thousand short pieces of them. They
   are taken down with the words of a 2D canvas, stay on the graphics card, and are laid on the page turned, opened and coloured by a
   few numbers: a circle that turns is not painted again and sent again, it turns. A piece knows its own edges and how much of a
   pixel lies inside of them, so that a line is as sharp and as black as the browser's own. */
const PIECE = `#version 300 es
precision highp float;precision highp int;
/* A two places (or one and a radius) that move apart as the instrument opens; B what is added to them in pixels, however far it is open;
   M how a stretch is cut at its two ends (0 0: straight across), or the angles of a part of a circle, or the points of a star, or how a moon is lit;
   K half the width at both ends, how strong, and what it is: 0 a stretch, 1 a round thing, 2 a part of a circle, 3 a star, 4 the lit side of a moon; I its colour, if it has one of its own */
layout(location=0) in vec4 A;layout(location=1) in vec4 B;layout(location=2) in vec4 M;layout(location=3) in vec4 K;layout(location=4) in vec4 I;
uniform vec3 C,Z;uniform vec2 T;
out vec2 v;flat out vec4 n,h,ink;flat out int k;
vec2 rot(vec2 p){return vec2(T.x*p.x-T.y*p.y,T.y*p.x+T.x*p.y);}
vec2 to(vec2 a,vec2 b){return (C.xy+rot(a*C.z+b))*Z.z;}
void main(){
  float e=float(gl_VertexID&1),f=float(gl_VertexID>>1)*2.-1.,D=Z.z,r=(A.z*C.z+B.z)*D;vec2 a=to(A.xy,B.xy),p;k=int(K.w+.5);h=vec4(K.xy*D,r,K.z);ink=I;n=vec4(0.);
  if(k==0){vec2 b=to(A.zw,B.zw),t=b-a;float l=length(t);t=l>1e-5?t/l:vec2(1.,0.);vec2 s=vec2(-t.y,t.x),m=e<.5?M.xy:M.zw;
    p=(e<.5?a:b)+(m==vec2(0.)?s*f*(max(h.x,h.y)+1.)+t*(e*2.-1.):rot(m)*f*((e<.5?h.x:h.y)+1.));v=vec2(dot(p-a,t),dot(p-a,s));n=vec4(s,M.xy==vec2(0.)?1.:0.,M.zw==vec2(0.)?1.:0.);h.z=l;}
  else if(k==2){float g=e<.5?M.x:M.y;v=rot(vec2(cos(g),sin(g)))*(f>0.?(r+h.x+1.)/cos((M.y-M.x)*.5):max(0.,r-h.x-1.));p=a+v;}
  else{v=vec2(e*2.-1.,f)*(r+h.x+1.);p=a+v;n=M;}
  gl_Position=vec4(p.x*Z.x-1.,1.-p.y*Z.y,0.,1.);}`;
/* FA and FB are the colours of the lines by day and at night, small pictures of the stage or of one colour; NF the edge of the shadow that
   runs between them, FZ how the two are measured; MF the face of the moon */
const INKED = `#version 300 es
precision highp float;precision highp int;
in vec2 v;flat in vec4 n,h,ink;flat in int k;out vec4 O;
uniform vec4 NF,FZ,Q[4];uniform sampler2D FA,FB,MF;
/* how much of a pixel lies on this side of an edge that is d away; s is the way across the edge */
float side(float d,vec2 s){s=abs(s);float a=max(s.x,s.y),b=min(s.x,s.y),g=.5*(a+b),t=clamp(d,-g,g),u=g-abs(t),q=u<b?u*u/(2.*a*b):(u-.5*b)/a;return t>0.?1.-q:q;}
/* a line that is thinner than a pixel is the shadow of one as wide as a pixel, as browsers draw it */
float line(float d,float w,vec2 s){return w>.5?side(d+w,s)-side(d-w,s):2.*w*max(0.,1.-abs(d)HAIR);}
void main(){
  float c;vec3 o=ink.rgb;
  if(k==0){vec2 t=vec2(n.y,-n.x);c=line(v.y,mix(h.x,h.y,clamp(v.x/max(h.z,1e-4),0.,1.)),n.xy);if(n.z+n.w>0.)c*=max(0.,(n.z>.5?side(v.x,t):1.)+(n.w>.5?side(h.z-v.x,t):1.)-1.);}
  else if(k==3){float w=6.2831853/n.x,t=floor(atan(v.x,-v.y)/w+.5)*w;vec2 u=vec2(sin(t),-cos(t)),z=vec2(-u.y,u.x),q=vec2(dot(v,z),dot(v,u)-h.z),e=vec2(sin(w*.5),cos(w*.5))*n.y*h.z-vec2(0.,h.z),m=normalize(vec2(-e.y,e.x));
    c=max(0.,side(-dot(q,m),z*m.x+u*m.y)+side(q.x*m.x-q.y*m.y,u*m.y-z*m.x)-1.);}
  else{float l=length(v);vec2 s=l>1e-3?v/l:vec2(1.,0.);c=h.x>0.?line(l-h.z,h.x,s):side(h.z-l-.0417/max(h.z,.5),s);
    if(k==4){float q=sqrt(max(h.z*h.z-v.y*v.y,.25)),g=n.x*v.y/q,m=sqrt(1.+g*g);c*=side((v.x*n.y-n.x*q)/m,vec2(1.,g)/m);if(n.z>0.)o*=textureLod(MF,v/h.z*.5+.5,0.).rgb;}}
  vec2 p=vec2(gl_FragCoord.x,FZ.w-gl_FragCoord.y)*FZ.z;
#ifdef CLIP
  vec4 z=vec4(p-Q[0].xy,Q[0].zw-p)/FZ.z;c*=clamp(min(min(z.x,z.y),min(z.z,z.w))+.5,0.,1.);
  for(int i=1;i<4;i++)if(Q[i].w!=0.)c*=clamp((Q[i].z-distance(p,Q[i].xy))*Q[i].w/FZ.z+.5,0.,1.);
#endif
  if(ink.a<.5){vec2 u=p*FZ.xy;o=mix(textureLod(FA,u,0.).rgb,textureLod(FB,u,0.).rgb,NF.x==2.?clamp((NF.w-distance(p,NF.yz))/6.+.5,0.,1.):NF.x);}
  c*=h.w;O=vec4(o*c,c);}`;

/* what is drawn is taken down here. After on(X, Y) everything is measured from that place in pixels and stays as large as it is when the
   instrument opens; without it places and sizes grow together. A pen, a fill and a wipe each say what is to become of a path */
const SIZE = 17;
function Taker() {
  let F = new Float32Array(SIZE * 1024), W = new Uint32Array(F.buffer), n = 0, pt = new Float64Array(1024), m = 0, shut = false, stroke = true, half = 0.5, alpha = 1, ink = 0, ax = 0, ay = 0, fast = false, stay = false;
  const runs = []; let count = 0, wiped = false, clip = null, from = 0;
  const put = (k, a, b, c, d, e, f, g, h, i, j, l, o, w0, w1) => {
    if ((n + 1) * SIZE > F.length) { const was = F; F = new Float32Array(F.length * 2); F.set(was); W = new Uint32Array(F.buffer); }
    let q = n++ * SIZE; F[q++] = a; F[q++] = b; F[q++] = c; F[q++] = d; F[q++] = e; F[q++] = f; F[q++] = g; F[q++] = h; F[q++] = i; F[q++] = j; F[q++] = l; F[q++] = o; F[q++] = w0; F[q++] = w1; F[q++] = alpha; F[q++] = k; W[q] = ink;
  };
  const point = (X, Y) => { if (m * 4 + 4 > pt.length) { const was = pt; pt = new Float64Array(pt.length * 2); pt.set(was); } const q = m * 4; if (fast) { pt[q] = ax; pt[q + 1] = ay; pt[q + 2] = X; pt[q + 3] = Y; } else { pt[q] = X; pt[q + 1] = Y; pt[q + 2] = pt[q + 3] = 0; } m++; };
  const X1 = (i) => pt[i * 4] + pt[i * 4 + 2], Y1 = (i) => pt[i * 4 + 1] + pt[i * 4 + 3];
  /* a path as stretches that meet in a mitre; wide(i) is half the width at its points, where it changes */
  const stretches = (wide) => {
    let z = m; if (shut && z > 2 && Math.hypot(X1(0) - X1(z - 1), Y1(0) - Y1(z - 1)) < 1e-6) z--; const last = shut && z > 2 ? z : z - 1; let mx = 0, my = 0, sx = 0, sy = 0;
    const way = (i) => { const a = i % z, b = (i + 1) % z, dx = X1(b) - X1(a), dy = Y1(b) - Y1(a), l = Math.hypot(dx, dy) || 1; sx = -dy / l; sy = dx / l; };
    const meet = (ux, uy) => { const vx = ux + sx, vy = uy + sy, q = vx * vx + vy * vy; if (q < 0.04) mx = my = 0; else { mx = 2 * vx / q; my = 2 * vy / q; } };
    if (last === z) { way(z - 1); const ux = sx, uy = sy; way(0); meet(ux, uy); } else way(0);
    for (let i = 0; i < last; i++) {
      const a = i * 4, b = (i + 1) % z * 4, m0 = mx, m1 = my, ux = sx, uy = sy; if (i + 1 < last || last === z) { way(i + 1); meet(ux, uy); } else mx = my = 0;
      put(0, pt[a], pt[a + 1], pt[b], pt[b + 1], pt[a + 2], pt[a + 3], pt[b + 2], pt[b + 3], m0, m1, mx, my, wide ? wide(i) : half, wide ? wide((i + 1) % z) : half);
    }
  };
  const end = () => { if (m > 1) stretches(); m = 0; shut = false; };
  const round = (k, X, Y, r, w, a, b, c) => { if (fast) put(k, ax, ay, 0, 0, X, Y, r, 0, a, b, c, 0, w, 0); else put(k, X, Y, r, 0, 0, 0, 0, 0, a, b, c, 0, w, 0); };
  const x = {
    on(X, Y) { fast = true; ax = X; ay = Y; }, off() { fast = false; },
    /* a colour of its own, and how strong what follows is */
    ink(c) { end(); ink = c ? (c[0] | c[1] << 8 | c[2] << 16 | 255 << 24) >>> 0 : 0; }, strong(a) { end(); alpha = a; },
    moveTo(X, Y) { end(); point(X, Y); }, lineTo: point, closePath() { shut = true; end(); },
    arc(X, Y, r, a, b, back) {
      if (Math.abs(b - a) > TAU - 1e-4) { m = 0; if (!stroke || r < 14) round(1, X, Y, r, stroke ? half : 0, 0, 0, 0); else { const z = 4 * Math.ceil(Math.sqrt(r) * 0.6 + 2); for (let i = 0; i < z; i++) round(2, X, Y, r, half, i / z * TAU, (i + 1) / z * TAU, 0); } return; }
      x.ellipse(X, Y, r, r, 0, a, b, back);
    },
    ellipse(X, Y, u, v, g, a, b, back) { if (back ? b > a : b < a) b += (back ? -1 : 1) * TAU * Math.ceil(Math.abs(b - a) / TAU); const z = Math.max(2, Math.ceil(Math.abs(b - a) / (2 * Math.acos(1 - 0.03 / Math.max(u, v, 0.5))))), all = Math.abs(b - a) > TAU - 1e-4, co = Math.cos(g), si = Math.sin(g); if (all) end(); for (let i = 0; i <= z - (all ? 1 : 0); i++) { const t = a + (b - a) * i / z, p = u * Math.cos(t), q = v * Math.sin(t); point(X + p * co - q * si, Y + p * si + q * co); } if (all) { shut = true; end(); } },
    /* a bar from one place to another, w wide */
    bar(X, Y, X2, Y2, w) { end(); const s = stroke, h = half; stroke = true; half = w / 2; point(X, Y); point(X2, Y2); end(); stroke = s; half = h; },
    rect(X, Y, w, h) { if (stroke) { x.moveTo(X, Y); point(X + w, Y); point(X + w, Y + h); point(X, Y + h); shut = true; end(); } else if (w > h) x.bar(X, Y + h / 2, X + w, Y + h / 2, h); else x.bar(X + w / 2, Y, X + w / 2, Y + h, w); },
    /* a line whose width changes along the way: near is thick and far is thin */
    band(pts, w) { end(); if (pts.length < 2) return; pts.forEach((p) => point(p[0], p[1])); stretches((i) => w(i) / 2); m = 0; },
    /* a star of n points, q how deep it is cut; and the lit side of a moon, e degrees ahead of the sun */
    star(X, Y, r, n, q) { round(3, X, Y, r, 0, n, q, 0); }, moon(X, Y, r, e, face) { round(4, X, Y, r, 0, Math.cos(e * SKY.G), SKY.mod(e, 360) < 180 ? 1 : -1, face ? 1 : 0); },
    bezierCurveTo(a, b, c, d, X, Y) { const u = X1(m - 1), v = Y1(m - 1); for (let i = 1; i <= 14; i++) { const t = i / 14, s = 1 - t, k0 = s * s * s, k1 = 3 * s * s * t, k2 = 3 * s * t * t, k3 = t * t * t; point(k0 * u + k1 * a + k2 * c + k3 * X, k0 * v + k1 * b + k2 * d + k3 * Y); } },
  };
  const cut = () => { if (n > from) runs[count++] = { from, n: n - from, wiped, clip }; from = n; };
  const as = (s, w, a, wipe, draw) => { if (wipe !== wiped) { cut(); wiped = wipe; } stroke = s; half = w / 2; alpha = a; ink = 0; draw(x); end(); fast = stay; };
  return {
    /* one stroke of many pieces, one shape of many, and what is taken away again */
    pen: (w, a, draw) => as(true, w, a, false, draw), fill: (a, draw) => as(false, 0, a, false, draw), wipe: (draw) => as(false, 0, 1, true, draw),
    /* the same as on(), for all that follows until it is said again */
    at(X, Y) { stay = fast = X !== undefined; if (stay) { ax = X; ay = Y; } },
    /* what follows is seen only inside of [x0, y0, x1, y1], and in or out (1, -1) of up to three circles [x, y, r, in] */
    clip(box, ...rounds) { cut(); clip = box ? [box, ...rounds] : null; },
    start() { n = from = count = 0; wiped = fast = stay = false; clip = null; }, done() { cut(); return count; }, runs, part: (r) => F.subarray(r.from * SIZE, (r.from + r.n) * SIZE),
  };
}
/* the graphics card's side of it. Where a browser has no card to draw with it draws thin slanted lines a little lighter: so do we there */
function Pen(G) {
  const gl = G.gl, T = Taker(), say = gl.getExtension('WEBGL_debug_renderer_info'), soft = /swiftshader|llvmpipe|software|basic render/i.test(say ? gl.getParameter(say.UNMASKED_RENDERER_WEBGL) : '');
  const made = {}, prog = (clip) => made[clip] || (made[clip] = G.prog(PIECE, INKED.replace('HAIR', soft ? '/max(abs(s.x),abs(s.y))' : '').replace('300 es', '300 es' + (clip ? '\n#define CLIP' : '')))); prog(false); prog(true);
  const tex = () => { const t = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, t); [[gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]].forEach(([k, v]) => gl.texParameteri(gl.TEXTURE_2D, k, v)); return t; }, inks = [tex(), tex(), tex()], had = [], was = [];
  const run = () => { const vao = gl.createVertexArray(), buf = gl.createBuffer(); gl.bindVertexArray(vao); gl.bindBuffer(gl.ARRAY_BUFFER, buf); for (let i = 0; i < 5; i++) { gl.enableVertexAttribArray(i); gl.vertexAttribPointer(i, 4, i < 4 ? gl.FLOAT : gl.UNSIGNED_BYTE, i > 3, SIZE * 4, i * 16); gl.vertexAttribDivisor(i, 1); } gl.bindVertexArray(null); return { vao, buf, n: 0, wiped: false, clip: null }; };
  const four = new Float32Array(16);
  return {
    soft,
    /* a colour of the lines: [r, g, b], or a small picture { w, h, data, v } */
    dye(i, q) {
      if (had[i] === q && was[i] === q.v) return false; had[i] = q; was[i] = q.v; gl.activeTexture(gl.TEXTURE0 + i); gl.bindTexture(gl.TEXTURE_2D, inks[i]); gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, false);
      if (q.data) gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, q.w, q.h, 0, gl.RGBA, gl.UNSIGNED_BYTE, q.data); else gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, 1, 1, 0, gl.RGBA, gl.UNSIGNED_BYTE, new Uint8ClampedArray([...q, 255])); return true;
    },
    take(l, draw) { T.start(); draw(T); l.count = T.done(); for (let i = 0; i < l.count; i++) { const r = T.runs[i], q = l.runs[i] || (l.runs[i] = run()); gl.bindBuffer(gl.ARRAY_BUFFER, q.buf); gl.bufferData(gl.ARRAY_BUFFER, T.part(r), gl.DYNAMIC_DRAW); q.n = r.n; q.wiped = r.wiped; q.clip = r.clip; } },
    drop(l) { l.runs.forEach((r) => { gl.deleteVertexArray(r.vao); gl.deleteBuffer(r.buf); }); l.runs = []; l.count = 0; },
    /* everything in the list, one over the other, w by h pixels at D to one */
    lay(list, n, W, H, D, nf, fz, fbo) {
      gl.bindFramebuffer(gl.FRAMEBUFFER, fbo || null); gl.viewport(0, 0, W, H); gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT); gl.enable(gl.BLEND); for (let i = 0; i < 3; i++) { gl.activeTexture(gl.TEXTURE0 + i); gl.bindTexture(gl.TEXTURE_2D, inks[i]); }
      let p = null, wiped = null;
      for (let i = 0; i < n; i++) { const l = list[i]; let set = false; for (let j = 0; j < l.count; j++) { const r = l.runs[j], q = prog(!!r.clip);
        if (q !== p) { p = q.use(); set = false; gl.uniform1i(q.u.FA, 0); gl.uniform1i(q.u.FB, 1); gl.uniform1i(q.u.MF, 2); gl.uniform3f(q.u.Z, 2 / W, 2 / H, D); gl.uniform4f(q.u.NF, nf[0], nf[1], nf[2], nf[3]); gl.uniform4f(q.u.FZ, fz[0], fz[1], 1 / D, H); }
        if (!set) { set = true; gl.uniform3f(q.u.C, l.x, l.y, l.z); gl.uniform2f(q.u.T, Math.cos(l.g), Math.sin(l.g)); }
        if (r.clip) { four.fill(0); r.clip.forEach((c, k) => { for (let z = 0; z < 4; z++) four[k * 4 + z] = c[z]; }); gl.uniform4fv(q.u.Q, four); }
        if (r.wiped !== wiped) { wiped = r.wiped; gl.blendFunc(wiped ? gl.ZERO : gl.ONE, gl.ONE_MINUS_SRC_ALPHA); }
        gl.bindVertexArray(r.vao); gl.drawArraysInstanced(gl.TRIANGLE_STRIP, 0, 4, r.n); } }
      gl.bindVertexArray(null); gl.disable(gl.BLEND);
    },
  };
}
/* the same pieces with a 2D canvas, for a browser that has no WebGL */
function Quill(c) {
  const x = U.ctx(c), T = Taker(), had = [], was = [], f = U.canvas(1, 1), fx = U.ctx(f), one = U.canvas(1, 1), css = (w) => 'rgb(' + [w & 255, w >> 8 & 255, w >> 16 & 255].join(',') + ')';
  const pieces = (l, r, own) => {
    const F = r.f, W = r.w, co = Math.cos(l.g), si = Math.sin(l.g), to = (o, a, b) => { const u = F[o + a] * l.z + F[o + b], v = F[o + a + 1] * l.z + F[o + b + 1]; return [l.x + u * co - v * si, l.y + u * si + v * co]; }; let was = '', X = NaN, Y = NaN, fill = false; const end = () => { if (was) x[fill ? 'fill' : 'stroke'](); was = ''; };
    for (let i = 0; i < r.n; i++) {
      const o = i * SIZE, k = F[o + 15], w = k ? F[o + 12] * 2 : F[o + 12] + F[o + 13], ink = W[o + 16], a = to(o, 0, 4), key = k + '|' + w.toFixed(2) + '|' + F[o + 14] + '|' + ink; if (!r.wiped && !!ink !== own) continue;
      if (key !== was) { end(); was = key; fill = k > 2 || !w; x.beginPath(); x.globalAlpha = F[o + 14]; x.fillStyle = x.strokeStyle = css(ink); x.lineWidth = w; X = NaN; }
      const R = F[o + 2] * l.z + F[o + 6], m = F[o + 8], q = F[o + 9]; if (k === 0) { const b = to(o, 2, 6); if (a[0] !== X || a[1] !== Y) x.moveTo(a[0], a[1]); x.lineTo(b[0], b[1]); [X, Y] = b; }
      else if (k === 3) for (let j = 0; j <= m * 2; j++) { const g = UP + j * Math.PI / m, z = j % 2 ? R * q : R; x[j ? 'lineTo' : 'moveTo'](a[0] + Math.cos(g) * z, a[1] + Math.sin(g) * z); }
      /* half the rim, and back along the edge of the light, which is half an ellipse on one side or the other */
      else if (k === 4) { x.moveTo(a[0], a[1] - R); x.arc(a[0], a[1], R, UP, -UP, q < 0); x.ellipse(a[0], a[1], Math.abs(m) * R, R, 0, -UP, UP + (q > 0 === m > 0 ? 0 : TAU), q > 0 === m > 0); x.closePath(); }
      else { const g = k === 2 ? m + l.g : 0; if (k === 1 || !m) x.moveTo(a[0] + R * Math.cos(g), a[1] + R * Math.sin(g)); x.arc(a[0], a[1], R, g, k === 2 ? q + l.g : TAU); }
    } end(); x.globalAlpha = 1;
  };
  return {
    dye(i, q) { if (had[i] === q && was[i] === q.v) return false; had[i] = q; was[i] = q.v; return true; }, drop() {},
    take(l, draw) { T.start(); draw(T); l.count = T.done(); for (let i = 0; i < l.count; i++) { const r = T.runs[i], f = T.part(r).slice(); l.runs[i] = { f, w: new Uint32Array(f.buffer), n: r.n, wiped: r.wiped, clip: r.clip }; } },
    lay(list, n, W, H, D, nf) {
      const all = (own) => { x.setTransform(D, 0, 0, D, 0, 0); for (let i = 0; i < n; i++) for (let j = 0; j < list[i].count; j++) { const r = list[i].runs[j]; if (own && r.wiped) continue; x.save(); if (r.clip) r.clip.forEach((q, k) => { x.beginPath(); if (!k) x.rect(q[0], q[1], q[2] - q[0], q[3] - q[1]); else { if (q[3] < 0) x.rect(0, 0, W, H); x.arc(q[0], q[1], q[2], 0, TAU, q[3] < 0); } x.clip(); }); x.globalCompositeOperation = r.wiped ? 'destination-out' : 'source-over'; pieces(list[i], r, own); x.restore(); } };
      x.setTransform(1, 0, 0, 1, 0, 0); x.globalCompositeOperation = 'source-over'; x.clearRect(0, 0, W, H); all(false);
      f.width = Math.ceil(W / D / 6); f.height = Math.ceil(H / D / 6); const lay = (q) => { if (q.data) { one.width = q.w; one.height = q.h; U.ctx(one).putImageData(new ImageData(q.data, q.w, q.h), 0, 0); fx.drawImage(one, 0, 0, f.width, f.height); } else { fx.fillStyle = rgb(q); fx.fillRect(0, 0, f.width, f.height); } }; if (nf[0] !== 1) lay(had[0]); if (nf[0] === 1) lay(had[1]); else if (nf[0] === 2) { fx.save(); fx.beginPath(); fx.arc(nf[1] / 6, nf[2] / 6, nf[3] / 6, 0, TAU); fx.clip(); lay(had[1]); fx.restore(); }
      x.setTransform(1, 0, 0, 1, 0, 0); x.globalCompositeOperation = 'source-in'; x.drawImage(f, 0, 0, f.width * 6 * D, f.height * 6 * D); x.globalCompositeOperation = 'source-over'; all(true);
    },
  };
}
/* the canvas of the lines. A drawing is a list of layers: put() takes one down again only when its key (a value or a list of them) is another than
   last time (NaN: always) and lays it with its middle at X, Y, opened z times and turned by g. If nothing in the list has changed nothing is drawn.
   Layers that have never been drawn are taken down for four milliseconds in a frame and no longer: what is still missing then (`late`) comes with the next */
function Lines(box) {
  const c = document.createElement('canvas'); c.className = 'o-lines'; box.appendChild(c); const G = V.gl(c, { alpha: true }, () => {}), P = G ? Pen(G) : Quill(c), layers = {}, list = [], E = { c, G, w: 1, h: 1, D: 1, faced: false, late: false }, fz = [1, 1]; let till = 0, n = 0, len = 0, dirty = true, nf = [0, 0, 0, 0], fade = 1;
  E.resize = (w, h, D) => { E.w = w; E.h = h; E.D = D; const W = Math.round(w * D), H = Math.round(h * D); if (c.width !== W || c.height !== H) { c.width = W; c.height = H; } fz[0] = 1 / (6 * Math.ceil(w / 6)); fz[1] = 1 / (6 * Math.ceil(h / 6)); for (const k in layers) layers[k].key = NaN; dirty = true; };
  const same = (a, b) => { if (!Array.isArray(a) || !Array.isArray(b)) return a === b; if (a.length !== b.length) return false; for (let i = 0; i < a.length; i++) if (a[i] !== b[i]) return false; return true; };
  E.put = (name, key, draw, X = 0, Y = 0, z = 1, g = 0) => {
    const l = layers[name] || (layers[name] = { key: NaN, runs: [], count: 0, x: NaN, y: 0, z: 1, g: 0 }); if (!same(l.key, key)) { const t = l.count ? 0 : performance.now(); if (t && !till) till = t + 4; if (t > till) E.late = true; else { l.key = key; P.take(l, draw); dirty = true; } }
    if (l.x !== X || l.y !== Y || l.z !== z || l.g !== g) { l.x = X; l.y = Y; l.z = z; l.g = g; dirty = true; } if (list[n] !== l) { list[n] = l; dirty = true; } n++;
  };
  /* the colours of the lines by day and at night, and where the edge of the shadow is between them */
  E.colour = (day, night, q) => { if (P.dye(0, day)) dirty = true; if (P.dye(1, night)) dirty = true; for (let i = 0; i < 4; i++) if (nf[i] !== q[i]) { nf[i] = q[i]; dirty = true; } };
  E.face = (im) => { P.dye(2, im); E.faced = dirty = true; };
  E.fade = (a) => { if (a !== fade) { fade = a; c.style.opacity = a >= 1 ? '' : a.toFixed(4); } }; Object.defineProperty(E, 'faded', { get: () => fade });
  /* (not before the card has made the pen's programs: the page would wait for them behind everything else that the card has to do) */
  E.made = () => !G || V.hold || G.compiled();
  /* (`again`: the last drawing once more, for the picture that is kept of it; nothing has been put since) */
  E.show = (again) => { till = 0; if (!again && n !== len) { len = n; dirty = true; } n = 0; if ((!dirty && !again) || !E.made()) return; dirty = false; P.lay(list, len, c.width, c.height, E.D, nf, fz); };
  E.end = () => { if (G) G.end(); c.width = c.height = 1; };
  return E;
}
