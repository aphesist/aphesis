/* how this world comes. What is worn is a page of memory, and a page is not changed but written over. From the row the φ
   stands in, upward and downward: what is about to go is selected (paper and ink exchanged, so that its picture shows in
   lemon on the ink); it is read out once more, in pixels that grow, slipping along its rows, its columns put in order;
   and its place is free. Some blocks come back stale, once, before the new page holds.
   No place turns dark and light again more than once while the front passes it, and the rows slip three times in a second. The new page is there from the
   first, nearly forgotten, and is remembered while the old one goes; so is the metal of the φ.
   All of it is one pass over the picture of the last page. What it needs to know of that is worked out once, when it is handed over: the page in cells of
   eight pixels, what is selected in it, its columns in order (in short runs and in long ones), and for every block of sixteen when its turn comes. */
let LIVE = null;
const SMALL = HEAD + `uniform sampler2D OLD;uniform vec2 C;layout(location=0) out vec4 O;
void main(){vec4 s=vec4(0.);for(int i=0;i<16;i++)s+=textureLod(OLD,(gl_FragCoord.xy-.5+(vec2(i&3,i>>2)+.5)*.25)*C,0.);O=s/16.;}`;
const OVER = HEAD + COLOURS + `
uniform sampler2D OLD,ONE,TWO,WHEN;uniform vec4 Z;uniform vec4 FRAME;uniform vec2 HAND;uniform float K;uniform int TURN;layout(location=0) out vec4 O;
/* Z the canvas' height, a cell of eight in its pixels, cells to a row, blocks to a row   ONE columns in short runs, and in alpha what is selected   TWO in long ones, a texel for a block
   WHEN the block's turn, whether and how long it comes back stale, when it is free   FRAME the edges of the selection, HAND its middle and how thick its line is (0: gone)   TURN how often the rows have slipped */
float pick(int a,int b){uint h=uint(a)*374761393u+uint(b)*668265263u;h=(h^(h>>13))*1274126177u;return float(h^(h>>16))/4294967296.;}
int slip(int j,float far){return int(floor((pick(j,TURN)-.5)*(pick(j>>1,TURN+70)>.7?far*3.:far)+.5));}
/* one bar of the frame: lemon, in an edge of the ink, so that it is seen on anything */
void bar(inout vec3 o,vec2 p,vec2 a,vec2 s){vec2 q=p-a;float z=HAND.y;if(all(greaterThanEqual(q,vec2(-z)))&&all(lessThan(q,s+z)))o=all(greaterThanEqual(q,vec2(0.)))&&all(lessThan(q,s))?INV:UM;}
void main(){
  vec2 p=vec2(gl_FragCoord.x,Z.x-gl_FragCoord.y);ivec2 s=ivec2(p/Z.y),b=s>>1;vec4 w=texelFetch(WHEN,b,0),o=vec4(texelFetch(OLD,ivec2(p),0).rgb,1.);float t=(K-w.r)/.23;
  if(t>=-.30&&!(w.g<.14&&t>1.16&&t<1.16+.34*(w.g/.14))){
    if(t<0.)o.rgb=texelFetch(ONE,s,0).a>.5?INV:UM;
    else if(t<.42)o.rgb=texelFetch(ONE,ivec2((s.x-slip(b.y,7.)+4*int(Z.z))%int(Z.z),s.y),0).rgb;
    else if(t<w.b)o.rgb=texelFetch(TWO,ivec2((b.x-slip(b.y,11.)+4*int(Z.w))%int(Z.w),b.y),0).rgb;
    else o=vec4(0.);
  }
  /* the frame of the selection, on its way out */
  if(HAND.y>0.){
    vec3 f=vec3(-1.);float z=HAND.y;vec2 k=vec2(7.*z),h=vec2(3.*z),W=vec2(FRAME.z-FRAME.x,z),H=vec2(z,FRAME.w-FRAME.y);bar(f,p,FRAME.xy,W);bar(f,p,FRAME.xw,W);bar(f,p,FRAME.xy,H);bar(f,p,FRAME.zy,H);
    bar(f,p,FRAME.xy-h,k);bar(f,p,FRAME.zy-h,k);bar(f,p,FRAME.xw-h,k);bar(f,p,FRAME.zw-h,k);bar(f,p,vec2(HAND.x,FRAME.y)-h,k);bar(f,p,vec2(HAND.x,FRAME.w)-h,k);if(f.r>=0.)o=vec4(f,1.);
  }
  O=o;}`;
function* overwrite(G) {
  const gl = G.gl, small = G.prog(FULL, SMALL), over = G.prog(FULL, OVER), dot = G.tex(4, 4), near = { nearest: true }; let L = null, T = null, job = null;
  /* when the turn of each block of sixteen comes: the φ's counters first, then its rows, then the rows above and below. This depends on how large the page is and where the φ stands, and not on what
     was there: it is worked out while the last world still goes on, and again only if the page has been given another size by then */
  function* turns(w, h, box) {
    const of = [w, h, box.x, box.y, box.s].join(); if (T && T.of === of) return; const tw = Math.ceil(Math.ceil(w / 8) / 2), th = Math.ceil(Math.ceil(h / 8) / 2), when = new Float32Array(tw * th * 4), px = box.x + box.s / 2, py = box.y + box.s / 2, k = box.s / 1090, fy = Math.max(py, h - py), fx = Math.max(px, w - px), holes = V.phi.holes(); yield;
    const inside = (P, x, y) => { let on = false; for (let i = 0, j = P.length - 1; i < P.length; j = i++) if ((P[i][1] > y) !== (P[j][1] > y) && x < (P[j][0] - P[i][0]) * (y - P[i][1]) / (P[j][1] - P[i][1]) + P[i][0]) on = !on; return on; };
    for (let j = 0, i = 0; j < th; j++) { for (let q = 0; q < tw; q++, i += 4) {
      const X = q * 16 + 8, Y = j * 16 + 8, hole = Math.abs(X - px) < box.s && Math.abs(Y - py) < box.s && holes.some((p) => inside(p, (X - box.x) / k - 45, (Y - box.y) / k - 90));
      when[i] = hole ? 0.02 + 0.10 * Math.abs(Y - py) / fy : 0.05 + 0.47 * Math.pow(Math.abs(Y - py) / fy, 0.86) + 0.13 * Math.abs(X - px) / fx + 0.07 * pick(j, 11) + 0.05 * pick(q >> 1, j + 400); when[i + 1] = pick(q >> 1, (j >> 1) + 900); when[i + 2] = 1 - 0.3 * pick(q >> 1, j);
    } if (j % 8 === 7) yield; }
    if (T) gl.deleteTexture(T.tex); gl.activeTexture(gl.TEXTURE0); T = { of, tw, th, px, py, fx, fy, tex: G.tex(tw, th, { nearest: true, internal: gl.RGBA32F, type: gl.FLOAT, data: when }) };
  }
  /* what is written instead: the page in small, as soon as the card has it, its columns put in order, and what is selected in it */
  function* order(sw, sh, buf, there) {
    const { tw, th } = T, n = sw * sh, d = new Uint8Array(n * 4), lum = new Uint16Array(n), many = new Int32Array(25501), t = table();
    try { yield () => gl.isContextLost() || gl.getSyncParameter(there, gl.SYNC_STATUS) === gl.SIGNALED; if (gl.isContextLost()) return; gl.bindBuffer(gl.PIXEL_PACK_BUFFER, buf); gl.getBufferSubData(gl.PIXEL_PACK_BUFFER, 0, d); gl.bindBuffer(gl.PIXEL_PACK_BUFFER, null); } finally { gl.deleteBuffer(buf); gl.deleteSync(there); }
    /* how light each cell is, in whole numbers, and how many there are of each: the middle, the darkest and the lightest can then be counted off */
    for (let i = 0; i < n; i++) many[lum[i] = d[i * 4] * 30 + d[i * 4 + 1] * 59 + d[i * 4 + 2] * 11]++;
    const at = (q) => { let m = Math.floor(q * (n - 1)), v = 0; while ((m -= many[v]) >= 0) v++; return v / 25500; }, mid = at(0.5), lo = at(0.02), hi = at(0.98), light = mid - lo > hi - mid; yield;
    /* put in order: down each column, in runs, by how light they are. Of the long runs only every other column and row is seen */
    const o = new Uint8Array(n * 4), two = new Uint8Array(tw * th * 4), run = new Int32Array(sh);
    for (const [long, one] of [[9, true], [30, false]]) for (let c = 0; c < (one ? sw : tw); c++) {
      const X = one ? c : Math.min(sw - 1, 2 * c + 1);
      for (let Y = 0, q = 0; Y < sh;) {
        const e = Math.min(sh, Y + Math.max(3, Math.round(long * (0.25 + 1.5 * pick(X >> 1, q++ + long))))), m = e - Y; for (let y = 0; y < m; y++) { const i = (Y + y) * sw + X, v = lum[i]; let j = y; while (j > 0 && lum[run[j - 1]] > v) { run[j] = run[j - 1]; j--; } run[j] = i; }
        for (let y = 0; y < m; y++) { const r = Y + y, i = run[y] * 4, to = one ? (r * sw + X) * 4 : r & 1 || r === sh - 1 ? ((r >> 1) * tw + c) * 4 : -1; if (to < 0) continue; const into = one ? o : two; into[to] = d[i]; into[to + 1] = d[i + 1]; into[to + 2] = d[i + 2]; into[to + 3] = 255; } Y = e;
      }
      if (c % 12 === 11) yield;
    }
    /* selected: whatever is the ground there becomes ink, and what stands on it lemon */
    for (let i = 0; i < n; i++) { const l = lum[i] / 25500, v = light ? (mid - l) / Math.max(0.05, mid - lo) : (l - mid) / Math.max(0.05, hi - mid), X = i % sw, Y = (i / sw) | 0; o[i * 4 + 3] = v * 1.1 > 0.12 + 0.86 * t[((Y & 63) << 6) + (X & 63)] / 256 ? 255 : 0; } yield;
    gl.activeTexture(gl.TEXTURE0); L.tex = [G.tex(sw, sh, { nearest: true, data: o }), G.tex(tw, th, { nearest: true, data: two })];
  }
  yield* turns(S.w, S.h, S.center); yield G.compiled;
  /* the first time they are used the page waits for the card: that is done here, on a canvas that nobody sees */
  gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, dot); for (const q of [small, over]) { void q.u.OLD; G.warm(q); yield 0; } gl.deleteTexture(dot);
  return {
    /* nothing here waits for the card: the page is asked for in small, and what is made of it comes behind the first frames, in which only the frame of the selection is on its way */
    *start(a) {
      yield* turns(a.w, a.h, a.box); const sw = Math.ceil(a.w / 8), sh = Math.ceil(a.h / 8), tex = G.tex(sw, sh, near), f = G.fbo(tex), q = small.use().u, buf = gl.createBuffer();
      G.bind(q.OLD, 0, a.old); gl.uniform2f(q.C, 8 / a.w, 8 / a.h); gl.bindFramebuffer(gl.FRAMEBUFFER, f); gl.viewport(0, 0, sw, sh); G.full(); gl.bindBuffer(gl.PIXEL_PACK_BUFFER, buf); gl.bufferData(gl.PIXEL_PACK_BUFFER, sw * sh * 4, gl.STREAM_READ); gl.readPixels(0, 0, sw, sh, gl.RGBA, gl.UNSIGNED_BYTE, 0); gl.bindBuffer(gl.PIXEL_PACK_BUFFER, null);
      gl.bindFramebuffer(gl.FRAMEBUFFER, null); gl.deleteFramebuffer(f); gl.deleteTexture(tex); const there = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0); gl.flush(); L = { sw, tex: null, from: -1, at: -1 }; job = V.work(order(sw, sh, buf, there), { now: true });
    },
    draw(a) {
      if (LIVE) LIVE.wake = a.k; const q = over.use().u, u = a.W / a.w, k = a.k + 0.02, hx = Math.min(1.1, 0.16 + k / 0.13) * T.fx, hy = Math.pow(k / 0.47, 1.16) * T.fy + a.box.s * 0.10, S16 = (v) => Math.round(v / 16) * 16 * u, [one, two] = L.tex || [T.tex, T.tex];
      /* what it is behind by when it begins it has made up for a third of the way further on. (An arrival that is stopped to be looked at is behind by nothing) */
      if (L.tex && L.from < 0) L.from = a.k; const late = a.k === L.at ? 0 : L.from * Math.max(0, 1 - (a.k - L.from) / Math.min(0.3, 0.9 * (1 - L.from))); L.at = a.k;
      G.bind(q.OLD, 0, a.old); G.bind(q.ONE, 1, one); G.bind(q.TWO, 2, two); G.bind(q.WHEN, 3, T.tex); gl.uniform1f(q.K, L.tex ? a.k - late : -1); gl.uniform1i(q.TURN, Math.floor(a.k * 9)); gl.uniform4f(q.Z, a.H, 8 * u, L.sw, T.tw);
      gl.uniform4f(q.FRAME, S16(T.px - hx), S16(T.py - hy), S16(T.px + hx), S16(T.py + hy)); gl.uniform2f(q.HAND, Math.round(T.px * u), hy < T.fy * 1.15 ? Math.max(1, Math.round(2 * u)) : 0); G.full();
    },
    end() { if (LIVE) LIVE.wake = 1; job.stop(); if (L.tex && !gl.isContextLost()) L.tex.forEach((t) => gl.deleteTexture(t)); L = null; },
  };
}
