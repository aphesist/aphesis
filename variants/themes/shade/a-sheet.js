/* shade: one single sheet in a house that has been shut. It hangs at home and lies over something else behind every
   door, and what is under it is never shown. It is printed in two inks, in one grain, like a plate that was bitten through dust.

   This file: a sheet as it was once let fall over a thing (worked out beforehand, by a cloth of our own), read from its file and
   handed to the graphics card. Every sheet has the same threads, so that one can become another */
const TONE = { PAPER: '#d9d8de', INK: '#0d0b1c', HALF: '#2a259c', PIT: '#050509', MOON: '#4a45c9', LIT: '#e6e2c4' };
const COLS = 240, ROWS = 160;

const vec = {
  sub: (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]], add: (a, b, k = 1) => [a[0] + b[0] * k, a[1] + b[1] * k, a[2] + b[2] * k], dot: (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2],
  cross: (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]], norm: (a) => { const l = Math.hypot(a[0], a[1], a[2]) || 1; return [a[0] / l, a[1] / l, a[2] / l]; }, mix: (a, b, k) => a.map((v, i) => v + (b[i] - v) * k),
};
/* an eye: where it is, what it looks at, how wide (degrees, over the height), and a lens that is slid and not turned */
function lens(eye, at, fov, asp, near, far, shift) {
  const f = vec.norm(vec.sub(at, eye)), r = vec.norm(vec.cross(f, [0, 0, 1])), u = vec.cross(r, f), k = 1 / Math.tan(fov * Math.PI / 360), a = (far + near) / (near - far), b = 2 * far * near / (near - far), sx = shift ? shift[0] : 0, sy = shift ? shift[1] : 0, m = new Float32Array(16);
  for (let c = 0; c < 4; c++) { const e = c < 3 ? [r[c], u[c], -f[c]] : [-vec.dot(r, eye), -vec.dot(u, eye), vec.dot(f, eye)]; m[c * 4] = k / asp * e[0] - sx * e[2]; m[c * 4 + 1] = k * e[1] - sy * e[2]; m[c * 4 + 2] = a * e[2] + (c === 3 ? b : 0); m[c * 4 + 3] = -e[2]; }
  return { m, eye, r, u, f, k, asp, sx, sy,
    /* the place on the stage (0..1, down) as a direction, and a point as a place */
    ray(x, y) { return vec.norm(vec.add(vec.add(f, r, ((x * 2 - 1) + sx) * asp / k), u, ((1 - y * 2) + sy) / k)); },
    see(p) { const w = -(m[3] * -p[0] + m[7] * -p[1] + m[11] * -p[2] - m[15]); return [((m[0] * p[0] + m[4] * p[1] + m[8] * p[2] + m[12]) / w + 1) / 2, (1 - (m[1] * p[0] + m[5] * p[1] + m[9] * p[2] + m[13]) / w) / 2, w]; } };
}

/* what is kept in a file: a head in words, then numbers, each as what was left of it once it had been guessed from its three neighbours */
const inflate = async (url) => { const b = await (await fetch(url)).arrayBuffer(), n = new DataView(b).getUint32(0, true), head = JSON.parse(new TextDecoder().decode(new Uint8Array(b, 4, n))), s = new Blob([new Uint8Array(b, 4 + n)]).stream().pipeThrough(new DecompressionStream('deflate-raw')); return { head, data: new Uint8Array(await new Response(s).arrayBuffer()) }; };
/* one plane of them back into numbers: `get` gives what was left over, `put` takes the number, m what of it is kept (bytes go round) */
function plane(w, h, get, put, m = -1) { let up = new Int32Array(w), row = new Int32Array(w); for (let y = 0, i = 0; y < h; y++) { for (let x = 0; x < w; x++, i++) put(i, row[x] = (get(i) + (x ? row[x - 1] : 0) + (y ? up[x] : 0) - (x && y ? up[x - 1] : 0)) & m); const t = up; up = row; row = t; } }
const zig = (hi, lo) => (i) => { const z = hi[i] << 8 | lo[i]; return (z >>> 1) ^ -(z & 1); };

/* how much room it takes: where it begins at the left and above, how wide and how high it is */
const room = (P) => { const a = [1e9, 1e9], b = [-1e9, -1e9]; for (let i = 0; i < P.length; i += 3) { const x = P[i], z = P[i + 2]; if (x < a[0]) a[0] = x; if (x > b[0]) b[0] = x; if (z < a[1]) a[1] = z; if (z > b[1]) b[1] = z; } return new Float32Array([a[0], b[1], b[0] - a[0], b[1] - a[1]]); };

function* unfold(gl, { head: h, data: d }) {
  const X = h.nx, Y = h.ny, n = X * Y, P = new Float32Array(n * 3), Q = new Int8Array(n * 8), at = (k) => d.subarray(k * n, (k + 1) * n), low = new Uint8Array(Q.buffer);
  for (let c = 0; c < 3; c++) { plane(X, Y, zig(at(c), at(3 + c)), (i, v) => { P[i * 3 + c] = v * h.k + h.lo[c]; }); yield; }
  for (let c = 0; c < 3; c++) { const s = new Int8Array(d.buffer, d.byteOffset + (6 + c) * n, n); plane(X, Y, (i) => s[i], (i, v) => { low[i * 8 + 4 + c] = v * 2; }, 255); } yield;
  /* which way each point of it looks: across its neighbours */
  for (let y = 0; y < Y; y++) {
    const u = y ? -X : 0, b = y < Y - 1 ? X : 0;
    for (let x = 0; x < X; x++) {
      const i = y * X + x, l = (x ? i - 1 : i) * 3, r = (x < X - 1 ? i + 1 : i) * 3, t = (i + u) * 3, e = (i + b) * 3, ax = P[r] - P[l], ay = P[r + 1] - P[l + 1], az = P[r + 2] - P[l + 2], bx = P[e] - P[t], by = P[e + 1] - P[t + 1], bz = P[e + 2] - P[t + 2];
      const nx = ay * bz - az * by, ny = az * bx - ax * bz, nz = ax * by - ay * bx, k = 127 / (Math.sqrt(nx * nx + ny * ny + nz * nz) || 1); Q[i * 8] = nx * k; Q[i * 8 + 1] = ny * k; Q[i * 8 + 2] = nz * k;
    }
    if (y % 40 === 39) yield;
  }
  const buf = (v) => { const b = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, b); gl.bufferData(gl.ARRAY_BUFFER, v, gl.STATIC_DRAW); return b; }, F = h.F, fl = new Uint8Array(F * F * 2);
  for (let c = 0; c < 2; c++) { const s = new Int8Array(d.buffer, d.byteOffset + 9 * n + c * F * F, F * F); plane(F, F, (i) => s[i], (i, v) => { fl[i * 2 + c] = v * 2; }, 255); }
  const o = { h, room: room(P), p: buf(P), q: buf(Q), floor: gl.createTexture() }; gl.bindTexture(gl.TEXTURE_2D, o.floor); gl.pixelStorei(gl.UNPACK_ALIGNMENT, 1); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RG8, F, F, 0, gl.RG, gl.UNSIGNED_BYTE, fl);
  for (const [a, b] of [[gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]]) gl.texParameteri(gl.TEXTURE_2D, a, b);
  return o;
}

/* what can stand out behind the cloth (the φ, a hand, a fingertip, somebody), all on one plate: a plane of heights. Given back: how the cloth slopes over it, how far it stands out, and how
   near it is (there the cloth is drawn smooth), each measured by the size of its own cell */
function* rise({ head: h, data: d }) {
  const w = h.w, g = h.h, n = w * g, H = new Float32Array(n), O = new Float32Array(n * 4), N = new Uint8Array(n), s = new Int8Array(d.buffer, d.byteOffset + 2 * n, n); plane(w, g, zig(d.subarray(0, n), d.subarray(n, 2 * n)), (i, v) => { H[i] = v * h.k; }); yield; plane(w, g, (i) => s[i], (i, v) => { N[i] = v * 2; }, 255); yield;
  for (const [x0, y0, q] of Object.values(h.cells)) { for (let y = 0; y < q; y++) { for (let x = 0; x < q; x++) { const i = (y0 + y) * w + x0 + x, a = i - (x > 0), b = i + (x < q - 1), c = i - (y > 0 ? w : 0), e = i + (y < q - 1 ? w : 0); O[i * 4] = (H[b] - H[a]) * q / 2; O[i * 4 + 1] = (H[e] - H[c]) * q / 2; O[i * 4 + 2] = H[i]; O[i * 4 + 3] = N[i] / 255; } if ((y & 63) === 63) yield; } }
  return { w, h: g, data: O, cells: Object.fromEntries(Object.entries(h.cells).map(([k, [x, y, q]]) => [k, [(x + 0.5) / w, (y + 0.5) / g, (q - 1) / w, (q - 1) / g]])) };
}

/* a sheet nobody has to let fall: pulled tight over the whole wall, by its corners. What is seen of it are the long shallow folds that run from where it is held */
function taut(gl) {
  const X = COLS, Y = ROWS, n = X * Y, P = new Float32Array(n * 3), Q = new Int8Array(n * 8), low = new Uint8Array(Q.buffer), H = new Float32Array(n), W = 7.2, T = 4.4, held = [[-0.02, -0.03, 1.1], [1.02, -0.05, 1], [1.03, 1.02, 0.8], [-0.03, 1.04, 0.9], [0.47, -0.10, 0.55]];
  for (let y = 0, i = 0; y < Y; y++) for (let x = 0; x < X; x++, i++) { const u = x / (X - 1), v = y / (Y - 1); let h = 0; held.forEach(([a, b, k], j) => { const dx = (u - a) * W / T, dy = v - b, r = Math.hypot(dx, dy), g = Math.atan2(dy, dx), f = Math.exp(-r * 1.55) * k; h += f * (0.10 * Math.sin(g * 13 + j * 2.1 + Math.sin(r * 5 + j) * 0.5) + 0.045 * Math.sin(g * 31 + j * 5 + r * 3)); }); h += 0.05 * (U.fbm(u * 3.1 + 4, v * 2.2 + 7, 3) - 0.45) * Math.min(1, 6 * v); H[i] = h; P[i * 3] = (u - 0.5) * W; P[i * 3 + 1] = -h; P[i * 3 + 2] = T - v * T; }
  for (let y = 0, i = 0; y < Y; y++) for (let x = 0; x < X; x++, i++) { const a = H[x ? i - 1 : i], b = H[x < X - 1 ? i + 1 : i], c = H[y ? i - X : i], e = H[y < Y - 1 ? i + X : i], sx = (b - a) / (2 * W / X), sz = (c - e) / (2 * T / Y), k = 127 / Math.hypot(sx, 1, sz); Q[i * 8] = sx * k; Q[i * 8 + 1] = k; Q[i * 8 + 2] = sz * k; const o = U.clamp(0.9 + H[i] * 3.4, 0.25, 1); low[i * 8 + 4] = 255 * o * 0.62; low[i * 8 + 5] = 255 * U.clamp(o + 0.06); low[i * 8 + 6] = 255 * o * 0.6; }
  const buf = (v) => { const b = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, b); gl.bufferData(gl.ARRAY_BUFFER, v, gl.STATIC_DRAW); return b; }; return { h: { floor: -9, reach: 4, mid: [0, 0], win: [-5.2, -3.4, 3.8] }, room: room(P), p: buf(P), q: buf(Q), floor: null };
}

/* ---------- the grain ---------- */
/* a tile of thresholds in which every number is as frequent as every other, and whose drops are a little larger than one point: noise from which what is slow has been taken out again
   and again, and whose numbers have been made even each time. It repeats every 512 points of the page; for a finer screen the same drops are kept twice as fine, and so they are round.
   The graphics card makes it. EVEN: for each round how far its numbers reach, and how many of them lie below each of twelve steps up to the middle (in ten thousandths; the other half is
   the same the other way round) */
const GRAIN = 512, EVEN = [[3953, 0, 0, 1, 8, 42, 159, 427, 905, 1578, 2378, 3240, 4120],
  [4525, 0, 0, 4, 36, 150, 403, 806, 1332, 1957, 2658, 3411, 4195],
  [4635, 0, 0, 10, 79, 274, 613, 1073, 1623, 2238, 2898, 3585, 4288],
  [4677, 0, 0, 14, 110, 354, 734, 1216, 1771, 2373, 3006, 3662, 4330],
  [4669, 0, 0, 19, 140, 417, 821, 1315, 1869, 2460, 3076, 3709, 4354],
  [4635, 0, 0, 25, 171, 476, 898, 1396, 1945, 2528, 3130, 3748, 4372],
  [4193, 0, 0, 9, 83, 285, 624, 1077, 1616, 2224, 2881, 3570, 4280]];
const GRAIN_FS = (what) => `#version 300 es
precision highp float;precision highp int;precision highp sampler2D;uniform sampler2D T;uniform float C[13];layout(location=0) out vec4 O;
float even(float v){float s=clamp((v/C[0]+1.)*12.,0.,23.9999),r=s>12.?24.-s:s,i=floor(r),b=i>=11.?.5:C[int(i)+2],a=i>=12.?.5:C[int(i)+1],u=mix(a,b,r-i);return s>12.?1.-u:u;}
vec4 at(ivec2 p){return texelFetch(T,p&(textureSize(T,0)-1),0);}
void main(){ivec2 p=ivec2(gl_FragCoord.xy);` + {
  noise: 'uint v=uint(p.x*7349+p.y*9151+77);v=v*747796405u+2891336453u;v=((v>>((v>>28u)+4u))^v)*277803737u;O=vec4(float((v>>22u)^v)/4294967296.-.5);}',
  along: 'vec2 s=vec2(0.),n=s;for(int i=-6;i<=6;i++){float f=float(i*i);vec2 k=exp(-f/vec2(.7688,8.));s+=k*at(p+ivec2(i,0)).r;n+=k;}O=vec4(s/n,0.,1.);}',
  down: 'vec2 s=vec2(0.),n=s;for(int i=-6;i<=6;i++){float f=float(i*i);vec2 k=exp(-f/vec2(.7688,8.));s+=k*at(p+ivec2(0,i)).rg;n+=k;}s/=n;O=vec4(even(s.x-s.y)-.5,s.x-s.y,0.,1.);}',
  twice: 'float s=0.,n=0.;for(int j=-3;j<=3;j++)for(int i=-3;i<=3;i++){float k=exp(-float(i*i+j*j)/1.445);s+=k*texelFetch(T,((p+ivec2(i,j))>>1)&511,0).g;n+=k;}O=vec4(even(s/n));}',
  last: 'O=vec4(at(p).r+.5);}' }[what];
function grain(G, fine) {
  const gl = G.gl, n = GRAIN, N = fine ? 2 * n : n; if (!gl.getExtension('EXT_color_buffer_float') && !gl.getExtension('EXT_color_buffer_half_float')) { const r = U.rng(11), o = new Uint8Array(n * n); for (let i = 0; i < o.length; i++) o[i] = r() * 256; const t = G.tex(n, n, { internal: gl.R8, format: gl.RED, data: o, repeat: true }); return { ask() {}, make: () => t }; }
  const q = {}; for (const k of ['noise', 'along', 'down', fine ? 'twice' : 'last']) q[k] = G.prog(V.VS, GRAIN_FS(k));
  return { make() {
    const half = () => { const t = G.tex(n, n, { internal: gl.RG16F, format: gl.RG, type: gl.HALF_FLOAT, nearest: true }); return { t, f: G.fbo(t) }; }, a = half(), b = half(), out = G.tex(N, N, { internal: gl.R8, format: gl.RED, repeat: true }), f = G.fbo(out), run = (k, to, from, c, s) => { const u = q[k].use().u; if (c) gl.uniform1fv(u['C[0]'], c.map((v) => v / 1e4)); if (from) G.bind(u.T, 0, from); gl.bindFramebuffer(gl.FRAMEBUFFER, to); gl.viewport(0, 0, s || n, s || n); G.full(); };
    gl.disable(gl.BLEND); gl.disable(gl.DEPTH_TEST); gl.disable(gl.SCISSOR_TEST); run('noise', a.f); for (let i = 0; i < 6; i++) { run('along', b.f, a.t); run('down', a.f, b.t, EVEN[i]); } if (fine) run('twice', f, a.t, EVEN[6], N); else run('last', f, a.t);
    gl.bindFramebuffer(gl.FRAMEBUFFER, null); for (const o of [a, b]) { gl.deleteFramebuffer(o.f); gl.deleteTexture(o.t); } gl.deleteFramebuffer(f); for (const k in q) gl.deleteProgram(q[k].p); return out;
  } };
}
