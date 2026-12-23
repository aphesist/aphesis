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
