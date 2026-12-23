/* The meadow: what is where, and how a frame of it is painted. Metres; x to the right, y up, z away from where one first
   stands. The land, the wind and the way the grass is sown are the garden's, number for number, so that seen from home
   it is the same field. A place (c-places.js) sows its own grass and stands its own plants in it, and says where the
   camera is; the painter does the rest: everything is sorted into slices of depth, painted from the back, each slice as
   soft as it is off the focus. */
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

function Meadow(box) {
  const { clamp, mix, smooth, hash, vn, rng, rise, ground, wind } = M;
  const cv = document.createElement('canvas'); box.appendChild(cv);
  const G = V.gl(cv, { preserveDrawingBuffer: true }); if (!G) return null;
  const gl = G.gl, lerp3 = (a, b, t) => [mix(a[0], b[0], t), mix(a[1], b[1], t), mix(a[2], b[2], t)];

  /* ---------- the picture's size, the camera ---------- */
  let W = 8, H = 8, F = 1, CX = 4, CY = 4, PR = 1, QL = 1, GW = 1, GH = 1;
  const cam = { x: 0.02, y: 0.34, z: 0, yaw: 0.02, pitch: 0.035, roll: -0.03, zf: 1.6, ap: 1 };
  const APERTURE = 0.0068;
  let B = null; const P = { x: 0, y: 0, s: 0, z: 0 };
  function basis(c) {
    const cy = Math.cos(c.yaw), sy = Math.sin(c.yaw), cp = Math.cos(c.pitch), sp = Math.sin(c.pitch);
    B = { fx: sy * cp, fy: sp, fz: cy * cp, rx: cy, ry: 0, rz: -sy, ux: -sp * sy, uy: cp, uz: -sp * cy, cr: Math.cos(c.roll), sr: Math.sin(c.roll) };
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
  const coc = (z) => APERTURE * cam.ap * F * Math.abs(1 / z - 1 / cam.zf);
  const SLICES = [0.03, 0.12, 0.24, 0.42, 0.7, 1.15, 1.9, 3.1, 5, 8.5, 15, 30, 1e9], NB = SLICES.length - 1;
  const zmid = (i) => Math.min(Math.sqrt(SLICES[i] * Math.min(SLICES[i + 1], 300)), 200);
  const slice = (z) => { let i = 0; while (i < NB - 1 && z >= SLICES[i + 1]) i++; return i; };
  const LAND = [700, 240, 120, 75, 52, 41, 34, 28, 23, 19, 15.5, 12.5, 10, 8, 6.3, 4.9, 3.7, 2.7, 1.9, 1.2, 0.6, 0.15], NEAR_LAND = 9;
  let pal = DAY, night = 0, tau = 3.7;
  const fogAt = (z) => pal.fog * (1 - Math.exp(-z / 17));
  const moonJ = (r, g, b) => { if (night <= 0) return [r, g, b]; const l = (0.299 * r + 0.587 * g + 0.114 * b) / 255, n = l < 0.5 ? lerp3(MOONS[0], MOONS[1], l * 2) : lerp3(MOONS[1], MOONS[2], l * 2 - 1); return [mix(r, n[0] * 0.8 + r * 0.16, night), mix(g, n[1] * 0.8 + g * 0.2, night), mix(b, n[2] * 0.8 + b * 0.22, night)]; };

  /* ---------- programs, buffers ---------- */
  /* a program is made when it is first asked for: most of them belong to one place */
  const prog = {}; const PR2 = (n, vs, fs) => Object.defineProperty(prog, n, { configurable: true, get() { const p = G.prog(vs, fs); Object.defineProperty(prog, n, { value: p }); return p; } });
  PR2('blade', GLSL.VS_BLADE, GLSL.FS_BLADE); PR2('prim', GLSL.VS_PRIM, GLSL.FS_PRIM); PR2('land', GLSL.VS_LAND, GLSL.FS_LAND); PR2('ribbon', GLSL.VS_RIBBON, GLSL.FS_RIBBON);
  PR2('flora', GLSL.VS_FLORA, GLSL.FS_FLORA); PR2('seal', GLSL.VS_SEAL, GLSL.FS_SEAL); PR2('sheet', GLSL.VS_SHEET, GLSL.FS_SHEET); PR2('bank', GLSL.VS_BANK, GLSL.FS_BANK); PR2('earth', GLSL.VS_QUAD, GLSL.FS_EARTH); PR2('print', GLSL.VS_PRINT, GLSL.FS_PRINT); PR2('folio', GLSL.VS_QUAD, GLSL.FS_FOLIO); PR2('daisy', GLSL.VS_QUAD, GLSL.FS_DAISY); PR2('bell', GLSL.VS_BELL, GLSL.FS_BELL); PR2('leaf', GLSL.VS_LEAF, GLSL.FS_LEAF);
  PR2('sky', GLSL.VS_QUAD, GLSL.FS_SKY); PR2('ground', GLSL.VS_QUAD, GLSL.FS_GROUND); PR2('grad', GLSL.VS_QUAD, GLSL.FS_GRAD); PR2('blit', GLSL.VS_BLIT, GLSL.FS_BLIT);
  PR2('light', GLSL.VS_FULL, GLSL.FS_LIGHT); PR2('main', GLSL.VS_FULL, GLSL.FS_MAIN); PR2('spark', GLSL.VS_SPARK, GLSL.FS_SPARK);
  const FL = gl.FLOAT, AB = gl.ARRAY_BUFFER;
  const vao = (layout, stride, inst, idx) => { const o = gl.createVertexArray(), b = gl.createBuffer(); gl.bindVertexArray(o); gl.bindBuffer(AB, b); for (const [loc, n, off] of layout) { gl.enableVertexAttribArray(loc); gl.vertexAttribPointer(loc, n, FL, false, stride, off); if (inst) gl.vertexAttribDivisor(loc, 1); } if (idx) gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, idx); gl.bindVertexArray(null); return { o, b, layout, stride }; };
  const four = (n) => Array.from({ length: n }, (_, i) => [i, 4, i * 16]);
  const ix = []; for (let b = 0; b < 9; b++) for (let i = 0; i < 6; i++) { const a = b * 14 + i * 2; ix.push(a, a + 1, a + 2, a + 1, a + 3, a + 2); }
  const idx = gl.createBuffer(); gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, idx); gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, new Uint16Array(ix), gl.STATIC_DRAW);
  const VA = { blade: vao(four(3), 48, true, idx), prim: vao(four(3), 48, true), ribbon: vao(four(5), 80, true), flora: vao(four(4), 64, true), land: vao([[0, 2, 0], [1, 3, 8]], 20, false), spark: vao(four(2), 32, true), none: vao([], 0, false) };
  const list = (n) => ({ a: new Float32Array(n), n: 0 });
  const L = { blade: list(12 * 8192), prim: list(12 * 4096), ribbon: list(20 * 512), flora: list(16 * 256), land: list(5 * 4096), spark: list(8 * 256) };
  const room = (l, k) => { if (l.a.length < l.n + k) { const a = new Float32Array(Math.max(l.n + k, l.a.length * 2)); a.set(l.a); l.a = a; } return l.a; };
  const OPS = [];
  function op(kind, stride) { const at = L[kind].n / stride, o = OPS[OPS.length - 1]; if (o && o.kind === kind && !o.own && o.first + o.n === at) o.n++; else OPS.push({ kind, first: at, n: 1 }); }

  /* ---------- textures ---------- */
  const T = {}; const FBO = {};
  function targets() {
    for (const k in T) if (k.length === 1) gl.deleteTexture(T[k]); for (const k in FBO) gl.deleteFramebuffer(FBO[k]);
    T.S = G.tex(W, H); T.D = G.tex(W, H); T.T = G.tex(W, H); T.G = G.tex(GW, GH);
    FBO.S = G.fbo(T.S); FBO.D = G.fbo(T.D); FBO.T = G.fbo(T.T); FBO.G = G.fbo(T.G);
  }
  T.blank = G.tex(1, 1, { data: new Uint8Array([0, 0, 0, 0]) });
  const VW = 96, VH = 60, veil = new Uint8Array(VW * VH * 4); T.veil = G.tex(VW, VH, { data: veil });
  let veilKey = '';
  /* pictures of the world (the φ's paint, the plants), fetched once and handed to the painter when they are there */
  const pics = {};
  function picture(name, src, o) {
    if (pics[name]) return pics[name].t; const p = pics[name] = { t: null, w: 1, h: 1 };
    U.image(src).then((im) => { if (dead || gl.isContextLost()) return; p.w = im.naturalWidth; p.h = im.naturalHeight; gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true); p.t = G.tex(0, 0, Object.assign({ src: im, mip: true }, o)); gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false); wake = true; }).catch(() => {});
    return null;
  }
  let dead = false, wake = true;
  /* the φ as it stands now, as a mask */
  let maskD = '', maskC = null;
  function sealMask() {
    const d = V.phi.path(); if (d === maskD && T.mask) return T.mask; maskD = d;
    maskC = V.phi.mask(512, d || V.phi.open); if (T.mask) gl.deleteTexture(T.mask);
    T.mask = G.tex(0, 0, { src: maskC, mip: true }); return T.mask;
  }

  /* ---------- the land's height, for the near ground ---------- */
  const HM = { x: 0, z: 0, size: 1, ok: false }; let texH = null;
  function heightMap(x, z) {
    const m = 9.5; if (HM.ok && x - HM.x > m && HM.x + HM.size - x > m && z - HM.z > m && HM.z + HM.size - z > m) return;
    const size = 46, n = 256, ox = x - size / 2, oz = z - size / 2, a = new Float32Array(n * n);
    for (let j = 0; j < n; j++) { const wz = oz + (j + 0.5) / n * size; for (let i = 0; i < n; i++) a[j * n + i] = ground(ox + (i + 0.5) / n * size, wz); }
    if (texH) gl.deleteTexture(texH); texH = G.tex(n, n, { internal: gl.R16F, format: gl.RED, type: FL, data: a });
    Object.assign(HM, { x: ox, z: oz, size, ok: true });
  }

  /* ---------- the field seen from home, sown as the garden sows it ---------- */
  const LAYOUTS = {
    wide: { home: { x: 0.02, y: 0.34, z: 0, yaw: 0.02, pitch: 0.035, roll: -0.03, zf: 1.6, ap: 1 }, dands: [[-0.27, 1.2, 0.27], [0.42, 1.7, 0.28], [1.5, 2.6, 0.29], [-1.5, 2.3, 0.28]] },
    narrow: { home: { x: 0.02, y: 0.42, z: -0.2, yaw: -0.26, pitch: -0.012, roll: -0.026, zf: 1.15, ap: 1 }, dands: [[-0.335, 0.513, 0.22], [-0.114, 0.965, 0.25], [-0.481, 1.684, 0.3], [-0.697, 1.213, 0.28]], lush: [0.5, 0.6] },
  };
  const FAR = []; { const R = rng(23); for (let i = 0; i < 3600; i++) { const z = 1 / mix(1 / 12, 1 / 420, R()), x = (R() - 0.5) * 2 * (1.1 * z + 2); FAR.push({ x, z, y: ground(x, z), lit: clamp(0.5 + (vn(x * 0.2, z * 0.2) - 0.5) * 0.9 + (R() - 0.5) * 0.3, 0, 1), len: 0.3 + R() * 0.6 }); } }
  const tuft = (x, z, cell, hgt, seed, more) => Object.assign({ x, z, y: ground(x, z), cell, hgt, seed: seed & 0xffffff, lit: clamp(0.5 + (ground(x, z) - rise(x, z)) * 11 + (vn(x * 3.1, z * 3.1) - 0.5) * 0.5, 0, 1), pk: 0, pdx: 0, pdz: 0 }, more);
  function sowHome(name) {
    const LAY = LAYOUTS[name], h0 = LAY.home, R = rng(11), out = [], clocks = [];
    const add = (x, z, cell, k = 1) => { const n = 0.5 + 0.5 * vn(x * 0.4 + 11, z * 0.4), hgt = (0.09 + 0.19 * R()) * (0.68 + 0.55 * n) * k; out.push(tuft(x, z, cell, hgt, (R() * 1e9) | 0)); };
    for (let z = h0.z + 0.1; z < 15;) {                       /* rows of tufts, wider and sparser away from the camera */
      const dz = z - h0.z, cell = 0.045 + 0.042 * dz, w = 1.4 + 1.0 * dz, k = dz < 0.7 ? mix(0.62, 1, smooth(0.1, 0.7, dz)) : 1;
      for (let x = -w; x < w; x += cell) add(h0.x + x + (R() - 0.5) * cell, z + (R() - 0.5) * cell, cell, k);
      z += cell;
    }
    const [lx, lz] = LAY.lush || [0.8, 0.95], zb = LAY.lush ? lz - 0.05 : 0.9, ze = LAY.lush ? lz + 0.05 : 1;
    for (const [dx, dz, dh] of LAY.dands) for (let z = Math.max(dz - zb, h0.z + 0.45); z < dz + ze; z += 0.05) for (let x = dx - lx; x < dx + lx; x += 0.05) {
      const k = Math.hypot((x - dx) / lx, (z - dz) / lz); if (k < 1 && R() < 0.92 - 0.45 * k) add(x + (R() - 0.5) * 0.05, z + (R() - 0.5) * 0.05, 0.05, mix(1.75, 1.05, k));
      const l = out[out.length - 1]; if (l) l.hgt = Math.min(l.hgt, dh * 1.55);
    }
    for (const [dx, dz, dh] of LAY.dands) {
      let ux = dx - h0.x, uz = dz - h0.z; const ul = Math.hypot(ux, uz); ux /= ul; uz /= ul;
      for (let i = 0; i < 14; i++) { const t = 0.04 + R() * 0.28, sd = (R() - 0.5) * 0.24, cell = 0.035 + R() * 0.02, hgt = dh * (1.02 + R() * 0.4); out.push(tuft(dx - ux * t + uz * sd, dz - uz * t - ux * sd, cell, hgt, (R() * 1e9) | 0)); }
      for (let i = 0; i < 6; i++) { const a = R() * 6.283, r = 0.07 + R() * 0.15, hgt = dh * (0.8 + R() * 0.3); out.push(tuft(dx + Math.sin(a) * r, dz + Math.cos(a) * r, 0.04, hgt, (R() * 1e9) | 0)); }
    }
    for (let i = 0; i < 110; i++) { const z = 1 / mix(1 / 1.6, 1 / 30, R()), x = h0.x + (R() - 0.5) * 2 * (0.9 * z + 0.6), h = 0.12 + R() * 0.12, r = 0.01 + R() * 0.006; if (i % 4 === 1) clocks.push({ x, z, y: ground(x, z), h, r }); }
    for (const t of out) { const dz = Math.hypot(t.x - h0.x, t.z - h0.z); if (dz < 0.95) t.hgt = Math.min(t.hgt, mix((h0.y - 0.05) / 1.15, h0.y + 0.06, smooth(0.55, 0.95, dz))); }
    return { tufts: out, clocks, home: h0 };
  }

  /* grass that would hide something seen from where the camera is now: what stands nearer than z, within r pixels of X,
     keeps its tips under Y (some of it does not: a clearing is never clean). R: dice */
  function clearing(tufts, X, Y, r, z, R, keep = 0.16) {
    basis(cam); for (const u of tufts) { if (!project(u.x, u.y, u.z) || P.z > z || Math.abs(P.x - X) > r * 1.6) continue; if (R() < keep) continue; const w = 1 - smooth(r, r * 1.6, Math.abs(P.x - X)), top = P.y - u.hgt * P.s * 1.02; if (top < Y) u.hgt = mix(u.hgt, Math.max(0.03, (P.y - Y) / P.s / 1.02 * (0.8 + 0.3 * R())), w); }
  }

  /* room for a plant that is to be seen whole, r wide on both sides of X: the tufts nearer than z that stand beside it lean away
     from it, the ones right in front of it keep their tips under Y. Where the blades of a tuft can get to: see VS_BLADE.
     uneven: how far below Y some of them stay; keep: how many do not care */
  function bare(tufts, X, Y, r, z, R, uneven, keep = 0) {
    basis(cam); for (const u of tufts) {
      if (!project(u.x, u.y, u.z) || P.z > z) continue; const s = P.s, c = u.cell * s * 0.6, h = Math.max(1, u.hgt * s * 1.15), dx = P.x - X, left = dx < 0, lay = u.lay || 0, gap = Math.abs(dx) - r, low = Y + R() * uneven, most = left ? 0.56 : 0.22;
      if (P.y - h > low || R() < keep || gap > c + h * Math.max(0, Math.sin(left ? most + lay : most - lay))) continue;
      if (gap > c * 0.3) { const c1 = Math.min(c, gap * 0.8), q = Math.asin(clamp((gap - c1) / h, 0, 1)); u.cell *= c1 / c; u.lay = left ? q - most : most - q; } else u.hgt = Math.max(0.015, (P.y - low) / s / 1.15);
    }
  }

  /* ---------- the pen ---------- */
  let penSc = 1;
  function gPrim(a, b, c, d, r, g, bl, al, w, a1, st, type) {
    const l = L.prim, p = room(l, 12), o = l.n; if (night > 0) [r, g, bl] = moonJ(r, g, bl);
    p[o] = a; p[o + 1] = b; p[o + 2] = c; p[o + 3] = d; p[o + 4] = r / 255; p[o + 5] = g / 255; p[o + 6] = bl / 255; p[o + 7] = al; p[o + 8] = w; p[o + 9] = a1; p[o + 10] = st; p[o + 11] = type;
    op('prim', 12); l.n += 12;
  }
  const pen = {
    get sc() { return penSc; },
    seg(x0, y0, x1, y1, w, r, g, b, a) { gPrim(x0, y0, x1, y1, r, g, b, a, w, 0, 0, 0); },
    disc(x, y, rad, r, g, b, a0, a1 = a0, st = 1) { gPrim(x, y, rad, 0, r, g, b, a0, 0, a1, st, 1); },
    /* a stroke through three points, wide w0 at its foot and w1 at its end; c and e its two colours; leaf: 0 a stem, or
       where along it a leaf is widest (1 the middle, less is nearer its foot); side: which side the light is on; square:
       how bluntly a leaf ends (.8 a blade, .2 nearly a strip) */
    ribbon(x0, y0, x1, y1, x2, y2, w0, w1, c, e, a = 1, leaf = 0, side = -1, rim = 1, square = 0) {
      const l = L.ribbon, p = room(l, 20), o = l.n; if (night > 0) { c = moonJ(...c); e = moonJ(...e); }
      p.set([x0, y0, x1, y1, x2, y2, w0, w1, c[0] / 255, c[1] / 255, c[2] / 255, a, e[0] / 255, e[1] / 255, e[2] / 255, rim, leaf ? 1 : 0, leaf || 1, side, square], o); op('ribbon', 20); l.n += 20;
    },
    /* a plant from the plate: its foot (x, y), where its top is from there (ux, uy), half its width, how far it leans, the
       rectangle of the plate [u0, v0, u1, v1], and how it is seen: flip, light, fog, shade at its foot */
    flora(x, y, ux, uy, hw, lean, r, o = {}) {
      const l = L.flora, p = room(l, 16); p.set([x, y, ux, uy, hw, lean, o.flip ? -1 : 1, o.a === undefined ? 1 : o.a, r[0], r[1], r[2], r[3], o.lit === undefined ? 1 : o.lit, o.fog || 0, o.shade || 0, o.warm || 0], l.n); op('flora', 16); l.n += 16;
    },
    curve(x0, y0, cx, cy, x1, y1, w, r, g, b, a) { pen.ribbon(x0, y0, cx, cy, x1, y1, w, w, [r, g, b], [r, g, b], a, 0, -1, 0); },
    /* lights on the finished print: x, y, the size of the point, colour, how bright */
    spark(x, y, r, c, a) { const l = L.spark, p = room(l, 8); p.set([x, y, Math.max(r * 14, 10), r, c[0] / 255, c[1] / 255, c[2] / 255, a], l.n); l.n += 8; },
    own(o) { OPS.push(Object.assign({ own: true }, o)); },
    /* what the shadows of plants fall on: [x, y, w, h], or null for everywhere */
    clip(r) { OPS.push({ kind: 'clip', own: true, r }); },
  };
  /* one pass of something soft: painted small into the spare texture, then laid back up on the painting or its details */
  /* fine: what is small there keeps its shape: no second brush over it when it is laid back up */
  function soft(dst, blur, fn, fine) { const k = clamp(blur / 1.6, 1, 14), kk = k <= 1.15 ? 1 : k; OPS.push({ kind: 'soft', own: 1, k: kk, dst, fine }); penSc = 1 / kk; fn(pen); OPS.push({ kind: 'done', own: 1, k: kk, dst, fine }); penSc = 1; }

  /* ---------- dandelions ---------- */
  function clock(x, z, h, r, seed, o) {
    const R = rng(seed), all = 140, rot = R() * 6.28, side = seed % 2 ? 0.62 : -0.56; let seeds = [];
    for (let i = 0; i < all; i++) { const yy = 1 - (2 * (i + 0.5)) / all, rad = Math.sqrt(1 - yy * yy), th = i * 2.39996 + R() * 0.3 + rot; seeds.push({ dx: Math.cos(th) * rad, dy: yy, dz: Math.sin(th) * rad, rel: 2, L: 0.4 + R() * 0.85, lift: 0.1 + R() * 0.45, sp: (R() - 0.5) * 2, ph: R() * 6.28, tw: R() }); }
    seeds = seeds.filter((s) => s.tw < 0.93 && !(s.tw > 0.45 && Math.hypot(s.dx - side, s.dy - 0.70) < 0.36)); const n = seeds.length;   /* a few have flown already */
    const d = Object.assign({ x, z, y: ground(x, z), h, r, seeds, g: 0, wx: 0.95, wz: 0.3, take: 0.36 }, o);
    /* the gust takes the seeds on the windward half, the highest first; the rest stay */
    const score = seeds.map((s, i) => ({ i, v: s.dx * d.wx + s.dz * d.wz + s.dy * 0.35 + (rng(i * 7 + 3)() - 0.5) * 0.7 })).sort((a, b) => b.v - a.v), take = Math.round(n * d.take);
    score.slice(0, take).forEach((q, k) => { seeds[q.i].rel = 0.12 + (k / take) * 0.72 + (k > take * 0.9 ? 0.12 : 0); });
    return d;
  }
  const headAt = (d) => { const lean = 0.017 * (smooth(0.1, 0.32, d.g) - 0.38 * smooth(0.45, 1, d.g)) + 0.004 * Math.sin(tau * 1.3 + d.x * 3) + wind(d.x, d.z, tau) * 0.008; return { x: d.x + d.wx * lean, y: d.y + d.h - Math.abs(lean) * 0.25, z: d.z + d.wz * lean }; };
  const travel = (d, s) => clamp((d.g - s.rel) / 0.78, 0, 1);
  function stemPts(d, hc) { if (!project(d.x, d.y, d.z)) return null; const bx = P.x, by = P.y, bs = P.s; if (!project(hc.x, hc.y, hc.z)) return null; return [bx, by, mix(bx, P.x, 0.1), mix(by, P.y, 0.62), P.x, P.y, Math.max(1.2, 0.0032 * P.s), Math.max(1.2, 0.004 * bs)]; }
  function seedsOnHead(d) { const out = []; for (const s of d.seeds) { if (travel(d, s) > 0) continue; const sx = s.dx * B.rx + s.dz * B.rz, sy = -(s.dx * B.ux + s.dy * B.uy + s.dz * B.uz), sz = s.dx * B.fx + s.dy * B.fy + s.dz * B.fz; out.push({ x: sx * B.cr - sy * B.sr, y: sx * B.sr + sy * B.cr, z: sz, tw: s.tw, ph: s.ph }); } return out; }
  /* a head of seeds is a ball: every seed on it stands the way it grows, its stalk from the middle outward and at its end a small
     umbrella of hairs turned the same way, so that those at the rim are fans and those in front are stars. It is densest in the
     middle, one sees through it toward its edge, and it is white where the sun or the moon stands. gone: how much of it has flown */
  function head(p, X, Y, R, on, gone, k = 1) {
    if (!on.length) { p.disc(X, Y, R * 0.10, 132, 126, 88, k, k, 0.6); return; }
    const w0 = 0.46 / p.sc, big = R * p.sc, hairs = big < 7 ? 4 : big < 14 ? 7 : 11, bright = [255, 255, 248], shade = lerp3([196, 208, 170], [150, 170, 132], night), body = (1 - gone * 0.72) * (1 - smooth(0.50, 0.95, gone)) * k;
    let mx = 0, my = 0; for (const s of on) { mx += s.x; my += s.y; } const c = 1.1 / on.length; mx = X + mx * c * R; my = Y + my * c * R;
    p.disc(mx, my, R * 1.62, 252, 252, 230, 0.26 * body, 0.12 * body, 0.50); p.disc(mx, my, R * 1.02, 240, 243, 220, 0.90 * body, 0.60 * body, 0.60); p.disc(mx + R * 0.27, my + R * 0.31, R * 0.64, 176, 192, 140, mix(0.20, 0.42, night) * body, mix(0.13, 0.26, night) * body, 0.5);
    const seed = (s, back) => {
      const l = Math.hypot(s.x, s.y) || 1e-3, tx = -s.y / l, ty = s.x / l, ux = -s.z * s.x / l, uy = -s.z * s.y / l, h = (s.tw * 7.3) % 1, r0 = 0.72 + 0.10 * h, rise = 0.17 + 0.07 * s.tw, rho = 0.075 + 0.045 * h, li = clamp(0.56 - 0.31 * s.x - 0.30 * s.y - 0.25 * s.z, 0, 1) * (back ? 0.85 : 1), q = lerp3(shade, bright, li), rim = 1 - Math.abs(s.z), a = (back ? 0.20 + 0.16 * rim : 0.24 + 0.34 * rim) * k, x0 = X + s.x * R * r0, y0 = Y + s.y * R * r0;
      p.seg(X + s.x * R * 0.10, Y + s.y * R * 0.10, x0, y0, Math.max(w0, R * 0.020), q[0], q[1], q[2], a * 0.62);
      for (let i = 0; i < hairs; i++) { const b = i / hairs * 6.283 + s.ph, v = 0.62 + 0.62 * ((s.tw * 13 + i * 0.618) % 1), e = r0 + rise * v, o = rho * (0.55 + 0.6 * v), ca = Math.cos(b) * o, sa = Math.sin(b) * o; p.seg(x0, y0, X + (s.x * e + tx * ca + ux * sa) * R, Y + (s.y * e + ty * ca + uy * sa) * R, Math.max(w0, R * 0.013), q[0], q[1], q[2], a); }
    };
    for (const s of on) if (s.z > 0.12) seed(s, 1);
    p.disc(mx - R * 0.08, my - R * 0.10, R * 0.86, 255, 254, 236, 0.62 * body, 0.30 * body, 0.42);
    if (gone > 0.02) for (let i = 0; i < 9; i++) { const a = i * 2.4, r = R * 0.075 * Math.sqrt(i / 9); p.disc(X + Math.cos(a) * r, Y + Math.sin(a) * r, Math.max(0.5 / p.sc, R * 0.04), 132, 126, 88, 0.85 * smooth(0.04, 0.5, gone) * k); }
    for (const s of on) if (s.z <= 0.12) seed(s, 0);
  }
  /* a seed in the air: a dark body, a fan of white hairs, darker against a bright sky (k); out of focus, a soft round light */
  function seedMark(p, x, y, s, rot, a, k = 0) {
    const c = lerp3([252, 252, 246], [92, 112, 88], k); if (s < 1.6) { p.disc(x, y, 0.65, c[0], c[1], c[2], 0.75 * a); return; }
    p.seg(x, y, x + Math.sin(rot) * s * 0.95, y + Math.cos(rot) * s * 0.95, Math.max(0.6, s * 0.08), mix(160, 84, k), mix(150, 88, k), mix(112, 60, k), 0.85 * a);
    const w = Math.max(0.5, s * 0.04); for (let i = 0; i < 9; i++) { const b = rot + Math.PI + (i - 4) * 0.27, l = s * (0.62 - 0.03 * Math.abs(i - 4)); p.seg(x, y, x + Math.sin(b) * l, y + Math.cos(b) * l, w, c[0], c[1], c[2], 0.8 * a); }
  }
  function bokeh(p, x, y, r, a) { const k = a * clamp(5 / r, 0.12, 1); p.disc(x, y, r, 252, 252, 244, 0.4 * k, 0.5 * k, 0.78); }

  /* ---------- the wind that crosses the field, and what else moves the grass ---------- */
  const gusts = [];   /* { x, z, dx, dz, t, speed, wide, k, spread, life } : a front travelling from (x, z) along (dx, dz), or away from it on all sides (ring) */
  const hand = { x: 0, y: 0, k: 0, r: 90, vx: 0 };      /* the pointer, in the picture's pixels: it parts the grass like a hand */
  let partAt = null;                    /* { x, z, k } a plant that is being shown: the grass in front of it leans aside */
  function gustAt(x, z) {
    let lean = 0, lit = 0;
    for (const g of gusts) {
      const dx = x - g.x, dz = z - g.z, s = g.ring ? Math.hypot(dx, dz) : dx * g.dx + dz * g.dz, q = -dx * g.dz + dz * g.dx, f = g.t * g.speed, side = g.ring ? 1 / (1 + 0.16 * s) : g.spread ? Math.exp(-(q * q) / (g.spread * g.spread * (0.3 + Math.max(0, s)))) : 1;
      if (s < -0.4) continue; const d = s - f, b = d > 0 ? Math.exp(-(d * d) / (0.10 * g.wide)) : Math.exp(-(d * d) / (0.9 * g.wide)), rag = 0.45 + 0.9 * vn(x * 1.3 + g.seed, z * 1.3 - g.t * 0.8), k = g.k * b * side * rag * smooth(0, 0.3, g.t) * smooth(g.life, g.life - 0.7, g.t);
      lean += k * (g.ring ? (dx * B.rx + dz * B.rz) / (s + 0.3) * 0.7 : g.sx); lit += k;
    }
    return [lean, lit];
  }
  const steepOf = () => smooth(0.25, 0.6, Math.abs(cam.pitch));

  /* ---------- a frame: the slices, and what stands in each ---------- */
  const SUN = { yaw: -0.5, el: 0.1 }; let sunK = 1, SUNP = null, HZ = 0.5, sealIn = null;
  const horizon = () => { const d = F * Math.tan(clamp(cam.pitch, -1.35, 1.35)); return { x: CX - d * B.sr, y: CY + d * B.cr, nx: B.sr, ny: -B.cr }; };
  let bins = [], fireLights = [];
  function open(fields) {
    basis(cam); OPS.length = 0; for (const k in L) L[k].n = 0;
    const hz = horizon(); HZ = 1 - hz.y / H;
    bins = Array.from({ length: NB }, () => ({ g: [], near: [], f: [], c: [], far: [], own: [] }));
    const st = steepOf(), zs = sealIn ? sealIn.z : 0, is = sealIn ? slice(zs) : -1, hr = hand.r, hk = hand.k;
    for (const fd of fields) {
      if (fd.k <= 0.01) continue; const wrap = fd.wrap;
      for (const u of fd.tufts) {
        let x = u.x; if (wrap) { x = cam.x + ((((u.x - cam.x) % wrap) + wrap * 1.5) % wrap) - wrap * 0.5; }
        if (!project(x, u.y, u.z)) continue; const z = P.z, sx = P.x, sy = P.y, s = P.s, hh0 = u.hgt * fd.k, reach = hh0 * s * 1.3;
        if (sx < -reach - 30 || sx > W + reach + 30) continue; if (st < 0.5 ? (sy - reach > H + 10 || sy < -reach) : (sy - reach > H + 10 || sy + reach < -10)) continue;
        let ux = 0, uy = -1; if (st > 0 && (u.tx === undefined ? project(x, u.y + hh0, u.z) : project(x + u.tx * hh0, u.y + hh0 * u.ty, u.z + u.tz * hh0))) { const k = 1 / Math.max(1e-4, hh0 * s); ux = (P.x - sx) * k * st; uy = mix(-1, (P.y - sy) * k, st); }
        let hh = hh0, pa = u.lay || 0;
        if (partAt && partAt.k > 0) { const [f, dx] = giveWay(x, u.z); if (f > 0) { const k = f * partAt.k; pa += clamp(dx * 1.6, -1, 1) * k * 1.3; hh *= 1 - k * (0.3 + 0.25 * (1 - Math.abs(clamp(dx * 1.6, -1, 1)))); } }
        if (hk > 0.01) { const top = sy + uy * hh * s, dx = sx + ux * hh * s * 0.5 - hand.x; if (hand.y > top - hr * 0.35 && hand.y < sy + hr * 0.9 && Math.abs(dx) < hr * 2.4) { const f = Math.exp(-(dx * dx) / (hr * hr * 0.8)) * smooth(top - hr * 0.35, top + hr * 0.2, hand.y) * hk; pa += (dx < 0 ? -1 : 1) * f * 1.05 + hand.vx * f; hh *= 1 - f * 0.3; } }
        const b = bins[slice(z)]; (sealIn && slice(z) === is && z < zs ? b.near : b.g).push({ u, x, sx, sy, s, z, hh, pa, ux, uy });
      }
      for (const u of fd.clocks || []) { if (!project(u.x, u.y, u.z) || P.x < -20 || P.x > W + 20) continue; const z = P.z, sx = P.x, sy = P.y, lean = wind(u.x, u.z, tau) * 0.012; if (!project(u.x + lean, u.y + u.h * fd.k, u.z)) continue; bins[slice(z)].c.push({ sx, sy, hx: P.x, hy: P.y, hr: u.r * P.s }); }
    }
    if (st < 0.9) {
      for (const u of FAR) { if (!project(u.x, u.y, u.z) || P.x < -40 || P.x > W + 40 || P.y > H + 4) continue; bins[slice(P.z)].f.push({ x: P.x, y: P.y, half: u.len * P.s * 0.5, lit: u.lit }); }
      for (const t of LAND) if (t >= NEAR_LAND) bins[slice(t)].far.push(t);
    }
  }
  /* how much a tuft gives way to the plant that is shown: the ones between it and the camera, and the ones about it */
  function giveWay(x, z) {
    const d = partAt, ax = d.x - cam.x, az = d.z - cam.z, l = Math.hypot(ax, az), ux = ax / l, uz = az / l, rx = x - cam.x, rz = z - cam.z, k = (rx * ux + rz * uz) / l, off = rx * uz - rz * ux, w = mix(0.06, 0.19, clamp(k, 0, 1));
    const fc = k > 0.35 && k < 1.02 ? smooth(w * 2.2, w, Math.abs(off)) * smooth(0.35, 0.78, k) : 0, dr = Math.hypot(x - d.x, z - d.z), fr = smooth(0.42, 0.12, dr);
    if (fr > fc && dr > 1e-4) return [fr, ((x - d.x) * B.rx + (z - d.z) * B.rz) / dr]; const g = off >= 0 ? 1 : -1; return [fc, (uz * B.rx - ux * B.rz) * g];
  }
  /* something of a place's own, at depth z: fn(pen) is called with what is painted at that depth. dst 'D': over the brush */
  function stand(z, fn, o = {}) { if (z < 0.03) return; bins[slice(z)].own.push({ z, fn, blur: o.blur, dst: o.dst || 'S', last: o.last, fine: o.fine }); }

  function skyG() {
    const hz = horizon(), cl = new Float32Array(48), st = steepOf();
    if (st < 0.9) for (let i = 0; i < 12; i++) {
      const yaw = -1.1 + i * 0.2 + Math.sin(i * 7.1) * 0.08, el = 0.1 + (i % 4) * 0.055 + Math.cos(i * 3.3) * 0.02;
      if (!project(cam.x + Math.sin(yaw) * 900, cam.y + Math.sin(el) * 900, cam.z + Math.cos(yaw) * 900)) continue;
      const rw = F * (0.2 + 0.1 * Math.sin(i * 1.7)); cl[i * 4] = P.x; cl[i * 4 + 1] = P.y; cl[i * 4 + 2] = rw * (1 - st); cl[i * 4 + 3] = rw * (0.1 + 0.04 * Math.cos(i));
    }
    SUNP = null; let sun = [0, 0, 0], disc = [0, 0, 1, 0];
    const ce = Math.cos(SUN.el), se = Math.sin(SUN.el); if (sunK > 0 && project(cam.x + Math.sin(SUN.yaw) * ce * 900, cam.y + se * 900, cam.z + Math.cos(SUN.yaw) * ce * 900)) { SUNP = { x: P.x, y: P.y }; sun = [P.x, P.y, F * pal.sunR * sunK]; disc = [P.x, P.y, F * 0.062, moonK]; }
    OPS.push({ kind: 'sky', own: 1, hz, cl, sun, disc });
  }
  let moonK = 0;
  function landG(z) {
    const span = z * 1.9 + 2, c = lerp3(z < 6 ? lerp3(pal.deep, pal.mid, z / 6) : lerp3(pal.mid, pal.far, clamp((z - 6) / 20, 0, 1)), pal.haze, fogAt(z)), r = c[0] / 255, g = c[1] / 255, b = c[2] / 255, pts = [];
    /* the bands follow the camera's own heading, so that one looking aside still has a land to its edges */
    for (let i = 0; i <= 28; i++) { const o = mix(-span, span, i / 28), x = cam.x + Math.sin(cam.yaw) * z + Math.cos(cam.yaw) * o, wz = cam.z + Math.cos(cam.yaw) * z - Math.sin(cam.yaw) * o; if (project(x, ground(x, wz), wz)) pts.push(P.x, P.y); }
    if (!pts.length) return; pts.unshift(pts[0] - W * 2, pts[1]); pts.push(pts[pts.length - 2] + W * 2, pts[pts.length - 1]);
    const n = pts.length / 2 - 1, l = L.land, a = room(l, n * 30), bot = H * 3, first = l.n / 5; const v = (x, y) => { a[l.n] = x; a[l.n + 1] = y; a[l.n + 2] = r; a[l.n + 3] = g; a[l.n + 4] = b; l.n += 5; };
    for (let i = 0; i < n; i++) { const x0 = pts[i * 2], y0 = pts[i * 2 + 1], x1 = pts[i * 2 + 2], y1 = pts[i * 2 + 3], q = Math.max(bot, y0 + H, y1 + H); v(x0, y0); v(x1, y1); v(x0, q); v(x1, y1); v(x1, q); v(x0, q); }
    OPS.push({ kind: 'land', own: 1, first, n: l.n / 5 - first });
  }
  function farG(items, zm) {
    const fog = 1 - Math.exp(-zm / 26), lw = Math.max(1, Math.min(3, H / 280)), cols = []; for (let k = 0; k < 6; k++) cols.push(lerp3(lerp3(lerp3(pal.deep, pal.mid, 0.6), pal.light, (k + 0.5) / 6), pal.haze, 0.18 + fog * 0.6));
    const n0 = night; night = 0; for (const u of items) { const c = cols[clamp((u.lit * 6) | 0, 0, 5)]; gPrim(u.x - u.half, u.y, u.x + u.half, u.y - u.half * 0.08, c[0], c[1], c[2], 1, lw, 0, 0, 0); } night = n0;
  }
  function clocksG(items, zm) { const fog = fogAt(zm), t = lerp3([150, 170, 110], pal.haze, fog), h = lerp3([250, 250, 244], pal.haze, fog * 0.5); for (const u of items) gPrim(u.sx, u.sy, u.hx, u.hy, t[0], t[1], t[2], 0.8, 1, 0, 0, 0); for (const u of items) gPrim(u.hx, u.hy, Math.max(0.7, u.hr), 0, h[0], h[1], h[2], 0.75, 0, 0.75, 1, 1); }
  function grassG(items, zm) {
    const l = L.blade, a = room(l, items.length * 12), first = l.n / 12; let ws = 0, mx = 2;
    for (const t of items) {
      const u = t.u, o = l.n, g = gusts.length ? gustAt(t.x, u.z) : null, px = u.cell * t.s * 0.75;
      a[o] = t.sx; a[o + 1] = t.sy; a[o + 2] = t.s; a[o + 3] = px; a[o + 4] = t.hh; a[o + 5] = clamp(u.lit + (g ? g[1] * 0.34 : 0) - (u.sh || 0), 0, 1);
      a[o + 6] = wind(t.x, u.z, tau) * 0.22 + (g ? g[0] * 0.55 : 0); a[o + 7] = t.pa; a[o + 8] = u.seed; a[o + 9] = t.ux; a[o + 10] = t.uy; a[o + 11] = fireLights.length ? lightAt(t.x, u.y + t.hh * 0.6, u.z) : 0;
      l.n += 12; ws += t.s; const n = Math.round(px / 6.5); if (n > mx) mx = Math.min(9, n);
    }
    OPS.push({ kind: 'blade', own: 1, first, n: items.length, lw: Math.max(0.7, 0.0036 * (ws / items.length)), fog: fogAt(zm), tip: zm < 4 ? 1 : 0, mx });
  }
  const lightAt = (x, y, z) => { let s = 0; for (const f of fireLights) { const d = (x - f.x) * (x - f.x) + (y - f.y) * (y - f.y) + (z - f.z) * (z - f.z); if (d < 0.12) s += f.b * Math.exp(-d * 42); } return 0.85 * (1 - Math.exp(-s * 1.1)); };

  /* ---------- painting ---------- */
  function paint() {
    skyG(); let near = false; const mistI = slice(34), st = steepOf();
    for (let i = NB - 1; i >= 0; i--) {
      const b = bins[i], zm = zmid(i), blur = coc(zm);
      if (b.far.length || b.f.length) soft('S', blur, () => { for (const z of b.far) landG(z); if (b.f.length) farG(b.f, zm); });
      if (!near && SLICES[i] < NEAR_LAND) { near = true; OPS.push({ kind: 'ground', own: 1 }); }
      if (i === mistI && st < 0.9) { const hz = horizon(); OPS.push({ kind: 'grad', own: 1, y0: hz.y - F * 0.1, y1: hz.y + F * 0.09 }); }
      const own = b.own.sort((p, q) => q.z - p.z), draw = (o) => soft(o.dst, o.blur === undefined ? coc(o.z) : o.blur, o.fn, o.fine);
      /* a place's plants stand among the grass of their slice: the ones in its further half before it, the others after */
      own.forEach((o) => { if (!o.last && o.z >= zm) draw(o); });
      if (b.g.length || b.c.length) soft('S', blur, () => { if (b.c.length) clocksG(b.c, zm); if (b.g.length) grassG(b.g, zm); });
      if (sealIn && slice(sealIn.z) === i) { OPS.push({ kind: 'seal', own: 1, s: sealIn }); }
      own.forEach((o) => { if (!o.last && o.z < zm) draw(o); });
      if (b.near.length) soft('S', blur, () => grassG(b.near, zm));
      own.forEach((o) => { if (o.last) draw(o); });
    }
  }
  function run() {
    for (const k in L) { const l = L[k]; if (l.n) { gl.bindBuffer(AB, VA[k].b); gl.bufferData(AB, l.a.subarray(0, l.n), gl.STREAM_DRAW); } }
    gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA); gl.clearColor(0, 0, 0, 0);
    gl.bindFramebuffer(gl.FRAMEBUFFER, FBO.D); gl.viewport(0, 0, W, H); gl.clear(gl.COLOR_BUFFER_BIT);
    let vw = W, vh = H, sc = 1, sharp = false, finer = false, clipR = null; const rest = () => (finer ? gl.blendFuncSeparate(gl.ONE, gl.ONE_MINUS_SRC_ALPHA, gl.ZERO, gl.ONE_MINUS_SRC_ALPHA) : gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA)); const target = (f, w, h, s) => { gl.bindFramebuffer(gl.FRAMEBUFFER, f); gl.viewport(0, 0, w, h); vw = w; vh = h; sc = s; };
    const use = (p) => { p.use(); if (p.u.uView) { gl.uniform2f(p.u.uView, vw, vh); gl.uniform1f(p.u.uSc, sc); } return p.u; };
    const at = (v, first) => { gl.bindVertexArray(v.o); gl.bindBuffer(AB, v.b); for (const [loc, n, off] of v.layout) gl.vertexAttribPointer(loc, n, FL, false, v.stride, first * v.stride + off); };
    const c3 = (u, c) => gl.uniform3f(u, c[0] / 255, c[1] / 255, c[2] / 255), c4 = (u, c) => gl.uniform4f(u, c[0] / 255, c[1] / 255, c[2] / 255, c[3]);
    const five = new Float32Array([pal.deep, pal.mid, pal.light, pal.rim, pal.haze].flat().map((v) => v / 255)), moons = new Float32Array(MOONS.flat().map((v) => v / 255)), quad = () => { gl.bindVertexArray(VA.none.o); gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4); };
    const lit = (u) => { gl.uniform1f(u.uNight, night); gl.uniform3fv(u.uMoon, moons); };
    target(FBO.S, W, H, 1);
    for (const o of OPS) switch (o.kind) {
      case 'sky': { const u = use(prog.sky); gl.uniform2f(u.uRes, W, H); gl.uniform2f(u.uHz, o.hz.x, o.hz.y); gl.uniform2f(u.uN, o.hz.nx, o.hz.ny); gl.uniform1f(u.uUp, F * 0.9); gl.uniform1f(u.uF, F); gl.uniform1f(u.uRoll, cam.roll);
        gl.uniform2f(u.uSun, o.sun[0], o.sun[1]); gl.uniform1f(u.uSunR, o.sun[2]); gl.uniform4fv(u.uCl, o.cl); gl.uniform3fv(u.uK, new Float32Array([pal.k0, pal.k1, pal.k2, pal.k3, pal.k4].flat().map((v) => v / 255)));
        c4(u.uCc, pal.cloud); gl.uniform4fv(u.uS, new Float32Array([pal.s0, pal.s1, pal.s2, pal.s3].map((q) => [q[0] / 255, q[1] / 255, q[2] / 255, q[3]]).flat())); c4(u.uM, pal.mist); gl.uniform4f(u.uDisc, ...o.disc); gl.uniform3f(u.uDiscC, 0.80, 0.86, 0.80);
        gl.disable(gl.BLEND); quad(); gl.enable(gl.BLEND); break; }
      case 'ground': { heightMap(cam.x, cam.z); target(FBO.S, W, H, 1); const u = use(prog.ground); G.bind(u.uG, 6, texH); gl.uniform2f(u.uRes, W, H); gl.uniform2f(u.uC, CX, CY); gl.uniform2f(u.uRot, B.cr, B.sr); gl.uniform1f(u.uF, F); gl.uniform1f(u.uMax, NEAR_LAND);
        gl.uniform3f(u.uFw, B.fx, B.fy, B.fz); gl.uniform3f(u.uRt, B.rx, B.ry, B.rz); gl.uniform3f(u.uUp, B.ux, B.uy, B.uz); gl.uniform3f(u.uCam, cam.x, cam.y, cam.z); gl.uniform3f(u.uHm, HM.x, HM.z, HM.size); gl.uniform3fv(u.uPa, five); c3(u.uFarC, pal.far); gl.uniform2f(u.uFg, pal.fog, 17);
        gl.uniform4f(u.uHole, hole.x, hole.z, hole.r, hole.k); c3(u.uEarth, pal.earth); quad(); break; }
      case 'grad': { target(FBO.S, W, H, 1); const u = use(prog.grad); gl.uniform2f(u.uRes, W, H); gl.uniform1f(u.uY0, o.y0); gl.uniform1f(u.uY1, o.y1); c4(u.uM, pal.band); quad(); break; }
      case 'soft': sharp = o.k === 1 && o.dst === 'S'; finer = sharp && !!o.fine; rest(); if (o.k === 1) target(o.dst === 'D' ? FBO.D : FBO.S, W, H, 1); else { target(FBO.T, Math.ceil(W / o.k), Math.ceil(H / o.k), 1 / o.k); gl.clear(gl.COLOR_BUFFER_BIT); } break;
      case 'done': finer = false; rest(); if (o.k !== 1) { const w = vw, h = vh; target(o.dst === 'D' ? FBO.D : FBO.S, W, H, 1); const u = prog.blit.use().u; G.bind(u.uT, 7, T.T); gl.uniform2f(u.uView, W, H); gl.uniform4f(u.uQ, 0, 0, w * o.k, h * o.k); gl.uniform4f(u.uR, 0, 0, w / W, h / H); const f = o.fine && o.dst === 'S'; if (f) gl.blendFuncSeparate(gl.ONE, gl.ONE_MINUS_SRC_ALPHA, gl.ZERO, gl.ONE_MINUS_SRC_ALPHA); quad(); if (f) gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA); } break;
      case 'clip': clipR = o.r; break;
      case 'prim': use(prog.prim); at(VA.prim, o.first); gl.drawArraysInstanced(gl.TRIANGLE_STRIP, 0, 4, o.n); break;
      case 'ribbon': use(prog.ribbon); at(VA.ribbon, o.first); gl.drawArraysInstanced(gl.TRIANGLE_STRIP, 0, 32, o.n); break;
      case 'land': use(prog.land); gl.bindVertexArray(VA.land.o); gl.drawArrays(gl.TRIANGLES, o.first, o.n); break;
      case 'flora': { const t = pics.flora && pics.flora.t; if (!t) break; const u = use(prog.flora); G.bind(u.uA, 5, t); lit(u); c3(u.uFogC, pal.haze); gl.uniform4f(u.uClip, ...(clipR || [0, 0, 0, 0])); at(VA.flora, o.first); if (sharp) gl.blendFuncSeparate(gl.ONE, gl.ONE_MINUS_SRC_ALPHA, gl.ZERO, gl.ONE_MINUS_SRC_ALPHA); gl.drawArraysInstanced(gl.TRIANGLE_STRIP, 0, 24, o.n); if (sharp) rest(); break; }
      case 'blade': { const u = use(prog.blade); gl.uniform1f(u.uLw, o.lw); gl.uniform1f(u.uFog, o.fog); gl.uniform1f(u.uTip, o.tip); gl.uniform1f(u.uFlat, mix(0.35, 1.6, steepOf())); gl.uniform3fv(u.uPa, five); gl.uniform3f(u.uSpark, 0.5, 0.62, 0.2); at(VA.blade, o.first); gl.drawElementsInstanced(gl.TRIANGLES, o.mx * 36, gl.UNSIGNED_SHORT, 0, o.n); break; }
      case 'seal': { const t = pics.phi && pics.phi.t; target(FBO.S, W, H, 1); const u = use(prog.seal), s = o.s; G.bind(u.uM, 4, sealMask()); G.bind(u.uT, 5, t || T.blank); gl.uniform4f(u.uBox, s.x, s.y, s.s, s.s); const lx = SUNP ? SUNP.x - (s.x + s.s / 2) : -1, ly = SUNP ? SUNP.y - (s.y + s.s * 0.4) : 0, ll = Math.hypot(lx, ly) || 1; gl.uniform2f(u.uL, lx / ll, ly / ll - 0.35);
        lit(u); gl.uniform1f(u.uFogA, fogAt(s.z)); gl.uniform1f(u.uK, s.k); gl.uniform1f(u.uFoot, s.foot); c3(u.uFogC, pal.haze); c3(u.uRim, pal.sealRim); c3(u.uDeep, pal.sealDeep); gl.blendFuncSeparate(gl.ONE, gl.ONE_MINUS_SRC_ALPHA, gl.ZERO, gl.ONE_MINUS_SRC_ALPHA); quad(); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA); break; }
      case 'sheet': { const u = use(prog.sheet); gl.uniform4f(u.uBox, o.x, o.y, o.w, o.h); gl.uniform2f(u.uTurn, Math.cos(o.turn || 0), Math.sin(o.turn || 0)); gl.uniform1f(u.uGrow, o.grow || 40 * PR); gl.uniform1f(u.uA, o.a === undefined ? 1 : o.a); gl.uniform1f(u.uSeedP, o.seed || 1); gl.uniform1f(u.uInk, o.ink || 0); c3(u.uPaper, o.paper); c3(u.uPaper2, o.paper2); c3(u.uShade, o.blue || [20, 40, 70]); gl.uniform2f(u.uDrop, o.dx || 0, o.dy === undefined ? 8 * PR : o.dy); quad(); break; }
      case 'earth': { const u = use(prog.earth); gl.uniform2f(u.uRes, W, H); gl.uniform2f(u.uC, o.x, o.y); gl.uniform2f(u.uRot, Math.cos(o.turn), Math.sin(o.turn)); gl.uniform1f(u.uF, F); gl.uniform1f(u.uR, o.r); gl.uniform1f(u.uH, o.h); gl.uniform1f(u.uEnd, o.end); gl.uniform1f(u.uA, o.a); gl.uniform1f(u.uLight, o.light); c3(u.uEarth, o.earth); c3(u.uPale, o.pale); quad(); break; }
      case 'bank': { if (!o.tex) break; const u = use(prog.bank); G.bind(u.uI, 5, o.tex); G.bind(u.uJ, 6, o.two ? o.two.tex : T.blank); gl.uniform4f(u.uAt, o.x, o.y, o.w, o.h); gl.uniform4f(u.uFit, o.fx, o.fy, o.fw, o.fh); if (o.two) gl.uniform4f(u.uFit2, o.two.fx, o.two.fy, o.two.fw, o.two.fh); gl.uniform3f(u.uTwo, o.two ? o.two.gain : 1, o.two ? o.two.down : 0, o.two ? o.two.k : 0);
        gl.uniform3f(u.uGrow, o.up, o.k, o.a); gl.uniform1f(u.uTime, o.t); gl.uniform1f(u.uBlade, o.blade); gl.uniform1f(u.uCols, o.cols); gl.uniform1f(u.uGain, o.gain); gl.uniform1f(u.uCeil, o.ceil); gl.uniform1f(u.uLoose, o.loose); gl.uniform1f(u.uDown, o.down || 0); gl.uniform1f(u.uFlow, o.flow); gl.uniform1f(u.uSharp, o.sharp); gl.uniform1f(u.uGam, o.gam || 1); gl.uniform3fv(u.uRamp, new Float32Array(o.ramp.flat().map((v) => v / 255)));
        gl.bindVertexArray(VA.none.o); gl.blendFuncSeparate(gl.ONE, gl.ONE_MINUS_SRC_ALPHA, gl.ZERO, gl.ONE_MINUS_SRC_ALPHA); for (const q of [0, 1]) { gl.uniform1f(u.uPass, q); gl.drawArraysInstanced(gl.TRIANGLE_STRIP, 0, 12, o.cols * o.rows); } gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA); break; }
      /* a picture in a leaf (kind 0), a petal (1), a long leaf (2) or a drop (3): x, y its middle, a, b half its size, axis how
         it leans, pin [x, y, turn] where it hangs and how it swings, fit [x, y, w, h] the picture from its middle; fall [from, to, how
         much]: how it darkens on the way to its foot (0) from its tip (1); back [x, y, r, how much]: a light
         behind it, from its middle */
      case 'print': { const u = use(prog.print), f = o.fit || [0, 0, 1, 1]; G.bind(u.uI, 5, o.tex || T.blank); gl.uniform4f(u.uBox, o.x, o.y, o.a, o.b); gl.uniform3f(u.uPin, o.pin[0], o.pin[1], o.pin[2]); gl.uniform1f(u.uMore, o.shape === 3 ? 4 + 0.09 * Math.max(o.a, o.b) : 4); gl.uniform4f(u.uFit, f[0], f[1], f[2], f[3]); gl.uniform3fv(u.uTone, new Float32Array(o.tone.flat().map((v) => v / 255))); c3(u.uVein, o.vein); c3(u.uSide, o.side);
        gl.uniform1f(u.uKind, o.shape); gl.uniform1f(u.uAxis, o.axis || 0); gl.uniform3f(u.uFall, ...(o.fall || [0, 0, 0])); gl.uniform4f(u.uBack, ...(o.back || [0, 0, 1, 0])); { const h = new Float32Array([9e4, -9e4, 9e4, -9e4, 9e4, -9e4, 9e4, -9e4]); (o.hush || []).slice(0, 4).forEach((q, i) => h.set(q, i * 2)); gl.uniform2fv(u.uHush, h); } gl.uniform1f(u.uK, o.k || 0); gl.uniform1f(u.uGain, o.gain || 1); gl.uniform1f(u.uCeil, o.ceil === undefined ? 0.8 : o.ceil); gl.uniform1f(u.uSeed, o.seed || 1); gl.uniform1f(u.uRest, o.rest === undefined ? 0.42 : o.rest); gl.uniform1f(u.uA, o.alpha === undefined ? 1 : o.alpha); gl.uniform1f(u.uHas, o.tex ? 1 : 0); gl.uniform1f(u.uTime, tau); gl.uniform1f(u.uPx, Math.max(0.6, PR / 0.62)); 
        if (sharp) gl.blendFuncSeparate(gl.ONE, gl.ONE_MINUS_SRC_ALPHA, gl.ZERO, gl.ONE_MINUS_SRC_ALPHA); quad(); if (sharp) rest(); break; }
      /* a leaf seen from near by: x, y where it leaves the stem, long, wide (half), turn, rise, droop, shade; kind2 [how blunt at
         the stalk, how late it narrows, how much of it is eaten (0 to 1), from vein to vein in the page's pixels] */
      case 'leaf': { const u = use(prog.leaf), k = o.kind2 || [1.95, 4.6, 1, 30], g = o.glow || [0, 0, 1, 0]; gl.uniform4f(u.uBox, o.x, o.y, o.long, o.wide); gl.uniform4f(u.uHow, o.turn, o.rise || 0, o.droop || 0, o.shade === undefined ? 1 : o.shade); gl.uniform4f(u.uKind, ...k); gl.uniform4f(u.uGlow, ...g); gl.uniform3fv(u.uTone, new Float32Array(o.tone.flat().map((v) => v / 255))); c3(u.uVein, o.vein); c3(u.uDry, o.dry || [150, 128, 70]); c3(u.uGlowC, o.lamp || [150, 230, 90]);
        gl.uniform1f(u.uPx, PR / 0.62); gl.uniform1f(u.uSeed, o.seed || 1); gl.uniform1f(u.uRest, o.rest); gl.uniform1f(u.uA, o.a === undefined ? 1 : o.a); gl.uniform1f(u.uNight, night); if (sharp) gl.blendFuncSeparate(gl.ONE, gl.ONE_MINUS_SRC_ALPHA, gl.ZERO, gl.ONE_MINUS_SRC_ALPHA); quad(); if (sharp) rest(); break; }
      /* the face of a leaf (forum): line [x, top, long, half as wide] and glow in the page's pixels, veins [[y, half, strength]] */
      case 'folio': { target(FBO.S, W, H, 1); const u = use(prog.folio), v = new Float32Array(64), w = new Float32Array(16), n = Math.min(16, o.veins.length); o.veins.slice(0, 16).forEach((q, i) => v.set(q, i * 4)); (o.glow || []).slice(0, 4).forEach((q, i) => w.set(q, i * 4)); gl.uniform2f(u.uRes, W, H); gl.uniform4f(u.uL, ...o.line); gl.uniform4fv(u.uV, v); gl.uniform1f(u.uN, n); gl.uniform4fv(u.uGlow, w); gl.uniform1f(u.uPx, PR); gl.uniform1f(u.uA, o.a); gl.uniform1f(u.uTime, o.t); gl.uniform1f(u.uBase, o.rest); gl.uniform1f(u.uSeed, o.seed || 1); gl.uniform1f(u.uNight, night);
        gl.uniform3fv(u.uTone, new Float32Array(o.tone.flat().map((v) => v / 255))); c3(u.uVein, o.vein); c3(u.uGlowC, o.lamp || [150, 230, 90]); c3(u.uDry, o.dry || [150, 128, 70]); { const h = new Float32Array(16); (o.holes || []).slice(0, 4).forEach((q, i) => h.set(q, i * 4)); gl.uniform4fv(u.uHole, h); } gl.blendFuncSeparate(gl.ONE, gl.ONE_MINUS_SRC_ALPHA, gl.ZERO, gl.ONE_MINUS_SRC_ALPHA); quad(); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA); break; }
      /* one bell (music): x, y where it hangs, long, swing, tilt, spin, seed. part 0: what is seen of its inside; part 1: its outside, and
         the tips that roll towards us, the nearest last */
      case 'bell': { const u = use(prog.bell), rows = (side, first, n, face) => { gl.uniform3f(u.uRow, side, first, 0); gl.uniform1f(u.uFace, face); gl.drawArraysInstanced(gl.TRIANGLE_STRIP, 0, 18, n); }, near = (i) => Math.cos((i + 0.5) * Math.PI / 3 + o.spin), six = [0, 1, 2, 3, 4, 5].sort((p, q) => near(p) - near(q)); gl.bindVertexArray(VA.none.o); lit(u);
        gl.uniform4f(u.uB, o.x, o.y, o.long, o.a === undefined ? 1 : o.a); gl.uniform4f(u.uT, o.swing || 0, o.tilt || 0, o.spin || 0, o.seed || 0); gl.uniform4f(u.uL, ...(o.light || [0.6, -0.65, -0.45]), o.lit || 1); gl.uniform1f(u.uGlow, o.glow || 0); gl.uniform1f(u.uFog, o.fog || 0); c3(u.uLamp, o.lamp || [204, 255, 138]); c3(u.uIn, o.inside || [176, 196, 120]); c3(u.uFogC, pal.haze);
        if (sharp) gl.blendFuncSeparate(gl.ONE, gl.ONE_MINUS_SRC_ALPHA, gl.ZERO, gl.ONE_MINUS_SRC_ALPHA);
        if (!o.part) { for (const i of six) if (near(i) < 0) rows(i, 18, 7, 0); for (const i of six) rows(i, 0, 18, -1); } else { for (const i of six) rows(i, 0, 18, 1); for (const i of six) if (near(i) >= 0) rows(i, 18, 7, 0); }
        if (sharp) rest(); break; }
      /* inside a daisy (gate): c [x, y, how large], page [w, h], sun [x, y], fly [x, y, r, strength] in the page's pixels; how [open, tight, outside] */
      case 'daisy': { target(FBO.S, W, H, 1); const u = use(prog.daisy); gl.uniform2f(u.uRes, W, H); gl.uniform1f(u.uPx, PR); gl.uniform3f(u.uC, ...o.c); gl.uniform2f(u.uPage, ...o.page); gl.uniform2f(u.uSun, ...o.sun); gl.uniform4f(u.uHow, o.how[0], o.how[1], o.how[2], o.how[3] || 0); gl.uniform4f(u.uFly, ...o.fly); c3(u.uFlyC, o.lamp); gl.uniform3fv(u.uK, new Float32Array(o.tone.flat().map((v) => v / 255))); gl.uniform1f(u.uA, o.a); gl.uniform1f(u.uTime, o.t); gl.uniform1f(u.uTyped, o.typed); gl.uniform1f(u.uNight, night); gl.uniform4f(u.uEye, ...o.eye); gl.uniform4f(u.uGaze, ...o.gaze); gl.uniform3f(u.uBoil, ...o.boil); gl.uniform3fv(u.uGold, new Float32Array(o.gold.flat().map((v) => v / 255))); gl.blendFuncSeparate(gl.ONE, gl.ONE_MINUS_SRC_ALPHA, gl.ZERO, gl.ONE_MINUS_SRC_ALPHA); quad(); rest(); break; }
      case 'call': o.fn(gl, { use, quad, target, c3, c4, W, H, FBO, T, G }); target(FBO.S, W, H, 1); break;
    }
    gl.bindVertexArray(null); gl.disable(gl.BLEND);
    /* the light buffer */
    gl.bindFramebuffer(gl.FRAMEBUFFER, FBO.G); gl.viewport(0, 0, GW, GH); const u = prog.light.use().u; G.bind(u.uS, 0, T.S); G.bind(u.uD, 1, T.D); gl.uniform2f(u.uTex, 1 / W, 1 / H); quad();
  }
  const hole = { x: 0, z: 0, r: 0.1, k: 0 };
  let frameN = 0, blur = 0, still = false;
  function print(clk) {
    if (!still) frameN++; gl.bindFramebuffer(gl.FRAMEBUFFER, null); gl.viewport(0, 0, W, H); gl.disable(gl.BLEND); const u = prog.main.use().u;
    G.bind(u.uS, 0, T.S); G.bind(u.uD, 1, T.D); G.bind(u.uB, 2, T.G); G.bind(u.uV, 3, T.veil);
    gl.uniform2f(u.uTex, 1 / W, 1 / H); gl.uniform2f(u.uRes, W, H); gl.uniform1f(u.uSeed, (frameN % 97) * 13.7); gl.uniform1f(u.uK, Math.max(0.8, H / 620)); gl.uniform1f(u.uExp, pal.exp);
    let rays = 0, sx = 0.5, sy = 0.5; if (SUNP) { sx = SUNP.x / W; sy = 1 - SUNP.y / H; rays = (1 - smooth(0, 0.3, Math.max(0, -sx, sx - 1, -sy, sy - 1))) * sunK; }
    gl.uniform1f(u.uRays, rays); gl.uniform2f(u.uSun, sx, sy); gl.uniform1f(u.uTime, clk % 1000); gl.uniform1f(u.uIdle, still ? 0 : 1); gl.uniform1f(u.uHz, HZ); gl.uniform1f(u.uNight, night); gl.uniform1f(u.uBlur, blur);
    gl.uniform3f(u.uGlowC, ...pal.glowC); gl.uniform4f(u.uGl, ...pal.gl); gl.uniform3f(u.uMistC, ...pal.mistC); gl.uniform1f(u.uMistA, pal.mistA * (1 - steepOf())); gl.uniform1f(u.uMote, pal.mote); gl.uniform3f(u.uWashC, ...pal.washC); gl.uniform3f(u.uShadeC, ...pal.shadeC); gl.uniform3f(u.uLift, ...pal.lift);
    gl.bindVertexArray(VA.none.o); gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
    if (L.spark.n) { gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE); const s = prog.spark.use().u; gl.uniform2f(s.uView, W, H); gl.uniform1f(s.uSc, 1); gl.bindVertexArray(VA.spark.o); gl.bindBuffer(AB, VA.spark.b); gl.bufferData(AB, L.spark.a.subarray(0, L.spark.n), gl.STREAM_DRAW); for (const [loc, n, off] of VA.spark.layout) gl.vertexAttribPointer(loc, n, FL, false, 32, off); gl.drawArraysInstanced(gl.TRIANGLE_STRIP, 0, 4, L.spark.n / 8); gl.disable(gl.BLEND); }
    gl.bindVertexArray(null);
  }
  /* where the words are: rectangles in the picture's pixels, { x, y, w, h, k, r, rx, wash, dark }: how strong, how far it runs
     out (rx: farther to the sides, in long wisps), how much of it is paint (the rest only blur), and whether it is mist or shade */
  function veiled(rects) {
    const key = rects.map((r) => [r.x, r.y, r.w, r.h, r.k * 50, r.r, r.rx || 0, r.wash * 50, r.dark ? 1 : 0].map(Math.round).join()).join(';') + W + ',' + H; if (key === veilKey) return; veilKey = key; veil.fill(0);
    const cw = W / VW, ch = H / VH;
    for (const r of rects) { const rx = r.rx || r.r, q = r.r / rx, x0 = Math.max(0, Math.floor((r.x - rx) / cw)), x1 = Math.min(VW - 1, Math.ceil((r.x + r.w + rx) / cw)), y0 = Math.max(0, Math.floor((r.y - r.r) / ch)), y1 = Math.min(VH - 1, Math.ceil((r.y + r.h + r.r) / ch)), c = r.dark ? 1 : 0;
      for (let j = y0; j <= y1; j++) for (let i = x0; i <= x1; i++) { const X = (i + 0.5) * cw, Y = (j + 0.5) * ch, d = Math.hypot(Math.max(r.x - X, 0, X - r.x - r.w) * q, Math.max(r.y - Y, 0, Y - r.y - r.h)), v = d >= r.r ? 0 : 255 * r.k * smooth(r.r * (r.rx ? 0.34 + 0.66 * vn(X * 0.0072 + 3, Y * 0.050) : 0.55 + 0.45 * vn(X * 0.021 + 3, Y * 0.021)), r.r * 0.06, d), o = ((VH - 1 - j) * VW + i) * 4; if (v > veil[o + c]) { if (v >= veil[o + 1 - c]) veil[o + 2] = v * r.wash; veil[o + c] = v; } } }
    gl.pixelStorei(gl.UNPACK_ALIGNMENT, 4); gl.activeTexture(gl.TEXTURE3); gl.bindTexture(gl.TEXTURE_2D, T.veil); gl.texSubImage2D(gl.TEXTURE_2D, 0, 0, 0, VW, VH, gl.RGBA, gl.UNSIGNED_BYTE, veil);
  }

  function resize(st, k) {
    const cw = st.w, ch = st.h, pr = Math.min(st.dpr * 0.62, 1050 / Math.max(cw, ch)) * QL * (k || 1), w = Math.max(8, Math.round(cw * pr)), h = Math.max(8, Math.round(ch * pr));
    PR = pr; if (w !== W || h !== H) { W = w; H = h; GW = Math.max(2, Math.round(W / 10)); GH = Math.max(2, Math.round(H / 10)); cv.width = W; cv.height = H; targets(); }
    const hv = st.vh * pr; F = Math.min(hv * 0.9, W * 1.25); CX = W / 2; CY = (st.oy + st.vh / 2) * pr; wake = true;
  }
  return {
    G, gl, cv, cam, P, T, pics, picture, project, unproject, basis, coc, resize, open, stand, paint, run, print, veiled, pen, soft, clock, headAt, stemPts, seedsOnHead, head, bare, seedMark, bokeh, travel, sowHome, tuft, clearing, LAYOUTS, gusts, hand, hole, SUN, horizon, slice, fogAt, moonJ, rng,
    get B() { return B; }, get W() { return W; }, get H() { return H; }, get F() { return F; }, get PR() { return PR; }, get tau() { return tau; }, set tau(v) { tau = v; }, get pal() { return pal; }, get night() { return night; }, get QL() { return QL; }, set QL(v) { QL = v; }, get wake() { return wake; }, set wake(v) { wake = v; },
    get SUNP() { return SUNP; }, get steep() { return steepOf(); },
    tone(p, n) { pal = p; night = n; }, light(k, m) { sunK = k; moonK = m; }, seal(s) { sealIn = s; }, part(p) { partAt = p; }, fires(l) { fireLights = l; }, soften(v) { blur = v; }, set still(v) { still = v; },
    end() { dead = true; G.end(); },
  };
}
