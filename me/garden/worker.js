/* The Pages worker (advanced mode, dist/_worker.js): the garden's link preview, live from its desk.

   Crawlers (discord, imessage, whatsapp, slack, x) read the served HTML and run no script, so the words a shared link
   shows have to be in the page as it leaves Cloudflare. The worker runs on `/` only (dist/_routes.json; every other
   path is a static file, served with public/_headers). It asks the content service for the texts the owner set
   (`GET /v1/texts`), keeps that answer in the Cache API for a minute, and writes garden.preview.title over the
   og:title and the page's <title>, and garden.preview.description over the og:description, with HTMLRewriter. A key
   that is not set, a service that is down, slow (1.5 s) or answers nonsense: the page goes out exactly as built (the
   build bakes in the words the service had then). The headers public/_headers gives `/` are set here as well: a
   response a worker makes is not bound to take them. The same way as aphes.ist's own worker (site/src/worker.js on
   the site branch).

   Written by me/build.py, which fills in the content service's address and the headers. */

const API = /*__CONTENTAPI__*/;
const HEADERS = /*__HEADERS__*/;   // what public/_headers gives `/`
const TTL = 60;           // seconds the texts are kept, per Cloudflare location
const TTL_FAILED = 60;    // seconds a failed answer is kept
const WAIT = 1500;        // ms the content service has to answer

function dress(res) {
  const headers = new Headers(res.headers);
  for (const [k, v] of Object.entries(HEADERS)) headers.set(k, v);
  return new Response(res.body, { status: res.status, statusText: res.statusText, headers });
}

/* the owner's words for the preview, {title?, description?}: only keys set to a non-empty line */
function pick(data) {
  const t = (data && typeof data.texts === 'object' && data.texts) || {};
  const out = {};
  for (const [k, name] of [['garden.preview.title', 'title'], ['garden.preview.description', 'description']]) {
    if (typeof t[k] === 'string' && t[k].trim()) out[name] = t[k].trim();
  }
  return out;
}

async function texts(request, ctx) {
  if (!API) return {};
  const cache = caches.default;
  const key = new Request(new URL('/__garden/preview-texts', request.url).toString());
  const hit = await cache.match(key).catch(() => null);
  if (hit) return hit.json().catch(() => ({}));
  let words = {}, ttl = TTL_FAILED;
  try {
    const r = await fetch(API + '/v1/texts', { headers: { Accept: 'application/json' }, signal: AbortSignal.timeout(WAIT) });
    if (r.ok) { words = pick(await r.json()); ttl = TTL; }
  } catch (_) { /* down, slow or not json: the words as built */ }
  const keep = new Response(JSON.stringify(words), { headers: { 'Content-Type': 'application/json', 'Cache-Control': 'public, max-age=' + ttl } });
  ctx.waitUntil(cache.put(key, keep).catch(() => {}));
  return words;
}

/* a short, stable tag for the words, so the page's ETag changes with them */
function tagOf(words) {
  const s = (words.title || '') + '\u0000' + (words.description || '');
  let h = 2166136261;
  for (let i = 0; i < s.length; i++) h = Math.imul(h ^ s.charCodeAt(i), 16777619);
  return (h >>> 0).toString(36);
}

/* each tag written whole, escaped here, so the result does not hang on how the runtime escapes an attribute */
const esc = (v) => v.replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
const meta = (attr, name, value) => ({ element(el) { el.replace(`<meta ${attr}="${name}" content="${esc(value)}">`, { html: true }); } });
const title = (value) => ({ element(el) { el.setInnerContent(value); } });   // text, escaped by the runtime

/* `/` with the owner's words over the built ones, or null when there are none to write */
async function preview(request, env, ctx) {
  const words = await texts(request, ctx);
  if (!words.title && !words.description) return null;

  /* the page as built, always whole (the If-None-Match below is answered against the rewritten page's own tag) */
  const plain = new Headers(request.headers);
  plain.delete('If-None-Match'); plain.delete('If-Modified-Since');
  const page = await env.ASSETS.fetch(new Request(request.url, { method: request.method, headers: plain }));
  if (page.status !== 200 || !(page.headers.get('Content-Type') || '').includes('text/html')) return dress(page);

  const etag = '"' + (page.headers.get('ETag') || '').replace(/^W\//, '').replace(/"/g, '') + '-g' + tagOf(words) + '"';
  const headers = new Headers(page.headers);
  for (const [k, v] of Object.entries(HEADERS)) headers.set(k, v);
  headers.set('ETag', etag);
  headers.delete('Content-Length');
  const seen = (request.headers.get('If-None-Match') || '').split(',').map((s) => s.trim().replace(/^W\//, ''));
  if (seen.includes(etag)) return new Response(null, { status: 304, headers });
  if (request.method === 'HEAD') return new Response(null, { status: 200, headers });

  let rw = new HTMLRewriter();
  if (words.title) rw = rw.on('meta[property="og:title"]', meta('property', 'og:title', words.title)).on('head > title', title(words.title));
  if (words.description) rw = rw.on('meta[property="og:description"]', meta('property', 'og:description', words.description));
  return rw.transform(new Response(page.body, { status: 200, headers }));
}

export default {
  async fetch(request, env, ctx) {
    const url = new URL(request.url);
    if (url.pathname === '/' && (request.method === 'GET' || request.method === 'HEAD')) {
      const page = await preview(request, env, ctx);
      if (page) return page;
    }
    return dress(await env.ASSETS.fetch(request));
  },
};
