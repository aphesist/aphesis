/* the seven doors, and what each does to the memory when it is reached for.
   A door is a small body in twelve held turns, cut to the grid beforehand; at rest one of them now and then takes a
   step. Reached for, it turns, and draws what lies behind it through the whole page, one cell wide. */
const DOORS = ['book', 'descent', 'archive', 'wall', 'forum', 'music', 'me'];
const SHEET = {}; const sheets = Promise.all([[36, asset('doors36.png')], [24, asset('doors24.png')]].map(([n, s]) => U.bitmap(s).then((im) => { SHEET[n] = im; })));
/* the bits of a text, as it is really kept: utf-8, the highest bit first */
const UTF = new TextEncoder(), bitsOf = (s) => { const b = UTF.encode(s), o = new Uint8Array(b.length * 8); b.forEach((v, i) => { for (let k = 0; k < 8; k++) o[i * 8 + k] = (v >> (7 - k)) & 1; }); return o; };
/* what is being typed in the corner now */
const spoken = () => { const p = document.getElementById('aph-passage'); return p ? p.textContent.replace(/^\s*>+\s*/, '').replace(/[\u2588\u258c\u2590_]\s*$/, '') : ''; };
const SAID = { of: null, bits: null }, spokenBits = (or) => { const s = spoken() || or || ''; if (s !== SAID.of) { SAID.of = s; SAID.bits = bitsOf(s); } return SAID.bits; };

function doors(E) {
  const { S, U, M, A } = E, at = DOORS.map((_, i) => 1 + (i * 5) % 3); let vis = 0, was = 0, turned = -1, want = 0, tag = null, tagT = -1e9, heard = -1, air = 0;
  const REACH = {
    /* two wires cross in it, and on each hang the rings of a whole memory */
    wall(X, Y, k) {
      const L = k * Math.max(E.cw, E.ch); M.r('black', X - L, Y, 2 * L, 1); M.r('black', X, Y - L, 1, 2 * L); const b = spokenBits('wall');
      for (let s = -1; s < 2; s += 2) for (let v = 0; v < 2; v++) for (let i = 34, n = 0; i < L; i += 13, n++) { const q = b[(n + v * 40 + (s + 1) * 20) % b.length], x = v ? X : X + s * i, y = v ? Y + s * i : Y; for (let j = -3; j <= 3; j++) { const a = q ? j : -j; M.r(q ? 'blue' : 'black', x + j - 1, y + a - 1, 1, 1); M.r(q ? 'blue' : 'black', x + j + 1, y + a + 1, 1, 1); } }
    },
    /* the page is a disc, and this is its hub: the sentence in the corner is written along the tracks */
    archive(X, Y, k) {
      const b = spokenBits('archive'); let n = 0; for (let j = 0; j < 26 * k; j++) { const r = 30 + j * 7, a0 = E.run * (j % 3 === 1 ? -0.012 : 0.017) * (1 + (j % 4)) + j * 1.7, c = j % 5 === 4 ? 'blue' : 'black', st = Math.max(1, Math.round(r / 26)) * 2 / r; for (let a = 0; a < 6.283; a += st, n++) if (b[n % b.length] && (j > 3 || a > j * 0.4)) { const w = st * r > 5 ? 2 : 1; for (let q = 0; q < st * r * 0.75; q++) M.r(c, X + Math.cos(a0 + a + q / r) * r, Y + Math.sin(a0 + a + q / r) * r, 1, w > 1 ? 1 : 1); } }
    },
    /* the stack goes on beneath it, sheet under sheet, each kept in larger pixels than the last */
    book(X, Y, k) {
      let y = Y + 14; for (let j = 0; j < 17 * k; j++) { const p = 1 << Math.min(4, Math.floor(j / 3.4)), w = 24 + j * 2.4, h = w * 0.56; y += 10 + p * 1.7; const c = j % 3 === 2 ? 'blue' : 'black', far = (q) => pick(q, j * 7) > j * 0.042;
        M.line(c, X - w, y, X, y + h, p, far); M.line(c, X, y + h, X + w, y, p, far); if (j < 2) { M.line(c, X - w, y, X - w * 0.62, y - h * 0.38, p, far); M.line(c, X + w, y, X + w * 0.62, y - h * 0.38, p, far); } }
    },
    /* under it the lines close to a well, and something is falling into it, always */
    descent(X, Y, k) {
      const H = E.ch - Y, n = Math.floor(H / 5 * k); for (let j = 0; j < n; j++) { const t = j / (H / 5), w = 96 * Math.pow(1 - t, 2.2) + 2.5, y = Y + 24 + j * 5; for (let s = -1; s < 2; s += 2) { const a = X + s * w, l = 3 + 26 * Math.pow(1 - t, 1.5) * (0.4 + 0.6 * pick(j, s + 3)); M.r(j % 4 ? 'black' : 'blue', s > 0 ? a : a - l, y, l, 1); } }
      const f = (E.run % 26) / 26, y = Y + 20 + f * f * (H - 10); for (let q = 5; q > 0; q--) M.r('blue', X - 2, y - q * (4 + f * 16), 4, Math.max(1, 4 - q)); M.lit(X, y, 4);
    },
    /* one closed line through all of them, laid as a track is laid on a board */
    forum(X, Y, k, me) {
      const o = S.doors.map((d) => [Math.round(d.x / E.cell), Math.round(d.y / E.cell)]), P = [], n = o.length, go = (a, b) => { const dx = b[0] - a[0], dy = b[1] - a[1], m = Math.min(Math.abs(dx), Math.abs(dy)), sx = Math.sign(dx), sy = Math.sign(dy); const f = Math.abs(dx) > Math.abs(dy) ? [(Math.abs(dx) - m) / 2 * sx, 0] : [0, (Math.abs(dy) - m) / 2 * sy]; [[a[0] + f[0], a[1] + f[1]], [a[0] + f[0] + m * sx, a[1] + f[1] + m * sy], b].forEach((q) => P.push(q)); };
      P.push(o[me]); for (let q = 0; q < n; q++) go(o[(me + q) % n], o[(me + q + 1) % n]); let L = 0; const seg = P.slice(1).map((p, i) => { const l = Math.max(Math.abs(p[0] - P[i][0]), Math.abs(p[1] - P[i][1])); L += l; return l; }); let left = L * k, run = 0; const spot = (E.run * 9) % Math.max(1, L);
      for (let i = 0; i < seg.length && left > 0; i++) { const a = P[i], b = P[i + 1], t = Math.min(1, left / Math.max(1, seg[i])); M.line('black', a[0], a[1], a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, 1); M.line('blue', a[0] + 3, a[1] + 3, a[0] + 3 + (b[0] - a[0]) * t, a[1] + 3 + (b[1] - a[1]) * t, 1); if (spot >= run && spot < run + seg[i] && spot < L * k) { const z = (spot - run) / Math.max(1, seg[i]); M.lit(a[0] + (b[0] - a[0]) * z + 1, a[1] + (b[1] - a[1]) * z + 1, 4); } run += seg[i]; left -= seg[i]; }
    },
    /* a line through the page, and it trembles as the air does; with the ear closed it trembles as if it remembered */
    music(X, Y, k) {
      if (heard !== E.step) { heard = E.step; air = A.Sound ? A.Sound.level().rms : 0; } const a = 18 + 60 * U.clamp(air * 9); for (let i = 0; i < E.cw; i += 2) { const d = Math.abs(i - X), e = U.clamp((k * 1.25 * E.cw - d) / 60) * U.smooth(16, 70, d), v = Math.pow(U.noise(i * 0.045 - E.step * 0.35, 3.1), 2.2) * (0.5 + 0.9 * U.noise(i * 0.31 + E.step * 0.6, 9)), h = Math.round(a * e * v * 1.9); if (e > 0) M.r(h > 13 ? 'blue' : 'black', i, Y - h, 1, 2 * h + 1); }
    },
    /* it gives off everything at once */
    me(X, Y, k) {
      for (let i = 0; i < 44; i++) { const a = (i + E.run * 0.02) / 44 * 6.283, r0 = 27 + 9 * pick(i, 1), r1 = r0 + (90 + 330 * pick(i, 2)) * k, n = (r1 - r0) / 2; for (let q = 0; q < n; q++) { const r = r0 + q * 2; if (pick(i, q >> 3) < 0.25 + 0.75 * q / n) continue; M.r(i % 6 === 0 ? 'blue' : 'black', X + Math.cos(a) * r, Y + Math.sin(a) * r, 2, 1); } }
    },
  };
  return {
    /* whether they are on their way in or out */
    get turning() { return vis !== want; }, get shown() { return vis; },
    /* whether something is on its way through what the one that is reached for has drawn; the line of the music only trembles */
    get runs() { return S.u < 0.5 && S.focus >= 0 && S.focusK > 0.02 && /^(archive|descent|forum|me)$/.test(S.doors[S.focus].id); },
    /* where the name of the door that is reached for stands, seen from the door */
    read(now) {
      const f = S.focusK > 0.02 ? S.focus : -1; if (f < 0) { tag = null; return; } if (tag && tag.f === f && now - tagT < 200) return; tagT = now;
      const d = S.doors[f], tx = d.a.querySelector('.tx'), r = tx && tx.getBoundingClientRect(); tag = { f, x: r ? r.left - d.x : 0, y: r ? r.top + S.oy - d.y : 0, w: r ? r.width : 0, h: r ? r.height : 0 };
    },
    draw() {
      const c = E.cell, n = c * 36 <= 84 && !S.phone ? 36 : 24, im = SHEET[n], dt = Math.min(0.2, (E.now - was) / 1000 || 0), step = E.step !== turned; was = E.now; turned = E.step;
      want = S.ring && !S.route && !(V.chooser && V.chooser.on) ? 1 : 0; vis = V.hold ? want : U.clamp(vis + Math.sign(want - vis) * dt * 2.6); if (vis <= 0 || !im) return; const f = S.focus, k = f >= 0 ? S.focusK : 0;
      if (k > 0.02) {
        const d = S.doors[f], X = Math.round(d.x / c), Y = Math.round(d.y / c); if (REACH[d.id]) REACH[d.id](X, Y, U.clamp(k * 1.06) * vis, f);
        if (tag && tag.f === f && tag.w > 2) M.clear(Math.floor((d.x + tag.x) / c) - 5, Math.floor((d.y + tag.y) / c) - 4, Math.ceil(tag.w / c) + 10, Math.ceil(tag.h / c) + 8);
      }
      S.doors.forEach((d, i) => {
        const row = DOORS.indexOf(d.id); if (row < 0) return; const X = Math.round(d.x / c) - n / 2, Y = Math.round(d.y / c) - n / 2, on = i === f && k > 0.02; if (!E.frozen && step && (on ? E.step % (FPS ? 1 : 2) === 0 : pick(E.step, i + 40) > 0.975)) at[i] = (at[i] + 1) % 12;
        const g = on ? 5 : k > 0.02 ? 3 : 0; if (g) M.clear(X - g, Y - g, n + 2 * g, n + 2 * g); M.draw(im, at[i], row, n, X, Y); M.wear(X, Y, n, n, 1 - vis * (on ? 1 : 1 - 0.62 * k));
      });
    },
  };
}
