#!/usr/bin/env node
// vault-sync: keeps the Markdown files of three vault folders and the content service in step, both ways.
//
//   node tools/vault-sync/sync.mjs [sync] [--dry-run] [--only pull|push] [--kind posts,books,notes]
//                                 [--delete-remote] [--public] [--vault DIR] [--api URL]
//   node tools/vault-sync/sync.mjs resolve <kind>/<address> local|site
//
// Nothing is deleted on the site unless --delete-remote is given, and a file that disappears is restored on the next
// sync (or moved to _trash/ when the site removed the entry). When both sides changed, neither is written: the site's
// version goes to _conflicts/ and the entry waits for `resolve`. Drafts stay drafts until `published: true` is set.
// --public reads only what the site publishes, with no token: it can pull, and it changes nothing on the site.

import { readFile, writeFile, readdir, mkdir, rename, stat, access } from 'node:fs/promises';
import { homedir } from 'node:os';
import path from 'node:path';
import process from 'node:process';
import { pathToFileURL } from 'node:url';
import {
  KINDS, decide, differing, entryAddress, entryFromFile, entryFromRemote, fileName, renderFile, requestBody, same,
} from './format.mjs';

const SINGULAR = { posts: 'post', books: 'book', notes: 'note' };

export function parseArgs(argv) {
  const out = { cmd: 'sync', kinds: Object.keys(KINDS), dryRun: false, only: null, deleteRemote: false, public: false };
  const rest = [];
  for (let i = 0; i < argv.length; i++) {
    const a = argv[i];
    const val = () => argv[++i];
    if (a === '--dry-run') out.dryRun = true;
    else if (a === '--delete-remote') out.deleteRemote = true;
    else if (a === '--public') out.public = true;
    else if (a === '--only') out.only = val();
    else if (a === '--kind') out.kinds = val().split(',').map((k) => k.trim());
    else if (a === '--vault') out.vault = val();
    else if (a === '--api') out.api = val();
    else if (a === '--token-file') out.tokenFile = val();
    else if (a === '--state-file') out.stateFile = val();
    else if (a === '-h' || a === '--help') out.cmd = 'help';
    else rest.push(a);
  }
  if (rest[0] === 'sync' || rest[0] === 'resolve') out.cmd = rest.shift();
  out.rest = rest;
  if (out.only && !['pull', 'push'].includes(out.only)) throw new Error('--only is pull or push');
  for (const k of out.kinds) if (!KINDS[k]) throw new Error(`unknown kind ${k}: posts, books or notes`);
  return out;
}

const HELP = `vault-sync: the vault's posts, books and notes, both ways.
  sync      (default) plan and apply; --dry-run only plans; --only pull|push; --kind posts,books,notes
  resolve   kind/address local|site, after a conflict
  --delete-remote   allow deleting on the site an entry whose file was deleted here (otherwise it is restored)
  --public          no token: read the published entries only, pull only
  --vault, --api, --token-file, --state-file   paths (see README.md)`;

const home = homedir();
const expand = (p) => (p && p.startsWith('~/') ? path.join(home, p.slice(2)) : p);

export async function configure(args) {
  const env = process.env;
  return {
    ...args,
    vault: expand(args.vault ?? env.APHESIS_VAULT ?? path.join(home, 'Obsidian', 'xx')),
    api: (args.api ?? env.APHESIS_API ?? 'https://content-api.aphes.ist').replace(/\/+$/, ''),
    tokenFile: expand(args.tokenFile ?? env.APHESIS_VAULT_TOKEN_FILE ?? path.join(home, '.config', 'aphesis-vault', 'token')),
    stateFile: expand(args.stateFile ?? env.APHESIS_VAULT_STATE ?? path.join(home, '.local', 'state', 'aphesis-vault', 'state.json')),
  };
}

async function readToken(file) {
  const st = await stat(file).catch(() => {
    throw new Error(`no token file at ${file}: see tools/vault-sync/README.md (or use --public)`);
  });
  // Windows has no mode bits (Node reports 666): there the file's ACL keeps it private (see README.md)
  if (process.platform !== 'win32' && st.mode & 0o077) throw new Error(`${file} must be mode 600 (chmod 600 ${file})`);
  const t = (await readFile(file, 'utf8')).trim();
  if (!t) throw new Error(`${file} is empty`);
  return t;
}

// a client for the service: only the paths it is asked for, the token never printed
function client(cfg, token) {
  return async function call(method, p, body) {
    const headers = { Accept: 'application/json' };
    if (token) headers.Authorization = `Bearer ${token}`;
    if (body !== undefined) headers['Content-Type'] = 'application/json';
    const r = await fetch(cfg.api + p, {
      method, headers, body: body === undefined ? undefined : JSON.stringify(body),
      signal: AbortSignal.timeout(20000), redirect: 'error',
    });
    const data = await r.json().catch(() => ({}));
    if (!r.ok && r.status !== 201) {
      throw new Error(`${method} ${p.split('?')[0]} -> ${r.status}: ${data.error ?? 'no answer'}`);
    }
    return { status: r.status, data };
  };
}

async function fetchRemote(cfg, call, kind) {
  const { api } = KINDS[kind];
  const { data } = await call('GET', cfg.public ? `/v1/${api}` : `/v1/admin/${api}`);
  if (!Array.isArray(data[kind])) throw new Error(`the service's ${kind} list has no ${kind} array`);
  const map = new Map();
  for (const row of data[kind]) {
    const s = entryFromRemote(kind, cfg.public ? { ...row, published: true } : row);
    map.set(entryAddress(kind, s), s);
  }
  return map;
}

async function scanLocal(cfg, kind) {
  const dir = path.join(cfg.vault, KINDS[kind].dir);
  await access(dir).catch(() => {
    throw new Error(`the folder ${dir} is missing: nothing is synced until it exists`);
  });
  const entries = new Map();
  const errors = [];
  for (const name of await readdir(dir)) {
    if (!name.endsWith('.md') || name.startsWith('_') || name.startsWith('.')) continue;
    const file = path.join(dir, name);
    try {
      const s = entryFromFile(kind, await readFile(file, 'utf8'));
      const addr = entryAddress(kind, s);
      if (!addr) throw new Error('no address in the front matter');
      if (fileName(kind, s) !== name) throw new Error(`the file is named ${name} but its address is ${addr}`);
      entries.set(addr, { entry: s, file });
    } catch (e) {
      errors.push({ file, message: e.message });
    }
  }
  return { dir, entries, errors };
}

async function loadState(cfg) {
  try {
    const st = JSON.parse(await readFile(cfg.stateFile, 'utf8'));
    return { entries: {}, ...st };
  } catch (e) {
    if (e.code === 'ENOENT') return { version: 1, api: cfg.api, entries: {} };
    throw e;
  }
}

async function saveState(cfg, state) {
  await mkdir(path.dirname(cfg.stateFile), { recursive: true });
  const tmp = `${cfg.stateFile}.tmp`;
  await writeFile(tmp, JSON.stringify(state, null, 2) + '\n', { mode: 0o600 });
  await rename(tmp, cfg.stateFile);
}

const stamp = () => new Date().toISOString().slice(0, 16).replace(/[:T]/g, '-');

// the entry as the service answers a write: its new state, which both sides then agree on
async function writeRemote(call, kind, addr, s) {
  const { api } = KINDS[kind];
  const put = await call('PUT', `/v1/admin/${api}/${encodeURIComponent(addr)}`, requestBody(kind, s));
  let row = put.data[SINGULAR[kind]];
  if (!row) throw new Error(`the service's answer to the write has no ${SINGULAR[kind]}`);
  let remote = entryFromRemote(kind, row);
  if (remote.published !== s.published) {
    const verb = s.published ? 'publish' : 'unpublish';
    const r = await call('POST', `/v1/admin/${api}/${encodeURIComponent(addr)}/${verb}`);
    remote = entryFromRemote(kind, r.data[SINGULAR[kind]]);
  }
  return remote;
}

function describe(action, kind, addr, local, base, remote) {
  const fields = action === 'push' ? differing(local, base) : action === 'pull' || action === 'restore' ? differing(remote, base ?? local) : [];
  return `${action.padEnd(13)} ${kind}/${addr}${fields.length ? `  (${fields.join(', ')})` : ''}`;
}

export async function run(argv, out = console) {
  const args = parseArgs(argv);
  if (args.cmd === 'help') return out.log(HELP);
  const cfg = await configure(args);
  const token = cfg.public ? null : await readToken(cfg.tokenFile);
  const call = client(cfg, token);
  const state = await loadState(cfg);
  const problems = [];

  if (args.cmd === 'resolve') {
    const [kind, addr] = (cfg.rest[0] ?? '').split('/');
    const side = cfg.rest[1];
    if (!KINDS[kind] || !addr || !['local', 'site'].includes(side)) throw new Error('resolve <kind>/<address> local|site');
    const remote = (await fetchRemote(cfg, call, kind)).get(addr);
    if (!remote) throw new Error(`${kind}/${addr} is not on the site`);
    const key = `${kind}/${addr}`;
    const dir = path.join(cfg.vault, KINDS[kind].dir);
    if (side === 'site') {
      await writeFile(path.join(dir, fileName(kind, remote)), renderFile(kind, remote));
      state.entries[key] = { base: remote };
    } else {
      state.entries[key] = { base: remote }; // the next sync sees the local change alone and pushes it
    }
    await saveState(cfg, state);
    return out.log(`${key}: ${side} kept; ${side === 'local' ? 'the next sync pushes the file' : 'the file now holds the site’s version'}`);
  }

  const plan = [];
  for (const kind of args.kinds) {
    const local = await scanLocal(cfg, kind);
    problems.push(...local.errors.map((e) => `${path.relative(cfg.vault, e.file)}: ${e.message} (left alone)`));
    const remote = await fetchRemote(cfg, call, kind);
    const addrs = new Set([...local.entries.keys(), ...remote.keys()]);
    for (const k of Object.keys(state.entries)) if (k.startsWith(`${kind}/`)) addrs.add(k.slice(kind.length + 1));
    // a file that does not read is left alone: its address is its file name, and it is never restored over
    const unreadable = new Set(local.errors.map((e) => path.basename(e.file, '.md')));
    for (const addr of [...addrs].sort()) {
      const key = `${kind}/${addr}`;
      if (unreadable.has(addr)) continue;
      const l = local.entries.get(addr);
      const base = state.entries[key]?.base ?? null;
      const r = remote.get(addr) ?? null;
      let action = decide({ local: l?.entry ?? null, base, remote: r, deleteRemote: args.deleteRemote });
      if (cfg.public && ['create', 'push', 'site-deleted', 'delete-remote', 'conflict'].includes(action)) {
        action = action === 'conflict' ? 'conflict' : 'skip';
      }
      plan.push({ kind, addr, key, action, local: l, base, remote: r });
    }
  }

  const categoryOk = (a) => {
    if (args.only === 'pull') return ['pull', 'restore', 'conflict', 'adopt', 'forget', 'none', 'skip', 'site-deleted'].includes(a);
    if (args.only === 'push') return ['create', 'push', 'delete-remote', 'adopt', 'forget', 'none', 'skip', 'conflict'].includes(a);
    return true;
  };
  for (const p of plan) {
    const line = describe(p.action, p.kind, p.addr, p.local?.entry, p.base, p.remote);
    out.log(line);
  }
  const counts = plan.reduce((c, p) => ((c[p.action] = (c[p.action] ?? 0) + 1), c), {});
  out.log(`\n${args.dryRun ? 'dry run: ' : ''}${Object.entries(counts).map(([k, v]) => `${v} ${k}`).join(', ') || 'nothing to do'}`);
  for (const p of problems) out.log(`! ${p}`);
  if (args.dryRun) return { plan, problems };

  for (const p of plan) {
    if (!categoryOk(p.action) || p.action === 'none' || p.action === 'skip') continue;
    const { kind, addr, key, local: l, remote: r } = p;
    const dir = path.join(cfg.vault, KINDS[kind].dir);
    const file = l?.file ?? path.join(dir, fileName(kind, r ?? { slug: addr, id: addr }));
    switch (p.action) {
      case 'create':
      case 'push': {
        const remote = await writeRemote(call, kind, addr, l.entry);
        state.entries[key] = { base: remote };
        if (!same(renderFile(kind, remote), await readFile(file, 'utf8').catch(() => ''))) {
          await writeFile(file, renderFile(kind, remote));
        }
        break;
      }
      case 'pull':
      case 'restore':
        await writeFile(file, renderFile(kind, r));
        state.entries[key] = { base: r };
        break;
      case 'adopt':
        state.entries[key] = { base: r };
        break;
      case 'conflict': {
        const conflicts = path.join(dir, '_conflicts');
        await mkdir(conflicts, { recursive: true });
        await writeFile(path.join(conflicts, `${addr}.site.md`), renderFile(kind, r));
        problems.push(`conflict ${key}: both sides changed. The site's version is in _conflicts/${addr}.site.md; run resolve ${key} local|site`);
        break;
      }
      case 'site-deleted': {
        const trash = path.join(dir, '_trash');
        await mkdir(trash, { recursive: true });
        await rename(file, path.join(trash, `${stamp()}-${path.basename(file)}`));
        delete state.entries[key];
        break;
      }
      case 'forget':
        delete state.entries[key];
        break;
      case 'delete-remote':
        await call('DELETE', `/v1/admin/${KINDS[kind].api}/${encodeURIComponent(addr)}`);
        delete state.entries[key];
        break;
      default:
        throw new Error(`no action ${p.action}`);
    }
    await saveState(cfg, state);
  }
  await saveState(cfg, state);
  for (const p of problems) out.log(`! ${p}`);
  return { plan, problems };
}

// run as a script (not when imported by the tests)
if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  run(process.argv.slice(2)).catch((e) => {
    console.error(`vault-sync: ${e.message}`);
    process.exitCode = 1;
  });
}
