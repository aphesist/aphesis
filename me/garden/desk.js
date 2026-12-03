/* ---------- the desk: the gate's two keys, and the garden's own places ---------- */
// The same gate as aphes.ist's, against the same content service. Its session is a cookie of content-api.aphes.ist,
// the same site as this page, so it travels with credentials and no script here ever sees it; every write carries
// the session's CSRF token, which lives only here. The password goes first, then the three words the service mails to
// the owner, in the garden's colours. Behind it are the garden's places:
// - nomen: the page's words;
// - opera: each work's line and status;
// - folia: the notes;
// - carmina: the songs, chosen from the phonotheca;
// - imagines: the photos, developed here as they are chosen, so that only the print is ever stored.
// Whatever is saved is read again by the garden behind the desk, so the rooms show it once the camera pulls back.
const DK = { csrf: '', place: 'folia', index: null, busy: false };
const gplace = document.getElementById('gplace'), gsay = document.getElementById('gsay');
async function dcall(method, path, body) {
  if (!API) return { status: 0, data: { error: 'there is no content service here (a preview)' } };
  const init = { method, credentials: 'include', headers: {} };
  if (body instanceof FormData) init.body = body;
  else if (body !== undefined) { init.body = JSON.stringify(body); init.headers['Content-Type'] = 'application/json'; }
  if (method !== 'GET' && DK.csrf) init.headers['X-CSRF-Token'] = DK.csrf;
  let r, data = {};
  SEED.wait(true);                                                      // the pointer's ring turns while it waits
  try {
    try { r = await fetch(API + path, init); } catch { return { status: 0, data: { error: 'the service did not answer' } }; }
    try { data = await r.json(); } catch { /* an empty answer */ }
  } finally { SEED.wait(false); }
  return { status: r.status, data };
}
// the desk has no scrollbar and its textareas no handle (either would bring the system's pointer back over the seed):
// a textarea grows with what is written in it, and the desk's edges fade where there is more of it, as a room's do
function deskFit() {
  for (const ta of gplace.querySelectorAll('textarea')) { ta.style.height = 'auto'; ta.style.height = ta.scrollHeight + 1 + 'px'; }
  const band = 28, top = gdesk.scrollTop, rest = gdesk.scrollHeight - gdesk.clientHeight - top;
  gdesk.style.setProperty('--ft', (clamp(top / band, 0, 1) * band).toFixed(1) + 'px');
  gdesk.style.setProperty('--fb', (clamp(rest / band, 0, 1) * band).toFixed(1) + 'px');
}
gdesk.addEventListener('scroll', deskFit, { passive: true });
gplace.addEventListener('input', (e) => { if (e.target.matches('textarea')) deskFit(); });
new MutationObserver(() => deskFit()).observe(gplace, { childList: true, subtree: true });
addEventListener('resize', () => { if (!gdesk.hidden) deskFit(); });
const dsay = (t, bad) => { gsay.textContent = t || ''; gsay.classList.toggle('bad', !!bad); };
const failed = (r, what) => dsay((r.data && r.data.error) || what, true);
const today = () => { const d = new Date(), p = (n) => String(n).padStart(2, '0'); return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}`; };

// the gate's lines, once the camera has come to rest down in the grass: straight to the desk while a session lasts
async function gateShow() {
  g1.hidden = true; g2.hidden = true; gdesk.hidden = true; gate.classList.remove('desk');
  gate.classList.add('on');
  const r = API ? await dcall('GET', '/v1/auth/session') : null;
  if (active !== DESK) return;
  if (r && r.status === 200 && r.data.open) { DK.csrf = r.data.csrf; deskShow(); return; }
  g1.hidden = false;
  setTimeout(() => { if (active === DESK) gkey.focus({ preventScroll: true }); }, 60);
  veilKick();
}
function gateReset() { gkey.value = ''; gwords.value = ''; dsay(''); }
for (const inp of [gkey, gwords]) inp.addEventListener('input', () => SOUND.event('key'));
// a wrong answer is the same quiet refusal whatever was wrong: the line shivers and empties
function refuse(f) { f.classList.remove('no'); void f.offsetWidth; f.classList.add('no'); }
g1.addEventListener('submit', async (e) => {
  e.preventDefault();
  if (!gkey.value || DK.busy) return;
  DK.busy = true; g1.classList.add('wait');
  const r = API ? await dcall('POST', '/v1/auth/password', { password: gkey.value }) : { status: 200 };
  DK.busy = false; g1.classList.remove('wait'); gkey.value = '';
  if (r.status !== 200) { refuse(g1); return; }
  g1.hidden = true; g2.hidden = false; SOUND.event('chime');
  setTimeout(() => gwords.focus({ preventScroll: true }), 50);
  veilKick();
});
g2.addEventListener('submit', async (e) => {
  e.preventDefault();
  const words = gwords.value.trim();
  if (words.split(/\s+/).length < 3 || DK.busy) return;
  DK.busy = true; g2.classList.add('wait');
  const r = API ? await dcall('POST', '/v1/auth/code', { code: words }) : { status: 200, data: {} };
  DK.busy = false; g2.classList.remove('wait'); gwords.value = '';
  if (r.status !== 200) { refuse(g2); return; }
  DK.csrf = r.data.csrf || '';
  deskShow();
});
function deskShow() {
  g1.hidden = true; g2.hidden = true; gdesk.hidden = false; gate.classList.add('desk');
  SOUND.event('chime');
  document.getElementById('say').textContent = 'the desk';
  place(DK.place);
}
gdesk.querySelector('.places').addEventListener('click', async (e) => {
  const b = e.target.closest('button'); if (!b) return;
  if (b.classList.contains('leave')) {
    await dcall('POST', '/v1/auth/logout'); DK.csrf = '';
    gdesk.hidden = true; gate.classList.remove('desk'); shut();
    return;
  }
  place(b.dataset.p);
});
const PLACES = { nomen, opera, folia, carmina, imagines };
async function place(p) {
  DK.place = p;
  for (const b of gdesk.querySelectorAll('.places [data-p]')) b.classList.toggle('on', b.dataset.p === p);
  dsay('');
  gplace.innerHTML = '';
  gdesk.scrollTop = 0;
  if (!API) { gplace.innerHTML = `<p class="dempty">there is no content service here: this is a preview of the garden.</p>`; inkDesk(); return; }
  await PLACES[p]();
  inkDesk();
}
// what was saved, read again by the garden behind the desk
const saved = (t) => { dsay(t || 'saved'); refresh(true); };
// a second click makes sure: the first turns the button into a question
function sure(b) {
  if (b.dataset.sure) return true;
  const was = b.textContent; b.dataset.sure = '1'; b.textContent = 'sure?';
  setTimeout(() => { delete b.dataset.sure; b.textContent = was; }, 2600);
  return false;
}
// the desk takes the ink of the sky it is written on, as the gate's lines do
function inkDesk() { if (typeof inkEl === 'function') for (const el of gdesk.children) inkEl(el); veilKick(); }
const act = (a, t, more = '') => `<button type="button" data-act="${a}"${more}>${t}</button>`;
// one handler per place, by the data-act of the button pressed and the data-id of its row
function onAct(fn) {
  gplace.onclick = (e) => {
    const b = e.target.closest('button[data-act]'); if (!b || b.disabled) return;
    const row = b.closest('[data-id]');
    fn(b.dataset.act, row ? row.dataset.id : null, b, row);
  };
}

/* ---------- nomen: the page's words ---------- */
async function nomen() {
  const r = await dcall('GET', '/v1/admin/texts');
  if (r.status !== 200) return failed(r, "couldn't read the words");
  const list = r.data.texts.filter((t) => t.screen === 'me');
  const long = (t) => t.value.length > 80 || /\.(lede|bio|looking|page|contact)$/.test(t.key);
  gplace.innerHTML = `<h3>nomen <span>the page's words</span></h3>` + list.map((t) => `<div class="dfield" data-id="${esc(t.key)}" data-v="${t.version}">
    <label for="dk-${esc(t.key)}">${esc(t.label)}</label>
    ${long(t) ? `<textarea id="dk-${esc(t.key)}" rows="3" maxlength="400">${esc(t.value)}</textarea>` : `<input id="dk-${esc(t.key)}" maxlength="400" value="${esc(t.value)}">`}
    <span class="dacts">${act('save', 'save', ' hidden')}</span></div>`).join('');
  gplace.oninput = (e) => { const f = e.target.closest('.dfield'); if (f) f.querySelector('[data-act=save]').hidden = false; };
  gplace.onkeydown = (e) => { if (e.key === 'Enter' && e.target.tagName === 'INPUT' && !e.isComposing) { e.preventDefault(); e.target.closest('.dfield').querySelector('[data-act=save]').click(); } };
  onAct(async (a, key, b, row) => {
    const v = row.querySelector('input, textarea').value.trim();
    const x = await dcall('PUT', `/v1/admin/texts/${encodeURIComponent(key)}`, { value: v, version: +row.dataset.v });
    if (x.status === 409) return dsay('it was changed elsewhere: open nomen again to see it', true);
    if (x.status !== 200) return failed(x, 'it did not save');
    row.dataset.v = x.data.text ? x.data.text.version : +row.dataset.v + 1; b.hidden = true; saved();
  });
}

/* ---------- opera: each work's line and status ---------- */
async function opera() {
  const r = await dcall('GET', '/v1/admin/works');
  if (r.status !== 200) return failed(r, "couldn't read the works");
  const ws = [...r.data.works].sort((a, b) => (b.published - a.published) || (a.position - b.position));
  gplace.innerHTML = `<h3>opera <span>a line for each work</span></h3>` + ws.map((w) => `<div class="dfield" data-id="${esc(w.id)}">
    <label>${esc(w.name)}${w.published ? '' : ' <i>draft</i>'}</label>
    <textarea rows="2" maxlength="300" data-f="line" aria-label="its line">${esc(w.line || '')}</textarea>
    <input maxlength="40" data-f="status" value="${esc(w.status || '')}" placeholder="its status (none once it is done)" aria-label="its status">
    <span class="dacts">${act('save', 'save', ' hidden')}</span></div>`).join('');
  gplace.oninput = (e) => { const f = e.target.closest('.dfield'); if (f) f.querySelector('[data-act=save]').hidden = false; };
  onAct(async (a, id, b, row) => {
    // the whole work is put back: read it fresh, change the two, leave out what a save does not take
    const got = await dcall('GET', `/v1/admin/works/${encodeURIComponent(id)}`);
    if (got.status !== 200) return failed(got, "couldn't read the work");
    const next = { ...got.data.work, line: row.querySelector('[data-f=line]').value.trim(), status: row.querySelector('[data-f=status]').value.trim() };
    delete next.published; delete next.updated;
    if (next.map) { next.map = { ...next.map }; delete next.map.url; }
    const x = await dcall('PUT', `/v1/admin/works/${encodeURIComponent(id)}`, next);
    if (x.status !== 200) return failed(x, 'it did not save');
    b.hidden = true; saved();
  });
}

/* ---------- folia: the notes ---------- */
async function folia() {
  const r = await dcall('GET', '/v1/admin/notes');
  if (r.status !== 200) return failed(r, "couldn't read the notes");
  const notes = r.data.notes;
  gplace.innerHTML = `<h3>folia <span>one note to a seed, the newest nearest the head</span></h3>
    <form class="dnote" novalidate>
      <input type="date" name="date" value="${today()}" aria-label="its day" required>
      <textarea name="text" rows="4" maxlength="1200" placeholder="a new note" aria-label="the note"></textarea>
      <span class="dacts"><button type="submit" value="pub">let it go</button><button type="submit" value="draft">keep it as a draft</button>${act('fresh', 'write a new one instead', ' hidden')}</span>
    </form>
    <ol class="dlist">${notes.map((n) => `<li data-id="${esc(n.id)}"><b>${esc(dayOf(n.date))}</b><span class="dt">${esc(n.text.split('\n')[0].slice(0, 90))}${n.published ? '' : ' <i>draft</i>'}</span>
      <span class="dacts">${act('edit', 'edit')}${act(n.published ? 'unpublish' : 'publish', n.published ? 'take it back' : 'let it go')}${act('remove', 'remove')}</span></li>`).join('') || '<li class="dempty">nothing written yet.</li>'}</ol>`;
  const f = gplace.querySelector('.dnote'), fresh = f.querySelector('[data-act=fresh]');
  let editing = null, go = 'pub';
  for (const b of f.querySelectorAll('button[type=submit]')) b.addEventListener('click', () => { go = b.value; });
  f.addEventListener('submit', async (e) => {
    e.preventDefault();
    const date = f.date.value, text = f.text.value.trim();
    if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) return dsay('a note needs its day', true);
    if (!text) return dsay('a note needs a few words', true);
    // a new note's address is its day, with -2, -3… for more that day
    let id = editing;
    if (!id) { id = date; for (let k = 2; notes.some((n) => n.id === id); k++) id = `${date}-${k}`; }
    const x = await dcall('PUT', `/v1/admin/notes/${id}`, { id, date: editing ? notes.find((n) => n.id === editing).date : date, text });
    if (x.status !== 200 && x.status !== 201) return failed(x, 'it did not save');
    if (go === 'pub') { const p = await dcall('POST', `/v1/admin/notes/${id}/publish`); if (p.status !== 200) return failed(p, 'it saved, but stayed a draft'); }
    await folia(); inkDesk(); saved(go === 'pub' ? 'the wind took it' : 'kept as a draft');
  });
  onAct(async (a, id, b) => {
    if (a === 'fresh') { editing = null; f.reset(); f.date.value = today(); f.date.disabled = false; fresh.hidden = true; deskFit(); return; }
    if (a === 'edit') {
      const n = notes.find((x) => x.id === id); editing = id;
      f.date.value = n.date; f.date.disabled = true; f.text.value = n.text; fresh.hidden = false; deskFit();
      f.text.focus({ preventScroll: true }); gdesk.scrollTop = 0; return;
    }
    if (a === 'remove' && !sure(b)) return;
    const x = a === 'remove' ? await dcall('DELETE', `/v1/admin/notes/${id}`) : await dcall('POST', `/v1/admin/notes/${id}/${a}`);
    if (x.status !== 200) return failed(x, 'nothing changed');
    await folia(); inkDesk(); saved(a === 'remove' ? 'gone' : a === 'publish' ? 'the wind took it' : 'taken back');
  });
}

/* ---------- carmina: the songs, from the phonotheca ---------- */
const MAX_SONGS = 5;
async function carmina() {
  const r = await dcall('GET', '/v1/admin/songs');
  if (r.status !== 200) return failed(r, "couldn't read the songs");
  const songs = [...r.data.songs].sort((a, b) => a.position - b.position || (a.id < b.id ? -1 : 1));
  const full = songs.length >= MAX_SONGS;
  gplace.innerHTML = `<h3>carmina <span>${MAX_SONGS} songs from the phonotheca</span></h3>
    <ol class="dlist">${songs.map((s, i) => `<li data-id="${esc(s.id)}"><b>${NUM[i] || i + 1}</b><span class="dt">${esc(s.title)}${s.artist ? ` <em>${esc(s.artist)}</em>` : ''}${s.published ? '' : ' <i>draft</i>'}</span>
      <span class="dacts">${act('up', 'earlier', i ? '' : ' disabled')}${act('down', 'later', i < songs.length - 1 ? '' : ' disabled')}${act(s.published ? 'unpublish' : 'publish', s.published ? 'take it back' : 'let it play')}${act('remove', 'remove')}</span></li>`).join('') || '<li class="dempty">no songs yet: the music stays hidden until there is one.</li>'}</ol>
    <input type="search" class="dfind" placeholder="${full ? `${MAX_SONGS} already: remove one to choose another` : 'find a song in the phonotheca'}" aria-label="find a song"${full ? ' disabled' : ''}>
    <ol class="dlist dfound"></ol>`;
  const find = gplace.querySelector('.dfind'), found = gplace.querySelector('.dfound');
  let hits = [], t = 0;
  async function index() {
    if (DK.index) return DK.index;
    dsay('reading the phonotheca…');
    const m = await dcall('GET', '/v1/admin/music');
    if (m.status !== 200 || !Array.isArray(m.data.tracks)) { failed(m, "the phonotheca didn't answer"); return null; }
    DK.index = m.data.tracks.filter((x) => x && x.id && (x.stream || x.orig)).map((x) => {
      const title = x.title || x.name || '', artist = x.artist || x.albumArtist || '', album = x.album || '';
      return { id: String(x.id).toLowerCase(), title, artist, album, src: x.stream || x.orig, hay: `${title} ${artist} ${album}`.toLowerCase() };
    });
    dsay('');
    return DK.index;
  }
  find.addEventListener('focus', index, { once: true });
  find.addEventListener('input', () => {
    clearTimeout(t);
    t = setTimeout(async () => {
      const q = find.value.toLowerCase().split(/\s+/).filter(Boolean), all = await index();
      if (!all) return;
      hits = q.length ? all.filter((x) => q.every((w) => x.hay.includes(w))).slice(0, 30) : [];
      found.innerHTML = hits.map((x, i) => `<li data-id="${i}"><b>·</b><span class="dt">${esc(x.title.slice(0, 120))}${x.artist ? ` <em>${esc(x.artist)}</em>` : ''}${x.album ? ` <small>${esc(x.album)}</small>` : ''}</span>
        <span class="dacts">${act('keep', 'keep it', songs.some((s) => s.id === x.id) ? ' disabled' : '')}</span></li>`).join('') ||
        (q.length ? '<li class="dempty">nothing by that name.</li>' : '');
      inkDesk();
    }, 160);
  });
  const put = (s, position) => dcall('PUT', `/v1/admin/songs/${encodeURIComponent(s.id)}`, { id: s.id, title: s.title, artist: s.artist, src: s.src, position });
  onAct(async (a, id, b) => {
    if (a === 'keep') {
      const x = hits[+id];
      if (songs.length >= MAX_SONGS) return dsay(`${MAX_SONGS} already: remove one first`, true);
      const s = { id: x.id, title: x.title.slice(0, 300) || 'untitled', artist: x.artist.slice(0, 200), src: x.src };
      const y = await put(s, songs.length + 1);
      if (y.status !== 200 && y.status !== 201) return failed(y, 'it did not keep');
      await dcall('POST', `/v1/admin/songs/${encodeURIComponent(s.id)}/publish`);
      await carmina(); inkDesk(); return saved('kept');
    }
    const i = songs.findIndex((s) => s.id === id);
    if (a === 'up' || a === 'down') {
      const order = [...songs], j = i + (a === 'up' ? -1 : 1);
      [order[i], order[j]] = [order[j], order[i]];
      for (let k = 0; k < order.length; k++) if (order[k].position !== k + 1) { const y = await put(order[k], k + 1); if (y.status !== 200) { failed(y, "the order didn't change"); break; } }
      await carmina(); inkDesk(); return saved('moved');
    }
    if (a === 'remove' && !sure(b)) return;
    const x = a === 'remove' ? await dcall('DELETE', `/v1/admin/songs/${encodeURIComponent(id)}`) : await dcall('POST', `/v1/admin/songs/${encodeURIComponent(id)}/${a}`);
    if (x.status !== 200) return failed(x, 'nothing changed');
    await carmina(); inkDesk(); saved(a === 'remove' ? 'gone' : 'saved');
  });
}

/* ---------- imagines: the photos, developed ---------- */
// A photo in its own colours does not belong in the meadow, so each is developed here the moment it is chosen, the way
// the meadow is painted, and only the print is uploaded and kept. It is cut to a 4:5 print (the largest there is,
// across the middle and a little above it, where faces are), and then:
// - the light is spread a little, as through mist on a lens;
// - the tones are laid onto the garden's own over the photo's own range (the deep of the grass in the shadows, the
//   meadow's sage in the middle, the mist on top), with a little of its hues kept, so that skin is not the green of
//   the grass;
// - what is bright glows;
// - a breath of mist goes over all of it;
// - the corners fall into the deep;
// - and there is grain.
// It is the same grade as imagines/develop.py, which developed the prints the page was built with.
const DEV = {
  w: 400, h: 500, soft: 0.66, keep: 0.2, mist: 0.12, vignette: 0.28, grain: 0.018,
  deep: [38, 60, 40], haze: [231, 235, 226], glow: [0.93, 0.96, 0.86],
  stops: [[0, 38, 60, 40], [0.35, 82, 112, 74], [0.66, 150, 174, 130], [0.88, 214, 223, 200], [1, 236, 239, 230]],  // luminance → colour
};
// a box blur three times over each way, which is close to a gaussian (the edges held, as if the picture went on)
function boxBlur(a, w, h, r) {
  const t = new Float32Array(a.length), n = 2 * r + 1;
  for (let pass = 0; pass < 3; pass++) {
    for (let y = 0; y < h; y++) {
      const o = y * w; let s = 0;
      for (let k = -r - 1; k < r; k++) s += a[o + clamp(k, 0, w - 1)];
      for (let x = 0; x < w; x++) { s += a[o + Math.min(x + r, w - 1)] - a[o + Math.max(x - r - 1, 0)]; t[o + x] = s / n; }
    }
    for (let x = 0; x < w; x++) {
      let s = 0;
      for (let k = -r - 1; k < r; k++) s += t[clamp(k, 0, h - 1) * w + x];
      for (let y = 0; y < h; y++) { s += t[Math.min(y + r, h - 1) * w + x] - t[Math.max(y - r - 1, 0) * w + x]; a[y * w + x] = s / n; }
    }
  }
  return a;
}
// the grade, on the RGBA pixels of a print, in place
function developPixels(px, w, h, seed) {
  const n = w * h, C = [new Float32Array(n), new Float32Array(n), new Float32Array(n)];
  for (let i = 0; i < n; i++) for (let c = 0; c < 3; c++) C[c][i] = px[4 * i + c] / 255;
  for (const a of C) {                                                    // the light spread, as through mist
    const b = boxBlur(Float32Array.from(a), w, h, Math.max(1, Math.floor(w / 80)));
    for (let i = 0; i < n; i++) a[i] = a[i] * (1 - DEV.soft) + b[i] * DEV.soft;
  }
  const L0 = new Float32Array(n), hist = new Uint32Array(1024);
  for (let i = 0; i < n; i++) { const l = 0.299 * C[0][i] + 0.587 * C[1][i] + 0.114 * C[2][i]; L0[i] = l; hist[Math.min(1023, (l * 1023) | 0)]++; }
  const pct = (q) => { let c = 0; for (let b = 0; b < 1024; b++) { c += hist[b]; if (c >= q * n) return b / 1023; } return 1; };
  const lo = pct(0.02), span = Math.max(pct(0.985) - lo, 0.2);           // a gentle curve over the photo's own range
  const lut = new Float32Array(3 * 1025);
  for (let k = 0; k <= 1024; k++) {
    const v = k / 1024; let j = 1; while (j < DEV.stops.length - 1 && DEV.stops[j][0] < v) j++;
    const A = DEV.stops[j - 1], B = DEV.stops[j], f = clamp((v - A[0]) / (B[0] - A[0]), 0, 1);
    for (let c = 0; c < 3; c++) lut[3 * k + c] = (A[c + 1] + (B[c + 1] - A[c + 1]) * f) / 255;
  }
  const L = new Float32Array(n), g = new Float32Array(n);
  for (let i = 0; i < n; i++) { let l = clamp((L0[i] - lo) / span, 0, 1); l = l * l * (3 - 2 * l) * 0.3 + l * 0.7; L[i] = l; g[i] = clamp((l - 0.7) / 0.3, 0, 1); }
  boxBlur(g, w, h, Math.max(2, Math.floor(w / 40)));                      // what is bright glows
  let st = seed >>> 0 || 1;                                               // grain, the same each time for a print
  const rnd = () => { st = (st + 0x6d2b79f5) >>> 0; let t = st; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
  for (let y = 0, i = 0; y < h; y++) for (let x = 0; x < w; x++, i++) {
    const k = Math.round(L[i] * 1024) * 3, dx = x / w - 0.5, dy = y / h - 0.5;
    const vg = Math.min(1, (dx * dx + dy * dy * 0.8) * 1.3) * DEV.vignette;
    const gr = Math.sqrt(-2 * Math.log(rnd() || 1e-9)) * Math.cos(6.2832 * rnd()) * DEV.grain;
    for (let c = 0; c < 3; c++) {
      let v = lut[k + c] + (C[c][i] - L0[i]) * DEV.keep;                  // a little of its hues
      v = 1 - (1 - v) * (1 - g[i] * DEV.glow[c] * 0.35);
      v = v * (1 - DEV.mist) + (DEV.haze[c] / 255) * DEV.mist;            // a breath of mist
      v = v * (1 - vg) + (DEV.deep[c] / 255) * vg;                        // the corners fall into the deep
      px[4 * i + c] = clamp(v + gr, 0, 1) * 255 + 0.5;
    }
  }
}
// a photo (a file chosen in the desk) to a print: the JPEG to upload, and a URL to show it by meanwhile
async function develop(file, seed) {
  SEED.wait(true);
  try { return await developing(file, seed); } finally { SEED.wait(false); }
}
async function developing(file, seed) {
  const src = URL.createObjectURL(file), im = new Image(); im.src = src;
  try { await im.decode(); } finally { setTimeout(() => URL.revokeObjectURL(src), 1000); }
  const W = im.naturalWidth, H = im.naturalHeight, k = DEV.h / DEV.w;
  let x0, y0, cw;
  if (H / W < k) { cw = H / k; x0 = (W - cw) / 2; y0 = 0; }
  else { cw = W; x0 = 0; y0 = (H - W * k) * 0.3; }
  // brought down by halves, so that a large photo does not alias
  let sw = cw, sh = cw * k, from = im, fx = x0, fy = y0;
  while (sw > DEV.w * 2) {
    const h = document.createElement('canvas'); h.width = Math.round(sw / 2); h.height = Math.round(sh / 2);
    h.getContext('2d').drawImage(from, fx, fy, sw, sh, 0, 0, h.width, h.height);
    from = h; fx = 0; fy = 0; sw = h.width; sh = h.height;
  }
  const c = document.createElement('canvas'); c.width = DEV.w; c.height = DEV.h;
  const cx = c.getContext('2d', { willReadFrequently: true });
  cx.imageSmoothingQuality = 'high'; cx.drawImage(from, fx, fy, sw, sh, 0, 0, DEV.w, DEV.h);
  const d = cx.getImageData(0, 0, DEV.w, DEV.h);
  await new Promise((res) => setTimeout(res, 30));                       // the desk says so before the work begins
  developPixels(d.data, DEV.w, DEV.h, seed);
  cx.putImageData(d, 0, 0);
  const blob = await new Promise((res) => c.toBlob(res, 'image/jpeg', 0.9));
  if (!blob) throw new Error('no print');
  return { blob, url: URL.createObjectURL(blob) };
}
async function imagines() {
  const r = await dcall('GET', '/v1/admin/photos');
  if (r.status !== 200) return failed(r, "couldn't read the photos");
  const photos = [...r.data.photos].sort((a, b) => a.position - b.position || (a.id < b.id ? -1 : 1));
  gplace.innerHTML = `<h3>imagines <span>the photos beside the about text, developed as they come in</span></h3>
    <ol class="dlist dprints">${photos.map((p, i) => `<li data-id="${esc(p.id)}"><img src="${esc(p.picture.url)}" alt="">
      <span class="dt"><input maxlength="200" value="${esc(p.alt)}" placeholder="its words, for whoever cannot see it" aria-label="its words">${p.published ? '' : ' <i>draft</i>'}</span>
      <span class="dacts">${act('save', 'save', ' hidden')}${act('up', 'earlier', i ? '' : ' disabled')}${act('down', 'later', i < photos.length - 1 ? '' : ' disabled')}${act(p.published ? 'unpublish' : 'publish', p.published ? 'take it back' : 'show it')}${act('remove', 'remove')}</span></li>`).join('') ||
      '<li class="dempty">no photos yet: until there is one, the page shows the four it was built with.</li>'}</ol>
    <label class="dpick"><input type="file" accept="image/*"><span>choose a photo</span></label>
    <div class="dnew" hidden><img alt=""><span class="dt"><input maxlength="200" placeholder="its words, for whoever cannot see it" aria-label="its words"></span>
      <span class="dacts">${act('keepnew', 'keep it')}${act('dropnew', 'not this one')}</span></div>`;
  const pick = gplace.querySelector('.dpick input'), nw = gplace.querySelector('.dnew');
  let print = null;
  pick.addEventListener('change', async () => {
    const file = pick.files && pick.files[0]; pick.value = '';
    if (!file) return;
    dsay('developing…');
    try { print = await develop(file, (Date.now() % 9973) + 1); } catch { return dsay("that photo couldn't be read", true); }
    nw.querySelector('img').src = print.url; nw.hidden = false; dsay('');
    nw.querySelector('input').focus({ preventScroll: true }); inkDesk();
  });
  gplace.oninput = (e) => { const li = e.target.closest('.dprints li'); if (li) li.querySelector('[data-act=save]').hidden = false; };
  const put = (p, position, alt) => dcall('PUT', `/v1/admin/photos/${encodeURIComponent(p.id)}`, { id: p.id, picture: { key: p.picture.key, w: p.picture.w, h: p.picture.h }, alt: alt ?? p.alt, position });
  onAct(async (a, id, b, row) => {
    if (a === 'dropnew') { nw.hidden = true; print = null; return; }
    if (a === 'keepnew') {
      if (!print) return;
      b.disabled = true; dsay('keeping…');
      const fd = new FormData(); fd.append('file', print.blob, 'print.jpg');
      const up = await dcall('POST', '/v1/admin/media', fd);
      if (up.status !== 201) { b.disabled = false; return failed(up, "the print didn't go up"); }
      const p = { id: 'p' + Date.now().toString(36), picture: { key: up.data.key, w: up.data.w, h: up.data.h }, alt: '' };
      const y = await put(p, photos.length + 1, nw.querySelector('input').value.trim());
      if (y.status !== 201 && y.status !== 200) { b.disabled = false; return failed(y, 'it did not keep'); }
      await dcall('POST', `/v1/admin/photos/${p.id}/publish`);
      await imagines(); inkDesk(); return saved('kept');
    }
    const i = photos.findIndex((p) => p.id === id), p = photos[i];
    if (a === 'save') { const y = await put(p, p.position, row.querySelector('input').value.trim()); if (y.status !== 200) return failed(y, 'it did not save'); b.hidden = true; return saved(); }
    if (a === 'up' || a === 'down') {
      const order = [...photos], j = i + (a === 'up' ? -1 : 1);
      [order[i], order[j]] = [order[j], order[i]];
      for (let k = 0; k < order.length; k++) if (order[k].position !== k + 1) { const y = await put(order[k], k + 1); if (y.status !== 200) { failed(y, "the order didn't change"); break; } }
      await imagines(); inkDesk(); return saved('moved');
    }
    if (a === 'remove' && !sure(b)) return;
    const x = a === 'remove' ? await dcall('DELETE', `/v1/admin/photos/${encodeURIComponent(id)}`) : await dcall('POST', `/v1/admin/photos/${encodeURIComponent(id)}/${a}`);
    if (x.status !== 200) return failed(x, 'nothing changed');
    await imagines(); inkDesk(); saved(a === 'remove' ? 'gone' : 'saved');
  });
}
