/* The page's own portrait. A world that leaves is a still picture, and the next one eats it away from its own side. So that the doors, the φ, the
   words and the marks go with their world and not a moment before it, they have to be on that picture too: here the browser draws them once more,
   from the same markup and the same stylesheets, as an image (an svg with the page inside it) that can be laid on a canvas.

     V.portrait.make()        gets what the stylesheets need from outside (a font, a picture), while there is time: when one begins to choose
     V.portrait.take()        a promise of { lay(x, w, h) }, or of null where this browser cannot, or not in time

   What the picture cannot have by itself it is told: how far something has been scrolled, what has been typed, where the pointer is, how far an
   animation has got. A canvas that stands among the words is copied as it is, as far as the box it is scrolled in shows it, and one that a world has laid on the φ comes over it. What lies outside the screen is left out. */
(function () {
  'use strict';
  const V = window.APHV, D = document, ROOT = D.documentElement, $ = (id) => D.getElementById(id), XH = 'http://www.w3.org/1999/xhtml', SV = 'http://www.w3.org/2000/svg';
  /* what is no part of the page as it stands: the grounds, the pointer, what only speaks to a screen reader */
  const NOT = '#v-stage,#v-line,#v-front,#v-curtain,#aph-veil,#v-hands,#aph-fog,#aph-safe,#aph-announce,.aph-cursor,.aph-tip,[data-live],script,style,link,template,noscript';
  /* an iPhone lays the page out on more than its window (shell.css), and gives no picture of a page that has fonts of its own */
  let can = !(window.CSS && CSS.supports && CSS.supports('-webkit-touch-callout', 'none'));

  /* ---------- the stylesheets ---------- */
  const files = new Map(), URLS = /url\((["']?)(?!data:|#|blob:)([^)"']+)\1\)/g; let count = 0, kept = { key: '', css: '' };
  const worn = () => [...D.styleSheets].filter((s) => s.ownerNode && !s.disabled && (!s.media.mediaText || matchMedia(s.media.mediaText).matches)).map((s) => s.ownerNode);
  const family = (f) => { const m = /font-family\s*:\s*["']?([^;"'}]+)/.exec(f); return m ? m[1].trim() : ''; };
  const loaded = () => { const l = new Set(); if (D.fonts) D.fonts.forEach((f) => { if (f.status === 'loaded') l.add(f.family.replace(/["']/g, '').trim()); }); return l; };
  function styles() {
    const l = worn(), here = loaded(), key = l.map((n) => (n.__n = n.__n || ++count)).join() + '|' + innerWidth + '|' + innerHeight + '|' + V.isDark() + '|' + [...here].sort() + '|' + files.size; if (kept.key === key) return kept.css;
    const pad = getComputedStyle($('aph-safe')), safe = (_, k) => parseFloat(pad['padding' + k[0].toUpperCase() + k.slice(1)]) + 'px'; let fonts = '', css = '';
    for (const n of l) css += n.textContent.replace(/\/\*[\s\S]*?\*\//g, ' ').replace(/@font-face\s*\{[^{}]*\}/g, (f) => { if (here.has(family(f))) fonts += f; return ''; }) + '\n';
    css = css.replace(/@media\s*([^{]+)\{/g, (_, q) => '@media ' + (matchMedia(q.trim()).matches ? 'all' : 'not all') + '{').replace(/env\(\s*safe-area-inset-(top|right|bottom|left)\s*(?:,[^()]*)?\)/g, safe)
      .replace(/:hover/g, '[data-v-h]').replace(/:focus-visible/g, '[data-v-f]').replace(/:focus-within/g, '[data-v-w]').replace(/:focus(?![\w-])/g, '[data-v-f]').replace(/:active(?![\w-])/g, '[data-v-a]').replace(/(^|[\s,;{}>])html(?=[\s,:.{#[>])/g, '$1:root');
    const data = (s) => s.replace(URLS, (m, q, u) => (files.get(u) ? 'url(' + files.get(u) + ')' : m));
    kept = { key, css: data(fonts) + data(css) + '\n*,*::before,*::after{transition:none!important;animation-play-state:paused!important;animation-delay:-90s!important;caret-color:transparent!important;scroll-snap-type:none!important}:root,body{background:none!important}body{margin:0!important}' }; return kept.css;
  }
  /* what they ask for by address, as data: nothing is fetched for a picture */
  const asked = new Map(), get = (u) => { if (!asked.has(u)) asked.set(u, fetch(u).then((r) => (r.ok ? r.blob() : null)).then((b) => b && new Promise((ok) => { const f = new FileReader(); f.onload = () => ok(f.result); f.onerror = () => ok(''); f.readAsDataURL(b); })).then((d) => { files.set(u, d || ''); }, () => { asked.delete(u); })); return asked.get(u); };
  const make = () => { if (!can) return Promise.resolve(); const l = new Set(); worn().forEach((n) => { for (const m of n.textContent.matchAll(URLS)) l.add(m[2]); }); return Promise.all([...l].map(get)).then(() => { if (can) styles(); }); };

  /* ---------- the markup ---------- */
  const BLOCK = /^(li|article|section|div|p|ul|ol|h[1-6]|blockquote|pre|figure|table|form|fieldset|nav|header|footer|main|a|button)$/;
  function copying() {
    const W = innerWidth, H = innerHeight, far = 60, canvases = [], over = new Set(D.querySelectorAll(':hover')), at = D.activeElement, times = new Map();
    /* an animation stands where it stands now: the picture's own clock never starts */
    if (D.getAnimations) for (const a of D.getAnimations()) { const e = a.effect, t = e && e.target; if (!a.animationName || !t || e.pseudoElement) continue; const l = times.get(t) || []; l.push(((e.getTiming().delay || 0) - (a.currentTime || 0)).toFixed(0) + 'ms'); times.set(t, l); }
    const mark = (e, c) => { if (over.has(e)) c.setAttribute('data-v-h', ''); if (e === at && e !== D.body) { if (e.matches(':focus-visible')) c.setAttribute('data-v-f', ''); } else if (at && at !== D.body && e.contains(at)) c.setAttribute('data-v-w', ''); const t = times.get(e); if (t) c.style.setProperty('animation-delay', t.join(), 'important'); };
    const lit = (e) => { let o = 1; for (let p = e; p && p !== D.body; p = p.parentElement) { const c = getComputedStyle(p); if (c.visibility === 'hidden' || c.display === 'none') return 0; o *= +c.opacity; } return o; };
    /* what cuts a canvas off: the boxes it is scrolled in. Where the edge of one fades, the canvas goes along inside of the page as a picture of its own, and fades with it */
    const held = (e, r) => {
      const b = [0, 0, W, H]; let soft = false;
      for (let p = e.parentElement; p && p !== D.body; p = p.parentElement) {
        const c = getComputedStyle(p), m = c.maskImage || c.webkitMaskImage, cut = c.overflowX !== 'visible' || c.overflowY !== 'visible', fades = !!m && m !== 'none'; if (!cut && !fades) continue; const q = p.getBoundingClientRect();
        if (cut) { b[0] = Math.max(b[0], q.left); b[1] = Math.max(b[1], q.top); b[2] = Math.min(b[2], q.right); b[3] = Math.min(b[3], q.bottom); } if (fades && (r.top < q.top + 160 || r.bottom > q.bottom - 160)) soft = true;
      }
      return [b, soft];
    };
    const own = (e, c) => { if (!e.width || !e.height || e.width * e.height > 1.2e6) return false; try { c.style.setProperty('background', 'url(' + e.toDataURL() + ') 0 0/100% 100% no-repeat content-box', 'important'); return true; } catch (_) { return false; /* it cannot be read */ } };
    function copy(e) {
      if (e.nodeType === 3) return e.cloneNode(); if (e.nodeType !== 1 || e.matches('script,style,template,link,noscript')) return null;
      if (e.namespaceURI === SV) { const c = e.cloneNode(true); if (over.has(e) || times.has(e)) mark(e, c); return c; }
      const c = e.cloneNode(false), tag = e.localName, r = e.getBoundingClientRect(); if (over.has(e) || times.has(e) || e.contains(at)) mark(e, c);
      if (tag === 'canvas') {
        if (r.width > 1 && r.height > 1 && r.bottom > 0 && r.top < H) { const [box, soft] = held(e, r); if (!soft || !own(e, c)) canvases.push([e, r, box]); } return c;
      }
      if (tag === 'input') { if (/^(checkbox|radio)$/.test(e.type)) c.toggleAttribute('checked', e.checked); else if (e.type !== 'file' && e.type !== 'password') c.setAttribute('value', e.value); return c; }
      if (tag === 'textarea') { c.textContent = e.value; return c; }
      /* out of sight it is only as large as it is; hidden, it is only there (rules ask who stands beside whom) */
      if (!r.width && !r.height && !e.getClientRects().length && getComputedStyle(e).display !== 'contents') return c;
      if ((r.bottom < -far || r.top > H + far || r.right < -far || r.left > W + far) && r.height > 30 && BLOCK.test(tag) && getComputedStyle(e).display !== 'inline') {
        for (const [k, v] of [['box-sizing', 'border-box'], ['width', e.offsetWidth + 'px'], ['height', e.offsetHeight + 'px'], ['min-height', '0'], ['max-height', 'none'], ['min-width', '0'], ['max-width', 'none'], ['flex', 'none'], ['visibility', 'hidden']]) c.style.setProperty(k, v, 'important'); return c;
      }
      const X = e.scrollLeft, Y = e.scrollTop;
      for (const n of e.childNodes) {
        const k = copy(n); if (!k) continue; c.appendChild(k); if (!(X || Y) || k.nodeType !== 1) continue;
        const t = getComputedStyle(n).translate, [a, b] = !t || t === 'none' ? ['0px', '0px'] : t.split(' '); k.style.setProperty('translate', 'calc(' + a + ' - ' + X + 'px) calc(' + (b || '0px') + ' - ' + Y + 'px)', 'important');
      }
      return c;
    }
    const body = D.createElementNS(XH, 'body'); for (const a of D.body.attributes) body.setAttribute(a.name, a.value);
    for (const e of D.body.children) if (!e.matches(NOT)) { const c = copy(e); if (c) body.appendChild(c); }
    return { body, canvases: canvases.map(([e, r, b]) => [e, r, lit(e), b]).filter((q) => q[2] > 0.004) };
  }

  const QUIET = /[\u0000-\u0008\u000b\u000c\u000e-\u001f\ufffe\uffff]|[\ud800-\udbff](?![\udc00-\udfff])|(?<![\ud800-\udbff])[\udc00-\udfff]/g, SAFE = { '%': '%25', '#': '%23', '\n': '%0A', '\r': '', '\t': '%09' };
  function draw() {
    const W = innerWidth, H = innerHeight, css = styles(), { body, canvases } = copying(), svg = D.createElementNS(SV, 'svg'), st = D.createElementNS(SV, 'style'), fo = D.createElementNS(SV, 'foreignObject');
    for (const a of ROOT.attributes) if (a.name !== 'xmlns') svg.setAttribute(a.name, a.value); svg.setAttribute('width', W); svg.setAttribute('height', H); svg.setAttribute('viewBox', '0 0 ' + W + ' ' + H); fo.setAttribute('width', W); fo.setAttribute('height', H); st.textContent = css;
    fo.appendChild(body); svg.append(st, fo); const im = new Image(); im.src = 'data:image/svg+xml;charset=utf-8,' + new XMLSerializer().serializeToString(svg).replace(QUIET, '').replace(/[%#\n\r\t]/g, (c) => SAFE[c]);
    return im.decode().then(() => ({
      lay(x, w, h) {
        const k = w / W, oy = V.S.oy; x.save(); x.imageSmoothingEnabled = true; x.imageSmoothingQuality = 'high';
        const put = (on) => {
          for (const [e, r, o, b] of canvases) {
            if (!e.width || !e.height || (e.parentNode === V.sealSvg.parentNode) !== on || b[2] <= b[0] || b[3] <= b[1]) continue; x.save(); x.globalAlpha = o; x.beginPath(); x.rect(b[0] * k, (b[1] + oy) * k, (b[2] - b[0]) * k, (b[3] - b[1]) * k); x.clip();
            try { x.drawImage(e, r.left * k, (r.top + oy) * k, r.width * k, r.height * k); } catch (_) { /* it cannot be copied */ } x.restore();
          }
        };
        put(false); x.drawImage(im, 0, oy * k, W * k, H * k); put(true); x.restore();
      },
    }));
  }
  /* whether a canvas that has had such a picture on it can still be read: tried once, on a small one */
  let tried = null; const try0 = () => tried || (tried = new Promise((ok) => {
    const im = new Image(), t = setTimeout(() => ok(false), 1500), end = (v) => { clearTimeout(t); ok(v); }; im.onerror = () => end(false);
    im.onload = () => { try { const c = V.u.canvas(4, 4), x = V.u.ctx(c, { willReadFrequently: true }); x.drawImage(im, 0, 0); end(x.getImageData(1, 1, 1, 1).data[0] > 200); } catch (_) { end(false); } };
    im.src = 'data:image/svg+xml;charset=utf-8,<svg xmlns="' + SV + '" width="4" height="4"><foreignObject width="4" height="4"><div xmlns="' + XH + '" style="width:4px;height:4px;background:rgb(255,0,0)"></div></foreignObject></svg>';
  }).then((v) => { if (!v) can = false; return v; }));

  V.portrait = {
    get can() { return can; }, make() { try0(); return make().catch(() => {}); },
    take() {
      if (!can) return Promise.resolve(null); const late = new Promise((ok) => setTimeout(() => ok(null), 1600));
      return Promise.race([late, Promise.all([try0(), make()]).then(([v]) => (v ? draw() : null))]).catch((err) => { console.error(err); return null; });
    },
  };
})();
