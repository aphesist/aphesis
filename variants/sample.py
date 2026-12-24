"""Example content for looking at the variants (build.py --sample): the owner's own earlier examples, read from git, and
a few lines and threads written for this. It lives only in the preview page: a small script answers the content
service's addresses in the page itself, and fills the wall's and the forum's preview stores, which are kept in the
browser. Nothing is sent anywhere, and the real page (built without --sample) has none of it."""
import base64, json, os, re, struct

BOOKS, POSTS = 'dda459f', '5254b6a'   # where the sections still carried their examples


def front(text):
    m = re.match(r'^---\n(.*?)\n---\n(.*)$', text, re.S)
    meta = {}
    for line in m.group(1).split('\n'):
        k, v = line.split(':', 1); meta[k.strip()] = v.strip()
    return meta, m.group(2).strip()


def picture(git, name):
    data = git('show', f'origin/design-system:system/assets/Simulacra/{name}', binary=True)
    return 'data:image/' + ('png' if name.endswith('.png') else 'jpeg') + ';base64,' + base64.b64encode(data).decode('ascii')


def size(uri):
    """how wide and how high a picture is, from its first bytes: the forum's service says it with every picture"""
    d = base64.b64decode(uri.split(',', 1)[1])
    if d[:4] == b'\x89PNG':
        return struct.unpack('>II', d[16:24])
    i = 2
    while not 0xc0 <= d[i + 1] <= 0xcf or d[i + 1] in (0xc4, 0xc8, 0xcc):
        i += 2 + struct.unpack('>H', d[i + 2:i + 4])[0]
    h, w = struct.unpack('>HH', d[i + 5:i + 9])
    return w, h


def books(git):
    out = []
    for f in git('ls-tree', '--name-only', BOOKS, 'book/content/').split():
        if not f.endswith('.md'):
            continue
        m, body = front(git('show', f'{BOOKS}:{f}'))
        e = dict(slug=re.sub(r'^\d+-|\.md$', '', os.path.basename(f)), title=m['title'], author=m['author'], year=m['year'],
                 picture=dict(url=m['map']), caption=m['caption'], note=body)
        for k in ('quote', 'quote_lang', 'quote_en'):
            e[k] = m[k]
        adjust = {}
        if 'crop' in m:
            adjust['crop'] = [int(x) for x in m['crop'].split()]
        for k in ('blur', 'brightness', 'contrast'):
            if k in m:
                adjust[k] = float(m[k])
        if adjust:
            e['adjust'] = adjust
        out.append(e)
    return out


def posts(git):
    out = []
    for f in git('ls-tree', '--name-only', POSTS, 'archive/content/').split():
        if not f.endswith('.md'):
            continue
        m, body = front(git('show', f'{POSTS}:{f}'))
        notes = [dict(id=i, text=t) for i, t in re.findall(r'^\[\^([\w-]+)\]:\s*(.+)$', body, re.M)]
        body = re.sub(r'^\[\^([\w-]+)\]:\s*.+$', '', body, flags=re.M).strip()
        figs = sorted(set(re.findall(r'\(simulacrum:([\w-]+)\)', body)))
        out.append(dict(slug=os.path.basename(f)[:-3], title=m['title'], summary=m['summary'], stage=m['stage'], date=m['date'], body=body,
                        notes=notes, figures=[dict(name=n, url=n + '.png') for n in figs], example=True, updated=0))
    return sorted(out, key=lambda p: p['date'], reverse=True)


WALL = [
    'the light in the stairwell has been left on for me again', 'i keep the voicemail. i never play it.', 'we are all standing on somebody’s ceiling',
    'it rained inside the photograph', 'i learned your handwriting before your voice', 'the last train is empty and very bright', 'nothing here is lost, only quiet',
    'i said it to the machine because it would forget', 'my grandmother salted the doorstep. i still do.', 'someone is practising the same four bars upstairs',
    'the sea was closer than the map said', 'if you read this, open a window', 'today the moon was just a hole', 'i miss a house that was never built',
    'do not answer. just stay on the line.', 'everything i own hums', 'i was happy for the length of a corridor', 'the swallow came back to the wrong year',
    'i would like to be a smaller number', 'what do you call the colour behind your eyes',
]
THREADS = [
    ('what is the oldest sound you remember?', 'hands.png', [
        ('a', 'a fridge. it had a rhythm. i think i learned to count from it.'), ('b', 'rain on a car roof, parked, engine off, nobody talking.'),
        ('c', '>>2\nthe engine off is the important part.'), ('a', 'the click of a television before the picture came. there was a second in which the room was already different.'),
        ('d', 'my mother turning pages in another room.'), ('b', '>>5\nthat is not a sound that is a place')]),
    ('i found a door in the back of the archive that is not on any plan', 'faust.jpg', [
        ('a', 'measured it twice. it is on the inside of an outside wall.'), ('b', 'did it open?'), ('a', '>>3\ninwards.'), ('c', 'do not go back alone. go back, but not alone.')]),
    ('pictures of ceilings', 'creation_panel.jpg', [('a', 'nobody photographs the thing they fall asleep under.'), ('b', 'mine has a stain shaped like a lake. there is a smaller stain on its shore.'), ('c', 'mine is a grid. i have counted it in every direction.')]),
    ('how do you know when a thing you are making is finished', None, [('a', 'when it stops asking.'), ('b', 'when changing it would make a different thing and not a better one'), ('c', 'it is due on friday'), ('d', '>>4\nthe only honest answer here')]),
    ('names for the hour between four and five', 'veiled.jpg', [('a', 'the blue room'), ('b', 'maintenance'), ('c', 'dog’s midnight, where i am from'), ('d', 'the hour the fridge talks (see other thread)')]),
    ('is anyone else keeping a list of things that repeat', None, [('a', 'yes. it repeats.')]),
]


def script(git):
    db = dict(books=books(git), posts=posts(git), wall=WALL, threads=THREADS)
    names = {b['picture']['url'] for b in db['books']} | {f['url'] for p in db['posts'] for f in p['figures']} | {t[1] for t in THREADS if t[1]}
    pics = {n: picture(git, n) for n in sorted(names)}
    sizes = {t[1]: size(pics[t[1]]) for t in THREADS if t[1]}
    return ('/* example content (variants/sample.py): for looking at the variants only */\n(function () {\nconst DB = ' + json.dumps(db, ensure_ascii=False).replace('</', '<\\/') + ', PIC = ' + json.dumps(pics) + ', SIZE = ' + json.dumps(sizes) + ''';
DB.books.forEach((b) => { b.picture.url = PIC[b.picture.url]; }); DB.posts.forEach((p) => p.figures.forEach((f) => { f.url = PIC[f.url]; }));
const real = window.fetch.bind(window), says = (o) => Promise.resolve(new Response(JSON.stringify(o), { status: 200, headers: { 'content-type': 'application/json' } }));
window.fetch = (u, o) => { const s = String(u && u.url !== undefined ? u.url : u); if (/\\/v1\\/books/.test(s)) return says({ books: DB.books }); if (/\\/v1\\/posts/.test(s)) return says({ posts: DB.posts }); if (/\\/v1\\/texts/.test(s)) return says({ texts: { 'archive.lede': 'thought archival.', 'forum.lede': 'talk without names.' }, version: 1 }); return real(u, o); };
try {
  const now = Date.now(), H = 36e5;
  if (!localStorage.getItem('aphesis.wall.mine')) localStorage.setItem('aphesis.wall.mine', JSON.stringify(DB.wall.map((text, i) => ({ id: 'example-' + i, text, mine: i % 9 === 4, owner: i === 6, at: now - (DB.wall.length - i) * 5.3 * H }))));
  if (!localStorage.getItem('aphesis.forum.preview.v1')) {
    const threads = {}; DB.threads.forEach(([first, pic, posts], k) => { const id = 'e' + (k + 1) + '7c1a40b2d', at = now - (k * 31 + 9) * H;
      threads[id] = { id, created: at, posts: [{ n: 1, poster: 'op' + k + 'f3a91c', text: first, created: at, image: pic ? { density: PIC[pic], caption: 'a picture, posted here', w: SIZE[pic][0], h: SIZE[pic][1] } : null }].concat(posts.map(([who, text], i) => ({ n: i + 2, poster: who + k + '9be27d0', text, created: at + (i + 1) * (k + 1) * 0.7 * H, image: null }))) }; });
    localStorage.setItem('aphesis.forum.preview.v1', JSON.stringify({ threads, reports: [], device: 'example0device00' }));
  }
} catch (_) { /* no storage: the wall and the forum are empty */ }
})();
''')


def music(git, out):
    """the music section's own example library (section/music, music/mock/out)"""
    ref, root = 'origin/section/music', 'music/mock/out/'
    for f in git('ls-tree', '-r', '--name-only', ref, root).splitlines():
        p = os.path.join(out, f[len(root):]); os.makedirs(os.path.dirname(p), exist_ok=True)
        open(p, 'wb').write(git('show', f'{ref}:{f}', binary=True))
