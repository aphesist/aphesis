/* What this street has to know of the page: where the parts are that it lays something under. All of that is asked in `read`, before
   anything of a frame is written, some twenty times a second and on every frame on which something is scrolled; whoever draws finds it
   here. What was found out about a place stays as it was when one leaves it, for it is still seen then */
const Page = (() => {
  const kept = {}, went = {}, edge = (e) => { const r = e && e.getBoundingClientRect(), y = S.oy || 0; return r && r.width > 4 ? [r.left, r.top + y, r.right, r.bottom + y] : null; }, part = (s) => edge(V.find(s)[0]);
  /* how far to the right the words of a part of the page go */
  const range = document.createRange(), endOf = (s) => { const e = V.find(s)[0]; if (!e) return 0; range.selectNodeContents(e); return Math.max(0, ...[...range.getClientRects()].filter((q) => q.width > 1).map((q) => q.right)); };
  const ASK = {
    /* the drive the pointer is on: the middle of it */
    archive() { const e = V.find('.entry-link:hover, .entry-link:focus-visible')[0], r = edge(e); return { on: r ? (r[1] + r[3]) / 2 : null, slot: r ? e.closest('.entry') : null }; },
    wall: () => Object.fromEntries(['#wallHead', '#line', '#send', '.under'].map((n) => [n, part(n)])),
    forum: () => Rows.read(S),
    music() {
      const q = (s) => { const r = part(s); return r && r[3] - r[1] > 4 ? { x0: r[0], y0: r[1], x1: r[2], y1: r[3] } : null; }, bar = q('.m-bar'), pane = q('.m-pane'), deck = q('.m-deck'), now = q('.m-now'); if (!bar || !pane || !deck || !now) return null;
      const el = V.find('.m-pane')[0], on = edge(el.querySelector('.row.on')); return { bar, pane, deck, now, cover: q('.m-cover'), ctl: q('.m-ctl'), find: q('.m-search'), list: q('.m-list'), stats: endOf('.m-stats'), top: el.scrollTop || 0, on: on ? (on[1] + on[3]) / 2 : null };
    },
  };
  let of = '', at = -1e9, sc = 0, step = -1;
  return {
    read(now) {
      const r = V.shell.route || '', ask = ASK[r], s = S.scroll || 0; went[r] = s; if (!ask) { of = ''; return; }
      if (of === r && now - at < 50 && s === sc) return; of = r; at = now; sc = s; kept[r] = ask();
    },
    /* what is sent along the cables of that drive, in five steps, one every 84 ms (an animation of the stylesheet would be worked out on every frame) */
    send(now) { const e = of === 'archive' && kept.archive.slot, n = Math.floor(now / 84) % 5; if (e && n !== step && !STILL) { step = n; e.style.setProperty('--sent', n * 26 + 'px'); } },
    /* how far a place is scrolled, or was when one left it: the camera sets out from there */
    scrolled: (n) => (S.route === n ? S.scroll || 0 : S.sec === n ? went[n] || 0 : 0),
    /* a part of the wall: left, top, right, bottom */
    part: (n) => (kept.wall && kept.wall[n]) || null, get drive() { return kept.archive ? kept.archive.on : null; }, get rows() { return kept.forum || Rows.none; }, get desk() { return kept.music || null; },
  };
})();
