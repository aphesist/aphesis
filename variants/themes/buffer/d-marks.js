/* the marks: a second small canvas on the same grid, for what is drawn cell by cell. The inks are told apart by channel:
   red is black, green is ultramarine, red and green bare paper; blue turns over whatever is under it, which is black on
   paper and lemon on ultramarine; blue and green is that lemon itself, for a cell that stands on ink.
   They are written down as a list of runs, one after the other, and the graphics card lays them out; a list that says the
   same as the last is not laid out again. A run is a place, a size, and what is done there: 0 to 4 an ink, 5 nothing is left,
   6 a share of what is there is taken away, 7 only so much of it stays (both in the order of the table), 8 a drawing */
const INK = { black: 0, blue: 1, paper: 2, flip: 3, lit: 4 };
const RUN_V = HEAD + 'layout(location=0) in vec4 at;layout(location=1) in uvec4 how;uniform vec2 C;flat out uvec4 k;flat out ivec2 o;void main(){k=how;o=ivec2(at.xy);gl_Position=vec4((at.xy+vec2(gl_VertexID&1,gl_VertexID>>1)*at.zw)/C*2.-1.,0.,1.);}';
const RUN_F = HEAD + `flat in uvec4 k;flat in ivec2 o;uniform sampler2D BN,SHEET;layout(location=0) out vec4 O;
void main(){
  ivec2 c=ivec2(gl_FragCoord.xy);uint i=k.x;O=vec4(i==0u||i==2u?1.:0.,i==1u||i==2u||i==4u?1.:0.,i==3u||i==4u?1.:0.,i<5u?1.:0.);
  if(i==6u||i==7u){int t=int(texelFetch(BN,c&63,0).r*255.+.5);if(i==6u?t>=int(k.y)*32:t*7<int(k.y)*256)discard;}
  if(i==8u){O=texelFetch(SHEET,c-o+ivec2(k.yz*k.w),0);if(O.a<.5)discard;}
}`;
function marks(E) {
  const { G } = E, gl = G.gl, prog = G.prog(RUN_V, RUN_F), va = gl.createVertexArray(), buf = gl.createBuffer(), sheets = new Map(); let room = 0, now = null, at = null, of = null, was = null, had = -1, n = 0, cw = 0, ch = 0, f = null, sheet = null;
  /* twelve bytes a run: where and how large in shorts, then what */
  function grow() { room = Math.max(1024, room * 2); const a = new Int32Array(room * 3); if (now) a.set(now); now = a; at = new Int16Array(a.buffer); of = new Uint8Array(a.buffer); const b = new Int32Array(room * 3); if (was) b.set(was); was = b; gl.bindBuffer(gl.ARRAY_BUFFER, buf); gl.bufferData(gl.ARRAY_BUFFER, a.byteLength, gl.DYNAMIC_DRAW); }
  gl.bindVertexArray(va); grow(); [0, 1].forEach((i) => { gl.enableVertexAttribArray(i); gl.vertexAttribDivisor(i, 1); }); gl.vertexAttribPointer(0, 4, gl.SHORT, false, 12, 0); gl.vertexAttribIPointer(1, 4, gl.UNSIGNED_BYTE, 12, 8); gl.bindVertexArray(null);
  const put = (i, j, w, h, k, a, b, c) => { if (n === room) grow(); const s = n * 6, q = n * 12; at[s] = i; at[s + 1] = j; at[s + 2] = w; at[s + 3] = h; of[q + 8] = k; of[q + 9] = a; of[q + 10] = b; of[q + 11] = c; n++; };
  const M = {
    prog, tex: null,
    size(w, h) { if (w === cw && h === ch) return; cw = w; ch = h; if (f) { gl.deleteFramebuffer(f); gl.deleteTexture(M.tex); } M.tex = G.tex(w, h, { nearest: true }); f = G.fbo(M.tex); had = -1; },
    begin() { n = 0; sheet = null; },
    /* of all that is there now only so many parts of seven, in the order of the dither: what is on its way in or out */
    thin(k) { put(0, 0, cw, ch, 7, k, 0, 0); },
    clear(i, j, w, h) { put(i, j, w, h, 5, 0, 0, 0); },
    /* a cloth with holes in it, to take a share of what is under it away */
    wear(i, j, w, h, k) { if (k >= 0.06) put(i, j, w, h, 6, Math.round(Math.min(1, k) * 8), 0, 0); },
    /* one square of n by n out of a sheet of drawings */
    draw(im, a, b, k, i, j) { if (!sheets.has(im)) { gl.activeTexture(gl.TEXTURE1); sheets.set(im, G.tex(0, 0, { nearest: true, src: im })); } sheet = sheets.get(im); put(i, j, k, k, 8, a, b, k); },
    /* a run of cells */
    r(c, i, j, w, h) { put(Math.round(i), Math.round(j), Math.max(1, Math.round(w)), Math.max(1, Math.round(h)), INK[c], 0, 0, 0); },
    /* the cell that is being written: the one lit point there is, in a frame of the ink it is seen on */
    lit(i, j, s) { i = Math.round(i - s / 2); j = Math.round(j - s / 2); put(i - 1, j - 1, s + 2, s + 2, 1, 0, 0, 0); put(i, j, s, s, 4, 0, 0, 0); },
    /* a line of cells from one place to another (each cell `s` wide), every cell asked first */
    line(c, x0, y0, x1, y1, s, ask) { const e = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0)) / s; for (let k = 0; k <= e; k++) { const t = e ? k / e : 0, i = Math.round((x0 + (x1 - x0) * t) / s) * s, j = Math.round((y0 + (y1 - y0) * t) / s) * s; if (!ask || ask(k, i, j)) put(i, j, s, s, INK[c], 0, 0, 0); } },
    /* laid out, if there is anything new in it */
    end() {
      if (n === had) { let i = 0; const e = n * 3; while (i < e && now[i] === was[i]) i++; if (i === e) return false; } had = n; was.set(now.subarray(0, n * 3));
      gl.bindBuffer(gl.ARRAY_BUFFER, buf); gl.bufferSubData(gl.ARRAY_BUFFER, 0, now, 0, n * 3); const u = prog.use().u; gl.uniform2f(u.C, cw, ch); G.bind(u.BN, 0, E.bn); G.bind(u.SHEET, 1, sheet || E.bn); gl.disable(gl.DEPTH_TEST);
      gl.bindFramebuffer(gl.FRAMEBUFFER, f); gl.viewport(0, 0, cw, ch); gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT); if (n) { gl.bindVertexArray(va); gl.drawArraysInstanced(gl.TRIANGLE_STRIP, 0, 4, n); gl.bindVertexArray(null); } return true;
    },
  };
  return M;
}
/* a number that is always the same for the same place */
const pick = (a, b) => { let h = Math.imul(a | 0, 374761393) + Math.imul(b | 0, 668265263); h = Math.imul(h ^ (h >>> 13), 1274126177); return ((h ^ (h >>> 16)) >>> 0) / 4294967296; };
