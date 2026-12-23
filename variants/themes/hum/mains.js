/* ---------- what the street sounds like ----------
   The mains: fifty a second and what rides on it, so quiet that it is only noticed when it stops. It goes with the ear:
   where that is closed there is none, and a record that plays is not disturbed. Now and then one of the lines sings a little */
const Mains = (() => {
  const PARTS = [[50, 0.5], [100, 1], [150, 0.24], [200, 0.34], [300, 0.17], [400, 0.08], [600, 0.04]], LOUD = 0.0065;
  let c = null, g = null, tone = null, l = [], was = -1, at = 0;
  function start(x) {
    c = x; g = c.createGain(); g.gain.value = 0; tone = c.createBiquadFilter(); tone.type = 'lowpass'; tone.frequency.value = 420; tone.Q.value = 0.4; tone.connect(g); g.connect(c.destination);
    l = PARTS.map(([f, a]) => { const o = c.createOscillator(), v = c.createGain(); o.frequency.value = f; v.gain.value = a; o.connect(v); v.connect(tone); o.start(); return o; });
  }
  function end() { if (g) try { const t = c.currentTime; g.gain.setTargetAtTime(0, t, 0.06); l.forEach((o) => o.stop(t + 0.4)); const q = g; l[0].onended = () => q.disconnect(); } catch (_) { /* gone already */ } c = g = tone = null; l = []; was = -1; }
  return { end, hear(S) {
    const s = window.Aphesis && window.Aphesis.Sound, x = s && s.context, on = !!(x && x.state === 'running' && !s.muted && !document.hidden) && !V.hold;
    if (c && c !== x) end(); if (!g) { if (!on) return; try { start(x); } catch (_) { return; } }
    const k = !on || Loud.on ? 0 : S.route ? 0.7 : 1; if (k === was && S.t - at < 2.6) return; was = k; at = S.t;
    g.gain.setTargetAtTime(LOUD * k * (0.75 + 0.5 * U.hash(Math.floor(S.t), 3)), c.currentTime, k ? 0.9 : 0.15); tone.frequency.setTargetAtTime(U.hash(Math.floor(S.t), 8) > 0.8 ? 900 : 420, c.currentTime, 0.7);
  } };
})();
