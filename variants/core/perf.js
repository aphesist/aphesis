/* perf: how the worlds run on this very machine. Only there with ?perf in the address, and fetched only then (v/perf.js).
   A few lines in a corner say how it goes; each change of world, each screen that opens or closes, each picture that arrives and
   the eye are written down with the longest a frame took meanwhile. `copy` puts all of it on the clipboard, `hide` leaves the
   measuring on and takes the lines away. */
(function () {
  'use strict';
  const V = window.APHV, S = V.S, D = document, T0 = performance.now(), log = [], f1 = (v) => (v >= 100 ? v.toFixed(0) : v.toFixed(1));
  const box = D.createElement('div'), pre = D.createElement('pre'), bar = D.createElement('div'); box.id = 'aph-perf';   /* (`aph-`: what else is put on the page while a section is open, the shell takes for that section's own) */
  box.style.cssText = 'position:fixed;left:8px;top:8px;z-index:2147483000;max-width:min(680px,94vw);padding:8px 10px;background:rgba(0,0,0,.82);color:#e8e8e8;font:11px/1.45 ui-monospace,Menlo,Consolas,monospace;text-align:left;cursor:auto;pointer-events:none';
  pre.style.cssText = 'margin:0;white-space:pre-wrap;font:inherit'; bar.style.cssText = 'margin-top:6px;pointer-events:auto'; box.append(pre, bar); D.body.appendChild(box);
  const key = (name, f) => { const b = D.createElement('button'); b.type = 'button'; b.textContent = name; b.style.cssText = 'all:unset;margin-right:14px;text-decoration:underline;cursor:pointer;color:#fff'; b.addEventListener('click', f); bar.appendChild(b); return b; };
  /* ---------- the machine ---------- */
  let card = '?'; try { const g = V.getContext0.call(D.createElement('canvas'), 'webgl2'), e = g && g.getExtension('WEBGL_debug_renderer_info'); card = !g ? 'no webgl2' : e ? g.getParameter(e.UNMASKED_RENDERER_WEBGL) : g.getParameter(g.RENDERER); const x = g && g.getExtension('WEBGL_lose_context'); if (x) x.loseContext(); } catch (_) { /* unknown */ }
  /* ---------- how long the card is at it: what a world asks of it in one frame, where the browser says so ---------- */
  const watch = new Map(); let gpu = [], turn = 0;
  const near = () => [...V.contexts].filter((G) => !G.gl.isContextLost());
  V.perf = {
    before() {
      const l = near(); if (!l.length) return; const G = l[turn++ % l.length]; let w = watch.get(G); if (!w) { w = { x: G.gl.getExtension('EXT_disjoint_timer_query_webgl2'), l: [] }; watch.set(G, w); } if (!w.x || w.l.length > 6) return;
      w.q = G.gl.createQuery(); w.f = l.length; G.gl.beginQuery(w.x.TIME_ELAPSED_EXT, w.q); w.G = G; V.perf.on = w;
    },
    after() {
      const w = V.perf.on; V.perf.on = null; if (w) { try { w.G.gl.endQuery(w.x.TIME_ELAPSED_EXT); w.l.push([w.q, w.f]); } catch (_) { /* its context went */ } }
      for (const [G, q] of watch) { if (!V.contexts.has(G) || G.gl.isContextLost()) { watch.delete(G); continue; } while (q.l.length && G.gl.getQueryParameter(q.l[0][0], G.gl.QUERY_RESULT_AVAILABLE)) { const [o, n] = q.l.shift(); if (!G.gl.getParameter(q.x.GPU_DISJOINT_EXT)) gpu.push(G.gl.getQueryParameter(o, G.gl.QUERY_RESULT) / 1e6 * n); G.gl.deleteQuery(o); } }
      if (gpu.length > 240) gpu = gpu.slice(-240);
    },
  };
  /* ---------- the frames ---------- */
  let last = 0, all = []; const open = new Map();   /* what is going on: { name, from, d } */
  const start = (name, ms) => { const o = open.get(name); if (o) { o.till = performance.now() + ms; return; } open.set(name, { from: performance.now(), till: performance.now() + ms, d: [], js: [], g: gpu.length }); };
  const said = (name, o) => {
    const d = o.d, beat = V.beat.ms, late = d.filter((v) => v > beat * 1.6).length, sum = d.reduce((a, v) => a + v, 0), g = gpu.slice(-Math.max(1, d.length)); if (!d.length) return;
    log.push(((o.from - T0) / 1000).toFixed(1).padStart(6) + 's ' + name.padEnd(24) + ' ' + (d.length / sum * 1000).toFixed(0).padStart(3) + ' fps  longest ' + f1(Math.max(...d)).padStart(5) + ' ms  late ' + late + '/' + d.length + '  script ' + f1(Math.max(...o.js)) + (g.length > 3 ? '  card ' + f1(g.reduce((a, v) => a + v, 0) / g.length) + ' ms' : ''));
  };
  let route = null, id = V.id, sec = '', going = '', eye = false, at = 0, calm = 0; const seen = new WeakSet();
  const frame = V.frame; V.frame = function (now, dt) {
    const t = performance.now(), d = now - last; last = now; frame(now, dt); const js = performance.now() - t; if (d > 0 && d < 5000) { all.push(d); if (all.length > 600) all.splice(0, 300); for (const o of open.values()) { o.d.push(d); o.js.push(js); } }
    const r = S.route; if (V.going && !going) { going = V.id + ' > ' + V.going; start(going, 1e6); } if (going && !V.going && !V.moving && V.id !== id) { const o = open.get(going); if (o) o.till = now + 500; id = V.id; going = ''; calm = now; } if (going && !V.going && !V.moving && V.id === id) { open.delete(going); going = ''; }
    if (r !== route) { if (route !== null) { start(r ? 'to ' + r : 'home from ' + route, 2600); calm = now; } route = r; }
    const n = D.documentElement.classList.contains('v-turning'); if (n !== eye) { eye = n; if (n) { start('the eye ' + (S.dark ? 'closes' : 'opens'), 3000); calm = now; } }
    for (const p of V.pictures) if (p.going > 0 && !seen.has(p)) { seen.add(p); start('a picture (' + p.kind + ')', 3200); calm = now; }
    if (V.id !== 'fog' && !open.size && now - calm > 6000) { calm = now; start('at rest in ' + V.id + (r ? '/' + r : ''), 3000); }
    for (const [name, o] of open) if (now > o.till) { open.delete(name); said(name, o); }
    if (now - at > 500) {
      at = now; const l = all.slice(-120), g = gpu.slice(-60), m = l.reduce((a, v) => a + v, 0) / Math.max(1, l.length);
      pre.textContent = V.id + (r ? '/' + r : '') + '   ' + (1000 / m).toFixed(0) + ' fps   longest ' + f1(Math.max(...l)) + ' ms   screen ' + (1000 / V.beat.ms).toFixed(0) + ' hz' + (g.length > 3 ? '   card ' + f1(g.reduce((a, v) => a + v, 0) / g.length) + ' ms' : '') + '   ' + innerWidth + 'x' + innerHeight + ' at ' + (Math.round(S.dpr * 100) / 100) + ' of ' + devicePixelRatio + '\n' + log.slice(-9).join('\n');
    }
  };
  const report = () => ['aphes.ist ?perf', navigator.userAgent, card, innerWidth + 'x' + innerHeight + ' at ' + devicePixelRatio + ', worlds drawn at ' + S.dpr.toFixed(2) + ', screen ' + (1000 / V.beat.ms).toFixed(0) + ' hz, ' + (navigator.hardwareConcurrency || '?') + ' threads'].concat(log).join('\n');
  V.perf.report = report; const c = key('copy', () => { navigator.clipboard.writeText(report()).then(() => { c.textContent = 'copied'; setTimeout(() => { c.textContent = 'copy'; }, 1500); }, () => { pre.textContent = report(); pre.style.userSelect = 'text'; pre.style.pointerEvents = 'auto'; at = Infinity; }); }); key('hide', () => { box.style.display = 'none'; });
})();
