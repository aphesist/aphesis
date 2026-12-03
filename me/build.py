#!/usr/bin/env python3
"""Build me.aphes.ist: the garden, one self-contained page.

  python3 me/build.py                          # writes dist/ (index.html, seed.svg, public/*, _worker.js, _routes.json),
                                               # with sample notes and songs
  python3 me/build.py --out DIR                # somewhere else
  python3 me/build.py --fragment FILE          # also the page without doctype/html/head/body, for a preview host
  python3 me/build.py --content-api URL        # the content service (or APHESIS_CONTENT_API): read here, at build, and
                                               # again by the page as it opens; the desk writes to it
  python3 me/build.py --ref design-system      # the design system from another ref
  python3 me/build.py --require-filled         # stop if a [[placeholder]] is left in the content (the deploy does this)

The page is garden/garden.html with everything put in: the page's words (content/me.json, then what the content
service has set: the texts, each work's line and status, the awards), the notes, the songs and the photos the content
service has, the prints the page was built with (garden/imagines, shown while the service has no photos), the desk
(garden/desk.js), the favicon (garden/seed.svg, a dandelion seed drawn with the garden's pen) and the two faces (read
with `git show` from the design system; nothing of it is copied into this branch). Without a content service the notes and the songs are samples, the desk has nothing to open, and the
page makes no request at all. Without script, a plain page of the same words is there instead.

Beside it, dist/_worker.js (garden/worker.js, Pages' advanced mode, on `/` only): it writes the link preview the desk
set (garden.preview.title, garden.preview.description) into the page as it is served, so a shared link shows it without
a rebuild.
"""
import argparse
import base64
import html
import json
import os
import re
import subprocess
import sys
import urllib.error
import urllib.request

HERE = os.path.dirname(os.path.abspath(__file__))
REPO = os.path.dirname(HERE)
GARDEN = os.path.join(HERE, 'garden')
PLACEHOLDER = re.compile(r'\[\[([^\]]+)\]\]')
MUSIC = 'https://music.aphes.ist/'

# a preview's notes and songs (no content service): the real ones are written and chosen in the desk
SAMPLE_NOTES = [
    {'id': '2026-12-03', 'date': '2026-12-03', 'text': 'a sample note, a line or two long, the way a postcard is.'},
    {'id': '2026-11-27', 'date': '2026-11-27', 'text': "another sample: what i'm reading, a photo, something that went well.\n\n"
                                                       'it can run to a second paragraph when there is more to say.'},
    {'id': '2026-11-12', 'date': '2026-11-12', 'text': 'and an older one, carried a little further on the wind.'},
    {'id': '2026-10-30', 'date': '2026-10-30', 'text': 'older still: the older a note, the further its seed has gone.'},
    {'id': '2026-10-08', 'date': '2026-10-08', 'text': 'the first one.'},
]
SAMPLE_SONGS = [
    {'title': 'sample i', 'by': 'chosen in the desk', 'notes': [220, 277.2, 329.6, 415.3]},
    {'title': 'sample ii', 'by': 'chosen in the desk', 'notes': [196, 246.9, 293.7, 370]},
    {'title': 'sample iii', 'by': 'chosen in the desk', 'notes': [174.6, 220, 261.6, 329.6]},
    {'title': 'sample iv', 'by': 'chosen in the desk', 'notes': [246.9, 311.1, 370, 466.2]},
    {'title': 'sample v', 'by': 'chosen in the desk', 'notes': [164.8, 207.7, 246.9, 311.1]},
]


# ---------- the design system, read from git ----------
def git(*args, binary=False):
    out = subprocess.run(['git', '-C', REPO] + list(args), capture_output=True, check=True).stdout
    return out if binary else out.decode('utf-8')


def resolve(ref):
    for r in ([ref] if ref else ['origin/design-system', 'design-system']):
        try:
            return git('rev-parse', '--verify', '--quiet', r + '^{commit}').strip(), r
        except subprocess.CalledProcessError:
            continue
    sys.exit(f'build: no design-system ref ({ref or "origin/design-system, design-system"}); '
             'fetch it: git fetch origin design-system:refs/remotes/origin/design-system')


def b64(data):
    return base64.b64encode(data).decode('ascii')


def esc(t):
    return html.escape(str(t), quote=False)


def attr(t):
    return html.escape(str(t), quote=True)


def jsjson(o):
    return json.dumps(o, ensure_ascii=False, separators=(',', ':')).replace('</', '<\\/')


# ---------- the content service, read at build ----------
def fetch(api, path):
    """one public GET, or None (the page reads the service again as it opens, so a build never waits long)"""
    try:
        req = urllib.request.Request(api + path, headers={'Accept': 'application/json', 'User-Agent': 'me.aphes.ist build'})
        with urllib.request.urlopen(req, timeout=15) as r:
            return json.loads(r.read().decode('utf-8'))
    except (urllib.error.URLError, OSError, ValueError) as e:
        print(f'build: {path} did not answer ({e}); the page reads it again as it opens', file=sys.stderr)
        return None


def merge_texts(c, texts):
    """the texts the owner set, onto content/me.json: the me page's, and the garden's own words as `words` (the same
    keys the page applies as it opens)"""
    simple = {'me.name': ('name',), 'me.meta': ('meta',), 'me.lede': ('lede',), 'me.bio': ('bio',),
              'me.looking': ('looking', 'text'), 'me.contact': ('contact', 'lede'), 'me.email': ('contact', 'email'),
              'me.github': ('contact', 'github'), 'me.languages': ('tools', 'languages', 'text')}
    for k, v in (texts or {}).items():
        if not isinstance(v, str) or not v:
            continue
        if k in simple:
            *path, last = simple[k]
            o = c
            for p in path:
                o = o[p]
            o[last] = v
        elif m := re.fullmatch(r'me\.education\.(\d+)', k):
            i = int(m.group(1)) - 1
            title, _, note = v.partition(' · ')
            items = c['education']['items']
            if 0 <= i < len(items):
                items[i] = {'title': title, 'note': note}
        elif m := re.fullmatch(r'me\.tools\.(\w+)', k):
            for r in c['tools']['rows']:
                if r.get('key') == m.group(1):
                    r['text'] = v
        elif k == 'garden.preview.title':
            c['title'] = v                                          # the link preview, as the build bakes it in
        elif k == 'garden.preview.description':
            c['og_description'] = v
        elif k.startswith('garden.'):
            # the garden's own words (its dandelions' names, its rooms' lines, its ways back), as DATA.words
            c.setdefault('words', {})[k[len('garden.'):]] = v


def read_service(api, c):
    """what the content service has, onto the page's words; and its notes, songs and photos"""
    t = fetch(api, '/v1/texts')
    if t:
        merge_texts(c, t.get('texts'))
    # the page's own, while a page has no sections: each work's line and status from aphes.ist's works
    w = fetch(api, '/v1/works')
    if w and isinstance(w.get('works'), list):
        for x in w['works']:
            it = next((y for y in c['works']['items'] if y.get('id') == x.get('id')), None)
            if not it:
                continue
            if isinstance(x.get('line'), str) and x['line']:
                it['line'] = x['line']
            if isinstance(x.get('status'), str):
                it['tag'] = x['status']
    a = fetch(api, '/v1/awards')
    if a and isinstance(a.get('awards'), list) and a['awards']:
        c['awards']['items'] = [{'title': x['title'], 'note': x.get('note', ''), 'line': x.get('line', '')} for x in a['awards']]
    n = fetch(api, '/v1/notes')
    s = fetch(api, '/v1/songs')
    p = fetch(api, '/v1/photos')
    notes = [{'id': x['id'], 'date': x['date'], 'text': x['text']} for x in (n or {}).get('notes', [])]
    songs = [{'id': x['id'], 'title': x['title'], 'artist': x.get('artist', ''), 'src': x['src']} for x in (s or {}).get('songs', [])]
    photos = [{'id': x['id'], 'src': x['picture']['url'], 'alt': x.get('alt', '')} for x in (p or {}).get('photos', [])]
    sc = fetch(api, '/v1/sections')
    sections = [x for x in (sc or {}).get('sections', []) if isinstance(x, dict) and isinstance(x.get('body'), dict)]
    return notes, songs, photos, sections


# ---------- the plain page: the same words, for a reader without script ----------
def address(u):
    """a link's address as the page takes it: https://, mailto:, an email, or a bare domain"""
    if re.match(r'^(https?://|mailto:)\S+$', u, re.I):
        return u
    if re.match(r'^[^@\s/]+@[^@\s/]+\.[a-z]{2,}$', u, re.I):
        return 'mailto:' + u
    if re.match(r'^([a-z0-9-]+\.)+[a-z]{2,}(/\S*)?$', u, re.I):
        return 'https://' + u
    return None


def rich(t):
    """words with their links: [the words](the address), and an https:// address left bare"""
    def one(m):
        a = address(html.unescape(m.group(2))) if m.group(1) else html.unescape(m.group(0))
        if not a:
            return m.group(0)
        return f'<a href="{attr(a)}">{m.group(1) or m.group(0).split("://", 1)[1]}</a>'
    return re.sub(r'\[([^\]\n]+)\][({]\s*([^\s)}]+)\s*[)}]|\bhttps?://[^\s<]*[^\s<.,;:!?)\]]', one, esc(t)).replace('\n', '<br>')


def plain(c, sections):
    def li(*xs):
        return '<li>' + ''.join(xs) + '</li>'

    def link(href, text):
        return f'<a href="{attr(href)}">{esc(text)}</a>'

    def section(x):
        b, out = x['body'], [f'<h3>{esc(x["heading"])}</h3>'] if x.get('heading') else []
        if x['kind'] == 'words':
            out += [f'<p>{rich(t.strip())}</p>' for t in re.split(r'\n\s*\n', b.get('text', '')) if t.strip()]
        elif x['kind'] == 'list':
            out.append('<ul>' + ''.join(li(link(it['href'], it['title']) if it.get('href') else esc(it['title']),
                                           f' · {esc(it["note"])}' if it.get('note') else '',
                                           f'<br>{rich(it["line"])}' if it.get('line') else '') for it in b.get('items', [])) + '</ul>')
        elif x['kind'] == 'rows':
            out.append('<ul>' + ''.join(li(esc(r['label']), ': ', rich(r.get('text', ''))) for r in b.get('rows', [])) + '</ul>')
        return ''.join(out)

    def own(page):
        return [x for x in sections if x.get('page') == page]

    out = [f'<div id="plain"><h1>{esc(c["name"])}</h1>']
    if own('nomen'):
        out += [section(x) for x in own('nomen')]
    else:
        out += [f'<p class="meta">{esc(c["meta"])}</p>', f'<p>{esc(c["lede"])}</p>', f'<p>{esc(c["bio"])}</p>']
        out.append(f'<h2>{esc(c["awards"]["heading"])}</h2><ul>')
        for a in c['awards']['items']:
            out.append(li(esc(a['title']), f' · {esc(a["note"])}' if a.get('note') else '', f'<br>{esc(a.get("line", ""))}'))
        out.append(f'</ul><h2>{esc(c["education"]["heading"])}</h2><ul>')
        for e in c['education']['items']:
            out.append(li(esc(e['title']), f' · {esc(e["note"])}' if e.get('note') else ''))
        out.append('</ul>')
    words = c.get('words', {})
    out.append(f'<h2>{esc(words.get("work") or c["works"]["heading"])}</h2>')
    if own('opera'):
        out += [section(x) for x in own('opera')]
    else:
        out.append('<ul>')
        for w in c['works']['items']:
            out.append(li(link(w['href'], w['name']) if w.get('href') else esc(w['name']), f' · {esc(w["tag"])}' if w.get('tag') else '', f'<br>{esc(w.get("line", ""))}'))
        out.append('</ul>')
    out.append(f'<h2>{esc(words.get("reach") or "work with me")}</h2>')
    if own('scribe'):
        out += [section(x) for x in own('scribe')]
    else:
        out.append(f'<p>{esc(c["looking"]["text"])}</p><p>{esc(c["contact"]["lede"])}</p><ul>')
        out.append(li(link('mailto:' + c['contact']['email'], c['contact']['email'])))
        out.append(li(link(c['contact']['github'], c['contact']['github'].replace('https://', ''))))
        out.append('</ul>')
    out.append('</div>')
    return ''.join(out)


# ---------- the whole page ----------
def build(args):
    sha, ref = resolve(args.ref)

    def ds(path):
        return git('show', f'{sha}:system/{path}', binary=True)

    raw = open(os.path.join(HERE, 'content', 'me.json'), encoding='utf-8').read()
    left = sorted(set(PLACEHOLDER.findall(raw)))
    if left:
        print('placeholders still in me/content/me.json: ' + ', '.join(f'[[{p}]]' for p in left), file=sys.stderr)
        if args.require_filled:
            sys.exit('build: fill them before deploying (or build without --require-filled to preview)')
    c = json.loads(raw)

    api = (args.content_api or '').rstrip('/')
    if api and not re.match(r'^https?://[^\s"\'<>]+$', api):
        sys.exit('--content-api is an http(s) URL')
    if api:
        notes, songs, photos, sections = read_service(api, c)
    else:
        notes, songs, photos, sections = SAMPLE_NOTES, SAMPLE_SONGS, [], []

    with open(os.path.join(GARDEN, 'imagines', 'imagines.json'), encoding='utf-8') as f:
        prints = json.load(f)
    for n, p in enumerate(prints, 1):
        p['id'] = f'print-{n}'                                      # a photo section names a print by this
        with open(os.path.join(GARDEN, 'imagines', p.pop('file')), 'rb') as f:
            p['src'] = 'data:image/jpeg;base64,' + b64(f.read())

    config = {'api': api, 'music': MUSIC, 'samples': not api, 'notes': notes, 'songs': songs, 'photos': photos, 'prints': prints, 'sections': sections}
    with open(os.path.join(GARDEN, 'seed.svg'), 'rb') as f:
        seed_svg = f.read()
    page = open(os.path.join(GARDEN, 'garden.html'), encoding='utf-8').read()
    desk = open(os.path.join(GARDEN, 'desk.js'), encoding='utf-8').read()
    for key, value in (('/*__SCRIPT__*/', b64(ds('fonts/AphesisScript-VF.woff2'))),
                       ('/*__ELITE__*/', b64(ds('lab-kit/v1/fonts/SpecialElite-latin.woff2'))),
                       ('/*__DATA__*/', jsjson(c)),
                       ('/*__CONFIG__*/', jsjson(config)),
                       ('/*__DESK__*/', desk),
                       ('<!--__PLAIN__-->', plain(c, sections)),
                       ('__FAVICON__', 'data:image/svg+xml;base64,' + b64(seed_svg)),
                       ('__DESCRIPTION__', attr(c['description'])),
                       ('__OGDESC__', attr(c['og_description'])),
                       ('__TITLE__', esc(c['title']))):
        n = page.count(key)
        if n != (2 if key == '__TITLE__' else 1):
            sys.exit(f'build: {key} appears {n} times in garden/garden.html')
        page = page.replace(key, value)
    return page, seed_svg, f'{ref} {sha[:7]}', len(notes), len(songs), len(photos)


def headers_for(path, text):
    """the headers public/_headers gives one path: its `/*` block, then its own"""
    out, rules = {}, []
    for line in text.splitlines():
        if not line.strip() or line.lstrip().startswith('#'):
            continue
        if not line[0].isspace():
            rules.append((line.strip(), {}))
        elif rules and ':' in line:
            k, v = line.strip().split(':', 1)
            rules[-1][1][k.strip()] = v.strip()
    for pattern, hs in rules:
        if pattern == '/*' or pattern == path:
            out.update(hs)
    return out


def worker(api):
    """dist/_worker.js: the link preview written live over `/` (garden/worker.js), with the content service's address
    and the headers public/_headers gives `/`"""
    js = open(os.path.join(GARDEN, 'worker.js'), encoding='utf-8').read()
    hs = headers_for('/', open(os.path.join(HERE, 'public', '_headers'), encoding='utf-8').read())
    for key, value in (('/*__CONTENTAPI__*/', json.dumps(api)), ('/*__HEADERS__*/', json.dumps(hs, indent=2))):
        if js.count(key) != 1:
            sys.exit(f'build: {key} appears {js.count(key)} times in garden/worker.js')
        js = js.replace(key, value)
    return js


def fragment(page):
    """the page without doctype, html, head and body: a preview host adds its own"""
    page = re.sub(r'<!doctype html>\s*<html[^>]*>\s*<head>\s*', '', page, count=1, flags=re.I)
    page = re.sub(r'<meta charset="utf-8">\s*<meta name="viewport"[^>]*>\s*', '', page, count=1)
    page = page.replace('</head>\n<body>\n', '', 1)
    return re.sub(r'</body>\s*</html>\s*$', '', page)


def main():
    ap = argparse.ArgumentParser(description=__doc__.splitlines()[0])
    ap.add_argument('--out', default='dist')
    ap.add_argument('--fragment', metavar='FILE', help='also write the page without doctype/html/head/body tags')
    ap.add_argument('--content-api', default=os.environ.get('APHESIS_CONTENT_API', ''),
                    help='the content service (default: $APHESIS_CONTENT_API; none = samples and no network at all)')
    ap.add_argument('--ref', help='where the design system comes from (default: origin/design-system, else design-system)')
    ap.add_argument('--require-filled', action='store_true', help='fail while a [[placeholder]] is left in the content')
    a = ap.parse_args()

    page, seed_svg, src, nn, ns, npx = build(a)
    out = os.path.abspath(a.out)
    os.makedirs(out, exist_ok=True)
    with open(os.path.join(out, 'index.html'), 'w', encoding='utf-8') as f:
        f.write(page)
    with open(os.path.join(out, 'seed.svg'), 'wb') as f:
        f.write(seed_svg)
    pub = os.path.join(HERE, 'public')
    for n in os.listdir(pub):
        with open(os.path.join(pub, n), 'rb') as s, open(os.path.join(out, n), 'wb') as d:
            d.write(s.read())
    # the worker runs on `/` only; every other path is a static file
    with open(os.path.join(out, '_worker.js'), 'w', encoding='utf-8') as f:
        f.write(worker((a.content_api or '').rstrip('/')))
    with open(os.path.join(out, '_routes.json'), 'w', encoding='utf-8') as f:
        json.dump({'version': 1, 'include': ['/'], 'exclude': []}, f)
    if a.fragment:
        os.makedirs(os.path.dirname(os.path.abspath(a.fragment)), exist_ok=True)
        with open(a.fragment, 'w', encoding='utf-8') as f:
            f.write(fragment(page))
    size = os.path.getsize(os.path.join(out, 'index.html'))
    print(f'{out}: index.html {size // 1024} KB from {src}' + (f', fragment {a.fragment}' if a.fragment else '') +
          (f', content api {a.content_api}: {nn} notes, {ns} songs, {npx} photos' if a.content_api else ', samples, no content api'))


if __name__ == '__main__':
    main()
