/* coming: how this world takes the place of another. The letter goes off, once; and what is left of the last world is what the
   eye has kept of it. It is there in its opposite colours, its three layers no longer on one another, it slides with the look
   (an afterimage is in the eye, not on the page), goes through the flight of colours, the faint parts first, and comes apart
   into single grains, with the new film already behind it. The flash is drawn on the picture of the last world; then that
   picture is put away, and the rest happens in the film itself. */
const Coming = {
  on: false, old: null, k: 0, n: 0, open: false, seen: false, lit: false, tex: null, made: null, at: null,
  arrive(x, a) {
    const W = x.canvas.width, H = x.canvas.height, d = a.dpr; x.setTransform(1, 0, 0, 1, 0, 0);
    if (!this.on) { V.arrive(x, a); return; }
    if (a.k >= 1) { x.clearRect(0, 0, W, H); this.old = null; this.open = false; return; }
    if (this.old !== a.old) { this.old = a.old; this.n = 0; this.made = null; this.at = null; this.open = this.seen = this.lit = false; } this.n++; this.k = a.k;
    /* nothing flashes for whoever asked for stillness */
    if (V.reduced) { x.globalCompositeOperation = 'copy'; x.globalAlpha = 1 - a.k; x.drawImage(a.old, 0, 0); x.globalAlpha = 1; return; }
    /* a slow machine is still making the new sheet: the flash waits for it, so that it is seen */
    const f = U.clamp(Math.min(a.k / 0.13, V.hold ? 1 : this.n / 6)); if (f >= 1) { this.open = true; if (this.seen) { x.clearRect(0, 0, W, H); return; } }   /* not before the new sheet has the old one on it */
    x.globalCompositeOperation = 'copy'; x.drawImage(a.old, 0, 0); x.globalCompositeOperation = 'lighter';
    const b = a.S.seal, shut = a.S.night > 0.5, cx = (b.x + b.s / 2) * d, cy = (b.y + b.s * 0.46) * d, e = f * f * (3 - 2 * f), r = U.lerp(b.s * 0.62 * d, Math.hypot(W, H) * 1.05, e), g = x.createRadialGradient(cx, cy, 0, cx, cy, r), c = (v) => (shut ? 'rgba(255,196,142,' : 'rgba(255,253,246,') + v.toFixed(3) + ')' /* through a closed lid it is warm */, top = U.lerp(0.55, 1, e);
    [[0, 1], [0.16, 0.86], [0.34, 0.58], [0.55, 0.28], [0.78, 0.08], [1, 0]].forEach(([s, v]) => g.addColorStop(s, c(v * top))); x.fillStyle = g; x.fillRect(0, 0, W, H);
  },
  /* the last world as a picture for the film; made once */
  sheet(G) {
    const gl = G.gl, o = this.old; if (!o || !this.open) { if (this.tex && !o) { gl.deleteTexture(this.tex); this.tex = null; this.made = null; } return null; }
    if (this.made !== o) {
      const k = Math.min(1, 1440 / Math.max(o.width, o.height)), w = Math.max(2, Math.round(o.width * k)), h = Math.max(2, Math.round(o.height * k)), c = U.canvas(w, h); U.ctx(c).drawImage(o, 0, 0, w, h);
      if (this.tex) gl.deleteTexture(this.tex); this.tex = G.tex(w, h, { src: c, mip: true }); this.made = o; this.at = [S.ptr.x, S.ptr.y]; this.go = [0, 0];
    }
    this.seen = true; const u = U.clamp((this.k - 0.13) / 0.87), t = [(S.ptr.seen ? (S.ptr.x - this.at[0]) * 0.30 : 0) + 26 * u, (S.ptr.seen ? (S.ptr.y - this.at[1]) * 0.30 : 0) - 15 * u]; this.go = [0, 1].map((i) => U.lerp(this.go[i], t[i], V.hold ? 1 : 0.5));
    return { tex: this.tex, u, go: this.go };
  },
};
