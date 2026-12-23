/* the marks: a second small canvas on the same grid, for what is drawn cell by cell. The inks are told apart by channel:
   red is black, green is ultramarine, red and green bare paper; blue turns over whatever is under it, which is black on
   paper and lemon on ultramarine; blue and green is that lemon itself, for a cell that stands on ink. */
const INK = { black: '#f00', blue: '#0f0', paper: '#ff0', flip: '#00f', lit: '#0ff' };
function marks(E) {
  const { U } = E, cv = U.canvas(4, 4), x = U.ctx(cv, { willReadFrequently: true });
  return {
    cv, x,
    size(w, h) { if (cv.width !== w || cv.height !== h) { cv.width = w; cv.height = h; } },
    clear() { x.clearRect(0, 0, cv.width, cv.height); },
    /* a run of cells */
    r(c, i, j, w, h) { x.fillStyle = INK[c]; x.fillRect(Math.round(i), Math.round(j), Math.max(1, Math.round(w)), Math.max(1, Math.round(h))); },
    /* the cell that is being written: the one lit point there is, in a frame of the ink it is seen on */
    lit(i, j, s) { i = Math.round(i - s / 2); j = Math.round(j - s / 2); x.fillStyle = INK.blue; x.fillRect(i - 1, j - 1, s + 2, s + 2); x.fillStyle = INK.lit; x.fillRect(i, j, s, s); },
    /* a line of cells from one place to another (each cell `s` wide), every cell asked first */
    line(c, x0, y0, x1, y1, s, ask) { x.fillStyle = INK[c]; const n = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0)) / s; for (let k = 0; k <= n; k++) { const t = n ? k / n : 0, i = Math.round((x0 + (x1 - x0) * t) / s) * s, j = Math.round((y0 + (y1 - y0) * t) / s) * s; if (!ask || ask(k, i, j)) x.fillRect(i, j, s, s); } },
  };
}
/* a number that is always the same for the same place */
const pick = (a, b) => { let h = Math.imul(a | 0, 374761393) + Math.imul(b | 0, 668265263); h = Math.imul(h ^ (h >>> 13), 1274126177); return ((h ^ (h >>> 16)) >>> 0) / 4294967296; };
