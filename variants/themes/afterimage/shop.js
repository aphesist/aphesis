/* shop: what is long to work out and asks nothing of the page is worked out beside it, in a worker that is made of the functions
   in WORK: the plasters from their files, the φ as a field, as an outline and as an ember, the grain, the outline of a title. Where a browser
   gives none, they are done here, in their turn. They take plain numbers and give plain numbers. */
const WORK = {
  /* a plaster from its file: how it was packed is in the head of the file (corners guessed from the edge they were found on) */
  async plaster(buf) {
    const h = new DataView(buf), nv = h.getUint32(8, true), nf = h.getUint32(12, true), lo = [16, 20, 24].map((o) => h.getFloat32(o, true)), size = h.getFloat32(28, true);
    const b = new Uint8Array(await new Response(new Blob([buf.slice(32)]).stream().pipeThrough(new DecompressionStream('deflate-raw'))).arrayBuffer());
    let o = 0; const pl = (n) => { const r = b.subarray(o, o + n); o += n; return r; }, q = [0, 1, 2].map(() => [pl(nv), pl(nv)]), nx = pl(nv), ny = pl(nv), ao = pl(nv), al = pl(nv), ix = [0, 1, 2].map(() => [pl(nf), pl(nf)]);
    const idx = new Uint16Array(nf * 3), pa = new Int32Array(nv), pb = new Int32Array(nv); let hi = -1, seen = 0;
    for (let t = 0; t < nf; t++) {
      for (let j = 0; j < 3; j++) { const i = hi + 1 - (ix[j][0][t] | ix[j][1][t] << 8); idx[t * 3 + j] = i; if (i > hi) hi = i; }
      for (let j = 0; j < 3; j++) { const v = idx[t * 3 + j]; if (v !== seen) continue; let p = -1, c = -1; for (let k = 0; k < 3; k++) { const w = idx[t * 3 + k]; if (w < v) { if (p < 0) p = w; else c = w; } } pa[v] = p < 0 ? v - 1 : p; pb[v] = c >= 0 ? c : pa[v]; seen++; }
    }
    const un = (z) => (z & 1 ? -(z + 1) / 2 : z / 2), out = new ArrayBuffer(nv * 12), P = new Uint16Array(out), N = new Uint8Array(out), A8 = new Uint8Array(nv), C8 = new Uint8Array(nv), far = [0, 0, 0];
    for (let v = 0; v < nv; v++) {
      const a = pa[v], c = pb[v], g = a >= 0;
      for (let j = 0; j < 3; j++) { const r = P[v * 6 + j] = (g ? (P[a * 6 + j] + P[c * 6 + j]) >> 1 : 0) + un(q[j][0][v] | q[j][1][v] << 8); if (r > far[j]) far[j] = r; }
      N[v * 12 + 8] = (g ? (N[a * 12 + 8] + N[c * 12 + 8]) >> 1 : 0) + un(nx[v]); N[v * 12 + 9] = (g ? (N[a * 12 + 9] + N[c * 12 + 9]) >> 1 : 0) + un(ny[v]);
      A8[v] = (g ? (A8[a] + A8[c]) >> 1 : 0) + un(ao[v]); C8[v] = (g ? (C8[a] + C8[c]) >> 1 : 0) + un(al[v]); N[v * 12 + 10] = A8[v] * 255 / 63; N[v * 12 + 11] = C8[v] * 255 / 31;
    }
    return { lo, size, far, data: out, idx };
  },
  /* how far each point of a mask (its alpha, 0..255) is from its edge, less than nothing inside it, in pixels of the mask */
  distance(px, w, h) {
    const far = 1e6, N = Math.max(w, h), f = new Float64Array(N), v = new Int16Array(N), z = new Float64Array(N + 1), n = w * h, a = new Float64Array(n), b = new Float64Array(n), out = new Float32Array(n);
    const row = (g, o, st, len) => { let k = 0; for (let q = 0; q < len; q++) f[q] = g[o + q * st]; v[0] = 0; z[0] = -far; z[1] = far;
      for (let q = 1; q < len; q++) { let s; do { const r = v[k]; s = (f[q] + q * q - f[r] - r * r) / (2 * q - 2 * r); } while (s <= z[k] && --k > -1); k++; v[k] = q; z[k] = s; z[k + 1] = far; }
      k = 0; for (let q = 0; q < len; q++) { while (z[k + 1] < q) k++; const r = v[k]; g[o + q * st] = (q - r) * (q - r) + f[r]; } };
    for (let i = 0; i < n; i++) { const m = px[i] / 255; a[i] = m >= 1 ? 0 : m <= 0 ? far : Math.max(0, 0.5 - m) ** 2; b[i] = m <= 0 ? 0 : m >= 1 ? far : Math.max(0, m - 0.5) ** 2; }
    [a, b].forEach((g) => { for (let x = 0; x < w; x++) row(g, x, w, h); for (let y = 0; y < h; y++) row(g, y * w, 1, w); });
    for (let i = 0; i < n; i++) out[i] = Math.sqrt(a[i]) - Math.sqrt(b[i]); return out;
  },
  /* the letter: the open φ and the closed one, in parts of the φ's box; the field is half as large again as the box */
  letter(open, shut, n) { const out = new Float32Array(n * n * 2); [open, shut].forEach((m, c) => { const f = WORK.distance(m, n, n); for (let i = 0; i < n * n; i++) out[i * 2 + c] = U.clamp(f[i] / n * 1.5, -1, 1); }); return out; },
  /* The outline of the letter in straight pieces, for each [u, s] of a list: u how far it is from the open one to the closed one, s how large it
     will be seen. It is where the field of distances goes through nothing, and is followed from one cell of the field to the next. Each cell has four
     sides, t(op), l(eft), b(elow) and r(ight), and which of its corners are inside says by which it comes in and by which it goes out, with the
     inside always to the left (way). Then as many steps as stay within `near` of one line are made one piece, no longer than `far`; both are in
     parts of the letter's box. With every piece is said how fast it is on its way there: how far it would come while u goes from 0 to 1. Every
     piece, from, to and that, is written once for each corner of the strip that is laid along it. First of all comes where the pieces of each
     begin, and where the last of them end */
  outline(field, n, list) {
    const way = ['', 'lt', 'tr', 'lr', 'bl', 'bt', 'trbl', 'br', 'rb', 'ltrb', 'tb', 'lb', 'rl', 'rt', 'tl', ''], next = new Int32Array(n * n * 2).fill(-1), out = [], from = [0], far = 0.08, B = 8;
    for (const [u, s] of list) {
      const near = 0.4 / s, on = [], at = (i) => field[i * 2] + (field[i * 2 + 1] - field[i * 2]) * u;
      /* a side is known by its first point, and by whether it goes across (even) or down (odd) */
      const side = (c, i) => (c === 't' ? i * 2 : c === 'l' ? i * 2 + 1 : c === 'b' ? (i + n) * 2 : i * 2 + 3), turn = (i) => field[i * 2 + 1] - field[i * 2];
      const place = (q) => { const i = q >> 1, down = q & 1, j = i + (down ? n : 1), a = at(i), k = a / (a - at(j)), steep = Math.hypot(at(i + 1) - at(i - 1), at(i + n) - at(i - n)) * n / 3; return [((i % n) + 0.5 + (down ? 0 : k)) / n * 1.5 - 0.25, (Math.floor(i / n) + 0.5 + (down ? k : 0)) / n * 1.5 - 0.25, Math.min(3, Math.abs(U.lerp(turn(i), turn(j), k)) / steep)]; };
      for (let Y = 0; Y < n - 1; Y += B) for (let X = 0; X < n - 1; X += B) {
        if (Math.abs(at(Math.min(n - 1, Y + B / 2) * n + Math.min(n - 1, X + B / 2))) > (B + 2) * 1.5 / n) continue;
        for (let y = Y; y < Math.min(n - 1, Y + B); y++) for (let x = X; x < Math.min(n - 1, X + B); x++) { const i = y * n + x, w = way[(at(i) < 0) + (at(i + 1) < 0) * 2 + (at(i + n) < 0) * 4 + (at(i + n + 1) < 0) * 8]; for (let k = 0; k < w.length; k += 2) { const q = side(w[k], i); next[q] = side(w[k + 1], i); on.push(q); } }
      }
      for (const first of on) {
        if (next[first] < 0) continue; const l = []; for (let q = first; q >= 0;) { l.push(place(q)); const w = next[q]; next[q] = -1; if (w === first) { l.push(l[0]); break; } q = w; }
        for (let a = 0, b; a < l.length - 1; a = b) {
          /* lo and hi: between which directions a line has to lie to come near enough to every step so far */
          const [x, y, v0] = l[a], o = Math.atan2(l[a + 1][1] - y, l[a + 1][0] - x); let lo = -9, hi = 9, fast = v0; b = a + 1;
          for (let e = b; e < l.length; e++) { const dx = l[e][0] - x, dy = l[e][1] - y, w = Math.hypot(dx, dy), d = Math.atan2(dy, dx) - o, v = d > Math.PI ? d - 2 * Math.PI : d < -Math.PI ? d + 2 * Math.PI : d, t = w > near ? Math.asin(near / w) : 4; if (w > far || v < lo || v > hi) break; b = e; lo = Math.max(lo, v - t); hi = Math.min(hi, v + t); fast = Math.max(fast, l[e][2]); }
          for (let c = 0; c < 4; c++) out.push(x, y, l[b][0], l[b][1], fast);
        }
      }
      from.push(out.length / 20);
    }
    const a = new Float32Array(from.length + out.length); a.set(from); a.set(out, from.length); return a;
  },
  /* the outline of a title, in parts of its height */
  name(m, w, h) { const d = WORK.distance(m, w, h); for (let i = 0; i < d.length; i++) d[i] /= h; return d; },
  /* the grain of the film, as large as it is seen, in a square of n points that goes on where it ends: two layers of it, k[0] and k[1] grains across.
     What is soft in both, together (r); what is not soft, of the first (g) and of the second (b); and what is soft in the first, by itself (a) */
  grain(n, k) {
    const out = new Uint8Array(n * n * 4), r = U.rng(77), all = k.map((m) => {
      const f = new Float32Array(m * m), soft = new Float32Array(m * m), hard = new Float32Array(m * m); for (let i = 0; i < m * m; i++) f[i] = (r() + r() + r() + r() - 2) * 0.86;
      for (let y = 0, i = 0; y < m; y++) for (let x = 0; x < m; x++, i++) { soft[i] = U.clamp(f[i] * 0.42 + (f[y * m + (x + 1) % m] + f[(y + 1) % m * m + x] + f[y * m + (x + m - 1) % m] + f[(y + m - 1) % m * m + x]) * 0.10, -0.5, 0.5); hard[i] = r(); }
      /* stretched from m to n points, first across and then down */
      const at = new Int32Array(n * 2), by = new Float32Array(n), wide = (l) => {
        const row = new Float32Array(m * n), to = new Float32Array(n * n);
        for (let y = 0; y < m; y++) for (let x = 0; x < n; x++) { const a = l[y * m + at[x * 2]]; row[y * n + x] = a + (l[y * m + at[x * 2 + 1]] - a) * by[x]; }
        for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) { const a = row[at[y * 2] * n + x]; to[y * n + x] = a + (row[at[y * 2 + 1] * n + x] - a) * by[y]; }
        return to;
      };
      for (let x = 0; x < n; x++) { const q = (x + 0.5) * m / n - 0.5, i = Math.floor(q); at[x * 2] = (i + m) % m; at[x * 2 + 1] = (i + 1) % m; by[x] = q - i; } return [wide(soft), wide(hard)];
    });
    for (let i = 0, o = 0; i < n * n; i++, o += 4) { const s = all[0][0][i]; out[o] = U.clamp(0.5 + (s * 1.25 + all[1][0][i] * 0.9) / 2.2) * 255; out[o + 1] = all[0][1][i] * 255; out[o + 2] = all[1][1][i] * 255; out[o + 3] = (0.5 + s) * 255; }
    return out;
  },
  /* the φ as something looked at for too long, in grey (burn.js says what the grey means): a square of n, from its field of n0 */
  ember(field, n0, n, seed) {
    const p = new Uint8ClampedArray(n * n), r = U.rng(seed + 5), { smooth, lerp, clamp } = U;
    const at = (u, v) => { const X = clamp((u + 0.25) / 1.5, 0, 0.999) * n0 - 0.5, Y = clamp((v + 0.25) / 1.5, 0, 0.999) * n0 - 0.5, i = Math.max(0, Math.min(n0 - 2, Math.floor(X))), j = Math.max(0, Math.min(n0 - 2, Math.floor(Y))), a = X - i, b = Y - j, g = (q, w) => { const o = (w * n0 + q) * 2; return field[o] < 0.006 ? field[o] : field[o + 1]; };
      return lerp(lerp(g(i, j), g(i + 1, j), a), lerp(g(i, j + 1), g(i + 1, j + 1), a), b); };
    const rows = new Float32Array(n * 2).map(() => r()), e = 1 / 300;
    for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) {
      const u = (i + 0.5) / n, v = (j + 0.5) / n, d = at(u, v), o = j * n + i; if (d > 0.012) { p[o] = 110; continue; }
      const X = u * 1090, Y = v * 1090, dx = at(u + e, v) - at(u - e, v), dy = at(u, v + e) - at(u, v - e), l = Math.hypot(dx, dy) || 1, face = (dx * 0.95 - dy * 0.3) / l, deep = Math.max(0, -d * 1090);
      const w = U.noise(X * 0.011 + seed * 3, Y * 0.013), k1 = U.noise(X * 0.02 + 40 + seed, Y * 0.62 + seed * 9), k2 = U.noise(X * 0.007 + seed * 5, Y * 0.31 + 7), g = r();
      /* from the edge to the middle, unevenly, and pulled along the lines it was dragged by */
      let b = 1.02 * smooth(0, 50, deep) + (w - 0.5) * 0.62 + (k2 - 0.5) * 0.42 + 0.16 * face * (1 - smooth(0, 40, deep)); b = clamp(b + (g - 0.5) * 0.10);
      let t = 0.12 + 0.68 * b;
      const line = smooth(0.70, 0.86, k1) * (0.35 + 0.65 * w), dark = smooth(0.25, 0.11, k1) * smooth(4, 26, deep); t = lerp(lerp(t, 0.84, line * 0.6), 0.03, dark * 0.8);
      const run = 11 + 12 * w + 52 * Math.pow(U.noise(X * 0.004 + 9, Y * 0.17 + seed * 21), 3) + 9 * Math.pow(rows[j], 4), hot = smooth(0.0, 0.8, face) * Math.pow(smooth(run, 0, deep), 1.25), ash = smooth(-0.45, -0.98, face) * smooth(4 + 12 * rows[n + j] * w, 1, deep) * 0.7;
      t = lerp(lerp(t, 0.03, ash), 1, clamp(hot * 1.25)); p[o] = clamp(t + (g - 0.5) * 0.05) * 255;
    }
    return p;
  },
};
/* do(name, ...what it takes) promises the answer; end() lets the worker go */
function Shop() {
  const wait = new Map(), here = (id) => { const q = wait.get(id); if (q) { wait.delete(id); new Promise((ok) => ok(WORK[q.name](...q.args))).then(q.ok, q.no); } }; let w = null, n = 0;
  try {
    const of = (o, l) => '{' + l.map((k) => (new RegExp('^(async )?' + k + '\\(').test(String(o[k])) ? '' : k + ':') + o[k]).join(',') + '}';
    const url = URL.createObjectURL(new Blob(['const clamp=' + U.clamp + ';const U=' + of(U, ['clamp', 'lerp', 'rng', 'smooth', 'hash', 'noise']) + ';const WORK=' + of(WORK, Object.keys(WORK)) + ';onmessage=(e)=>{const [id,name,args]=e.data;new Promise((ok)=>ok(WORK[name](...args))).then((v)=>postMessage([id,v],v.buffer?[v.buffer]:v.data?[v.data,v.idx.buffer]:[]),(x)=>postMessage([id,null,String(x)]));};'], { type: 'text/javascript' }));
    w = new Worker(url); setTimeout(() => URL.revokeObjectURL(url), 4000);
    w.onmessage = (e) => { const [id, v, x] = e.data, q = wait.get(id); if (!q) return; wait.delete(id); if (x) q.no(new Error(x)); else q.ok(v); };
    w.onerror = () => { if (w) w.terminate(); w = null; [...wait.keys()].forEach(here); };
  } catch (_) { w = null; }
  return {
    do: (name, ...args) => new Promise((ok, no) => { const id = ++n; wait.set(id, { name, args, ok, no }); if (w) w.postMessage([id, name, args]); else here(id); }),
    end() { wait.clear(); if (w) w.terminate(); w = null; },
  };
}
