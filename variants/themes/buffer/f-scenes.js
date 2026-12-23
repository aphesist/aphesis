/* the places. Each is a scene in tone; which ink, how coarse and how loose go with it. */
function SCENES(E) {
  const { S, U, M } = E, drape = cloth(E); E.relief = reliefs(E);
  /* the corners of the page at home. The ruler is as wide as the page and says where the hand is; the seven bars are the
     seven doors, as high as each stands; the block is the sentence being typed, eight bits to a letter */
  function corners(m) {
    const c = E.cell, x0 = Math.round(22 / c), y0 = Math.round(24 / c) + Math.round(S.oy / c), n = 19; for (let i = 0; i < n; i++) m.r('black', x0 + i * 2, y0, 1, i % 9 === 0 ? 7 : 3);
    m.r('blue', x0 + Math.round((n - 1) * 2 * U.clamp(S.ptr.sx / S.w)), y0 + 9, 1, 3);
    const w = E.cw - Math.round(22 / c); S.doors.forEach((d, i) => { const h = 1 + Math.round(U.clamp(1 - (d.y - S.h * 0.1) / (S.h * 0.8)) * 9); m.r(i === S.focus && S.focusK > 0.3 ? 'black' : 'blue', w - (7 - i) * 2, y0 + 10 - h, 1, h); });
  }
  /* the sentence in the corner as it is kept: its last eight letters, a row each */
  function letters(m) { const c = E.cell, z = S.phone ? 1 : 2, b = bitsOf(spoken()), n = b.length / 8, x0 = E.cw - Math.round((S.phone ? 16 : 22) / c) - 8 * z, y0 = Math.round((S.h - (S.phone ? 18 : 22)) / c) - 8 * z; E.tag = { left: x0 * c, top: y0 * c, width: 8 * z * c, height: 8 * z * c }; for (let r = 0; r < 8; r++) { const k = n - 8 + r; if (k < 0) continue; for (let i = 0; i < 8; i++) if (b[k * 8 + i]) m.r(k === n - 1 ? 'blue' : 'black', x0 + i * z, y0 + r * z, z, z); } }
  const ring = E.doors = doors(E);
  const home = { draw() { drape(); }, marks(m) { if (S.u < 0.5) corners(m); } };
  const all = { '': home, book: book(E), descent: descent(E), archive: archive(E), wall: wall(E), forum: forum(E), music: music(E), gate: gate(E) };
  /* on every page the doors that are on their way in or out, and the sentence */
  E.after = (m) => { ring.draw(); letters(m); };
  return all;
}
/* on a phone a column is as wide as the page. What stands at its head, the title and the lines under it, is then kept
   clear line by line, and what is free beside them belongs to the place; the list below has a clean page from edge to
   edge, and ends a little above the foot, where the place is seen again (the same height as in the style sheet) */
const LONG = matchMedia('(max-width:640px) and (min-height:740px)'), footOf = (S) => (S.phone && LONG.matches ? 140 : 0);
function beside(E, sel, list) {
  const { S, U } = E, range = document.createRange(), AFTER = Node.DOCUMENT_POSITION_FOLLOWING; let at = -1e9, rows = [];
  function read() {
    rows = []; const col = V.find(sel).find((e) => e.getBoundingClientRect().height > 10); if (!col) return; const end = col.querySelector(list), all = col.getBoundingClientRect(), y = end ? end.getBoundingClientRect().top : all.top;
    const row = (r) => { if (r.width < 3 || r.bottom < 96 || r.top > S.h) return; const big = r.height > 44, t = r.top + (big ? r.height * 0.2 : 0), b = r.bottom - (big ? r.height * 0.16 : 0), o = rows.find((q) => Math.min(q.b, b) - Math.max(q.t, t) > 0.45 * Math.min(b - t, q.b - q.t)); if (o) { o.r = Math.max(o.r, r.right); o.t = Math.min(o.t, t); o.b = Math.max(o.b, b); } else rows.push({ l: 0, r: r.right, t, b }); };
    const walk = document.createTreeWalker(col, NodeFilter.SHOW_TEXT); for (let t; (t = walk.nextNode());) { if (end && (end.contains(t) || end.compareDocumentPosition(t) & AFTER)) break; if (!t.data.trim() || t.parentElement.closest('[hidden],.sr')) continue; range.selectNodeContents(t); for (const r of range.getClientRects()) row(r); }
    col.querySelectorAll('button,[data-stage]').forEach((e) => { if (!end || (!end.contains(e) && e.compareDocumentPosition(end) & AFTER)) row(e.getBoundingClientRect()); });
    rows.sort((a, b) => a.t - b.t); rows = rows.slice(0, 11); if (all.bottom > y) rows.push({ l: 0, r: S.w, t: Math.max(y, 100), b: Math.min(all.bottom, S.h - (footOf(S) || 60)) });
    /* between one line and the next no crumbs are left */
    for (let i = rows.length - 2; i >= 0; i--) { const a = rows[i], b = rows[i + 1]; if (b.t - a.b > 4 && b.t - a.b < 90) rows.splice(i + 1, 0, { l: 0, r: Math.min(a.r, b.r), t: a.b, b: b.t }); }
  }
  return (add, far, k) => { if (E.now - at > 180 || at > E.now) { at = E.now; read(); } rows.forEach((r) => { const t = Math.max(r.t, 92); if (r.b > t) add({ left: r.l, top: t + S.oy, width: r.r - r.l, height: r.b - t }, U.clamp(S.secK * 1.6) * (k === undefined ? 1 : k), 2, far, 5); }); };
}
