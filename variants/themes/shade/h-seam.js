/* the gate's line is a mouth that has been sewn up. Every letter undoes a stitch, from the middle outwards, and the lips part a little; a wrong word and the thread is drawn tight again, all of it at once; the right one, and it
   gapes, and what is asked next is written into it */
function Seam(V) {
  const n = STITCHES, st = new Float32Array(n), order = Array.from({ length: n }, (_, i) => i).sort((a, b) => Math.abs(a - (n - 1) / 2) - Math.abs(b - (n - 1) / 2) || b - a); let kept = null, there = 0, gape = 0, up = 0, shake = 0, was = '', no = false, t = 0;
  const near = (v, w, k, dt) => v + (w - v) * (1 - Math.pow(k, dt));
  return {
    /* `off`: the sheet it is sewn into is in the air. The thread is drawn in once that lies there, and is out again before it has left its place */
    now(dt, calm, off) {
      there = calm ? +!off : U.clamp(there + (off ? -dt / 0.16 : dt / 0.4), 0, 1); if (!there) return null;
      const step = V.gate.step(), l = V.gate.line() || (step === 'one' ? null : kept); if (!l || step === 'desk') return null; kept = l; t += dt; const m = V.gate.letters(), wrong = V.gate.wrong(), all = step !== 'one'; if (wrong && !no) shake = 1; no = wrong; shake = Math.max(0, shake - dt / 0.7);
      order.forEach((i, j) => { const want = all || j < m ? 1 : j === m && !calm && !wrong && t * 0.943 % 1 < 0.5 ? 0.085 : 0; st[i] = calm ? +(want > 0.5) : near(st[i], want, want > 0.5 ? 0.012 : 0.0006, dt); });
      const w = step === 'opening' ? 0.088 * VEILED.px : step === 'two' ? 31 : m ? 3 + 9 * Math.min(1, m / n) : 0; gape = calm ? w : near(gape, w, 0.03, dt); up = calm ? +(step === 'two') : near(up, step === 'two' ? 1 : 0, 0.03, dt);
      /* as wide as the lips are, and once it has opened as wide as what is written there */
      const mid = (l.left + l.right) / 2, half = VEILED.px * 0.148, hw = half + (Math.max(half, (l.right - l.left) / 2) - half) * up;
      return { x0: mid - hw, x1: mid + hw, y: VEILED.y - 19 * up, n, gape, curve: -4 * (1 - Math.min(1, gape / 20)), thick: 1, there: U.smooth(0, 1, there), shake: calm ? 0 : shake * 7 * Math.sin(t * 61), st };
    },
    other(q) { const k = q ? [q.x0, q.x1, q.y, q.gape, q.there, q.shake, ...q.st].map((v) => v.toFixed(2)).join() : ''; if (k === was) return false; was = k; return true; },
    /* what of the page it covers */
    box: (q) => [q.x0 - 30, q.y - q.gape - 60, q.x1 + 30, q.y + q.gape + 60],
  };
}
