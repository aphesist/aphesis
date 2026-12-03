// The vault's files and the content service's entries, in one shape. Pure functions only (no I/O, no network), so the
// tests run without either.
//
// An entry, once read from a file or from the service, is an object of the fields the sync compares ("S" below):
//   posts  {slug, title, summary, stage, date, example, published, figures, body, notes}
//   books  {slug, title, author, year, caption, quote, quote_lang, quote_en, position, example, published, picture,
//           adjust, body}
//   notes  {id, date, published, body}
// `body` is the Markdown after the front matter. A post's footnotes (`[^id]: text` lines) are its `notes`, and are
// written after its body, as the archive reads them. A book's body is its note: paragraphs separated by a blank line.

export const KINDS = {
  posts: { api: 'posts', key: 'slug', dir: 'aphes.ist/codex - archive' },
  books: { api: 'books', key: 'slug', dir: 'aphes.ist/liber - book' },
  notes: { api: 'notes', key: 'id', dir: 'me.aphes.ist/notes' },
};

// the front matter keys each kind reads and writes, in the order a file lists them
export const FIELDS = {
  posts: ['slug', 'title', 'summary', 'stage', 'date', 'example', 'published', 'figures'],
  books: ['slug', 'title', 'author', 'year', 'caption', 'quote', 'quote_lang', 'quote_en', 'position', 'example',
    'published', 'picture', 'adjust'],
  notes: ['id', 'date', 'published'],
};

const DEFAULTS = {
  string: '', number: 0, boolean: false, object: {}, array: [],
};

const FOOTNOTE = /^\[\^([A-Za-z0-9_-]+)\]:[ \t]*(.*)$/;

// ---------- reading front matter (the YAML subset the files use: one `key: value` per line) ----------

export function parseFile(text) {
  const src = text.replace(/\r\n/g, '\n');
  if (!src.startsWith('---\n')) throw new Error('the file has no front matter (it must start with a --- line)');
  const end = src.indexOf('\n---', 4);
  if (end < 0) throw new Error('the front matter is not closed by a --- line');
  const head = src.slice(4, end);
  const rest = src.slice(end + 4).replace(/^\n/, '');
  const meta = {};
  for (const [i, line] of head.split('\n').entries()) {
    if (!line.trim() || line.trimStart().startsWith('#')) continue;
    const m = line.match(/^([A-Za-z_][\w-]*):(?:\s+(.*))?$/);
    if (!m) throw new Error(`front matter line ${i + 1} is not "key: value": ${line}`);
    meta[m[1]] = scalar(m[2] ?? '', m[1]);
  }
  return { meta, body: rest };
}

function scalar(raw, key) {
  const v = raw.trim();
  if (v === '' || v === '~' || v === 'null') return null;
  if (v[0] === '"' || v[0] === '[' || v[0] === '{') {
    try { return JSON.parse(v); } catch { throw new Error(`${key}: could not read ${v}`); }
  }
  if (v[0] === "'") return v.slice(1, v.endsWith("'") ? -1 : undefined).replace(/''/g, "'");
  if (v === 'true') return true;
  if (v === 'false') return false;
  if (/^-?\d+$/.test(v)) return Number(v);
  return v;
}

// a value as a file writes it: plain when it reads back as itself, else a JSON (double-quoted) string or flow value
export function fmtValue(v) {
  if (v === null || v === undefined) return 'null';
  if (typeof v === 'boolean' || typeof v === 'number') return String(v);
  if (typeof v === 'string') {
    const plain = /^[\p{L}\p{N}][^\n]*$/u.test(v) && !/[:#]\s|\s#|\s$/.test(v) &&
      !/^\d{4}-\d{2}-\d{2}$/.test(v) && !/^-?\d+(\.\d+)?$/.test(v) && !/^(true|false|null|~)$/i.test(v);
    return plain ? v : JSON.stringify(v);
  }
  return JSON.stringify(v);
}

// ---------- entries from files ----------

// The footnote lines of a post's body, and the body without them.
export function splitNotes(body) {
  const notes = [];
  const kept = [];
  for (const line of body.replace(/\r\n/g, '\n').split('\n')) {
    const m = line.match(FOOTNOTE);
    if (m) notes.push({ id: m[1], text: m[2].trim() });
    else kept.push(line);
  }
  return { body: kept.join('\n').trim(), notes };
}

export function entryFromFile(kind, text) {
  const { meta, body } = parseFile(text);
  const base = { ...norm(kind, meta) };
  if (kind === 'posts') {
    const split = splitNotes(body);
    return { ...base, body: split.body, notes: split.notes.map((n) => ({ id: n.id, text: clean(n.text) })) };
  }
  return { ...base, body: body.replace(/\r\n/g, '\n').trim() };
}

// the fields of a kind, defaulted and normalized (what the comparison uses)
export function norm(kind, src) {
  const out = {};
  for (const k of FIELDS[kind]) {
    const v = src[k];
    if (k === 'published' || k === 'example') out[k] = v === true;
    else if (k === 'position') out[k] = Number(v ?? 0) || 0;
    else if (k === 'figures') out[k] = (Array.isArray(v) ? v : []).map((f) => ({ name: f.name, key: f.key, w: f.w, h: f.h }));
    else if (k === 'picture') out[k] = v && typeof v === 'object' ? { key: v.key ?? '', w: v.w ?? 0, h: v.h ?? 0 } : { key: '', w: 0, h: 0 };
    else if (k === 'adjust') out[k] = v && typeof v === 'object' && !Array.isArray(v) ? v : {};
    else out[k] = v === null || v === undefined ? DEFAULTS.string : String(v).trim();
  }
  return out;
}

// the service's text, the way the service keeps it (a note is one line)
export function clean(s) {
  return String(s ?? '').replace(/\r\n/g, '\n').replace(/\s*\n\s*/g, ' ').trim();
}

// ---------- entries from the service ----------

export function entryFromRemote(kind, row) {
  if (kind === 'posts') {
    return {
      ...norm(kind, row),
      body: String(row.body ?? '').replace(/\r\n/g, '\n').trim(),
      notes: (row.notes ?? []).map((n) => ({ id: n.id, text: clean(n.text) })),
    };
  }
  if (kind === 'books') {
    const note = Array.isArray(row.note) ? row.note.join('\n\n') : String(row.note ?? '');
    return { ...norm(kind, row), body: note.trim() };
  }
  return { ...norm(kind, row), body: String(row.text ?? '').trim() };
}

// ---------- files from entries ----------

// the file a kind's entry is kept in, by its address
export function fileName(kind, s) {
  return `${kind === 'notes' ? s.id : s.slug}.md`;
}

export function entryAddress(kind, s) {
  return kind === 'notes' ? s.id : s.slug;
}

export function renderFile(kind, s, { comment } = {}) {
  const lines = ['---'];
  if (comment) lines.push(`# ${comment}`);
  for (const k of FIELDS[kind]) lines.push(`${k}: ${fmtValue(s[k])}`);
  lines.push('---');
  let body = s.body ?? '';
  if (kind === 'posts' && s.notes?.length) {
    body = `${body}\n\n${s.notes.map((n) => `[^${n.id}]: ${clean(n.text)}`).join('\n')}`;
  }
  return `${lines.join('\n')}\n${body.trim()}\n`;
}

// ---------- the service's requests ----------

// the body a PUT sends, from an entry (publishing is a separate call, so `published` is not in it)
export function requestBody(kind, s) {
  if (kind === 'posts') {
    return {
      slug: s.slug, title: s.title, summary: s.summary, stage: s.stage, date: s.date, body: s.body,
      notes: s.notes ?? [], figures: s.figures ?? [], example: s.example,
    };
  }
  if (kind === 'books') {
    return {
      slug: s.slug, title: s.title, author: s.author, year: s.year, note: s.body, quote: s.quote,
      quote_lang: s.quote_lang, quote_en: s.quote_en, caption: s.caption, picture: s.picture, adjust: s.adjust,
      position: s.position, example: s.example,
    };
  }
  return { id: s.id, date: s.date, text: s.body };
}

// ---------- comparing and deciding ----------

export function stable(v) {
  if (Array.isArray(v)) return v.map(stable);
  if (v && typeof v === 'object') {
    return Object.fromEntries(Object.keys(v).sort().map((k) => [k, stable(v[k])]));
  }
  return v;
}

export const same = (a, b) => JSON.stringify(stable(a)) === JSON.stringify(stable(b));

// the fields that differ between two entries, for the report
export function differing(a, b) {
  if (!a || !b) return [];
  const keys = new Set([...Object.keys(a), ...Object.keys(b)]);
  return [...keys].filter((k) => !same(a[k], b[k]));
}

// What to do with one entry. `local` is the file's entry (or null), `remote` the service's (or null), `base` the
// entry both sides last agreed on (or null: never synced). The rule: a change on one side alone goes to the other;
// a change on both sides, to different things, is a conflict, and neither side is written.
export function decide({ local, base, remote, deleteRemote = false }) {
  if (!base) {
    if (local && !remote) return 'create';
    if (!local && remote) return 'pull';
    if (local && remote) return same(local, remote) ? 'adopt' : 'conflict';
    return 'none';
  }
  if (!remote) {
    if (!local) return 'forget';
    return same(local, base) ? 'site-deleted' : 'conflict';
  }
  if (!local) {
    const remoteMoved = !same(remote, base);
    if (deleteRemote && !remoteMoved) return 'delete-remote';
    return 'restore';
  }
  const lc = !same(local, base);
  const rc = !same(remote, base);
  if (lc && rc) return same(local, remote) ? 'adopt' : 'conflict';
  if (lc) return 'push';
  if (rc) return 'pull';
  return 'none';
}
