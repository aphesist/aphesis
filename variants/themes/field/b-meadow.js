/* The meadow: what is where, and how a picture of it is painted. Metres; x to the right, y up, z away from where one first
   stands. The land, the wind and the way the grass is sown are the garden's, number for number, so that seen from home
   it is the same field. A place (c-places.js) sows its own grass and stands its own plants in it, and says where the
   camera is; the painter does the rest: everything is sorted into slices of depth, painted from the back, each slice as
   soft as it is off the focus.
   There are two kinds of frame. A picture is all of that, developed into a print. What is shown, on every frame of the
   screen, is the last print on its way into the next one, with its grain, and whatever is in the air laid on it. While
   something large or quick moves, each frame is a picture of its own; while the field only stands in the wind, where
   nothing goes farther than a pixel from one picture to the next, the way from one print into the other is that motion. */
const M = (() => {
  const { clamp } = U, mix = (a, b, t) => a + (b - a) * t;
  const smooth = (a, b, v) => { const t = clamp((v - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };
  const hash = (x, y) => { let h = (x * 374761393 + y * 668265263) | 0; h = Math.imul(h ^ (h >>> 13), 1274126177); return ((h ^ (h >>> 16)) >>> 0) / 4294967296; };
  const vn = (x, y) => {
    const xi = Math.floor(x), yi = Math.floor(y), xf = x - xi, yf = y - yi, u = xf * xf * (3 - 2 * xf), v = yf * yf * (3 - 2 * yf);
    const a = hash(xi, yi), b = hash(xi + 1, yi), c = hash(xi, yi + 1), d = hash(xi + 1, yi + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  };
  const rng = (seed) => { let s = seed >>> 0; return () => { s = (s + 0x6d2b79f5) | 0; let t = Math.imul(s ^ (s >>> 15), 1 | s); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; };
  const rise = (x, z) => 1.5 * smooth(5, 42, z) + 0.9 * (vn(x * 0.03 + 2, z * 0.03) - 0.5) * smooth(8, 30, z);
  const ground = (x, z) => 0.075 * (vn(x * 0.55 + 3.1, z * 0.55 - 1.7) - 0.5) + 0.035 * (vn(x * 1.7, z * 1.7 + 9.2) - 0.5) + rise(x, z);
  const wind = (x, z, t) => 0.45 * Math.sin(t * 1.15 + x * 0.9 + z * 0.35) + 1.1 * (vn(x * 0.32 - t * 0.5, z * 0.32) - 0.5);
  return { clamp, mix, smooth, hash, vn, rng, rise, ground, wind };
})();

/* ---------- the colours of the day and of the night ---------- */
const DAY = {
  deep: [24, 54, 22], mid: [66, 118, 40], light: [130, 176, 68], rim: [220, 234, 156], haze: [226, 231, 222], far: [104, 146, 76],
  k0: [230, 233, 226], k1: [222, 228, 222], k2: [208, 217, 215], k3: [188, 200, 201], k4: [169, 184, 188],
  cloud: [248, 249, 245, 0.42], s0: [255, 255, 250, 0.8], s1: [255, 254, 244, 0.55], s2: [255, 250, 232, 0.22], s3: [255, 248, 226, 0.06],
  mist: [240, 243, 237, 0.32], band: [240, 243, 236, 0.62], earth: [96, 72, 48],
  glowC: [1, 0.96, 0.88], gl: [0.8, 3.5, 1, 1], mistC: [0.95, 0.96, 0.935], mistA: 0.3, lift: [0.02, 0.03, 0.027], mote: 1, exp: 1,
  washC: [0.955, 0.965, 0.935], shadeC: [0.09, 0.17, 0.07], sealRim: [236, 243, 196], sealDeep: [14, 34, 15], fog: 0.93, sunR: 0.75,
};
const DUSK = {   /* what the light goes through while the eye closes */
  deep: [16, 30, 24], mid: [44, 70, 44], light: [128, 126, 70], rim: [250, 206, 138], haze: [198, 172, 150], far: [88, 104, 78],
  k0: [248, 206, 158], k1: [232, 184, 156], k2: [178, 160, 166], k3: [112, 122, 146], k4: [66, 86, 112],
  cloud: [250, 206, 176, 0.4], s0: [255, 236, 196, 0.85], s1: [255, 206, 146, 0.6], s2: [250, 170, 116, 0.3], s3: [240, 150, 110, 0.1],
  mist: [246, 206, 176, 0.32], band: [236, 196, 168, 0.55], earth: [62, 48, 40],
  glowC: [1, 0.82, 0.66], gl: [0.7, 2.6, 1, 2], mistC: [0.86, 0.72, 0.62], mistA: 0.32, lift: [0.024, 0.022, 0.03], mote: 0.6, exp: 1,
  washC: [0.80, 0.70, 0.62], shadeC: [0.06, 0.09, 0.07], sealRim: [255, 214, 150], sealDeep: [10, 18, 14], fog: 0.93, sunR: 0.75,
};
const NIGHT = {
  deep: [4, 12, 16], mid: [10, 31, 34], light: [25, 60, 59], rim: [140, 184, 176], haze: [40, 66, 76], far: [26, 54, 58],
  k0: [84, 118, 124], k1: [58, 90, 101], k2: [34, 60, 76], k3: [19, 38, 54], k4: [10, 22, 36],
  cloud: [128, 158, 162, 0.16], s0: [214, 230, 224, 0.22], s1: [172, 200, 202, 0.24], s2: [122, 156, 164, 0.2], s3: [90, 124, 136, 0.1],
  mist: [98, 132, 138, 0.3], band: [74, 106, 114, 0.5], earth: [26, 24, 25],
  glowC: [0.62, 0.84, 0.95], gl: [0.5, 1.7, 0.42, 9], mistC: [0.27, 0.39, 0.42], mistA: 0.34, lift: [0.008, 0.017, 0.026], mote: 0.1, exp: 1,
  washC: [0.16, 0.25, 0.27], shadeC: [0.02, 0.05, 0.065], sealRim: [170, 206, 200], sealDeep: [2, 7, 10], fog: 0.93, sunR: 0.7,
};
const mixPal = (a, b, t) => { if (t <= 0) return a; if (t >= 1) return b; const o = {}; for (const k in a) o[k] = typeof a[k] === 'number' ? a[k] + (b[k] - a[k]) * t : a[k].map((v, i) => v + (b[k][i] - v) * t); return o; };
const MOONS = [[5, 14, 19], [36, 68, 78], [198, 222, 222]];

/* the programs of the card: [what stands where, how each pixel of it is painted]; WITH: the same one, a part of it switched on */
const WITH = (what, src) => src.replace('es\n', 'es\n#define ' + what + '\n');
const KINDS = {
  grow: [GLSL.VS_QUAD, GLSL.FS_GROW], stir: [GLSL.VS_QUAD, WITH('STIR', GLSL.FS_GROW)], blade: [GLSL.VS_BLADE, GLSL.FS_BLADE], mark: [GLSL.VS_PEN, GLSL.FS_PEN],
  sky: [GLSL.VS_SKY, GLSL.FS_SKY], cloud: [WITH('CLOUD', GLSL.VS_SKY), WITH('CLOUD', GLSL.FS_SKY)], moon: [GLSL.VS_SKY, WITH('MOON', GLSL.FS_SKY)], land: [GLSL.VS_LAND, GLSL.FS_LAND], far: [GLSL.VS_FAR, GLSL.FS_DOT], ground: [GLSL.VS_GROUND, GLSL.FS_GROUND], grad: [GLSL.VS_QUAD, GLSL.FS_GRAD], across: [GLSL.VS_TILE, WITH('ACROSS', GLSL.FS_BLIT)], blit: [GLSL.VS_TILE, GLSL.FS_BLIT],
  seal: [GLSL.VS_SEAL, GLSL.FS_SEAL], head: [GLSL.VS_HEAD, GLSL.FS_DOT], seed: [GLSL.VS_SEED, GLSL.FS_DOT], moss: [GLSL.VS_MOSS, GLSL.FS_MOSS],
  light: [GLSL.VS_FULL, GLSL.FS_LIGHT], even: [GLSL.VS_TILE, GLSL.FS_EVEN], along: [GLSL.VS_TILE, WITH('ALONG', GLSL.FS_EVEN)], rows: [GLSL.VS_TILE, WITH('ALONG', WITH('ROWS', GLSL.FS_EVEN))], paper: [GLSL.VS_QUAD, GLSL.FS_PAPER], drag: [GLSL.VS_QUAD, WITH('DRAG', GLSL.FS_PAPER)], rays: [GLSL.VS_FULL, GLSL.FS_RAYS], haze: [GLSL.VS_FULL, GLSL.FS_HAZE],
  printed: [GLSL.VS_TILE, GLSL.FS_PRINTED], holes: [GLSL.VS_TILE, WITH('HOLES', GLSL.FS_PRINTED)], bare: [GLSL.VS_TILE, WITH('BARE', WITH('HOLES', GLSL.FS_PRINTED))], details: [GLSL.VS_TILE, WITH('DETAILS', GLSL.FS_PRINTED)], both: [GLSL.VS_TILE, WITH('HOLES', WITH('DETAILS', GLSL.FS_PRINTED))], motes: [GLSL.VS_TILE, WITH('MOTES', WITH('HOLES', WITH('DETAILS', GLSL.FS_PRINTED)))], shown: [GLSL.VS_QUAD, GLSL.FS_SHOWN], live: [GLSL.VS_TILE, WITH('LIVE', GLSL.FS_SHOWN)], spark: [GLSL.VS_SPARK, GLSL.FS_SPARK],
  /* from here on what belongs to single places */
  strokes: [GLSL.VS_TILE, WITH('BRUSH', GLSL.FS_SHOWN)], flora: [GLSL.VS_FLORA, GLSL.FS_FLORA], sheet: [GLSL.VS_SHEET, GLSL.FS_SHEET], bank: [GLSL.VS_BANK, GLSL.FS_BANK], earth: [GLSL.VS_QUAD, GLSL.FS_EARTH], leaf: [GLSL.VS_LEAF, GLSL.FS_LEAF], shade: [WITH('SHADE', GLSL.VS_LEAF), WITH('SHADE', GLSL.FS_LEAF)], thin: [WITH('SHADE', GLSL.VS_LEAF), WITH('SHADE', WITH('THIN', GLSL.FS_LEAF))], form: [GLSL.VS_QUAD, GLSL.FS_FORM], folio: [GLSL.VS_QUAD, GLSL.FS_FOLIO], bell: [GLSL.VS_BELL, GLSL.FS_BELL], dice: [GLSL.VS_QUAD, GLSL.FS_DICE], outside: [GLSL.VS_OUTSIDE, GLSL.FS_OUTSIDE], daisy: [GLSL.VS_TILE, GLSL.FS_DAISY], eye: [GLSL.VS_TILE, WITH('EYE', GLSL.FS_DAISY)],
  print0: [GLSL.VS_PRINT, WITH('KIND 0.', GLSL.FS_PRINT)], print1: [GLSL.VS_PRINT, WITH('KIND 1.', GLSL.FS_PRINT)], print2: [GLSL.VS_PRINT, WITH('KIND 2.', GLSL.FS_PRINT)], print3: [GLSL.VS_PRINT, WITH('KIND 3.', GLSL.FS_PRINT)],
};
const ALWAYS = Object.keys(KINDS).slice(0, Object.keys(KINDS).indexOf('strokes'));

/* Made while the world before is still on show: a generator, which stops wherever it may be interrupted */
function* Meadow(box) {
  const { clamp, mix, smooth, vn, rng, rise, ground, wind } = M;
  const cv = document.createElement('canvas'); box.appendChild(cv);
  const G = V.gl(cv); if (!G) { cv.remove(); return null; }
  const gl = G.gl, lerp3 = (a, b, t) => [mix(a[0], b[0], t), mix(a[1], b[1], t), mix(a[2], b[2], t)];
  /* numbers in textures a card can draw into: whole ones for the grass (without them each corner of a blade works out its own), half
     ones for the brush and the haze (without them eight bits have to do) */
  const whole = !!gl.getExtension('EXT_color_buffer_float'), halves = whole || !!gl.getExtension('EXT_color_buffer_half_float');
  let dead = false, wake = true;

  /* ---------- programs ---------- */
  if (!whole) KINDS.blade[0] = WITH('DIRECT', WITH('STIR', GLSL.VS_BLADE)); if (!halves) for (const n of ['leaf', 'shade', 'thin']) KINDS[n] = KINDS[n].map((s) => WITH('DIRECT', s));
  const kit = {}; let used = null, stamp = 1;   // stamp: a new one whenever the colours or the size are others
  const ask = (names) => { for (const n of names) if (!kit[n]) { const q = kit[n] = G.prog(...KINDS[n]); q.view = [0, 0, 0]; q.stamp = 0; q.set = false; q.ok = false; } };
  const there = (n) => { if (!kit[n]) ask([n]); const q = kit[n]; return q.ok || (q.ok = q.there); };
  /* numbers are sent only when they are others than the program has already. u: where they go, or null if the program has no use for them */
  const num1 = (u, a) => { if (u && u.a !== a) gl.uniform1f(u, u.a = a); }, int1 = (u, a) => { if (u && u.a !== a) gl.uniform1i(u, u.a = a); }, num2 = (u, a, b) => { if (u && (u.a !== a || u.b !== b)) gl.uniform2f(u, u.a = a, u.b = b); };
  const num3 = (u, a, b, c) => { if (u && (u.a !== a || u.b !== b || u.c !== c)) gl.uniform3f(u, u.a = a, u.b = b, u.c = c); }, num4 = (u, a, b, c, d) => { if (u && (u.a !== a || u.b !== b || u.c !== c || u.d !== d)) gl.uniform4f(u, u.a = a, u.b = b, u.c = c, u.d = d); };
  const many = (send) => (u, a) => { if (!u) return; const b = u.v || (u.v = new Float32Array(a.length).fill(NaN)); let same = true; for (let i = 0; i < a.length; i++) if (a[i] !== b[i]) { same = false; b[i] = a[i]; } if (!same) send(u, a); }, rows2 = many((u, a) => gl.uniform2fv(u, a)), rows3 = many((u, a) => gl.uniform3fv(u, a));
  const always = ALWAYS.filter((n) => whole || (n !== 'grow' && n !== 'stir')); ask(always); yield;

  /* ---------- the picture's size, the camera ---------- */
  let W = 8, H = 8, F = 1, CX = 4, CY = 4, PR = 1, GW = 1, GH = 1, HW = 1, HH = 1;
  const cam = { x: 0.02, y: 0.34, z: 0, yaw: 0.02, pitch: 0.035, roll: -0.03, zf: 1.6, ap: 1 };
  const APERTURE = 0.0068;
  const B = { fx: 0, fy: 0, fz: 1, rx: 1, ry: 0, rz: 0, ux: 0, uy: 1, uz: 0, cr: 1, sr: 0 }, P = { x: 0, y: 0, s: 0, z: 0 };
  function basis(c) {
    const cy = Math.cos(c.yaw), sy = Math.sin(c.yaw), cp = Math.cos(c.pitch), sp = Math.sin(c.pitch);
    B.fx = sy * cp; B.fy = sp; B.fz = cy * cp; B.rx = cy; B.rz = -sy; B.ux = -sp * sy; B.uy = cp; B.uz = -sp * cy; B.cr = Math.cos(c.roll); B.sr = Math.sin(c.roll);
  }
  function project(x, y, z) {
    const dx = x - cam.x, dy = y - cam.y, dz = z - cam.z, cz = dx * B.fx + dy * B.fy + dz * B.fz;
    if (cz < 0.03) return false;
    const px = ((dx * B.rx + dz * B.rz) / cz) * F, py = (-(dx * B.ux + dy * B.uy + dz * B.uz) / cz) * F;
    P.x = CX + px * B.cr - py * B.sr; P.y = CY + px * B.sr + py * B.cr; P.s = F / cz; P.z = cz;
    return true;
  }
  /* the place in the meadow behind a point of the picture (its pixels), z metres in front of the camera */
  function unproject(X, Y, z) {
    const qx = X - CX, qy = Y - CY, a = (qx * B.cr + qy * B.sr) / F * z, b = -(-qx * B.sr + qy * B.cr) / F * z;
    return { x: cam.x + B.fx * z + B.rx * a + B.ux * b, y: cam.y + B.fy * z + B.uy * b, z: cam.z + B.fz * z + B.rz * a + B.uz * b };
  }
  /* something done with the camera somewhere else for a moment */
  function from(pose, fn) { const k = Object.assign({}, cam); Object.assign(cam, pose); basis(cam); const r = fn(); Object.assign(cam, k); basis(cam); return r; }
  const coc = (z) => APERTURE * cam.ap * F * Math.abs(1 / z - 1 / cam.zf);
  const SLICES = [0.03, 0.12, 0.24, 0.42, 0.7, 1.15, 1.9, 3.1, 5, 8.5, 15, 30, 1e9], NB = SLICES.length - 1, BACK = 10;   // from the slice BACK on all is so far off that it stands still
  const zmid = (i) => Math.min(Math.sqrt(SLICES[i] * Math.min(SLICES[i + 1], 300)), 200);
  const slice = (z) => { let i = 0; while (i < NB - 1 && z >= SLICES[i + 1]) i++; return i; };
  const LAND = [700, 240, 120, 75, 52, 41, 34, 28, 23, 19, 15.5, 12.5, 10], NEAR_LAND = 9;   // the bands of the land; nearer than that it is a net of its own
  let pal = DAY, night = 0, tau = 3.7;
  const fogAt = (z) => pal.fog * (1 - Math.exp(-z / 17)), steepOf = () => smooth(0.25, 0.6, Math.abs(cam.pitch));
  const horizon = () => { const d = F * Math.tan(clamp(cam.pitch, -1.35, 1.35)); return { x: CX - d * B.sr, y: CY + d * B.cr, nx: B.sr, ny: -B.cr }; };

  /* ---------- buffers, textures ---------- */
  const FL = gl.FLOAT, AB = gl.ARRAY_BUFFER;
  const vao = (n, own = false) => { const o = gl.createVertexArray(), b = gl.createBuffer(); gl.bindVertexArray(o); gl.bindBuffer(AB, b); for (let i = 0; i < n; i++) { gl.enableVertexAttribArray(i); gl.vertexAttribPointer(i, 4, FL, false, n * 16, i * 16); gl.vertexAttribDivisor(i, 1); } if (own) gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, gl.createBuffer()); gl.bindVertexArray(null); return { o, b, n }; };   // own: with a list of which corners make its triangles
  const hold1 = (v, a) => { gl.bindVertexArray(v.o); gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, a, gl.STATIC_DRAW); gl.bindVertexArray(null); };
  const VA = { flora: vao(4), seed: vao(2), spark: vao(2), tile: vao(0, true), shared: vao(0, true), pen: vao(0, true), moss: vao(0, true), bell: vao(0, true), ground: vao(0, true), none: vao(0) };
  /* pieces of the picture: two numbers for each of their corners */
  const TILES = 1024; hold1(VA.tile, Uint16Array.from({ length: TILES * 6 }, (_, i) => (i / 6 | 0) * 4 + [0, 1, 2, 2, 1, 3][i % 6])); gl.bindVertexArray(VA.tile.o); gl.bindBuffer(AB, VA.tile.b); gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 2, FL, false, 8, 0); gl.bindVertexArray(null);
  /* which corners make the triangles of so many strokes, for those that work out their corners from their number alone: first for strokes of four corners,
     then for blades of one piece, of two and of three, which have eight corners each */
  const MANY = 4096; { const a = new Uint16Array(MANY * 42), t = [0, 1, 2, 2, 1, 3, 2, 3, 4, 4, 3, 5, 4, 5, 6, 6, 5, 7]; let o = 0; for (const [c, n] of [[4, 6], [8, 6], [8, 12], [8, 18]]) for (let b = 0; b < MANY; b++) for (let i = 0; i < n; i++) a[o++] = b * c + t[i]; hold1(VA.shared, a); }
  /* the net of a bell (VS_BELL): six tips, the walls, six tips again; how many corners a tip takes, and the walls */
  const TIP = 336, WALLS = 5184; { const a = [], net = (base, rows) => { for (let p = base; p < base + rows * 9; p++) if (p % 9 < 8) a.push(p, p + 9, p + 1, p + 1, p + 9, p + 10); }; for (let k = 0; k < 18; k++) net(k < 6 ? k * 72 : k < 12 ? 432 + (k - 6) * 171 : 1458 + (k - 12) * 72, k < 6 || k > 11 ? 7 : 18); hold1(VA.bell, new Uint16Array(a)); }
  /* and the net of the near ground: forty-five rings of sixty-five corners about the one in the middle, the widest first */
  const NET = 17280; { const a = new Uint16Array(NET), t = [0, 1, 65, 65, 1, 66]; for (let i = 0; i < NET; i++) { const q = i / 6 | 0; a[i] = (44 - (q >> 6)) * 65 + (q & 63) + t[i % 6]; } hold1(VA.ground, a); }
  const list = (n) => ({ a: new Float32Array(n), n: 0 }), L = { mark: list(20 * 768), flora: list(16 * 64), seed: list(8 * 64), spark: list(8 * 128) };
  const room = (l, k) => { if (l.a.length < l.n + k) { const a = new Float32Array(Math.max(l.n + k, l.a.length * 2)); a.set(l.a); l.a = a; } return l.a; };
  const T = {}, FBO = {}, made = (w, h, o) => { gl.activeTexture(gl.TEXTURE0); return G.tex(w, h, o); }, numbers = (w, h) => made(w, h, { internal: gl.RGBA32F, format: gl.RGBA, type: FL, nearest: true });
  /* textures of numbers stay where they are bound, each at a unit of its own; a new one is made at the first, which nothing is kept at */
  const UNIT = { uWho: 8, uSoil: 9, uGa: 10, uGb: 11, uFar: 12, uSeeds: 13, uG: 14, uMk: 15, uHair: 16, uForm: 17, uRay: 18, uDice: 19, uWide: 20 }, keep = (unit, t) => { gl.activeTexture(gl.TEXTURE0 + unit); gl.bindTexture(gl.TEXTURE_2D, t); return t; };
  /* A: what is far off and stands still. S: the painting. D: details that are laid on after the brush. T: where a slice is painted small; U: drawn out as wide as the picture.
     G: its light, very small; E: what comes of that through the mist. H: the haze in front of it. B, C: how even it is about each pixel. P, Q: two prints. R, N: the paper */
  const PLAIN = {}, HALF = halves ? { internal: gl.RGBA16F, format: gl.RGBA, type: gl.HALF_FLOAT } : PLAIN, DEEP = { internal: gl.RGB10_A2, format: gl.RGBA, type: gl.UNSIGNED_INT_2_10_10_10_REV };
  function targets() {
    for (const k in FBO) if (!k[1]) { gl.deleteFramebuffer(FBO[k]); gl.deleteTexture(T[k]); }
    for (const [k, w, h, o] of [['A', W, H, PLAIN], ['S', W, H, PLAIN], ['D', W, H, PLAIN], ['T', W, H, PLAIN], ['U', W, H, PLAIN], ['G', GW, GH, PLAIN], ['E', GW, GH, HALF], ['H', HW, HH, HALF], ['B', W, H, HALF], ['C', W, H, HALF], ['P', W, H, DEEP], ['Q', W, H, DEEP], ['R', W, H, PLAIN], ['N', W, H, { internal: gl.RG8, format: gl.RG }]]) { T[k] = made(w, h, o); FBO[k] = G.fbo(T[k]); }
    for (let i = 0; i <= COLS; i++) XS[i] = Math.round(i * W / COLS); for (let j = 0; j <= ROWS; j++) YS[j] = Math.round(j * H / ROWS);
    fbo = 0; prints = 0; stamp++; whole2 = 2; far.pal = null;
    for (let j = 0, o = 0; j < VH; j++) for (let i = 0; i < VW; i++, o++) { const X = (i + 0.5) * W / VW, Y = (j + 0.5) * H / VH; wisp[o] = 0.55 + 0.45 * vn(X * 0.021 + 3, Y * 0.021); wisps[o] = 0.5 + 0.5 * vn(X * 0.0072 + 3, Y * 0.024); }
  }
  T.none = made(1, 1, { data: new Uint8Array(4) });
  const VW = 96, VH = 60, veil = new Uint8Array(VW * VH * 4), wisp = new Float32Array(VW * VH), wisps = new Float32Array(VW * VH); T.veil = made(VW, VH, { data: veil });
  /* how wide each plant of the plate is on its way up: it is cut out along that. plants: which row is whose, and what it says */
  const plants = new Map(Object.values(FLORA).map((f, i) => [f.uv, { row: i, wide: f.wide }])); keep(UNIT.uWide, made(12, plants.size, { internal: gl.RG8, format: gl.RG, nearest: true, data: Uint8Array.from(Object.values(FLORA).flatMap((f) => f.wide.map((v, i) => (i & 1 ? Math.ceil(v * 2.55) : Math.floor(v * 2.55))))) }));
  /* pictures of the world (the φ's paint, the plants), fetched once and handed to the painter when they are there */
  const pics = {};
  function picture(name, src) {
    return pics[name] || (pics[name] = { t: null, come: U.bitmap(src, { pre: true }).then((im) => { if (dead || gl.isContextLost()) return; gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true); pics[name].t = made(0, 0, { src: im, mip: true }); gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false); if (im.close) im.close(); wake = true; }).catch(() => {}) });
  }
  /* the φ as it stands now, as a mask */
  let maskD = '';
  function sealMask() {
    const d = V.phi.path(); if (d === maskD && T.mask) return T.mask; maskD = d;
    if (T.mask) gl.deleteTexture(T.mask); gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true); T.mask = made(0, 0, { src: V.phi.mask(512, d || V.phi.open), mip: true, internal: gl.R8, format: gl.RED }); gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false); return T.mask;
  }

  /* ---------- the land's height about home, for the near ground: every place lies in it ---------- */
  const LOW = { x: cam.x - 23, z: cam.z - 23, size: 46 };
  {
    const n = 256, a = new Float32Array(n * n), k = LOW.size / n; for (let j = 0; j < n; j++) { const wz = LOW.z + (j + 0.5) * k; for (let i = 0; i < n; i++) a[j * n + i] = ground(LOW.x + (i + 0.5) * k, wz); if (j % 6 === 5) yield; }
    keep(UNIT.uG, made(n, n, { internal: gl.R16F, format: gl.RED, type: FL, data: a })); yield;
  }

  /* ---------- the field seen from home, sown as the garden sows it ---------- */
  const LAYOUTS = {
    wide: { home: { x: 0.02, y: 0.34, z: 0, yaw: 0.02, pitch: 0.035, roll: -0.03, zf: 1.6, ap: 1 }, dands: [[-0.27, 1.2, 0.27], [0.42, 1.7, 0.28], [1.5, 2.6, 0.29], [-1.5, 2.3, 0.28]] },
    narrow: { home: { x: 0.02, y: 0.42, z: -0.2, yaw: -0.26, pitch: -0.012, roll: -0.026, zf: 1.15, ap: 1 }, dands: [[-0.335, 0.513, 0.22], [-0.114, 0.965, 0.25], [-0.481, 1.684, 0.3], [-0.697, 1.213, 0.28]], lush: [0.5, 0.6] },
  };
  /* what grows too far off to be tufts: 3600 strokes, sown once: where, and ten times which of six tones each has, and half its length */
  const FAR = 3600;
  { const R = rng(23), a = new Float32Array(256 * 15 * 4); for (let i = 0; i < FAR; i++) { const z = 1 / mix(1 / 12, 1 / 420, R()), x = (R() - 0.5) * 2 * (1.1 * z + 2), lit = clamp(0.5 + (vn(x * 0.2, z * 0.2) - 0.5) * 0.9 + (R() - 0.5) * 0.3, 0, 1); a.set([x, ground(x, z), z, clamp((lit * 6) | 0, 0, 5) * 10 + (0.3 + R() * 0.6) * 0.5], i * 4); if (i % 700 === 699) yield; }
    keep(UNIT.uFar, made(256, 15, { internal: gl.RGBA32F, format: gl.RGBA, type: FL, nearest: true, data: a })); }
  const tuft = (x, z, cell, hgt, seed, more) => { const y = ground(x, z); return Object.assign({ x, z, y, cell, hgt, seed: seed & 0xffffff, lit: clamp(0.5 + (y - rise(x, z)) * 11 + (vn(x * 3.1, z * 3.1) - 0.5) * 0.5, 0, 1), lay: 0, tx: 0, ty: 1, tz: 0 }, more); };
  function* sowHome(name) {
    const LAY = LAYOUTS[name], h0 = LAY.home, R = rng(11), out = [], clocks = [];
    const add = (x, z, cell, k = 1) => { const n = 0.5 + 0.5 * vn(x * 0.4 + 11, z * 0.4), hgt = (0.09 + 0.19 * R()) * (0.68 + 0.55 * n) * k; out.push(tuft(x, z, cell, hgt, (R() * 1e9) | 0)); };
    for (let z = h0.z + 0.1; z < 15;) {                       /* rows of tufts, wider and sparser away from the camera */
      const dz = z - h0.z, cell = 0.045 + 0.042 * dz, w = 1.4 + 1.0 * dz, k = dz < 0.7 ? mix(0.62, 1, smooth(0.1, 0.7, dz)) : 1;
      for (let x = -w; x < w; x += cell) add(h0.x + x + (R() - 0.5) * cell, z + (R() - 0.5) * cell, cell, k);
      z += cell; yield;
    }
    const [lx, lz] = LAY.lush || [0.8, 0.95], zb = LAY.lush ? lz - 0.05 : 0.9, ze = LAY.lush ? lz + 0.05 : 1;
    for (const [dx, dz, dh] of LAY.dands) for (let z = Math.max(dz - zb, h0.z + 0.45); z < dz + ze; z += 0.05) { for (let x = dx - lx; x < dx + lx; x += 0.05) {
      const k = Math.hypot((x - dx) / lx, (z - dz) / lz); if (k < 1 && R() < 0.92 - 0.45 * k) add(x + (R() - 0.5) * 0.05, z + (R() - 0.5) * 0.05, 0.05, mix(1.75, 1.05, k));
      const l = out[out.length - 1]; if (l) l.hgt = Math.min(l.hgt, dh * 1.55);
    } yield; }
    for (const [dx, dz, dh] of LAY.dands) {
      let ux = dx - h0.x, uz = dz - h0.z; const ul = Math.hypot(ux, uz); ux /= ul; uz /= ul;
      for (let i = 0; i < 14; i++) { const t = 0.04 + R() * 0.28, sd = (R() - 0.5) * 0.24, cell = 0.035 + R() * 0.02, hgt = dh * (1.02 + R() * 0.4); out.push(tuft(dx - ux * t + uz * sd, dz - uz * t - ux * sd, cell, hgt, (R() * 1e9) | 0)); }
      for (let i = 0; i < 6; i++) { const a = R() * 6.283, r = 0.07 + R() * 0.15, hgt = dh * (0.8 + R() * 0.3); out.push(tuft(dx + Math.sin(a) * r, dz + Math.cos(a) * r, 0.04, hgt, (R() * 1e9) | 0)); }
    }
    for (let i = 0; i < 110; i++) { const z = 1 / mix(1 / 1.6, 1 / 30, R()), x = h0.x + (R() - 0.5) * 2 * (0.9 * z + 0.6), h = 0.12 + R() * 0.12, r = 0.01 + R() * 0.006; if (i % 4 === 1) clocks.push({ x, z, y: ground(x, z), h, r }); }
    for (const t of out) { const dz = Math.hypot(t.x - h0.x, t.z - h0.z); if (dz < 0.95) t.hgt = Math.min(t.hgt, mix((h0.y - 0.05) / 1.15, h0.y + 0.06, smooth(0.55, 0.95, dz))); }
    yield; return { tufts: out, clocks, pose: h0 };
  }

  /* grass that would hide something seen from where the camera is now: what stands nearer than z, within r pixels of X,
     keeps its tips under Y (some of it does not: a clearing is never clean). R: dice */
  function clearing(tufts, X, Y, r, z, R, keep = 0.16) {
    basis(cam); for (const u of tufts) { if (!project(u.x, u.y, u.z) || P.z > z || Math.abs(P.x - X) > r * 1.6) continue; if (R() < keep) continue; const w = 1 - smooth(r, r * 1.6, Math.abs(P.x - X)), top = P.y - u.hgt * P.s * 1.02; if (top < Y) u.hgt = mix(u.hgt, Math.max(0.03, (P.y - Y) / P.s / 1.02 * (0.8 + 0.3 * R())), w); }
  }

  /* room for a plant that is to be seen whole, r wide on both sides of X: the tufts nearer than z that stand beside it lean away
     from it, the ones right in front of it keep their tips under Y. Where the blades of a tuft can get to: see GROW.
     uneven: how far below Y some of them stay; keep: how many do not care */
  function bare(tufts, X, Y, r, z, R, uneven, keep = 0) {
    basis(cam); for (const u of tufts) {
      if (!project(u.x, u.y, u.z) || P.z > z) continue; const s = P.s, c = u.cell * s * 0.6, h = Math.max(1, u.hgt * s * 1.15), dx = P.x - X, left = dx < 0, lay = u.lay, gap = Math.abs(dx) - r, low = Y + R() * uneven, most = left ? 0.56 : 0.22;
      if (P.y - h > low || R() < keep || gap > c + h * Math.max(0, Math.sin(left ? most + lay : most - lay))) continue;
      if (gap > c * 0.3) { const c1 = Math.min(c, gap * 0.8), q = Math.asin(clamp((gap - c1) / h, 0, 1)); u.cell *= c1 / c; u.lay = left ? q - most : most - q; } else u.hgt = Math.max(0.015, (P.y - low) / s / 1.15);
    }
  }

  /* ---------- the beds: what has been sown, as numbers, three texels a tuft, on the card once and for all ---------- */
  /* a field: { tufts, clocks, k }: k is how far it has grown. Once it is laid its tufts are let go */
  const soil = { t: null, rows: 0, n: 0, beds: [] };
  function lay(fd) {
    const n = fd.tufts.length, a = new Float32Array(Math.ceil(n / 256) * 768 * 4); fd.tufts.forEach((u, i) => { const o = i * 12; a[o] = u.x; a[o + 1] = u.y; a[o + 2] = u.z; a[o + 3] = u.cell; a[o + 4] = u.hgt; a[o + 5] = u.lit; a[o + 6] = u.lay; a[o + 7] = u.seed; a[o + 8] = u.tx; a[o + 9] = u.ty; a[o + 10] = u.tz; });
    fd.a = a; fd.n = n; fd.tufts = null; bins.stale = true; const rows = a.length / 3072; if (!rows) return fd;
    if (!soil.beds.includes(fd) || rows > fd.rows) {
      soil.beds = soil.beds.filter((q) => q !== fd).concat(fd); fd.at = soil.n; fd.rows = rows; soil.n += rows;
      if (soil.n > soil.rows) { soil.rows = Math.max(96, soil.rows, soil.beds.reduce((s, q) => s + q.rows, 0) + 24); if (soil.t) gl.deleteTexture(soil.t); soil.t = keep(UNIT.uSoil, numbers(768, soil.rows)); soil.n = 0; for (const q of soil.beds) { q.at = soil.n; soil.n += q.rows; send(q); } return fd; }
    }
    send(fd); return fd;
  }
  const send = (fd) => { keep(UNIT.uSoil, soil.t); gl.texSubImage2D(gl.TEXTURE_2D, 0, 0, fd.at, 768, fd.a.length / 3072, gl.RGBA, FL, fd.a); };
  /* seeds, two texels each: where on a head each sits and its dice, its turn and when it flies. One row for a head: the first ones for those in the meadow, the others for a place's */
  const heads = keep(UNIT.uSeeds, numbers(512, 72));
  function sowHead(seeds, row) {
    const n = seeds.length, a = new Float32Array(2048), v = new Float32Array(n * 4); seeds.forEach((s, i) => { a.set([s.x, s.y, s.z, s.tw, s.ph, s.off], i * 8); v.set([s.x, s.y, s.z, s.off], i * 4); });
    keep(UNIT.uSeeds, heads); gl.texSubImage2D(gl.TEXTURE_2D, 0, 0, row, 512, 1, gl.RGBA, FL, a); return { row, n, v, cut: NaN, on: 0, x: 0, y: 0, z: 0 };
  }

  /* ---------- the wind that crosses the field, and what else moves the grass ---------- */
  const gusts = [];   /* { x, z, dx, dz, t, speed, wide, k, spread, life } : a front travelling from (x, z) along (dx, dz), or away from it on all sides (ring) */
  const hand = { x: 0, y: 0, k: 0, r: 90, vx: 0 };      /* the pointer, in the picture's pixels: it parts the grass like a hand */
  let partAt = null;                    /* { x, z, k } a plant that is being shown: the grass in front of it leans aside */
  let fires = [], ahead = 0;            /* the fireflies whose light falls on the grass; how much later the picture is than now, in seconds */

  /* ---------- which blades are seen, and in what order they are painted ---------- */
  /* Tufts are sorted into the slices they stand in, and those of the φ's own slice that stand in front of it into one more (NB). This is done
     again only when the camera has gone a few millimetres, or something has grown; where a blade stands on the picture the card works out itself */
  const COLS = 32, top = new Float32Array(COLS);   // how high the picture is painted in each of its columns
  const bins = { stale: true, max: 0, who: null, slot: new Uint8Array(4096), id: new Uint32Array(4096), n: new Int32Array(NB + 1), first: new Int32Array(NB + 1), tufts: new Int32Array(NB + 1), s: new Float64Array(NB + 1), box: new Float32Array(4 * NB + 4), tops: new Float32Array((NB + 1) * COLS), key: new Float64Array(24), rows: 0 };
  function sort(fields) {
    const K = bins.key, zs = sealIn ? sealIn.z : 0, now = [cam.x, cam.y, cam.z, cam.yaw * 2, cam.pitch * 2, cam.roll * 2, zs * 1e3, W, H, F, CY]; for (const f of fields) now.push(f.a && f.k > 0.01 ? f.k * 1e3 + f.at * 1e4 : 0);
    let same = !bins.stale; for (let i = 0; i < K.length; i++) if (Math.abs((now[i] || 0) - K[i]) > 0.004) same = false; if (same) return; for (let i = 0; i < K.length; i++) K[i] = now[i] || 0; bins.stale = false;
    const st = steepOf(), is = sealIn ? slice(zs) : -1, { n, first, tufts, s: sum, box, tops } = bins, per = COLS / W; let m = 0, all = 0; n.fill(0); tufts.fill(0); sum.fill(0); tops.fill(1e9); for (let i = 0; i <= NB; i++) { box[i * 4] = box[i * 4 + 1] = 1e9; box[i * 4 + 2] = box[i * 4 + 3] = -1e9; }
    const { x: cx, y: cy, z: cz } = cam, { fx, fy, fz, rx, rz, ux, uy, uz, cr, sr } = B, flat = mix(0.35, 1.6, st) * 0.65;
    fields.forEach((fd, f) => {
      const a = fd.a, k = fd.k; if (!a || k <= 0.01) return; if (bins.slot.length < m + fd.n) { const g = Math.max(m + fd.n, bins.slot.length * 2), s1 = new Uint8Array(g), i1 = new Uint32Array(g); s1.set(bins.slot); i1.set(bins.id); bins.slot = s1; bins.id = i1; }
      const slot = bins.slot, id = bins.id, id0 = fd.at * 256;
      for (let i = 0, o = 0; i < fd.n; i++, o += 12) {
        const dx = a[o] - cx, dy = a[o + 1] - cy, dz = a[o + 2] - cz, z = dx * fx + dy * fy + dz * fz; if (z < 0.03) continue;
        const s = F / z, px = (dx * rx + dz * rz) * s, py = -(dx * ux + dy * uy + dz * uz) * s, x = CX + px * cr - py * sr, y = CY + px * sr + py * cr, r = a[o + 4] * k * s * 1.3;
        if (x < -r - 30 || x > W + r + 30 || y - r > H + 10 || (st < 0.5 ? y < -r : y + r < -10)) continue;
        let b = 0; while (b < NB - 1 && z >= SLICES[b + 1]) b++; if (b === is && z < zs) b = NB;
        const c = a[o + 3] * s * 0.75, j = clamp(Math.floor(c / 6.5 + 0.5), 2, 9), q = b * 4, w = r + c, up = y - r, down = y + c * flat + r * (0.3 + st); slot[m] = b << 4 | j; id[m++] = (id0 + i) << 8 | f << 4; n[b] += j; all += j; tufts[b]++; sum[b] += s;
        if (x - w < box[q]) box[q] = x - w; if (x + w > box[q + 2]) box[q + 2] = x + w; if (up < box[q + 1]) box[q + 1] = up; if (down > box[q + 3]) box[q + 3] = down;
        for (let e = Math.max(0, (x - w) * per | 0), l = Math.min(COLS - 1, (x + w) * per | 0); e <= l; e++) if (up < tops[b * COLS + e]) tops[b * COLS + e] = up;
      }
    });
    if (all > bins.max) {   // textures with a texel for every blade
      const rows = Math.ceil(Math.max(all * 1.2, 24576) / 256); bins.max = rows * 256; bins.who = new Uint32Array(bins.max); for (const t of ['who', 'ga', 'gb']) if (T[t]) gl.deleteTexture(T[t]);
      T.who = keep(UNIT.uWho, made(256, rows, { internal: gl.R32UI, format: gl.RED_INTEGER, type: gl.UNSIGNED_INT, nearest: true })); if (whole) { if (bins.fbo) gl.deleteFramebuffer(bins.fbo); T.ga = keep(UNIT.uGa, numbers(256, rows)); T.gb = keep(UNIT.uGb, numbers(256, rows)); bins.fbo = G.fbo([T.ga, T.gb]); fbo = 0; }
    }
    let at = 0; for (let i = 0; i <= NB; i++) { first[i] = at; at += n[i]; }
    const to = Int32Array.from(first), { who, slot, id } = bins; for (let i = 0; i < m; i++) { const b = slot[i] >> 4, j = slot[i] & 15; let o = to[b]; for (let k = 0; k < j; k++) who[o++] = id[i] | k; to[b] = o; }
    bins.rows = Math.ceil(all / 256); if (bins.rows) { keep(UNIT.uWho, T.who); gl.texSubImage2D(gl.TEXTURE_2D, 0, 0, 0, 256, bins.rows, gl.RED_INTEGER, gl.UNSIGNED_INT, who.subarray(0, bins.rows * 256)); }
  }
  /* what the grass is in at the moment, for the program that makes it grow */
  const grown = new Float32Array(8), gustA = new Float32Array(144), fireA = new Float32Array(128); let stirred = false;
  function eye(u) { num4(u.uEye, cam.x, cam.y, cam.z, F); num4(u.uMid, CX, CY, B.cr, B.sr); num3(u.uFw, B.fx, B.fy, B.fz); num3(u.uRt, B.rx, B.ry, B.rz); num3(u.uUp, B.ux, B.uy, B.uz); }
  function weather(u) {
    const st = steepOf(); eye(u); num3(u.uAir, tau, st, mix(0.35, 1.6, st)); gl.uniform1fv(u.uGrown, grown); if (!stirred) return;
    const p = partAt, n = Math.min(12, gusts.length), f = Math.min(32, fires.length); num4(u.uHand, hand.x, hand.y, hand.r, hand.k); num4(u.uPart, p ? p.x : 0, p ? p.z : 0, p ? p.k : 0, hand.vx); int1(u.uGusts, n); int1(u.uFires, f);
    for (let i = 0, o = 0; i < n; i++, o += 12) { const g = gusts[gusts.length - n + i]; gustA[o] = g.x; gustA[o + 1] = g.z; gustA[o + 2] = g.dx; gustA[o + 3] = g.dz; gustA[o + 4] = g.t + ahead; gustA[o + 5] = g.speed; gustA[o + 6] = g.wide; gustA[o + 7] = g.k; gustA[o + 8] = g.ring ? 0 : g.spread; gustA[o + 9] = g.life; gustA[o + 10] = g.seed; gustA[o + 11] = g.ring ? 0 : g.sx; } if (n) gl.uniform4fv(u.uGust, gustA);
    for (let i = 0; i < f; i++) { const q = fires[i]; fireA[i * 4] = q.x; fireA[i * 4 + 1] = q.y; fireA[i * 4 + 2] = q.z; fireA[i * 4 + 3] = q.b; } if (f) gl.uniform4fv(u.uFire, fireA);
  }

  /* ---------- the pen ---------- */
  /* Everything is put down first, in order (ops), and painted afterwards (run). What is out of focus is painted small and laid back up:
     what goes there together is a group (soft), and it knows which squares of the picture it reaches (on), so that no more is laid back than was painted.
     detail: the squares that need more than the brush: 1 where something came painted already, 2 where details are laid on, 3 for both; wet: those the brush goes over at all; lives: the parts of the picture with something in
     the air; brushed: those where that is painted with the brush of the picture */
  const ROWS = 20, XS = new Int32Array(COLS + 1), YS = new Int32Array(ROWS + 1), detail = new Uint8Array(COLS * ROWS), wet = new Uint8Array(COLS * ROWS), ops = [], lives = [], brushed = []; let at = null, penSc = 1, living = false, told = false;
  const squares = (on, x0, y0, x1, y1, g, v = 1) => { const w = W / COLS, h = H / ROWS, l = Math.min(COLS - 1, Math.floor((x1 + g) / w)), e = Math.min(ROWS - 1, Math.floor((y1 + g) / h)); for (let j = Math.max(0, Math.floor((y0 - g) / h)); j <= e; j++) for (let i = Math.max(0, Math.floor((x0 - g) / w)); i <= l; i++) on[j * COLS + i] |= v; };
  const touch = (x0, y0, x1) => { for (let c = Math.max(0, x0 * COLS / W | 0), l = Math.min(COLS - 1, x1 * COLS / W | 0); c <= l; c++) if (y0 < top[c]) top[c] = y0; };
  /* a part of what is put down, as a box: which squares it is in, and how high it stands. What is long or bent says it piece by piece */
  const cover = (x0, y0, x1, y1, fine = at.fine || at.dst === 'D') => { if (told) return; const g = at.g; if (at.on) squares(at.on, x0, y0, x1, y1, g); if (living) return; squares(wet, x0, y0, x1, y1, g + 12); if (fine) squares(detail, x0, y0, x1, y1, g + 2, at.dst === 'D' ? 2 : 1); if (at.dst !== 'A') touch(x0 - g, y0 - g, x1 + g); };
  const reach = (x0, y0, x1, y1, whole = true) => { if (told) return; const g = at.g + 2; if (whole) cover(x0, y0, x1, y1); if (living) (at.brush ? brushed : lives).push([x0 - g, y0 - g, x1 + g, y1 + g]); if (x0 < at.x0) at.x0 = x0; if (y0 < at.y0) at.y0 = y0; if (x1 > at.x1) at.x1 = x1; if (y1 > at.y1) at.y1 = y1; };
  function op(kind, stride) { const n = L[kind].n / stride, o = ops[ops.length - 1]; if (o && o.kind === kind && o.first + o.n === n) o.n++; else ops.push({ kind, first: n, n: 1 }); }
  function gPrim(a, b, c, d, r, g, bl, al, w, a1, st, type) {
    const l = L.mark, p = room(l, 20), o = l.n;
    p[o] = a; p[o + 1] = b; p[o + 2] = c; p[o + 3] = d; p[o + 4] = w; p[o + 5] = a1; p[o + 6] = st; p[o + 7] = type; p[o + 8] = r / 255; p[o + 9] = g / 255; p[o + 10] = bl / 255; p[o + 11] = al; p[o + 16] = 2;
    op('mark', 20); l.n += 20; if (type) reach(a - c, b - c, a + c, b + c); else reach(Math.min(a, c) - w, Math.min(b, d) - w, Math.max(a, c) + w, Math.max(b, d) + w);
  }
  const pen = {
    get sc() { return penSc; },
    /* many small strokes that all lie in one box, which says for all of them where they are */
    within(x0, y0, x1, y1, fn) { reach(x0, y0, x1, y1); told = true; fn(); told = false; },
    seg(x0, y0, x1, y1, w, r, g, b, a) { gPrim(x0, y0, x1, y1, r, g, b, a, w, 0, 0, 0); },
    disc(x, y, rad, r, g, b, a0, a1 = a0, st = 1) { gPrim(x, y, rad, 0, r, g, b, a0, 0, a1, st, 1); },
    /* a stroke through three points, wide w0 at its foot and w1 at its end; c and e its two colours; leaf: 0 a stem, or
       where along it a leaf is widest (1 the middle, less is nearer its foot); side: which side the light is on; square:
       how bluntly a leaf ends (.8 a blade, .2 nearly a strip) */
    ribbon(x0, y0, x1, y1, x2, y2, w0, w1, c, e, a = 1, leaf = 0, side = -1, rim = 1, square = 0) {
      const l = L.mark, p = room(l, 20), o = l.n, w = Math.max(w0, w1);
      p[o] = x0; p[o + 1] = y0; p[o + 2] = x1; p[o + 3] = y1; p[o + 4] = x2; p[o + 5] = y2; p[o + 6] = w0; p[o + 7] = w1; p[o + 8] = c[0] / 255; p[o + 9] = c[1] / 255; p[o + 10] = c[2] / 255; p[o + 11] = a; p[o + 12] = e[0] / 255; p[o + 13] = e[1] / 255; p[o + 14] = e[2] / 255; p[o + 15] = rim; p[o + 16] = leaf ? 1 : 0; p[o + 17] = leaf || 1; p[o + 18] = side; p[o + 19] = square;
      const l0 = Math.min(x0, x1, x2), t0 = Math.min(y0, y1, y2), r0 = Math.max(x0, x1, x2), b0 = Math.max(y0, y1, y2), n = Math.min(6, Math.ceil(Math.max(r0 - l0, b0 - t0) * COLS / W)); op('mark', 20); l.n += 20; reach(l0 - w, t0 - w, r0 + w, b0 + w, n < 2);
      if (n > 1) for (let i = 1, a = x0, b = y0; i <= n; i++) { const t = i / n, u = mix(mix(x0, x1, t), mix(x1, x2, t), t), v = mix(mix(y0, y1, t), mix(y1, y2, t), t); cover(Math.min(a, u) - w, Math.min(b, v) - w, Math.max(a, u) + w, Math.max(b, v) + w); a = u; b = v; }
    },
    /* a plant from the plate: its foot (x, y), where its top is from there (ux, uy), half its width, how far it leans, the
       rectangle of the plate [u0, v0, u1, v1], and how it is seen: flip, light, fog, shade at its foot */
    flora(x, y, ux, uy, hw, lean, r, o = {}) {
      const l = L.flora, p = room(l, 16), who = plants.get(r), f = o.flip ? -1 : 1, wide = who && who.wide, i = l.n, k = Math.abs(lean) * Math.hypot(ux, uy) + hw; p[i] = x; p[i + 1] = y; p[i + 2] = ux; p[i + 3] = uy; p[i + 4] = hw; p[i + 5] = lean; p[i + 6] = f * (who ? who.row + 2 : 1); p[i + 7] = o.a === undefined ? 1 : o.a; p[i + 8] = r[0]; p[i + 9] = r[1]; p[i + 10] = r[2]; p[i + 11] = r[3]; p[i + 12] = o.lit === undefined ? 1 : o.lit; p[i + 13] = o.fog || 0; p[i + 14] = o.shade || 0; p[i + 15] = o.warm || 0;
      op('flora', 16); l.n += 16; reach(Math.min(x, x + ux) - k, Math.min(y, y + uy) - k, Math.max(x, x + ux) + k, Math.max(y, y + uy) + k, false);
      /* where it is, piece by piece: between which places of its way up, and how wide it is there */
      const fine = at.fine || at.dst === 'D' || at.sharp; for (let i = 0; i < 6; i++) {
        let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9; for (let c = i * 2, e = Math.min(c + 2, 11); c <= e; c++) for (let s = 0; s < 2; s++) {
          const t = c / 11, q = lean * t * t, v = t - 0.5 * lean * q, gx = ux * (1 - lean * lean * t) - uy * 2 * lean * t, gy = uy * (1 - lean * lean * t) + ux * 2 * lean * t, w = ((wide ? wide[c * 2 + s] : s * 100) / 50 - 1) * f * hw / (Math.hypot(gx, gy) || 1), X = x + ux * v - uy * q - gy * w, Y = y + uy * v + ux * q + gx * w;
          if (X < x0) x0 = X; if (X > x1) x1 = X; if (Y < y0) y0 = Y; if (Y > y1) y1 = Y; }
        cover(x0 - 2, y0 - 2, x1 + 2, y1 + 2, fine);
      }
    },
    curve(x0, y0, cx, cy, x1, y1, w, r, g, b, a) { pen.ribbon(x0, y0, cx, cy, x1, y1, w, w, [r, g, b], [r, g, b], a, 0, -1, 0); },
    /* a seed in the air: a dark body, a fan of white hairs, darker against a bright sky (k); out of focus, a soft round light */
    seed(x, y, s, rot, a, k = 0) { const l = L.seed, p = room(l, 8), o = l.n, r = Math.max(1, s); p[o] = x; p[o + 1] = y; p[o + 2] = s; p[o + 3] = rot; p[o + 4] = a; p[o + 5] = k; op('seed', 8); l.n += 8; reach(x - r, y - r, x + r, y + r); },
    /* lights on the finished print: x, y, the size of the point, colour, how bright. They reach no farther than one can see them */
    spark(x, y, r, c, a) {
      if (a < 0.002) return; const R = Math.max(r * 9, 6), g = Math.max(r + 1.5, Math.min(R * 1.6, R * Math.max(0.47 * Math.sqrt(Math.max(0, Math.log(a * 210))), 0.5 * Math.log(Math.max(1, a * 110))))), l = L.spark, p = room(l, 8), o = l.n;
      p[o] = x; p[o + 1] = y; p[o + 2] = g; p[o + 3] = r; p[o + 4] = c[0] / 255; p[o + 5] = c[1] / 255; p[o + 6] = c[2] / 255; p[o + 7] = a; l.n += 8; if (!living) touch(x - g, y - g, x + g);
    },
    /* something with a program of its own; box: how far it reaches [x0, y0, x1, y1], if that does not follow from its measures; all: it covers everything, and comes painted already */
    own(o) { const b = o.box || (EXTENT[o.kind] ? EXTENT[o.kind](o) : [0, 0, W, H]); ops.push(o); reach(b[0], b[1], b[2], b[3]); if (o.all) wet.fill(0); if (at.sharp) squares(detail, b[0], b[1], b[2], b[3], 2); },
    /* what the shadows of plants fall on: [x, y, w, h], or null for everywhere */
    clip(r) { ops.push({ kind: 'clip', r }); },
  };
  /* how far those with a program of their own reach: a box turned about (x, y), as an upright one */
  const around = (x, y, turn, x0, y0, x1, y1) => { const c = Math.cos(turn), s = Math.sin(turn), X = [], Y = []; for (const u of [x0, x1]) for (const v of [y0, y1]) { X.push(x + u * c - v * s); Y.push(y + u * s + v * c); } return [Math.min(...X), Math.min(...Y), Math.max(...X), Math.max(...Y)]; };
  const EXTENT = {
    sheet: (o) => { const g = o.grow || 40 * PR; return around(o.x, o.y, o.turn || 0, -o.w / 2 - g, -o.h / 2 - g, o.w / 2 + g, o.h / 2 + g); },
    print: (o) => { const m = o.shape === 3 ? 4 + 0.09 * Math.max(o.a, o.b) : 4, p = o.pin; return around(p[0], p[1], p[2], o.x - p[0] - o.a - m, o.y - p[1] - o.b - m, o.x - p[0] + o.a + m, o.y - p[1] + o.b + m); },
    leaf: (o) => { const g = 34 * PR / 0.62, w = o.wide + g + Math.abs(o.rise || 0) + Math.abs(o.droop || 0); return around(o.x, o.y, o.turn, -g, -w, o.long + g, w); },
    bell: (o) => [o.x - o.long * 1.2, o.y - o.long * 0.6, o.x + o.long * 1.2, o.y + o.long * 1.3],
  };
  /* one group: how soft it is; dst: where it goes; fine: what is small there keeps its shape, no second brush goes over it; brush: of what is in
     the air, that it is painted like the picture it flies through */
  function soft(dst, blur, fn, { fine = false, brush = false } = {}) {
    const f = clamp(blur / 1.6, 1, 14), k = f <= 1.15 ? 1 : f, o = { kind: 'soft', k, dst, fine: !!fine, brush: brush && k === 1, sharp: k === 1 && dst !== 'D', g: k > 1 ? 2.5 * k + 1 : 1, x0: 1e9, y0: 1e9, x1: -1e9, y1: -1e9, on: k > 1 ? new Uint8Array(COLS * ROWS) : null }, from = ops.length;
    ops.push(o); at = o; penSc = 1 / k; fn(pen); at = null; penSc = 1; const m = 1.5 * k + 1; o.x0 = Math.max(0, o.x0 - m); o.y0 = Math.max(0, o.y0 - m); o.x1 = Math.min(W, o.x1 + m); o.y1 = Math.min(H, o.y1 + m);
    if (o.x1 <= o.x0 || o.y1 <= o.y0) { ops.length = from; return null; }
    ops.push({ kind: 'done', o }); return [o.x0 - o.g, o.y0 - o.g, o.x1 + o.g, o.y1 + o.g];
  }

  /* ---------- dandelions ---------- */
  function clock(x, z, h, r, seed, o) {
    const R = rng(seed), all = 140, rot = R() * 6.28, side = seed % 2 ? 0.62 : -0.56; let seeds = [];
    for (let i = 0; i < all; i++) { const yy = 1 - (2 * (i + 0.5)) / all, rad = Math.sqrt(1 - yy * yy), th = i * 2.39996 + R() * 0.3 + rot; seeds.push({ x: Math.cos(th) * rad, y: yy, z: Math.sin(th) * rad, off: 2, L: 0.4 + R() * 0.85, lift: 0.1 + R() * 0.45, sp: (R() - 0.5) * 2, ph: R() * 6.28, tw: R() }); }
    seeds = seeds.filter((s) => s.tw < 0.93 && !(s.tw > 0.45 && Math.hypot(s.x - side, s.y - 0.70) < 0.36)); const n = seeds.length;   /* a few have flown already */
    const d = Object.assign({ x, z, y: ground(x, z), h, r, seeds, g: 0, wx: 0.95, wz: 0.3, take: 0.36 }, o);
    /* the gust takes the seeds on the windward half, the highest first; the rest stay */
    const score = seeds.map((s, i) => ({ i, v: s.x * d.wx + s.z * d.wz + s.y * 0.35 + (rng(i * 7 + 3)() - 0.5) * 0.7 })).sort((a, b) => b.v - a.v), take = Math.round(n * d.take);
    score.slice(0, take).forEach((q, k) => { seeds[q.i].off = 0.12 + (k / take) * 0.72 + (k > take * 0.9 ? 0.12 : 0); });
    return d;
  }
  const headAt = (d) => { const lean = 0.017 * (smooth(0.1, 0.32, d.g) - 0.38 * smooth(0.45, 1, d.g)) + 0.004 * Math.sin(tau * 1.3 + d.x * 3) + wind(d.x, d.z, tau) * 0.008; return { x: d.x + d.wx * lean, y: d.y + d.h - Math.abs(lean) * 0.25, z: d.z + d.wz * lean }; };
  const travel = (d, s) => clamp((d.g - s.off) / 0.78, 0, 1);
  /* where its stalk goes, and how far off the nearer end of it is */
  function stemPts(d, hc) { if (!project(d.x, d.y, d.z)) return null; const bx = P.x, by = P.y, bz = P.z; if (!project(hc.x, hc.y, hc.z)) return null; return [bx, by, mix(bx, P.x, 0.1), mix(by, P.y, 0.62), P.x, P.y, Math.min(bz, P.z)]; }
  /* the seeds of a head as they are seen from where the camera is: for one that is not in the meadow but on the picture */
  function facing(seeds) { return seeds.map((s) => { const x = s.x * B.rx + s.z * B.rz, y = -(s.x * B.ux + s.y * B.uy + s.z * B.uz); return Object.assign({}, s, { x: x * B.cr - y * B.sr, y: x * B.sr + y * B.cr, z: s.x * B.fx + s.y * B.fy + s.z * B.fz }); }); }
  /* a head of seeds is a ball: every seed on it stands the way it grows, its stalk from the middle outward and at its end a small
     umbrella of hairs turned the same way, so that those at the rim are fans and those in front are stars (VS_HEAD). It is densest in
     the middle, one sees through it toward its edge, and it is white where the sun or the moon stands. h: what sowHead gave; cut: how
     far the wind has come; flat: its seeds are turned to us already */
  const gone = (h, cut) => { if (h.cut !== cut) { h.cut = cut; h.on = h.x = h.y = h.z = 0; for (let i = 0, v = h.v; i < v.length; i += 4) if (v[i + 3] >= cut) { h.on++; h.x += v[i]; h.y += v[i + 1]; h.z += v[i + 2]; } } return 1 - h.on / h.n; };
  function head(p, X, Y, R, h, cut, flat, k = 1) {
    const off = gone(h, cut); if (!h.on) { p.disc(X, Y, R * 0.10, 132, 126, 88, k, k, 0.6); return; }
    const big = R * p.sc, hairs = big < 7 ? 4 : big < 14 ? 7 : 11, body = (1 - off * 0.72) * (1 - smooth(0.50, 0.95, off)) * k, c = 1.1 / h.on * R, ax = flat ? h.x : h.x * B.rx + h.z * B.rz, ay = flat ? h.y : -(h.x * B.ux + h.y * B.uy + h.z * B.uz), cr = flat ? 1 : B.cr, sr = flat ? 0 : B.sr, mx = X + (ax * cr - ay * sr) * c, my = Y + (ax * sr + ay * cr) * c;
    p.disc(mx, my, R * 1.62, 252, 252, 230, 0.26 * body, 0.12 * body, 0.50); p.disc(mx, my, R * 1.02, 240, 243, 220, 0.90 * body, 0.60 * body, 0.60); p.disc(mx + R * 0.27, my + R * 0.31, R * 0.64, 176, 192, 140, mix(0.20, 0.42, night) * body, mix(0.13, 0.26, night) * body, 0.5);
    const seeds = (side) => ops.push({ kind: 'head', h, x: X, y: Y, r: R, w: 0.46 / p.sc, hairs, side, flat, a: k }); reach(X - R * 1.3, Y - R * 1.3, X + R * 1.3, Y + R * 1.3);
    seeds(1); p.disc(mx - R * 0.08, my - R * 0.10, R * 0.86, 255, 254, 236, 0.62 * body, 0.30 * body, 0.42);
    if (off > 0.02) for (let i = 0; i < 9; i++) { const a = i * 2.4, r = R * 0.075 * Math.sqrt(i / 9); p.disc(X + Math.cos(a) * r, Y + Math.sin(a) * r, Math.max(0.5 / p.sc, R * 0.04), 132, 126, 88, 0.85 * smooth(0.04, 0.5, off) * k); }
    seeds(0);
  }

  /* ---------- a picture: the slices, and what stands in each ---------- */
  const SUN = { yaw: -0.5, el: 0.1 }; let sunK = 1, moonK = 0, SUNP = null, HZ = 0.5, sealIn = null;
  const own = Array.from({ length: NB }, () => []), clocks = Array.from({ length: NB }, () => []);
  /* what is far off (the sky, the land, the ground, and all that stands beyond fifteen metres) keeps still while the camera does: it is
     painted into a texture of its own and laid under the rest. Painted again once the camera has gone so far that something in it would be
     a third of a pixel off, or its colours or its light are others; and once a second if something of a place's own stands there */
  const far = { due: true, pal: null, key: new Float64Array(12), guests: false, tau: 0 };
  function farther() {
    const K = far.key, q = F * 3, now = [cam.yaw * q, cam.pitch * q, cam.roll * W * 1.5, cam.x * F / 4, cam.y * F / 4, cam.z * F / 4, SUN.yaw * q, SUN.el * q, sunK * 300, moonK * 300, night * 300, grown[0] * 100 + grown[1] * 310 + grown[2] * 730]; let same = far.pal === pal && !(far.guests && Math.abs(tau - far.tau) > 0.4) && !far.again;
    for (let i = 0; i < 12; i++) if (Math.abs(now[i] - K[i]) > 1) same = false; far.due = !same; if (same) return; K.set(now); far.pal = pal; far.tau = tau; far.guests = far.again = false;
  }
  /* fields: the ones that have grown here, home first; later: how much later than now it is in this picture */
  function open(fields, later = 0) {
    basis(cam); ahead = later; sheet = null; ops.length = 0; detail.fill(0); wet.fill(1); for (const k in L) L[k].n = 0; HZ = 1 - horizon().y / H; for (let i = 0; i < NB; i++) own[i].length = clocks[i].length = 0;
    fields.forEach((f, i) => { grown[i] = f.k; }); sort(fields); farther();
    for (const fd of fields) if (fd.clocks && fd.k > 0.01) for (const u of fd.clocks) { if (!project(u.x, u.y, u.z) || P.x < -20 || P.x > W + 20) continue; const z = P.z, sx = P.x, sy = P.y; if (project(u.x + wind(u.x, u.z, tau) * 0.012, u.y + u.h * fd.k, u.z)) clocks[slice(z)].push(sx, sy, P.x, P.y, u.r * P.s); }
  }
  /* something of a place's own, at depth z: fn(pen) is called with what is painted at that depth. dst 'D': over the brush */
  function stand(z, fn, o = {}) { if (z >= SLICES[BACK]) far.guests = true; if (z >= 0.03 && (far.due || z < SLICES[BACK])) own[slice(z)].push({ z, fn, blur: o.blur, dst: o.dst || 'S', last: o.last, fine: o.fine }); }

  /* where the sun (or the moon) is on the picture */
  function sunlight() { const ce = Math.cos(SUN.el); SUNP = sunK > 0 && project(cam.x + Math.sin(SUN.yaw) * ce * 900, cam.y + Math.sin(SUN.el) * 900, cam.z + Math.cos(SUN.yaw) * ce * 900) ? { x: P.x, y: P.y } : null; }
  /* where the corners of the picture look, for each metre forward. Looking up there is no ground, looking down no sky */
  const corners = () => [[0, 0], [W, 0], [W, H], [0, H]].map(([x, y]) => { const c = ((x - CX) * B.cr + (y - CY) * B.sr) / F, d = (-(x - CX) * B.sr + (y - CY) * B.cr) / F; return [B.fx + B.rx * c - B.ux * d, B.fy + B.ry * c - B.uy * d, B.fz + B.rz * c - B.uz * d]; });
  /* how far to either side the near ground is seen, and how far off: so wide its net is opened, and all round where one sees what is straight below */
  function opened(l) {
    const sy = Math.sin(cam.yaw), cy = Math.cos(cam.yaw), TOP = 0.02; let side = 0, most = 0; const look = ([x, , z]) => { const f = x * sy + z * cy; most = Math.max(most, Math.hypot(x, z)); side = f > 0.02 ? Math.max(side, Math.abs(Math.atan2(x * cy - z * sy, f))) : Math.PI; };
    l.forEach((v, i) => { const w = l[(i + 1) % 4], a = v[1] - TOP, b = w[1] - TOP; if (a <= 0) look(v); if (a * b < 0) look(v.map((q, k) => mix(q, w[k], a / (a - b)))); }); return [Math.min(Math.PI, side + 0.02), most * NEAR_LAND * 1.02];
  }
  function skyG(down) {
    const hz = horizon(), cl = new Float32Array(48), st = steepOf();
    if (st < 0.9) for (let i = 0; i < 12; i++) {
      const yaw = -1.1 + i * 0.2 + Math.sin(i * 7.1) * 0.08, el = 0.1 + (i % 4) * 0.055 + Math.cos(i * 3.3) * 0.02;
      if (!project(cam.x + Math.sin(yaw) * 900, cam.y + Math.sin(el) * 900, cam.z + Math.cos(yaw) * 900)) continue;
      const rw = F * (0.2 + 0.1 * Math.sin(i * 1.7)); cl[i * 4] = P.x; cl[i * 4 + 1] = P.y; cl[i * 4 + 2] = rw * (1 - st); cl[i * 4 + 3] = rw * (0.1 + 0.04 * Math.cos(i));
    }
    ops.push({ kind: 'sky', hz, cl, sun: SUNP ? [SUNP.x, SUNP.y, F * pal.sunR * sunK] : [0, 0, 0], disc: SUNP ? [SUNP.x, SUNP.y, F * 0.062, moonK] : [0, 0, 1, 0], down });
  }
  /* the ridges of the land's bands, on the picture. They follow the camera's own heading, so that one looking aside still has a land to its edges */
  function ridges() {
    const l = [], cy = Math.cos(cam.yaw), sy = Math.sin(cam.yaw); for (const z of LAND) {
      const span = z * 1.9 + 2, c = lerp3(lerp3(pal.mid, pal.far, clamp((z - 6) / 20, 0, 1)), pal.haze, fogAt(z)), a = new Float32Array(64); let n = 1, up = 1e9, down = -1e9;
      for (let i = 0; i <= 28; i++) { const o = mix(-span, span, i / 28), x = cam.x + sy * z + cy * o, wz = cam.z + cy * z - sy * o; if (project(x, ground(x, wz), wz)) { a[n * 2] = P.x; a[n * 2 + 1] = P.y; n++; if (P.x > -P.s && P.x < W + P.s) { up = Math.min(up, P.y); down = Math.max(down, P.y); } } }
      if (n < 2) continue; a[0] = a[2] - W * 2; a[1] = a[3]; a[n * 2] = a[n * 2 - 2] + W * 2; a[n * 2 + 1] = a[n * 2 - 1]; l.push({ kind: 'land', z, a, n: n + 1, up: Math.min(up, a[1], a[n * 2 + 1]), low: Math.max(down, a[1], a[n * 2 + 1]), c });
    }
    l.forEach((q, i) => { q.down = l[i + 1] ? Math.min(H * 3, l[i + 1].low + 14) : H * 3; }); return l;   // each only as far down as the next one leaves it to be seen
  }
  function farG(i) {
    const zm = zmid(i), fog = 1 - Math.exp(-zm / 26), tone = new Float32Array(18); for (let k = 0; k < 6; k++) tone.set(lerp3(lerp3(lerp3(pal.deep, pal.mid, 0.6), pal.light, (k + 0.5) / 6), pal.haze, 0.18 + fog * 0.6).map((v) => v / 255), k * 3);
    ops.push({ kind: 'far', z0: SLICES[i], z1: SLICES[i + 1], w: Math.max(1, Math.min(3, H / 280)), tone });
  }
  function clocksG(l, zm) { const fog = fogAt(zm), t = lerp3([150, 170, 110], pal.haze, fog), h = lerp3([250, 250, 244], pal.haze, fog * 0.5); for (let i = 0; i < l.length; i += 5) pen.seg(l[i], l[i + 1], l[i + 2], l[i + 3], 1, t[0], t[1], t[2], 0.8); for (let i = 0; i < l.length; i += 5) pen.disc(l[i + 2], l[i + 3], Math.max(0.7, l[i + 4]), h[0], h[1], h[2], 0.75); }
  /* a sheet that is read stands at depth z, in the box [x0, y0, x1, y1] of the picture: the grass before it is left as it was painted, for on what is that light a second brush makes crumbs of a thin blade */
  let sheet = null; const before = (z, box) => { sheet = { z, box }; };
  /* the grass of a slice: the shorter a blade is on the picture, the fewer pieces it takes */
  function grassG(b, zm) { const o = b * 4; ops.push({ kind: 'blade', first: bins.first[b], n: bins.n[b], lw: Math.max(0.7, 0.0036 * bins.s[b] / bins.tufts[b]), fog: fogAt(zm), tip: zm < 4 ? 1 : 0, parts: zm > 5 ? 1 : zm > 2.5 ? 2 : 3 });
    at.x0 = Math.min(at.x0, bins.box[o]); at.y0 = Math.min(at.y0, bins.box[o + 1]); at.x1 = Math.max(at.x1, bins.box[o + 2]); at.y1 = Math.max(at.y1, bins.box[o + 3]); for (let c = 0; c < COLS; c++) { const y = bins.tops[b * COLS + c]; if (y > H + at.g) continue; if (at.on) squares(at.on, c * W / COLS, y, (c + 1) * W / COLS, bins.box[o + 3], at.g); if (at.fine) { const [x0, y0, x1, y1] = sheet.box, l = Math.max(x0, c * W / COLS), r = Math.min(x1, (c + 1) * W / COLS); if (l < r && y < y1) squares(detail, l, Math.max(y, y0), r, Math.min(bins.box[o + 3], y1), at.g + 2); } if (b < BACK || b === NB) top[c] = Math.min(top[c], y - at.g); } }

  function paint() {
    const st = steepOf(), mist = slice(34), look = corners(), lo = Math.min(...look.map((v) => v[1])), hi = Math.max(...look.map((v) => v[1])), dst = (o, i) => (i >= BACK && o.dst === 'S' ? 'A' : o.dst); sunlight();
    const slicePainted = (i, early) => {
      const zm = zmid(i), blur = coc(zm), to = i >= BACK ? 'A' : 'S', l = own[i].sort((p, q) => q.z - p.z), draw = (o) => soft(dst(o, i), o.blur === undefined ? coc(o.z) : o.blur, o.fn, o);
      /* a place's plants stand among the grass of their slice: the ones in its further half before it, the others after */
      for (const o of l) if (!o.last && o.z >= zm) draw(o);
      if (bins.n[i] || clocks[i].length) soft(to, blur, () => { if (clocks[i].length) clocksG(clocks[i], zm); if (bins.n[i]) grassG(i, zm); }, { fine: sheet && zm < sheet.z });
      if (sealIn && slice(sealIn.z) === i) { const s = sealIn; ops.push({ kind: 'seal', s }); squares(detail, s.x, s.y, s.x + s.s, s.y + s.s, 2); touch(s.x, s.y, s.x + s.s); }
      for (const o of l) if (!o.last && o.z < zm) draw(o);
      if (early && bins.n[NB]) soft(to, blur, () => grassG(NB, zm), { fine: sheet && zm < sheet.z });
      for (const o of l) if (o.last) draw(o);
    };
    if (far.due) {
      const land = st < 0.9 ? ridges() : []; ops.push({ kind: 'far0' }); if (hi > -0.02 || !land.length) skyG(land.length ? Math.min(H, land[0].low + 14) : H);
      for (let i = NB - 1; i >= BACK - 1; i--) {
        const l = land.filter((q) => slice(q.z) === i); if (l.length) soft('A', coc(zmid(i)), () => { for (const q of l) { ops.push(q); reach(0, q.up - 8, W, Math.min(H, q.down)); } farG(i); });
        if (i === BACK - 1 && lo < 0.02) ops.push({ kind: 'ground', net: opened(look) }); if (i === mist && st < 0.9) { const y = horizon().y; ops.push({ kind: 'grad', y0: y - F * 0.1, y1: y + F * 0.09 }); }
        if (i >= BACK) slicePainted(i);
      }
    }
    ops.push({ kind: 'near' }); for (let i = BACK - 1; i >= 0; i--) slicePainted(i, sealIn && slice(sealIn.z) === i);
  }

  /* ---------- painting ---------- */
  const flat = (l) => new Float32Array(l.flat().map((v) => v / 255)), c3 = (u, c) => num3(u, c[0] / 255, c[1] / 255, c[2] / 255), c4 = (u, c) => num4(u, c[0] / 255, c[1] / 255, c[2] / 255, c[3]);
  const moons = flat(MOONS), dye = {}, tint = () => { dye.five = flat([pal.deep, pal.mid, pal.light, pal.rim, pal.haze]); dye.sky = flat([pal.k0, pal.k1, pal.k2, pal.k3, pal.k4]); dye.sun = new Float32Array([pal.s0, pal.s1, pal.s2, pal.s3].flatMap((q) => [q[0] / 255, q[1] / 255, q[2] / 255, q[3]])); }; tint();
  const lit = (u) => { num1(u.uNight, night); gl.uniform3fv(u.uMoon, moons); }, film = (u) => { num2(u.uTex, 1 / W, 1 / H); num1(u.uNight, night); num3(u.uLift, pal.lift[0], pal.lift[1], pal.lift[2]); }, sized = (u) => num2(u.uRes, W, H);
  /* what a program knows of the colours and of the picture's size: told again only when they are others */
  const printed = (u) => { film(u); num1(u.uK, Math.max(0.8, H / 620)); num1(u.uEven, 900 * pal.gl[3] / 16); };
  const DRESS = {
    blade: (u) => gl.uniform3fv(u.uPa, dye.five), sky: (u) => { sized(u); gl.uniform3fv(u.uK, dye.sky); c4(u.uCc, pal.cloud); gl.uniform4fv(u.uS, dye.sun); c4(u.uM, pal.mist); num3(u.uDiscC, 0.80, 0.86, 0.80); },
    ground: (u) => { num1(u.uMax, NEAR_LAND); num3(u.uHm, LOW.x, LOW.z, LOW.size); gl.uniform3fv(u.uPa, dye.five); c3(u.uFarC, pal.far); num2(u.uFg, pal.fog, 17); }, grad: (u) => { sized(u); c4(u.uM, pal.band); },
    flora: (u) => { lit(u); c3(u.uFogC, pal.haze); }, seal: (u) => { lit(u); c3(u.uFogC, pal.haze); c3(u.uRim, pal.sealRim); c3(u.uDeep, pal.sealDeep); }, bell: (u) => { lit(u); c3(u.uFogC, pal.haze); }, head: lit, seed: lit, moss: lit, mark: lit,
    light: (u) => num2(u.uTex, 1 / W, 1 / H), printed, holes: printed, bare: printed, details: printed, both: printed, motes: printed, shown: film, live: film, strokes: printed, earth: sized, folio: sized, daisy: sized, eye: sized,
    haze: (u) => { sized(u); num2(u.uTex, 1 / W, 1 / H); num1(u.uNight, night); gl.uniform3fv(u.uGlowC, pal.glowC); gl.uniform4fv(u.uGl, pal.gl); gl.uniform3fv(u.uMistC, pal.mistC); gl.uniform3fv(u.uWashC, pal.washC); gl.uniform3fv(u.uShadeC, pal.shadeC); },
  };
  DRESS.cloud = DRESS.moon = DRESS.sky;
  let vw = 8, vh = 8, sc = 1, fbo = 0;   // where is painted now: how large it is, how small the picture is in it; 0: not known
  const over = () => gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA), holes = () => gl.blendFuncSeparate(gl.ONE, gl.ONE_MINUS_SRC_ALPHA, gl.ZERO, gl.ONE_MINUS_SRC_ALPHA);   // holes: what comes painted already, and wants no second brush
  const target = (f, w, h, s = 1) => { if (fbo !== f) { gl.bindFramebuffer(gl.FRAMEBUFFER, f); fbo = f; } gl.viewport(0, 0, w, h); vw = w; vh = h; sc = s; };
  function use(n) {
    if (!there(n)) return null; const q = kit[n], u = q.u; q.warm = true; if (used !== q) { q.use(); used = q; }
    if (!q.set) { q.set = true; for (const k in UNIT) if (u[k]) int1(u[k], UNIT[k]); }
    if (q.stamp !== stamp) { q.stamp = stamp; if (DRESS[n]) DRESS[n](u); }
    if (u.uView && (q.view[0] !== vw || q.view[1] !== vh || q.view[2] !== sc)) { q.view = [vw, vh, sc]; num2(u.uView, vw, vh); if (u.uSc) num1(u.uSc, sc); } return u;
  }
  /* the corners a program works out from their own number alone, and those that are read from a list: from the first-th on */
  let held = null; const hold = (v) => { if (held !== v) { held = v; gl.bindVertexArray(v.o); } }, bareHands = () => hold(VA.none), strip = (n) => { bareHands(); gl.drawArrays(gl.TRIANGLE_STRIP, 0, n); }, quad = () => strip(4);
  const shared = (n, from = 0) => { hold(VA.shared); gl.drawElements(gl.TRIANGLES, n, gl.UNSIGNED_SHORT, from * 2); };
  const reading = (v, first = 0) => { hold(v); if (v.first === first) return; v.first = first; gl.bindBuffer(AB, v.b); for (let i = 0; i < v.n; i++) gl.vertexAttribPointer(i, 4, FL, false, v.n * 16, (first * v.n + i) * 16); };
  const each4 = (v, first, n, corners) => { reading(v, first); gl.drawArraysInstanced(gl.TRIANGLE_STRIP, 0, corners, n); };
  const send1 = (v, a, how = gl.STREAM_DRAW) => { gl.bindBuffer(AB, v.b); gl.bufferData(AB, a, how); };
  const scissor = (x0, y0, x1, y1) => { gl.enable(gl.SCISSOR_TEST); gl.scissor(x0, y0, Math.max(0, x1 - x0), Math.max(0, y1 - y0)); };   // in the target's own pixels, from its foot
  const TONES = new Float32Array(12), HUSH = new Float32Array(8), tones = (u, l) => { TONES.fill(0); for (let i = 0; i < l.length; i++) for (let j = 0; j < 3; j++) TONES[i * 3 + j] = l[i][j] / 255; rows3(u, TONES); };

  /* What the pen has put down is handed over in a texture, and here it is said which corners make its triangles: two for a dot or a straight stroke;
     a leaf has fifteen pieces, a stem as many of them in one as leave it within a thirtieth of a pixel of its bend. So marks of all kinds that follow
     each other are a single drawing (at: where in the list each begins) */
  const ink = { rows: 0, at: new Int32Array(1025), list: new Uint32Array(16384) };
  function penned() {
    const l = L.mark, n = l.n / 20, rows = Math.ceil(n / 256); if (rows > ink.rows) { if (T.mk) gl.deleteTexture(T.mk); ink.rows = rows * 2; T.mk = numbers(1280, ink.rows); }
    keep(UNIT.uMk, T.mk); gl.texSubImage2D(gl.TEXTURE_2D, 0, 0, 0, 1280, rows, gl.RGBA, FL, l.a.subarray(0, rows * 5120)); if (ink.at.length <= n) ink.at = new Int32Array(n * 2 + 1); if (ink.list.length < n * 90) ink.list = new Uint32Array(n * 180);
    const { at, list } = ink; let o = 0; for (let i = 0; i < n; i++) {
      const a = l.a, p = i * 20, kind = a[p + 16], x = a[p] - 2 * a[p + 2] + a[p + 4], y = a[p + 1] - 2 * a[p + 3] + a[p + 5], s = kind > 0.5 ? 2 : 2 * clamp(Math.floor(5.45 / Math.sqrt(Math.hypot(x, y))), 1, 15);
      at[i] = o; for (let c = i * 32, e = c + (kind > 1.5 ? 2 : 30); c < e;) { const d = Math.min(c + s, e); list[o++] = c; list[o++] = c + 1; list[o++] = d; list[o++] = d; list[o++] = c + 1; list[o++] = d + 1; c = d; }
    } at[n] = o;
    hold(VA.pen); gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, list.subarray(0, o), gl.STREAM_DRAW);
  }
  /* the rows of uForm: which leaf (its seed and its form) has which */
  const forms = { rows: new Map(), at: [], n: 0 };
  function formed(o) {
    const k = o.kind2 || LEAFY, id = (o.seed || 1) + ' ' + k[0] + ' ' + k[1], had = forms.rows.get(id); if (had !== undefined) return had; const u = use('form'), i = forms.n++ % 64; if (!u) return 0;
    if (!T.form) { T.form = keep(UNIT.uForm, made(1024, 64, Object.assign({ nearest: true }, HALF))); FBO.form = G.fbo(T.form); fbo = null; } forms.rows.delete(forms.at[i]); forms.at[i] = id; forms.rows.set(id, i);
    target(FBO.form, 1024, 64); num4(u.uKind, k[0], k[1], 0, 0); num1(u.uSeed, o.seed || 1); scissor(0, i, 1024, i + 1); quad(); gl.disable(gl.SCISSOR_TEST); return i;
  }
  const LEAFY = [1.95, 4.6, 1, 30];
  /* the dice of the programs at whole places (uDice), thrown once */
  function thrown() { if (T.dice) return true; if (!use('dice')) return false; T.dice = keep(UNIT.uDice, made(2048, 128, { internal: gl.RG8, format: gl.RG, repeat: true })); FBO.dice = G.fbo(T.dice); fbo = null; gl.disable(gl.BLEND); target(FBO.dice, 2048, 128); quad(); gl.enable(gl.BLEND); return true; }
  /* what is the same all over each of the rays of a daisy (uRay): 13 in either ring */
  function rays(o) {
    const a = new Float32Array(208), [cx, cy, s] = o.c, [open, tight] = o.how; for (let w = 0; w < 2; w++) for (let j = 0; j < 13; j++) {
      const h = [11, 23, 37, 53].map((k) => dice(j + w * 40, k)), way = (j + w * 0.5 + (h[0] - 0.5) * 0.34) / 13 * 6.2831853 + 0.11, x = Math.cos(way), y = Math.sin(way), hit = w ? clamp(o.typed - (j * 5 + 3) % 13, 0, 1) : 0;
      const edge = Math.min((x > 0 ? o.page[0] - cx : cx) / Math.max(Math.abs(x), 1e-3), (y > 0 ? o.page[1] - cy : cy) / Math.max(Math.abs(y), 1e-3)) / s, tip = mix((w ? 26 + 118 * h[1] : 4 + 92 * h[1]) + 46 * hit - 34 * tight, edge * (0.93 + 0.14 * h[1]) + 300 * Math.max(0, open - 1), Math.min(open, 1));
      a.set([way, tip, 60 + 15 * h[2], hit], (w * 26 + j) * 4); a.set(h, (w * 26 + 13 + j) * 4);
    } return a;
  }
  function run() {
    for (const k of ['flora', 'seed']) if (L[k].n) send1(VA[k], L[k].a.subarray(0, L[k].n)); if (L.mark.n) penned();
    if (halves) for (const o of ops) if (o.kind === 'leaf') o.row = formed(o);
    gl.enable(gl.BLEND); gl.clearColor(0, 0, 0, 0); let rest = over, own1 = over, clipR = null; over();   // rest: how marks are laid on in this group; own1: how a plant is that has a program of its own
    for (const o of ops) switch (o.kind) {
      case 'far0': target(FBO.A, W, H); gl.clear(gl.COLOR_BUFFER_BIT); break;
      case 'near': gl.bindFramebuffer(gl.READ_FRAMEBUFFER, FBO.A); gl.bindFramebuffer(gl.DRAW_FRAMEBUFFER, FBO.S); gl.blitFramebuffer(0, 0, W, H, 0, 0, W, H, gl.COLOR_BUFFER_BIT, gl.NEAREST); fbo = null; target(FBO.D, W, H); gl.clear(gl.COLOR_BUFFER_BIT); target(FBO.S, W, H); break;
      /* the gradient first, the clouds over it, and then what is about the moon, all of it at once */
      case 'sky': {
        const foot = Math.floor(H - o.down), [x, y, r, moon] = o.disc, m = r * 1.17; for (const n of moon > 0 ? ['sky', 'cloud', 'moon'] : ['sky', 'cloud']) {
          const u = use(n), low = n === 'moon' ? Math.max(foot, Math.floor(H - y - m)) : foot; if (!u) continue; num2(u.uHz, o.hz.x, o.hz.y); num2(u.uN, o.hz.nx, o.hz.ny); num1(u.uF, F); num1(u.uRoll, cam.roll); num2(u.uSun, o.sun[0], o.sun[1]); num1(u.uSunR, o.sun[2]); gl.uniform4fv(u.uCl, o.cl); num4(u.uDisc, x, y, r, moon);
          if (n === 'cloud') { scissor(0, foot, W, H); shared(72); continue; } gl.disable(gl.BLEND); if (n === 'sky') scissor(0, foot, W, H); else scissor(Math.floor(x - m), low, Math.ceil(x + m), Math.ceil(H - y + m)); strip(20); gl.enable(gl.BLEND);
        } gl.disable(gl.SCISSOR_TEST); break; }
      case 'ground': { target(FBO.A, W, H); const u = use('ground'); if (!u) break; const [side, most] = o.net; eye(u); num3(u.uNet, cam.yaw, side, Math.log(most / 0.03) / 44); hold(VA.ground); gl.drawElements(gl.TRIANGLES, NET, gl.UNSIGNED_SHORT, 0); break; }
      case 'grad': { target(FBO.A, W, H); const u = use('grad'); if (!u) break; num1(u.uY0, o.y0); num1(u.uY1, o.y1); scissor(0, Math.floor(H - o.y1), W, Math.ceil(H - o.y0)); quad(); gl.disable(gl.SCISSOR_TEST); break; }
      case 'soft': rest = o.sharp && o.fine ? holes : over; own1 = o.sharp ? holes : over; rest(); if (o.k === 1) { target(FBO[o.dst], W, H); break; }
        { const w = Math.ceil(W / o.k), h = Math.ceil(H / o.k); target(FBO.T, w, h, 1 / o.k); scissor(Math.max(0, Math.floor(o.x0 / o.k) - 3), Math.max(0, Math.floor(h - o.y1 / o.k) - 3), Math.min(w, Math.ceil(o.x1 / o.k) + 3), Math.min(h, Math.ceil(h - o.y0 / o.k) + 3)); gl.clear(gl.COLOR_BUFFER_BIT); } break;
      case 'done': { const q = o.o, k = q.k; rest = own1 = over; if (k === 1) { over(); break; } gl.disable(gl.SCISSOR_TEST); if (!there('across') || !there('blit')) { over(); break; } const w = Math.ceil(W / k), h = Math.ceil(H / k), m = 2 * k, foot = h - H / k;
        const l = pieced(q.on, 2, Math.max(0, Math.floor(q.x0 - m)), Math.max(0, Math.floor(q.y0 - m)), Math.min(W, Math.ceil(q.x1 + m)), Math.min(H, Math.ceil(q.y1 + m))), row = (y, d) => H - clamp(Math.round((H - y) / k + foot + d), 0, h);
        gl.disable(gl.BLEND); target(FBO.U, W, H); let u = use('across'); G.bind(u.uT, 7, T.T); num3(u.uQ, 1 / k, 0, w); pieces(l.map((p) => [p[0], row(p[1], 3), p[2], row(p[3], -3)])); gl.enable(gl.BLEND);
        target(FBO[q.dst], W, H); u = use('blit'); G.bind(u.uT, 7, T.U); num3(u.uQ, 1 / k, foot, h); if (q.fine && q.dst !== 'D') holes(); else over(); pieces(l); over(); break; }
      case 'clip': clipR = o.r; break;
      case 'mark': if (use('mark')) { const from = ink.at[o.first]; hold(VA.pen); gl.drawElements(gl.TRIANGLES, ink.at[o.first + o.n] - from, gl.UNSIGNED_INT, from * 4); } break;
      case 'seed': if (use('seed')) each4(VA.seed, o.first, o.n, 60); break;
      case 'land': { const u = use('land'); if (!u) break; gl.uniform4fv(u.uRidge, o.a); num1(u.uDown, o.down); c3(u.uC, o.c); strip(o.n * 2); break; }
      case 'far': { const u = use('far'); if (!u) break; eye(u); num3(u.uZ, o.z0, o.z1, o.w); gl.uniform3fv(u.uTone, o.tone); shared(FAR * 6); break; }
      case 'blade': { const u = use('blade'); if (!u) break; if (!whole) weather(u); const n = o.parts; num3(u.uS, o.lw, o.fog, n); num1(u.uTip, o.tip); for (let i = 0; i < o.n; i += MANY) { int1(u.uFirst, o.first + i); shared(Math.min(MANY, o.n - i) * n * 6, MANY * (6 + n * (n - 1) * 3)); } break; }
      case 'head': { const u = use('head'); if (!u) break; const h = o.h, f = o.flat; num4(u.uHow, h.row * 256, o.hairs, o.side, h.cut); num4(u.uAt, o.x, o.y, o.r, o.w); num4(u.uMid, 0, 0, f ? 1 : B.cr, f ? 0 : B.sr); num3(u.uFw, f ? 0 : B.fx, f ? 0 : B.fy, f ? 1 : B.fz); num3(u.uRt, f ? 1 : B.rx, 0, f ? 0 : B.rz); num3(u.uUp, f ? 0 : B.ux, f ? -1 : B.uy, f ? 0 : B.uz);
        c3(u.uDim, lerp3([196, 208, 170], [150, 170, 132], night)); num1(u.uA, o.a); shared(h.n * (o.hairs + 1) * 6); break; }
      case 'moss': { const u = use('moss'); if (!u) break; G.bind(u.uM, 4, sealMask()); num4(u.uAt, o.x, o.y, o.q, 0); num4(u.uAir, o.t, o.gust, o.w, o.k); gl.uniform3fv(u.uTwo, flat(o.two)); hold(VA.moss); gl.drawElements(gl.TRIANGLES, VA.moss.count, gl.UNSIGNED_SHORT, 0); break; }
      case 'flora': { const t = pics.flora && pics.flora.t, u = t && use('flora'); if (!u) break; G.bind(u.uA, 5, t); if (clipR) num4(u.uClip, clipR[0], clipR[1], clipR[2], clipR[3]); else num4(u.uClip, 0, 0, 0, 0); own1(); each4(VA.flora, o.first, o.n, 46); rest(); break; }
      case 'seal': { const t = pics.phi && pics.phi.t, s = o.s, mask = sealMask(); target(FBO.S, W, H); const u = use('seal'); if (!u) break; G.bind(u.uM, 4, mask); G.bind(u.uT, 5, t || T.none); num4(u.uBox, s.x, s.y, s.s, s.s); const lx = SUNP ? SUNP.x - (s.x + s.s / 2) : -1, ly = SUNP ? SUNP.y - (s.y + s.s * 0.4) : 0, ll = Math.hypot(lx, ly) || 1; num2(u.uL, lx / ll, ly / ll - 0.35);
        num1(u.uFogA, fogAt(s.z)); num1(u.uK, s.k); num1(u.uFoot, s.foot); holes(); quad(); over(); break; }
      case 'sheet': { const u = use('sheet'); if (!u) break; num4(u.uBox, o.x, o.y, o.w, o.h); num2(u.uTurn, Math.cos(o.turn || 0), Math.sin(o.turn || 0)); num1(u.uGrow, o.grow || 40 * PR); num1(u.uA, o.a === undefined ? 1 : o.a); num1(u.uSeedP, o.seed || 1); num1(u.uInk, o.ink || 0); c3(u.uPaper, o.paper); c3(u.uPaper2, o.paper2); c3(u.uShade, o.blue || [20, 40, 70]); num2(u.uDrop, o.dx || 0, o.dy === undefined ? 8 * PR : o.dy); quad(); break; }
      case 'earth': { const u = use('earth'); if (!u) break; num2(u.uC, o.x, o.y); num2(u.uRot, Math.cos(o.turn), Math.sin(o.turn)); num1(u.uF, F); num1(u.uR, o.r); num1(u.uH, o.h); num1(u.uEnd, o.end); num1(u.uA, o.a); num1(u.uLight, o.light); c3(u.uEarth, o.earth); c3(u.uPale, o.pale); quad(); break; }
      /* a picture sown in grass: page the size of it all, at where the pale grass is sown (no wider than the picture), fit the picture; blade, cols, rows of the dark grass and of the pale;
         tone [black, white, how the half-lights lie, how much of what is small]; lamp [x, y, how far, how bright], dim: how much light there is beyond it; blow [x, y, how far it has run, how strong]; two: a second picture */
      case 'bank': { const u = o.tex && use('bank'), w = o.two, l = o.lamp, b = o.blow; if (!u) break; G.bind(u.uI, 5, o.tex); G.bind(u.uJ, 6, w ? w.tex : T.none); num4(u.uFit, ...o.fit); if (w) num4(u.uFit2, ...w.fit); num1(u.uTwo, w ? w.k : 0);
        num3(u.uGrow, o.up, o.k, o.a); num1(u.uTime, o.t); num1(u.uSpan, o.dark.blade); num4(u.uTone, ...o.tone); num1(u.uLod, o.lod); num4(u.uEdge, o.edge[0], o.edge[1], o.edge[2] || 0, o.edge[3] || 0); num1(u.uFray, o.fray); num1(u.uRough, o.rough); num1(u.uLoose, o.loose); num1(u.uFlow, o.flow); num1(u.uDim, o.dim); num4(u.uLamp, l[0], l[1], l[2], l[3]); num4(u.uBlow, b[0], b[1], b[2], b[3]); num4(u.uHand, ...o.hand); gl.uniform3fv(u.uRamp, flat(o.ramp));
        bareHands(); holes(); [o.dark, o.pale].forEach((q, i) => { num1(u.uPass, i); num1(u.uBlade, q.blade); num1(u.uCols, q.cols); num4(u.uAt, q.x, q.y, q.w, q.h); gl.drawArraysInstanced(gl.TRIANGLE_STRIP, 0, 12, q.cols * q.rows); }); rest(); break; }
      /* a picture in a leaf (shape 0), a petal (1), a long leaf (2) or a drop (3): x, y its middle, a, b half its size, axis how
         it leans, pin [x, y, turn] where it hangs and how it swings, fit [x, y, w, h] the picture from its middle; fall [from, to, how
         much]: how it darkens on the way to its foot (0) from its tip (1); back [x, y, r, how much]: a light
         behind it, from its middle */
      case 'print': { const u = use('print' + o.shape), f = o.fit || [0, 0, 1, 1], l = o.fall || [0, 0, 0], b = o.back || [0, 0, 1, 0]; if (!u) break; G.bind(u.uI, 5, o.tex || T.none); num4(u.uBox, o.x, o.y, o.a, o.b); num3(u.uPin, o.pin[0], o.pin[1], o.pin[2]); num1(u.uMore, o.shape === 3 ? 4 + 0.09 * Math.max(o.a, o.b) : 4); num4(u.uFit, f[0], f[1], f[2], f[3]); tones(u.uTone, o.tone); c3(u.uVein, o.vein); c3(u.uSide, o.side);
        num1(u.uAxis, o.axis || 0); num3(u.uFall, l[0], l[1], l[2]); num4(u.uBack, b[0], b[1], b[2], b[3]); for (let i = 0; i < 4; i++) { const q = o.hush && o.hush[i]; HUSH[i * 2] = q ? q[0] : 9e4; HUSH[i * 2 + 1] = q ? q[1] : -9e4; } rows2(u.uHush, HUSH); num1(u.uK, o.k || 0); num1(u.uGain, o.gain || 1); num1(u.uCeil, o.ceil === undefined ? 0.8 : o.ceil); num1(u.uSeed, o.seed || 1); num1(u.uRest, o.rest === undefined ? 0.42 : o.rest); num1(u.uA, o.alpha === undefined ? 1 : o.alpha); num1(u.uHas, o.tex ? 1 : 0); num1(u.uPx, Math.max(0.6, PR / 0.62));
        own1(); quad(); rest(); break; }
      /* a leaf seen from near by: x, y where it leaves the stem, long, wide (half), turn, rise, droop, shade; kind2 [how blunt at
         the stalk, how late it narrows, how much of it is eaten (0 to 1), from vein to vein in the page's pixels] */
      case 'leaf': { const k = o.kind2 || LEAFY, g = o.glow || [0, 0, 1, 0], a = o.a === undefined ? 1 : o.a; own1(); for (const n of [a < 1 ? 'thin' : 'shade', 'leaf']) {
        const u = use(n); if (!u) continue; num4(u.uBox, o.x, o.y, o.long, o.wide); num4(u.uHow, o.turn, o.rise || 0, o.droop || 0, o.shade === undefined ? 1 : o.shade); if (halves) int1(u.uRow, o.row); num4(u.uKind, k[0], k[1], k[2], k[3]); num1(u.uPx, PR / 0.62); num1(u.uSeed, o.seed || 1); num1(u.uA, a); num1(u.uNight, night);
        if (n === 'leaf') { num4(u.uGlow, g[0], g[1], g[2], g[3]); tones(u.uTone, o.tone); c3(u.uVein, o.vein); c3(u.uDry, o.dry || [150, 128, 70]); c3(u.uGlowC, o.lamp || [150, 230, 90]); num1(u.uRest, o.rest); } strip(98);
      } rest(); break; }
      /* the face of a leaf (forum): line [x, top, long, half as wide] and glow in the page's pixels, veins [[y, half, strength]] */
      case 'folio': { const u = use('folio'), four = (l, n) => { const a = new Float32Array(n * 4); (l || []).slice(0, n).forEach((q, i) => a.set(q, i * 4)); return a; }; if (!u) break; target(FBO.S, W, H); num4(u.uL, o.line[0], o.line[1], o.line[2], o.line[3]); gl.uniform4fv(u.uV, four(o.veins, 16)); num1(u.uN, Math.min(16, o.veins.length)); gl.uniform4fv(u.uGlow, four(o.glow, 4)); num1(u.uPx, PR); num1(u.uA, o.a); num1(u.uTime, o.t); num1(u.uBase, o.rest); num1(u.uSeed, o.seed || 1); num1(u.uNight, night);
        tones(u.uTone, o.tone); c3(u.uVein, o.vein); c3(u.uGlowC, o.lamp || [150, 230, 90]); c3(u.uDry, o.dry || [150, 128, 70]); gl.uniform4fv(u.uHole, four(o.holes, 4)); holes(); quad(); rest(); break; }
      /* one bell (music): x, y where it hangs, long, swing, tilt, spin, seed. part 0: what is seen of its inside; part 1: its outside, and
         the tips that roll towards us, the nearest last */
      case 'bell': { const u = use('bell'), near = (i) => Math.cos((i + 0.5) * Math.PI / 3 + o.spin), six = [0, 1, 2, 3, 4, 5].sort((p, q) => near(p) - near(q)), off = six.filter((i) => near(i) < 0).length, li = o.light || [0.6, -0.65, -0.45]; if (!u) break;
        num4(u.uB, o.x, o.y, o.long, o.a === undefined ? 1 : o.a); num4(u.uT, o.swing || 0, o.tilt || 0, o.spin || 0, o.seed || 0); num4(u.uL, li[0], li[1], li[2], o.lit || 1); num1(u.uGlow, o.glow || 0); num1(u.uFog, o.fog || 0); c3(u.uLamp, o.lamp || [204, 255, 138]); c3(u.uIn, o.inside || [176, 196, 120]);
        gl.uniform3i(u.uRows, six.reduce((s, q, i) => s | q << i * 3, 0), off, o.part ? 1 : 0); own1(); hold(VA.bell); gl.drawElements(gl.TRIANGLES, WALLS + TIP * (o.part ? 6 - off : off), gl.UNSIGNED_SHORT, TIP * (o.part ? 6 : 6 - off) * 2); rest(); break; }
      /* inside a daisy (gate): c [x, y, how large], page [w, h], sun [x, y], fly [x, y, r, strength] in the page's pixels; how [open, tight, outside]. First
         what stands outside, into the texture where slices are painted small */
      case 'daisy': {
        if (!there('daisy') || !there('eye') || !there('outside') || !thrown()) break; target(FBO.T, W, H, PR); gl.clear(gl.COLOR_BUFFER_BIT); const v = use('outside'); num2(v.uPage, ...o.page); num3(v.uC, ...o.c); num1(v.uTime, o.t); bareHands(); gl.blendEquation(gl.MAX); gl.drawArraysInstanced(gl.TRIANGLE_STRIP, 0, 34, 11); gl.blendEquation(gl.FUNC_ADD);
        if (!T.ray) T.ray = numbers(13, 4); keep(UNIT.uRay, T.ray); gl.texSubImage2D(gl.TEXTURE_2D, 0, 0, 0, 13, 4, gl.RGBA, FL, rays(o)); target(FBO.S, W, H); holes();
        /* the eye is worked out only where it is */
        const [e0, e1, there1] = o.eye, k = o.boil[1] * o.c[2] * PR, r = (Math.max(Math.abs(e0), Math.abs(e1), 2.8) + 6 * (1 - there1) + 8.8) * k, x = o.c[0] * PR, y = o.c[1] * PR, b = there1 > 0.001 ? [Math.max(0, Math.floor(x - 12.7 * k)), Math.max(0, Math.floor(y - r)), Math.min(W, Math.ceil(x + 12.7 * k)), Math.min(H, Math.ceil(y + r))] : [0, 0, 0, 0];
        for (const n of there1 > 0.001 ? ['daisy', 'eye'] : ['daisy']) {
          const u = use(n); if (!u) continue; G.bind(u.uOut, 7, T.T); num1(u.uPx, PR); num3(u.uC, ...o.c); num2(u.uPage, ...o.page); num2(u.uSun, ...o.sun); num4(u.uHow, o.how[0], o.how[1], o.how[2], o.how[3] || 0); num4(u.uFly, ...o.fly); c3(u.uFlyC, o.lamp); gl.uniform3fv(u.uK, flat(o.tone)); num1(u.uA, o.a); num1(u.uNight, night);
          if (n === 'eye') { num4(u.uEye, ...o.eye); num4(u.uGaze, ...o.gaze); num3(u.uBoil, ...o.boil); gl.uniform3fv(u.uGold, flat(o.gold)); pieces([b]); } else pieces([[0, 0, W, b[1]], [0, b[1], b[0], b[3]], [b[2], b[1], W, b[3]], [0, b[3], W, H]].filter((q) => q[2] > q[0] && q[3] > q[1]));
        } rest(); break; }
    }
    gl.disable(gl.BLEND);
  }

  /* ---------- the print ---------- */
  /* What moves in a picture is mostly grass, and above it the sky stands still: so of each of its 32 columns only what lies below the
     highest thing in it is printed again. Two prints take turns, and each has to make good what moved in the one before the last too;
     now and then all of it is done, for the mist, which goes on everywhere, but slowly */
  let spans = [0, 1, 2].map(() => new Float32Array(COLS)), whole2 = 2, turn = 0, seen0 = 0, prints = 0, one = 'P', two = 'Q', veilKey = '', blur = 0, rough = true;   // rough: the paper has not been made for this size yet
  const pieces = (l) => { const n = Math.min(l.length, TILES); if (!n) return; const a = new Float32Array(n * 8); for (let i = 0, o = 0; i < n; i++) { const [x0, y0, x1, y1] = l[i]; a[o++] = x0; a[o++] = y0; a[o++] = x1; a[o++] = y0; a[o++] = x0; a[o++] = y1; a[o++] = x1; a[o++] = y1; } hold(VA.tile); send1(VA.tile, a); gl.drawElements(gl.TRIANGLES, n * 6, gl.UNSIGNED_SHORT, 0); };
  /* squares of the picture as few pieces [x0, y0, x1, y1]: those next to each other in a row, and the same again in the rows below. map: what each square
     is; want: which of that is meant, a bit for each; then what they are cut to; from: nothing of a column is meant above that */
  function pieced(map, want, x0, y0, x1, y1, from = null) {
    const l = []; let up = []; for (let j = 0; j < ROWS; j++) {
      const row = [], foot = YS[j + 1], y = clamp(YS[j], y0, y1), e = clamp(foot, y0, y1); if (e > y) for (let i = 0, o = j * COLS; i < COLS; i++) {
        if (!(want >> map[o + i] & 1) || (from && from[i] >= foot)) continue; const x = clamp(XS[i], x0, x1); let t = from ? Math.max(from[i], y) : y; while (++i < COLS && want >> map[o + i] & 1 && !(from && from[i] >= foot)) if (from && from[i] < t) t = Math.max(from[i], y);
        const r = clamp(XS[i], x0, x1); if (r <= x || t >= e) continue; let q = null; if (t === y) for (const p of up) if (p[0] === x && p[2] === r) q = p; if (q) q[3] = e; else l.push(q = [x, t, r, e]); row.push(q);
      } up = row;
    } return l;
  }
  /* pieces that lie over each other become one if that is less to paint */
  function joined(l) {
    const size = (r) => (r[2] - r[0]) * (r[3] - r[1]), q = []; for (const r of l) {
      let b = [Math.max(0, Math.floor(r[0])), Math.max(0, Math.floor(r[1])), Math.min(W, Math.ceil(r[2])), Math.min(H, Math.ceil(r[3]))]; if (b[2] <= b[0] || b[3] <= b[1]) continue;
      for (let i = 0; i < q.length;) { const c = q[i], u = [Math.min(b[0], c[0]), Math.min(b[1], c[1]), Math.max(b[2], c[2]), Math.max(b[3], c[3])]; if (size(u) <= size(b) + size(c)) { b = u; q.splice(i, 1); i = 0; } else i++; } q.push(b);
    } return q;
  }
  function lights() { if (!L.spark.n) return; const u = use('spark'); if (!u) return; send1(VA.spark, L.spark.a.subarray(0, L.spark.n)); gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE); each4(VA.spark, 0, L.spark.n / 8, 4); gl.disable(gl.BLEND); }
  /* dust that hangs in the air, drifts, and catches the light: where, how large, how bright (with the dice of the programs, which are of short numbers) */
  const r4 = Math.fround, dice = (x, y) => { const fr = (v) => r4(v - Math.floor(v)), k = r4(45.32), a = fr(r4(r4(x) * r4(123.34))), b = fr(r4(r4(y) * r4(456.21))), d = r4(r4(a * r4(a + k)) + r4(b * r4(b + k))); return fr(r4(r4(a + d) * r4(b + d))); };
  const MOTES = Array.from({ length: 9 }, (_, i) => ({ x: dice(i, 1.3), y: dice(i, 7.1), r: 0.8 + 1.7 * dice(i, 3.3), b: 0.2 + 0.3 * dice(i, 5.7) })), mote = new Float32Array(36);

  /* One picture, painted and printed, in three steps. t: the time in it; idle: 0 when nothing may stir */
  function* develop(t, idle) {
    if (rough && use('paper')) { rough = false; target(FBO.R, W, H); quad(); target(FBO.N, W, H); use('drag'); quad(); }
    top.fill(H); paint(); yield; if (seen0 !== stamp || far.due) { seen0 = stamp; whole2 = 2; } stirred = gusts.length > 0 || hand.k > 0.01 || !!(partAt && partAt.k > 0) || fires.length > 0;
    if (whole && bins.rows) { const u = use(stirred ? 'stir' : 'grow'); if (u) { target(bins.fbo, 256, bins.rows); weather(u); quad(); } } run(); yield;
    { target(FBO.G, GW, GH); const u = use('light'); G.bind(u.uS, 0, T.S); G.bind(u.uD, 1, T.D); quad(); }
    { let rays = 0, sx = 0.5, sy = 0.5; if (SUNP) { sx = SUNP.x / W; sy = 1 - SUNP.y / H; rays = (1 - smooth(0, 0.3, Math.max(0, -sx, sx - 1, -sy, sy - 1))) * sunK; }
      if (rays > 0) { target(FBO.E, GW, GH); const u = use('rays'); G.bind(u.uB, 0, T.G); num2(u.uSun, sx, sy); num1(u.uFrom, pal.gl[0]); quad(); }
      target(FBO.H, HW, HH); const u = use('haze'); G.bind(u.uB, 0, T.G); G.bind(u.uV, 1, T.veil); G.bind(u.uE, 2, T.E); num1(u.uRays, rays); num1(u.uTime, t); num1(u.uExp, pal.exp * (1 + 0.012 * Math.sin(t * 0.5) * idle)); num1(u.uHz, HZ); num1(u.uBlur, blur); num1(u.uMistA, pal.mistA * (1 - steepOf())); quad(); }
    let every = whole2 > 0; if (every) { whole2--; turn = 0; } else if (++turn > 8) { whole2 = 1; turn = 0; every = true; }
    const [now, old, older] = spans, uK = Math.max(0.8, H / 620), g = 3 * uK + 3; now.set(top);
    const high = now.map((y, c) => Math.min(y, old[c], older[c])), from = (n) => Int32Array.from(high, (y, c) => (every ? 0 : Math.max(0, Math.floor(Math.min(y, c ? high[c - 1] : y, c < COLS - 1 ? high[c + 1] : y) - n)))), near = from(g);
    /* how even it is about each pixel, along x and then along y; and the brush, the air and the film over that */
    for (const [n, a, b, x, y, m] of [['even', 'S', 'B', uK, 0, g * 3], [uK > 1 || uK * 3 < 2.5 ? 'along' : 'rows', 'B', 'C', 0, uK, g * 2]]) { target(FBO[b], W, H); const u = use(n); G.bind(u.uS, 0, T[a]); if (x) G.bind(u.uP, 1, T.R); num3(u.uStep, x, y, (Math.floor(uK * 3 + 0.5) - uK * 3) / 2); pieces(pieced(wet, 2, 0, 0, W, H, from(m))); }
    if (SUNP && moonK > 0) squares(detail, SUNP.x, SUNP.y, SUNP.x, SUNP.y, F * 0.075);
    const dust = MOTES.map((q, i) => { const x = (q.x + t * (0.005 + 0.004 * q.y)) % 1 * W, y = (q.y + Math.sin(t * 0.31 + i) * 0.012 + t * 0.0025 + 1) % 1 * H, r = q.r + 4; mote[i * 4] = x; mote[i * 4 + 1] = y; mote[i * 4 + 2] = q.r; mote[i * 4 + 3] = q.b * pal.mote; return [x - r, H - y - r, x + r, H - y + r]; });
    const dip = (n) => { const u = use(n); G.bind(u.uB, 0, T.C); G.bind(u.uP, 1, T.R); G.bind(u.uH, 2, T.H); if (u.uS) G.bind(u.uS, 3, T.S); if (u.uD) { G.bind(u.uD, 4, T.D); G.bind(u.uN, 5, T.N); } return u; };
    for (let q = 0; q < detail.length; q++) if (detail[q] === 1 && !wet[q]) detail[q] = 5;
    target(FBO[one], W, H); for (const [n, need] of [['printed', 0], ['holes', 1], ['bare', 5], ['details', 2], ['both', 3]]) { const l = pieced(detail, 1 << need, 0, 0, W, H, near); if (l.length) { dip(n); pieces(l); } }
    gl.uniform4fv(dip('motes').uMote, mote); pieces(dust); lights();
    [one, two] = [two, one]; spans = [older, now, old]; prints++; wake = false;
  }

  /* What is shown, on every frame of the screen: the print before the last, on its way (mix) into the last one, the grain (seed), and what is in the
     air just now: put(pen) lays that down, in groups of its own (soft) or as lights (spark) */
  let mixed = 1, grain = 0;
  function show(mix, seed, put) {
    mixed = mix; grain = seed; ops.length = lives.length = brushed.length = 0; for (const k in L) L[k].n = 0; if (put) { living = true; put(pen); living = false; }
    if (ops.length) { target(FBO.D, W, H); gl.clear(gl.COLOR_BUFFER_BIT); run(); } still();
  }
  function still() {
    const dip = (u) => { G.bind(u.uA, 0, T[one]); G.bind(u.uB, 1, T[two]); num1(u.uMix, prints > 1 ? mixed : 1); num1(u.uSeed, grain); return u; }; target(null, W, H); if (!prints) return;
    dip(use('shown')); quad(); if (lives.length) { const u = dip(use('live')); G.bind(u.uL, 2, T.D); G.bind(u.uH, 3, T.H); G.bind(u.uP, 4, T.R); G.bind(u.uN, 5, T.N); pieces(lives); }
    if (brushed.length) { const u = use('strokes'); if (u) { dip(u); G.bind(u.uL, 2, T.D); G.bind(u.uH, 3, T.H); G.bind(u.uP, 4, T.R); G.bind(u.uS, 5, T.S); pieces(joined(brushed)); } } lights();
  }

  /* where the words are: rectangles in the picture's pixels, { x, y, w, h, k, r, rx, wash, dark }: how strong, how far it runs
     out (rx: farther to the sides, in long wisps), how much of it is paint (the rest only blur), and whether it is mist or shade */
  function veiled(rects) {
    let key = ''; for (const r of rects) key += Math.round(r.x) + ',' + Math.round(r.y) + ',' + Math.round(r.w) + ',' + Math.round(r.h) + ',' + Math.round(r.k * 50) + ',' + Math.round(r.r) + ',' + Math.round(r.rx || 0) + ',' + Math.round(r.wash * 50) + (r.dark ? 'd;' : ';'); if (key === veilKey) return; veilKey = key; veil.fill(0);
    const cw = W / VW, ch = H / VH;
    for (const r of rects) { const rx = r.rx || r.r, q = r.r / rx, x0 = Math.max(0, Math.floor((r.x - rx) / cw)), x1 = Math.min(VW - 1, Math.ceil((r.x + r.w + rx) / cw)), y0 = Math.max(0, Math.floor((r.y - r.r) / ch)), y1 = Math.min(VH - 1, Math.ceil((r.y + r.h + r.r) / ch)), c = r.dark ? 1 : 0, torn = r.rx ? wisps : wisp, v0 = 255 * r.k, lo = r.r * 0.06;
      for (let j = y0; j <= y1; j++) for (let i = x0; i <= x1; i++) { const X = (i + 0.5) * cw, Y = (j + 0.5) * ch, dx = Math.max(r.x - X, 0, X - r.x - r.w) * q, dy = Math.max(r.y - Y, 0, Y - r.y - r.h), d = Math.sqrt(dx * dx + dy * dy); if (d >= r.r) continue; const v = v0 * smooth(r.r * torn[j * VW + i], lo, d), o = ((VH - 1 - j) * VW + i) * 4; veil[o + c] = Math.max(veil[o + c], v); veil[o + 2] = Math.max(veil[o + 2], v * r.wash); } }   // where two of them meet, neither of the two ends in a line
    gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, T.veil); gl.texSubImage2D(gl.TEXTURE_2D, 0, 0, 0, VW, VH, gl.RGBA, gl.UNSIGNED_BYTE, veil); whole2 = 2;
  }

  function resize(st, k = 1) {
    const cw = st.w, ch = st.h, pr = Math.min(st.px * 0.62, 1050 / Math.max(cw, ch)) * st.dpr / st.px * k, w = Math.max(8, Math.round(cw * pr)), h = Math.max(8, Math.round(ch * pr)), hv = st.vh * pr;
    PR = pr; F = Math.min(hv * 0.9, w * 1.25); CX = w / 2; CY = (st.oy + st.vh / 2) * pr; bins.stale = far.again = wake = true; if (w === W && h === H) return;
    W = w; H = h; GW = Math.max(2, Math.round(W / 10)); GH = Math.max(2, Math.round(H / 10)); HW = Math.max(2, Math.ceil(W / 4)); HH = Math.max(2, Math.ceil(H / 4)); cv.width = W; cv.height = H; targets(); rough = true; veilKey = '';
  }
  /* A program is finished by its driver when it draws for the first time, and the first question about it waits for all that the card has still to do: both
     is done before anybody waits for it, once all of them are there (G.compiled), one by one, with a corner of nothing. Not while the page is
     opening (V.rush): then the first picture itself is what one waits for, and those it has no use for are drawn with once it is there */
  function* warm(names) { ask(names); yield G.compiled; if (!V.rush) for (const n of names) { if (!there(n) || kit[n].warm) continue; target(FBO.T, 1, 1); if (use(n) && n !== 'grow' && n !== 'stir') strip(4); yield; } }
  gl.clearColor(0, 0, 0, 0); gl.disable(gl.DITHER);
  return {
    G, gl, cv, cam, P, B, pics, picture, project, unproject, basis, from, coc, resize, open, stand, before, develop, show, still, veiled, pen, soft, clock, headAt, stemPts, sowHead, facing, gone, head, bare, travel, sowHome, lay, tuft, clearing, LAYOUTS, gusts, hand, SUN, horizon, slice, fogAt, ask, warm, first: () => warm(always),
    get W() { return W; }, get H() { return H; }, get F() { return F; }, get PR() { return PR; }, get tau() { return tau; }, set tau(v) { tau = v; }, get pal() { return pal; }, get night() { return night; }, get wake() { return wake; }, set wake(v) { wake = v; }, get prints() { return prints; },
    get SUNP() { return SUNP; },
    tone(p, n) { if (p === pal && n === night) return; pal = p; night = n; tint(); stamp++; }, light(k, m) { sunK = k; moonK = m; }, seal(s) { sealIn = s; }, part(p) { partAt = p; }, fires(l) { fires = l; }, soften(v) { if (v !== blur) whole2 = 2; blur = v; },
    /* what grows on the φ, sent once: where on its outline, which way, and the dice of each */
    moss(l) {
      const rows = Math.ceil(l.length / 256), a = new Float32Array(rows * 2048), n = l.length * 30; a.set(l.flatMap((h) => [h.x, h.y, h.nx, h.ny, h.r, h.r2, h.ph, h.c])); if (T.hair) gl.deleteTexture(T.hair); T.hair = keep(UNIT.uHair, made(512, rows, { internal: gl.RGBA32F, format: gl.RGBA, type: FL, nearest: true, data: a }));
      hold(VA.moss); gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, Uint16Array.from({ length: n }, (_, i) => (i / 30 | 0) * 16 + (i % 30 / 6 | 0) * 2 + [0, 1, 2, 2, 1, 3][i % 6]), gl.STATIC_DRAW); VA.moss.count = n;
    },
    end() { dead = true; G.end(); },
  };
}
