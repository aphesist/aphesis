/* ---------- the desk: the gate's two keys, and the garden's own places ---------- */
// The same gate as aphes.ist's, against the same content service. Its session is a cookie of content-api.aphes.ist,
// the same site as this page, so it travels with credentials and no script here ever sees it; every write carries
// the session's CSRF token, which lives only here. The password goes first, then the three words the service mails to
// the owner, in the garden's colours. Behind it are the garden's places:
// - nomen, opera, scribe: the about page, the work page and the page about working with me, each made of sections
//   (words, lists, rows, photos) to add, change, order, take back or remove; the photos are developed here as they are
//   chosen, so that only the print is ever stored;
// - folia: the notes;
// - carmina: the songs, chosen from the phonotheca;
// - verba: the garden's own words (its link preview, its dandelions' names, its rooms' lines, its ways back, *songs*).
// Words anywhere take links: [the words](the address).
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
// each box as tall as its words. Measuring one empties its height for a moment, which would shorten the desk and pull
// the scroll back from its foot, so where the desk stands is kept across it (and it is never done as the desk scrolls,
// which would stop the scroll short at the foot, without the give it has at the top)
function fitAreas(only) {
  const top = gdesk.scrollTop;
  for (const ta of only ? [only] : gplace.querySelectorAll('textarea')) { ta.style.height = 'auto'; ta.style.height = ta.scrollHeight + 1 + 'px'; }
  if (gdesk.scrollTop !== top) gdesk.scrollTop = top;
}
// the fades at the desk's top and foot, and the stroke beside it
function deskFades() {
  const band = 28, top = gdesk.scrollTop, rest = gdesk.scrollHeight - gdesk.clientHeight - top;
  gdesk.style.setProperty('--ft', (clamp(top / band, 0, 1) * band).toFixed(1) + 'px');
  gdesk.style.setProperty('--fb', (clamp(rest / band, 0, 1) * band).toFixed(1) + 'px');
  SCROLL.place();
}
function deskFit() { fitAreas(); deskFades(); }
gdesk.addEventListener('scroll', deskFades, { passive: true });
gplace.addEventListener('input', (e) => { if (e.target.matches('textarea')) { fitAreas(e.target); deskFades(); } });
new MutationObserver(() => deskFit()).observe(gplace, { childList: true, subtree: true });
addEventListener('resize', () => { if (!gdesk.hidden) deskFit(); });
const dsay = (t, bad) => {
  gsay.textContent = t || ''; gsay.classList.toggle('bad', !!bad);
  // something gone wrong is said at the desk's foot: brought into sight if the desk is scrolled away from it
  if (bad && t && !gdesk.hidden) {
    const r = gsay.getBoundingClientRect(), box = gdesk.getBoundingClientRect();
    if (r.bottom > box.bottom - 8 || r.top < box.top) gdesk.scrollTo({ top: gdesk.scrollTop + r.bottom - box.bottom + 24, behavior: 'smooth' });
  }
};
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
const PLACES = { nomen, folia, opera, scribe, carmina, verba };
async function place(p) {
  DK.place = p;
  for (const b of gdesk.querySelectorAll('.places [data-p]')) b.classList.toggle('on', b.dataset.p === p);
  dsay('');
  gplace.innerHTML = ''; gplace.oninput = gplace.onkeydown = null;   // each place sets its own
  gdesk.scrollTop = 0;
  if (!API) { gplace.innerHTML = `<p class="dempty">there is no content service here: this is a preview of the garden.</p>`; inkDesk(); return; }
  await PLACES[p]();
  inkDesk(); SCROLL.stir();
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
    const b = e.target.closest('button[data-act]'); if (!b || b.disabled || LINK_ACTS.has(b.dataset.act)) return;
    const row = b.closest('[data-id]');
    fn(b.dataset.act, row ? row.dataset.id : null, b, row);
  };
}

/* ---------- links: [the words](the address), written by hand or with "link them" ---------- */
// Words anywhere on the page take links (a section's words, a list's line, a row, a note). Select the words in the field,
// press "link them" and give the address; or write it by hand. The address may be https://…, a bare domain
// (github.com/aphesist) or an email.
const LINK_ACTS = new Set(['link', 'linkgo', 'linknot']);
const linkHint = () => `<p class="dhint">a link: select the words, then ${act('link', 'link them')}; or write [the words](the address).</p>
  <div class="dask" hidden><input class="dlinkto" maxlength="500" spellcheck="false" placeholder="the address: https://…, github.com/…, or an email" aria-label="the link's address">${act('linkgo', 'link')}${act('linknot', 'not now')}</div>`;
let LK = null;                                                          // the field and the words the link is for
gplace.addEventListener('focusout', (e) => { if (e.target.matches('.rich')) LK = { el: e.target, a: e.target.selectionStart, b: e.target.selectionEnd }; });
function linkIt(b) {
  const form = b.closest('form') || gplace, ask = form.querySelector('.dask'), to = ask && ask.querySelector('input');
  if (!ask) return;
  if (b.dataset.act === 'linknot') { ask.hidden = true; return; }
  if (b.dataset.act === 'link') {
    if (!LK || !LK.el.isConnected || !form.contains(LK.el)) { const el = form.querySelector('.rich'); LK = el && { el, a: el.value.length, b: el.value.length }; }
    if (!LK) return;
    ask.hidden = false; to.value = ''; to.focus({ preventScroll: true }); deskFit(); return;
  }
  const u = to.value.trim();
  if (!addressOf(u)) return dsay('that is not an address: https://…, a domain, or an email', true);
  const el = LK.el, v = el.value, words = v.slice(LK.a, LK.b).trim() || u.replace(/^(https?:\/\/|mailto:)/i, '');
  const put = `[${words}](${u})`, at = LK.a + put.length;
  el.value = v.slice(0, LK.a) + put + v.slice(LK.b);
  ask.hidden = true; dsay('');
  el.focus({ preventScroll: true }); el.setSelectionRange(at, at); LK = { el, a: at, b: at };
  el.dispatchEvent(new Event('input', { bubbles: true })); deskFit();
}
gplace.addEventListener('click', (e) => { const b = e.target.closest('button[data-act]'); if (b && LINK_ACTS.has(b.dataset.act)) linkIt(b); });
gplace.addEventListener('keydown', (e) => {
  if (e.key === 'Enter' && e.target.matches('.dlinkto') && !e.isComposing) { e.preventDefault(); e.target.parentElement.querySelector('[data-act=linkgo]').click(); }
  if (e.key === 'Escape' && e.target.matches('.dlinkto')) { e.stopPropagation(); e.target.parentElement.hidden = true; }
});

/* ---------- the pages: nomen, opera, scribe, each made of sections ---------- */
// Each page is an ordered list of sections, which the desk writes whole:
// - words: paragraphs (a blank line between them), plain, large or small;
// - a list: works, studies, awards or anything else, each with a name, a note beside it, a line, an address and a
//   source, with plain names or the large names of the works (with "visit" and "source");
// - rows: a label and its words, as the tools are;
// - photos: prints, developed here as they come in (see below), as many sections of them as the page wants.
// Add one, change it, move it, take it back or remove it. A page with no sections in the content service shows its
// own (content/me.json, with the words saved before there were sections); the desk shows those, and the first time one
// of them is opened or the page is changed they are all carried over, in their order and published, the page's prints
// uploaded as photos, so that nothing goes missing.
const PAGE_SUB = { nomen: 'the about page, section by section', opera: 'the work page, section by section', scribe: 'the page about working with me, section by section' };
const KINDS = { words: 'words', list: 'a list', rows: 'rows', photos: 'photos' };
const KIND_IS = { words: 'a section of words', list: 'a list', rows: 'a section of rows', photos: 'a section of photos' };
const LOOKS = { words: [['plain', 'plain'], ['lede', 'large'], ['meta', 'small']], list: [['items', 'plain names'], ['works', 'large names, with visit and source']] };
const BLANK = { words: () => ({ look: 'plain', text: '' }), list: () => ({ look: 'items', items: [] }), rows: () => ({ rows: [] }), photos: () => ({ photos: [] }) };
const byPlace = (a, b) => (a.position - b.position) || (a.id < b.id ? -1 : 1);
// an address from a name: lowercase letters, digits and hyphens, and -2, -3… when it is taken
function slugOf(name, taken, one) {
  const base = String(name).normalize('NFKD').replace(/[̀-ͯ]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '').slice(0, 50) || one;
  let id = base;
  for (let k = 2; taken.has(id); k++) id = `${base}-${k}`;
  return id;
}
const putSection = (x, position) => dcall('PUT', `/v1/admin/sections/${encodeURIComponent(x.id)}`,
  { id: x.id, page: x.page, kind: x.kind, heading: x.heading || '', body: x.body, position: position ?? x.position });
// what a section holds, in a line
function gist(x) {
  const b = x.body || {}, h = x.heading ? x.heading + ' · ' : '';
  if (x.kind === 'words') return h + String(b.text || '').replace(/\s+/g, ' ').slice(0, 90);
  if (x.kind === 'list') return h + (b.items || []).map((i) => i.title).join(', ').slice(0, 90) || h + 'nothing in it yet';
  if (x.kind === 'rows') return h + (b.rows || []).map((r) => r.label).join(', ').slice(0, 90) || h + 'nothing in it yet';
  const n = (b.photos || []).length;
  return h + (n ? `${n} photo${n === 1 ? '' : 's'}` : 'no photos yet');
}
// a print the page was built with, made a photo of the content service (the same bytes, so the same print)
async function printUp(id, position) {
  const p = PHOTOS.get(id);
  if (!p || !p.src.startsWith('data:')) return null;
  const bytes = Uint8Array.from(atob(p.src.split(',')[1]), (c) => c.charCodeAt(0));
  return keepPrint(new Blob([bytes], { type: 'image/jpeg' }), p.alt || '', position);
}
// a print kept: uploaded, made a photo with its words, and shown
async function keepPrint(blob, alt, position) {
  const fd = new FormData(); fd.append('file', blob, 'print.jpg');
  const up = await dcall('POST', '/v1/admin/media', fd);
  if (up.status !== 201) return failed(up, "the print didn't go up"), null;
  const id = 'p' + Date.now().toString(36) + Math.floor(Math.random() * 1296).toString(36);
  const y = await dcall('PUT', `/v1/admin/photos/${id}`, { id, picture: { key: up.data.key, w: up.data.w, h: up.data.h }, alt, position });
  if (y.status !== 201 && y.status !== 200) return failed(y, 'it did not keep'), null;
  const z = await dcall('POST', `/v1/admin/photos/${id}/publish`);
  if (z.status !== 200) return failed(z, 'it did not keep'), null;
  const url = (y.data.photo && y.data.photo.picture && y.data.photo.picture.url) || URL.createObjectURL(blob);
  PHOTOS.set(id, { id, src: url, alt });
  return id;
}
async function nomen() { await pagePlace('nomen'); }
async function opera() { await pagePlace('opera'); }
async function scribe() { await pagePlace('scribe'); }
async function pagePlace(pg) {
  const r = await dcall('GET', '/v1/admin/sections');
  if (r.status !== 200) return failed(r, "couldn't read the page");
  const P = { pg, all: r.data.sections, list: r.data.sections.filter((x) => x.page === pg).sort(byPlace), own: false };
  if (!P.list.length) { P.own = true; P.list = PAGE_OWN[pg]().map((x, i) => ({ ...x, page: pg, position: i + 1, published: true })); }
  let name = '';
  if (pg === 'nomen') {
    const t = await dcall('GET', '/v1/admin/texts'), n = t.status === 200 && t.data.texts.find((x) => x.key === 'me.name');
    if (n) name = `<div class="dfield" data-id="me.name" data-v="${n.version}"><label for="dk-name">the name, at the top of the page</label>
      <input id="dk-name" maxlength="120" value="${esc(n.value)}"><span class="dacts">${act('savename', 'save', ' hidden')}</span></div>`;
  }
  gplace.innerHTML = `<h3>${pg} <span>${PAGE_SUB[pg]}</span></h3>${name}
    ${P.own ? `<p class="dempty">this is the page as it was built: the first change brings it here, section by section.</p>` : ''}
    <ol class="dlist dsecs">${P.list.map((x, i) => `<li data-id="${esc(x.id)}"><b>${KINDS[x.kind]}</b><span class="dt">${esc(gist(x))}${x.published ? '' : ' <i>draft</i>'}</span>
      <span class="dacts">${act('edit', 'edit')}${act('up', 'earlier', i ? '' : ' disabled')}${act('down', 'later', i < P.list.length - 1 ? '' : ' disabled')}${act(x.published ? 'unpublish' : 'publish', x.published ? 'take it back' : 'let it go')}${act('remove', 'remove')}</span></li>`).join('') ||
      '<li class="dempty">nothing on this page yet.</li>'}</ol>
    <p class="dadd"><b>add</b>${Object.entries(KINDS).map(([k, t]) => act('add', t, ` data-kind="${k}"`)).join('')}</p>`;
  gplace.oninput = (e) => { if (e.target.id === 'dk-name') gplace.querySelector('[data-act=savename]').hidden = false; };
  gplace.onkeydown = (e) => { if (e.key === 'Enter' && e.target.id === 'dk-name' && !e.isComposing) { e.preventDefault(); gplace.querySelector('[data-act=savename]').click(); } };
  const done = async (t) => { await pagePlace(pg); inkDesk(); saved(t); };
  onAct(async (a, id, b, row) => {
    if (a === 'savename') {
      const x = await dcall('PUT', '/v1/admin/texts/me.name', { value: row.querySelector('input').value.trim(), version: +row.dataset.v });
      if (x.status === 409) return dsay('it was changed elsewhere: open nomen again to see it', true);
      if (x.status !== 200) return failed(x, 'it did not save');
      row.dataset.v = x.data.text ? x.data.text.version : +row.dataset.v + 1; b.hidden = true; return saved();
    }
    if (a === 'add') { if (!(await adopt(P))) return; return editSection(P, { id: '', page: pg, kind: b.dataset.kind, heading: '', body: BLANK[b.dataset.kind](), published: true }); }
    if (!(await adopt(P))) return;
    const i = P.list.findIndex((x) => x.id === id), x = P.list[i];
    if (!x) return;
    if (a === 'edit') return editSection(P, JSON.parse(JSON.stringify(x)));
    if (a === 'up' || a === 'down') {
      // the whole page numbered again, so that two with the same place cannot stay tied
      const order = [...P.list], j = i + (a === 'up' ? -1 : 1);
      [order[i], order[j]] = [order[j], order[i]];
      for (let k = 0; k < order.length; k++) {
        if (order[k].position === k + 1) continue;
        const y = await putSection(order[k], k + 1); if (y.status !== 200) return failed(y, "the order didn't change");
      }
      return done('moved');
    }
    if (a === 'remove') {
      if (!sure(b)) return;
      const y = await dcall('DELETE', `/v1/admin/sections/${encodeURIComponent(id)}`);
      if (y.status !== 200) return failed(y, 'nothing changed');
      if (x.kind === 'photos') await dropPhotos(x.body.photos || [], P.all.filter((s) => s.id !== id));
      return done('gone');
    }
    const y = await dcall('POST', `/v1/admin/sections/${encodeURIComponent(id)}/${a}`);
    if (y.status !== 200) return failed(y, 'nothing changed');
    return done(a === 'publish' ? 'it is on the page' : 'taken back');
  });
}
// the page's own carried over, in its order and published (its prints uploaded as photos), before anything changes
async function adopt(P) {
  if (!P.own) return true;
  dsay('bringing the page here…');
  for (const x of P.list) {
    if (x.kind === 'photos') {
      const ids = [];
      for (const [k, id] of (x.body.photos || []).entries()) {
        if (!id.startsWith('print-')) { ids.push(id); continue; }
        const got = await printUp(id, k + 1); if (!got) return false;
        ids.push(got);
      }
      x.body.photos = ids;
    }
    const y = await putSection(x);
    if (y.status !== 200 && y.status !== 201) { failed(y, "the page didn't come over"); return false; }
    const z = await dcall('POST', `/v1/admin/sections/${encodeURIComponent(x.id)}/publish`);
    if (z.status !== 200) { failed(z, "the page didn't come over"); return false; }
    P.all.push(x);
  }
  P.own = false; dsay(''); refresh(true);
  return true;
}
// photos no section names any more, taken out of the content service (the page's own prints stay in the page)
async function dropPhotos(ids, rest) {
  const named = new Set(rest.filter((s) => s.kind === 'photos').flatMap((s) => s.body.photos || []));
  for (const id of ids) if (!named.has(id) && !id.startsWith('print-')) await dcall('DELETE', `/v1/admin/photos/${encodeURIComponent(id)}`);
}
// one section, opened: its heading, its look, and what it holds
async function editSection(P, x) {
  let fresh = !x.id;
  const b = x.body, was = fresh ? [] : [...(b.photos || [])];
  let shots = new Map();                                                 // the photos' own records (for their words)
  if (x.kind === 'photos') {
    const r = await dcall('GET', '/v1/admin/photos');
    if (r.status !== 200) return failed(r, "couldn't read the photos");
    shots = new Map(r.data.photos.map((p) => [p.id, p]));
  }
  const looks = LOOKS[x.kind];
  gplace.innerHTML = `<h3>${P.pg} <span>${fresh ? KIND_IS[x.kind].replace(/^a /, 'a new ') : KIND_IS[x.kind]}</span></h3>
    <form class="dnote dsec" novalidate>
      <input name="heading" maxlength="80" value="${esc(x.heading || '')}" placeholder="its heading, or nothing" aria-label="its heading">
      ${looks ? `<span class="dlook" role="group" aria-label="how it looks">${looks.map(([k, t]) => `<button type="button" data-look="${k}" aria-pressed="${b.look === k}"${b.look === k ? ' class="on"' : ''}>${t}</button>`).join('')}</span>` : ''}
      <div class="dbody"></div>
      ${x.kind === 'photos' ? `<label class="dpick"><input type="file" accept="image/*"><span>choose a photo</span></label>
        <div class="dnew" hidden><img alt=""><span class="dt"><input maxlength="200" placeholder="its words, for whoever cannot see it" aria-label="its words"></span>
        <span class="dacts">${act('keepnew', 'keep it')}${act('dropnew', 'not this one')}</span></div>` : linkHint()}
      <span class="dacts"><button type="submit" value="pub">${fresh ? 'add it' : 'save'}</button>${fresh ? '<button type="submit" value="draft">keep it as a draft</button>' : ''}${act('back', 'back to the page')}</span>
    </form>`;
  const f = gplace.querySelector('.dsec'), body = f.querySelector('.dbody');
  const q = (sel, root = f) => root.querySelector(sel);
  const ta = (f_, max, ph, v, more = '') => `<textarea data-f="${f_}" class="rich" rows="2" maxlength="${max}" placeholder="${esc(ph)}" aria-label="${esc(ph)}"${more}>${esc(v || '')}</textarea>`;
  const inp = (f_, max, ph, v, more = '') => `<input data-f="${f_}" maxlength="${max}" placeholder="${esc(ph)}" aria-label="${esc(ph)}" value="${esc(v || '')}"${more}>`;
  const url = (f_, ph, v) => inp(f_, 500, ph, v, ' type="url" inputmode="url" spellcheck="false"');
  const moves = (i, n) => `<span class="dacts">${act('iup', 'earlier', i ? '' : ' disabled')}${act('idown', 'later', i < n - 1 ? '' : ' disabled')}${act('idel', 'remove')}</span>`;
  const alts = new Map((b.photos || []).map((id) => [id, (shots.get(id) || PHOTOS.get(id) || {}).alt || '']));
  function draw() {
    if (x.kind === 'words') body.innerHTML = `<textarea name="text" class="rich" rows="5" maxlength="6000" placeholder="the words; a blank line between paragraphs" aria-label="the words">${esc(b.text || '')}</textarea>`;
    if (x.kind === 'list') {
      const w = b.look === 'works';
      body.innerHTML = `<ol class="ditems">${b.items.map((it, i, a) => `<li data-i="${i}">${inp('title', 160, w ? 'its name' : 'what (a degree, an award…)', it.title)}${inp('note', 120, w ? 'where it stands (live, in progress…), or nothing' : 'beside it (where, when), or nothing', it.note)}
        ${ta('line', 800, 'its line, or nothing', it.line)}${url('href', w ? 'its address (https://…)' : 'an address for its name, or nothing', it.href)}${url('source', 'its source (https://…), or nothing', it.source)}${moves(i, a.length)}</li>`).join('')}</ol>${act('iadd', w ? 'add a work' : 'add one')}`;
    }
    if (x.kind === 'rows') body.innerHTML = `<ol class="ditems">${b.rows.map((r, i, a) => `<li data-i="${i}">${inp('label', 60, 'its label', r.label)}${ta('text', 1500, 'its words', r.text)}${moves(i, a.length)}</li>`).join('')}</ol>${act('iadd', 'add a row')}`;
    if (x.kind === 'photos') body.innerHTML = `<ol class="ditems">${b.photos.map((id, i, a) => `<li class="dprint" data-i="${i}"><img src="${esc((PHOTOS.get(id) || {}).src || (shots.get(id) && shots.get(id).picture.url) || '')}" alt="">
        <span class="dt">${inp('alt', 200, 'its words, for whoever cannot see it', alts.get(id))}</span>${moves(i, a.length)}</li>`).join('') || '<li class="dempty">no photos in it yet.</li>'}</ol>`;
    deskFit();
  }
  // what is written, back into the section
  function read() {
    x.heading = q('[name=heading]').value.trim();
    if (x.kind === 'words') b.text = q('[name=text]').value.trim();
    const items = [...body.querySelectorAll('.ditems > li[data-i]')];
    const val = (li, k) => { const e = q(`[data-f=${k}]`, li); return e ? e.value.trim() : ''; };
    if (x.kind === 'list') b.items = items.map((li) => ({ title: val(li, 'title'), note: val(li, 'note'), line: val(li, 'line'), href: val(li, 'href'), source: val(li, 'source') }));
    if (x.kind === 'rows') b.rows = items.map((li) => ({ label: val(li, 'label'), text: val(li, 'text') }));
    if (x.kind === 'photos') items.forEach((li, i) => alts.set(b.photos[i], val(li, 'alt')));
  }
  const many = () => (x.kind === 'list' ? b.items : x.kind === 'rows' ? b.rows : b.photos);
  draw();
  let go = 'pub';
  for (const s_ of f.querySelectorAll('button[type=submit]')) s_.addEventListener('click', () => { go = s_.value; });
  f.addEventListener('click', (e) => {
    const l = e.target.closest('[data-look]'); if (!l) return;
    read(); b.look = l.dataset.look;
    for (const o of f.querySelectorAll('[data-look]')) { o.classList.toggle('on', o === l); o.setAttribute('aria-pressed', String(o === l)); }
    draw();
  });
  // what stops a save is said under the line that needs changing, which is brought into sight and given the keys;
  // it goes as soon as that line is changed
  function wrong(el, t) {
    for (const o of f.querySelectorAll('.dwhy')) o.remove();
    for (const o of f.querySelectorAll('[aria-invalid]')) o.removeAttribute('aria-invalid');
    gsay.textContent = t; gsay.classList.add('bad');
    if (!el) { dsay(t, true); return false; }
    const p = document.createElement('p'); p.className = 'dwhy'; p.textContent = t;
    el.setAttribute('aria-invalid', 'true'); el.after(p);
    el.focus({ preventScroll: true });
    requestAnimationFrame(() => {                                       // once the boxes are measured again
      const r = el.getBoundingClientRect(), box = gdesk.getBoundingClientRect();
      if (r.top < box.top + 40 || r.bottom + 40 > box.bottom) gdesk.scrollTo({ top: gdesk.scrollTop + r.top - box.top - box.height * 0.35, behavior: 'smooth' });
    });
    el.addEventListener('input', () => { el.removeAttribute('aria-invalid'); p.remove(); dsay(''); }, { once: true });
    inkDesk(); deskFades();
    return false;
  }
  // a section saved: what is empty dropped, the addresses made whole, and its photos' words kept with them
  async function save(stay) {
    read();
    const web = (v) => { if (!v) return ''; const a = addressOf(v); return a && /^https?:/i.test(a) ? a : null; };
    const lis = [...body.querySelectorAll('.ditems > li[data-i]')];
    if (x.kind === 'words' && !b.text) return wrong(q('[name=text]'), 'a section of words needs a few words');
    if (x.kind === 'list') {
      for (const [i, it] of b.items.entries()) {
        if (!(it.title || it.note || it.line || it.href || it.source)) continue;
        if (!it.title) return wrong(q('[data-f=title]', lis[i]), 'each one in the list needs its name');
        for (const k of ['href', 'source']) {
          const v = web(it[k]);
          if (v === null) return wrong(q(`[data-f=${k}]`, lis[i]), `"${it[k]}" is not an address: write it whole (https://…), or leave it empty`);
          it[k] = v;
        }
      }
      b.items = b.items.filter((it) => it.title || it.note || it.line || it.href || it.source);
    }
    if (x.kind === 'rows') {
      const at = b.rows.findIndex((r) => r.text && !r.label);
      if (at >= 0) return wrong(q('[data-f=label]', lis[at]), 'each row needs its label');
      b.rows = b.rows.filter((r) => r.label || r.text);
    }
    if (fresh && !x.id) {
      x.id = slugOf(x.heading || `${P.pg} ${x.kind}`, new Set(P.all.map((s_) => s_.id)), 'section');
      x.position = P.list.reduce((m, s_) => Math.max(m, s_.position), 0) + 1;
    }
    const y = await putSection(x);
    if (y.status !== 200 && y.status !== 201) return failed(y, 'it did not save'), false;
    if (fresh && go === 'pub' && !x.publishedOnce) {
      const z = await dcall('POST', `/v1/admin/sections/${encodeURIComponent(x.id)}/publish`);
      if (z.status !== 200) return failed(z, 'it saved, but stayed a draft'), false;
      x.publishedOnce = true;
    }
    if (!P.all.some((s_) => s_.id === x.id)) P.all.push(x);
    if (x.kind === 'photos') {
      for (const id of b.photos) {
        const p = shots.get(id), alt = alts.get(id) || '';
        if (p && p.alt !== alt) {
          const z = await dcall('PUT', `/v1/admin/photos/${encodeURIComponent(id)}`, { id, picture: { key: p.picture.key, w: p.picture.w, h: p.picture.h }, alt, position: p.position });
          if (z.status === 200) { p.alt = alt; const k = PHOTOS.get(id); if (k) k.alt = alt; }
        }
      }
      await dropPhotos(was.filter((id) => !b.photos.includes(id)), P.all.map((s_) => (s_.id === x.id ? x : s_)));
      was.length = 0; was.push(...b.photos);
    }
    if (stay) {
      // kept with a photo: from here on it is a section like any other, saved as it is
      if (fresh) { fresh = false; const [s1, s2] = f.querySelectorAll('button[type=submit]'); s1.textContent = 'save'; if (s2) s2.remove(); q('#gdesk h3 span', gplace).textContent = 'a section of photos'; }
      inkDesk(); saved('kept'); return true;
    }
    await pagePlace(P.pg); inkDesk(); saved(fresh ? (go === 'pub' ? 'it is on the page' : 'kept as a draft') : 'saved');
    return true;
  }
  f.addEventListener('submit', (e) => { e.preventDefault(); save(false); });
  // a photo, developed the moment it is chosen; kept, it goes up and the section is saved with it
  let print = null;
  const pick = q('.dpick input'), nw = q('.dnew');
  if (pick) pick.addEventListener('change', async () => {
    const file = pick.files && pick.files[0]; pick.value = '';
    if (!file) return;
    dsay('developing…');
    try { print = await develop(file, (Date.now() % 9973) + 1); } catch { return dsay("that photo couldn't be read", true); }
    q('img', nw).src = print.url; nw.hidden = false; dsay('');
    q('input', nw).focus({ preventScroll: true }); inkDesk(); deskFit();
  });
  onAct(async (a, _id, btn) => {
    if (a === 'back') { await pagePlace(P.pg); inkDesk(); dsay(''); return; }
    if (a === 'dropnew') { nw.hidden = true; print = null; return; }
    if (a === 'keepnew') {
      if (!print) return;
      btn.disabled = true; dsay('keeping…'); read();
      const id = await keepPrint(print.blob, q('input', nw).value.trim(), shots.size + 1);
      btn.disabled = false;
      if (!id) return;
      shots.set(id, { id, alt: q('input', nw).value.trim(), position: shots.size + 1, picture: { key: '', w: 0, h: 0 } });
      alts.set(id, q('input', nw).value.trim()); b.photos.push(id); nw.hidden = true; print = null;
      draw(); if (await save(true)) { const r = await dcall('GET', '/v1/admin/photos'); if (r.status === 200) for (const p of r.data.photos) shots.set(p.id, p); }
      return;
    }
    const li = btn.closest('[data-i]');
    if (a === 'iadd') {
      read();
      if (x.kind === 'list') b.items.push({ title: '', note: '', line: '', href: '', source: '' }); else b.rows.push({ label: '', text: '' });
      draw(); const last = body.querySelector('.ditems > li:last-child input'); if (last) last.focus({ preventScroll: false });
      return;
    }
    if (!li) return;
    read();
    const i = +li.dataset.i, list = many();
    if (a === 'idel') list.splice(i, 1);
    if (a === 'iup' && i > 0) [list[i - 1], list[i]] = [list[i], list[i - 1]];
    if (a === 'idown' && i < list.length - 1) [list[i + 1], list[i]] = [list[i], list[i + 1]];
    draw();
  });
  q('[name=heading]').focus({ preventScroll: true }); gdesk.scrollTop = 0;
}

/* ---------- folia: the notes ---------- */
async function folia() {
  const r = await dcall('GET', '/v1/admin/notes');
  if (r.status !== 200) return failed(r, "couldn't read the notes");
  const notes = r.data.notes;
  gplace.innerHTML = `<h3>folia <span>one note to a seed, the newest nearest the head</span></h3>
    <form class="dnote" novalidate>
      <input type="date" name="date" value="${today()}" aria-label="its day" required>
      <textarea name="text" class="rich" rows="4" maxlength="1200" placeholder="a new note" aria-label="the note"></textarea>
      ${linkHint()}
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

/* ---------- verba: the garden's own words ---------- */
// The words the garden carries besides its pages: its link preview (what a shared link shows: the Pages worker writes
// it into the page as it is served), the dandelions' names (each its room's title too, but the first's, whose title is
// the name), the notes room's lines, the ways back, a note's ways to the next, and *songs*. Each is a text of the
// content service's garden screen: saved, the garden shows it at once; set back, it is the garden's own.
async function verba() {
  const r = await dcall('GET', '/v1/admin/texts');
  if (r.status !== 200) return failed(r, "couldn't read the words");
  const ws = (r.data.texts || []).filter((x) => x.screen === 'garden');
  gplace.innerHTML = `<h3>verba <span>the garden's own words: its link preview, the dandelions' names, the rooms' lines, the ways back</span></h3>
    ${ws.map((w, i) => `<div class="dfield" data-id="${esc(w.key)}" data-v="${w.version}"><label for="dk-w${i}">${esc(w.label)}</label>
      <input id="dk-w${i}" maxlength="400" value="${esc(w.value)}" spellcheck="false" autocapitalize="none" enterkeyhint="done">
      ${w.overridden ? `<p class="dhint">the garden's own: ${esc(w.default)}</p>` : ''}
      <span class="dacts">${act('save', 'save', ' hidden')}${w.overridden ? act('own', 'set it back') : ''}</span></div>`).join('')
      || '<p class="dempty">no words to change here yet.</p>'}`;
  const again = async (t) => { const top = gdesk.scrollTop; await verba(); inkDesk(); gdesk.scrollTop = top; saved(t); };
  gplace.oninput = (e) => { const sv = e.target.closest('.dfield')?.querySelector('[data-act=save]'); if (sv) sv.hidden = false; };
  gplace.onkeydown = (e) => {
    if (e.key !== 'Enter' || e.isComposing || !e.target.matches('.dfield input')) return;
    e.preventDefault(); e.target.closest('.dfield').querySelector('[data-act=save]').click();
  };
  onAct(async (a, key, b, row) => {
    const at = `/v1/admin/texts/${encodeURIComponent(key)}`;
    if (a === 'save') {
      const v = row.querySelector('input').value.trim();
      if (!v) return dsay(row.querySelector('[data-act=own]') ? "it needs a few letters: “set it back” for the garden's own" : 'it needs a few letters', true);
      const x = await dcall('PUT', at, { value: v, version: +row.dataset.v });
      if (x.status === 409) return dsay('it was changed elsewhere: open verba again to see it', true);
      if (x.status !== 200) return failed(x, 'it did not save');
      return again();
    }
    if (a === 'own') {
      const x = await dcall('POST', at + '/reset');
      if (x.status !== 200) return failed(x, 'nothing changed');
      return again("the garden's own again");
    }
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

/* ---------- the photos, developed ---------- */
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
